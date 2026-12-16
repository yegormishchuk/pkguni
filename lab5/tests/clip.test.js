import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {EPS,midpoint,cohen,liang} from '../js/segments.js'
import {convex,weiler,rectangle} from '../js/polygon.js'
import {generate,build,query,box} from '../js/tree.js'
import {parse,format} from '../js/input.js'

const w=[0,0,4,4]
function close(actual,expected) {
  if (!expected) return assert.equal(actual,null)
  assert.ok(actual)
  expected.flat().forEach((x,i)=>assert.ok(Math.abs(actual.flat()[i]-x)<=EPS*1.01,
    JSON.stringify({actual,expected})))
}
for (const fn of [midpoint,cohen,liang]) {
  test(fn.name+' — границы, касания и точки',()=>{
    close(fn([[-2,4],[8,4]],w),[[0,4],[4,4]])
    close(fn([[0,6],[0,-2]],w),[[0,4],[0,0]])
    close(fn([[-1,1],[2,-2]],w),[[0,0],[0,0]])
    close(fn([[1,6],[4,6]],w),null)
    close(fn([[9,9],[9,9]],w),null)
    for (const p of rectangle(w)) close(fn([p,p],w),[p,p])
  })
}
test('Сравнение на 3000 отрезках',()=>{
  const data=generate(3000)
  for (let i=0;i<data.length;i+=4) {
    const line=[[data[i],data[i+1]],[data[i+2],data[i+3]]].map(p=>p.map(x=>x%10-3))
    const expected=liang(line,w)
    close(midpoint(line,w),expected)
    close(cohen(line,w),expected)
  }
})
const area=ring=>ring.reduce((sum,[x,y],i)=>sum+(ring.at(i-1)[0]*y-ring.at(i-1)[1]*x)/2,0)
test('Рёбра проходят через вершины окна',()=>{
  const diamond=[[-2,2],[2,-2],[6,2],[2,6]]
  for (const ring of [diamond,diamond.slice().reverse().slice(),rectangle(w)]) {
    assert.equal(Math.abs(area(convex(ring,w))),16)
    assert.equal(weiler([ring],w).length,1)
    assert.ok(Math.abs(area(weiler([ring],w)[0])-16)<EPS)
  }
  assert.deepEqual(convex(rectangle([6,6,8,8]),w),[])
})
test('Самопересечение разделяется на два треугольника',()=>{
  const parts=weiler([[[0,0],[4,4],[0,4],[4,0]]],w)
  assert.deepEqual(parts.map(area),[4,4])
})
function example(mode) {
  return parse(readFileSync(new URL('../examples/'+mode+'.txt',import.meta.url),'utf8'),mode)
}
test('Распад контура с сохранением отверстия',()=>{
  const {shapes,w}=example('complex')
  assert.deepEqual(weiler(shapes,w).map(area),[40,40,-4])
})
test('Форматы файлов и неверные данные',()=>{
  for (const m of ['lines','convex','complex']) assert.deepEqual(parse(format(example(m),m),m),example(m))
  for (const text of ['1\n2 3 NaN 4\n0 0 4 4','1\n0 0 2 3\n4 4 0 0','2\n1 2 3 4\n0 0 4 4'])
    assert.throws(()=>parse(text,'lines'))
})
test('Индекс возвращает те же фрагменты, что и полный обход',()=>{
  const data=generate(20000), tree=build(data,6)
  for (let i=0;i<6;i++) {
    const w=box(i,100), actual=[], expected=[]
    for (let j=0;j<data.length;j+=4) {
      const part=liang([[data[j],data[j+1]],[data[j+2],data[j+3]]],w)
      if (part) expected.push(part)
    }
    const stats=query(tree,w,p=>actual.push(p))
    assert.ok(stats.checked<20000)
    assert.deepEqual(actual.sort(),expected.sort())
  }
})
