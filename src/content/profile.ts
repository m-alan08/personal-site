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
    ["I study computer science and math at Georgia Tech."],
    [
      "Currently, I'm working on ",
      {
        label: "failure-aware robot control",
        href: project("failure-aware-robot-control"),
      },
      ", ",
      {
        label: "RL post-training",
        href: project("armlab"),
      },
      ", and ",
      {
        label: "VLA fine-tuning",
        href: project("vla-finetuning-scaling"),
      },
      ". I also document my robot-learning journey on ",
      { label: "X", href: "https://x.com/alanmozhoor" },
      ".",
    ],
  ] satisfies RichText[],
  current: [
    [
      "I'm especially interested in pairing reinforcement learning with higher-level agentic control, and in how robots can recognize failures, recover, and adapt.",
    ],
    [
      "Outside research, I'm CTO of ",
      { label: "Ari AI", href: "https://ari-ai-lake.vercel.app/" },
      " and co-founder of ",
      { label: "Ascent Math", href: "https://www.joinascentmath.com/" },
      ".",
    ],
  ] satisfies RichText[],
  previouslyLabel: "Previously, I:",
  previously: [
    [
      "Explored policy quantization for robotic control through ",
      { label: "quantrl-fetch", href: project("quantrl-fetch") },
      ".",
    ],
    ["Built an AI voice agent at The Pert Group."],
    ["Conducted machine learning research at Georgia Southern University."],
    ["Developed matching and ranking models for Constellation at HackGT 13."],
  ] satisfies RichText[],
  availability:
    "Open to research collaborations and robotics ML opportunities.",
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
