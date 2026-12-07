import type { ProjectImage, ProjectPreview } from "../data/projects";
import { localPath } from "../data/links";
import { mediaCredits } from "./site";
import farcRecovery from "../assets/projects/farc-recovery.png";
import farcLimitation from "../assets/projects/farc-limitation.png";
import quantrlReachFp32 from "../assets/projects/quantrl-reach-fp32.png";
import quantrlFp32VsPtq4 from "../assets/projects/quantrl-fp32-vs-ptq4.png";
import quantrlPtq4VsQat4 from "../assets/projects/quantrl-fetch.png";
import quantrlPushPtq5 from "../assets/projects/quantrl-push-ptq5.png";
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
  "quantrl-fetch": {
    problem: {
      kind: "video",
      tag: sceneTags.simulation,
      caption:
        "The fp32 FetchReach policy on four evaluation episodes. The red dot is the goal.",
      clip: fetchClip(
        "quantrl-fetch-reach-fp32.mp4",
        quantrlReachFp32,
        "1 / 1",
        "Recorded FetchReach simulation of the full-precision policy reaching four goals",
      ),
    },
    approach: {
      kind: "video",
      tag: sceneTags.simulation,
      caption:
        "Left: the fp32 actor (seed 0). Right: the same actor after 4-bit PTQ, which fails 11 of 100 evaluation episodes for this seed, ending 5.1 to 5.5 cm from the goal.",
      clip: fetchClip(
        "quantrl-fetch-fp32-vs-ptq4.mp4",
        quantrlFp32VsPtq4,
        "728 / 360",
        "Recorded FetchReach simulation: the fp32 policy beside the same policy after 4-bit post-training quantization",
      ),
    },
    results: {
      kind: "video",
      tag: sceneTags.simulation,
      caption:
        "Left: 4-bit PTQ. Right: the same actor after 4-bit QAT fine-tuning, which succeeds on all 11 episodes that 4-bit PTQ fails.",
      clip: fetchClip(
        "quantrl-fetch-ptq4-vs-qat4.mp4",
        quantrlPtq4VsQat4,
        "728 / 360",
        "Recorded FetchReach simulation: 4-bit post-training quantization beside 4-bit quantization-aware fine-tuning",
      ),
    },
    limitations: {
      kind: "video",
      tag: sceneTags.simulation,
      caption:
        "FetchPush at 5 bits. Left: 5-bit PTQ, 84 percent over 100 episodes for this seed. Right: 5-bit QAT from scratch, 98 percent; the fourth episode is one it fails.",
      clip: fetchClip(
        "quantrl-fetch-push-ptq5-vs-scratch5.mp4",
        quantrlPushPtq5,
        "728 / 360",
        "Recorded FetchPush simulation: 5-bit post-training quantization beside 5-bit quantization-aware training from scratch",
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
