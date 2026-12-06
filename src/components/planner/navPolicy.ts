export interface PolicyManifest {
  weights: string;
  bytes: number;
  layers: [number, number][];
  activation: "tanh";
}

export interface Policy {
  layers: {
    inputs: number;
    outputs: number;
    weight: Float32Array;
    bias: Float32Array;
  }[];
}

export function buildPolicy(
  manifest: PolicyManifest,
  buffer: ArrayBuffer,
): Policy {
  const all = new Float32Array(buffer);
  let offset = 0;
  const layers = manifest.layers.map(([inputs, outputs]) => {
    const weight = all.subarray(offset, offset + inputs * outputs);
    offset += inputs * outputs;
    const bias = all.subarray(offset, offset + outputs);
    offset += outputs;
    return { inputs, outputs, weight, bias };
  });
  if (offset !== all.length) throw new Error("policy size");
  return { layers };
}

export function act(policy: Policy, observation: ArrayLike<number>) {
  let input = Float64Array.from(observation);
  policy.layers.forEach((layer, index) => {
    const output = new Float64Array(layer.outputs);
    for (let o = 0; o < layer.outputs; o += 1) {
      let sum = layer.bias[o];
      const row = o * layer.inputs;
      for (let i = 0; i < layer.inputs; i += 1)
        sum += layer.weight[row + i] * input[i];
      output[o] =
        index < policy.layers.length - 1
          ? Math.tanh(sum)
          : Math.min(1, Math.max(-1, sum));
    }
    input = output;
  });
  return input;
}
