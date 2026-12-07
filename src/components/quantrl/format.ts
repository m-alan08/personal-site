import type { PrecisionMethod, QuantrlTask } from "../../data/quantrlResults";

export const taskLabels: Record<QuantrlTask, string> = {
  reach: "FetchReach",
  push: "FetchPush",
};

export const methodStyles: Record<
  PrecisionMethod,
  { label: string; stroke: string; band: string; marker: string; dash?: string }
> = {
  ptq: {
    label: "PTQ",
    stroke: "stroke-ink/70",
    band: "fill-ink/[0.07]",
    marker: "rounded-full border-2 border-ink/70 bg-canvas",
    dash: "5 4",
  },
  qat_finetune: {
    label: "QAT fine-tune",
    stroke: "stroke-chart-blue",
    band: "fill-chart-blue/15",
    marker: "rounded-full bg-chart-blue",
  },
  qat_scratch: {
    label: "QAT from scratch",
    stroke: "stroke-chart-gold",
    band: "fill-chart-gold/15",
    marker: "rotate-45 bg-chart-gold",
  },
};

export function percent(value: number, digits = 1): string {
  return `${(value * 100).toFixed(digits)}%`;
}

export function kib(bytes: number): string {
  return (bytes / 1024).toFixed(2);
}
