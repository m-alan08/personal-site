import { localPath } from "../data/links";

export interface WritingLink {
  title: string;
  href: string;
  note: string;
}

export type RichText = (string | { label: string; href: string })[];

const project = (slug: string) => localPath(`projects/${slug}/`);

export const profile = {
  name: "Alan Mozhoor",
  portraitAlt: "Headshot of Alan Mozhoor in a navy suit and tie",
  tagline: "Georgia Tech · Robot learning",
  intro: [
    [
      "I study math and computer science at Georgia Tech, and I'm interested in physical intelligence and robot learning.",
    ],
    [
      "Most of my questions are about how a robot divides its decisions between a fast learned controller and a slower planner or vision-language-action model. When should it keep acting on its own, and when should it stop, recover, or ask a higher-level model for help?",
    ],
  ] satisfies RichText[],
  current: [
    [
      "I recently released ",
      {
        label: "Failure-Aware Robot Control",
        href: project("failure-aware-robot-control"),
      },
      ", an independent simulation study in which a frozen reinforcement learning policy recovers from actuator delay through online actuator identification and learned contact prediction, without retraining.",
    ],
    [
      "On a team robot arm project, I'm building the ",
      {
        label: "RL post-training pipeline",
        href: project("armlab"),
      },
      " for a SmolVLA pick-and-place policy. I'm also setting up a ",
      {
        label: "study of VLA fine-tuning",
        href: project("vla-finetuning-scaling"),
      },
      " with little data. Before this, I ",
      {
        label: "measured how few bits a robot arm policy needs",
        href: project("quantrl-fetch"),
      },
      " with quantization-aware reinforcement learning.",
    ],
    [
      "Outside research, I'm CTO of ",
      { label: "Ari AI, a security startup", href: project("ari-ai") },
      " that reproduces exploits in a sandbox and checks patches, and I co-founded Ascent Math, a math tutoring business. Lately I've been reading about world action models and about how a higher-level agent should decide when to call a learned controller. I post what I'm learning about RL for robotics ",
      { label: "in a series on X", href: "https://x.com/alanmozhoor" },
      ".",
    ],
  ] satisfies RichText[],
  previouslyLabel: "Previously, I:",
  previously: [
    "Built an AI voice agent for order intake and follow-ups at The Pert Group, handling 150+ interactions a month (November 2025 to August 2026).",
    "Trained a CNN to tell tinea from circular eczema in skin images in a Georgia Southern University research program, at about 96% validation accuracy (summer 2025).",
    "Built the matching and ranking models for Constellation, a 36-hour team project at HackGT 13 (September 2026).",
  ],
  availability:
    "Open to research collaborations and robotics machine learning roles.",
  education: {
    school: "Georgia Institute of Technology",
    shortName: "Georgia Tech",
    city: "Atlanta",
    field: "Mathematics and Computer Science",
    graduation: "Expected May 2029",
  },
};

export const writing: { links: WritingLink[] } = {
  links: [
    {
      title: "Learning RL for robotics",
      href: "https://x.com/alanmozhoor",
      note: "My ongoing post series on X about what I'm learning.",
    },
    {
      title: "Failure-Aware Robot Control: V1 release report",
      href: "https://github.com/m-alan08/failure-aware-robot-control/blob/main/release/public/portfolio_v1_release_report.md",
      note: "Measured demonstrations, the engineering evaluation and their limits.",
    },
    {
      title: "Failure-Aware Robot Control: held-out confirmations",
      href: "https://github.com/m-alan08/failure-aware-robot-control/blob/main/docs/PHASE_G4_RESULTS.md",
      note: "Pre-registered held-out results for the supervisory controller.",
    },
    {
      title: "quantrl-fetch results and method",
      href: "https://github.com/m-alan08/quantrl-fetch#key-results",
      note: "Results tables, method, reproduction steps and limitations for my quantization-aware RL experiments.",
    },
  ],
};
