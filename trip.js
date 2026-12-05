'use strict';

const DAY = 86400000;
const dateISO = d => [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
const localToday = () => dateISO(new Date());
const utcDay = iso => Date.parse(iso+'T00:00:00Z');
const addDays = (iso, days) => new Date(utcDay(iso)+days*DAY).toISOString().slice(0,10);
const isDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(utcDay(value)) && new Date(utcDay(value)).toISOString().slice(0,10) === value;
function nextWeekend(today = localToday()) {
  const offset = (5-new Date(utcDay(today)).getUTCDay()+7)%7;
  const arrive = addDays(today,offset);
  return {arrive, depart:addDays(arrive,2), guests:2};
}
const cabins = [
  {id:'lis', name:'Під лісом', photo:'lis.jpg', alt:'Шале серед дерев', max:2, area:42, view:'На ліс', amenity:'Камін', rooms:'1 спальня', rate:3600, weekend:4000, cleaning:500, intro:'Ранкова кава на терасі поміж дерев. Усередині — дерево, м’яке світло й камін, біля якого легко засидітися до вечора.', extras:['Камін на дровах','Тераса біля лісу','Ліжко queen-size','Кухня з кавоваркою','Душова кімната','Wi-Fi та паркування']},
  {id:'plai', name:'На плаю', photo:'plai.jpg', alt:'Окреме шале в горах', max:4, area:58, view:'На схили', amenity:'Панорамна тераса', rooms:'2 спальні', rate:4200, weekend:4700, cleaning:600, intro:'Відкрита тераса дивиться на схили. Сніданок можна винести надвір, а після прогулянки зібратися разом за великим столом.', extras:['Панорамна тераса','Вид на гірські схили','Два двоспальні ліжка','Обладнана кухня','Душова кімната','Wi-Fi та паркування']}
];
function validTrip(t, today=localToday()) {
  return t && isDate(t.arrive) && isDate(t.depart) && t.arrive>=today && t.depart>t.arrive && Number.isInteger(t.guests) && t.guests>=1 && t.guests<=4;
}
function getStored(key, storage='sessionStorage') {
  try {return JSON.parse(window[storage].getItem('polonyna.'+key));} catch {return null;}
}
function setStored(key, value, storage='sessionStorage') {
  try {window[storage].setItem('polonyna.'+key,JSON.stringify(value));} catch {}
}
function readTrip() {
  const p = new URLSearchParams(location.search);
  const query = {arrive:p.get('arrive'),depart:p.get('depart'),guests:Number(p.get('guests'))};
  if(validTrip(query)) {
    setStored('trip',query);
    return query;
  }
  const previous = getStored('trip');
  return validTrip(previous) ? previous : nextWeekend();
}
function quote(cabin, t) {
  const nights = (utcDay(t.depart)-utcDay(t.arrive))/DAY;
  const weeks = Math.floor(nights/7);
  let high = weeks*2;
  const start = new Date(utcDay(t.arrive)).getUTCDay();
  for(let i=0;i<nights%7;i++) if([5,6].includes((start+i)%7)) high++;
  const low = nights-high;
  return {nights, high, low, total: low*cabin.rate+high*cabin.weekend+cabin.cleaning};
}
const money = n => new Intl.NumberFormat('uk-UA').format(n)+' ₴';
const dateFmt = (iso, options) => new Intl.DateTimeFormat('uk-UA',{...options,timeZone:'UTC'}).format(new Date(utcDay(iso)));
const dateShort = iso => dateFmt(iso,{day:'numeric',month:'short'}).replace(/\.$/,'');
function plural(n,forms) {
  const mod=n%100, last=n%10;
  return forms[mod>=11 && mod<=14 ? 2 : last===1 ? 0 : last>=2 && last<=4 ? 1 : 2];
}
const nightText = n => n+' '+plural(n,['ніч','ночі','ночей']);
const guestText = n => n+' '+plural(n,['гість','гості','гостей']);
function linkTo(page,t,id) {
  const params = new URLSearchParams(t);
  if(id) params.set('id',id);
  return page+'.html?'+params;
}

