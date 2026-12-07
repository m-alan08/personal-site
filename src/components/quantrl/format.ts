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

export function fill(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

export function scientific(value: number): string {
  const [mantissa = "", exponent = ""] = value.toExponential(1).split("e");
  const power = String(Number(exponent))
    .split("")
    .map((character) => superscripts[character] ?? character)
    .join("");
  return `${mantissa.replace(/\.0$/, "")} × 10${power}`;
}

const superscripts: Record<string, string> = {
  "-": "\u207b",
  "0": "\u2070",
  "1": "\u00b9",
  "2": "\u00b2",
  "3": "\u00b3",
  "4": "\u2074",
  "5": "\u2075",
  "6": "\u2076",
  "7": "\u2077",
  "8": "\u2078",
  "9": "\u2079",
};
