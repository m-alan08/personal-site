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
  category: "Research" | "Robotics" | "Hackathon" | "Startup";
  event: ProjectEvent | null;
  role: string;
  problem: string;
  approach: string[];
  lessons: string[];
  limitations: string[];
  diagram: Pipeline | null;
  sources: { label: string; href: string }[];
  devpost: string;
  interactive: "connections" | "none";
  slug: string;
  title: string;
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
    role: "I built it alone: SAC, HER, fake quantization and the evaluation scripts, all from scratch in PyTorch.",
    problem:
      "Low-precision networks are cheaper to store and run, which matters for robot policies on embedded hardware. Whether a quantized actor still controls the arm well has to be measured in closed loop, not inferred from weight error.",
    approach: [
      "Train an fp32 SAC actor with HER on MuJoCo Fetch tasks. Keep the critics at fp32 and apply fake quantization to the actor only.",
      "Compare three paths at each bit width: post-training quantization (PTQ), quantization-aware fine-tuning from the fp32 policy (QAT fine-tune), and quantization-aware training from scratch (QAT scratch). Report success rate across seeds, with an fp32 continued-training control so gains are not just extra training.",
      "Repeat the sweep on FetchPush, a harder contact task where precision matters more.",
    ],
    lessons: [
      "FetchReach: fp32 reaches 100% success. At 4 bits, PTQ reaches 82.0%, QAT fine-tune 100%, and QAT scratch 96.0%. At 3 bits every method lands between 32.3% and 50.3%, and 2 bits fails.",
      "FetchPush: QAT scratch at 5 bits reaches 96.3%. Lower bit widths degrade sharply, so the usable precision depends on the task.",
      "Fake quantization models accuracy effects only. It says nothing yet about speed, memory traffic, or energy on real hardware.",
    ],
    limitations: [
      "Simulation only. Quantization is simulated in fp32 arithmetic, so no hardware latency or energy result is claimed.",
      "Next, phase 5: distill the fp32 policy into a quantized behavior cloning student, then test whether online RL post-training recovers low-bit performance.",
    ],
    diagram: {
      title: "Actor precision pipeline",
      description:
        "Simulation pipeline for comparing quantization methods on Fetch tasks. Post-training recovery is the next stage.",
      nodes: [
        { title: "Fetch simulation", detail: "MuJoCo + Gymnasium Robotics" },
        { title: "SAC + HER", detail: "PyTorch training, fp32 critics" },
        {
          title: "Actor fake quantization",
          detail: "PTQ, QAT fine-tune, QAT scratch",
        },
        {
          title: "Closed-loop evaluation",
          detail: "Success rate across seeds",
        },
        {
          title: "RL post-training",
          detail: "Planned: BC student, online recovery",
        },
      ],
      note: "The last stage is next on the roadmap. Everything here runs in simulation.",
    },
    sources: [
      {
        label: "Key results",
        href: "https://github.com/m-alan08/quantrl-fetch#key-results",
      },
      {
        label: "Roadmap",
        href: "https://github.com/m-alan08/quantrl-fetch/blob/main/ROADMAP.md",
      },
    ],
    devpost: "",
    interactive: "none",
    slug: "quantrl-fetch",
    cardChart: {
      alt: "FetchReach results chart: success rate against actor bit width for PTQ, QAT fine-tuning, and QAT from scratch, mean of 3 training seeds. All three stay near 100% down to 5 bits. At 4 bits QAT fine-tuning holds 100%, QAT from scratch reaches 96%, and PTQ drops to 82%. At 3 bits all three fall to between 32% and 50%, and at 2 bits all reach 0%.",
      caption: "FetchReach success rate by actor bit width, mean of 3 seeds",
      xLabel: "Actor bit width",
      yLabel: "Success rate",
      ticks: ["fp32", "8", "6", "5", "4", "3", "2"],
      yTicks: [0, 0.25, 0.5, 0.75, 1],
      highlight: { tick: "4", label: "4-bit", series: "QAT fine-tune" },
      series: [
        {
          label: "PTQ",
          values: [1, 1, 1, 0.977, 0.82, 0.43, 0],
          style: "dashed",
          tone: "blue",
        },
        {
          label: "QAT fine-tune",
          values: [1, 1, 1, 1, 1, 0.503, 0.003],
          style: "solid",
          tone: "ink",
        },
        {
          label: "QAT from scratch",
          values: [1, 1, 1, 1, 0.96, 0.323, 0.007],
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
        "Looping FetchReach clip: a 4-bit post-training quantized policy beside a 4-bit quantization-aware fine-tuned policy reaching the same goal",
    },
    image: {
      src: quantrlFetchImage,
      alt: "FetchReach simulation of the robot arm, comparing a 4-bit post-training quantized policy with a 4-bit quantization-aware fine-tuned policy",
      fit: "contain",
    },
    title: "Quantization-aware RL for robotic arm control",
    summary:
      "How few bits does a robot arm policy need? Quantization-aware fine-tuning brings a 4-bit actor back to full FetchReach success; 3 bits breaks every method.",
    headline:
      "On FetchReach, 4-bit QAT fine-tuning recovers 100% success, where PTQ alone reaches 82.0%.",
    question: "How few bits does a robot arm policy need?",
    ownership: "Solo project",
    status: "Quantization sweeps done; post-training next",
    scope:
      "SAC, HER, and quantization implemented from scratch in PyTorch. Simulation only.",
    technology: [
      "Python",
      "PyTorch",
      "MuJoCo",
      "Gymnasium Robotics",
      "SAC",
      "HER",
    ],
    repository: "https://github.com/m-alan08/quantrl-fetch",
    writeup: [
      "Robot policies on embedded hardware have tight memory and latency budgets, and quantization is one of the simplest ways to fit them. I wanted to know where it starts to break a closed-loop controller, so I ran the sweep on a simulated Fetch arm in MuJoCo.",
      "The results above show the answer depends on the task: FetchReach tolerates much lower precision than FetchPush, and the best method changes between them.",
      "Next I test whether a quantized student trained by behavior cloning can recover low-bit performance through online RL post-training. Quantization is simulated in fp32 arithmetic, so the results describe policy accuracy, not hardware speed or energy.",
    ],
    links: [
      {
        label: "Repository",
        href: "https://github.com/m-alan08/quantrl-fetch",
        kind: "repository",
      },
      {
        label: "Results and method",
        href: "https://github.com/m-alan08/quantrl-fetch#key-results",
        kind: "writeup",
      },
      {
        label: "Try the live policy",
        href: localLinks.livePolicy,
        kind: "demo",
      },
    ],
    contribution:
      "Everything: algorithms, quantization, experiments and analysis.",
    order: 2,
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
    order: 3,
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
    order: 4,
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
    order: 6,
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
    order: 5,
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
    order: 7,
  },
];

export const orderedProjects = [...projects].sort(
  (a, b) => (a.order ?? Infinity) - (b.order ?? Infinity),
);
