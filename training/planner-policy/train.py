import argparse
import json
import time
from pathlib import Path

import numpy as np
import torch
from torch import nn

from navenv import OBS_DIM, NavEnv

CONFIG = {
    "algorithm": "PPO (clipped surrogate, GAE)",
    "seed": 7,
    "environments": 64,
    "rollout_steps": 256,
    "total_steps": 6_000_000,
    "epochs": 8,
    "minibatches": 8,
    "learning_rate": 3e-4,
    "gamma": 0.99,
    "gae_lambda": 0.95,
    "clip": 0.2,
    "value_coef": 0.5,
    "entropy_coef": 0.0,
    "max_grad_norm": 0.5,
    "hidden": 64,
    "initial_log_std": -0.5,
}


def mlp(inputs, outputs, hidden):
    return nn.Sequential(
        nn.Linear(inputs, hidden),
        nn.Tanh(),
        nn.Linear(hidden, hidden),
        nn.Tanh(),
        nn.Linear(hidden, outputs),
    )


class ActorCritic(nn.Module):
    def __init__(self, hidden, log_std):
        super().__init__()
        self.actor = mlp(OBS_DIM, 2, hidden)
        self.critic = mlp(OBS_DIM, 1, hidden)
        self.log_std = nn.Parameter(torch.full((2,), log_std))
        with torch.no_grad():
            self.actor[-1].weight.mul_(0.01)
            self.actor[-1].bias.zero_()

    def distribution(self, obs):
        return torch.distributions.Normal(self.actor(obs), self.log_std.exp())


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", default="training/planner-policy/runs/ppo-seed7")
    parser.add_argument("--steps", type=int, default=CONFIG["total_steps"])
    parser.add_argument("--seed", type=int, default=CONFIG["seed"])
    args = parser.parse_args()
    config = dict(CONFIG, total_steps=args.steps, seed=args.seed)
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    (out / "config.json").write_text(json.dumps(config, indent=2))
    torch.manual_seed(config["seed"])
    np.random.seed(config["seed"])
    torch.set_num_threads(4)

    n = config["environments"]
    t_steps = config["rollout_steps"]
    envs = [NavEnv() for _ in range(n)]
    obs = np.stack([env.reset(seed=config["seed"] * 1000 + i)[0] for i, env in enumerate(envs)])
    model = ActorCritic(config["hidden"], config["initial_log_std"])
    optimiser = torch.optim.Adam(model.parameters(), lr=config["learning_rate"], eps=1e-5)
    iterations = config["total_steps"] // (n * t_steps)
    log = []
    episode_returns = np.zeros(n)
    finished = []
    started = time.time()

    for iteration in range(iterations):
        fraction = 1 - iteration / iterations
        for group in optimiser.param_groups:
            group["lr"] = config["learning_rate"] * fraction
        buf_obs = np.zeros((t_steps, n, OBS_DIM), np.float32)
        buf_act = np.zeros((t_steps, n, 2), np.float32)
        buf_logp = np.zeros((t_steps, n), np.float32)
        buf_rew = np.zeros((t_steps, n), np.float32)
        buf_done = np.zeros((t_steps, n), np.float32)
        buf_val = np.zeros((t_steps, n), np.float32)
        for t in range(t_steps):
            with torch.no_grad():
                tensor = torch.as_tensor(obs)
                dist = model.distribution(tensor)
                action = dist.sample()
                logp = dist.log_prob(action).sum(-1)
                value = model.critic(tensor).squeeze(-1)
            buf_obs[t] = obs
            buf_act[t] = action.numpy()
            buf_logp[t] = logp.numpy()
            buf_val[t] = value.numpy()
            for i, env in enumerate(envs):
                next_obs, reward, terminated, truncated, info = env.step(buf_act[t, i])
                episode_returns[i] += reward
                if truncated and not terminated:
                    with torch.no_grad():
                        reward += config["gamma"] * float(model.critic(torch.as_tensor(next_obs)).item())
                buf_rew[t, i] = reward
                buf_done[t, i] = float(terminated or truncated)
                if terminated or truncated:
                    finished.append((episode_returns[i], float(info["success"]), env.steps))
                    episode_returns[i] = 0.0
                    next_obs, _ = env.reset()
                obs[i] = next_obs
        with torch.no_grad():
            last_value = model.critic(torch.as_tensor(obs)).squeeze(-1).numpy()
        advantages = np.zeros_like(buf_rew)
        gae = np.zeros(n, np.float32)
        for t in reversed(range(t_steps)):
            next_value = last_value if t == t_steps - 1 else buf_val[t + 1]
            not_done = 1.0 - buf_done[t]
            delta = buf_rew[t] + config["gamma"] * next_value * not_done - buf_val[t]
            gae = delta + config["gamma"] * config["gae_lambda"] * not_done * gae
            advantages[t] = gae
        returns = advantages + buf_val
        b_obs = torch.as_tensor(buf_obs.reshape(-1, OBS_DIM))
        b_act = torch.as_tensor(buf_act.reshape(-1, 2))
        b_logp = torch.as_tensor(buf_logp.reshape(-1))
        b_adv = torch.as_tensor(advantages.reshape(-1))
        b_ret = torch.as_tensor(returns.reshape(-1))
        size = b_obs.shape[0]
        batch = size // config["minibatches"]
        for _ in range(config["epochs"]):
            order = torch.randperm(size)
            for start in range(0, size, batch):
                idx = order[start : start + batch]
                dist = model.distribution(b_obs[idx])
                logp = dist.log_prob(b_act[idx]).sum(-1)
                ratio = (logp - b_logp[idx]).exp()
                adv = b_adv[idx]
                adv = (adv - adv.mean()) / (adv.std() + 1e-8)
                policy_loss = -torch.min(ratio * adv, ratio.clamp(1 - config["clip"], 1 + config["clip"]) * adv).mean()
                value_loss = ((model.critic(b_obs[idx]).squeeze(-1) - b_ret[idx]) ** 2).mean()
                entropy = dist.entropy().sum(-1).mean()
                loss = policy_loss + config["value_coef"] * value_loss - config["entropy_coef"] * entropy
                optimiser.zero_grad()
                loss.backward()
                nn.utils.clip_grad_norm_(model.parameters(), config["max_grad_norm"])
                optimiser.step()
        recent = finished[-200:]
        entry = {
            "iteration": iteration + 1,
            "steps": (iteration + 1) * n * t_steps,
            "seconds": round(time.time() - started, 1),
            "episodes": len(finished),
            "return_mean": float(np.mean([r[0] for r in recent])) if recent else None,
            "success_rate": float(np.mean([r[1] for r in recent])) if recent else None,
            "episode_steps": float(np.mean([r[2] for r in recent])) if recent else None,
            "std": model.log_std.exp().tolist(),
        }
        log.append(entry)
        print(json.dumps(entry), flush=True)
        if (iteration + 1) % 20 == 0 or iteration + 1 == iterations:
            torch.save(model.state_dict(), out / "model.pt")
            (out / "log.json").write_text(json.dumps(log))
    torch.save(model.state_dict(), out / "model.pt")
    (out / "log.json").write_text(json.dumps(log))


if __name__ == "__main__":
    main()
