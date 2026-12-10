export const playgroundCopy = {
  title: "Try my trained arm policy",
  intro:
    "A robot arm policy I trained runs in this tab. Click or drag to place the blue target.",
  projectSlug: "live-arm-policy",
  stageLabel:
    "Robot arm playground. Click or drag to place the target and the robot reaches for it.",
  noScript: "The policy needs JavaScript to run.",
  hint: "give me somewhere to reach",
  status: {
    loading: "loading the policy...",
    reaching: "reaching...",
    following: "following...",
    reached: "got it!",
    missed: "not quite, try again?",
    table: "that's inside the table",
    far: "too far for me",
    error: "the policy did not load",
  },
  metrics: {
    distance: "Distance",
    steps: "Reached in",
    latency: "Decision time",
    running: "Running",
  },
  explore: "How it works",
  controllerLegend: "Controller",
  controllers: {
    policy: "Learned policy (SAC + HER)",
    proportional: "Proportional controller (scripted)",
  },
  precisionLegend: "Policy precision",
  depthLabel: "Target depth",
  depthNote:
    "The side view hides depth, so the target's sideways offset lives here.",
  benchmark: "Run the 100 evaluation targets",
  benchmarkLabel: "Evaluation results",
  benchmarkHeaders: ["Run", "Success", "Mean final distance"],
  benchmarkRows: {
    browser: "In this tab",
    surrogate: "Same model, Python",
    mujoco: "MuJoCo, offline",
  },
  proportionalNote:
    "The proportional controller is a hand-written rule, not learned: it pushes straight toward the target. It runs on the same arm model so you can compare.",
  replay: "Replay from the start",
  stepLabel: "Step",
  notYet: "not yet",
};
