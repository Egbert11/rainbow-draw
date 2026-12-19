const melody = [
  [67, 0, 71, 0, 74, 0, 76, 74],
  [71, 0, 67, 0, 69, 71, 0, 0],
  [72, 0, 76, 0, 79, 0, 76, 0],
  [74, 0, 69, 0, 66, 0, 69, 0],
  [71, 0, 74, 0, 79, 0, 76, 74],
  [72, 0, 69, 0, 76, 74, 72, 0],
  [69, 0, 74, 0, 72, 0, 69, 66],
  [67, 0, 71, 0, 67, 0, 0, 0],
];

const chords = [
  [43, 55, 62], // G
  [40, 55, 59], // Em
  [48, 55, 64], // C
  [45, 54, 62], // D/A
  [47, 55, 62], // G/B
  [45, 57, 60], // Am
  [50, 57, 66], // D
  [43, 55, 59], // G
];

export function createBackgroundMusic(ctx: AudioContext): AudioBuffer {
  const sampleRate = 24000;
  const beat = 60 / 80;
  const barLength = 4 * beat;
  const buffer = ctx.createBuffer(1, melody.length * barLength * sampleRate, sampleRate);
  const samples = buffer.getChannelData(0);

  function addNote(note: number, start: number, duration: number, volume: number) {
    const frequency = 440 * 2 ** ((note - 69) / 12);
    const startSample = Math.round(start * sampleRate);
    const noteLength = Math.round(duration * sampleRate);

    for (let index = 0; index < noteLength; index++) {
      const time = index / sampleRate;
      const phase = 2 * Math.PI * frequency * time;
      const attack = Math.min(1, time / 0.012);
      const decay = (1 - index / noteLength) ** 3;
      const tone = Math.sin(phase) + 0.12 * Math.sin(4 * phase) * Math.exp(-15 * time);
      samples[startSample + index] += volume * attack * decay * tone;
    }
  }

  melody.forEach((bar, barIndex) => {
    const start = barIndex * barLength;
    const [bass, middle, upper] = chords[barIndex];
    addNote(bass, start, 1.3, 0.013);
    addNote(middle, start + beat, 0.95, 0.01);
    addNote(upper, start + 2.5 * beat, 0.9, 0.008);

    bar.forEach((note, step) => {
      if (note === 0) return;
      addNote(note, start + step * beat / 2, 0.7, step % 2 === 0 ? 0.032 : 0.022);
    });
  });

  return buffer;
}
