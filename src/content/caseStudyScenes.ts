import type { ProjectImage, ProjectPreview } from "../data/projects";
import { localPath } from "../data/links";
import { mediaCredits } from "./site";
import farcRecovery from "../assets/projects/farc-recovery.png";
import farcLimitation from "../assets/projects/farc-limitation.png";
import ariLiveDefense from "../assets/projects/ari-live-defense.png";
import armlabWrist from "../assets/projects/armlab-wrist.jpg";
import constellationShowcase from "../assets/projects/constellation-showcase.png";
import constellationHome from "../assets/projects/constellation.png";

export const sceneTags = {
  simulation: "Recorded simulation",
  concept: "Conceptual diagram",
  plan: "Planned pipeline",
  screen: "Product screenshot",
  camera: "Camera frame",
};

export type Scene = { tag: string } & (
  | { kind: "video"; caption: string; clip: ProjectPreview }
  | { kind: "image"; image: ProjectImage }
  | { kind: "diagram" }
  | { kind: "controller" }
);

type SceneMap = Partial<Record<string, Scene>>;

const fetchClip = (
  file: string,
  poster: ProjectPreview["poster"],
  aspect: string,
  label: string,
  offset?: number,
): ProjectPreview => ({
  video: localPath(`media/${file}`),
  type: "video/mp4",
  aspect: offset === undefined ? aspect : "960 / 472",
  crop: offset === undefined ? undefined : { width: 200, offset },
  credit: mediaCredits.fetch,
  poster,
  label,
});

export const caseStudyScenes: Record<string, SceneMap> = {
  "failure-aware-robot-control": {
    problem: {
      kind: "video",
      tag: sceneTags.simulation,
      caption:
        "Matched FetchPush episode. Without delay the frozen policy ends 2.5 cm from the goal; under a persistent three-step actuator delay the same policy ends 15.8 cm away and fails.",
      clip: fetchClip(
        "farc-persistent-recovery.mp4",
        farcRecovery,
        "",
        "Recorded FetchPush simulation: the nominal baseline reaches the goal while the disturbed baseline under persistent three-step delay misses it",
        0,
      ),
    },
    approach: {
      kind: "controller",
      tag: sceneTags.concept,
    },
    results: {
      kind: "video",
      tag: sceneTags.simulation,
      caption:
        "Same episode and delay. The disturbed baseline ends at 15.8 cm (failure); Candidate C identifies the delay, compensates and ends at 3.5 cm (success).",
      clip: fetchClip(
        "farc-persistent-recovery.mp4",
        farcRecovery,
        "",
        "Recorded FetchPush simulation under persistent three-step delay: the disturbed baseline fails while Candidate C recovers and succeeds",
        50,
      ),
    },
    limitations: {
      kind: "video",
      tag: sceneTags.simulation,
      caption:
        "Fixed intermittent delay. Here the disturbed baseline succeeds at 2.9 cm, while Candidate C keeps switching and fails at 6.1 cm.",
      clip: fetchClip(
        "farc-intermittent-limitation.mp4",
        farcLimitation,
        "",
        "Recorded FetchPush simulation under intermittent delay: the disturbed baseline succeeds while Candidate C fails",
        50,
      ),
    },
  },
  "ari-ai": {
    approach: {
      kind: "diagram",
      tag: sceneTags.concept,
    },
    results: {
      kind: "image",
      tag: sceneTags.screen,
      image: {
        src: ariLiveDefense,
        alt: "Ari Live Defense map in the current console, labelled sample layout: internet, gateway, API, identity, payments and database components with health states and dashed dependency lines",
        fit: "contain",
      },
    },
  },
  armlab: {
    approach: {
      kind: "diagram",
      tag: sceneTags.plan,
    },
    results: {
      kind: "image",
      tag: sceneTags.camera,
      image: {
        src: armlabWrist,
        alt: "Calibration frame from the SO-101 wrist camera, looking past the open gripper jaws at the white table",
        fit: "contain",
      },
    },
  },
  constellation: {
    problem: {
      kind: "image",
      tag: sceneTags.screen,
      image: {
        src: constellationShowcase,
        alt: "Three Constellation app screens side by side: a match profile with reasons to talk, the HackGT 13 home screen with nearby matches, and the network view",
        fit: "contain",
      },
    },
    approach: {
      kind: "diagram",
      tag: sceneTags.concept,
    },
    results: {
      kind: "image",
      tag: sceneTags.screen,
      image: {
        src: constellationHome,
        alt: "Constellation app home screen with nearby discovery settings and a suggested introduction",
        fit: "contain",
      },
    },
  },
};
