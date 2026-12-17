export function parse(text,mode) {
  if (mode!=='lines' && mode!=='convex') throw Error('Выберите отрезки или выпуклый многоугольник.')
  const isLines=mode==='lines'
  const lines=text.trim().split(/\r?\n/).map(s=>s.trim()).filter(Boolean)
  let i=0
  function read(n) {
    const values=lines[i++]?.split(/\s+/).map(Number)
    if (values?.length!==n || values.some(v=>!Number.isFinite(v)||Math.abs(v)>1e6))
      throw Error('Строка '+i+' — ожидается чисел: '+n+' (модуль до 10⁶).')
    return values
  }
  const shapes=[]
  const [count]=read(1)
  if (!Number.isInteger(count)||count<(isLines?1:3)||count>lines.length-i-1)
    throw Error('Проверьте количество отрезков или вершин в строке '+i+'.')
  if (isLines) {
    for (let j=0;j<count;j++) {
      const [x,y,u,v]=read(4)
      shapes.push([[x,y],[u,v]])
    }
  } else {
    shapes.push(Array.from({length:count},()=>read(2)))
  }
  const w=read(4)
  if (i!==lines.length || w[2]-w[0]<=1e-7 || w[3]-w[1]<=1e-7)
    throw Error('Последняя строка должна задавать окно xmin ymin xmax ymax с положительными размерами.')
  return {shapes,w}
}

export function format({shapes,w},mode) {
  const rows=mode==='lines' ? [[shapes.length],...shapes.map(s=>s.flat())] :
    [[shapes[0].length],...shapes[0]]
  return [...rows,w].map(row=>row.join(' ')).join('\n')
}
