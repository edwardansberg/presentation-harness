import assert from 'node:assert/strict'
import {mkdtempSync, writeFileSync, readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {model} from '../src/model.mjs'
import {launch} from '../tools/browser.mjs'

const dir=mkdtempSync(join(tmpdir(),'talk-'))
const path=name=>join(dir,name)
const run=(action,input,out)=>execFileSync(process.execPath,['tools/deck.mjs',action,path(input),path(out)],{stdio:'pipe'})
const read=name=>JSON.parse(readFileSync(path(name),'utf8'))
const write=(name,data)=>writeFileSync(path(name),JSON.stringify(data))
const words=n=>'hello '.repeat(n).trim()
const deck={id:'roundtrip',lang:'en',wpm:125,theme:{paper:'#fffef2',ink:'#152634',accent:'#593294',highlight:'#ffdf00',font:'serif'},
  slides:['Start here','Next stop','A new chapter'].map((title,i)=>({id:'s'+i,title,speech:words(i===0?250:0),tone:'light',layout:'statement'}))}
const {timings}=model()
assert.deepEqual(timings(deck).map(x=>x.seconds),[120,0,0])
assert.equal(timings({...deck,wpm:150})[0].seconds,100)
assert.equal(timings({...deck,lang:'zh',wpm:60,slides:[{speech:'你好世界'}]})[0].seconds,2)
assert.equal(timings({...deck,slides:Array(10).fill({speech:'hi'})}).reduce((a,b)=>a+b.seconds,0),5)
write('deck.json',deck)
run('build','deck.json','talk.html')
assert.throws(()=>run('build','deck.json','talk.html'),/EEXIST/)
const browser=await launch()
try {
  const errors=[]
  const open=async(file,setup)=>{
    const p=await browser.newPage({offline:true})
    p.setDefaultTimeout(4000)
    p.on('pageerror',err=>errors.push(err.message))
    p.on('request',req=>{if(/^https?:/.test(req.url())) errors.push('Unexpected request')})
    if(setup) await p.addInitScript(setup)
    await p.goto(pathToFileURL(path(file)).href)
    return p
  }
  const p=await open('talk.html')
  const text=sel=>p.locator(sel).first().textContent()
  assert.equal(await text('#total'),'2:00')
  await p.fill('#wpm','150')
  assert.equal(await text('#total'),'1:40')
  await p.fill('#wpm','0')
  await p.click('#edit')
  assert.equal(await p.inputValue('#wpm'),'150')
  const title='Café <script>throw 1</script>'
  const speech='First line.\n\n第二段 — “Olá”.'
  await p.locator('h1').first().fill(title)
  await p.keyboard.press('ArrowRight')
  assert.equal(await p.inputValue('#jump'),'0')
  await p.locator('.script').first().fill(speech)
  assert.notEqual(await text('#total'),'1:40')
  await p.reload()
  assert.equal(await text('h1'),title)
  assert.equal(await text('.prose'),speech)
  assert.equal(await p.inputValue('#wpm'),'150')
  const download=p.waitForEvent('download')
  await p.click('#save')
  await (await download).saveAs(path('moved.html'))
  const fresh=await open('moved.html')
  assert.equal(await fresh.locator('h1').first().textContent(),title)
  assert.equal(await fresh.locator('.prose').first().textContent(),speech)
  run('extract','moved.html','edit.json')
  const changed=read('edit.json')
  assert.equal(changed.slides[0].title,title)
  assert.equal(changed.slides[0].speech,speech)
  changed.slides.reverse()
  changed.slides[0].body='A revision'
  write('next.json',changed)
  run('build','next.json','next.html')
  run('extract','next.html','again.json')
  assert.deepEqual(read('again.json').slides,changed.slides)
  const next=await open('next.html')
  assert.equal(await next.locator('.prose').last().textContent(),speech)
  assert.equal(await next.locator('h1').last().textContent(),title)
  const denied=await open('talk.html',()=>Object.defineProperty(window,'localStorage',{get(){throw Error()}}))
  assert.match(await denied.textContent('#status'),/Save HTML/)
  await p.evaluate(()=>localStorage.setItem(localStorage.key(0),'invalid'))
  await p.fill('#wpm','175')
  assert.match(await text('#status'),/conflict/)
  await p.reload()
  assert.match(await text('#status'),/Save HTML/)
  assert.equal(await text('h1'),'Start here')
  assert.deepEqual(errors,[])
  console.log('Passed timing, offline edits, draft recovery, storage failures, safe download and revision')
} finally { await browser.close() }
