// Two breaks that steal slices from each other: a second contrasting tape raids the bar whenever she speaks, and the main break hears the theft, makes room, and steals the slice back into its own bar.

export const STEAL = {
  steal: {
    letter: ["bite", "raid", "greed"], values: [2, 1, 3],
    prep: (rand, name) => ({ twin: name(["rival", "thief", "other", "mate"]), kit2: rand.pick("steel", "press", "wood", "heavy"), bpm2: rand.int(150, 164) }),
    code: ({ her, many, letter, cuts, row, twin, kit2, bpm2 }) => {
      const s2 = many === 6 ? "[4, 8]" : many === 10 ? "[4, 12, 16]" : "[4, 12]";
      const seq = Array.from({ length: many }, (_, i) => i).join("");
      return `const ${twin} = drums("${kit2}").kick([0, 6, 10])
  .snare(${s2}).hat(n => !(n & 1)).record(${bpm2})
  .level(-2).play(function* () {
    for (let b = [..."${row.join("")}"];;) {
      const i = 2*now.beat
      if (${her}.speaks())
        b.push(...b.splice(0, ${letter}))
      yield heat < .7 || !i || (+b[i] + now.bar) % 3
        ? null : slice(+b[i], { times: 1+i%3 }) } }())
function* ${cuts}(g = [..."${seq}"]) { for (;;) {
  const i = 2*now.beat, rob = ${twin}.at()
  if (rob !== null) g[(i+${letter})%${many}] = rob
  yield rob !== null ? null : show(g.join(""),
    +g[i] === i ? i + ${many}*(now.bar % 2) : slice(+g[i],
      { back: g[i] > i, times: g[i] < i ? 3:1 })) } }`;
    },
  },
};
