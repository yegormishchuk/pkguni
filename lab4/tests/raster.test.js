import test from 'node:test';
import assert from 'node:assert/strict';
import { RasterEngine as R } from '../js/model/RasterEngine.js';
import { VirtualGrid } from '../js/model/VirtualGrid.js';
import { model } from '../js/viewmodel/raster.js';
import { sample } from '../js/model/benchmark.js';

function points(draw, ...args) {
  const result = [];
  draw(...args, { SetPixel(x,y,a) { result.push([x+0,y+0,a]); } });
  return result;
}

for (const draw of [R.StepLine,R.DDALine,R.BresenhamLine,R.CastleLine]) {
  test(draw.name + ': восемь октантов, оси, диагонали и точка', () => {
    for (let dx=-20; dx<=20; dx++) for (let dy=-20; dy<=20; dy++) {
      const path = points(draw, 2,-3,2+dx,-3+dy);
      const n = Math.max(Math.abs(dx),Math.abs(dy));
      assert.equal(path.length,n+1);
      path.forEach(([x,y,a],i) => {
        assert.equal(a,1);
        assert.ok(Math.abs((x-2)*n-i*dx)<=n/2);
        assert.ok(Math.abs((y+3)*n-i*dy)<=n/2);
      });
      assert.deepEqual(path.at(-1),[2+dx,-3+dy,1]);
      if (draw===R.CastleLine) assert.deepEqual(path,points(R.BresenhamLine,2,-3,2+dx,-3+dy));
    }
  });
}

test('Ву: веса, отрицательные координаты и перестановка осей', () => {
  for (const [x,y] of [[4,-1],[-1,4],[-4,1],[1,-4]]) {
    const path = points(R.WuLine,0,0,x,y);
    assert.deepEqual(path,points(R.WuLine,x,y,0,0));
    assert.deepEqual(path.map(p=>p[2]).sort(),[.25,.25,.5,.5,.5,.5,.75,.75]);
  }
  assert.deepEqual(points(R.WuLine,2,3,2,3),[[2,3,1]]);
});

test('Брезенхем: отражения и отклонение от радиуса', () => {
  for (let r=0; r<=50; r++) {
    const path = points(R.BresenhamCircle,3,-1,r);
    const set = new Set(path.map(([x,y])=>[x-3,y+1].join()));
    for (const [x,y] of path) {
      assert.ok(Math.abs(Math.hypot(x-3,y+1)-r)<=0.5);
      assert.ok(set.has([y+1,3-x].join()));
    }
  }
});

test('Питвей: вершины и непрерывность четверти, включая узкие эллипсы', () => {
  for (let a=0; a<=50; a++) for (let b=0; b<=50; b++) {
    const path = points(R.PittewayEllipse,0,0,a,b).filter(([x,y])=>x>=0 && y>=0);
    assert.ok(path.some(([x,y])=>x===0 && y===b));
    assert.ok(path.some(([x,y])=>x===a && y===0));
    for (let i=1; i<path.length; i++) {
      assert.ok(Math.abs(path[i][0]-path[i-1][0])<=1 && Math.abs(path[i][1]-path[i-1][1])<=1);
    }
  }
});

test('Матрица: максимум интенсивности, сброс и ось Y', () => {
  const g = new VirtualGrid(1);
  g.SetPixel(-1,1,.75);
  g.SetPixel(-1,1,.25);
  assert.equal(g.rows[0][0],.75);
  g.clear();
  assert.equal(g.rows[0][0],0);
  assert.equal(model('BresenhamCircle',[-50,50,50]).extent,100);
});

test('Стресс-тест: 100 000 лучей и 50 000 радиусов', () => {
  const { lines,radii } = sample(128);
  assert.equal(lines.length,200000);
  assert.equal(radii.length,50000);
  assert.equal(new Set(radii).size,128);
  for (let i=0; i<lines.length; i+=2)
    assert.ok(Math.abs(Math.hypot(lines[i],lines[i+1])-128)<1);
});
