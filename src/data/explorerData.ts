export const bitWidths = ["fp32", "8", "6", "5", "4", "3", "2"] as const;

export type BitWidth = (typeof bitWidths)[number];
export type MethodId = "ptq" | "qat-finetune" | "qat-scratch";
export type TaskId = "fetch-reach" | "fetch-push";
export type Measurement = readonly [mean: number, low: number, high: number];

export interface ExplorerMethod {
  id: MethodId;
  label: string;
}

export interface ExplorerDataset {
  task: TaskId;
  label: string;
  sourceTable: string;
  results: Record<MethodId, Record<BitWidth, Measurement | null>>;
}

export const methods: ExplorerMethod[] = [
  { id: "ptq", label: "Post-training quantization" },
  { id: "qat-finetune", label: "QAT fine-tune" },
  { id: "qat-scratch", label: "QAT from scratch" },
];

export const datasets: ExplorerDataset[] = [
  {
    task: "fetch-reach",
    label: "FetchReach",
    sourceTable: "Corrected V1 precision results on FetchReach",
    results: {
      ptq: {
        fp32: [100.0, 100, 100],
        "8": [100.0, 100, 100],
        "6": [100.0, 100, 100],
        "5": [98.0, 95, 100],
        "4": [88.0, 84, 91],
        "3": [36.0, 34, 39],
        "2": [0.0, 0, 0],
      },
      "qat-finetune": {
        fp32: [100.0, 100, 100],
        "8": [100.0, 100, 100],
        "6": [100.0, 100, 100],
        "5": [100.0, 100, 100],
        "4": [100.0, 100, 100],
        "3": [44.3, 40, 49],
        "2": [0.7, 0, 2],
      },
      "qat-scratch": {
        fp32: [100.0, 100, 100],
        "8": [100.0, 100, 100],
        "6": [100.0, 100, 100],
        "5": [100.0, 100, 100],
        "4": [99.0, 98, 100],
        "3": [25.0, 22, 29],
        "2": [1.7, 0, 4],
      },
    },
  },
  {
    task: "fetch-push",
    label: "FetchPush",
    sourceTable: "Corrected V1 precision results on FetchPush",
    results: {
      ptq: {
        fp32: [98.3, 98, 99],
        "8": [99.0, 98, 100],
        "6": [98.0, 96, 100],
        "5": [86.7, 81, 95],
        "4": [20.7, 12, 34],
        "3": [7.3, 7, 8],
        "2": [8.0, 8, 8],
      },
      "qat-finetune": {
        fp32: [98.3, 98, 99],
        "8": [97.3, 97, 98],
        "6": [98.7, 98, 99],
        "5": [96.3, 94, 100],
        "4": [38.7, 31, 48],
        "3": [8.0, 8, 8],
        "2": [8.0, 8, 8],
      },
      "qat-scratch": {
        fp32: [98.3, 98, 99],
        "8": [99.7, 99, 100],
        "6": [98.3, 96, 100],
        "5": [98.7, 98, 100],
        "4": [74.0, 67, 78],
        "3": [8.7, 8, 9],
        "2": [8.0, 8, 8],
      },
    },
  },
];

export const explorerDefaults: {
  task: TaskId;
  method: MethodId;
  bits: BitWidth;
} = { task: "fetch-push", method: "qat-scratch", bits: "5" };

export const explorerLabels = {
  notMeasured: "Not measured",
  fp32Label: "fp32 (not quantized)",
  bitsSuffix: "bits",
  interval: "Seed-bootstrap interval",
  successSuffix: "success rate",
};

export const explorerCopy = {
  label: "Interactive",
  title: "How few bits does a robot arm policy need?",
  intro:
    "Pick a task, a quantization method and a bit width to see how often my quantized actor completes the task in QuantRL-Fetch. Each value is the success rate in percent on the same 100 evaluation episodes, as the mean over 3 training seeds, from the corrected V1 results. Weights and activations use the same bit width, and fp32 is the unquantized baseline.",
  taskLegend: "Task",
  methodLegend: "Method",
  bitsLabel: "Bit width",
  bitsHeading: "Bits",
  successLabel: "Success rate",
  tableNote:
    "Mean over 3 training seeds, descriptive seed-bootstrap interval in parentheses.",
  chartCaption:
    "Success rate at every bit width for the selected task. The bright line is the selected method and the grey lines are the other two.",
  sourceLabel: "Source: QuantRL-Fetch V1 research report",
};
