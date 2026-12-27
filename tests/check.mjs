// Run with node tests/check.mjs in the project directory.
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'

const html=fs.readFileSync('index.html','utf8')
const src=Array.from(html.matchAll(/<script src="([^"]+)"/g),m=>fs.readFileSync(m[1],'utf8')).join('\n')
new vm.Script(src)
const context=vm.createContext({})
vm.runInContext(src.slice(0,src.indexOf('const $ =')),context)
const plan=(id,layout)=>vm.runInContext('drawPlan('+JSON.stringify(id)+','+JSON.stringify(layout)+',"test")',context)
const layouts=vm.runInContext('layouts',context)
for(const [id,values] of Object.entries(layouts)){
 const results=values.map(v=>plan(id,v))
 assert.ok(results.every(svg=>svg.includes('<svg')&&!svg.includes('NaN')))
 assert.equal(new Set(results).size,values.length)
}
const data=vm.runInContext('languages',context)
assert.deepEqual(Object.keys(data.en).sort(),Object.keys(data.sq).sort())
const photos=vm.runInContext("new Set([...gallery.map(photo=>photo[0]),...slides,...Object.values(highlights),'logo'])",context)
for(const key of photos){
 const jpg=fs.readFileSync('images/'+key+'.jpg')
 assert.equal(jpg.readUInt16BE(0),0xffd8)
 assert.ok(jpg.length>4500)
}
assert.equal(vm.runInContext('slides.every((key,i)=>gallery[i][0]===key&&spaces.includes(slideTours[i]))',context),true)
console.log('Source, translations, image headers, and floor plans checked.')

const bundle=fs.readFileSync('Global-Hotel.zip')
const file=fs.readFileSync('Global-Hotel.html')
assert.equal(bundle.readUInt32LE(0),0x04034b50)
assert.ok(bundle.subarray(30+bundle.readUInt16LE(26),bundle.readUInt32LE(bundle.length-6)).equals(file))

vm.runInContext(`for(const id of itinerary){
 const [w,d]=({arrival:[10,9],garden:[11,12],grand:[8.8,9.6],studio:[4,5.5],room:[3.75,4.5]})[id]
 for(const layout of layouts[id]){
  const track=walkingPaths[layout==='classroom'?'classroom':id]
  const ok=constraints(id,layout,w,d)
  for(let i=0;i<=1000;i++){
   const pose=walkPose(track,track.at(-1)[0]*i/1000)
   if(!pose.every(Number.isFinite)||!ok(...pose))throw Error(id+' '+layout+' '+pose)
  }
 }
}`,context)
for(const map of ['oak','parquet','stucco','stone','marble','lawn'])assert.equal(fs.readFileSync('textures/'+map+'.jpg').readUInt16BE(0),0xffd8)
console.log('Verified guided paths and all six material files.')
