// The net (parts.js) on the graphics chip, which is much faster where a browser lends it. The engine is slow there at what goes step by step
// through time, for it sends each step by itself; so the net comes in thirteen pieces, and between them stand the twelve things of that
// kind (LSTMs), each of which is one program here.
const LSTM = (T, B, H) => /* wgsl */ `
@group(0) @binding(0) var<storage, read> given: array<vec4f>;
@group(0) @binding(1) var<storage, read> own: array<vec4f>;
@group(0) @binding(2) var<storage, read_write> said: array<f32>;
const T = ${T}u; const B = ${B}u; const H = ${H}u; const MANY = 128u; const EACH = H / MANY;
var<workgroup> was: array<f32, H>;
// One song of B, one way through time: each of MANY hands has EACH cells. Of a cell the four gates (in, out, forget, new) lie side by side.
@compute @workgroup_size(128) fn main(@builtin(workgroup_id) group: vec3u, @builtin(local_invocation_index) hand: u32) {
  let b = group.x; let way = group.y;
  var cell: array<f32, EACH>;
  for (var e = 0u; e < EACH; e++) { cell[e] = 0; was[hand * EACH + e] = 0; }
  workgroupBarrier();
  for (var s = 0u; s < T; s++) {
    let t = select(s, T - 1 - s, way == 1u);
    var next: array<f32, EACH>;
    for (var e = 0u; e < EACH; e++) {
      let o = hand * EACH + e;
      var a = given[((t * B + b) * 2u + way) * H + o];
      for (var i = 0u; i < H; i++) { a += own[(way * H + i) * H + o] * was[i]; }
      let gates = 1 / (1 + exp(-a.xyz));
      cell[e] = gates.z * cell[e] + gates.x * tanh(clamp(a.w, -20, 20));
      next[e] = gates.y * tanh(clamp(cell[e], -20, 20));
    }
    workgroupBarrier();
    for (var e = 0u; e < EACH; e++) { let o = hand * EACH + e; was[o] = next[e]; said[((t * 2u + way) * B + b) * H + o] = next[e]; }
    workgroupBarrier();
  }
}`;

/** The net, ready to be run on the graphics chip: `ort` is the engine for that, `packed` promises its file. It throws where there is no such chip to be had. */
export async function gpuNet(ort, packed) {
  const chip = await navigator.gpu.requestAdapter({ powerPreference: "high-performance" });
  // (One that is only acted by the processor is slower than the processor.)
  if (!chip || chip.info?.isFallbackAdapter) throw new Error("no graphics chip is lent");
  const pack = await packed();
  const size = new DataView(pack).getUint32(0, true), told = JSON.parse(new TextDecoder().decode(new Uint8Array(pack, 4, size))), part = ({ at, size }) => new Uint8Array(pack, at, size);
  const shapes = new Map(told.segments.flatMap(({ inputs }) => inputs.map((x) => [x.name, x.dims]))), pieces = [];
  // (Single numbers stay with the processor, which has to know them.)
  for (const s of told.segments) pieces.push(await ort.InferenceSession.create(part(s), { executionProviders: ["webgpu"], graphOptimizationLevel: "all", preferredOutputLocation: Object.fromEntries(s.outputs.map((name) => [name, name !== told.output && shapes.get(name)?.length !== 0 ? "gpu-buffer" : "cpu"])) }));
  const device = await ort.env.webgpu.device, programs = new Map(), last = new Map();
  told.segments.forEach(({ inputs }, i) => inputs.forEach((x) => last.set(x.name, i)));
  const programOf = async ({ T, B, H }) => {
    const key = `${T} ${B} ${H}`;
    if (!programs.has(key)) programs.set(key, await device.createComputePipelineAsync({ layout: "auto", compute: { module: device.createShaderModule({ code: LSTM(T, B, H) }), entryPoint: "main" } }));
    return programs.get(key);
  };
  const steps = [];
  for (const l of told.lstms) {
    const own = device.createBuffer({ size: l.size, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST }), out = device.createBuffer({ size: 8 * l.T * l.B * l.H, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST });
    device.queue.writeBuffer(own, 0, pack, l.at, l.size);
    steps.push({ ...l, own, out, program: await programOf(l), tensor: ort.Tensor.fromGpuBuffer(out, { dataType: "float32", dims: [l.T, 2, l.B, l.H] }) });
  }
  let lost = null;
  const gone = device.lost.then(({ message }) => { lost = new Error(`the chip was taken away: ${message}`); throw lost; });
  gone.catch(() => {});
  return (spec) => (lost ? Promise.reject(lost) : Promise.race([go(spec), gone]));
  async function go(spec) {
    const have = new Map([[told.input, new ort.Tensor("float32", spec, told.inputDims)]]);
    for (const [i, piece] of pieces.entries()) {
      const out = await piece.run(Object.fromEntries(told.segments[i].inputs.map(({ name }) => [name, have.get(name)])));
      for (const name in out) have.set(name, out[name]);
      const step = steps[i];
      if (step) {
        const work = device.createCommandEncoder(), pass = work.beginComputePass();
        pass.setPipeline(step.program);
        pass.setBindGroup(0, device.createBindGroup({ layout: step.program.getBindGroupLayout(0), entries: [have.get(step.g).gpuBuffer, step.own, step.out].map((buffer, binding) => ({ binding, resource: { buffer } })) }));
        pass.dispatchWorkgroups(step.B, 2); pass.end();
        device.queue.submit([work.finish()]);
        have.get(step.g).dispose(); have.delete(step.g); have.set(step.y, step.tensor);
      }
      for (const [name, x] of have) if (last.get(name) === i && x !== steps.find((s) => s.y === name)?.tensor) { x.dispose(); have.delete(name); }
    }
    return have.get(told.output).data;
  }
}
