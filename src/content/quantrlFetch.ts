import type { ImageMetadata } from "astro";
import type { ProjectPreview } from "../data/projects";
import { localPath } from "../data/links";
import { mediaCredits } from "./site";
import reachPtq4VsQat4Poster from "../assets/projects/quantrl-fetch.png";
import pushPtq5VsScratch5Poster from "../assets/projects/quantrl-push-ptq5.png";
import reachDistillationPoster from "../assets/projects/quantrl/reach-distillation-poster.png";
import pushIntegerExportPoster from "../assets/projects/quantrl/push-integer-export-poster.png";
import pushCoremlPoster from "../assets/projects/quantrl/push-coreml-w4-poster.png";
import precisionFigure from "../assets/projects/quantrl/precision-methods.png";
import distillationFigure from "../assets/projects/quantrl/distillation-methods.png";
import parityFigure from "../assets/projects/quantrl/export-task-parity.png";

export const quantrlSlug = "quantrl-fetch";

export const quantrlReportPath = localPath(
  "research/quantrl-fetch-v1-report.html",
);

export const quantrlLinks = {
  repository: "https://github.com/m-alan08/quantrl-fetch",
  release: "https://github.com/m-alan08/quantrl-fetch/releases/tag/v1.0.0",
  report: quantrlReportPath,
  releaseReport:
    "https://github.com/m-alan08/quantrl-fetch/releases/download/v1.0.0/quantrl-fetch-v1-report.html",
  verification:
    "https://github.com/m-alan08/quantrl-fetch/releases/download/v1.0.0/VERIFICATION.md",
  reproducibility:
    "https://github.com/m-alan08/quantrl-fetch/releases/download/v1.0.0/REPRODUCIBILITY.md",
};

export interface QuantrlFigure {
  src: ImageMetadata;
  alt: string;
  caption: string;
}

export interface QuantrlClip {
  clip: ProjectPreview;
  facts: { label: string; value: string }[];
  shows: string;
  provenance: string;
}

const fetchClip = (
  file: string,
  poster: ImageMetadata,
  aspect: string,
  label: string,
): ProjectPreview => ({
  video: localPath(`media/${file}`),
  type: "video/mp4",
  poster,
  aspect,
  label,
  credit: mediaCredits.fetch,
});

const factLabels = {
  environment: "Environment",
  precision: "Precision",
  compared: "Compared",
};

export const quantrlFigures = {
  precision: {
    src: precisionFigure,
    alt: "Published V1 figure: final success rate against weight and activation grid bits for PTQ, QAT fine-tune and QAT from scratch on FetchReach and FetchPush, with the FP32 baseline as a dashed line.",
    caption:
      "Published figure. Corrected unsigned-grid Phase 4: 3 training seeds × 100 evaluation episodes per policy. Bands are descriptive seed-bootstrap intervals, not proof of significance. Fine-tune and scratch training budgets differ.",
  },
  distillation: {
    src: distillationFigure,
    alt: "Published V1 figure: held-out success for PTQ, QAT continuation, KD and KD plus RL at 3 and 4 bits on FetchReach and at 4 and 5 bits on FetchPush, with individual seed dots and seed-bootstrap whiskers.",
    caption:
      "Published figure. Fixed-budget comparison: 3 seeds × 100 held-out episodes per point. Dots include individual seeds; whiskers are seed-bootstrap intervals with only three seeds. KD adds offline compute; QAT and KD + RL each add 1,000 online transitions.",
  },
  parity: {
    src: parityFigure,
    alt: "Published V1 figure: export held-out success against source reference success for all 69 export and control rows. Most points sit on the diagonal; Core ML W4 on FetchPush sits below it at 87% against 100%.",
    caption:
      "Published figure. All 69 export and control rows, each 100 matched held-out episodes. Points below the diagonal lose success. Core ML W4 Push is 87% against 100%; task parity does not imply action parity.",
  },
} satisfies Record<string, QuantrlFigure>;

export const quantrlClips = {
  reachQat: {
    clip: fetchClip(
      "quantrl-fetch-ptq4-vs-qat4.mp4",
      reachPtq4VsQat4Poster,
      "728 / 360",
      "Recorded FetchReach simulation over four episodes: a 4-bit post-training quantized policy on the left fails three of them, and the same policy after 4-bit QAT fine-tuning on the right succeeds on all four",
    ),
    facts: [
      { label: factLabels.environment, value: "FetchReach" },
      { label: factLabels.precision, value: "W4A4" },
      {
        label: factLabels.compared,
        value: "PTQ (left), QAT fine-tune (right)",
      },
    ],
    shows:
      "PTQ stops short of the goal in three of these four episodes. After QAT fine-tuning the same policy reaches all four.",
    provenance:
      "Historical demonstration recorded before V1, with less explicit seed records. It illustrates behavior and is not new quantitative evidence.",
  },
  pushQat: {
    clip: fetchClip(
      "quantrl-fetch-push-ptq5-vs-scratch5.mp4",
      pushPtq5VsScratch5Poster,
      "728 / 360",
      "Recorded FetchPush simulation over four episodes: 5-bit post-training quantization on the left fails three of them, and 5-bit QAT from scratch on the right succeeds in three and fails the fourth",
    ),
    facts: [
      { label: factLabels.environment, value: "FetchPush" },
      { label: factLabels.precision, value: "W5A5" },
      {
        label: factLabels.compared,
        value: "PTQ (left), QAT from scratch (right)",
      },
    ],
    shows:
      "PTQ fails three of these four episodes. QAT from scratch pushes the block to the goal in three and fails the fourth.",
    provenance:
      "Historical demonstration recorded before V1. The fourth episode is kept to show that QAT from scratch also fails sometimes.",
  },
  pushExport: {
    clip: fetchClip(
      "quantrl-v1-push-integer-export.mp4",
      pushIntegerExportPoster,
      "768 / 384",
      "Recorded FetchPush simulation on held-out seed 12,000,000: the QAT4 reference policy on the left and its ONNX packed W4 export on the right both fail",
    ),
    facts: [
      { label: factLabels.environment, value: "FetchPush" },
      { label: factLabels.precision, value: "4-bit weights, FP32 compute" },
      {
        label: factLabels.compared,
        value: "QAT4 reference (left), ONNX packed W4 export (right)",
      },
    ],
    shows:
      "Both fail this episode. The export reproduces its source policy, failure included: both reach 61% over 100 held-out episodes.",
    provenance:
      "First deployment held-out seed, chosen before rendering. Excluded from the reported evaluation counts.",
  },
  reachDistillation: {
    clip: fetchClip(
      "quantrl-v1-reach-distillation.mp4",
      reachDistillationPoster,
      "768 / 384",
      "Recorded FetchReach simulation on held-out seed 10,000,000: the FP32 teacher on the left and the teacher-initialized W4A4 distilled student on the right both reach the goal",
    ),
    facts: [
      { label: factLabels.environment, value: "FetchReach" },
      { label: factLabels.precision, value: "FP32 teacher, W4A4 student" },
      {
        label: factLabels.compared,
        value: "Teacher (left), KD student (right)",
      },
    ],
    shows: "Both reach the goal on the first held-out seed.",
    provenance:
      "Seed chosen before rendering. Excluded from the reported evaluation counts.",
  },
  pushCoreml: {
    clip: fetchClip(
      "quantrl-v1-push-coreml-w4.mp4",
      pushCoremlPoster,
      "768 / 384",
      "Recorded FetchPush simulation on held-out seed 12,000,009: the FP32 teacher on the left succeeds and its Core ML W4 conversion on the right fails",
    ),
    facts: [
      { label: factLabels.environment, value: "FetchPush" },
      { label: factLabels.precision, value: "W4 weight-only PTQ" },
      {
        label: factLabels.compared,
        value: "FP32 teacher (left), Core ML W4 (right)",
      },
    ],
    shows:
      "The FP32 policy pushes the block to the goal. The Core ML W4 conversion misses.",
    provenance:
      "Deliberately selected: the lowest held-out seed where Core ML W4 fails. It shows the failure mode, not a random sample.",
  },
} satisfies Record<string, QuantrlClip>;

export const quantrlCopy = {
  subtitle: "Low-precision reinforcement learning for robotic control",
  badges: ["Solo project", "V1.0.0 released", "Simulation only"],
  questionLabel: "Research question",
  question:
    "How do numerical precision, training methodology and deployment execution affect the performance and efficiency of learned robotic controllers?",
  intro:
    "I trained SAC + HER policies for simulated Fetch robot arms, then lowered their precision three ways: quantizing after training, training with quantization, and distilling into a quantized student. I exported the policies to real low-precision formats and measured file size, executed arithmetic, latency and whether the arm still finishes the task.",
  linkLabels: {
    repository: "Repository",
    release: "V1.0.0 release",
    report: "Full research report",
  },
  heroCaption:
    "FetchReach at 4 bits. Left: post-training quantization. Right: the same policy after QAT fine-tuning.",
  sections: {
    outcomes: "Key outcomes",
    precision: "Precision and task performance",
    comparisons: "Policy comparisons",
    distillation: "Distillation and RL post-training",
    deployment: "Actual low-precision deployment",
    limitations: "Failures and limitations",
    artifacts: "Research artifacts",
  },
  outcomes: {
    primary: {
      before: "88%",
      after: "100%",
      to: "to",
      label:
        "FetchReach success at W4A4: post-training quantization, then QAT fine-tuning",
      note: "Mean of 3 training seeds × 100 evaluation episodes.",
    },
    findings: [
      {
        value: "86.7% → 98.7%",
        label: "FetchPush at W5A5: PTQ, then QAT trained from scratch",
      },
      {
        value: "Up to 5.73× smaller",
        label:
          "ONNX packed W4 packages against FP32. INT8 packages are 3.59 to 3.69× smaller.",
      },
      {
        value: "No dependable speedup",
        label:
          "At batch 1 on the tested Apple M5, optimized ONNX FP32 stayed the low-latency default.",
      },
      {
        value: "Mixed",
        label:
          "Distillation plus RL post-training scored above QAT in two of four settings and below it in two.",
      },
    ],
    scaleTitle: "Scale",
    scaleNote:
      "Rollouts reuse the same task and seed identifiers across policies and backends, so 17,100 rollouts are not 17,100 independent scenarios.",
  },
  precision: {
    intro:
      "Weights and activations share one bit width: W4A4 means 4-bit weights and 4-bit activations. Choose a task and a bit width to compare three ways of reaching it.",
    taskLegend: "Task",
    bitsLegend: "Bit width",
    methodLegend: "Highlight a method",
    axisX: "Weight and activation bits",
    axisY: "Success rate",
    fp32: "FP32 baseline",
    readoutTitle: "At",
    interval: "interval",
    takeaways: {
      reach:
        "FetchReach holds at 4 bits once the policy trains with quantization. At 3 bits every method falls below 45%.",
      push: "FetchPush needs one more bit. At 5 bits QAT from scratch reaches 98.7% against 86.7% for PTQ; at 4 bits the best method reaches 74.0%.",
    },
    caption:
      "Corrected V1 grid. Mean of 3 training seeds, 100 evaluation episodes per policy. Shaded bands are descriptive seed-bootstrap intervals, not significance tests. Fine-tune and scratch budgets differ, so this does not compare methods at equal compute.",
    methodTitle: "How this comparison was run",
    method: [
      "Post-training quantization freezes a trained actor and calibrates its quantizer ranges on separate teacher data.",
      "QAT fine-tuning continues a pretrained actor with quantization in the forward pass. QAT from scratch trains with quantization from initialization.",
      "Only the actor is quantized; the critics, biases and reference computation stay FP32. Fake quantization simulates the grid in floating point, so it measures numerical robustness, not hardware speed.",
      "Reach baselines trained for 30,000 transitions and Push baselines for 1,000,000. Fine-tune and scratch budgets differ, so these curves do not isolate training method at equal cost.",
    ],
  },
  comparisons: {
    intro:
      "Same reset, two policies, side by side. These clips show what a few points of success rate look like on the arm. They are illustrations, not extra evidence, and each is labeled with how it was chosen.",
    shows: "What it shows",
  },
  distillation: {
    intro:
      "Could a quantized student learn from the FP32 policy and recover the rest with a little reinforcement learning? I compared this against continuing QAT with the same 1,000 online transitions.",
    compareTitle: "KD + RL against QAT continuation",
    compareIntro:
      "Held-out success, mean of 3 seeds × 100 episodes. Lines span the seed-bootstrap interval.",
    qatLabel: "QAT continuation",
    kdrlLabel: "KD + RL",
    higher: "higher",
    lower: "lower",
    takeaway:
      "KD + RL scored above QAT continuation in two settings and below it in two, including an 8-point drop at 3 bits on FetchReach. With three seeds and wide, overlapping intervals, the effect depends on the task and precision; it is not a consistent improvement.",
    note: "KD also adds offline compute and teacher pretraining, so total compute is not equal. Lower imitation error did not guarantee better closed-loop control.",
  },
  deployment: {
    intro:
      "Fake quantization during training only simulates low precision. To see what actually changes, I exported policies to ONNX Runtime, Core ML, MLX and PyTorch formats and measured each of these separately.",
    layersTitle: "Six things that are easy to conflate",
    layers: [
      {
        term: "Fake quantization",
        text: "Rounds weights and activations to a low-bit grid during training, in floating-point arithmetic. It tests numerical robustness, not speed.",
      },
      {
        term: "Serialized storage",
        text: "Bytes on disk for the exported package. INT8 and packed W4 shrink this substantially.",
      },
      {
        term: "Arithmetic precision",
        text: "What the processor computes with. INT8 exports use INT8 dot products with INT32 accumulation and FP32 scaling. A 4-bit grid stored in an 8-bit container still runs INT8, not INT4.",
      },
      {
        term: "Runtime dequantization",
        text: "ONNX packed W4 weights are unpacked to FP32 during execution and multiplied in FP32. Smaller files, same arithmetic.",
      },
      {
        term: "Inference latency",
        text: "Time per call at batch 1, the case that matters for one robot. Measured over 168,300 timed calls on an Apple M5.",
      },
      {
        term: "Closed-loop performance",
        text: "Whether the exported policy still completes the task on matched held-out episodes.",
      },
    ],
    chartTitle: "Smaller files, not faster calls",
    taskLegend: "Task",
    storageLabel: "Serialized package",
    latencyLabel: "Batch-1 median latency",
    smaller: "smaller",
    backends: {
      ort_fp32: "FP32",
      ort_int8: "INT8",
      ort_packed4: "Packed W4",
    },
    takeaway:
      "Packed W4 files are up to 5.73× smaller, but packed W4 is the slowest at batch 1, and INT8 lands within a microsecond of FP32.",
    caveat:
      "Supplemental ONNX Runtime group: same QAT4 source policy, one CPU thread. Dots are the medians of 3 repeats of 300 calls each. In the primary group the order flips, with FP32 faster than INT8, so no dependable batch-1 win is shown either way.",
    primaryLabel: "Primary group, FP32 against INT8",
    against: "against",
    why: {
      title: "Why smaller is not faster here",
      runtimeLabel: "Same FP32 FetchReach policy, batch-1 median by runtime",
      runtimes: {
        ort: "ONNX Runtime",
        torchscript: "TorchScript",
        torch: "PyTorch",
        coreml: "Core ML",
        mlx: "MLX",
      },
      runtimeTakeaway:
        "Changing the runtime moved the same policy's latency {ratio}×. Changing ONNX Runtime from FP32 to INT8 moved QAT4 latency by under a microsecond in every timing group.",
      macsLabel:
        "Multiply-accumulates per action: FetchReach {reach}, FetchPush {push}. At this size, fixed per-call costs limit what faster arithmetic can save.",
      nodesLabel:
        "CPU kernel nodes when the FetchReach graph moves from fused FP32 to INT8 ({push} for FetchPush): extra casts, scaling, and unfused bias and activation steps.",
      host: "Measured on an Apple M5 with ONNX Runtime 1.32.0. The causal share of each cost was not isolated.",
    },
    batch: {
      title: "Batch size changes the picture",
      intro:
        "Speed of each ONNX export relative to the FP32 export of the same QAT4 policy, from median call latency. Above 1.00× is faster than FP32; below is slower.",
      exportLabel: "Export",
      batchLabel: "Batch",
      tableCaption: "speed relative to FP32, with median call latency in µs",
      takeaway:
        "In this group INT8 is about 1.28× faster than FP32 at batch 8 on both tasks, then loses the lead at batch 64. Packed W4 is slower at every batch size.",
      note: "A single robot cannot batch its own next action, so batch 1 is the control case. Larger batches matter when many robots or environments share one model. Task success was evaluated at batch 1 only.",
    },
    fidelity: {
      title: "Did the exports still behave like the source?",
      int8Value: "0 points",
      int8Label:
        "Change in task success across all {cases} INT8 exports, with no episode changing outcome. The largest action difference was {error}, under the {target} target for exact exports.",
      fp16Value: "{low} to {high} of {episodes}",
      fp16Label:
        "FetchPush W4 episodes that changed outcome when the policy was cast to FP16. Action differences reached {error}. FP16 approximates the policy rather than copying it, even where success rose.",
      fp16Runs:
        "Success by runtime against {reference} for the source, with episodes gained and lost",
      coremlValue: "100%, yet {error}",
      coremlLabel:
        "Core ML W4 kept every FetchReach episode successful while its actions differed from the source by up to {error}. Task success alone is not numerical parity.",
    },
  },
  limitations: {
    intro:
      "Exported models need closed-loop evaluation, not only numerical checks. One Core ML conversion produced a valid, much smaller file and still lost task success.",
    statsTitle: "Core ML W4 on FetchPush",
    stats: {
      success: "Task success, FP32 then Core ML W4",
      paired: "Paired held-out episodes lost and won",
      distance: "Mean final distance to goal",
      size: "Smaller package, but no faster at batch 1",
    },
    coremlNote:
      "Core ML W4 is a new weight-only PTQ conversion with floating-point computation. It does not carry over the original QAT scheme.",
    listTitle: "What this study does not show",
  },
  artifacts: {
    intro:
      "This page summarizes. The full report holds all 11 figures, the exact tables, the statistics and the evidence behind every number here.",
    items: [
      {
        key: "report",
        label: "Full research report",
        detail:
          "Standalone interactive HTML, about 4 MB, opens in your browser.",
      },
      {
        key: "release",
        label: "V1.0.0 release",
        detail:
          "Tagged commit bd33301 with the report, checksums and representative checkpoints.",
      },
      {
        key: "repository",
        label: "Repository",
        detail: "Source code, tests and documentation on GitHub.",
      },
      {
        key: "verification",
        label: "Verification report",
        detail:
          "Clean public checkout: 376 tests passed, 18 skipped, all 158 checkpoints hash-identical.",
      },
      {
        key: "reproducibility",
        label: "Reproduction guide",
        detail: "Locked environment setup and the read-only artifact audit.",
      },
    ],
    releaseCopy: "The same report is also attached to the release:",
    releaseCopyLabel: "download from GitHub",
  },
  scale: {
    rollouts: "held-out rollouts over 400 task and seed identifiers",
    calls: "timed inference calls",
    checkpoints: "original checkpoints preserved",
    tests: "tests passed, 18 skipped, in a fresh public checkout",
  },
  figureOpen: "Open full size",
};
