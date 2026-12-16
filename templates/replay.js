const q=s=>document.querySelector(s);
const clock=n=>[Math.floor(n%1440/60),n%60].map(x=>String(x).padStart(2,'0')).join(':');
const slider=q('#minute');
const weekday=q('#day');
weekday.replaceChildren(...days.map((name,i)=>new Option(name,i)));
weekday.value=6;
const same=(a,b)=>a.every((x,i)=>x===b[i]);
function render(){
  const index=Number(slider.value),startDay=Number(weekday.value);
  const [a,b,ref]=frames[startDay][index];
  const now=1380+index, day=(startDay+(index>=60?1:0))%7;
  const delta=ref.filter(t=>!a.some(row=>same(row,t))).length;
  const until=days[(startDay+1)%7].slice(0,3)+' '+clock(now+60);
  slider.style.setProperty('--end',100*index/119+'%');
  slider.setAttribute('aria-valuetext',days[day]+' '+clock(now));
  q('#clock').textContent=clock(now);
  q('#window').innerHTML='<b>'+days[day]+'</b><br>Until '+until;
  q('#status').textContent=delta?delta+' missing before':'Both boards agree';
  q('#status').classList.toggle('good',!delta);
  q('#numA').textContent=a.length;
  q('#numB').textContent=b.length;
  for(const button of document.querySelectorAll('[data-at]'))button.setAttribute('aria-pressed',Number(button.dataset.at)===index);
  const next=days[(startDay+1)%7];
  q('#caption').textContent=index<=5
    ? 'The 00:05 Glass Island boat is '+(65-index)+' minutes away. At exactly 60 minutes it is still outside the window. Step to 23:06 to see it enter.'
    : index>=60
    ? 'It is now '+next+'. The next hour fits entirely within one day, so both versions return the same boats.'
    : 'The original board stops at midnight. The fix looks ahead to '+next+' and orders both days by wait time.'+
       (index===50?' The 00:50 Westhaven boat is exactly 60 minutes away. Advance one minute to include it.':'');
  const rows=(items,after)=>ref.map(t=>{
    const [d,code,minute,wait]=t;
    const route=routes.find(r=>r.code===code);
    const missing=!items.some(r=>same(r,t)),added=after&&!a.some(r=>same(r,t));
    const status=missing?'missing':added?'found':'';
    return '<div class="trip '+status+'"><b>'+clock(minute)+'</b><div>'+route.name+' <span>'+days[d].slice(0,3)+' · '+code+'</span></div><em>'+
      (missing?'Missing':(wait?wait+' min':'Now'))+'</em></div>';
  }).join('')||'<p class="zero">No sailings</p>';
  q('#old').innerHTML=rows(a,false);q('#new').innerHTML=rows(b,true);
  q('#back').disabled=index===0;
  q('#next').disabled=index===119;
}
let timer=null;
function pause(){
  clearInterval(timer);timer=null;q('#play').textContent='▶ Play';
}
function jump(i){
  pause();slider.value=i;render();
}
q('#back').onclick=()=>jump(Number(slider.value)-1);
q('#next').onclick=()=>jump(Number(slider.value)+1);
q('#play').onclick=()=>{
  if(timer!==null){pause();return}
  if(Number(slider.value)>=119)slider.value=0;
  q('#play').textContent='Ⅱ Pause';
  timer=setInterval(()=>{
    slider.stepUp();render();
    if(Number(slider.value)>=119)pause();
  },480);
};
for(const button of document.querySelectorAll('[data-at]'))button.onclick=()=>jump(button.dataset.at);
slider.oninput=weekday.onchange=()=>jump(slider.value);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
render();
