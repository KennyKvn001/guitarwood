// Copyright 2026 Earwood
// YIN normalized difference, limited to the range of the guitar exercises.
export function detectNote(data: Float32Array, rate: number) {
  const size = data.length / 2;
  let energy = 0;
  for (let i = 0; i < size; i++) {
    energy += data[i] ** 2;
  }
  if (Math.sqrt(energy / size) < 0.006) {
    return null;
  }
  let sum = 0,
    previous = 1;
  for (let lag = 1; lag < Math.min(size, rate / 73); lag++) {
    let difference = 0;
    for (let i = 0; i < size; i++) {
      difference += (data[i] - data[i + lag]) ** 2;
    }
    sum += difference;
    const score = (difference * lag) / sum;
    if (lag > rate / 900 && previous < 0.15 && score > previous) {
      return Math.round(69 + 12 * Math.log2(rate / (lag - 1) / 440));
    }
    previous = score;
  }
  return null;
}
