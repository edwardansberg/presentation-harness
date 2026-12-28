// Shared by the builder and the offline editor. Keep this function self-contained.
export function model() {
  const layouts = ['statement','split','image-left','poster','chart','table','panorama']
  const fonts = {sans:'Arial, sans-serif', serif:'Georgia, serif', mono:'Consolas, monospace',
    classic:'"Times New Roman", serif', rounded:'"Trebuchet MS", sans-serif'}
  const id = /^[a-z0-9][a-z0-9_-]{0,80}$/i
  const string = x => typeof x === 'string'
  function assert(ok, message) { if (!ok) throw Error(message) }
  function keys(item, names) {
    assert(item && typeof item === 'object' && !Array.isArray(item), 'Expected an object')
    for (const key of Object.keys(item)) assert(names.includes(key), 'Unknown field: '+key)
  }
  function validate(d) {
    keys(d, ['version','id','revision','lang','dir','theme','slides','wpm'])
    assert(d.version === 1, 'Expected version 1')
    for (const value of [d.id,d.revision]) assert(string(value) && id.test(value), 'Invalid deck or revision ID')
    assert(string(d.lang) && Intl.getCanonicalLocales(d.lang).length, 'Choose a language tag')
    assert(['ltr','rtl',undefined].includes(d.dir),'Invalid text direction')
    assert(Number.isInteger(d.wpm) && d.wpm>0 && d.wpm<=999,'Use a pace of 1–999')
    const t=d.theme
    keys(t,['paper','ink','accent','highlight','font','bodyFont'])
    for(const key of ['paper','ink','accent','highlight'])
      assert(string(t[key]) && /^#[\da-f]{6}$/i.test(t[key]),'Use #rrggbb for '+key)
    for(const f of [t.font,t.bodyFont??'sans']) assert(string(f) && Object.hasOwn(fonts,f),'Invalid font')
    assert(Array.isArray(d.slides) && d.slides.length,'Add slides')
    const ids=new Set()
    for(const slide of d.slides) {
      keys(slide,['id','layout','tone','title','kicker','body','speech','stat','image','alt','bars','rows','unit','sources',
        'align','position','imageWidth','titleScale'])
      const check=(ok,message)=>assert(ok,slide.id+': '+message)
      check(string(slide.id) && id.test(slide.id) && !ids.has(slide.id),'Choose a unique slide ID')
      ids.add(slide.id)
      check([undefined,'start','center','end'].includes(slide.align),'Choose start, center or end alignment')
      check([undefined,'top','middle','bottom'].includes(slide.position),'Choose top, middle or bottom')
      if(slide.imageWidth!==undefined)
        check(['split','image-left'].includes(slide.layout) && Number.isFinite(slide.imageWidth) &&
          slide.imageWidth>=30 && slide.imageWidth<=65,'Use an image width from 30 to 65 for a split layout')
      if(slide.titleScale!==undefined)
        check(Number.isFinite(slide.titleScale) && slide.titleScale>=0.8 && slide.titleScale<=1.5,'Title scale must be 0.8 to 1.5')
      check(layouts.includes(slide.layout) && ['light','dark','tint'].includes(slide.tone),'Invalid layout or tone')
      for (const key of ['title','speech','body','kicker','stat','unit','alt'])
        check(string(slide[key]) || (!['title','speech'].includes(key) && slide[key]===undefined),'Expected text in '+key)
      if (['split','image-left','panorama'].includes(slide.layout)) {
        check(string(slide.image) && /^data:image\/(?:png|jpeg|webp|svg\+xml);base64,[A-Za-z0-9+/]+=*$/.test(slide.image),'Expected an embedded image')
        check(!!slide.alt?.trim(),'Describe the illustration')
      } else check(!slide.image,'Choose an image layout')
      if (slide.layout==='chart' || slide.bars) {
        check(slide.layout==='chart' && Array.isArray(slide.bars) && slide.bars.length,'Supply chart bars')
        for (const bar of slide.bars) {
          keys(bar,['label','value'])
          check(string(bar.label) && Number.isFinite(bar.value) && bar.value>=0,'Use nonnegative numeric bars')
        }
      }
      if(slide.layout==='table' || slide.rows)
        check(slide.layout==='table' && Array.isArray(slide.rows) && slide.rows.length>=2 &&
          slide.rows.every(row=>Array.isArray(row) && row.length && row.length===slide.rows[0].length && row.every(string)),
          'Use a header row and equally sized text rows')
      if(slide.sources!==undefined) {
        check(Array.isArray(slide.sources),'Expected sources array')
        for (const source of slide.sources) {
          keys(source,['label','url'])
          check(string(source.label) && (!source.url || (string(source.url) &&
            ['http:','https:'].includes(new URL(source.url).protocol))),'Invalid source')
        }
      }
    }
    return d
  }
  function timings(d) {
    const segmenter = typeof Intl.Segmenter==='function' && new Intl.Segmenter(d.lang,{granularity:'word'})
    let count=0,end=0
    return d.slides.map(s=>{
      const start=end
      if(segmenter) {
        for(const part of segmenter.segment(s.speech)) if(part.isWordLike) count++
      } else count+=(s.speech.match(/\S+/gu)||[]).length
      end=Math.round(count*60/d.wpm)
      return {start,end,seconds:end-start}
    })
  }
  function encode(d) { return JSON.stringify(d).replaceAll('<','\\u003c') }
  return {validate,fonts,timings,encode}
}
