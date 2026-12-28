import {readFileSync,writeFileSync,realpathSync} from 'node:fs'
import {dirname,resolve,relative,extname,sep,isAbsolute} from 'node:path'
import {fileURLToPath} from 'node:url'
import {randomUUID} from 'node:crypto'
import {model} from '../src/model.mjs'
import {editor} from '../src/editor.mjs'

const root=fileURLToPath(new URL('../',import.meta.url))
const {validate,encode}=model()
const marker='<script type="application/json" id="deck">'
const read=path=>readFileSync(path,'utf8')
function inside(parent,file) {
  const part=relative(realpathSync(parent),file)
  return !isAbsolute(part) && part!=='..' && !part.startsWith('..'+sep)
}
function pack(path) {
  const deck=JSON.parse(read(path))
  if (deck.version===undefined) deck.version=1
  deck.revision=randomUUID()
  for (const slide of deck.slides) {
    if(!slide.image || slide.image.startsWith('data:')) continue
    const base=dirname(path)
    const file=realpathSync(resolve(base,slide.image))
    const type={'.svg':'svg+xml','.jpg':'jpeg','.jpeg':'jpeg','.png':'png','.webp':'webp'}[extname(file).toLowerCase()]
    if(!type || !inside(base,file)) throw Error('Use an image within the deck folder')
    slide.image='data:image/'+type+';base64,'+readFileSync(file).toString('base64')
  }
  validate(deck)
  const template=read(resolve(root,'src/shell.html'))
  return template.replace('/*STYLE*/',()=>read(resolve(root,'src/editor.css')))
    .replace('/*APP*/',()=>'('+editor.toString()+')(('+model.toString()+')())')
    .replace(marker,()=>marker+encode(deck))
}
function extract(path) {
  const html=read(path)
  const start=html.indexOf(marker)
  if(start<0 || start!==html.lastIndexOf(marker)) throw Error('Expected one presentation-harness document')
  const end=html.indexOf('</script>', start)
  if(end<0) throw Error('Incomplete file')
  const data=JSON.parse(html.slice(start+marker.length,end))
  return JSON.stringify(validate(data),null,2)+'\n'
}
try {
  const [action,input,output,...extra]=process.argv.slice(2)
  if(!['build','extract'].includes(action) || !input || !output || extra.length)
    throw Error('Usage: node tools/deck.mjs build deck.json new.html | extract saved.html new.json')
  if(inside(root,realpathSync(dirname(output)))) throw Error('Choose a private destination outside the checkout')
  const result=action==='build'?pack(input):extract(input)
  writeFileSync(output,result,{flag:'wx'})
  console.log(resolve(output))
} catch(error) {
  console.error(error.message)
  process.exitCode=1
}
