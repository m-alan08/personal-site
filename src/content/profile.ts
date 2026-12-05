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
      "I'm especially interested in pairing reinforcement learning with higher-level agentic control, and in how robots can recognize failures, recover, and adapt.",
    ],
  ] satisfies RichText[],
  current: [
    [
      "Recently, I've been working on ",
      {
        label: "failure-aware robot control",
        href: project("failure-aware-robot-control"),
      },
      ", ",
      {
        label: "RL post-training for a SmolVLA policy",
        href: project("armlab"),
      },
      ", and ",
      {
        label: "VLA fine-tuning with limited data",
        href: project("vla-finetuning-scaling"),
      },
      ". I also share what I'm learning about robot learning ",
      { label: "in a series on X", href: "https://x.com/alanmozhoor" },
      ".",
    ],
    [
      "Outside research, I'm CTO of ",
      { label: "Ari AI", href: project("ari-ai") },
      ", a security startup, and I co-founded Ascent Math, a math tutoring business.",
    ],
  ] satisfies RichText[],
  previouslyLabel: "Previously, I:",
  previously: [
    [
      "Measured how few bits a robot arm policy needs with quantization-aware RL (",
      { label: "quantrl-fetch", href: project("quantrl-fetch") },
      ").",
    ],
    [
      "Built an AI voice agent for order intake at The Pert Group, handling 150+ interactions a month.",
    ],
    [
      "Trained a CNN to tell tinea from circular eczema in skin images at Georgia Southern University, at about 96% validation accuracy.",
    ],
    ["Built the matching and ranking models for Constellation at HackGT 13."],
  ] satisfies RichText[],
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
