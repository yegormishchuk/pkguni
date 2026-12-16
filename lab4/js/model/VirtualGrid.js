export class VirtualGrid {
  constructor(radius) {
    this.radius = radius;
    const size = 2 * radius + 1;
    this.rows = Array.from({ length: size }, () => new Float32Array(size));
  }

  clear() {
    for (const row of this.rows) row.fill(0);
  }

  SetPixel(x, y, intensity = 1) {
    const row = this.rows[this.radius - y];
    const column = this.radius + x;
    if (row && intensity > row[column]) row[column] = intensity;
  }
}
