import {generate,build,query,box} from './js/tree.js'
import {writeFileSync} from 'node:fs'
import {cpus} from 'node:os'
const data=generate(), rows=[]
for (const depth of [0,2,4,6,8]) {

  for (const count of [125000,250000,500000]) {
    const tree=build(data.subarray(0,count*4),depth)
    const times=[]
    let total=0
    for (let i=-10;i<51;i++) {
      const w=box(i/10)
      const start=performance.now()
      const stats=query(tree,w)
      if (i>=0) {
        times.push(performance.now()-start)
        total+=stats.visible
      }
    }
    rows.push({depth,count,visible:Math.round(total/51),ms:+times.sort((a,b)=>a-b)[25].toFixed(3)})
  }
}
console.table(rows)
writeFileSync(new URL('results.json',import.meta.url),JSON.stringify({cpu:cpus()[0].model,node:process.version,rows},null,2)+'\n')
