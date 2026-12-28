// This function runs from a file URL. It has no imports or network dependencies.
export function editor(api) {
  'use strict'
  const {validate, fonts, timings, encode}=api
  const $=selector=>document.querySelector(selector)
  const pristine=document.documentElement.cloneNode(true)
  const deck=validate(JSON.parse($('#deck').textContent))
  const key='presentation-harness:1:'+deck.id+':'+deck.revision
  const root=document.documentElement
  const jump=$('#jump'), pace=$('#wpm'), status=$('#status'), warning=$('#warning')
  let current=0, editing=false, presenting=false, dirty=false, conflict=false, previous=null
  const tell=text=>{ if(status.textContent!==text) status.textContent=text }
  const pad=n=>String(n).padStart(2,'0')
  const clock=n=>Math.floor(n/60)+':'+pad(n%60)
  const message='Draft unavailable. Use Save HTML before leaving.'
  function restore() {
    try {
      previous=localStorage.getItem(key)
      if(!previous) return
      const {wpm,slides}=JSON.parse(previous)
      if(slides.length!==deck.slides.length) throw Error()
      const restored=deck.slides.map((s,i)=>{
        if(slides[i].id!==s.id) throw Error()
        return s.image ? {...slides[i],image:s.image} : slides[i]
      })
      Object.assign(deck,validate({...deck,wpm,slides:restored}))
      tell('Draft restored. Use Save HTML to take edits with you.')
    } catch { conflict=true; tell(message) }
  }
  function persist() {
    dirty=true
    try {
      if(conflict || localStorage.getItem(key)!==previous) {
        conflict=true
        tell('Draft conflict. Save HTML to keep this version.')
        return
      }
      const data=JSON.stringify({wpm:deck.wpm,slides:deck.slides.map(({image,...rest})=>rest)})
      localStorage.setItem(key,data)
      previous=data
      dirty=false
      tell('Draft saved in this browser. Use Save HTML to share edits with your agent.')
    } catch { tell(message) }
  }
  function save() {
    const doc=pristine.cloneNode(true)
    const revision=crypto.randomUUID?.() || Date.now().toString(36)
    doc.querySelector('#deck').textContent=encode(validate({...deck,revision}))
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob(['<!doctype html>\n',doc.outerHTML],{type:'text/html;charset=utf-8'}))
    a.download=deck.id+'-'+revision.slice(0,8)+'.html'
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
    dirty=false
    tell('Download requested. Check your saved HTML before closing. It includes your speech.')
  }
  restore()
  const theme=deck.theme
  for(const name of ['paper','ink','accent','highlight']) root.style.setProperty('--'+name,theme[name])
  root.style.setProperty('--display',fonts[theme.font])
  root.style.setProperty('--copy',fonts[theme.bodyFont??'sans'])
  pace.value=deck.wpm
  const el=(parent,tag,cls='',text='')=>{
    const child=document.createElement(tag)
    child.className=cls
    child.textContent=text
    parent.append(child)
    return child
  }
  function language(node) { node.lang=deck.lang; node.dir=deck.dir||'auto' }
  function size(box) {
    if(!box.offsetWidth) return
    box.style.height='auto'
    box.style.height=box.scrollHeight+4+'px'
  }
  function title(i) {
    const text=deck.slides[i].title.trim()||'Untitled'
    jump.options[i].textContent=pad(i+1)+'   '+text
    if(!i) document.title=text
  }
  function timing() {
    const times=timings(deck)
    times.forEach(({start,end,seconds},i)=>{
      pages[i].time.textContent=clock(start)+' – '+clock(end)+'  ·  '+clock(seconds)
    })
    $('#total').textContent=clock(times.at(-1).end)
  }
  function build(s,i) {
    const article=el($('main'),'article')
    article.id='slide-'+s.id
    jump.add(new Option('',String(i)))
    title(i)
    const frame=el(article,'div','frame')
    const slide=el(frame,'section','slide '+s.layout+' '+s.tone)
    language(slide)
    slide.setAttribute('aria-label','Slide '+(i+1))
    const copy=el(slide,'div','copy')
    if(s.align) copy.dataset.align=s.align
    if(s.position) copy.style.justifyContent={top:'flex-start',middle:'center',bottom:'flex-end'}[s.position]
    if(s.titleScale) copy.style.setProperty('--title-scale',s.titleScale)
    const panel=el(article,'div','speech')
    const header=el(panel,'header')
    el(header,'strong','', 'Slide '+pad(i+1))
    const time=el(header,'span')
    const details=el(panel,'details','fields')
    el(details,'summary','','Edit slide text')
    const prose=el(panel,'div','prose',s.speech)
    const caption=el(panel,'label','caption','Speech')
    const speech=el(panel,'textarea','script')
    caption.htmlFor=speech.id='speech-'+s.id
    language(prose); language(speech)
    speech.setAttribute('aria-label','Speech for slide '+(i+1))
    speech.value=s.speech
    speech.oninput=()=>{
      s.speech=prose.textContent=speech.value
      size(speech); timing(); persist()
    }
    function field(parent,tag,obj,name,label,change) {
      const node=el(parent,tag,'field',obj[name])
      node.setAttribute('aria-label',label)
      const row=el(details,'label','',label)
      const box=el(row,'textarea')
      language(box)
      box.rows=2
      box.value=obj[name]
      function update(source) {
        const val=source===node ? node.innerText.replace(/\n$/,'') : box.value
        if(source===node) box.value=val
        else node.textContent=val
        obj[name]=val
        if(name==='title') title(i)
        change?.()
        size(box); persist(); inspect()
      }
      node.oninput=()=>update(node)
      box.oninput=()=>update(box)
      return node
    }
    if(s.kicker!=null) field(copy,'div',s,'kicker','Section').classList.add('kicker')
    field(copy,'h1',s,'title','Title')
    if(s.stat!=null) field(copy,'div',s,'stat','Key figure').classList.add('stat')
    if(s.body!=null) field(copy,'p',s,'body','Slide text')
    if(s.image) {
      const image=el(slide,'img')
      if(s.imageWidth) image.style.width=s.imageWidth+'%'
      image.alt=s.alt
      image.src=s.image
    }
    if(s.rows) {
      const table=el(copy,'table')
      s.rows.forEach((row,r)=>{
        const tr=el(table,'tr')
        row.forEach((_,c)=>{
          const cell=field(tr,r?'td':'th',row,c,'Row '+(r+1)+', column '+(c+1))
          if(!r) cell.scope='col'
        })
      })
    }
    if(s.bars) {
      const graph=el(copy,'div','chart')
      const fills=[]
      function redraw() {
        const max=Math.max(...s.bars.map(b=>b.value))||1
        fills.forEach((fill,n)=>fill.style.width=100*s.bars[n].value/max+'%')
      }
      s.bars.forEach((bar,n)=>{
        field(graph,'span',bar,'label','Bar '+(n+1))
        fills.push(el(el(graph,'div','track'),'div','fill'))
        const value=el(graph,'span','value')
        const number=el(value,'span','field',bar.value)
        const label='Value '+(n+1)
        number.setAttribute('aria-label',label)
        const box=el(el(details,'label','',label),'input')
        box.type='number';box.min=0;box.step='any';box.value=bar.value
        const change=source=>{
          const raw=source===box ? box.value : number.textContent.trim()
          const valid=raw!=='' && Number.isFinite(Number(raw)) && Number(raw)>=0
          source.setAttribute('aria-invalid',String(!valid))
          if(!valid) {tell('Use a positive number or zero. Invalid entries revert on leaving.');return}
          bar.value=Number(raw)
          if(source===box) number.textContent=bar.value
          else box.value=bar.value
          redraw();persist();inspect()
        }
        for(const target of [number,box]) {
          target.oninput=()=>change(target)
          target.onblur=()=>{
            target.removeAttribute('aria-invalid')
            number.textContent=box.value=String(bar.value)
          }
        }
        el(value,'span','unit',s.unit||'')
      })
      redraw()
      const units=el(el(details,'label','','Unit after values'),'input')
      units.type='text'
      units.value=s.unit||''
      units.oninput=()=>{
        s.unit=units.value
        graph.querySelectorAll('.unit').forEach(node=>node.textContent=s.unit)
        persist();inspect()
      }
    }
    const footer=el(copy,'footer')
    s.sources?.forEach((source,n)=>{
      const link=field(footer,source.url?'a':'span',source,'label','Source '+(n+1))
      if(source.url) {
        link.href=source.url
        link.rel='noopener noreferrer'
        link.target='_blank'
        link.onclick=e=>{if(editing)e.preventDefault()}
      }
    })
    el(footer,'span','folio',pad(i+1)+' / '+pad(deck.slides.length))
    details.ontoggle=()=>details.querySelectorAll('textarea').forEach(size)
    return {article,slide,copy,frame,details,speech,time}
  }
  const pages=deck.slides.map(build)
  timing()
  function check() {
    const issues=[]
    pages.forEach(({slide,copy},i)=>{
      if(!slide.offsetWidth) return
      const label='Slide '+(i+1)
      if(!deck.slides[i].title.trim()) issues.push(label+' needs a title')
      if(!deck.slides[i].speech.trim()) issues.push(label+' needs speech')
      const img=slide.querySelector('img')
      if(img?.complete && !img.naturalWidth) issues.push(label+' image unavailable')
      const area=copy.getBoundingClientRect()
      const items=Array.from(copy.children)
      const bounds=items.map(x=>x.getBoundingClientRect())
      if(area.top<slide.getBoundingClientRect().top-1 ||
         bounds.some(b=>b.top<area.top-1 || b.bottom>area.bottom+1) ||
         [...copy.querySelectorAll('td,th,.field,.value')].some(n=>n.clientWidth && n.scrollWidth>n.clientWidth+2) ||
         items.some(n=>n.scrollWidth>n.clientWidth+2) ||
         bounds.some((b,i)=>i && b.top<bounds[i-1].bottom-1))
        issues.push(label+' text exceeds the slide. Shorten it or split the slide.')
    })
    return issues
  }
  window.harness={check}
  function inspect() { warning.textContent=check()[0]||'' }
  function select(index,scroll=true) {
    current=Math.max(0,Math.min(index,pages.length-1))
    pages.forEach((p,i)=>p.article.classList.toggle('active',i===current))
    jump.selectedIndex=current
    $('#prev').disabled=$('#back').disabled=current===0
    $('#next').disabled=$('#forward').disabled=current===pages.length-1
    if(scroll) {
      const a=pages[current].article
      history.replaceState(null,'','#'+a.id)
      if(!presenting) a.scrollIntoView({block:'start'})
    }
  }
  function resize() {
    root.style.setProperty('--rail',$('nav').offsetHeight+'px')
    if(editing && !presenting) document.querySelectorAll('textarea').forEach(size)
    inspect()
  }
  function edit(on) {
    editing=on
    document.body.classList.toggle('editing',on)
    $('#edit').textContent=on?'Done':'Edit'
    $('#edit').setAttribute('aria-pressed',String(on))
    document.querySelectorAll('.field').forEach(node=>{
      if(on) {
        node.setAttribute('contenteditable','plaintext-only')
        if(!node.matches('h1,th,td,a')) node.setAttribute('role','textbox')
      } else {
        node.removeAttribute('contenteditable')
        node.removeAttribute('role')
      }
    })
    if(!dirty && !conflict) tell(on?'Type on a slide, open Edit slide text, or change the speech below.':'')
    resize()
    select(current)
  }
  function finish() {
    if(!presenting) return
    presenting=false
    document.body.classList.remove('show')
    $('#stage').hidden=true
    if(document.fullscreenElement) document.exitFullscreen().catch(()=>{})
    resize()
    select(current)
    $('#present').focus({preventScroll:true})
  }
  $('#present').onclick=()=>{
    if(editing) edit(false)
    presenting=true
    document.body.classList.add('show')
    $('#stage').hidden=false
    root.requestFullscreen?.().catch(()=>{})
    // Keep controls available to keyboard users without covering the projected slide.
    $('#stage').tabIndex=-1
    $('#stage').focus({preventScroll:true})
  }
  document.onfullscreenchange=()=>{ if(!document.fullscreenElement) finish() }
  $('#exit').onclick=finish
  $('#next').onclick=$('#forward').onclick=()=>select(current+1)
  $('#prev').onclick=$('#back').onclick=()=>select(current-1)
  jump.onchange=()=>{select(jump.selectedIndex);jump.blur()}
  $('#edit').onclick=()=>edit(!editing)
  $('#save').onclick=save
  $('#print').onclick=()=>{inspect(); if(!warning.textContent) window.print()}
  pace.oninput=()=>{
    if(pace.value && pace.validity.valid) {
      deck.wpm=pace.valueAsNumber
      timing(); persist()
    } else tell('Enter a whole number from 1 to 999.')
  }
  pace.onblur=()=>{pace.value=deck.wpm}
  window.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='s') {e.preventDefault();save();return}
    if(e.key==='Escape') { finish();return }
    if(e.target.isContentEditable || e.target.matches('textarea,input,select') || e.altKey || e.ctrlKey || e.metaKey) return
    if(['ArrowRight','ArrowLeft'].includes(e.key)) {e.preventDefault();select(current+(e.key==='ArrowRight'?1:-1))}
  })
  window.addEventListener('scroll',()=>{
    if(presenting) return
    const pos=pages.findLastIndex(p=>p.article.getBoundingClientRect().top<Math.max(0.38*innerHeight,$('nav').offsetHeight+35))
    if(scrollY+innerHeight>=root.scrollHeight-2) select(pages.length-1,false)
    else if(pos>=0 && pos!==current) select(pos,false)
  },{passive:true})
  window.addEventListener('beforeunload',event=>{
    if(dirty) {event.preventDefault(); event.returnValue=true}
  })
  new ResizeObserver(resize).observe($('nav'))
  window.addEventListener('resize',resize)
  window.addEventListener('load',resize)
  select(pages.findIndex(p=>'#'+p.article.id===location.hash),!!location.hash)
  resize()
}
