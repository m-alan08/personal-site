import { plannerLinks } from "./planner";
import { quantrlReportPath } from "./quantrlFetch";
export interface KeyResult {
  kind: "result";
  value: string;
  label: string;
  context: string;
  source: { label: string; href: string };
}

export interface StatusNote {
  kind: "status";
  text: string;
}

export interface CaseStudyExtras {
  highlight: KeyResult | StatusNote;
  enhanceImages?: boolean;
}

export const caseStudyLabels = {
  keyResult: "Key result",
  status: "Status",
  onThisPage: "On this page",
  demo: "Try it",
  problem: "Problem",
  role: "My role",
  approach: "Approach",
  results: "Results",
  figures: "Figures",
  limitations: "Limitations",
  lessons: "What I learned",
  sources: "Sources",
  architecture: "Architecture",
  progression: "Research progression",
  reproducibility: "Reproducibility",
  planned: "Planned",
  links: "Project links",
  badges: "Project facts",
  step: "Step",
  atAGlance: "At a glance",
  question: "Question",
  scope: "Scope",
  contribution: "My part",
};

export const caseStudyExtras: Record<string, CaseStudyExtras> = {
  "ascent-math": {
    highlight: {
      kind: "status",
      text: "Operations software for Ascent Math.",
    },
  },
  "failure-aware-robot-control": {
    highlight: {
      kind: "result",
      value: "+45.04 pts",
      label:
        "success rate for Candidate C over the frozen SAC policy under held-out persistent actuator delay",
      context:
        "95% CI [43.4, 46.6], conditional on three policy seeds. Under transient or on-off delay the same controller is 2.22 points worse than the frozen policy.",
      source: {
        label: "Candidate C held-out results",
        href: "https://github.com/m-alan08/failure-aware-robot-control/blob/main/docs/PHASE_G4_RESULTS.md",
      },
    },
  },
  "quantrl-fetch": {
    highlight: {
      kind: "result",
      value: "100%",
      label:
        "FetchReach success at W4A4 after QAT fine-tuning, against 88.0% for post-training quantization",
      context:
        "Mean of 3 training seeds × 100 evaluation episodes, corrected V1 grid.",
      source: {
        label: "V1 research report",
        href: quantrlReportPath,
      },
    },
  },
  "block-navigation-policy": {
    highlight: {
      kind: "result",
      value: "96.5%",
      label:
        "of runs reach the target, against 100% for a scripted planner that has the full map",
      context:
        "200 held-out runs per controller on new layouts like the ones it trained on, with nothing pushed or moved.",
      source: {
        label: "Training write-up",
        href: plannerLinks.writeup,
      },
    },
  },
  "ari-ai": {
    highlight: {
      kind: "result",
      value: "7.1%",
      label:
        "of held-out episodes end with a compromise under the Double DQN defense policy",
      context:
        "Down from 83.0% for tuned threshold rules, at the cost of a 75% false disruption rate, in the simulated 10-node defense lab (5 seeds, 100 episodes each).",
      source: {
        label: "rl-defense evaluation",
        href: "https://github.com/adamissac/ari-ai/blob/main/rl-defense/README.md",
      },
    },
  },
  armlab: {
    enhanceImages: true,
    highlight: {
      kind: "status",
      text: "The SGS teacher pipeline is built and runs in simulation; distilling it into SmolVLA with DAgger and evaluating on the SO-101 arm are next.",
    },
  },
  constellation: {
    highlight: {
      kind: "status",
      text: "A 36-hour HackGT 13 prototype; its ranking models were measured on simulated outcomes only, and the real-data training path has not been run.",
    },
  },
  "vla-finetuning-scaling": {
    highlight: {
      kind: "status",
      text: "The repository and environment are being set up and no experiments have run; next is fine-tuning SmolVLA, pi0, and ACT on LIBERO.",
    },
  },
};
