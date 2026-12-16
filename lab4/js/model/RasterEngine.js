// Все методы получают целые координаты и записывают только интенсивность.
export class RasterEngine {
  static StepLine(x, y, u, v, target) {
    const dx = u - x, dy = v - y;
    const n = Math.max(Math.abs(dx), Math.abs(dy));
    if (!n) return target.SetPixel(x, y, 1);
    for (let i = 0; i <= n; i++) {
      target.SetPixel(Math.round(x + i * dx / n), Math.round(y + i * dy / n), 1);
    }
  }

  static DDALine(x, y, u, v, target) {
    const n = Math.max(Math.abs(u - x), Math.abs(v - y));
    if (!n) return target.SetPixel(x, y, 1);
    const sx = (u - x) / n, sy = (v - y) / n;
    for (let i = 0; i <= n; i++) {
      target.SetPixel(Math.round(x), Math.round(y), 1);
      x += sx;
      y += sy;
    }
  }

  static BresenhamLine(x, y, u, v, target) {
    const dx = Math.abs(u - x), dy = Math.abs(v - y);
    const sx = Math.sign(u - x), sy = Math.sign(v - y);
    let error = dx - dy;
    while (true) {
      target.SetPixel(x, y, 1);
      if (x === u && y === v) break;
      const twice = error * 2;
      if (twice >= -dy) { error -= dy; x += sx; }
      if (twice <= dx) { error += dx; y += sy; }
    }
  }

  static BresenhamCircle(cx, cy, r, target) {
    let x = 0, y = r, d = 3 - 2 * r;
    while (x <= y) {
      reflect(cx, cy, x, y, target);
      reflect(cx, cy, y, x, target);
      if (d < 0) d += 4 * x + 6;
      else { d += 4 * (x - y) + 10; y--; }
      x++;
    }
  }

  static WuLine(x, y, u, v, target) {
    if (x === u && y === v) return target.SetPixel(x, y, 1);
    const steep = Math.abs(v - y) > Math.abs(u - x);
    if (steep) { [x, y] = [y, x]; [u, v] = [v, u]; }
    if (x > u) { [x, u] = [u, x]; [y, v] = [v, y]; }
    for (let i = x; i <= u; i++) {
      const value = y + (i - x) * (v - y) / (u - x);
      const j = Math.floor(value), f = value - j;
      const weight = i === x || i === u ? 0.5 : 1;
      target.SetPixel(steep ? j : i, steep ? i : j, weight * (1 - f));
      if (f) target.SetPixel(steep ? j + 1 : i, steep ? i : j + 1, weight * f);
    }
  }

  static CastleLine(x, y, u, v, target) {
    const dx = Math.abs(u - x), dy = Math.abs(v - y);
    const n = Math.max(dx, dy), m = Math.min(dx, dy);
    const sx = Math.sign(u - x), sy = Math.sign(v - y);
    target.SetPixel(x, y, 1);
    if (!n) return;
    // Алгоритм Евклида с двумя блоками шагов: 0 — прямой, 1 — диагональный.
    let a = n - m, b = m, straight = '0', diagonal = '1';
    while (a && b) {
      if (a >= b) {
        diagonal = straight.repeat(Math.floor(a / b)) + diagonal;
        a %= b;
      } else {
        straight += diagonal.repeat(Math.floor(b / a));
        b %= a;
      }
    }
    const word = a ? straight : diagonal;
    // Циклический сдвиг нижнего пути к ближайшему пикселю.
    let offset = 0;
    const phase = Math.floor(word.length / 2) * (a || b);
    while (offset * m % n !== phase) offset++;
    for (let i = 0; i < n; i++) {
      const diag = word[(offset + i) % word.length] === '1';
      if (dx >= dy || diag) x += sx;
      if (dy >= dx || diag) y += sy;
      target.SetPixel(x, y, 1);
    }
  }

  static PittewayEllipse(cx, cy, a, b, target) {
    if (!a || !b) return RasterEngine.BresenhamLine(cx-a, cy-b, cx+a, cy+b, target);
    // Две области четверти эллипса. F в середине между кандидатами
    // умножена на 4, поэтому все разности целочисленные.
    const A = a * a, B = b * b;
    let x = 0, y = b, d = 4 * B - 4 * A * b + A;
    while (B * x < A * y) {
      reflect(cx, cy, x, y, target);
      if (d >= 0) { y--; d -= 8 * A * y; }
      x++;
      d += 4 * B * (2 * x + 1);
    }
    d = B * (2*x + 1) ** 2 + 4 * A * ((y-1) ** 2 - B);
    while (y >= 0) {
      reflect(cx, cy, x, y, target);
      if (d <= 0) { x++; d += 8 * B * x; }
      y--;
      d += 4 * A * (1 - 2 * y);
    }
    // У вытянутого эллипса до вершины могут остаться осевые точки.
    while (x <= a) reflect(cx, cy, x++, 0, target);
  }
}

function reflect(cx, cy, x, y, target) {
  target.SetPixel(cx+x, cy+y, 1);
  target.SetPixel(cx-x, cy+y, 1);
  target.SetPixel(cx+x, cy-y, 1);
  target.SetPixel(cx-x, cy-y, 1);
}
