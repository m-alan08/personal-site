const repository = "https://github.com/m-alan08/failure-aware-robot-control";
const blob = `${repository}/blob/main`;

export const farcSlug = "failure-aware-robot-control";

export const farcLinks = {
  repository,
  release: `${repository}/releases/tag/v1.0.0`,
  releaseReport: `${blob}/release/public/portfolio_v1_release_report.md`,
  heldout: `${blob}/docs/HELDOUT_CONFIRMATION_RESULTS.md`,
  candidateC: `${blob}/docs/PHASE_G4_RESULTS.md`,
  reproducibility: `${blob}/docs/REPRODUCIBILITY_REPORT.md`,
  selection: `${blob}/release/verification/evidence/selection.json`,
  pullRequest: `${repository}/pull/31`,
  phaseC: `${blob}/docs/PHASE_C_RECOVERY.md`,
  phaseD: `${blob}/docs/PHASE_D_COUNTERFACTUAL.md`,
  residual: `${repository}/blob/claude/residual-rl-amendment-v1/docs/RESIDUAL_RL_RESULTS.md`,
};

export interface Contrast {
  label: string;
  value: number;
  low: number;
  high: number;
}

export const farcCopy = {
  architectureTitle: "Controller loop",
  architectureDescription:
    "One control decision. The policy and its normalizer never change; the controller only changes what observation the policy sees.",
  architectureAlt:
    "Controller loop diagram. The FetchPush observation and goal, plus the history of issued commands, feed the Phase E actuator estimator. Its delay estimate goes to Candidate C, a CUSUM change detector. When the estimate is reliable, the frozen F1 contact predictor rolls the gripper and object forward through the estimated delayed-action queue and produces a compensated observation. When Candidate C has suspended compensation, the raw observation passes straight through. The frozen SAC+HER policy with its saved normalizer acts on that observation, the action is clipped to bounds, recorded in the command history, and sent through the evaluator-only disturbance to the MuJoCo simulator, which returns the next observation. On a detected change, Candidate C suspends compensation and resets the estimator, then resumes once a reliable fit returns.",
  boundaryTitle: "What the controller can and cannot see",
  boundary: [
    "Input: a 25-value Fetch observation and a 3-value goal. Output: a bounded 4-value action plus diagnostics.",
    "It never receives the true delay, the future disturbance schedule, the condition label, the simulator, or a recovery oracle. The evaluator records those separately.",
  ],
  components: [
    {
      title: "Phase E: online actuator identification",
      text: "Fits horizontal gripper displacement against past issued commands at lags 0 to 4 to estimate the delay and plant response. Excitation, reliability, fit-quality and ambiguity gates decide when compensation is allowed.",
    },
    {
      title: "Phase F1: contact-aware prediction",
      text: "A frozen learned dynamics model predicts how the gripper and the object evolve through the estimated queue of delayed actions, so the policy sees an estimate of the state its next command will actually meet.",
    },
    {
      title: "Candidate C: supervisory switching",
      text: "A Gaussian CUSUM watches competing lag residuals. On a detected change it suspends stale compensation and resets identification, then re-engages after a reliable fit. It is not residual RL, a general failure classifier, or a library of recovery skills.",
    },
  ],
  evidenceTitle: "Archived held-out confirmations",
  evidenceIntro:
    "Two pre-registered confirmations on reserved episode seeds, run before the V1 packaging. Each row is a different comparison with its own baseline and disturbance set, so the numbers do not add up to one gain.",
  forestAlt:
    "Forest plot of eight held-out success-rate differences in percentage points with 95% confidence intervals. Positive: Phase E versus frozen SAC +44.92 [43.1, 46.7]; contact prediction versus Phase E +9.33 [8.3, 10.4]; corrected gripper-only ablation contrast +8.68 [7.7, 9.7]; Candidate C versus frozen SAC under persistent delay +45.04 [43.4, 46.6]; Candidate C versus the contact-aware reference under transient or on-off delay +3.47 [2.39, 4.58]; Candidate C versus the contact-aware reference under persistent delay +0.51 [0.17, 0.88]; Candidate C versus a cross-episode timing sham +3.17 [2.17, 4.19]. Negative: Candidate C versus frozen SAC under transient or on-off delay, minus 2.22 [minus 3.2, minus 1.3].",
  forestAxis: "Success-rate difference, percentage points",
  forestCaption:
    "95% episode-seed cluster-bootstrap intervals (2,000 draws). Intervals are conditional on three fixed policy seeds. The E/F1 rows pool 6,300 paired episodes each.",
  evidenceDetails: "Comparator definitions",
  comparators: [
    "Frozen SAC: the unmodified SAC+HER policy acting directly on the observation.",
    "Phase E: the frozen policy with actuator-delay compensation from the online estimator alone.",
    "Contact-aware reference: Phase E plus the frozen F1 contact predictor, without Candidate C.",
    "Gripper-only ablation: the same compensation, but only the gripper is rolled forward, not the object.",
    "Timing sham: Candidate C driven by switching times taken from a different episode, to test whether the timing of its decisions matters.",
    "Held-out seeds: 4,000,000 to 4,000,299 for the E/F1 study and 4,000,300 to 4,000,599 for Candidate C. The transient non-inferiority test against frozen SAC (2-point margin) failed.",
  ],
  demosTitle: "Two matched development episodes",
  demosIntro:
    "Policy seed 0, development episode 3,690,000, same initial state and goal in every run. Success means the object ends within 5 cm of the goal after 50 control decisions.",
  demosNote:
    "These were selected to illustrate a recovery and a failure. They are not unbiased estimates. The selection rule and all 20 candidates are in the repository. Rendered robot footage is withheld pending redistribution clearance, so these are numbers only.",
  demoAxis: "Final object-to-goal distance (cm)",
  threshold: "5 cm success threshold",
  selectionLabel: "Selection record",
  smokeTitle: "V1 engineering smoke test",
  smokeIntro:
    "A predeclared fixture that checks the packaged controller, not a new research estimate: 10 development episode seeds, 3 frozen policies, 4 disturbances and 3 controller modes, for 360 application rollouts. All 360 matched their independent original-reference rollouts exactly.",
  smokeCaption: "Success rate over 30 episodes per cell",
  smokeColumns: [
    "Disturbance",
    "Frozen baseline",
    "Contact-aware",
    "Candidate C",
  ],
  smokeNote:
    "Persistent delay goes from 13.3% to 93.3% on this fixture, an 80-point change on 30 episodes. The held-out result above is the better estimate of effect size. The fixed intermittent schedule pulls Candidate C down to 60.0%.",
  progressionTitle: "How the final controller was chosen",
  progressionIntro:
    "Each step was a pre-registered hypothesis with a gate. Several failed, and those results stay in the repository instead of in the controller.",
  kept: "Kept",
  dropped: "Dropped",
  context: "Groundwork",
  reproTitle: "Reproducibility",
  reproIntro:
    "The packaging was built so another person can check every number against frozen inputs.",
  reproNote:
    "The 72-table reproduction ran on the same machine and account that produced the results, so it is not an independent reproduction. The application parity check ran in Linux CI. No independent-machine result is claimed.",
  accessTitle: "Availability",
  access:
    "Source code is MIT licensed. The v1.0.0 release attaches the runtime bundle with the three policy checkpoints and the F1 model under an owner grant, plus SHA-256 sums. Rendered Fetch footage is excluded until third-party mesh rights are cleared.",
};

export const farcContrasts: Contrast[] = [
  {
    label: "Phase E vs frozen SAC",
    value: 44.92,
    low: 43.1,
    high: 46.7,
  },
  {
    label: "Contact prediction vs Phase E",
    value: 9.33,
    low: 8.3,
    high: 10.4,
  },
  {
    label: "Contact vs gripper-only ablation",
    value: 8.68,
    low: 7.7,
    high: 9.7,
  },
  {
    label: "C vs frozen SAC, persistent",
    value: 45.04,
    low: 43.4,
    high: 46.6,
  },
  {
    label: "C vs contact-aware, transient",
    value: 3.47,
    low: 2.39,
    high: 4.58,
  },
  {
    label: "C vs contact-aware, persistent",
    value: 0.51,
    low: 0.17,
    high: 0.88,
  },
  {
    label: "C vs timing sham",
    value: 3.17,
    low: 2.17,
    high: 4.19,
  },
  {
    label: "C vs frozen SAC, transient",
    value: -2.22,
    low: -3.2,
    high: -1.3,
  },
];

export interface DemoRun {
  label: string;
  distance: number;
}

export interface Demo {
  title: string;
  alt: string;
  runs: DemoRun[];
}

export const farcDemos: Demo[] = [
  {
    title: "Persistent three-step delay",
    alt: "Bar chart of final object-to-goal distance under a persistent three-step delay. Nominal baseline 2.45 cm, success. Disturbed baseline 15.77 cm, failure. Candidate C 3.50 cm, success. Contact-aware reference 3.50 cm, success. The success threshold is 5 cm.",
    runs: [
      { label: "Nominal baseline", distance: 2.45 },
      { label: "Disturbed baseline", distance: 15.77 },
      { label: "Candidate C", distance: 3.5 },
      { label: "Contact-aware", distance: 3.5 },
    ],
  },
  {
    title: "Intermittent delay",
    alt: "Bar chart of final object-to-goal distance under the fixed intermittent delay. Nominal baseline 2.45 cm, success. Disturbed baseline 2.89 cm, success. Candidate C 6.13 cm, failure. Contact-aware reference 2.27 cm, success. The success threshold is 5 cm.",
    runs: [
      { label: "Nominal baseline", distance: 2.45 },
      { label: "Disturbed baseline", distance: 2.89 },
      { label: "Candidate C", distance: 6.13 },
      { label: "Contact-aware", distance: 2.27 },
    ],
  },
];

export const farcSmoke: {
  condition: string;
  rates: [string, string, string];
}[] = [
  { condition: "Nominal", rates: ["96.7%", "96.7%", "96.7%"] },
  {
    condition: "Persistent three-step delay",
    rates: ["13.3%", "93.3%", "93.3%"],
  },
  {
    condition: "Position observation noise",
    rates: ["96.7%", "96.7%", "96.7%"],
  },
  {
    condition: "Fixed intermittent delay",
    rates: ["93.3%", "70.0%", "60.0%"],
  },
];

export interface ProgressionStep {
  title: string;
  outcome: "kept" | "dropped" | "context";
  text: string;
  href?: string;
}

export const farcProgression: ProgressionStep[] = [
  {
    title: "Baselines and a failure dataset",
    outcome: "context",
    text: "Frozen SAC+HER FetchPush policies from my quantization project, a causal failure-prediction dataset, and the evaluation harness every later phase reuses.",
  },
  {
    title: "Learned vs reactive failure detection",
    outcome: "context",
    text: "Learned predictors warned earlier than distance and phase-aware detectors at matched false-alarm rates.",
  },
  {
    title: "Warning-triggered recovery",
    outcome: "dropped",
    text: "Triggering a deterministic recovery controller on those warnings made success about 1 point worse than the frozen policy; always-on recovery was 11 points worse.",
    href: farcLinks.phaseC,
  },
  {
    title: "Counterfactual residual corrections",
    outcome: "dropped",
    text: "None of 36 interpretable corrections beat continuing the base policy, and random nudges of the same size rescued and harmed as often.",
    href: farcLinks.phaseD,
  },
  {
    title: "Online actuator identification",
    outcome: "kept",
    text: "Phase E. Changing what the policy sees, instead of what it does, gave the first large recovery under delay.",
  },
  {
    title: "Contact-aware prediction",
    outcome: "kept",
    text: "Phase F1. Rolling the object forward as well as the gripper added a further gain over Phase E.",
  },
  {
    title: "Supervisory switching and change detection",
    outcome: "kept",
    text: "Supervisors, then CUSUM delay-change detection, then mechanism-isolation runs with a timing sham to check that the switching itself carries the effect. Candidate C came out of this.",
  },
  {
    title: "Held-out confirmations",
    outcome: "kept",
    text: "Both confirmations ran once on reserved seeds with pre-registered hypotheses and safety gates.",
  },
  {
    title: "Retraining as the alternative",
    outcome: "dropped",
    text: "Delay-randomized retraining, warm-started fine-tuning and noise-augmented fine-tuning each failed their pre-registered nominal or noise gates, so no conclusion that retraining beats compensation could be drawn.",
  },
  {
    title: "Residual RL on top of Candidate C",
    outcome: "dropped",
    text: "The registered campaign passed its protection gates but failed efficacy: the upper bound of the interval was +0.70 points, under the +2-point threshold.",
    href: farcLinks.residual,
  },
  {
    title: "V1 consolidation",
    outcome: "kept",
    text: "The validated pieces were packaged behind one controller interface with exact parity against the research code.",
  },
];

export const farcReproducibility = [
  "Three frozen SAC+HER checkpoints with their saved normalizers and the frozen F1 model, pinned by SHA-256 in a runtime manifest and checked on install.",
  "Locked Python dependencies, and separate observation, controller and executor layers.",
  "Matched seeds, episode-level traces and paired statistics with 2,000-draw episode-seed cluster-bootstrap intervals.",
  "All 72 historical analysis tables reproduced byte for byte from the archived episodes.",
  "360 application rollouts matched 360 independent reference-loop rollouts exactly.",
  "273 existing scientific source, configuration and result files left unchanged by the packaging.",
  "Ruff, mypy and pytest, with 35 essential release integration tests passing with zero skips in artifact-backed GitHub Actions CI.",
];

export const farcSources = [
  { label: "Repository", href: farcLinks.repository },
  { label: "V1 release report", href: farcLinks.releaseReport },
  { label: "E/F1 held-out confirmation", href: farcLinks.heldout },
  { label: "Candidate C held-out results", href: farcLinks.candidateC },
  { label: "Reproducibility report", href: farcLinks.reproducibility },
  { label: "Portfolio V1 pull request", href: farcLinks.pullRequest },
  { label: "v1.0.0 release", href: farcLinks.release },
];
