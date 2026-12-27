const $ = q => document.querySelector(q)
const site = $('#site'), modal = $('#overlay')
let lang = 'en'
try { lang = localStorage.getItem('global-lang')==='sq' ? 'sq' : 'en' } catch {}
let t = languages[lang], index = 0, galleryIndex=0, album='all', list=false, release, opener
const outside = 'target="_blank" rel="noopener noreferrer"'
const pad = n => String(n).padStart(2,'0')
const logo = '<span class="mark"><img src="images/logo.jpg" alt="Global Hotel"></span>'
const call = phone => '<a class="phone" href="tel:'+phone.replaceAll(' ','')+'">'+ic('Phone',16)+phone+'</a>'
const socials = () => `<div class="socials"><a href="${instagram}" ${outside} aria-label="Instagram">${ic('Instagram',21)}</a>
  <a href="${facebook}" ${outside} aria-label="Facebook">${ic('Facebook',21)}</a></div>`
const xbutton = () => `<button class="circle close" data-close aria-label="${t.close}">${ic('X',22)}</button>`
const arrow = (action,step) => `<button class="circle" data-${action}="${step}" aria-label="${step>0?t.next:t.previous}">${ic(step>0?'ArrowRight':'ArrowLeft',21)}</button>`
const cover = id => `<img class="${highlights[id]}" src="images/${highlights[id]}.jpg" alt="${t[id+'Alt']}" loading="lazy" decoding="async">`
const venue = id => `<article class="venue ${id}">
    <button data-tour="${id}" class="venue-img" aria-label="${t.view} · ${t[id]}">
      ${cover(id)}<span class="badge">${ic('Box',18)} ${highlights[id]?t.tour:t.model}</span>
    </button>
    <div class="venue-copy"><h3><button data-tour="${id}">${t[id]}</button></h3><p>${t[id+'Caption']}</p><p class="more">${t[id+'Text']}</p></div>
    <button class="circle venue-go" data-tour="${id}" aria-label="${t.view} · ${t[id]}">${ic('ArrowUpRight',24)}</button>
 </article>`
const nav = () => ['home','spaces','rooms','gallery','contact'].map(key=>`<a href="#${key}">${t[key]}</a>`).join('')
let timer
function play(enabled){
 clearInterval(timer)
 timer=enabled?setInterval(()=>{if(!document.hidden&&!modal.open&&scrollY<innerHeight*.45)moveSlide(1)},6500):0
 const ctrl=$('[data-auto]')
 if(ctrl){
  ctrl.setAttribute('aria-label',timer?t.stop:t.auto)
  ctrl.innerHTML=ic(timer?'Pause':'Play',14)
 }
}
function page(){
 play(false)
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
    <div class="wrap hero">
     <div class="intro">
      <span class="eyebrow">${t.city}</span>
      <h1>Global Hotel<br><em>&amp; Events</em></h1>
      <p class="motto">${t.motto}</p>
      <div class="hero-links">
       <button class="btn ivory" data-tour="all">${ic('Play',20)} ${t.fullTour}</button>
       <button data-inquire="" class="gold-link">${ic('Calendar',18)} ${t.planVisit}</button>
      </div>
     </div>
     <div class="feature">
      <div class="portal">
       <button class="scenes" data-image="${index}" aria-label="${t.choosePhoto}">
        ${slides.map((id,i)=>`<img class="scene ${id} ${i===index?'shown':''}" src="images/${id}.jpg" alt="${gallery[i][lang==='en'?2:3]}" aria-hidden="${i!==index}" fetchpriority="${i===index?'high':'low'}">`).join('')}
       </button>
       <div class="photo-credit" aria-live="polite"><span>${gallery[index][lang==='en'?2:3]}</span>${ic('Expand',16)}</div>
       <a class="film" href="${reel}" ${outside} aria-label="${t.film}">
        <svg viewBox="0 0 110 110" aria-hidden="true"><defs><path id="seal" d="M55 55 m-40 0a40 40 0 1 1 80 0a40 40 0 1 1 -80 0"/></defs><text><textPath href="#seal" textLength="248">${t.seal}</textPath></text></svg>
        <span>${ic('Play',24)}</span>
       </a>
      </div>
     </div>
     <div class="hero-foot">
      <div class="slider">${arrow('slide',-1)}${arrow('slide',1)}</div>
      <div class="counter"><span class="current">${pad(index+1)}</span><div class="track"><span style="width:${(index+1)/slides.length*100}%"></span></div><span>${pad(slides.length)}</span></div>
      <button class="autoplay" aria-label="${t.auto}" data-auto>${ic('Play',14)}</button>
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
     <div class="room-photos">
      <button class="room-main" data-image="${gallery.findIndex(p=>p[0]==='bed')}" aria-label="${t.roomImg}">${cover('room')}<span>${ic('Expand',18)}</span></button>
      <button class="room-detail" data-image="${gallery.findIndex(p=>p[0]==='bath')}" aria-label="${gallery.find(p=>p[0]==='bath')[lang==='en'?2:3]}"><img src="images/bath.jpg" alt="" loading="lazy"></button>
     </div>
     <div class="stay-copy"><span class="eyebrow">${t.hotel}</span><h2>${t.stayHeading}</h2><p>${t.roomText}</p>
      <div><button data-tour="room" class="btn ivory">${ic('Box',20)}${t.explore}</button><button class="text-link" data-inquire="room">${t.roomEnquire} ${ic('ArrowUpRight')}</button></div>
     </div>
    </div>
   </section>
   <section id="gallery" class="block wrap">
    <div class="section-top"><div><span class="eyebrow">${t.journal}</span><h2>${t.galleryHeading}</h2></div>
    <a href="${instagram}" ${outside} class="text-link">${ic('Instagram',20)} @globaleventsks ${ic('ArrowUpRight',17)}</a></div>
    <div class="categories" aria-label="${t.journal}">${['all','events','stay'].map(k=>`<button data-filter="${k}" aria-pressed="${k===album}">${t[k+'Filter']}</button>`).join('')}</div>
    <div class="gallery-grid">${gallery.map(([n,_,en,sq],i)=>`<button data-image="${i}" ${inAlbum(i)?'':'hidden'} aria-label="${lang==='en'?en:sq}"><img loading="lazy" class="${n}" src="images/${n}.jpg" alt="${lang==='en'?en:sq}"><span>${ic('Expand')}</span></button>`).join('')}</div>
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
 $('.photo-credit span').textContent=gallery[index][lang==='en'?2:3]
 $('.scenes').dataset.image=index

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
 play(false)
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
function inAlbum(i){
 const stay=hotelPhotos.includes(gallery[i][0])
 return album==='all'||(album==='stay')===stay
}
function setAlbum(key){
 album=key
 document.querySelectorAll('.categories button').forEach(b=>b.setAttribute('aria-pressed',String(key===b.dataset.filter)))
 document.querySelectorAll('.gallery-grid button').forEach((el,i)=>el.hidden=!inAlbum(i))
}
let albumList=[]
function photo(i,selection='current'){
 if(!modal.open)albumList=gallery.map((_,n)=>n).filter(n=>selection==='room'?hotelPhotos.includes(gallery[n][0]):selection==='all'||inAlbum(n))
 const pos=albumList.includes(i)?albumList.indexOf(i):(albumList.indexOf(galleryIndex)+Math.sign(i-galleryIndex)+albumList.length)%albumList.length
 galleryIndex=albumList[pos]
 const [n,id,a,b]=gallery[galleryIndex], label=lang==='en'?a:b
 show('lightbox',`${xbutton()}<figure>
  <img src="images/${n}.jpg" alt="${label}"><figcaption>${label}<a class="text-link" href="${id==='reel'?reel:id.startsWith('fb:')?'https://www.facebook.com/photo/?fbid='+id.slice(3):'https://www.instagram.com/p/'+id+'/'}" ${outside}>${id==='reel'?t.film:t.post}${ic('ArrowUpRight')}</a></figcaption>
  </figure><div class="photo-controls">${arrow('photo',-1)} <span>${pad(pos+1)} / ${pad(albumList.length)}</span> ${arrow('photo',1)}</div>`,label)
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
   <div class="fields preferences">
     <label>${t.occasion}<select name="activity"><option value="">${t.optional}</option>${t.activities.map((a,i)=>`<option value="${i}" ${draft.activity===String(i)?'selected':''}>${a}</option>`).join('')}</select></label>
     <label>${t.sit}<select name="layout"></select></label>
   </div>
   <label>${t.note}<textarea name="note" rows="2" maxlength="480" placeholder="${t.noteExample}"></textarea></label>
   <button class="btn" type="submit">${t.compose}${ic('ArrowRight')}</button>
  </form>
  <div class="also"><a class="text-link" href="${directions}" ${outside}>${ic('MapPin',16)}${t.directions} ${ic('ArrowUpRight',15)}</a>${socials()}</div>`,t.reach)
 const form=modal.querySelector('form')
 form.elements.note.value=draft.note||''
 const updateNights=()=>{
  const hide=form.elements.space.value!=='room'
  $('.nights').hidden=hide
  form.elements.nights.disabled=hide
  const space=form.elements.space.value, choices=venues.includes(space)?layouts[space]:[]
  $('.preferences').hidden=!choices.length
  form.elements.activity.disabled=form.elements.layout.disabled=!choices.length
  form.elements.layout.replaceChildren(new Option(t.optional,''),...choices.map(key=>new Option(t[key],key)))
  form.elements.layout.value=space===id&&choices.includes(draft.layout)?draft.layout:''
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
  if(d.activity)message+='\n'+t.occasion+' — '+t.activities[d.activity]
  if(d.layout)message+='\n'+t.sit+' — '+t[d.layout]
  if(d.note?.trim())message+='\n'+d.note.trim()
  show('inquiry',`${xbutton()}<span class="eyebrow">${t.hotel}</span><h2>${t.prepared}</h2><p>${t.messageInfo}</p>
   <textarea readonly aria-label="${t.compose}" rows="6"></textarea>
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

function tour(initial,chosen,angle){
 const entireHotel=initial==='all'
 if(entireHotel){initial='arrival';angle='inside'}
 const modes=[['inside','Eye'],['model','Box'],['plan','Layers3'],['photo','Image']]
 const toolbar=[['zoomIn','Plus'],['zoomOut','Minus'],['motion','Spin'],['reset','RotateCcw'],['fill','Expand']]
 show('tour',`<div class="tour-head">
   <div>${ic('Box',22)} <span>${t.tour}</span></div>
   <select aria-label="${t.choose}" id="select-space">${itinerary.map(id=>`<option value="${id}" ${id===initial?'selected':''}>${t[id]}</option>`).join('')}</select>
   ${xbutton()}
  </div>
  <div class="tour-body">
   <div class="stage">
    <div class="viewport"></div>
    <div class="wait">${t.loading}</div>
    <img class="tour-image" hidden alt="">
    <div class="view-modes">${modes.map(([mode,icon])=>`<button data-mode="${mode}" title="${t[mode]}" aria-label="${t[mode]}">${ic(icon)}<span>${t[mode]}</span></button>`).join('')}</div>
    <div class="toolbar">${toolbar.map(([fn,icon])=>`<button data-camera="${fn}" title="${t[fn]}" aria-label="${t[fn]}">${ic(icon)}</button>`).join('')}</div>
    <div class="walk-tools" hidden>
     <div class="walk-stick" role="group" aria-label="${t.movePad}" title="${t.movePad}">
      <svg viewBox="0 0 100 100" aria-hidden="true"><path d="m43 17 7-6 7 6M43 83l7 6 7-6M17 43l-6 7 6 7M83 43l6 7-6 7" fill="none" stroke="currentColor" stroke-width="2"/></svg><i></i>
     </div>
     <div class="wayfinding">
      <div id="walk-map" hidden>
       <div class="drawing">
        <svg viewBox="-23 -59 38 70" aria-hidden="true">
         <g stroke="#eed3a1" stroke-width=".34" fill="#ffffff15">
          <rect x="-10" y="-8.8" width="20" height="17.8" rx=".5"/>
          <rect x="-2.5" y="-33" width="5" height="24.2"/>
          <rect x="-21.7" y="-29.8" width="19.2" height="17.6"/>
          <rect x="2.5" y="-20" width="11" height="8"/>
          <rect x="2.5" y="-30.41" width="9" height="7.5"/>
          <rect x="-11" y="-57" width="22" height="24"/>
         </g>
         <path fill="#7298a4" d="M-10.8 -39h9.5v5.8h-9.5zm12.1 0h9.5v5.8H1.3z"/>
         <path stroke="#c8b88e" stroke-width=".32" stroke-dasharray=".6 .8" fill="none" d="M0 7v-52M0 -16h8M0 -26h7M0 -21h-12"/>
         <g fill="#ffe8bd" font-size="3.1" text-anchor="middle">${itinerary.map((id,i)=>{const p=property[id];return '<text x="'+(id==='lobby'?-6:p.x)+'" y="'+(id==='lobby'?-9.6:p.z+1)+'">'+pad(i+1)+'</text>'}).join('')}</g>
         <g data-marker><circle r="2.05" fill="#fff8e5"/><path d="M0 -3.9 1.6 .95 0 .14 -1.6 .95Z" fill="#c57936" stroke="#fff8e5" stroke-width=".32"/></g>
        </svg>
       </div>
       <div class="waypoints"><strong>${t.walkTo}</strong>
        ${itinerary.map((v,i)=>`<button data-walk="${v}"><small>${pad(i+1)}</small>${t[v]}</button>`).join('')}
       </div>
       <button data-walk="all">${ic('Play',15)}${t.allStops}</button>
      </div>
      <button data-map aria-controls="walk-map" aria-expanded="false">${ic('MapPin',18)}${t.map}</button>
      <button data-end hidden>${ic('X',15)}${t.endRoute}</button>
     </div>
    </div>
    <p class="hint"></p>
   </div>
   <aside>
    <div class="details" aria-live="polite"></div>
    <div class="layout"></div>
    <div class="tour-bottom"><button class="text-link share" data-share>${ic('Link',16)} ${t.link}</button><button class="btn" data-inquire="${initial}">${t.enquire} ${ic('ArrowUpRight')}</button><small>${t.walkingNote}</small></div>
   </aside>
  </div>`,t.tour)
 let id=initial, mode=['plan','inside','model'].includes(angle)?angle:'inside', layout=layouts[id].includes(chosen)?chosen:layouts[id][0], renderer=null, inactive=false, failed=false
 const viewport=$('.viewport'), wait=$('.wait'), hint=$('.hint'), image=$('.tour-image')
 const spin=$('[data-camera="motion"]')
 const stick=$('.walk-stick'),map=$('#walk-map'),mapButton=$('[data-map]'),end=$('[data-end]'),marker=$('[data-marker]')
 const choices=Object.fromEntries(itinerary.map(id=>[id,layouts[id][0]]))
 choices[id]=layout
 let markerX=0,markerZ=0,markerYaw=0
 function moveMarker(){
  marker.setAttribute('transform','translate('+markerX+' '+markerZ+') rotate('+markerYaw*180/Math.PI+')')
 }
 function openMap(open){
  if(open)moveMarker()
  map.hidden=!open
  mapButton.setAttribute('aria-expanded',String(open))
 }
 const events={
  place(next,selected){
   id=next
   layout=selected
   $('#select-space').value=id
   detail(false)
  },
  position(x,z,yaw){
   markerX=x;markerZ=z;markerYaw=yaw
   if(!map.hidden)moveMarker()
  },
  route(target){end.hidden=!target}
 }
 const delay=ms=>new Promise(res=>setTimeout(res,ms))
 function stickPosition(e){
  if(!stick.hasPointerCapture(e.pointerId))return
  const box=stick.getBoundingClientRect(),r=box.width*.35
  const x=(e.clientX-box.left-box.width/2)/r,y=(e.clientY-box.top-box.height/2)/r
  const m=Math.max(1,Math.hypot(x,y))
  stick.firstElementChild.nextElementSibling.style.transform='translate('+r*x/m+'px,'+r*y/m+'px)'
  renderer?.walker.stick(x/m,-y/m)
 }
 stick.onpointerdown=e=>{e.preventDefault();stick.setPointerCapture(e.pointerId);stickPosition(e)}
 stick.onpointermove=stickPosition
 stick.onpointerup=stick.onlostpointercapture=stick.onpointercancel=()=>{
  stick.querySelector('i').style.transform=''
  renderer?.walker.stick(0,0)
 }
 const onVisibility=()=>{if(document.hidden)renderer?.walker.releaseKeys()}
 document.addEventListener('visibilitychange',onVisibility)
 const syncSpin=()=>{
  spin.setAttribute('aria-pressed',String(!!renderer?.isSpinning()))
  spin.title=renderer?.isSpinning()?t.resetMotion:t.motion
  spin.setAttribute('aria-label',spin.title)
 }
 viewport.addEventListener('pointerdown',syncSpin)
 viewport.addEventListener('keydown',syncSpin)
 const view=()=>{
  if(id==='lobby')mode='inside'
  if(mode==='photo'&&!highlights[id])mode='model'
  if(failed&&mode!=='photo')mode='plan'
  if((mode==='photo'||mode==='plan')&&renderer?.isSpinning())renderer.action('spin')
  modal.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.mode===mode)))
  const photographic=mode==='photo'
  $('[data-mode="photo"]').hidden=!highlights[id]
  if(!failed)for(const name of ['model','plan'])$('[data-mode="'+name+'"]').hidden=id==='lobby'
  spin.hidden=mode==='plan'
  $('.share').hidden=photographic||location.protocol==='file:'
  viewport.hidden=photographic||failed
  image.hidden=!photographic&&!failed
  $('.toolbar').hidden=failed||(photographic&&!modal.classList.contains('immersive'))
  modal.querySelectorAll('.toolbar button:not([data-camera="fill"])').forEach(b=>b.hidden=photographic)
  spin.hidden=photographic||mode==='plan'||mode==='inside'
  $('.walk-tools').hidden=mode!=='inside'||!renderer||failed
  $('.stage').classList.toggle('first-person',mode==='inside'&&!failed)
  if(photographic)renderer?.hide(true)
  if(failed){
   modal.querySelectorAll('[data-mode]').forEach(btn=>btn.hidden=btn.dataset.mode!=='plan'&&!(btn.dataset.mode==='photo'&&highlights[id]))
   if(!photographic){
    viewport.hidden=false
    image.hidden=true
    viewport.innerHTML=drawPlan(id,layout,t[id])
    modal.querySelector('[data-mode="plan"]').setAttribute('aria-pressed','true')
   }
  }
  if(!image.hidden){
   image.src='images/'+highlights[id]+'.jpg'
   image.alt=t[id+'Alt']
  }
  wait.hidden=photographic||failed||!!renderer
  hint.textContent=photographic?t.livePhoto:failed?t.unavailable:mode==='inside'?(matchMedia('(pointer:coarse), (max-width:700px)').matches?t.touchWalk:t.look):mode==='plan'?t.plan:t.hint
  if(renderer&&!photographic&&!failed){
   renderer.set(id,layout,mode)
   if(!renderer.ready){
    wait.hidden=false
    Promise.race([renderer.loaded(),delay(3000)]).then(()=>{
     if(inactive)return
     renderer.ready=true
     wait.hidden=true
    })
   }
  }
  syncSpin()
 }
 const detail=(render=true)=>{
  const common=id==='arrival'||id==='lobby'
  modal.querySelectorAll('[data-walk]').forEach(b=>b.classList.toggle('current-zone',b.dataset.walk===id))
  $('.details').innerHTML=`<span class="eyebrow">${id==='room'||common?t.hotel:t.eventsLabel}</span><h2>${t[id]}</h2><p>${t[id==='room'?'roomTour':id+'Text']}</p>`
  $('.layout').innerHTML=(layouts[id].length<2?'':`<h4>${t.layout}</h4><div>${layouts[id].map(key=>`<button data-layout="${key}" aria-pressed="${layout===key}">${t[key]}</button>`).join('')}</div>`)
  const enquire=$('.tour-bottom [data-inquire]')
  enquire.dataset.inquire=common?'':id
  enquire.dataset.preference=layout
  enquire.innerHTML=(common?t.arrivalEnquiry:id==='room'?t.roomEnquire:t.enquireLayout)+ic('ArrowUpRight')
  if(render)view()
  else{
   for(const name of ['model','plan'])$('[data-mode="'+name+'"]').hidden=id==='lobby'
   $('[data-mode="photo"]').hidden=!highlights[id]
  }
 }
 $('#select-space').onchange=e=>{
  id=e.target.value
  layout=choices[id]
  openMap(false)
  detail()
  if(mode==='inside')viewport.querySelector('canvas')?.focus({preventScroll:true})
 }
 modal.onclick=e=>{
  const btn=e.target.closest('button')
  if(!btn){if(!map.contains(e.target))openMap(false);return}
  if('map' in btn.dataset){openMap(map.hidden);return}
  openMap(false)
  if('walk' in btn.dataset){
   renderer.walker.navigate(btn.dataset.walk)
   viewport.querySelector('canvas')?.focus({preventScroll:true})
   return
  }
  if('end' in btn.dataset){renderer.walker.stop();return}
  if(btn.dataset.layout){
   layout=choices[id]=btn.dataset.layout
   if(mode==='photo')mode='inside'
   detail()
   modal.querySelector('[data-layout="'+layout+'"]').focus({preventScroll:true})
  }else if(btn.dataset.mode){mode=btn.dataset.mode;view()}
  else if('share' in btn.dataset){
   const url=new URL(location.href)
   url.hash=id==='room'?'rooms':'spaces'
   url.search=new URLSearchParams({tour:id,layout,view:mode}).toString()
   Promise.resolve().then(()=>navigator.clipboard.writeText(url.href)).then(()=>{
    btn.innerHTML=ic('Check',16)+t.linkCopied
    setTimeout(()=>{btn.innerHTML=ic('Link',16)+t.link},1800)
   }).catch(()=>window.prompt(t.link,url.href))
  }else if(btn.dataset.camera==='fill'){
   const expanded=modal.classList.toggle('immersive')
   btn.innerHTML=ic(expanded?'Shrink':'Expand')
   btn.title=expanded?t.shrink:t.fill
   btn.setAttribute('aria-label',btn.title)
   modal.scrollTop=0
   if(mode==='photo')view()
  }else if(btn.dataset.camera){
   renderer?.action(btn===spin?'spin':btn.dataset.camera)
   syncSpin()
  }
 }
 release=()=>{
  inactive=true
  document.removeEventListener('visibilitychange',onVisibility)
  renderer?.destroy()
  modal.onclick=null
  if(location.search.includes('tour=')&&location.protocol!=='file:')history.replaceState(null,'',location.pathname+location.hash)
 }
 detail()
 getEngine().then(({THREE,RoundedBoxGeometry,Reflector})=>{
  if(inactive)return
  renderer=createViewer(viewport,t.scene,THREE,RoundedBoxGeometry,Reflector,events)
  view()
  if(entireHotel&&new URLSearchParams(location.search).get('tour')==='all'){
   $('[data-camera="fill"]').click()
  }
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
 else if('slide' in d){play(false);moveSlide(Number(d.slide))}
 else if('auto' in d)play(!timer)
 else if('view' in d){
  list=d.view==='list'
  $('.venues').classList.toggle('rows',list)
  document.querySelectorAll('[data-view]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn===el)))
 }else if('filter' in d)setAlbum(d.filter)
 else if('image' in d)photo(+d.image,el.closest('.room-photos')?'room':el.closest('.gallery-grid')?'current':'all')
 else if('photo' in d)photo(galleryIndex+Number(d.photo))
 else if('inquire' in d)inquiry(d.inquire,{layout:d.preference})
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

const linkParams=new URLSearchParams(location.search)
if([...itinerary,'all'].includes(linkParams.get('tour')))tour(linkParams.get('tour'),linkParams.get('layout'),linkParams.get('view'))
