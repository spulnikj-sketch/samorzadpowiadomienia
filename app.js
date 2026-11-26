const C={url:'https://fllduztavxnlerprcudk.supabase.co',key:'sb_publishable_ghYk3hvFa-2d7SEYfNuazA_vEZg3jm0',vapid:'BJ8K7svbjONhMev8u063IaP2JyIql7JT3D0i-uYjR_K2FvfPJX4LNQ8pWuPax0GgI1A8fNdBHhKYyLG_5BJvfmo'};
const $=i=>document.getElementById(i),DAY=864e5;let token=null,actions=[];
try{token=sessionStorage.getItem('t')}catch(_){}
async function api(path,o={}){const h={apikey:C.key,'Content-Type':'application/json'};if(o.auth&&token)h.Authorization='Bearer '+token;
const r=await fetch(C.url+path,{method:o.method||'GET',headers:h,body:o.body?JSON.stringify(o.body):undefined});
const t=await r.text();if(!r.ok){const e=new Error(r.status);e.status=r.status;e.msg=t;throw e}return t?JSON.parse(t):null}
const iso=d=>d.toLocaleDateString('sv');const until=s=>Math.round((new Date(s+'T12:00:00')-new Date(iso(new Date())+'T12:00:00'))/DAY);
const esc=t=>{const d=document.createElement('div');d.textContent=t;return d.innerHTML};
const pretty=s=>new Date(s+'T12:00:00').toLocaleDateString('pl-PL',{day:'numeric',month:'long'});
async function load(){try{actions=await api('/rest/v1/actions?select=id,name,date,reminders&order=date.asc')}catch(_){$('list').innerHTML='<p class="mu">Nie udało się pobrać akcji. Sprawdź internet i odśwież stronę.</p>';return}
const l=actions.filter(a=>until(a.date)>=0);
$('list').innerHTML=l.length?l.map(a=>{const n=until(a.date);return `<div class="act"><div class="d">${n===0?'dziś':n}<small>${n===0?'':n===1?'dzień':'dni'}</small></div><div><b>${esc(a.name)}</b><span class="mu">${pretty(a.date)}</span></div></div>`}).join(''):'<p class="mu">Brak zaplanowanych akcji. Dostaniesz przypomnienie, gdy samorząd coś doda.</p>';
$('alist').innerHTML=l.length?l.map(a=>`<div class="act"><div><b>${esc(a.name)}</b><span class="mu">${pretty(a.date)} · przypomnienia: ${a.reminders.length?a.reminders.join(', ')+' dni przed':'brak'}</span></div><button class="del" data-id="${a.id}" aria-label="Usuń akcję ${esc(a.name)}">Usuń</button></div>`).join(''):'<p class="mu">Dodaj pierwszą akcję w formularzu powyżej.</p>'}
function tab(m){$('member').hidden=!m;$('admin').hidden=m;$('tm').setAttribute('aria-selected',m);$('ta').setAttribute('aria-selected',!m)}
$('tm').onclick=()=>tab(true);$('ta').onclick=()=>tab(false);
function show(){const on=!!token;$('gate').hidden=on;$('panel').hidden=!on}
$('login').onclick=async()=>{$('lerr').textContent='';try{const r=await fetch(C.url+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:C.key,'Content-Type':'application/json'},body:JSON.stringify({email:$('em').value.trim(),password:$('pw').value})});
if(!r.ok)throw 0;token=(await r.json()).access_token;try{sessionStorage.setItem('t',token)}catch(_){}$('pw').value='';show()}catch(_){$('lerr').textContent='Nieprawidłowy e-mail lub hasło.'}};
$('out').onclick=()=>{token=null;try{sessionStorage.removeItem('t')}catch(_){}show()};
function expired(){token=null;try{sessionStorage.removeItem('t')}catch(_){}show();$('lerr').textContent='Sesja wygasła. Zaloguj się ponownie.'}
$('add').onclick=async()=>{const name=$('nm').value.trim(),date=$('dt').value;if(!name||!date){$('aerr').textContent='Wpisz nazwę i wybierz datę.';return}
if(until(date)<0){$('aerr').textContent='Ta data już minęła.';return}
const reminders=[...document.querySelectorAll('.ch input:checked')].map(c=>+c.value).sort((a,b)=>b-a);
try{await api('/rest/v1/actions',{method:'POST',auth:1,body:{name,date,reminders}});$('nm').value='';$('dt').value='';$('aerr').textContent='Dodano: '+name+'.';load()}catch(e){e.status===401?expired():$('aerr').textContent='Nie udało się dodać akcji. Kod '+e.status+': '+String(e.msg||e.message).slice(0,250)}};
$('alist').onclick=async e=>{const id=e.target.dataset&&e.target.dataset.id;if(!id)return;try{await api('/rest/v1/actions?id=eq.'+id,{method:'DELETE',auth:1});load()}catch(x){x.status===401&&expired()}};
const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const standalone=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
function setOn(){$('sub').disabled=true;$('sub').textContent='Powiadomienia włączone';$('st').textContent='Gotowe. Przypomnienia będą przychodzić na ten telefon.'}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
if(ios&&!standalone){$('sub').disabled=true;$('st').textContent='Na iPhonie najpierw dodaj tę stronę do ekranu głównego (Udostępnij → Do ekranu początkowego), otwórz ją stamtąd i wtedy włącz powiadomienia.'}
else if(!('PushManager' in window)){$('sub').disabled=true;$('st').textContent='Ta przeglądarka nie obsługuje powiadomień. Spróbuj w Chrome lub Safari.'}
else{try{if(localStorage.getItem('sub')&&Notification.permission==='granted')setOn()}catch(_){}}
const b64=s=>{const p='='.repeat((4-s.length%4)%4),r=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0))};
$('sub').onclick=async()=>{try{if(await Notification.requestPermission()!=='granted'){$('st').textContent='Powiadomienia są zablokowane. Odblokuj je w ustawieniach przeglądarki dla tej strony.';return}
const reg=await navigator.serviceWorker.ready;const s=(await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(C.vapid)})).toJSON();
try{await api('/rest/v1/subscriptions',{method:'POST',body:{endpoint:s.endpoint,p256dh:s.keys.p256dh,auth:s.keys.auth}})}catch(e){if(e.status!==409)throw e}
try{localStorage.setItem('sub','1')}catch(_){}setOn()}catch(_){$('st').textContent='Nie udało się włączyć powiadomień. Spróbuj ponownie za chwilę.'}};
show();load();
