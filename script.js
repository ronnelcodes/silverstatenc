const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
$('#year').textContent=new Date().getFullYear();
const menu=$('.menu'),nav=$('#nav');
const setNav=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o);menu.textContent=o?'Close':'Menu'};
menu.addEventListener('click',()=>setNav(!nav.classList.contains('open')));
$$('a',nav).forEach(a=>a.addEventListener('click',()=>setNav(false)));

// Legal text
const openDialog=id=>{const d=$(id);if(d&&d.showModal&&!d.open)d.showModal()};
$$('[data-dialog]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();openDialog(a.hash)}));
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}));
if(['#privacy','#terms','#disclaimer'].includes(location.hash))openDialog(location.hash);

// Fee estimate, from the schedule on this page (NRS 240.100)
const act=$('#e-act'),a=$('#e-a'),b=$('#e-b'),t=$('#e-t');
const num=e=>Math.min(20,Math.max(1,parseInt(e.value,10)||1)),money=n=>'$'+n.toFixed(2);
let summary='';
const calc=()=>{
  const k=act.value,n=num(a),s=num(b);
  $('#e-b-w').hidden=k==='oath'||k==='copy';
  $('#e-al').textContent=k==='copy'?'Number of copies':k==='oath'?'People taking the oath':'People signing';
  const total=k==='ack'?n*(15+(s-1)*7.5):k==='jurat'?n*s*15:n*7.5;
  $('#e-sum').textContent=money(total);
  $('#e-travel').textContent=`Travel is extra, up to $${t.value} an hour. A two-hour minimum may apply.`;
  const name=act.selectedOptions[0].textContent;
  summary=k==='copy'?`${name}: ${n}.`:k==='oath'?`${name}: ${n} ${n>1?'people':'person'}.`:`${name}: ${n} ${n>1?'people':'person'} signing, ${s} signature${s>1?'s':''} each.`;
};
[act,a,b,t].forEach(e=>e.addEventListener('input',calc));
[a,b].forEach(e=>e.addEventListener('blur',()=>{e.value=num(e);calc()}));
$('#estimate').addEventListener('submit',e=>e.preventDefault());calc();
$('#e-go').addEventListener('click',()=>{
  const m=$('#f-msg');if(!m.value||m.dataset.auto===m.value){m.value=summary;m.dataset.auto=summary}
  if(act.value!=='copy')$('#f-sign').value=num(a)>3?'4+':String(num(a));
});

// Appointment request
const form=$('#appointment-form'),msg=$('#form-message'),btn=$('#appointment-submit');
const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());$('#f-date').min=d.toISOString().slice(0,10);
// Fill in the thank-you message with what was just sent
function sentRecap(){
  const v=n=>(form.elements[n]?.value||'').trim(),ok=$('#appointment-thank-you'),first=v('name').split(/\s+/)[0],when=v('date')?new Date(v('date')+'T'+(v('time')||'12:00')):null;
  ok.querySelector('[data-first]').textContent=first?', '+first:'';
  const reach=[v('phone'),v('email')].filter(Boolean).join(' or ');ok.querySelector('[data-reach]').textContent=reach?' at '+reach:'';
  $('#sent-recap').replaceChildren(...[['Service',v('service')],['Requested date',when?when.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'}):''],['Requested time',when&&v('time')?when.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}):''],['Location',v('location')],['People signing',v('signers')]].filter(r=>r[1]).map(([t,d])=>{const row=document.createElement('div'),a=document.createElement('dt'),b=document.createElement('dd');a.textContent=t;b.textContent=d;row.append(a,b);return row}));
}
form.addEventListener('submit',async e=>{
  e.preventDefault();btn.disabled=true;btn.textContent='Sending your request';msg.textContent='';
  try{
    const r=await fetch('/api/appointment',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(new FormData(form)).toString()});
    if(!r.ok)throw new Error(r.status);
    sentRecap();form.hidden=true;const ok=$('#appointment-thank-you');ok.hidden=false;ok.focus();ok.scrollIntoView({block:'start'});
  }catch(err){
    msg.textContent='Your request did not go through. Nothing you typed was lost. Try again, or call 702-389-1063.';
    if(window.turnstile)try{turnstile.reset()}catch(_){}
  }
  btn.disabled=false;btn.textContent='Send my request';
});
