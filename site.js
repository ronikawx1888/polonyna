'use strict';

const page = document.body.dataset.page;
let trip = readTrip();
const main = document.getElementById('main');
const params = new URLSearchParams(location.search);
const cabin = cabins.find(c=>c.id===params.get('id')) || cabins[0];
const shapes = {
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  moon:'<path d="M20.5 14.4A9 9 0 0 1 9.6 3.5a9 9 0 1 0 10.9 10.9Z"/>',
  menu:'<path d="M3 7h18M3 16h18"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>',
  pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  calendar:'<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M7.5 3v4M16.5 3v4M4 10h16"/>',
  guests:'<circle cx="9" cy="8" r="3"/><path d="M2.5 20v-2a6.5 6.5 0 0 1 13 0v2M16 5.5a3 3 0 0 1 0 5.8M17.5 14a5 5 0 0 1 4 4.8V20"/>',
  search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 5.5 5.5"/>',
  left:'<path d="m14 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',down:'<path d="m7 10 5 5 5-5"/>',
  compare:'<rect x="3" y="5" width="7" height="14" rx="1"/><rect x="14" y="5" width="7" height="14" rx="1"/>',
  check:'<path d="m4.5 12 5 5 10-10"/>',plus:'<path d="M12 5v14M5 12h14"/>',area:'<rect x="4" y="4" width="16" height="16" rx="1"/><path d="m7 17 10-10m-4 0h4v4"/>'
};
const icon=(name,size=20)=>'<svg class="icon" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+shapes[name]+'</svg>';
const mark='<svg aria-hidden="true" viewBox="0 0 49 32" class="brand-mark"><path fill="currentColor" d="M0 29 15.8 2l10.6 18.2 5.2-9.2L49 29h-9.7l-6-6.8-6.8 11L15.8 15 7.6 29z"/></svg>';
const brand='<a class="brand" href="index.html" aria-label="Полонина — головна">'+mark+'<span>POLONYNA</span></a>';
const a=(section)=>'index.html#'+section;
const catalogLink=()=>linkTo('chalets',trip);
const btn=(url,text,extra='')=>'<a class="button '+extra+'" href="'+url+'">'+text+'</a>';
const pic=(file,alt,extra='')=>'<img src="assets/'+file+'" alt="'+alt+'" loading="lazy" decoding="async" '+extra+'>';
function themeControl() {
  const dark=document.documentElement.dataset.theme==='dark';
  const label=dark?'Увімкнути світлу тему':'Увімкнути темну тему';
  const b=document.getElementById('theme');
  b.innerHTML=icon(dark?'sun':'moon',19); b.setAttribute('aria-label',label); b.title=label;
}
function header() {
  const nav='<a href="'+catalogLink()+'">Наші шале</a><a href="'+a('about')+'">Про комплекс</a><a href="'+a('faq')+'">Запитання</a>';
  document.getElementById('header').innerHTML='<div class="head-inner">'+brand+'<nav class="nav-desk" aria-label="Основна навігація">'+nav+'</nav><div class="head-actions"><button class="icon-button theme" id="theme"></button>'+btn(catalogLink(),'Забронювати','nav-book')+'<button class="icon-button menu-toggle" aria-label="Відкрити меню" aria-expanded="false" aria-controls="mobile-nav">'+icon('menu')+'</button></div></div><nav id="mobile-nav" aria-label="Мобільна навігація" hidden>'+nav+'</nav>';
  themeControl();
  document.getElementById('theme').onclick=()=>{
    const v=document.documentElement.dataset.theme==='dark'?'light':'dark';
    document.documentElement.dataset.theme=v;
    try {localStorage.setItem('polonyna.theme',v);} catch {}
    themeControl();
  };
  const toggle=document.querySelector('.menu-toggle'),mobile=document.getElementById('mobile-nav');
  function menu(open){mobile.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Закрити меню':'Відкрити меню');toggle.innerHTML=icon(open?'close':'menu');}
  toggle.onclick=()=>menu(mobile.hidden);
  mobile.addEventListener('click',()=>menu(false));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!mobile.hidden){menu(false);toggle.focus();}});
}
function footer() {
  document.getElementById('footer').innerHTML='<div class="foot-top"><a href="index.html#header">Шале в Карпатах</a><nav aria-label="Навігація внизу"><a href="'+catalogLink()+'#main">Наші шале</a><a href="'+a('faq')+'">Запитання</a></nav></div><a class="foot-word" href="index.html#header" aria-label="Полонина — на головну">POLONYNA</a><div class="foot-end"><span>Українські Карпати</span><span>Портфолійний проєкт · Демоверсія</span></div>';
}
function field(name,title,value,min) {
  return '<label class="search-field">'+icon('calendar',23)+'<span class="field-body"><span class="field-label">'+title+'</span><strong data-show="'+name+'">'+dateShort(value)+'</strong></span>'+icon('down',15)+'<input type="date" aria-label="'+title+'" name="'+name+'" required min="'+min+'" value="'+value+'"></label>';
}
function searchForm(label='Знайти шале',max=4) {
  let options='';
  for(let i=1;i<=max;i++) options+='<option value="'+i+'" '+(i===trip.guests?'selected':'')+'>'+guestText(i)+'</option>';
  return '<form class="trip-form">'+field('arrive','Заїзд',trip.arrive,localToday())+field('depart','Виїзд',trip.depart,addDays(trip.arrive,1))+'<label class="search-field">'+icon('guests',23)+'<span class="field-body"><span class="field-label">Гості</span><strong data-show="guests">'+guestText(Math.min(trip.guests,max))+'</strong></span>'+icon('down',15)+'<select name="guests" aria-label="Гості">'+options+'</select></label><button class="button find" type="submit">'+icon('search',18)+label+'</button></form>';
}
function bindSearch(target,id) {
  const f=document.querySelector('.trip-form');
  if(!f)return;
  function sync(){for(const name of ['arrive','depart','guests']){const el=f.elements[name],box=f.querySelector('[data-show="'+name+'"]');box.textContent=name==='guests'?guestText(+el.value):(isDate(el.value)?dateShort(el.value):'Обрати дату');}}
  f.addEventListener('change',e=>{
    if(e.target.name==='arrive' && isDate(e.target.value)){
      f.elements.depart.min=addDays(e.target.value,1);
      if(!isDate(f.elements.depart.value)||f.elements.depart.value<=e.target.value) f.elements.depart.value=addDays(e.target.value,quote(cabins[0],trip).nights);
    }
    sync();
  });
  f.addEventListener('submit',e=>{
    e.preventDefault();
    const t={arrive:f.elements.arrive.value,depart:f.elements.depart.value,guests:Number(f.elements.guests.value)};
    if(!f.reportValidity()||!validTrip(t))return;
    setStored('trip',t);
    location.assign(linkTo(target,t,id));
  });
}
function card(c,listing=false) {
  const dest=linkTo('chalet',trip,c.id),q=quote(c,trip);
  return '<article class="card"><a class="card-photo" href="'+dest+'">'+pic(c.photo,c.alt)+pic(c.id+'-lounge.jpg','Вітальня шале '+c.name,'class="inset" loading="lazy"')+'</a><div class="card-meta"><span>'+c.view+'</span><span>'+c.area+' м² · до '+c.max+' гостей</span></div><div class="card-title"><h3><a href="'+dest+'">'+c.name+'</a></h3><span>'+c.amenity+'</span></div>'+(listing?'<div class="card-price"><div><strong>'+money(q.total)+'</strong><small>за '+nightText(q.nights)+', з прибиранням</small></div>'+btn(dest,'Переглянути','outline')+'</div>':'')+'</article>';
}
const slides=[
  {file:'hero.jpg',alt:'Гірське шале серед карпатських краєвидів',label:'Шале в горах'},
  {file:'interior.jpg',alt:'Теплий дерев’яний інтер’єр шале',label:'Усередині шале'},
  {file:'forest.jpg',alt:'Лісисті схили у гірському тумані',label:'Карпатські схили'}
];
function faq(){
  const items=[
    ['Що входить у повну вартість?','У сумі за обрані дати враховані всі ночі, фінальне прибирання, постіль, рушники, Wi-Fi та місце для авто. Перед бронюванням ви побачите вартість кожної складової.'],
    ['Коли можна заселитися й виїхати?','Заїзд — з 15:00 у перший день проживання. Виїзд — до 11:00 в останній день. Ці години також будуть у підтвердженні.'],
    ['Яке шале підійде для двох?','«Під лісом» має одну спальню, камін і терасу біля дерев. «На плаю» просторіше, із двома спальнями та відкритим видом на схили. У каталозі можна зіставити обидва варіанти за ваші дати.'],
    ['Як працює бронювання в демоверсії?','Оберіть шале й дати та заповніть форму прикладом контактних даних. Підтвердження з’явиться на екрані. Оплата та надсилання контактів не передбачені.']
  ];
  return '<section class="faq section" id="faq"><h2>Запитання</h2><div>'+items.map(([q,r])=>'<details><summary>'+q+icon('plus',19)+'</summary><p>'+r+'</p></details>').join('')+'</div></section>';
}
function home() {
  main.innerHTML='<section class="hero" aria-label="Шале в Карпатах"><img id="hero-img" class="hero-img" src="assets/hero.jpg" fetchpriority="high" alt="'+slides[0].alt+'"><video id="hero-film" class="hero-img hero-film" muted loop playsinline preload="auto" aria-hidden="true"></video><svg aria-hidden="true" width="0" height="0" style="position:absolute"><defs><filter id="film-detail" color-interpolation-filters="sRGB"><feConvolveMatrix order="3" kernelMatrix="0 -0.15 0 -0.15 1.6 -0.15 0 -0.15 0" preserveAlpha="true"/></filter></defs></svg><div class="hero-shade"></div><div class="hero-content"><p class="location">'+icon('pin',16)+'Українські Карпати</p><h1>Вище міста<span>Ближче до себе</span></h1><p class="hero-desc">Приватні шале для тихих вихідних у горах.</p></div><div class="gallery-control"><button aria-label="Попереднє фото" data-step="-1">'+icon('left',17)+'</button><span id="slide-num" aria-live="polite">01 <i>/</i> 03</span><button aria-label="Наступне фото" data-step="1">'+icon('right',17)+'</button></div></section><div class="search-wrap">'+searchForm()+'</div><section class="section collection"><div class="section-head"><h2>Наші шале</h2><a class="underline" href="'+catalogLink()+'">Перейти до каталогу</a></div><div class="cards">'+cabins.map(c=>card(c)).join('')+'</div></section><section class="about" id="about"><div class="about-copy"><span class="eyebrow">Про комплекс</span><h2>Між лісом<br>і небом</h2><p>Два окремі будинки на полонині. Один ховається серед дерев, інший відкривається до гір. У кожного своя тераса, кухня й простір для повільного ранку.</p></div><div class="about-art">'+pic('forest.jpg','Лісистий гірський краєвид')+'</div></section>'+faq();
  const film=document.getElementById('hero-film');
  const control=document.createElement('button');
  control.type='button';
  control.className='film-toggle';
  const gallery=document.querySelector('.gallery-control');
  gallery.prepend(control);
  let pausedByGuest=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function showPlaybackState() {
    const paused=film.paused;
    control.setAttribute('aria-label',paused?'Відтворити відео':'Призупинити відео');
    control.innerHTML=paused?'&#9654;':'&#10074;&#10074;';
  }
  film.muted=true;
  film.addEventListener('play',showPlaybackState);
  film.addEventListener('pause',showPlaybackState);
  film.addEventListener('error',()=>{film.hidden=true;control.hidden=true;});
  control.onclick=()=>{
    pausedByGuest=!film.paused;
    if(pausedByGuest)film.pause();else film.play().catch(showPlaybackState);
  };
  window.polonynaFilmParts = [];
  const originalFilm = Promise.all(["assets/hero/part-01.js", "assets/hero/part-02.js", "assets/hero/part-03.js", "assets/hero/part-04.js", "assets/hero/part-05.js", "assets/hero/part-06.js"].map(src => new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  }))).then(() => {
    const bytes = window.polonynaFilmParts.map(part => Uint8Array.from(atob(part), c => c.charCodeAt(0)));
    delete window.polonynaFilmParts;
    return URL.createObjectURL(new Blob(bytes, {type:'video/mp4'}));
  });
  const sources=[null, "assets/interior.webm", "assets/forest.webm"];
  const poster=document.getElementById('hero-img');
  const frames=document.createElement('div');
  frames.className='hero-frames';
  frames.setAttribute('role','group');
  frames.setAttribute('aria-label','Оберіть краєвид');
  slides.forEach((slide,index)=>{
    const button=document.createElement('button');
    button.type='button';
    button.setAttribute('aria-label',slide.label);
    button.innerHTML=pic(slide.file,'');
    button.onclick=()=>selectSlide(index);
    frames.append(button);
  });
  gallery.before(frames);
  let idx=0;
  function selectSlide(index) {
    idx=index;
    Array.from(frames.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(i===idx)));
    film.pause();
    poster.src='assets/'+slides[idx].file;
    poster.alt=slides[idx].alt;
    film.poster=poster.src;
    film.style.filter=idx===0?'url(#film-detail)':'none';
    film.hidden=false;
    control.hidden=false;
    if (idx === 0 && !sources[0]) {
      originalFilm.then(url => {
        sources[0] = url;
        if (idx === 0) selectSlide(0);
      }).catch(() => { if (idx === 0) { film.hidden = true; control.hidden = true; } });
    } else {
      film.src=sources[idx];
    }
    showPlaybackState();
    if(sources[idx] && !pausedByGuest)film.play().catch(showPlaybackState);
    document.getElementById('slide-num').innerHTML='0'+(idx+1)+' <i>/</i> 03';
  }
  selectSlide(0);
  document.querySelectorAll('[data-step]').forEach(button=>button.onclick=()=>{
    selectSlide((idx+Number(button.dataset.step)+slides.length)%slides.length);
  });
  bindSearch('chalets');
}
function trail(items){
  return '<nav class="trail" aria-label="Навігаційний шлях"><a href="index.html">Головна</a>'+items.map(([label,url])=>'<span aria-hidden="true">/</span>'+(url?'<a href="'+url+'">'+label+'</a>':'<span aria-current="page">'+label+'</span>')).join('')+'</nav>';
}
function stayLine(t){return dateShort(t.arrive)+' — '+dateShort(t.depart)+' · '+guestText(t.guests);}
function compareDialog() {
  const rows=[['Краєвид',c=>c.view],['Площа',c=>c.area+' м²'],['Спальні',c=>c.rooms],['Місткість',c=>'До '+c.max+' гостей'],['Особливість',c=>c.amenity],['Прибирання',c=>money(c.cleaning)],['Разом за '+nightText(quote(cabins[0],trip).nights),c=>money(quote(c,trip).total)]];
  return '<dialog class="compare" aria-labelledby="compare-title"><div class="dialog-title"><h2 id="compare-title">Порівняння шале</h2><button class="icon-button" aria-label="Закрити порівняння" data-close>'+icon('close')+'</button></div><p class="muted">'+stayLine(trip)+'</p><table><thead><tr><td></td>'+cabins.map(c=>'<th scope="col">'+pic(c.photo,c.alt)+c.name+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([label,fn])=>'<tr><th scope="row">'+label+'</th>'+cabins.map(c=>'<td>'+fn(c)+'</td>').join('')+'</tr>').join('')+'<tr class="choices"><th scope="row"><span class="sr">Вибір шале</span></th>'+cabins.map(c=>'<td>'+btn(linkTo('chalet',trip,c.id),'Обрати','small')+'</td>').join('')+'</tr></tbody></table></dialog>';
}
function catalog() {
  const fits=cabins.filter(c=>c.max>=trip.guests);
  main.innerHTML='<div class="section inner">'+trail([['Наші шале']])+'<div class="page-head"><h1>Наші шале</h1><p>Два будинки. Два краєвиди.<br>Оберіть свій на ці вихідні.</p></div>'+searchForm('Застосувати')+'<div class="result-head"><span>'+fits.length+' '+plural(fits.length,['варіант','варіанти','варіантів'])+' · '+nightText(quote(cabin,trip).nights)+'</span>'+(fits.length===2?'<button id="compare-open" class="text-btn">'+icon('compare',18)+'Порівняти шале</button>':'')+'</div><div class="cards">'+fits.map(c=>card(c,true)).join('')+'</div></div>'+(fits.length===2?compareDialog():'');
  bindSearch('chalets');
  const dialog=document.querySelector('dialog');
  if(dialog){document.getElementById('compare-open').onclick=()=>dialog.showModal();dialog.querySelector('[data-close]').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});}
}
function breakdown(c,t) {
  const q=quote(c,t);
  const row=(a,b)=>'<div class="cost-row"><span>'+a+'</span><span>'+b+'</span></div>';
  return '<div class="breakdown">'+(q.low?row(money(c.rate)+' × '+nightText(q.low),money(c.rate*q.low)):'')+(q.high?row(money(c.weekend)+' × '+nightText(q.high)+' (пт–сб)',money(c.weekend*q.high)):'')+row('Фінальне прибирання',money(c.cleaning))+'<div class="cost-total"><span>Разом</span><strong>'+money(q.total)+'</strong></div></div>';
}
function isFit(){return cabin.max>=trip.guests;}
function chaletPhotos(c) {
  const forest = c.id === 'lis';
  return [
    {file:c.photo, label:'Екстер’єр', alt:c.alt},
    {file:c.id+'-lounge.jpg', label:'Вітальня', alt:forest?'Вітальня з каміном і вікном до ялинового лісу':'Світла вітальня з панорамними вікнами на полонину'},
    {file:c.id+'-deck.jpg', label:'Тераса', alt:forest?'Два дерев’яні садові крісла на терасі серед ялин':'Відкрита дерев’яна тераса з видом на зелені схили'}
  ];
}
function chaletGallery(c) {
  const photos = chaletPhotos(c);
  const tiles = photos.map((photo,i) =>
    '<button type="button" class="gallery-tile" data-photo="'+i+'" aria-label="Збільшити фото. '+photo.label+'">'+
    '<img src="assets/'+photo.file+'" alt="'+photo.alt+'" decoding="async" '+(i===0?'fetchpriority="high"':'loading="lazy"')+'>'+
    '<span>'+photo.label+'</span></button>'
  ).join('');
  return '<section class="chalet-gallery" aria-label="Фотогалерея шале">'+tiles+'</section>'+
    '<dialog class="photo-dialog" aria-label="Фотогалерея шале '+c.name+'">'+
    '<button type="button" class="lightbox-close" aria-label="Закрити фото">'+icon('close')+'</button>'+
    '<figure><img alt=""><figcaption aria-live="polite"></figcaption></figure>'+
    '<div class="photo-nav"><button type="button" data-offset="-1" aria-label="Попереднє фото">'+icon('left')+'</button>'+
    '<button type="button" data-offset="1" aria-label="Наступне фото">'+icon('right')+'</button></div></dialog>';
}
function bindChaletGallery(c) {
  const dialog = document.querySelector('.photo-dialog');
  const photos = chaletPhotos(c);
  let index = 0;
  function show(i) {
    index = (i+photos.length)%photos.length;
    const photo = photos[index];
    const img = dialog.querySelector('img');
    img.src = 'assets/'+photo.file;
    img.alt = photo.alt;
    dialog.querySelector('figcaption').textContent = c.name+' · '+photo.label+' ('+(index+1)+' з '+photos.length+')';
  }
  document.querySelectorAll('[data-photo]').forEach(button => {
    button.addEventListener('click',()=>{
      show(Number(button.dataset.photo));
      dialog.showModal();
    });
  });
  dialog.querySelector('.lightbox-close').onclick=()=>dialog.close();
  dialog.querySelectorAll('[data-offset]').forEach(button=>{
    button.onclick=()=>show(index+Number(button.dataset.offset));
  });
  dialog.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      event.preventDefault();
      show(index+(event.key==='ArrowLeft'?-1:1));
    }
  });
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const box = dialog.getBoundingClientRect();
    if(event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom)dialog.close();
  });
}
function detail(){
  document.title=cabin.name+' · Полонина';
  const canBook=isFit();
  main.innerHTML='<div class="section inner">'+trail([['Наші шале',catalogLink()],[cabin.name]])+'<div class="page-head"><div><span class="eyebrow">Приватне шале</span><h1>'+cabin.name+'</h1></div><span class="detail-meta">'+cabin.area+' м² · '+cabin.rooms+' · до '+cabin.max+' гостей</span></div>'+chaletGallery(cabin)+(canBook?'<div class="mobile-price"><div><strong>'+money(quote(cabin,trip).total)+'</strong><small>за '+nightText(quote(cabin,trip).nights)+', з прибиранням</small></div>'+btn(linkTo('booking',trip,cabin.id),'Бронювати')+'</div>':'')+'<div class="detail-layout"><div class="detail-copy"><h2>'+cabin.view+'</h2><p class="intro">'+cabin.intro+'</p><h3>У шале</h3><ul class="amenities">'+cabin.extras.map(k=>'<li>'+icon('check',16)+k+'</li>').join('')+'</ul><h3>Заїзд і виїзд</h3><p>Заїзд з 15:00 · Виїзд до 11:00</p></div><aside class="summary"><h2>Ваш відпочинок</h2><p>'+stayLine(trip)+'</p><a class="underline" href="#change">Змінити дати або гостей</a>'+breakdown(cabin,trip)+(canBook?btn(linkTo('booking',trip,cabin.id),'Забронювати шале','wide'):'<p>Це шале вміщує до '+cabin.max+' гостей.</p>'+btn(catalogLink(),'Інші шале','wide'))+'</aside></div><section id="change" class="change"><h2>Дати відпочинку</h2>'+searchForm('Оновити ціну')+'</section></div>';
  bindChaletGallery(cabin);
  bindSearch('chalet',cabin.id);
}
function booking(){
  if(!isFit()){main.innerHTML='<section class="empty"><h1>Оберіть більше шале</h1><p>«'+cabin.name+'» вміщує до '+cabin.max+' гостей.</p>'+btn(catalogLink(),'До каталогу')+'</section>';return;}
  main.innerHTML='<div class="section inner">'+trail([['Наші шале',catalogLink()],[cabin.name,linkTo('chalet',trip,cabin.id)],['Бронювання']])+'<div class="page-head"><h1>Бронювання</h1></div><div class="book-layout"><form class="book-form" id="book-form"><h2>Контакти гостя</h2><p class="muted">Це демобронювання для портфоліо. Можна використати вигадані ім’я та пошту.</p><label>Ім’я та прізвище<input name="person" autocomplete="name" placeholder="Олена Коваль" required maxlength="90" pattern=".*\\S.*"></label><label>Електронна пошта<input type="email" name="email" autocomplete="email" placeholder="olena@example.com" required maxlength="200"></label><div class="book-times"><p><span>Заїзд</span>'+dateShort(trip.arrive)+' · з 15:00</p><p><span>Виїзд</span>'+dateShort(trip.depart)+' · до 11:00</p></div><button class="button wide" type="submit">Підтвердити бронювання</button><p class="form-note">Оплата не потрібна. Контакти залишаються у формі.</p></form><aside class="summary book-sum">'+pic(cabin.photo,cabin.alt)+'<span class="eyebrow">Ваше шале</span><h2>'+cabin.name+'</h2><p>'+stayLine(trip)+'</p><a class="underline" href="'+linkTo('chalet',trip,cabin.id)+'#change">Змінити дати або гостей</a>'+breakdown(cabin,trip)+'</aside></div></div>';
  document.getElementById('book-form').addEventListener('submit',e=>{
    e.preventDefault();const form=e.currentTarget;if(!form.reportValidity())return;
    form.querySelector('button').disabled=true;
    const token=Array.from(crypto.getRandomValues(new Uint8Array(3)),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase();
    const record={id:cabin.id,...trip,code:'PL-'+token};
    setStored('confirmation',record);
    const path='confirmation.html#'+new URLSearchParams(record);
    location.assign(path);
  });
}
function confirmation(){
  const h=new URLSearchParams(location.hash.slice(1));
  const r=h.size?{id:h.get('id'),code:h.get('code'),arrive:h.get('arrive'),depart:h.get('depart'),guests:Number(h.get('guests'))}:getStored('confirmation');
  const c=cabins.find(c=>c.id===r?.id);
  if(!c || !validTrip(r,'0001-01-01') || r.guests>c.max || !/^PL-[\dA-F]{6}$/.test(r.code)){
    main.innerHTML='<section class="empty"><h1>Ваше бронювання</h1><p>Оберіть шале й дати, щоб отримати підтвердження.</p>'+btn(catalogLink(),'Обрати шале')+'</section>';return;
  }
  main.innerHTML='<div class="section inner"><div class="confirmation"><div class="confirm-copy"><span class="confirm-icon">'+icon('check',30)+'</span><p class="eyebrow">Демобронювання '+r.code+'</p><h1>Бронювання<br>підтверджено</h1><p>Ваш вибір — шале «'+c.name+'» на '+nightText(quote(c,r).nights)+'. Збережіть цю сторінку, щоб повернутися до деталей.</p>'+btn('index.html','На головну','outline')+'</div><aside class="summary book-sum">'+pic(c.photo,c.alt)+'<h2>'+c.name+'</h2><div class="receipt"><p><span>Заїзд</span><strong>'+dateFmt(r.arrive,{day:'numeric',month:'long',year:'numeric'})+' · 15:00</strong></p><p><span>Виїзд</span><strong>'+dateFmt(r.depart,{day:'numeric',month:'long',year:'numeric'})+' · 11:00</strong></p><p><span>Гості</span><strong>'+r.guests+'</strong></p></div>'+breakdown(c,r)+'</aside></div></div>';
}
header();
({home,catalog,detail,booking,confirmation}[page]||home)();
footer();
if(location.hash && page!=='confirmation') requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());

