import { RasterEngine } from '../model/RasterEngine.js';
import { VirtualGrid } from '../model/VirtualGrid.js';

export const descriptions = {
  StepLine: 'На каждом шаге координаты вычисляются заново по формуле A + i(B − A)/N и округляются. N — больший из модулей разностей координат.',
  DDALine: 'ЦДА прибавляет к текущей точке постоянные приращения Δx/N и Δy/N. Округление выполняется при записи пикселя.',
  BresenhamLine: 'Удвоенная ошибка определяет, по каким осям сделать шаг. Если проходят обе проверки, шаг диагональный.',
  BresenhamCircle: 'Знак ошибки определяет следующий пиксель в одном октанте. Отражения дают остальные семь частей окружности.',
  WuLine: 'Для дробной части f яркости соседей равны 1 − f и f. На концах отрезка обе доли уменьшаются вдвое. Наведите указатель на клетку, чтобы увидеть α.',
  CastleLine: 'Алгоритм Евклида объединяет прямые и диагональные шаги в блоки. Сдвиг повторяемого блока центрирует линию.',
  PittewayEllipse: 'Знак уравнения эллипса в середине между двумя клетками задаёт следующий шаг. Вычисления целочисленные, четверть отражается относительно осей симметрии.'
};

export function model(method, values) {
  const circle = method === 'BresenhamCircle', ellipse = method === 'PittewayEllipse';
  const line = !circle && !ellipse;
  const labels = line ? ['X₁','Y₁','X₂','Y₂'] : circle ? ['X центра','Y центра','Радиус'] : ['X центра','Y центра','Полуось a','Полуось b'];
  const args = values ?? (line ? [-8,-4,8,5] : circle ? [0,0,7] : [0,0,8,5]);
  const [x,y,u,v] = args;
  const extent = line ? Math.max(...args.map(Math.abs)) : Math.max(Math.abs(x)+u, Math.abs(y)+(v ?? u));
  const grid = new VirtualGrid(extent);
  RasterEngine[method](...args, grid);
  const title = line ? 'A ('+x+', '+y+') → B ('+u+', '+v+')' :
    'Центр ('+x+', '+y+')  '+(circle ? 'R = '+u : 'a = '+u+', b = '+v);
  return { line, labels, args, extent, grid, title };
}
