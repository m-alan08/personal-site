import type { ImageMetadata } from "astro";
import quantrlFetchImage from "../assets/projects/quantrl-fetch.png";
import ariLiveDefense from "../assets/projects/ari-live-defense.png";
import ariLanding from "../assets/projects/ari-landing.jpg";
import ascentLanding from "../assets/projects/ascent-landing.jpg";
import farcRecovery from "../assets/projects/farc-recovery.png";
import constellationImage from "../assets/projects/constellation.png";
import constellationPoster from "../assets/projects/constellation-poster.png";
import constellationShowcase from "../assets/projects/constellation-showcase.png";
import armlabFront from "../assets/projects/armlab-front.jpg";
import armlabWrist from "../assets/projects/armlab-wrist.jpg";
import { farcSources } from "../content/failureAwareControl";
import { plannerLinks } from "../content/planner";
import { quantrlLinks } from "../content/quantrlFetch";
import { mediaCredits } from "../content/site";
import { localLinks, localPath } from "./links";

export interface ProjectImage {
  src: ImageMetadata;
  alt: string;
  fit: "contain" | "cover";
  tone?: "paper";
}
export interface ProjectCardImage {
  src: ImageMetadata;
  alt: string;
  caption: string;
  frame?: "screen" | "bleed";
}
export interface ProjectPreview {
  video: string;
  type: "video/mp4" | "video/webm";
  poster: ImageMetadata;
  label: string;
  aspect: string;
  crop?: { width: number; offset: number };
  credit?: string;
}
export type ProjectProgress = "In progress" | "Ongoing" | "Planned experiment";
export interface ProjectChartSeries {
  label: string;
  values: number[];
  style: "solid" | "dashed" | "dotted";
  tone: "ink" | "blue" | "gold";
}
export interface ProjectCardChart {
  alt: string;
  caption: string;
  xLabel: string;
  yLabel: string;
  ticks: string[];
  yTicks: number[];
  highlight: { tick: string; label: string; series: string };
  series: ProjectChartSeries[];
}
export interface ProjectEvent {
  name: string;
  year: number;
  dates: string;
  location: string;
  duration: string;
  teammates: string[];
}
export interface Pipeline {
  title: string;
  description: string;
  nodes: { title: string; detail: string }[];
  note: string;
}
export interface ProjectLink {
  label: string;
  href: string;
  kind: "website" | "repository" | "demo" | "writeup" | "source";
}
export interface Project {
  category: "Research" | "Robotics" | "Hackathon" | "Startup" | "Demo";
  event: ProjectEvent | null;
  role: string;
  problem: string;
  approach: string[];
  lessons: string[];
  limitations: string[];
  diagram: Pipeline | null;
  sources: { label: string; href: string }[];
  devpost: string;
  interactive: "connections" | "playground" | "planner" | "none";
  slug: string;
  title: string;
  subtitle?: string;
  tags?: string[];
  summary: string;
  headline?: string;
  question: string;
  ownership: "Solo project" | "Team project";
  status: string;
  scope: string;
  technology: string[];
  repository: string;
  writeup: string[];
  links?: ProjectLink[];
  contribution?: string;
  order?: number;
  image?: ProjectImage;
  gallery?: ProjectImage[];
  cardImage?: ProjectCardImage;
  cardChart?: ProjectCardChart;
  preview?: ProjectPreview;
  progress?: ProjectProgress;
}

export const projects: Project[] = [
  {
    category: "Research",
    event: null,
    role: "I did the research alone: experiment design, pre-registration, the controller, evaluation and the V1 packaging. The frozen policies come from my quantization project.",
    problem:
      "A policy trained under nominal dynamics can fail when the robot it runs on behaves differently. Actuator latency is a simple case: the policy issues a command for the state it sees, and the command lands a few steps later. I asked whether a frozen SAC+HER policy can recover from actuator delay through online system identification and contact-aware compensation, with no further policy training. The policy, its weights and its normalizer stay fixed; only the control architecture around it changes.",
    approach: [
      "Estimate the actuator delay online from the commands the controller issued and the gripper motion it observed.",
      "When the estimate is reliable, predict the gripper and object state through the queue of delayed actions with a frozen learned contact model, and give the policy that predicted state.",
      "Watch for changes in the delay with a CUSUM detector, switch compensation off when it goes stale, and switch it back on after re-identification.",
    ],
    lessons: [
      "Changing what a frozen policy sees recovered far more under persistent delay than any recovery action or retraining arm I tried.",
      "Pre-registered gates made the negative results usable: warning-triggered recovery, residual corrections, three retraining variants and residual RL were each ruled out by a gate set before the run.",
      "A safety comparison against the plain policy matters as much as the headline: under transient delay, compensation still loses to doing nothing.",
    ],
    limitations: [
      "Intermittent delay can make compensation worse than the frozen baseline, and the held-out transient non-inferiority test against frozen SAC failed.",
      "Observations are simulator-state poses and velocities, not validated camera perception.",
      "Delay is modeled as integer pure transport delay. Real servo jitter, asynchronous execution, packet loss and sensing add problems this model does not cover.",
      "The contact model was trained in this simulator. No physical hardware transfer has been shown.",
      "Reaching the goal in 50 steps says nothing about safe contact forces or collision avoidance, and no general robustness claim is supported.",
      "Future directions, not done: SO-101/102 integration with calibrated observation adapters, timestamp-aware execution, physical actuator identification, real contact modeling and hardware safety validation.",
    ],
    diagram: null,
    sources: farcSources,
    devpost: "",
    interactive: "none",
    slug: "failure-aware-robot-control",
    preview: {
      video: localPath("media/farc-persistent-recovery.mp4"),
      type: "video/mp4",
      aspect: "960 / 472",
      crop: { width: 200, offset: 50 },
      credit: mediaCredits.fetch,
      poster: farcRecovery,
      label:
        "Looping FetchPush simulation under a persistent three-step actuator delay: the disturbed baseline policy misses the goal and ends at 15.8 cm, labeled FAILURE, while Candidate C compensates and ends at 3.5 cm, labeled SUCCESS",
    },
    title: "Failure-Aware Robot Control",
    summary:
      "Can a frozen RL policy recover from actuator delay without retraining? Online actuator identification, learned contact prediction and supervisory switching recover a FetchPush SAC policy in simulation.",
    question:
      "Can a frozen policy recover from actuator delay without retraining?",
    ownership: "Solo project",
    status: "V1 released; simulation only",
    scope:
      "Independent simulation research and a reproducible engineering release. Not peer reviewed and not tested on hardware.",
    technology: [
      "Python",
      "PyTorch",
      "MuJoCo",
      "Gymnasium Robotics",
      "SAC",
      "HER",
      "NumPy",
      "pytest",
      "GitHub Actions",
    ],
    repository: "https://github.com/m-alan08/failure-aware-robot-control",
    writeup: [],
    links: [
      {
        label: "Repository",
        href: "https://github.com/m-alan08/failure-aware-robot-control",
        kind: "repository",
      },
      {
        label: "Release report",
        href: "https://github.com/m-alan08/failure-aware-robot-control/blob/main/release/public/portfolio_v1_release_report.md",
        kind: "writeup",
      },
    ],
    contribution:
      "Everything: hypotheses, controller, experiments, statistics and release.",
    order: 1,
  },
  {
    category: "Research",
    event: null,
    role: "I did the research alone: SAC, HER and quantization from scratch in PyTorch, the distillation study, the deployment exports, the benchmarks and the V1 release.",
    problem:
      "Low-precision networks are cheaper to store and can be cheaper to run, which matters for robot policies on small hardware. Whether a quantized policy still controls the arm, and whether a smaller file actually runs faster, has to be measured in closed loop and on real runtimes.",
    approach: [
      "Train FP32 SAC + HER policies on FetchReach and FetchPush, then quantize the actor three ways: post-training quantization (PTQ), QAT fine-tuning and QAT from scratch. Compare success at each bit width over 3 training seeds.",
      "Distill the FP32 teacher into a quantized student and continue it with 1,000 SAC + HER transitions, against QAT continuation with the same online budget.",
      "Export policies to ONNX Runtime, Core ML, MLX and PyTorch, then measure package size, executed arithmetic, latency on an Apple M5 and closed-loop success on matched held-out episodes.",
    ],
    lessons: [
      "QAT recovers low-bit performance in a task-dependent way: FetchReach holds at 4 bits, FetchPush needs 5.",
      "Distillation plus RL post-training gave mixed results and did not consistently beat QAT.",
      "Smaller files are not faster calls. Storage, executed arithmetic, latency and task success have to be measured separately.",
    ],
    limitations: [
      "Simulation only, in MuJoCo FetchReach and FetchPush. No physical robot and no SO-101 or SO-102 deployment.",
      "Small SAC actor networks with two or three hidden layers of 256 units. Results may not transfer to larger models.",
      "Three training seeds, and the deployment study used training seed 0 only.",
      "Historical training budgets differ between methods, so method comparisons are not at equal compute.",
      "Evaluation reuses the same episode seeds across policies and backends: 17,100 rollouts cover 400 task and seed identifiers.",
      "Timings are specific to one Apple M5 on macOS 26.5 and the tested runtimes.",
      "No energy was measured, so no energy saving is claimed.",
      "No native INT4 arithmetic: ONNX packed W4 dequantizes to FP32 during execution.",
    ],
    diagram: {
      title: "Teacher and student pipeline",
      description:
        "The FP32 policy teaches a quantized copy of itself, then online RL tries to recover what imitation missed.",
      nodes: [
        { title: "FP32 teacher", detail: "Trained SAC + HER policy" },
        {
          title: "Quantized student",
          detail: "Same architecture, initialized from the teacher",
        },
        {
          title: "Knowledge distillation",
          detail: "Action MSE on 20 teacher episodes, 500 updates",
        },
        {
          title: "SAC + HER post-training",
          detail: "1,000 online transitions",
        },
        {
          title: "Held-out evaluation",
          detail: "3 seeds × 100 episodes per policy",
        },
      ],
      note: "QAT continuation with the same 1,000 online transitions is the matched control.",
    },
    sources: [
      { label: "V1 research report", href: quantrlLinks.report },
      { label: "V1.0.0 release", href: quantrlLinks.release },
      { label: "Verification report", href: quantrlLinks.verification },
    ],
    devpost: "",
    interactive: "none",
    slug: "quantrl-fetch",
    cardChart: {
      alt: "FetchReach results chart from the corrected V1 grid: success rate against actor bit width for PTQ, QAT fine-tuning and QAT from scratch, mean of 3 training seeds. All three stay at or near 100% down to 5 bits. At 4 bits QAT fine-tuning holds 100%, QAT from scratch reaches 99%, and PTQ drops to 88%. At 3 bits all three fall to between 25% and 44%, and at 2 bits all are at or below 2%.",
      caption:
        "FetchReach success rate by actor bit width, corrected V1 grid, mean of 3 seeds",
      xLabel: "Actor bit width",
      yLabel: "Success rate",
      ticks: ["fp32", "8", "6", "5", "4", "3", "2"],
      yTicks: [0, 0.25, 0.5, 0.75, 1],
      highlight: { tick: "4", label: "4-bit", series: "QAT fine-tune" },
      series: [
        {
          label: "PTQ",
          values: [1, 1, 1, 0.98, 0.88, 0.36, 0],
          style: "dashed",
          tone: "blue",
        },
        {
          label: "QAT fine-tune",
          values: [1, 1, 1, 1, 1, 0.443, 0.007],
          style: "solid",
          tone: "ink",
        },
        {
          label: "QAT from scratch",
          values: [1, 1, 1, 1, 0.99, 0.25, 0.017],
          style: "dotted",
          tone: "gold",
        },
      ],
    },
    preview: {
      video: localPath("media/quantrl-fetch-ptq4-vs-qat4.mp4"),
      type: "video/mp4",
      aspect: "728 / 360",
      credit: mediaCredits.fetch,
      poster: quantrlFetchImage,
      label:
        "Looping FetchReach clip over four episodes: a 4-bit post-training quantized policy fails three of them, and the same policy after 4-bit quantization-aware fine-tuning succeeds on all four",
    },
    image: {
      src: quantrlFetchImage,
      alt: "FetchReach simulation of the robot arm, comparing a 4-bit post-training quantized policy with a 4-bit quantization-aware fine-tuned policy",
      fit: "contain",
    },
    title: "QuantRL-Fetch",
    subtitle: "Low-precision reinforcement learning for robotic control",
    tags: [
      "Reinforcement Learning",
      "Quantization",
      "Robot Learning",
      "SAC + HER",
      "ML Systems",
    ],
    summary:
      "An empirical investigation into quantization, knowledge distillation and low-precision deployment of reinforcement-learned robotic policies, examining trade-offs between task performance, model compression and inference efficiency.",
    headline:
      "On FetchReach at 4 bits, QAT fine-tuning reaches 100% success where post-training quantization reaches 88.0%.",
    question:
      "How do precision, training method and deployment execution affect a learned robot controller?",
    ownership: "Solo project",
    status: "V1.0.0 released; simulation only",
    scope:
      "Independent simulation research with a published, verified V1 release. Not peer reviewed and not tested on hardware.",
    technology: [
      "Python",
      "PyTorch",
      "MuJoCo",
      "Gymnasium Robotics",
      "SAC",
      "HER",
      "ONNX Runtime",
      "Core ML",
      "MLX",
    ],
    repository: quantrlLinks.repository,
    writeup: [],
    links: [
      {
        label: "Repository",
        href: quantrlLinks.repository,
        kind: "repository",
      },
      {
        label: "V1.0.0 release",
        href: quantrlLinks.release,
        kind: "source",
      },
      {
        label: "Research report",
        href: quantrlLinks.report,
        kind: "writeup",
      },
      {
        label: "Try the live policy",
        href: localLinks.livePolicy,
        kind: "demo",
      },
    ],
    contribution:
      "Everything: algorithms, quantization, distillation, exports, benchmarks and release.",
    order: 2,
  },
  {
    category: "Demo",
    event: null,
    role: "I built it alone: the export script, the TypeScript network, the fitted arm model and the page.",
    problem:
      "Success rates in a table do not show how a policy moves. This demo runs a QuantRL-Fetch FetchReach actor live, so you can place a target and watch it reach, at full or reduced precision.",
    approach: [
      "Retrain the FetchReach actor from the quantrl-fetch config, then export its weights, observation normalization and action scaling from the PyTorch checkpoint.",
      "Run the actor in TypeScript. Every control step is one forward pass in the tab: the network reads the arm's position, velocity and the target, then outputs the next move. A Node test checks the browser network against PyTorch outputs.",
      "Replace MuJoCo with a small linear model fitted to MuJoCo FetchReach rollouts, and draw a stylized side view of the Fetch arm.",
      "Fake quantize the 8 to 2 bit PTQ variants and the 4-bit QAT variant like the repository: weights and activations snap to an integer grid, but the math stays in float32.",
    ],
    lessons: [
      "On the same 100 evaluation targets, the fitted arm model and MuJoCo agree: the fp32 actor reaches 100% success in both, with a mean final distance of 2.9 cm.",
      "At 4 bits, PTQ falls to 82% success in MuJoCo and 83% on the fitted model, while the 4-bit QAT actor holds 100% in both.",
    ],
    limitations: [
      "MuJoCo does not run in the browser. The arm moves under the fitted linear model, and the side view hides depth.",
      "The checkpoint was retrained for this page, so its numbers differ slightly from the QuantRL-Fetch results.",
      "Latency measured in the tab says nothing about integer hardware.",
    ],
    diagram: {
      title: "From checkpoint to browser",
      description:
        "The trained actor is exported once, then every move runs in the visitor's tab.",
      nodes: [
        { title: "QuantRL-Fetch checkpoint", detail: "SAC + HER, PyTorch" },
        {
          title: "Export",
          detail: "Weights, normalization, action scaling",
        },
        { title: "TypeScript actor", detail: "One forward pass per step" },
        { title: "Fitted arm model", detail: "Linear, from MuJoCo rollouts" },
        { title: "Your target", detail: "Click, drag or arrow keys" },
      ],
      note: "Nothing is trained in the browser. The page only runs inference.",
    },
    sources: [{ label: "Training code", href: quantrlLinks.repository }],
    devpost: "",
    interactive: "playground",
    slug: "live-arm-policy",
    title: "Live arm policy",
    subtitle: "A trained robot policy running in the browser",
    tags: ["Reinforcement Learning", "SAC + HER", "Quantization", "TypeScript"],
    summary:
      "A robot arm you can drive in your browser. A FetchReach actor from QuantRL-Fetch runs in your tab, one forward pass per step, at full precision or quantized down to 2 bits.",
    question: "What does a quantized arm policy do when you move the target?",
    ownership: "Solo project",
    status: "Live on this site",
    scope:
      "Inference and a fitted arm model in the browser. MuJoCo and training stay offline.",
    technology: ["TypeScript", "PyTorch", "MuJoCo", "SAC", "HER"],
    repository: quantrlLinks.repository,
    writeup: [],
    links: [
      {
        label: "Try it",
        href: localLinks.livePolicy,
        kind: "demo",
      },
      {
        label: "Training code",
        href: quantrlLinks.repository,
        kind: "repository",
      },
    ],
    contribution: "Export, browser inference, arm model and page.",
    order: 3,
  },
  {
    category: "Demo",
    event: null,
    role: "",
    problem:
      "A planner with the full map can draw a route around blocks before it moves. This robot has no map. It has to reach the target from what it senses nearby, even when a block moves or something pushes it.",
    approach: [
      "Build a small 2D field in Python with Gymnasium. Every run draws one to three blocks, a start and a target at random, and the robot can be pushed or have a block or the target moved while it walks.",
      "Train a small network with PPO for 6 million steps, which took 13 minutes on a laptop CPU. It reads 16 range readings, the target, its own velocity and its last move, then answers with a turn rate and a speed.",
      "Run the same network in the browser in TypeScript, 15 times a second. A test checks it against the PyTorch original. The dotted line is the policy played forward, not a planned route.",
    ],
    lessons: [
      "On layouts with four blocks, more than it saw in training, it still reaches the target in 92.0% of runs. The planner with the full map reaches it in 99.0%.",
      "Sensing farther did not fix the dead ends. A second run with a longer range nearly halved the contact on four-block layouts but fell from 100% to 97.5% on the layout shown here, so the shorter range is the one running on this page.",
    ],
    limitations: [
      "It can get stuck. Most failures have the target behind a block that sits close to a wall or another block: the robot enters the gap and dithers until time runs out. With no memory or map, it cannot tell a dead end from a way around.",
      "It bumps into things more than the planner does: 14.0 steps in contact per run against 3.8, on layouts like the ones it trained on.",
      "This is 2D navigation on a flat field. The legs are an animation that follows the body, and nothing here controls joints.",
    ],
    diagram: null,
    sources: [{ label: "Training write-up", href: plannerLinks.writeup }],
    devpost: "",
    interactive: "planner",
    slug: "block-navigation-policy",
    title: "Block navigation policy",
    subtitle: "A small learned policy that steers around blocks",
    tags: ["Reinforcement Learning", "PPO", "Navigation", "TypeScript"],
    summary:
      "A robot you can send around blocks in your browser. A 5,826 parameter policy trained with PPO steers it to the target from 16 range readings, with no map and no planned route.",
    question: "Can a small policy get around blocks without a map?",
    ownership: "Solo project",
    status: "Live on this site",
    scope:
      "2D navigation in a simplified field. Training stays offline, and the policy runs in the browser.",
    technology: ["TypeScript", "PyTorch", "Gymnasium", "PPO"],
    repository: plannerLinks.training,
    writeup: [],
    links: [
      {
        label: "Try it",
        href: localLinks.blockPolicy,
        kind: "demo",
      },
      {
        label: "Training code",
        href: plannerLinks.training,
        kind: "repository",
      },
    ],
    contribution: "Environment, training, evaluation and browser port.",
    order: 4,
  },
  {
    slug: "ari-ai",
    preview: {
      video: localPath("media/ari-landing-scroll.webm"),
      type: "video/webm",
      aspect: "16 / 10",
      poster: ariLanding,
      label:
        "Screen recording of the public ARI website: the ARI wordmark over animated contour lines, then a slow scroll through the problem and how it works sections and back to the top",
    },
    image: {
      src: ariLanding,
      alt: "ARI landing page: the ARI wordmark over dark animated contour lines, with Go to projects and How It Works buttons",
      fit: "cover",
    },
    gallery: [
      {
        src: ariLiveDefense,
        alt: "Ari Live Defense map in the current console, labelled sample layout: internet, gateway, API, identity, payments and database components with health states and dashed dependency lines",
        fit: "contain",
      },
    ],
    title: "Ari AI",
    category: "Hackathon",
    event: null,
    summary:
      "Can an agent prove a fix works? Ari AI reproduces the exploit in a sandbox, proposes a patch, and reruns it before a developer decides.",
    question: "Can an agent show that a fix actually works?",
    ownership: "Team project",
    status: "In development",
    progress: "Ongoing",
    scope: "Team project. I'm the CTO.",
    technology: [
      "Python",
      "FastAPI",
      "PostgreSQL",
      "Docker",
      "Next.js",
      "TypeScript",
    ],
    repository: "https://github.com/adamissac/ari-ai",
    writeup: [
      "Ari AI started at HackATL and kept going afterward. It treats a suspected vulnerability as a hypothesis: agents investigate the code, try to reproduce the exploit inside an isolated sandbox, propose a patch, and rerun the reproduction to check that the patch closes it. A developer reviews the evidence and decides whether to accept the fix.",
      "Security tooling that only flags issues leaves the hard work to developers, and a model's claim that a patch works is not evidence. Ari keeps reproduction, patching, and verification as separate steps, and testing is limited to authorized scope.",
      "I designed a Double DQN defense policy for the simulated 10-node network defense lab. In the public held-out evaluation (5 seeds, 100 episodes each, held-out scenario configs), the current policy lowers the share of episodes with a compromise from 83.0% for tuned threshold rules to 7.1%, at the cost of a 75% false disruption rate.",
    ],
    role: "I'm the CTO. I designed the Double DQN defense policy in the simulated defense lab and work on the multi-agent security pipeline. I build Ari AI with Adam Issac and other teammates.",
    problem:
      "Vulnerability scanners produce findings, not proof. Developers need to know whether an exploit is real and whether a proposed fix closes it before they merge anything.",
    approach: [
      "Investigate a suspected vulnerability against a repository commit within an approved scope.",
      "Reproduce the exploit in an isolated sandbox to confirm it is real.",
      "Propose a patch, then rerun the reproduction and tests against the patched code.",
      "Hand the evidence and the proposed fix to a developer, who reviews and decides.",
    ],
    lessons: [
      "Keeping reproduction, patching, and verification separate makes it clear what is evidence and what is a proposal.",
    ],
    limitations: [
      "Team project under active development. Testing is limited to authorized targets. The RL defense lab in the repository is a simulation.",
    ],
    diagram: {
      title: "From suspicion to a reviewed fix",
      description:
        "Each stage produces evidence for the next, and a developer makes the final decision.",
      nodes: [
        { title: "Investigate", detail: "Suspected vulnerability, scoped" },
        { title: "Reproduce", detail: "Exploit in an isolated sandbox" },
        { title: "Patch", detail: "Proposed fix" },
        { title: "Verify", detail: "Rerun reproduction and tests" },
        { title: "Developer review", detail: "Accept or reject the fix" },
      ],
      note: "A simplified view of the intended workflow in the project README.",
    },
    sources: [
      {
        label: "Project README",
        href: "https://github.com/adamissac/ari-ai#readme",
      },
    ],
    devpost: "",
    interactive: "none",
    links: [
      {
        label: "Website",
        href: "https://ari-ai-lake.vercel.app/",
        kind: "website",
      },
      {
        label: "Repository",
        href: "https://github.com/adamissac/ari-ai",
        kind: "repository",
      },
    ],
    contribution: "CTO: defense policy and security pipeline.",
    order: 5,
  },
  {
    category: "Robotics",
    event: null,
    role: "I built the success-guided sampling (SGS) teacher pipeline used for RL post-training and helped assemble and set up the SO-101 arm.",
    problem:
      "A fine-tuned vision-language-action policy can still fail on parts of a task. RL post-training can help, but only if training spends its effort on the states where the policy fails.",
    approach: [
      "Success-guided sampling: record per-state success and reset training episodes toward the states where the policy struggles, from rest, reaching, stable grasp, and near-goal reset families.",
      "Train a privileged-observation teacher with PPO in JAX on a randomized pick-and-place scene, using MJX and MuJoCo Warp for batched GPU simulation with CPU parity tests.",
      "Planned: distill the teacher into the fine-tuned SmolVLA policy with DAgger, then evaluate on the SO-101 arm.",
    ],
    lessons: [
      "Comparisons between SGS and uniform resets need held-out evaluation across seeds with confidence intervals, not single runs.",
    ],
    limitations: [
      "My post-training work runs in simulation so far. Distillation into SmolVLA and evaluation on the real arm come next. The vision policy and FPGA work belong to my teammates.",
    ],
    diagram: {
      title: "SGS post-training plan",
      description:
        "The teacher is trained in simulation with success-guided resets, then distilled into the VLA policy.",
      nodes: [
        { title: "Pick-and-place sim", detail: "Randomized scene, MJX/Warp" },
        { title: "SGS resets", detail: "Sample where the policy fails" },
        { title: "PPO teacher", detail: "Privileged observations, JAX" },
        { title: "DAgger to SmolVLA", detail: "Planned" },
        { title: "SO-101 evaluation", detail: "Planned" },
      ],
      note: "The last two stages are planned.",
    },
    sources: [],
    devpost: "",
    interactive: "none",
    slug: "armlab",
    image: {
      src: armlabFront,
      alt: "Overhead calibration frame from the team's SO-101 robot arm setup: the arm at the top of a white table, with a medicine bottle in the center and a paper plate on the left",
      fit: "contain",
    },
    gallery: [
      {
        src: armlabWrist,
        alt: "Calibration frame from the SO-101 wrist camera, looking past the open gripper jaws at the white table",
        fit: "contain",
      },
    ],
    title: "Robot arm vision policy: RL post-training",
    summary:
      "Where should RL post-training spend its effort? I built the success-guided sampling and PPO teacher pipeline for a team SmolVLA pick-and-place policy, in simulation.",
    question: "Where should post-training spend its effort?",
    ownership: "Team project",
    status: "Teacher pipeline built; distillation next",
    progress: "In progress",
    scope:
      "I own the SGS sampler, PPO teacher, simulation environments and evaluation, and helped set up the SO-101 arm.",
    technology: ["Python", "JAX", "MuJoCo", "MJX", "MuJoCo Warp", "SmolVLA"],
    repository: "",
    writeup: [
      "On this team robot arm project, I own the RL post-training pipeline for a fine-tuned SmolVLA pick-and-place policy.",
      "I implemented success-guided sampling in NumPy and JAX, reset families for a randomized pick-and-place scene, a privileged-observation teacher trained with PPO in JAX, batched MJX and MuJoCo Warp environments with CPU parity tests, and held-out evaluation comparing SGS with uniform resets across seeds.",
      "I also helped assemble and set up the SO-101 arm. Next is distilling the teacher into SmolVLA with DAgger and evaluating on the arm.",
    ],
    contribution:
      "SGS sampler, PPO teacher, simulation environments and evaluation.",
    order: 6,
  },
  {
    category: "Research",
    event: null,
    role: "I designed the study and am setting it up on my own.",
    problem:
      "Pretrained VLA policies are often fine-tuned with little data. It is not clear how much pretraining helps or which parts of the model should stay frozen.",
    approach: [
      "Fine-tune SmolVLA, pi0, and ACT on LIBERO with varying amounts of demonstration data.",
      "Compare pretrained and from-scratch starts and different freezing choices.",
    ],
    lessons: [],
    limitations: [
      "The experiments have not started, so there are no results yet.",
    ],
    diagram: null,
    sources: [
      {
        label: "Repository README",
        href: "https://github.com/m-alan08/vla-finetuning-scaling#readme",
      },
    ],
    devpost: "",
    interactive: "none",
    slug: "vla-finetuning-scaling",
    title: "VLA fine-tuning scaling",
    summary:
      "How much does pretraining help a VLA policy fine-tuned on little data? A planned study of SmolVLA, pi0 and ACT on LIBERO.",
    question: "How much does VLA pretraining help with little data?",
    ownership: "Solo project",
    status: "Environment setup; experiments next",
    progress: "Planned experiment",
    scope: "Environment setup in progress; experiments come next.",
    technology: ["Python", "PyTorch", "LIBERO", "SmolVLA", "pi0", "ACT"],
    repository: "https://github.com/m-alan08/vla-finetuning-scaling",
    writeup: [
      "I want to know how success scales with the number of demonstrations when a pretrained VLA is fine-tuned, and which parts of the model should stay trainable. SmolVLA and pi0 start pretrained; ACT trains from scratch as the no-pretraining baseline.",
    ],
    links: [
      {
        label: "Repository",
        href: "https://github.com/m-alan08/vla-finetuning-scaling",
        kind: "repository",
      },
    ],
    contribution: "Experiment design.",
    order: 8,
  },
  {
    slug: "constellation",
    cardImage: {
      src: constellationShowcase,
      alt: "Three Constellation app screens side by side: a match profile with the reasons to talk and a suggested icebreaker; the HackGT 13 home screen with a Bluetooth scan for nearby matches, a suggested introduction and ranked best matches; and the network view with in-person verification and a star map of connections",
      caption:
        "Constellation app screens: match details, nearby discovery and your network",
      frame: "bleed",
    },
    image: {
      src: constellationPoster,
      alt: "Constellation title card: Real conversations. Real connections. Built at HackGT 13.",
      fit: "cover",
    },
    gallery: [
      {
        src: constellationImage,
        alt: "Constellation app home screen with nearby discovery settings and a suggested introduction",
        fit: "contain",
      },
    ],
    title: "Constellation",
    category: "Hackathon",
    event: {
      name: "HackGT 13",
      year: 2026,
      dates: "September 25 to 27, 2026",
      location: "Georgia Tech",
      duration: "36 hours",
      teammates: ["Adam", "Arjun", "Akshar"],
    },
    summary:
      "Can a match become a real conversation? Constellation ranks relevant people at an event and connects them only after a verified in-person conversation.",
    question: "Can a match become a real conversation?",
    ownership: "Team project",
    status: "Hackathon prototype",
    scope:
      "I owned the ML and algorithms layer: pairwise matching, ranking models, and match explanations.",
    technology: [
      "Python",
      "FastAPI",
      "sentence-transformers",
      "scikit-learn",
      "LightGBM",
      "Supabase",
      "Expo",
    ],
    repository: "https://github.com/adamissac/constellation",
    writeup: [],
    role: "I owned the ML and algorithms layer: pairwise matching, ranking models and match explanations. Adam, Arjun and Akshar built the project with me.",
    problem:
      "Event networking can turn into profile collecting rather than conversation. Constellation aims to find relevant students and recruiters without public stranger browsing or public connection counts.",
    approach: [
      "Extract weighted interest profiles with evidence, embed their facets, and score pairs using shared interests, complementary goals, and cross-disciplinary overlap. Match explanations are grounded in information both people choose to share.",
      "Train logistic regression and LightGBM LambdaRank on a synthetic population seeded from hand-tagged HackGT 12 winning Devpost projects. Split training and evaluation by user rather than by row to avoid leakage.",
      "The hand-tuned baseline had AUC 0.73; logistic regression reached 0.82. These measurements are on simulated outcomes, not real attendee outcomes.",
      "The app uses Bluetooth proximity with a QR fallback for in-person verification. A connection requires a verified conversation and mutual, silent consent. Counts stay private and discovery is limited to eligible matches and existing connections.",
    ],
    lessons: [
      "Matching is a per-person ranking problem. Viewer-grouped evaluation and grounded explanations keep the model's role clear.",
      "Simulated outcomes can exercise the training pipeline, but they cannot establish how real attendees will connect.",
    ],
    limitations: [
      "The real-data training path exists in the code but has not been run, so the AUC numbers above come from simulated outcomes.",
      "Bluetooth functionality requires a native development build. Prototype behavior depends on the client build and configured services.",
    ],
    diagram: {
      title: "From interests to a private connection",
      description:
        "Interest extraction feeds pair scoring and ranking, then grounded explanations. Verified conversations and mutual consent gate a private connection.",
      nodes: [
        {
          title: "Interest profiles",
          detail: "Evidence-based extraction + embeddings",
        },
        {
          title: "Pair scoring and ranking",
          detail: "Logistic regression + LambdaRank",
        },
        {
          title: "Match explanations",
          detail: "Shared topics and grounded starters",
        },
        {
          title: "Verified conversation",
          detail: "Bluetooth proximity + QR fallback",
        },
        {
          title: "Private connection",
          detail: "Mutual, silent consent",
        },
      ],
      note: "Ranking only suggests people. The in-person check is what confirms a conversation happened.",
    },
    sources: [
      {
        label: "Project README",
        href: "https://github.com/adamissac/constellation#readme",
      },
      {
        label: "ML documentation",
        href: "https://github.com/adamissac/constellation/blob/main/ml/README.md",
      },
    ],
    devpost: "",
    interactive: "connections",
    links: [
      {
        label: "Repository",
        href: "https://github.com/adamissac/constellation",
        kind: "repository",
      },
      {
        label: "Demo",
        href: "https://formal-connection-dashboard.vercel.app",
        kind: "demo",
      },
    ],
    contribution: "Matching, ranking models and match explanations.",
    order: 7,
  },
  {
    slug: "ascent-math",
    preview: {
      video: localPath("media/ascent-landing-scroll.webm"),
      type: "video/webm",
      aspect: "16 / 10",
      poster: ascentLanding,
      label:
        "Screen recording of the public Ascent Math website: the A friendlier way to learn math hero, then a scroll through the four tutoring tiers to the Book a session form and back to the top",
    },
    image: {
      src: ascentLanding,
      alt: "Ascent Math landing page: the headline A friendlier way to learn math, a short introduction, Book a tutoring session and Browse study paths buttons",
      fit: "cover",
    },
    title: "Ascent Math",
    category: "Startup",
    event: null,
    summary:
      "A math tutoring business I co-founded with Adam Issac. I built the operations software that runs scheduling, customer records, lead intake and follow-ups.",
    question: "",
    ownership: "Team project",
    status: "Co-founded May 2026",
    scope: "Team project. I'm co-founder and head of engineering.",
    technology: [],
    repository: "",
    writeup: [
      "Ascent Math is a math tutoring business I co-founded with Adam Issac. We tutor over Zoom, from K-5 through multivariable calculus, and the website offers free self-paced study paths for grades 6 to 8.",
      "I built its operations software for scheduling, customer records, lead intake and automated follow-ups. It automates 85% of administrative work, and the platform grew 3x month over month to 100+ students.",
    ],
    role: "I'm co-founder and head of engineering. I built the operations software for scheduling, customer records, lead intake and automated follow-ups, and I tutor students.",
    problem: "",
    approach: [
      "Lead intake from the booking form on the website.",
      "Scheduling for tutoring sessions.",
      "Customer records for each student.",
      "Automated follow-ups.",
    ],
    lessons: [],
    limitations: [],
    diagram: null,
    sources: [
      {
        label: "Ascent Math website",
        href: "https://www.joinascentmath.com/",
      },
    ],
    devpost: "",
    interactive: "none",
    links: [
      {
        label: "Website",
        href: "https://www.joinascentmath.com/",
        kind: "website",
      },
    ],
    contribution: "Co-founder: operations software and tutoring.",
    order: 9,
  },
];

export const orderedProjects = [...projects].sort(
  (a, b) => (a.order ?? Infinity) - (b.order ?? Infinity),
);
