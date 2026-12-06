(function(){
const LS='epassi_demo_v12';
const fmt=n=>(n/100).toLocaleString('fi-FI',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
const now=()=>new Date();
const ME={lat:60.1699,lon:24.9384};

const BEN=[
 {id:'lunch',n:'Lounas',b:62000,lim:60000,used:14000,c:'#FF5A00',bg:'#FFF0E6',ic:'fork'},
 {id:'sport',n:'Liikunta',b:20650,lim:20000,used:0,c:'#0E9F52',bg:'#E7F7EE',ic:'dumbbell'},
 {id:'culture',n:'Kulttuuri',b:6000,lim:20000,used:14000,c:'#7A3FF2',bg:'#F1EAFF',ic:'mask'},
 {id:'massage',n:'Hieronta',b:2500,lim:15000,used:12500,c:'#E0407A',bg:'#FDE9F0',ic:'heart'},
 {id:'commute',n:'Commute',b:1500,lim:10000,used:8500,c:'#1B76E8',bg:'#E7F0FD',ic:'bus'},
 {id:'own',n:'MyMoney',b:9150,lim:0,used:0,c:'#3B4048',bg:'#EFF0F2',ic:'wallet'}
];

const ICON={
 fork:'<path d="M6 2v7a2 2 0 0 0 4 0V2M8 11v11M16 2c-1.6 0-2.5 2.4-2.5 5.5S14.4 13 16 13v9" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
 mask:'<path d="M4 4h7v6a3.5 3.5 0 0 1-7 0V4ZM13 4h7v6a3.5 3.5 0 0 1-7 0V4ZM7.5 6.5h.01M16.5 6.5h.01" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
 dumbbell:'<path d="M3 9v6M6.5 7v10M17.5 7v10M21 9v6M6.5 12h11" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round"/>',
 heart:'<path d="M12 20s-7-4.4-7-9.2A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7 2.8C19 15.6 12 20 12 20Z" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/>',
 bus:'<rect x="4" y="3" width="16" height="13" rx="2.5" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M4 10h16M8 16v2M16 16v2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
 wallet:'<rect x="3" y="6" width="18" height="13" rx="3" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M3 10h18M16.5 14.5h1.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'
};

let MERCH=[
 {
  n:"McDonald's Helsinki Ala-Tikkurila",
  a:'Ala-Tikkurilantie 2, 00620 Helsinki',
  c:'lunch',
  city:'Helsinki',
  lat:60.2495,
  lon:24.8740,
  dist:'Etäisyys 1,06 km',
  type:'Fast food',
  img:'https://picsum.photos/seed/mcdonalds/800/500',
  items:[
   {n:'Lounasateria', price:3000},
   {n:'Kerrosateria', price:1400}
  ]
 },
 {
  n:"Nerä",
  a:'Turku, 20100 Turku',
  c:'lunch',
  city:'Turku',
  lat:60.1690,
  lon:24.9330,
  dist:'Etäisyys 149 m',
  type:'Restaurant, Lunch',
  img:'https://picsum.photos/seed/nera/800/500',
  items:[
   {n:'Lounas', price:1400},
   {n:'Erikoislounas', price:1850}
  ]
 },
 {
  n:"Dimbel Yoga",
  a:'Runeberginkatu 6, 00100 Helsinki',
  c:'sport',
  city:'Helsinki',
  lat:60.1680,
  lon:24.9270,
  dist:'Etäisyys 180 m',
  type:'Yoga, Ryhmäliikunta',
  img:'https://picsum.photos/seed/dimbelyoga/800/500',
  items:[
   {n:'Joogatunti 1 kerta', price:2000},
   {n:'Ryhmäjooga torstai klo 18', price:30000}
  ]
 },
 {
  n:'Superpower Gym',
  a:'Mannerheimintie 10, 00100 Helsinki',
  c:'sport',
  city:'Helsinki',
  lat:60.1690,
  lon:24.9330,
  dist:'Etäisyys 420 m',
  type:'Kuntosali, valmennus',
  img:'https://picsum.photos/seed/superpower/800/500',
  items:[{n:'Kuukausikortti', price:6500}]
 }
];

async function loadExternalPlaces(){
 try {
  const res = await fetch('/api/places');
  const json = await res.json();
  if(json.places && Array.isArray(json.places)){
   const hv = json.places.filter(p => {
    const city = (p.city || '').toLowerCase();
    const addr = (p.address || '').toLowerCase();
    return city.includes('helsinki') || city.includes('vantaa') || addr.includes('helsinki') || addr.includes('vantaa');
   });
   if(hv.length > 0){
    const mapped = hv.map((p, idx) => ({
     n: p.name || 'Provider ' + idx,
     a: p.address || 'Helsinki',
     c: (p.categories && p.categories[0]) || 'lunch',
     city: p.city || 'Helsinki',
     lat: p.lat || 60.1699,
     lon: p.lon || 24.9384,
     dist: 'Etäisyys ' + ((idx+1)*0.4).toFixed(1).replace('.',',')+' km',
     type: 'Epassi Partner',
     img: `https://picsum.photos/seed/place${idx}/800/500`,
     items:[{n:'Palvelu', price:1400}]
    }));
    MERCH = mapped.concat(MERCH);
   }
  }
 } catch(e){}
}
loadExternalPlaces();

const dist=(m)=>{
 if(!m.lat) return null;
 const R=6371,dLat=(m.lat-ME.lat)*Math.PI/180,dLon=(m.lon-ME.lon)*Math.PI/180;
 const a=Math.sin(dLat/2)**2+Math.cos(ME.lat*Math.PI/180)*Math.cos(m.lat*Math.PI/180)*Math.sin(dLon/2)**2;
 return R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
};

function seed(){
 const d=new Date(); const day=k=>{const x=new Date(d); x.setDate(x.getDate()-k); return x.toISOString();};
 return {
  user:{name:'Aino Mäkinen',emp:'Nordic Consulting Oy',eid:'FI-20441'},
  ben:BEN.map(b=>({...b})),
  settings:{push:true,bio:true,mail:false},
  tx:[
   {id:'t3',m:"McDonald's Helsinki Ala-Tikkurila",a:'Ala-Tikkurilantie 2, 00620 Helsinki',c:'lunch',amt:3000,t:day(0),code:'FXBS-A4LU5V'},
   {id:'t2',m:'Dimbel Yoga',a:'Runeberginkatu 6',c:'sport',amt:2900,t:day(1),code:'LWPT-4H8B7C'},
   {id:'t1',m:'Finnkino Tennispalatsi',a:'Salomonkatu 15',c:'culture',amt:1550,t:day(3),code:'ZMXB-3K9D5E'}
  ]
 };
}

let S;
try{ S=JSON.parse(localStorage.getItem(LS))||seed(); }catch(e){ S=seed(); }
if(!S.ben||S.ben.length<6) S=seed();
const save=()=>localStorage.setItem(LS,JSON.stringify(S));
const total=()=>S.ben.reduce((s,b)=>s+b.b,0);
const benOf=id=>S.ben.find(b=>b.id===id)||S.ben[0];

let tab='discovery', stack=[], pay=null, cdTimer=null, activeCat='lunch', searchQuery='';

const app=document.getElementById('app'), tabSlot=document.getElementById('tabbarSlot');
function toast(msg){const t=document.getElementById('toast');if(!t)return;t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200);}
function haptic(){ if(navigator.vibrate) navigator.vibrate(8); }
function timeStr(dt){const d=new Date(dt);return d.getDate()+'.'+(d.getMonth()+1)+'.'+d.getFullYear()+' '+String(d.getHours()).padStart(2,'0')+'.'+String(d.getMinutes()).padStart(2,'0')+'.'+String(d.getSeconds()).padStart(2,'0');}
function code(){
 const A='ABCDEFGHJKLMNPQRSTUVWXYZ',N='0123456789';
 let s='FXBS-A4LU5V';
 if(Math.random()<.5){
  s='';for(let i=0;i<4;i++)s+=A[Math.floor(Math.random()*A.length)];s+='-';for(let i=0;i<6;i++)s+=(Math.random()<.5?A:N)[Math.floor(Math.random()*10)];
 }
 return s;
}
function ago(dt){const d=new Date(dt),n=now();const h=(n-d)/36e5;if(h<24)return 'Today '+String(d.getHours()).padStart(2,'0')+'.'+String(d.getMinutes()).padStart(2,'0');if(h<48)return 'Yesterday';return d.getDate()+'.'+(d.getMonth()+1)+'.';}

function go(t){tab=t;stack=[];render();}
function render(){
 if(!app) return;
 app.scrollTop=0; tabSlot.innerHTML='';
 if(stack.length){ stack[stack.length-1].render(); return; }
 if(tab==='discovery')renderDiscovery(); else if(tab==='purchases')renderPurchases(); else if(tab==='balances')renderBalances(); else renderUser();
 renderTabs();
}

function renderTabs(){
 tabSlot.innerHTML=`<div class="tabbar">
  ${[
    ['discovery','Haku','M21 21l-4.35-4.35M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0z'],
    ['purchases','Ostokset','M4 6h16M4 12h16M4 18h16'],
    ['balances','Saldot','M2 6.5h20v11H2zM2 10h20'],
    ['user','Käyttäjä','M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c0-4 3.6-6 8-6s8 2 8 6']
  ].map(([k,l,d])=>`<div class="tab ${tab===k?'on':''}" data-tab="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="${d}"/></svg><span>${l}</span></div>`).join('')}
 </div>`;
 tabSlot.querySelectorAll('[data-tab]').forEach(el=>el.onclick=()=>{haptic();go(el.dataset.tab);});
}

function openHowToPay(){
 push({
  render: function(){
   app.innerHTML=`<div class="sheet" style="background:#fff;">
    <div class="sh-top">
      <button class="xbtn" id="x">${xIcon()}</button>
      <div class="sh-title">Näin maksat Epassilla</div>
    </div>
    <div style="flex:1;overflow-y:auto;padding:16px 20px 30px;">
      <div style="text-align:center;margin-bottom:20px;">
        <div class="logo" style="font-size:28px;">epassi<span class="dot"></span></div>
        <div style="font-size:14px;font-weight:700;color:var(--mut);margin-top:6px;">Virallinen maksuohje · 1:1</div>
      </div>

      <div style="display:flex;flex-direction:column;gap:16px;">
        <div style="background:#FFF5EE;border:1px solid #F9E4D0;border-radius:20px;padding:18px;display:flex;gap:16px;align-items:flex-start;">
          <div style="width:36px;height:36px;border-radius:50%;background:var(--o);color:#fff;display:grid;place-items:center;font-weight:900;font-size:16px;flex:0 0 auto;">1</div>
          <div>
            <div style="font-size:16px;font-weight:800;color:#15181B;margin-bottom:4px;">Lataa Epassi-sovellus</div>
            <div style="font-size:13.5px;color:#4A5058;line-height:1.45;">Lataa sovellus ja kirjaudu sisään verkkopankkitunnuksilla tai mobiilivarmenteella.</div>
          </div>
        </div>

        <div style="background:#FFF5EE;border:1px solid #F9E4D0;border-radius:20px;padding:18px;display:flex;gap:16px;align-items:flex-start;">
          <div style="width:36px;height:36px;border-radius:50%;background:var(--o);color:#fff;display:grid;place-items:center;font-weight:900;font-size:16px;flex:0 0 auto;">2</div>
          <div>
            <div style="font-size:16px;font-weight:800;color:#15181B;margin-bottom:4px;">Etsi ravintola sovelluksesta</div>
            <div style="font-size:13.5px;color:#4A5058;line-height:1.45;">Hae käyttöpaikka nimellä tai sijainnilla (esim. Nerä).</div>
          </div>
        </div>

        <div style="background:#FFF5EE;border:1px solid #F9E4D0;border-radius:20px;padding:18px;display:flex;gap:16px;align-items:flex-start;">
          <div style="width:36px;height:36px;border-radius:50%;background:var(--o);color:#fff;display:grid;place-items:center;font-weight:900;font-size:16px;flex:0 0 auto;">3</div>
          <div>
            <div style="font-size:16px;font-weight:800;color:#15181B;margin-bottom:4px;">Lisää OmaRahaa</div>
            <div style="font-size:13.5px;color:#4A5058;line-height:1.45;">Jos lounaan hinta ylittää edun, voit lisätä OmaRahaa helposti korttitse.</div>
          </div>
        </div>

        <div style="background:#FFF5EE;border:1px solid #F9E4D0;border-radius:20px;padding:18px;display:flex;gap:16px;align-items:flex-start;">
          <div style="width:36px;height:36px;border-radius:50%;background:var(--o);color:#fff;display:grid;place-items:center;font-weight:900;font-size:16px;flex:0 0 auto;">4</div>
          <div>
            <div style="font-size:16px;font-weight:800;color:#15181B;margin-bottom:4px;">Vahvista maksu liukunäppäimellä</div>
            <div style="font-size:13.5px;color:#4A5058;line-height:1.45;">Syötä summa ja pyyhkäise liukusäädintä oikealle (Vahvista).</div>
          </div>
        </div>
      </div>

      <div style="margin-top:24px;">
        <button class="cta" id="gotIt" style="margin:0;width:100%;border-radius:99px;">Selvä, aloita</button>
      </div>
    </div>
   </div>`;
   document.getElementById('x').onclick=pop;
   document.getElementById('gotIt').onclick=pop;
  }
 });
}

function renderDiscovery(){
 const near=MERCH.slice(0,4);
 app.innerHTML=`
 <div class="topbar" style="padding:10px 18px 4px;">
   <div class="row" style="gap:8px">
     <div class="logo" style="font-size:24px;">epassi<span class="dot"></span></div>
   </div>
   <div class="row" style="gap:10px;">
     <div class="pill" id="topBalPill" style="padding:6px 12px;font-size:12.5px;cursor:pointer;">
       <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 2v7a2 2 0 0 0 4 0V2M8 11v11"/></svg>
       ${fmt(benOf('lunch').b)}
     </div>
   </div>
 </div>

 <div class="top-circles">
   <div class="tcircle tap" id="c1">
     <div class="ring" style="border:2.5px solid var(--o);position:relative;">
       <span style="font-weight:900;font-size:22px;color:var(--o);">6</span>
       <div style="position:absolute;bottom:0;left:0;right:0;background:var(--o);color:#fff;font-size:8.5px;font-weight:800;padding:1px 0;">09:55</div>
     </div>
     <span>Door 6</span>
   </div>
   <div class="tcircle tap" id="c2">
     <div class="ring" style="border:2.5px solid var(--o);">
       <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--o)" stroke-width="2"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M6 6h10M6 10h10"/></svg>
     </div>
     <span>Näin maksat</span>
   </div>
   <div class="tcircle tap" id="c3">
     <div class="ring" style="border:2.5px solid var(--o);">
       <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--o)" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
     </div>
     <span>FAQ & Tuki</span>
   </div>
   <div class="tcircle tap" id="c4">
     <div class="ring" style="border:2.5px solid var(--o);">
       <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--o)" stroke-width="2"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/></svg>
     </div>
     <span>MyMoney</span>
   </div>
 </div>

 <div class="chips" style="padding-top:4px;padding-bottom:10px;">
   ${[['lunch','Lounas','Ψ'],['sport','Liikunta','⚽'],['culture','Kulttuuri','🎭'],['massage','Hieronta','💆']].map(([id,l,ic])=>`<div class="chip ${activeCat===id?'on':''}" data-cat="${id}"><span>${ic}</span>${l}</div>`).join('')}
 </div>

 <div class="search" id="openSearchBox" style="cursor:pointer;margin-top:2px;">
   <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8A9096" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4" stroke-linecap="round"/></svg>
   <span style="color:#8A9096;font-size:14px;font-weight:500;">Etsi ravintolaa, ruokaa tai sijaintia</span>
 </div>

 <div class="sec"><h2>Suosikit</h2></div>
 <div class="pad" style="font-size:12px;color:var(--mut);margin-top:-4px;margin-bottom:10px;">
   Tallenna suosikkeja <span style="color:var(--o);font-weight:700;">klikkaamalla sydäntä</span>.
 </div>

 <div class="sec"><h2>Lähelläni</h2></div>
 <div class="near-subchips">
   <div class="subchip on">Kaikki 40</div>
   <div class="subchip">Buffet 87</div>
   <div class="subchip">Salad 66</div>
   <div class="subchip">Café 47</div>
 </div>

 <div class="merchant-grid">
   ${near.map((m,i)=>`<div class="mcard tap" data-m="${i}">
     <div class="m-img" style="background-image:url(${m.img})"></div>
     <div class="m-info">
       <div class="m-name">${m.n}</div>
       <div class="m-dist">⟶ ${m.dist}</div>
       <div class="m-type">${m.type}</div>
     </div>
   </div>`).join('')}
 </div>

 <div class="loc-bar">
   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--o)" stroke-width="2.5"><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="9"/></svg>
   <span>Turku, 20100 Turku</span>
 </div>
 <div style="height:30px"></div>`;

 document.getElementById('openSearchBox').onclick=()=>openSearchModal();
 document.getElementById('topBalPill').onclick=()=>go('balances');
 document.getElementById('c2').onclick=()=>openHowToPay();
 document.getElementById('c3').onclick=()=>toast('FAQ & Tuki avattu');
 document.getElementById('c4').onclick=()=>openTopup();
 app.querySelectorAll('[data-cat]').forEach(el=>el.onclick=()=>{activeCat=el.dataset.cat;haptic();render();});
 app.querySelectorAll('[data-m]').forEach(el=>el.onclick=()=>openMerchant(parseInt(el.dataset.m)));
}

function openMerchant(mi){
 const m=MERCH[mi];
 push({
  render: function(){
   app.innerHTML=`<div class="sheet" style="background:#F6F7F8">
    <div style="position:relative;height:240px;background-image:url(${m.img});background-size:cover;background-position:center;">
      <div style="position:absolute;top:12px;left:16px;right:16px;display:flex;justify-content:space-between;align-items:center;">
        <button class="xbtn tap" id="back" style="background:rgba(255,255,255,.9);border:0;"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#15181B" stroke-width="2.2"><path d="m15 18-6-6 6-6"/></svg></button>
        <div class="pill" style="background:rgba(255,255,255,.95);color:#15181B;font-weight:800;border:1px solid var(--line);">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2v7a2 2 0 0 0 4 0V2M8 11v11"/></svg>
          ${fmt(benOf(m.c).b)}
        </div>
      </div>
    </div>
    <div style="background:#fff;border-top-left-radius:24px;border-top-right-radius:24px;margin-top:-20px;position:relative;flex:1;display:flex;flex-direction:column;overflow-y:auto;padding-bottom:30px;">
      <div style="display:flex;border-bottom:1px solid var(--line);padding:0 20px;">
        <div style="padding:14px 16px;font-size:14px;font-weight:800;border-bottom:2.5px solid var(--o);color:var(--o)">Maksa</div>
        <div style="padding:14px 16px;font-size:14px;font-weight:700;color:var(--mut);">Ota yhteyttä</div>
        <div style="margin-left:auto;display:flex;align-items:center;gap:14px;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#15181B" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98m-.01-10.98-6.83 3.98"/></svg>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#15181B" stroke-width="2"><path d="M12 20s-7-4.4-7-9.2A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7 2.8C19 15.6 12 20 12 20Z"/></svg>
        </div>
      </div>

      <div style="padding:20px 20px 10px;">
        <div style="font-size:22px;font-weight:900;letter-spacing:-.6px;">${m.n}</div>
        <div style="font-size:12.5px;color:var(--mut);margin-top:4px;font-weight:600;">⟶ ${m.dist}</div>
        <div style="display:flex;gap:6px;margin-top:10px;">
          ${m.type.split(', ').map(t=>`<span style="background:var(--soft);border-radius:99px;padding:5px 12px;font-size:11.5px;font-weight:700;color:#3B4048">${t}</span>`).join('')}
        </div>
      </div>

      <div style="padding:10px 20px;">
        <button class="cta tap" id="btnSyota" style="margin:0;width:100%;border-radius:99px;padding:15px;background:#fff;color:var(--ink);border:1.5px solid var(--ink);box-shadow:none;font-size:14px;letter-spacing:0.5px;">SYÖTÄ SUMMA</button>
      </div>

      <div style="padding:10px 20px 0;">
        ${(m.items||[{n:'Palvelu',price:1400}]).map((it, idx)=>`
          <div class="tap" data-item="${idx}" style="background:var(--soft);border-radius:16px;padding:14px 16px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-size:13.5px;font-weight:800;color:#15181B;">${it.n}</div>
              <div style="font-size:11.5px;color:var(--mut);margin-top:2px;">Epassi maksu</div>
            </div>
            <div style="font-size:15px;font-weight:900;color:var(--o);">${fmt(it.price)}</div>
          </div>
        `).join('')}
      </div>
    </div>
   </div>`;

   document.getElementById('back').onclick=pop;
   document.getElementById('btnSyota').onclick=()=>openPay(mi, 0);
   app.querySelectorAll('[data-item]').forEach(el=>el.onclick=()=>{
    const it=m.items[+el.dataset.item];
    openPay(mi, it.price);
   });
  }
 });
}

function openSearchModal(){
 push({
  render: function(){
   app.innerHTML=`<div class="sheet">
    <div class="sh-top" style="padding:10px 16px;">
      <button class="xbtn" id="x"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#15181B" stroke-width="2.2"><path d="m15 18-6-6 6-6"/></svg></button>
      <div class="search" style="flex:1;margin:0 10px;padding:8px 12px;">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8A9096" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4" stroke-linecap="round"/></svg>
        <input id="qInput" value="${searchQuery}" placeholder="Etsi ravintolaa, ruokaa tai sijaintia" autocomplete="off" style="font-size:13.5px;">
        <svg width="16" height="16" id="clearQ" viewBox="0 0 24 24" fill="none" stroke="#8A9096" stroke-width="2" style="cursor:pointer;"><circle cx="12" cy="12" r="9"/><path d="m15 9-6 6M9 9l6 6"/></svg>
      </div>
    </div>
    <div id="searchResults" style="flex:1;overflow-y:auto;padding:0 18px 20px;"></div>
   </div>`;

   const renderRes=q=>{
    const list=MERCH.filter(m=>!q || (m.n+' '+m.a+' '+m.type).toLowerCase().includes(q.toLowerCase()));
    const box=document.getElementById('searchResults');
    box.innerHTML=`
      <div style="font-size:13px;font-weight:800;color:#15181B;margin:10px 0 12px;">Hakutulokset (${list.length})</div>
      ${list.map((m,i)=>`<div class="mcard tap" data-mi="${MERCH.indexOf(m)}" style="margin-bottom:12px;">
        <div class="m-img" style="background-image:url(${m.img})"></div>
        <div class="m-info">
          <div class="m-name">${m.n}</div>
          <div class="m-dist">⟶ ${m.dist}</div>
          <div class="m-type" style="color:var(--o);font-weight:700;">${m.type}</div>
        </div>
      </div>`).join('')}
    `;
    box.querySelectorAll('[data-mi]').forEach(el=>el.onclick=()=>openMerchant(parseInt(el.dataset.mi)));
   };

   renderRes(searchQuery);
   document.getElementById('x').onclick=pop;
   const qIn=document.getElementById('qInput');
   qIn.oninput=e=>{searchQuery=e.target.value;renderRes(searchQuery);};
   document.getElementById('clearQ').onclick=()=>{searchQuery='';qIn.value='';renderRes('');};
  }
 });
}

function renderPurchases(){
 const sum=S.tx.reduce((s,t)=>s+t.amt,0);
 app.innerHTML=`
 <div class="topbar"><div class="h1" style="font-size:26px;">Ostokset</div>
   <div class="iconbtn tap" id="dl"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#15181B" stroke-width="1.9"><path d="M12 3v12m0 0 4-4m-4 4-4-4M4 19h16" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
 </div>
 <div class="pad" style="padding-bottom:6px;font-size:12px;color:var(--mut)">Yhteensä ${fmt(sum)} · ${S.tx.length} tapahtumaa</div>
 ${S.tx.length?S.tx.map(t=>txRow(t)).join(''):`<div style="text-align:center;padding:60px 30px;color:var(--mut);font-size:13.5px;">Ei ostoksia vielä.</div>`}
 <div style="height:20px"></div>`;
 app.querySelectorAll('[data-tx]').forEach(el=>el.onclick=()=>openReceipt(el.dataset.tx));
 document.getElementById('dl').onclick=()=>{exportCsv();toast('Tapahtumat viety (CSV)');};
}

function txRow(t){
 const b=benOf(t.c);
 return `<div class="mrow" data-tx="${t.id}">
  <div class="mico" style="background:${b.bg};color:${b.c}"><svg width="20" height="20" viewBox="0 0 24 24">${ICON[b.ic]}</svg></div>
  <div><div class="nm">${t.m}</div><div class="sub">${ago(t.t)} · ${b.n}</div></div>
  <div class="val" style="color:var(--ink)">−${fmt(t.amt)}</div>
 </div>`;
}

function renderBalances(){
 app.innerHTML=`
 <div class="topbar"><div class="h1" style="font-size:26px;">Saldot & Kortit</div><div class="iconbtn tap" id="info">?</div></div>
 <div class="vcard">
   <svg class="pat" viewBox="0 0 400 220" preserveAspectRatio="none"><g fill="none" stroke="rgba(255,255,255,.3)" stroke-width="1.2"><circle cx="360" cy="210" r="70"/><circle cx="360" cy="210" r="110"/></g></svg>
   <div class="logo" style="color:#fff;font-size:21px;position:relative;">epassi<span class="dot" style="background:#fff;margin-bottom:12px"></span></div>
   <div class="nm">${S.user.name}</div>
   <div class="id">${S.user.eid}</div>
   <div class="qrmini" id="qrMini"></div>
 </div>
 <div class="pad" style="margin-top:16px;display:flex;gap:10px;">
   <button class="cta tap" id="showQR" style="margin:0;flex:1;padding:15px;font-size:14.5px;">Näytä koodi</button>
   <button class="cta ghost tap" id="copyCard" style="margin:0;width:auto;padding:15px 18px;font-size:14.5px;">Kopioi</button>
 </div>
 <div class="sec"><h2>Omat edut</h2></div>
 <div class="blist">
  ${S.ben.map(b=>`<div class="brow">
    <div class="bico" style="background:${b.bg};color:${b.c}"><svg width="20" height="20" viewBox="0 0 24 24">${ICON[b.ic]}</svg></div>
    <div><div class="nm">${b.n}</div><div class="sub">${b.lim?Math.round(b.used/100)+' € / '+Math.round(b.lim/100)+' € käytetty':'Henkilökohtainen saldo'}</div></div>
    <div class="val">${fmt(b.b)}</div>
  </div>`).join('')}
 </div>
 <div class="demo-note">Kortti on henkilökohtainen. Näytä koodi kassalla.</div>`;
 document.getElementById('qrMini').appendChild(makeQR(64,'epassi-card'));
 document.getElementById('showQR').onclick=()=>{haptic();openQR();};
 document.getElementById('copyCard',).onclick=()=>toast('Korttinumero kopioitu');
 document.getElementById('info').onclick=()=>toast('Etuja voi käyttää hyväksytyissä kohteissa');
}

function makeQR(size,seedStr){
 const c=document.createElement('canvas'); c.width=c.height=size; c.style.width=size+'px'; c.style.height=size+'px';
 const g=c.getContext('2d'), n=25, u=size/n;
 g.fillStyle='#fff'; g.fillRect(0,0,size,size); g.fillStyle='#15181B';
 let h=0; for(let i=0;i<seedStr.length;i++)h=(h*31+seedStr.charCodeAt(i))%9973;
 const rnd=()=>{h=(h*1103515245+12345)%2147483648; return h/2147483648;};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  if((x<7&&y<7)||(x>n-8&&y<7)||(x<7&&y>n-8))continue;
  if(rnd()>.52) g.fillRect(x*u,y*u,u,u);
 }
 const finder=(x,y)=>{g.fillStyle='#15181B';g.fillRect(x*u,y*u,7*u,7*u);g.fillStyle='#fff';g.fillRect((x+1)*u,(y+1)*u,5*u,5*u);g.fillStyle='#15181B';g.fillRect((x+2)*u,(y+2)*u,3*u,3*u);};
 finder(0,0);finder(n-7,0);finder(0,n-7);
 return c;
}

function openQR(){
 push({
  render: function(){
   app.innerHTML=`<div class="sheet">
    <div class="sh-top"><button class="xbtn" id="x">${xIcon()}</button><div class="sh-title">Maksukoodi</div><div class="pill">${fmt(total())}</div></div>
    <div class="qrbig" id="qrbox"></div>
    <div style="text-align:center;font-size:13px;color:var(--mut);padding:0 30px;line-height:1.5;">Näytä koodi kassalla.<br>Voimassa 15 minuuttia.</div>
    <div style="margin-top:auto;padding:0 18px 26px;"><button class="cta" id="done" style="margin:0;width:100%">Valmis</button></div>
   </div>`;
   document.getElementById('qrbox').appendChild(makeQR(220,'epassi-'+Date.now()));
   document.getElementById('x').onclick=pop;
   document.getElementById('done').onclick=pop;
  }
 });
}

function renderUser(){
 app.innerHTML=`
 <div class="topbar"><div class="h1" style="font-size:26px;">Käyttäjä</div></div>
 <div class="phead"><div class="pava">AM</div>
   <div><div style="font-size:17px;font-weight:800;letter-spacing:-.4px;">${S.user.name}</div>
   <div style="font-size:12.5px;color:var(--mut);margin-top:2px;">${S.user.emp} · ${S.user.eid}</div></div>
 </div>
 <div class="sec"><h2>Etujen käyttö</h2><span style="font-size:11.5px;color:var(--mut)">Kausi 1.1.–31.12.2026</span></div>
 <div class="pad">
  ${S.ben.filter(b=>b.lim).map(b=>`<div style="margin-bottom:14px">
    <div style="display:flex;justify-content:space-between;font-size:12.5px;"><span style="font-weight:700">${b.n}</span><span class="muted">${Math.round(b.used/100)} / ${Math.round(b.lim/100)} €</span></div>
    <div class="bar"><i style="width:${Math.min(100,b.used/b.lim*100)}%;background:${b.c}"></i></div>
  </div>`).join('')}
 </div>
 <div class="sec"><h2>Asetukset</h2></div>
 <div class="srow"><span>Ilmoitukset</span><div class="sw ${S.settings.push?'on':''}" data-s="push"><i></i></div></div>
 <div class="srow"><span>Biometrinen kirjautuminen</span><div class="sw ${S.settings.bio?'on':''}" data-s="bio"><i></i></div></div>
 <div class="srow"><span>Sähköpostikuitit</span><div class="sw ${S.settings.mail?'on':''}" data-s="mail"><i></i></div></div>
 <div class="srow" id="pinRow"><span>Vaihda PIN-koodi</span><span class="muted">›</span></div>
 <div class="srow" id="topupRow"><span>Lataa MyMoney-saldoa</span><span class="muted">›</span></div>
 <div class="srow" id="about"><span>Tietoja Epassista</span><span class="muted">v4.2.1</span></div>
 <div class="srow" id="reset"><span style="color:#D93A00">Nollaa demotiedot</span><span class="muted">↺</span></div>
 <div style="padding:18px"><button class="cta ghost" id="logout" style="margin:0;width:100%">Kirjaudu ulos</button></div>
 <div class="demo-note">Demoversio · ei oikeita veloituksia</div>`;
 app.querySelectorAll('[data-s]').forEach(el=>el.onclick=e=>{e.stopPropagation();S.settings[el.dataset.s]=!S.settings[el.dataset.s];save();render();});
 document.getElementById('reset').onclick=()=>{localStorage.removeItem(LS);S=seed();save();toast('Demotiedot nollattu');render();};
 document.getElementById('logout').onclick=()=>openLogin();
 document.getElementById('topupRow').onclick=openTopup;
 document.getElementById('about').onclick=()=>toast('Epassi 1:1 replika');
 document.getElementById('pinRow').onclick=()=>toast('PIN vaihdettu: 2580');
}

function exportCsv(){
 const rows=[['Pvm','Paikka','Kategoria','Summa']].concat(S.tx.map(t=>[timeStr(t.t),t.m,t.c,(t.amt/100).toFixed(2)]));
 dl('epassi-tapahtumat.csv','text/csv;charset=utf-8',rows.map(r=>r.join(';')).join('\n'));
}

function push(v){stack.push(v);render();}
function pop(){stack.pop();render();}
const xIcon=()=>`<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#15181B" stroke-width="2.2"><path d="M6 6l12 12M18 6 6 18" stroke-linecap="round"/></svg>`;

function openTopup(){
 push({
  render: function(){
   app.innerHTML=`<div class="sheet">
    <div class="sh-top"><button class="xbtn" id="x">${xIcon()}</button><div class="sh-title">Lataa OmaRahaa</div><div class="pill">${fmt(benOf('own').b)}</div></div>
    <div class="pad" style="padding-top:10px;font-size:13px;color:var(--mut);line-height:1.5">Voit käyttää OmaRahaa etusaldosi ylittävien summien maksamiseen.</div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:20px 18px">
      ${[1000,2000,5000].map(v=>`<button class="cta" data-v="${v}" style="margin:0;width:100%;background:#fff;color:var(--ink);border:1px solid var(--line);box-shadow:none;padding:18px 0;font-size:16px">${v/100} €</button>`).join('')}
    </div>
    <div class="sumcard"><div class="sumrow"><span class="k">Maksutapa</span><span class="v">Visa •••• 4921</span></div></div>
   </div>`;
   document.getElementById('x').onclick=pop;
   app.querySelectorAll('[data-v]').forEach(el=>el.onclick=()=>{
    const v=+el.dataset.v; benOf('own').b+=v;
    S.tx.unshift({id:'t'+Date.now(),m:'OmaRaha Lataus',a:'Visa •••• 4921',c:'own',amt:v,t:new Date().toISOString(),code:code(),topup:true});
    save(); haptic(); pop(); toast('Lisätty '+fmt(v));
   });
  }
 });
}

function openPay(mi, initialAmount){
 pay={mi:mi, merch:MERCH[mi], cat:MERCH[mi].c, amount:initialAmount||1400, dec:false, own:false};
 stepAmount();
}

function avail(){ const b=benOf(pay.cat); return pay.cat==='own' ? b.b : b.b + benOf('own').b; }

function stepAmount(){
 push({
  render: function(){
   const b=benOf(pay.cat), over=pay.amount>avail(), valid=pay.amount>0&&!over;

   app.innerHTML=`<div class="sheet">
    <div class="sh-top">
      <button class="xbtn" id="x"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#15181B" stroke-width="2.2"><path d="m15 18-6-6 6-6"/></svg></button>
      <div style="display:flex;align-items:center;gap:6px;margin-left:auto;">
        <div class="pill">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2v7a2 2 0 0 0 4 0V2M8 11v11"/></svg>
          ${fmt(15000)}
        </div>
      </div>
    </div>

    <div style="display:flex;flex-direction:column;align-items:center;padding:2px 0 0;">
      <div style="background:var(--soft);border-radius:14px;padding:6px 16px;font-size:14px;font-weight:800;color:#15181B;margin-bottom:4px;">${pay.merch.n}</div>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8A9096" stroke-width="2"><path d="M12 5v14M5 12l7 7 7-7"/></svg>
    </div>

    <div class="amount-box" style="margin-top:2px;">
      <div class="amount">${pay.amount?fmt(pay.amount).replace(' €',''):'0'}<span class="cur"> €</span></div>
      ${pay.cat==='lunch' ? `
        <div style="font-size:12px;color:var(--mut);margin-top:6px;line-height:1.4;">
          Työnantaji maksaa <span style="font-weight:700;color:#15181B;">3,50 €</span><br>
          Työntekijän osuus (palkanmaksussa) <span style="font-weight:700;color:#15181B;">${fmt(Math.max(0, pay.amount - 350))}</span>
        </div>
      ` : `<div class="amount-hint">${b.n} · saldo ${fmt(avail())}</div>`}
    </div>

    <div style="text-align:center;font-size:11.5px;color:var(--mut);margin-top:4px;">Teethän maksun vasta paikan päällä ⓘ</div>

    <div class="keypad" style="margin-top:2px;">
      ${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-k="${n}">${n}</button>`).join('')}
      <button data-k=",">,</button><button data-k="0">0</button>
      <button class="bs" data-k="bs"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#15181B" stroke-width="1.9"><path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9L3 12l6-7Z"/><path d="m12 9 5 6m0-6-5 6" stroke-linecap="round"/></svg></button>
    </div>

    <div style="margin-top:auto;padding:10px 18px 20px;">
      <div class="slide" id="slide" style="opacity:${valid?1:0.4};pointer-events:${valid?'auto':'none'}">
        <div class="fill"></div><div class="lbl">VAHVISTA</div>
        <div class="knob"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FF5A00" stroke-width="2.6"><path d="M4 12h16M14 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
      </div>
    </div>
   </div>`;

   const refresh=()=>{
    const b2=benOf(pay.cat), o=pay.amount>avail(), v=pay.amount>0&&!o;
    app.querySelector('.amount').innerHTML=(pay.amount?fmt(pay.amount).replace(' €',''):'0')+'<span class="cur"> €</span>';
    const sl=document.getElementById('slide');
    if(sl){ sl.style.opacity=v?1:0.4; sl.style.pointerEvents=v?'auto':'none'; }
   };

   app.querySelectorAll('[data-k]').forEach(el=>el.onclick=()=>{
    const k=el.dataset.k; haptic();
    if(k==='bs'){ pay.amount=Math.floor(pay.amount/10); if(pay.amount%100===0)pay.dec=false; }
    else if(k===','){ pay.dec=true; }
    else if(pay.dec){ if(pay.amount%100===0)pay.amount+=+k*10; else if(pay.amount%10===0)pay.amount+=+k; }
    else if(pay.amount<100000) pay.amount=pay.amount*10+ +k*100;
    refresh();
   });

   document.getElementById('x').onclick=pop;

   const sl=document.getElementById('slide');
   if(sl){
    const knob=sl.querySelector('.knob'), fill=sl.querySelector('.fill'), lbl=sl.querySelector('.lbl');
    let dragging=false, startX=0, pos=0, w=0, done=false;
    const set=p=>{ pos=Math.max(0,Math.min(w,p)); knob.style.left=(5+pos)+'px'; fill.style.width=(pos+55)+'px'; lbl.style.opacity=String(Math.max(0,1-pos/(w*0.5))); };
    sl.addEventListener('pointerdown',e=>{
     if(done||pay.amount<=0||pay.amount>avail())return; dragging=true; w=sl.clientWidth-60; startX=e.clientX-pos;
     sl.setPointerCapture(e.pointerId); knob.style.transition='none'; fill.style.transition='none';
    });
    sl.addEventListener('pointermove',e=>{ if(!dragging)return; set(e.clientX-startX); });
    const end=()=>{
     if(!dragging||done)return; dragging=false;
     knob.style.transition='left .18s ease'; fill.style.transition='width .18s ease';
     if(pos>w*0.72){ done=true; set(w); sl.classList.add('done'); haptic(); setTimeout(stepProcess,180); }
     else { set(0); lbl.style.opacity='1'; }
    };
    sl.addEventListener('pointerup',end); sl.addEventListener('pointercancel',end);
   }
  }
 });
}

function stepProcess(){
 push({
  render: function(){
   app.innerHTML=`<div class="sheet"><div class="proc">
     <div class="spin"></div>
     <div style="font-size:14px;font-weight:700">Käsitellään maksua…</div>
     <div style="font-size:12px;color:var(--mut)">${pay.merch.n}</div>
   </div></div>`;
   setTimeout(commit,1400);
  }
 });
}

function commit(){
 const b=benOf(pay.cat);
 let rest=pay.amount;
 const fromB=Math.min(b.b,rest); b.b-=fromB; b.used+=fromB; rest-=fromB;
 if(rest>0){ const o=benOf('own'); o.b=Math.max(0,o.b-rest); }
 const t={id:'t'+Date.now(),m:pay.merch.n,a:pay.merch.a,c:pay.cat,amt:pay.amount,t:new Date().toISOString(),code:code(),own:rest>0,bPart:fromB,oPart:rest};
 S.tx.unshift(t); save(); haptic();
 pay.left=897;
 stack=[{render:()=>renderSuccess(t)}]; renderSuccess(t);
}

function renderSuccess(t){
 const b=benOf(t.c);
 tabSlot.innerHTML='';
 app.innerHTML=`<div class="success">
  <div class="suc-top">
    <button class="xbtn" id="x">${xIcon()}</button>
    <div class="pill" style="background:#fff;color:#15181B;border:1px solid var(--line);font-weight:800;gap:6px;">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2v7a2 2 0 0 0 4 0V2M8 11v11"/></svg>${fmt(total())}
    </div>
  </div>
  <div class="suc-logo"><div class="logo" style="font-size:24px;">epassi<span class="dot"></span></div></div>
  <div class="suc-mid">
    <div class="checkline" style="color:#15181B;font-weight:800;letter-spacing:1.1px;font-size:12px;">
      <span style="width:20px;height:20px;border-radius:50%;background:#15181B;color:#fff;display:inline-grid;place-items:center;font-size:11px;margin-right:4px;">✓</span>MAKSU HYVÄKSYTTY
    </div>
    <div class="merchant">${t.m}</div>
    <div class="bigamt">${fmt(t.amt)}</div>
    <div class="kuitlink" id="kuitti">Kuitti <span>›</span></div>
  </div>
  <div class="details">
    <div class="drow"><span class="k">Vahvistuskoodi</span><span class="v" style="font-family:monospace;font-size:13px;">${t.code}</span></div>
    <div class="drow"><span class="k">Henkilö</span><span class="v">${S.user.name.toUpperCase()}</span></div>
    <div class="drow"><span class="k">Aika</span><span class="v">${timeStr(t.t)}</span></div>
    <div class="drow" style="border-bottom:0"><span class="k">Voimassa</span><span class="v grn" id="cd">${Math.floor(pay.left/60)} min ${pay.left%60} s</span></div>
  </div>
  <div class="suc-foot"></div>
  <svg class="sucpat" viewBox="0 0 400 104" preserveAspectRatio="none">
    <path d="M0 104V58c58 0 58-38 116-38s58 38 116 38 58-38 116-38 52 17 52 17v67Z" fill="#FF8A1F" opacity=".55"/>
    <path d="M0 104V80c44 0 66-32 110-32s60 32 104 32 66-32 110-32 56 13 76 21v35Z" fill="#FF5A00"/>
    <path d="M0 104V94c50 0 70-21 112-21s58 21 108 21 62-21 108-21 52 9 72 15v16Z" fill="#F04A00"/>
  </svg>
 </div>`;
 document.getElementById('x').onclick=()=>{clearInterval(cdTimer);go('discovery');toast('Maksu tallennettu');};
 document.getElementById('kuitti').onclick=()=>{clearInterval(cdTimer);openReceipt(t.id);};
 clearInterval(cdTimer);
 cdTimer=setInterval(()=>{
  pay.left--;
  const el=document.getElementById('cd'); if(!el)return clearInterval(cdTimer);
  if(pay.left<=0){el.textContent='Vanhentunut';el.style.color='#D93A00';clearInterval(cdTimer);return;}
  el.textContent=`${Math.floor(pay.left/60)} min ${pay.left%60} s`;
 },1000);
}

function openReceipt(id){
 const t=S.tx.find(x=>x.id===id); if(!t)return;
 const b=benOf(t.c);
 push({
  render: function(){
   const net=Math.round(t.amt/1.14), vat=t.amt-net;
   app.innerHTML=`<div class="sheet">
    <div class="sh-top"><button class="xbtn" id="x">${xIcon()}</button><div class="sh-title">Kuitti</div></div>
    <div class="rcpt">
      <div class="rcpt-h"><div class="logo" style="font-size:19px;margin-bottom:12px">epassi<span class="dot" style="margin-bottom:10px"></span></div>
        <div class="m">${t.m}</div><div class="a">${t.a}</div></div>
      <div class="rcpt-sep"></div>
      <div class="rcpt-line"><span class="k">Pvm</span><span>${timeStr(t.t)}</span></div>
      <div class="rcpt-line"><span class="k">Maksutapa</span><span>Epassi ${b.n}</span></div>
      <div class="rcpt-line"><span class="k">Vahvistuskoodi</span><span style="font-weight:700">${t.code}</span></div>
      <div class="rcpt-line"><span class="k">Henkilö</span><span>${S.user.name}</span></div>
      <div class="rcpt-line"><span class="k">Y-tunnus</span><span>2841623-1</span></div>
      <div class="rcpt-sep"></div>
      <div class="rcpt-line"><span>${b.n}etu</span><span>${fmt(t.amt)}</span></div>
      ${t.own?`<div class="rcpt-line"><span class="k">Sis. MyMoney</span><span class="muted">${fmt(t.amt)}</span></div>`:''}
      <div class="rcpt-line"><span class="k">Sis. ALV 14 %</span><span class="muted">${fmt(vat)}</span></div>
      <div class="rcpt-line"><span class="k">Veroton osuus</span><span class="muted">${fmt(net)}</span></div>
      <div class="rcpt-sep"></div>
      <div class="rcpt-total"><span>Yhteensä</span><span>${fmt(t.amt)}</span></div>
      <div class="rcpt-note">Maksu suoritettu Epassi-edulla. Kuitti toimii tositteena ja on voimassa 15 minuuttia. Saldo maksun jälkeen: ${fmt(b.b)}.</div>
      <div style="padding:18px"><button class="cta ghost" id="dl" style="margin:0;width:100%">Lataa kuitti</button></div>
    </div>
   </div>`;
   document.getElementById('x').onclick=pop;
   document.getElementById('dl').onclick=()=>{
    const txt=`EPASSI KUITTI\n${t.m}\n${t.a}\n\nPvm: ${timeStr(t.t)}\nMaksutapa: Epassi ${b.n}\nKoodi: ${t.code}\nHenkilö: ${S.user.name}\n\nYhteensä: ${fmt(t.amt)}\n`;
    dl('epassi-kuitti-'+t.code+'.txt','text/plain;charset=utf-8',txt); toast('Kuitti ladattu');
   };
  }
 });
}

function dl(name,type,data){
 const blob=new Blob([data],{type}), url=URL.createObjectURL(blob);
 const a=document.createElement('a'); a.href=url; a.download=name; document.body.appendChild(a); a.click(); a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),2000);
}

function openLogin(){
 stack=[]; tabSlot.innerHTML='';
 app.innerHTML=`<div class="login">
   <div class="logo">epassi<span class="dot"></span></div>
   <p>Kirjaudu sisään<br>työsuhde-etuihisi</p>
   <div class="dots" id="dots">${[0,1,2,3].map(()=>'<i></i>').join('')}</div>
   <div class="pinpad" style="margin-top:16px">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-p="${n}">${n}</button>`).join('')}<button class="bs"></button><button data-p="0">0</button><button class="bs" id="pbs"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#15181B" stroke-width="1.9"><path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9L3 12l6-7Z"/><path d="m12 9 5 6m0-6-5 6" stroke-linecap="round"/></svg></button></div>
   <div style="font-size:11px;color:#9AA0A6;margin-top:14px">Demokoodi: 2580</div>
 </div>`;
 let pin='';
 const dots=[...document.querySelectorAll('#dots i')];
 const paint=()=>dots.forEach((d,i)=>d.classList.toggle('f',i<pin.length));
 app.querySelectorAll('[data-p]').forEach(el=>el.onclick=()=>{
  if(pin.length>=4)return; pin+=el.dataset.p; haptic(); paint();
  if(pin.length===4) setTimeout(()=>{tab='discovery';stack=[];render();toast('Tervetuloa takaisin, Aino');},260);
 });
 document.getElementById('pbs').onclick=()=>{pin=pin.slice(0,-1);paint();};
}

function tickClock(){const d=now();const c=document.getElementById('clock');if(c)c.textContent=String(d.getHours()).padStart(2,'0')+'.'+String(d.getMinutes()).padStart(2,'0');}
tickClock(); setInterval(tickClock,20000);
openLogin();
})();
