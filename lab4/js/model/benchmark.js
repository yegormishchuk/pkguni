import { RasterEngine as R } from './RasterEngine.js';
import { VirtualGrid } from './VirtualGrid.js';

export const methods = {
  StepLine: 'Пошаговый', DDALine: 'ЦДА', BresenhamLine: 'Брезенхем',
  WuLine: 'Ву', CastleLine: 'Кастл–Питвей', BresenhamCircle: 'Окружность'
};

export function sample(length) {
  let seed = 42;
  const random = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 2 ** 32;
  const lines = new Int32Array(200000);
  const radii = new Int32Array(50000);
  for (let i = 0; i < lines.length / 2; i++) {
    const angle = (i % 8 + random()) * Math.PI / 4;
    lines[2*i] = Math.round(length * Math.cos(angle));
    lines[2*i+1] = Math.round(length * Math.sin(angle));
  }
  for (let i = 0; i < radii.length; i++) radii[i] = 1 + Math.floor(random() * length);
  return { lines, radii };
}

export function benchmark(progress = () => {}) {
  const results = [];
  const grid = new VirtualGrid(128);
  for (const length of [32, 64, 128]) {
    const { lines, radii } = sample(length);
    for (const name of Object.keys(methods)) {
      const draw = R[name], circle = draw === R.BresenhamCircle;
      function run(count) {
        if (circle) {
          for (let i = 0; i < count; i++) draw(0, 0, radii[i], grid);
        } else {
          for (let i = 0; i < count; i++) draw(0, 0, lines[2*i], lines[2*i+1], grid);
        }
      }
      run(5000);
      for (const count of circle ? [12500, 25000, 50000] : [25000, 50000, 100000]) {
        const times = [];
        for (let repeat = 0; repeat < 3; repeat++) {
          grid.clear();
          const start = performance.now();
          run(count);
          times.push(performance.now() - start);
        }
        results.push({ name, length, count, ms: times.sort((a,b) => a-b)[1] });
        progress(results.length / 54);
      }
    }
  }
  return results;
}
