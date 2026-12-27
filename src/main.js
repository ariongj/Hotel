const $ = q => document.querySelector(q)
const site = $('#site'), modal = $('#overlay')
let lang = 'en'
try { lang = localStorage.getItem('global-lang')==='sq' ? 'sq' : 'en' } catch {}
let t = languages[lang], index = 0, galleryIndex=0, list=false, release, opener
const outside = 'target="_blank" rel="noopener noreferrer"'
const pad = n => String(n).padStart(2,'0')
const logo = '<span class="logo">Global<small>HOTEL &amp; EVENTS</small></span>'
const call = phone => '<a class="phone" href="tel:'+phone.replaceAll(' ','')+'">'+ic('Phone',16)+phone+'</a>'
const socials = () => `<div class="socials"><a href="${instagram}" ${outside} aria-label="Instagram">${ic('Instagram',21)}</a>
  <a href="${facebook}" ${outside} aria-label="Facebook">${ic('Facebook',21)}</a></div>`
const xbutton = () => `<button class="circle close" data-close aria-label="${t.close}">${ic('X',22)}</button>`
const arrow = (action,step) => `<button class="circle" data-${action}="${step}" aria-label="${step>0?t.next:t.previous}">${ic(step>0?'ArrowRight':'ArrowLeft',21)}</button>`
const cover = id => `<img src="images/${id}.png" alt="${t[id+'Alt']}" loading="lazy" decoding="async">`
const venue = id => `<article class="venue">
    <button data-tour="${id}" class="venue-img" aria-label="${t.view} · ${t[id]}">
      ${cover(id)}<span class="badge">${ic('Box',18)} 3D</span>
    </button>
    <div class="venue-copy"><h3><button data-tour="${id}">${t[id]}</button></h3><p>${t[id+'Caption']}</p><p class="more">${t[id+'Text']}</p></div>
    <button class="circle venue-go" data-tour="${id}" aria-label="${t.view} · ${t[id]}">${ic('ArrowUpRight',24)}</button>
 </article>`
const nav = () => ['home','spaces','rooms','gallery','contact'].map(key=>`<a href="#${key}">${t[key]}</a>`).join('')
function page(){
 document.documentElement.lang=lang
 site.innerHTML=`
  <a href="#spaces" class="skip">${t.skip}</a>
  <header>
   <div class="wrap bar">
    <a href="#home" aria-label="Global Hotel & Events">${logo}</a>
    <nav class="desktop">${nav()}</nav>
    <div class="actions">
      <div class="language">
        <button aria-label="${t.language}" data-language aria-expanded="false">${ic('Globe',17)} ${lang.toUpperCase()} ${ic('ChevronDown',14)}</button>
        <div class="languages" hidden>${[['en','English'],['sq','Shqip']].map(([key,label])=>`<button data-lang="${key}" lang="${key}">${label} ${lang===key?ic('Check',16):''}</button>`).join('')}</div>
      </div>
      <button class="btn head-cta" data-inquire="">${t.enquire}${ic('ArrowUpRight')}</button>
      <button data-menu aria-expanded="false" aria-label="${t.menu}">${ic('Menu',26)}</button>
    </div>
   </div>
   <nav class="mobile" hidden>${nav()}<button class="btn" data-inquire="">${t.enquire}${ic('ArrowUpRight')}</button></nav>
  </header>
  <main>
   <section id="home" aria-label="${t.heroLabel}">
    <div class="scenes">${slides.map((id,i)=>`<img class="scene ${id} ${i===index?'shown':''}" src="images/${id}.png" alt="${i?t[id+'Alt']:t.heroAlt}" aria-hidden="${i!==index}" fetchpriority="${i===index?'high':'low'}">`).join('')}</div>
    <div class="wrap hero">
      <div class="intro">
        <span class="eyebrow">${t.city}</span>
        <h1>Global Hotel<br><em>&amp; Events</em></h1>
        <div class="hero-links">
          <button class="btn ivory" data-tour="${index?slides[index]:'garden'}">${ic('Box',21)} ${t.explore}</button>
          <a href="#spaces">${t.discover} ${ic('ArrowDown',17)}</a>
        </div>
      </div>
      <div class="hero-foot">
        <div class="counter"><span class="current">${pad(index+1)}</span><div class="track"><span style="width:${(index+1)/slides.length*100}%"></span></div><span>${pad(slides.length)}</span></div>
        <div class="slider">
          <div class="slide-description" aria-live="polite"><span>${index?t[slides[index]]:t.exterior}</span><small>${t.concept}</small></div>
          ${arrow('slide',-1)}${arrow('slide',1)}
        </div>
      </div>
    </div>
   </section>
   <section id="spaces" class="wrap block">
     <div class="section-top"><div><span class="eyebrow">${t.eventsLabel}</span><h2>${t.eventHeading}</h2></div>
       <div class="switch-view">${['grid','list'].map((v,i)=>`<button data-view="${v}" aria-pressed="${Boolean(i)===list}">${ic(i?'AlignJustify':'LayoutGrid',17)} <span>${t[v]}</span></button>`).join('')}</div>
     </div>
     <div class="venues ${list?'rows':''}">${venues.map(venue).join('')}</div>
   </section>
   <section id="rooms">
    <div class="wrap stay">
     <button data-tour="room" aria-label="${t.guestroom} · ${t.view}" class="room-image"><img src="images/room.png" alt="${t.roomAlt}" loading="lazy"><span class="badge">${ic('Box')} 3D</span></button>
     <div class="stay-copy"><span class="eyebrow">${t.hotel}</span><h2>${t.stayHeading}</h2><p>${t.roomText}</p>
      <div><button data-tour="room" class="btn ivory">${ic('Box',20)}${t.explore}</button><button class="text-link" data-inquire="room">${t.roomEnquire} ${ic('ArrowUpRight')}</button></div>
     </div>
    </div>
   </section>
   <section id="gallery" class="block wrap">
    <div class="section-top"><div><span class="eyebrow">${t.journal}</span><h2>${t.galleryHeading}</h2></div>
    <a href="${instagram}" ${outside} class="text-link">${ic('Instagram',20)} @globaleventsks ${ic('ArrowUpRight',17)}</a></div>
    <div class="gallery-grid">${gallery.map(([n,_,en,sq],i)=>`<button data-image="${i}" aria-label="${lang==='en'?en:sq}"><img loading="lazy" src="images/${n}.png" alt="${lang==='en'?en:sq}"><span>${ic('Expand')}</span></button>`).join('')}</div>
    <p class="note">${t.galleryCopy}</p>
   </section>
   <section id="contact">
    <div class="wrap contact"><div><span class="eyebrow">${t.contact}</span><h2>${t.contactHeading}</h2><p>${t.contactCopy}</p></div>
      <div class="links">${phones.map(call).join('')}<a href="${directions}" ${outside}>${ic('MapPin')} ${t.city} ${ic('ArrowUpRight',16)}</a></div>
      <button data-inquire="" class="btn">${t.enquire} ${ic('ArrowUpRight')}</button>
    </div>
   </section>
  </main>
  <footer><div class="wrap"><a href="#home" aria-label="Global Hotel & Events">${logo}</a>
   <small>© ${new Date().getFullYear()} Global Hotel & Events</small>${socials()}<a href="#home" class="circle" aria-label="${t.back}">${ic('ArrowUp')}</a>
  </div></footer>`
 scrollHeader()
}
function moveSlide(step){
 index=(index+step+slides.length)%slides.length
 document.querySelectorAll('.scene').forEach((el,i)=>{el.classList.toggle('shown',i===index);el.setAttribute('aria-hidden',String(i!==index))})
 $('.track span').style.width=(index+1)/slides.length*100+'%'
 $('.current').textContent=pad(index+1)
 $('.slide-description span').textContent=index?t[slides[index]]:t.exterior
 $('.hero-links button').dataset.tour=index?slides[index]:'garden'
}
function menus(which=''){
 $('header').classList.toggle('open',which==='menu')
 $('.mobile').hidden=which!=='menu'
 $('[data-menu]').innerHTML=ic(which==='menu'?'X':'Menu',26)
 $('[data-menu]').setAttribute('aria-expanded',String(which==='menu'))
 $('.languages').hidden=which!=='language'
 $('[data-language]').setAttribute('aria-expanded',String(which==='language'))
}
function scrollHeader(){
 const y=window.scrollY
 $('header').classList.toggle('scrolled',y>40)
 const selected=Array.from(document.querySelectorAll('main section')).filter(el=>el.getBoundingClientRect().top<innerHeight*.35).at(-1)
 const id=y+innerHeight>=document.documentElement.scrollHeight-4?'contact':selected?.id||'home'
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+id))
}
function show(type,html,label){
 if(modal.open) cleanup()
 else opener=document.activeElement
 modal.className=type
 modal.setAttribute('aria-label',label)
 modal.innerHTML=html
 document.body.classList.add('locked')
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 modal.querySelector('[data-close]')?.focus({preventScroll:true})
}
function cleanup(){
 release?.()
 release=null
 modal.replaceChildren()
}
modal.addEventListener('close',()=>{
 cleanup()
 document.body.classList.remove('locked')
 opener?.focus({preventScroll:true})
})
modal.addEventListener('click',e=>{
 if(e.target!==modal)return
 const b=modal.getBoundingClientRect()
 if(e.clientY<b.top||e.clientY>b.bottom||e.clientX<b.left||e.clientX>b.right)modal.close()
})
function photo(i){
 galleryIndex=(i+gallery.length)%gallery.length
 const [n,id,a,b]=gallery[galleryIndex], label=lang==='en'?a:b
 show('lightbox',`${xbutton()}<figure>
  <img src="images/${n}.png" alt="${label}"><figcaption>${label} · ${t.concept}<a class="text-link" href="${id?'https://www.instagram.com/p/'+id+'/':instagram}" ${outside}>${id?t.post:'Instagram'}${ic('ArrowUpRight')}</a></figcaption>
  </figure><div class="photo-controls">${arrow('photo',-1)} <span>${pad(galleryIndex+1)} / ${pad(gallery.length)}</span> ${arrow('photo',1)}</div>`,label)
}
function inquiry(id='',draft={}){
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Belgrade'}).format(new Date())
 show('inquiry',`${xbutton()}<span class="eyebrow">${t.hotel}</span>
  <h2>${t.contactTitle}</h2><p>${t.intro}</p>
  <div class="direct">${phones.map(call).join('')}</div>
  <form>
   <label>${t.interest}<select name="space"><option value="">${t.general}</option>${spaces.map(s=>`<option value="${s}" ${id===s?'selected':''}>${t[s]}</option>`).join('')}</select></label>
   <div class="fields">
     <label>${t.date}<input type="date" name="date" min="${today}" value="${draft.date||''}"></label>
     <label>${t.guests}<input type="number" name="guests" min="1" step="1" placeholder="${t.optional}" value="${draft.guests||''}"></label>
     <label class="nights" ${id==='room'?'':'hidden'}>${t.nights}<input type="number" name="nights" min="1" step="1" value="${draft.nights||1}"></label>
   </div>
   <button class="btn" type="submit">${t.compose}${ic('ArrowRight')}</button>
  </form>
  <div class="also"><a class="text-link" href="${directions}" ${outside}>${ic('MapPin',16)}${t.directions} ${ic('ArrowUpRight',15)}</a>${socials()}</div>`,t.reach)
 const form=modal.querySelector('form')
 const updateNights=()=>{
  const hide=form.elements.space.value!=='room'
  $('.nights').hidden=hide
  form.elements.nights.disabled=hide
 }
 form.elements.space.onchange=updateNights
 updateNights()
 form.onsubmit=e=>{
  e.preventDefault()
  const d=Object.fromEntries(new FormData(form))
  const date=d.date?new Intl.DateTimeFormat(lang,{dateStyle:'long'}).format(new Date(d.date+'T12:00')):''
  let message=t.greet+(d.space?' '+t.for+' '+t[d.space]:'')+(date?' '+t.on+' '+date:'')
  if(d.guests)message+=' '+t.for+' '+d.guests+' '+(d.guests==='1'?(lang==='en'?'guest':'mysafir'):t.people)
  if(d.nights)message+=', '+d.nights+' '+(d.nights==='1'?(lang==='en'?'night':'natë'):t.stay)
  message+='?'
  show('inquiry',`${xbutton()}<span class="eyebrow">${t.hotel}</span><h2>${t.prepared}</h2><p>${t.messageInfo}</p>
   <textarea readonly aria-label="${t.compose}" rows="4"></textarea>
   <div class="send"><a class="btn" href="sms:+38344817817?body=${encodeURIComponent(message)}">${ic('MessageSquare')}${t.sms}</a>
   <button class="btn outline" data-copy>${ic('Copy')}${t.copy}</button></div>
   <p aria-live="polite" class="feedback"></p>
   <div class="also"><button class="text-link" data-edit>${ic('ArrowLeft')}${t.edit}</button>${socials()}</div>`,t.reach)
  $('textarea').value=message
  $('[data-edit]').onclick=()=>inquiry(d.space,d)
  $('[data-copy]').onclick=async e=>{
   const button=e.currentTarget
   try {await navigator.clipboard.writeText(message);button.innerHTML=ic('Check')+t.copied}
   catch { $('textarea').select(); $('.feedback').textContent=t.fallback }
  }
 }
}

function tour(initial){
 const modes=[['model','Box'],['plan','Layers3'],['inside','Eye'],['photo','Image']]
 const toolbar=[['zoomIn','Plus'],['zoomOut','Minus'],['reset','RotateCcw']]
 show('tour',`<div class="tour-head">
   <div>${ic('Box',22)} <span>${t.tour}</span></div>
   <select aria-label="${t.choose}" id="select-space">${spaces.map(id=>`<option value="${id}" ${id===initial?'selected':''}>${t[id]}</option>`).join('')}</select>
   ${xbutton()}
  </div>
  <div class="tour-body">
   <div class="stage">
    <div class="viewport"></div>
    <div class="wait">${t.loading}</div>
    <img class="tour-image" hidden alt="">
    <div class="view-modes">${modes.map(([mode,icon])=>`<button data-mode="${mode}" title="${t[mode]}" aria-label="${t[mode]}">${ic(icon)}<span>${t[mode]}</span></button>`).join('')}</div>
    <div class="toolbar">${toolbar.map(([fn,icon])=>`<button data-camera="${fn}" title="${t[fn]}" aria-label="${t[fn]}">${ic(icon)}</button>`).join('')}</div>
    <p class="hint"></p>
   </div>
   <aside>
    <div class="details" aria-live="polite"></div>
    <div class="layout"></div>
    <div class="tour-bottom"><button class="btn" data-inquire="${initial}">${t.enquire} ${ic('ArrowUpRight')}</button><small>${t.modelNote}</small></div>
   </aside>
  </div>`,t.tour)
 let id=initial, mode='model', layout=layouts[id][0], renderer=null, inactive=false, failed=false
 const viewport=$('.viewport'), wait=$('.wait'), hint=$('.hint'), image=$('.tour-image')
 const view=()=>{
  modal.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.mode===mode)))
  const photographic=mode==='photo'
  viewport.hidden=photographic||failed
  image.hidden=!photographic&&!failed
  $('.toolbar').hidden=photographic||failed
  if(failed){
   modal.querySelectorAll('[data-mode]').forEach(btn=>btn.hidden=!['photo','plan'].includes(btn.dataset.mode))
   if(!photographic){
    viewport.hidden=false
    image.hidden=true
    viewport.innerHTML=drawPlan(id,layout,t[id])
    modal.querySelector('[data-mode="plan"]').setAttribute('aria-pressed','true')
   }
  }
  if(!image.hidden){
   image.src='images/'+id+'.png'
   image.alt=t[id+'Alt']
  }
  wait.hidden=photographic||failed||!!renderer
  hint.textContent=photographic?t.renderNote:failed?t.unavailable:mode==='inside'?t.look:mode==='plan'?t.plan:t.hint
  if(renderer&&!photographic&&!failed)renderer.set(id, layout==='ceremony'?'theatre':layout, mode)
 }
 const detail=()=>{
  $('.details').innerHTML=`<span class="eyebrow">${id==='room'?t.hotel:t.eventsLabel}</span><h2>${t[id]}</h2><p>${t[id==='room'?'roomTour':id+'Text']}</p>`
  $('.layout').innerHTML=(layouts[id].length<2?'':`<h4>${t.layout}</h4><div>${layouts[id].map(key=>`<button data-layout="${key}" aria-pressed="${layout===key}">${t[key]}</button>`).join('')}</div>`)
  $('.tour-bottom button').dataset.inquire=id
  view()
 }
 $('#select-space').onchange=e=>{
  id=e.target.value
  layout=layouts[id][0]
  detail()
 }
 modal.onclick=e=>{
  const btn=e.target.closest('button')
  if(!btn)return
  if(btn.dataset.layout){
   layout=btn.dataset.layout
   if(mode==='photo')mode='model'
   detail()
   modal.querySelector('[data-layout="'+layout+'"]').focus({preventScroll:true})
  }else if(btn.dataset.mode){mode=btn.dataset.mode;view()}
  else if(btn.dataset.camera) renderer?.action(btn.dataset.camera)
 }
 release=()=>{inactive=true;renderer?.destroy();modal.onclick=null}
 detail()
 getEngine().then(({THREE,RoundedBoxGeometry})=>{
  if(inactive)return
  renderer=createViewer(viewport,t.scene,THREE,RoundedBoxGeometry)
  view()
 }).catch(error=>{
  if(inactive)return
  console.warn('3D unavailable',error)
  failed=true
  view()
 })
}
document.addEventListener('click', e=>{
 const el=e.target.closest('a,button')
 if(el?.matches('[data-language]'))return menus($('.languages').hidden?'language':'')
 if(el?.matches('[data-menu]'))return menus($('.mobile').hidden?'menu':'')
 if(!$('.languages').hidden||!$('.mobile').hidden)menus()
 if(!el)return
 const d=el.dataset
 if('lang' in d){
  lang=d.lang;t=languages[lang]
  try{localStorage.setItem('global-lang',lang)}catch{}
  page()
 }else if('close' in d)modal.close()
 else if('tour' in d)tour(d.tour)
 else if('slide' in d)moveSlide(Number(d.slide))
 else if('view' in d){
  list=d.view==='list'
  $('.venues').classList.toggle('rows',list)
  document.querySelectorAll('[data-view]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn===el)))
 }else if('image' in d)photo(+d.image)
 else if('photo' in d)photo(galleryIndex+Number(d.photo))
 else if('inquire' in d)inquiry(d.inquire)
})
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!modal.open)menus()
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return
 const dir=e.key==='ArrowLeft'?-1:1
 if(modal.open&&modal.matches('.lightbox'))photo(galleryIndex+dir)
 else if(!modal.open&&scrollY<innerHeight*.5)moveSlide(dir)
})
let swipe
document.addEventListener('touchstart',e=>{
 if(!e.target.closest('#home,.lightbox')||e.touches.length!==1){swipe=null;return}
 swipe=[e.touches[0].clientX,e.touches[0].clientY]
},{passive:true})
document.addEventListener('touchend',e=>{
 if(!swipe)return
 const dx=swipe[0]-e.changedTouches[0].clientX,dy=swipe[1]-e.changedTouches[0].clientY
 swipe=null
 if(Math.abs(dx)<55||Math.abs(dx)<Math.abs(dy)*1.5)return
 if(modal.open)photo(galleryIndex+Math.sign(dx))
 else moveSlide(Math.sign(dx))
},{passive:true})
window.addEventListener('scroll',scrollHeader,{passive:true})
page()
if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'})
