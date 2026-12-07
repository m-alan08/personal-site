export type QuantrlTask = "reach" | "push";

export type PrecisionMethod = "ptq" | "qat_finetune" | "qat_scratch";

export type DistillMethod = "ptq" | "qat_adaptive" | "kd" | "kd_rl";

export type DeployBackend = "ort_fp32" | "ort_int8" | "ort_packed4";

export interface PrecisionPoint {
  task: QuantrlTask;
  method: PrecisionMethod;
  bits: number;
  mean: number;
  low: number;
  high: number;
}

export interface DistillPoint {
  task: QuantrlTask;
  bits: number;
  method: DistillMethod;
  mean: number;
  low: number;
  high: number;
}

export interface DeployPoint {
  task: QuantrlTask;
  backend: DeployBackend;
  bytes: number;
  medianUs: number;
  repeatMediansUs: number[];
  success: number;
}

export const quantrlRelease = {
  tag: "v1.0.0",
  commit: "bd33301056d8c106e9bcd26a036e78e7108a10f6",
};

export const quantrlScale = {
  distillationRollouts: 10200,
  deploymentRollouts: 6900,
  combinedRollouts: 17100,
  taskSeedIdentifiers: 400,
  timedCalls: 168300,
  checkpoints: 158,
  testsPassed: 376,
  testsSkipped: 18,
};

export const fp32Baseline: Record<
  QuantrlTask,
  { mean: number; low: number; high: number }
> = {
  reach: { mean: 1.0, low: 1.0, high: 1.0 },
  push: { mean: 0.9833333333333334, low: 0.98, high: 0.99 },
};

export const precisionResults: PrecisionPoint[] = [
  { task: "reach", method: "ptq", bits: 2, mean: 0.0, low: 0.0, high: 0.0 },
  {
    task: "reach",
    method: "ptq",
    bits: 3,
    mean: 0.36,
    low: 0.34,
    high: 0.3899999999999999,
  },
  { task: "reach", method: "ptq", bits: 4, mean: 0.88, low: 0.84, high: 0.91 },
  {
    task: "reach",
    method: "ptq",
    bits: 5,
    mean: 0.98,
    low: 0.9499999999999998,
    high: 1.0,
  },
  { task: "reach", method: "ptq", bits: 6, mean: 1.0, low: 1.0, high: 1.0 },
  { task: "reach", method: "ptq", bits: 8, mean: 1.0, low: 1.0, high: 1.0 },
  {
    task: "reach",
    method: "qat_finetune",
    bits: 2,
    mean: 0.0066666666666666,
    low: 0.0,
    high: 0.02,
  },
  {
    task: "reach",
    method: "qat_finetune",
    bits: 3,
    mean: 0.4433333333333333,
    low: 0.4000000000000001,
    high: 0.49,
  },
  {
    task: "reach",
    method: "qat_finetune",
    bits: 4,
    mean: 1.0,
    low: 1.0,
    high: 1.0,
  },
  {
    task: "reach",
    method: "qat_finetune",
    bits: 5,
    mean: 1.0,
    low: 1.0,
    high: 1.0,
  },
  {
    task: "reach",
    method: "qat_finetune",
    bits: 6,
    mean: 1.0,
    low: 1.0,
    high: 1.0,
  },
  {
    task: "reach",
    method: "qat_finetune",
    bits: 8,
    mean: 1.0,
    low: 1.0,
    high: 1.0,
  },
  {
    task: "reach",
    method: "qat_scratch",
    bits: 2,
    mean: 0.0166666666666666,
    low: 0.0,
    high: 0.04,
  },
  {
    task: "reach",
    method: "qat_scratch",
    bits: 3,
    mean: 0.25,
    low: 0.22,
    high: 0.29,
  },
  {
    task: "reach",
    method: "qat_scratch",
    bits: 4,
    mean: 0.99,
    low: 0.98,
    high: 1.0,
  },
  {
    task: "reach",
    method: "qat_scratch",
    bits: 5,
    mean: 1.0,
    low: 1.0,
    high: 1.0,
  },
  {
    task: "reach",
    method: "qat_scratch",
    bits: 6,
    mean: 1.0,
    low: 1.0,
    high: 1.0,
  },
  {
    task: "reach",
    method: "qat_scratch",
    bits: 8,
    mean: 1.0,
    low: 1.0,
    high: 1.0,
  },
  { task: "push", method: "ptq", bits: 2, mean: 0.08, low: 0.08, high: 0.08 },
  {
    task: "push",
    method: "ptq",
    bits: 3,
    mean: 0.0733333333333333,
    low: 0.07,
    high: 0.08,
  },
  {
    task: "push",
    method: "ptq",
    bits: 4,
    mean: 0.2066666666666666,
    low: 0.12,
    high: 0.34,
  },
  {
    task: "push",
    method: "ptq",
    bits: 5,
    mean: 0.8666666666666667,
    low: 0.81,
    high: 0.9499999999999998,
  },
  { task: "push", method: "ptq", bits: 6, mean: 0.98, low: 0.96, high: 1.0 },
  { task: "push", method: "ptq", bits: 8, mean: 0.99, low: 0.98, high: 1.0 },
  {
    task: "push",
    method: "qat_finetune",
    bits: 2,
    mean: 0.08,
    low: 0.08,
    high: 0.08,
  },
  {
    task: "push",
    method: "qat_finetune",
    bits: 3,
    mean: 0.08,
    low: 0.08,
    high: 0.08,
  },
  {
    task: "push",
    method: "qat_finetune",
    bits: 4,
    mean: 0.3866666666666666,
    low: 0.31,
    high: 0.48,
  },
  {
    task: "push",
    method: "qat_finetune",
    bits: 5,
    mean: 0.9633333333333332,
    low: 0.94,
    high: 1.0,
  },
  {
    task: "push",
    method: "qat_finetune",
    bits: 6,
    mean: 0.9866666666666668,
    low: 0.98,
    high: 0.99,
  },
  {
    task: "push",
    method: "qat_finetune",
    bits: 8,
    mean: 0.9733333333333332,
    low: 0.97,
    high: 0.98,
  },
  {
    task: "push",
    method: "qat_scratch",
    bits: 2,
    mean: 0.08,
    low: 0.08,
    high: 0.08,
  },
  {
    task: "push",
    method: "qat_scratch",
    bits: 3,
    mean: 0.0866666666666666,
    low: 0.08,
    high: 0.09,
  },
  {
    task: "push",
    method: "qat_scratch",
    bits: 4,
    mean: 0.7400000000000001,
    low: 0.67,
    high: 0.7799999999999999,
  },
  {
    task: "push",
    method: "qat_scratch",
    bits: 5,
    mean: 0.9866666666666668,
    low: 0.98,
    high: 1.0,
  },
  {
    task: "push",
    method: "qat_scratch",
    bits: 6,
    mean: 0.9833333333333334,
    low: 0.96,
    high: 1.0,
  },
  {
    task: "push",
    method: "qat_scratch",
    bits: 8,
    mean: 0.9966666666666668,
    low: 0.99,
    high: 1.0,
  },
];

export const distillationResults: DistillPoint[] = [
  {
    task: "push",
    bits: 4,
    method: "kd",
    mean: 0.2266666666666666,
    low: 0.11,
    high: 0.32,
  },
  {
    task: "push",
    bits: 4,
    method: "kd_rl",
    mean: 0.2666666666666666,
    low: 0.12,
    high: 0.43,
  },
  {
    task: "push",
    bits: 4,
    method: "ptq",
    mean: 0.2433333333333333,
    low: 0.08,
    high: 0.4000000000000001,
  },
  {
    task: "push",
    bits: 4,
    method: "qat_adaptive",
    mean: 0.2166666666666666,
    low: 0.1,
    high: 0.42,
  },
  {
    task: "push",
    bits: 5,
    method: "kd",
    mean: 0.8366666666666666,
    low: 0.7600000000000001,
    high: 0.92,
  },
  {
    task: "push",
    bits: 5,
    method: "kd_rl",
    mean: 0.8766666666666666,
    low: 0.81,
    high: 0.94,
  },
  {
    task: "push",
    bits: 5,
    method: "ptq",
    mean: 0.8666666666666666,
    low: 0.7399999999999999,
    high: 0.96,
  },
  {
    task: "push",
    bits: 5,
    method: "qat_adaptive",
    mean: 0.91,
    low: 0.88,
    high: 0.96,
  },
  {
    task: "reach",
    bits: 3,
    method: "kd",
    mean: 0.4133333333333333,
    low: 0.3499999999999999,
    high: 0.45,
  },
  {
    task: "reach",
    bits: 3,
    method: "kd_rl",
    mean: 0.3233333333333333,
    low: 0.05,
    high: 0.56,
  },
  {
    task: "reach",
    bits: 3,
    method: "ptq",
    mean: 0.4066666666666667,
    low: 0.33,
    high: 0.55,
  },
  {
    task: "reach",
    bits: 3,
    method: "qat_adaptive",
    mean: 0.4033333333333333,
    low: 0.31,
    high: 0.5,
  },
  {
    task: "reach",
    bits: 4,
    method: "kd",
    mean: 0.92,
    low: 0.89,
    high: 0.9499999999999998,
  },
  {
    task: "reach",
    bits: 4,
    method: "kd_rl",
    mean: 0.9833333333333334,
    low: 0.97,
    high: 0.99,
  },
  {
    task: "reach",
    bits: 4,
    method: "ptq",
    mean: 0.8866666666666667,
    low: 0.86,
    high: 0.93,
  },
  {
    task: "reach",
    bits: 4,
    method: "qat_adaptive",
    mean: 0.9633333333333332,
    low: 0.9499999999999998,
    high: 0.97,
  },
];

export const deploymentResults: DeployPoint[] = [
  {
    task: "reach",
    backend: "ort_fp32",
    bytes: 287116,
    medianUs: 9.167,
    repeatMediansUs: [9.125, 9.084, 9.25],
    success: 1.0,
  },
  {
    task: "reach",
    backend: "ort_int8",
    bytes: 80006,
    medianUs: 8.292,
    repeatMediansUs: [8.542, 8.1665, 8.25],
    success: 1.0,
  },
  {
    task: "reach",
    backend: "ort_packed4",
    bytes: 54776,
    medianUs: 12.417,
    repeatMediansUs: [12.375, 12.416, 12.5],
    success: 1.0,
  },
  {
    task: "push",
    backend: "ort_fp32",
    bytes: 567876,
    medianUs: 11.542,
    repeatMediansUs: [11.458, 11.625, 11.666],
    success: 0.61,
  },
  {
    task: "push",
    backend: "ort_int8",
    bytes: 153775,
    medianUs: 11.042,
    repeatMediansUs: [11.042, 11.042, 11.083],
    success: 0.61,
  },
  {
    task: "push",
    backend: "ort_packed4",
    bytes: 99110,
    medianUs: 19.833,
    repeatMediansUs: [19.625, 19.833, 20.0],
    success: 0.61,
  },
];

export const primaryBatch1Us: Record<
  QuantrlTask,
  { fp32: number; int8: number }
> = {
  reach: { fp32: 8.209, int8: 8.791 },
  push: { fp32: 10.875, int8: 11.5205 },
};

export const coremlPushW4 = {
  referenceSuccess: 1.0,
  success: 0.87,
  pairedLosses: 13,
  pairedWins: 0,
  referenceFinalDistanceM: 0.0218969045470275,
  finalDistanceM: 0.042566509569061,
  bytes: 83869,
  fp32Bytes: 570236,
  medianUs: 33.208,
  fp32MedianUs: 33.583,
};
