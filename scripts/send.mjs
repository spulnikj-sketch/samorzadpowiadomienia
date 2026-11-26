import * as wp from 'web-push';
const webpush = wp.default ?? wp;
const {SUPABASE_URL:U,SUPABASE_SERVICE_KEY:K,VAPID_PUBLIC:P,VAPID_PRIVATE:S,VAPID_SUBJECT:J}=process.env;
webpush.setVapidDetails(J,P,S);
const H={apikey:K,Authorization:'Bearer '+K};
const today=new Date().toLocaleDateString('sv',{timeZone:'Europe/Warsaw'});
const days=d=>Math.round((new Date(d+'T12:00:00Z')-new Date(today+'T12:00:00Z'))/864e5);
const title=(t,n)=>n===0?`Dziś: ${t}`:n===1?`Już jutro: ${t}`:`${t} za ${n} dni`;
const actions=await (await fetch(`${U}/rest/v1/actions?select=name,date,reminders&date=gte.${today}`,{headers:H})).json();
const due=actions.map(a=>({a,n:days(a.date)})).filter(x=>x.a.reminders.includes(x.n));
const subs=await (await fetch(`${U}/rest/v1/subscriptions?select=id,endpoint,p256dh,auth`,{headers:H})).json();
let sent=0,removed=0;
for(const {a,n} of due)for(const s of subs){
 try{await webpush.sendNotification({endpoint:s.endpoint,keys:{p256dh:s.p256dh,auth:s.auth}},JSON.stringify({title:title(a.name,n),body:'Sprawdź, czy wszystko przygotowałeś/aś.'}));sent++}
 catch(e){if([404,410].includes(e.statusCode)){await fetch(`${U}/rest/v1/subscriptions?id=eq.${s.id}`,{method:'DELETE',headers:H});removed++}}
}
console.log(`Przypomnień do wysłania: ${due.length}, wysłano: ${sent}, usunięto wygasłych: ${removed}`);
