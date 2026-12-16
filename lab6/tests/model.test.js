import test from 'node:test';
import assert from 'node:assert/strict';
import { vertices, edges, rotate, transform, compose, multiply, scale, translate, project } from '../js/model.js';

function near(actual,expected) {
  actual.forEach((v,i) => assert.ok(Math.abs(v-expected[i]) < 1e-9, actual.join(', ')));
}

test('Каркас замкнут, в каждой вершине сходятся три ребра', () => {
  assert.equal(vertices.length,24);
  assert.equal(edges.length,36);
  for (let i=0;i<24;i++) assert.equal(edges.filter(e => e.includes(i)).length,3);
});

test('Положительный поворот вокруг смещённой оси Z', () => {
  const m = rotate([1,2,3],[1,2,8],90);
  near(transform(m,[3,2,0]),[1,4,0]);
});

test('Поворот на 120° вокруг диагонали циклически меняет координаты', () => {
  const m = rotate([0,0,0],[2,2,2],120);
  near(transform(m,[1,2,3]),[3,1,2]);
});

test('Точки произвольной оси неподвижны, обратный поворот восстанавливает каркас', () => {
  const a = [2,1,4], b = [-3,7,1];
  const m = rotate(a,b,47);
  for (const p of [a,b]) near(transform(m,p),p);
  for (const p of vertices) near(transform(rotate(b,a,47),transform(m,p)),p);
});

test('Совпадающие точки оси отклоняются', () => {
  assert.throws(() => rotate([1,1,1],[1,1,1],20),/различаться/);
});

test('Масштаб, поворот, затем перенос', () => {
  const m = compose([2,3,4],[5,6,7],[0,0,0],[0,0,1],90);
  near(transform(m,[1,2,3]),[-1,8,19]);
});

test('Следующий шаг действует на закреплённую модель', () => {
  const m = multiply(scale([-1,0,2]),translate([2,3,4]));
  near(transform(m,[1,2,3]),[-3,0,14]);
});

test('Ортографические проекции сохраняют нужную пару координат', () => {
  const p = [2,-3,5];
  assert.deepEqual(['xy','xz','yz'].map(k => project(p,k)),[[2,-3],[2,5],[-3,5]]);
});
