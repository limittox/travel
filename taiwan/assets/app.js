const INK={seal:'#c8302a',blue:'#2d4f9e',green:'#23805b',purple:'#6a3d9a',gold:'#e9b949',ink:'#2a241d'};
let uid=0;

// Build a rubber-stamp SVG. Shapes mimic Taiwan's station commemorative stamps.
function stampSVG({zh,en,sub,date,shape='circle',color='seal'}){
  const c=INK[color]||color, id='sp'+(uid++);
  const zs=zh.length<=2?52:zh.length===3?40:30;
  const mono='font-family="DM Mono,monospace" font-weight="500"';
  const serif='font-family="Noto Serif TC,serif" font-weight="900"';
  const poly=(n,r,rot)=>Array.from({length:n},(_,i)=>{const a=rot+i*2*Math.PI/n;return(100+r*Math.cos(a)).toFixed(1)+','+(100+r*Math.sin(a)).toFixed(1)}).join(' ');
  const enSize=en.length>12?11.5:13.5;
  let vb='0 0 200 200', cx=100, frame='', top='', zy=118, sy=146, dy=166;
  if(shape==='circle'||shape==='burst'){
    frame = shape==='circle'
      ? '<circle cx="100" cy="100" r="93" stroke-width="6"/><circle cx="100" cy="100" r="81" stroke-width="1.8"/>'
      : `<polygon points="${Array.from({length:48},(_,i)=>{const a=i*Math.PI/24,r=i%2?88:97;return(100+r*Math.cos(a)).toFixed(1)+','+(100+r*Math.sin(a)).toFixed(1)}).join(' ')}" stroke-width="4"/><circle cx="100" cy="100" r="76" stroke-width="1.8"/>`;
    const R=shape==='circle'?66:61;
    top=`<path id="${id}" d="M ${100-R},100 A ${R},${R} 0 0 1 ${100+R},100" fill="none" stroke="none"/><text ${mono} font-size="${enSize}" letter-spacing="2.5" fill="${c}" stroke="none"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${en}</textPath></text>`;
  } else if(shape==='oval'){
    vb='0 0 220 170'; cx=110; zy=100; sy=124; dy=142;
    frame='<ellipse cx="110" cy="85" rx="104" ry="79" stroke-width="6"/><ellipse cx="110" cy="85" rx="92" ry="67" stroke-width="1.8"/>';
    top=`<path id="${id}" d="M 32,88 A 78,58 0 0 1 188,88" fill="none" stroke="none"/><text ${mono} font-size="${enSize}" letter-spacing="2.5" fill="${c}" stroke="none"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${en}</textPath></text>`;
  } else {
    const sq=shape==='square';
    frame = sq
      ? '<rect x="7" y="7" width="186" height="186" rx="12" stroke-width="6"/><rect x="19" y="19" width="162" height="162" rx="5" stroke-width="1.8"/>'
      : `<polygon points="${poly(8,94,Math.PI/8)}" stroke-width="6"/><polygon points="${poly(8,81,Math.PI/8)}" stroke-width="1.8"/>`;
    top=`<text x="100" y="${sq?48:52}" text-anchor="middle" ${mono} font-size="${enSize}" letter-spacing="2.5" fill="${c}" stroke="none">${en}</text><line x1="${sq?36:46}" x2="${sq?164:154}" y1="${sq?60:64}" y2="${sq?60:64}" stroke-width="1.6"/>`;
    zy=122; sy=sq?150:146; dy=sq?170:162;
  }
  return `<svg viewBox="${vb}" aria-hidden="true"><g filter="url(#ink)" fill="none" stroke="${c}">${frame}${top}`+
    `<text x="${cx}" y="${zy}" text-anchor="middle" ${serif} font-size="${zs}" fill="${c}" stroke="none">${zh}</text>`+
    `<text x="${cx}" y="${sy}" text-anchor="middle" ${mono} font-size="10.5" letter-spacing="1.8" fill="${c}" stroke="none">${sub||''}</text>`+
    `<text x="${cx}" y="${dy}" text-anchor="middle" ${mono} font-size="12" letter-spacing="1.5" fill="${c}" stroke="none">${date||''}</text></g></svg>`;
}
document.querySelectorAll('.stamp[data-zh]').forEach(el=>{el.innerHTML=stampSVG(el.dataset)});

// Stamps thunk down when they scroll into view; the day card jolts under them.
const so=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting) return;
  const s=e.target; s.classList.remove('wait'); s.classList.add('thunk');
  const day=s.closest('.day'); if(day) setTimeout(()=>day.classList.add('hit'),260);
  so.unobserve(s);
}),{threshold:.6});
document.querySelectorAll('.stamp.wait:not(.hero-stamp)').forEach(s=>so.observe(s));
document.querySelectorAll('.hero-stamp').forEach((s,i)=>setTimeout(()=>{s.classList.remove('wait');s.classList.add('thunk')},700+i*450));

// Tap-to-stamp on the hero.
const fun=[['讚','ZAN!','AWESOME'],['好吃','HAO CHI','DELICIOUS'],['乾杯','GAN BEI','CHEERS'],['衝','CHONG','SEND IT'],['好','HAO','GOOD'],['爽','SHUANG','SO GOOD']];
const shapes=['circle','square','octagon','oval','burst'], cols=['seal','blue','green','purple'];
const pick=a=>a[Math.floor(Math.random()*a.length)];
const hero=document.querySelector('header');
if(hero) hero.addEventListener('click',e=>{
  if(e.target.closest('a')) return;
  const r=hero.getBoundingClientRect(), f=pick(fun);
  const el=document.createElement('span');
  el.className='stamp click-stamp thunk';
  el.style.cssText=`left:${e.clientX-r.left-48}px;top:${e.clientY-r.top-48}px;--r:${Math.round(Math.random()*36-18)}deg`;
  el.innerHTML=stampSVG({zh:f[0],en:f[1],sub:f[2],date:'2026',shape:pick(shapes),color:pick(cols)});
  hero.appendChild(el);
  const all=hero.querySelectorAll('.click-stamp'); if(all.length>14) all[0].remove();
});

const mo=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('go');mo.unobserve(e.target)}}),{threshold:.35});
const mp=document.getElementById('map'); if(mp) mo.observe(mp);

// Receipt barcodes + QR codes (decorative, seeded so they render the same every time).
function rng(seed){return()=>{seed=(seed*16807)%2147483647;return seed/2147483647}}
document.querySelectorAll('.receipt').forEach(rc=>{
  const rand=rng(+rc.dataset.seed||7);
  let x=0; const stops=[];
  while(x<100){const w=.4+rand()*1.6, on=rand()>.45; stops.push(`${on?'#111':'transparent'} ${x.toFixed(2)}% ${(x+w).toFixed(2)}%`); x+=w}
  rc.querySelector('.barcode').style.background=`linear-gradient(90deg,${stops.join(',')})`;
  const qr=()=>{
    let s='';
    const fin=(a,b)=>s+=`<rect x="${a}" y="${b}" width="7" height="7" fill="#111"/><rect x="${a+1}" y="${b+1}" width="5" height="5" fill="#fbfbf6"/><rect x="${a+2}" y="${b+2}" width="3" height="3" fill="#111"/>`;
    for(let i=0;i<21;i++)for(let j=0;j<21;j++){const inF=(i<8&&j<8)||(i>12&&j<8)||(i<8&&j>12); if(!inF&&rand()>.52) s+=`<rect x="${i}" y="${j}" width="1" height="1" fill="#111"/>`}
    fin(0,0);fin(14,0);fin(0,14);
    return `<svg viewBox="0 0 21 21" shape-rendering="crispEdges">${s}</svg>`;
  };
  rc.querySelector('.qrs').innerHTML=qr()+qr();
});

// Day maps (plan page): numbered pins in visiting order, built from data-pts="Name · note|lat|lng;…".
// The numbered list is written first, so the stops still show if Leaflet or the tiles fail to load.
const gmap=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q+' Taiwan');
const dmo=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting) return;
  dmo.unobserve(e.target);
  const pts=e.target.pts, lls=pts.map(p=>p.ll);
  // One-finger drag stays off on phones so the map doesn't trap page scrolling; pinch still moves it.
  const m=L.map(e.target,{scrollWheelZoom:false,dragging:!L.Browser.mobile,zoomSnap:.5});
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(m);
  L.polyline(lls,{color:'#c8302a',weight:2,dashArray:'3 7'}).addTo(m);
  pts.forEach((p,i)=>L.marker(p.ll,{icon:L.divIcon({className:'dm-pin',html:''+(i+1),iconSize:[26,26]}),zIndexOffset:500}).addTo(m)
    .bindPopup(`<b>${i+1}. ${p.name}</b>${p.note?'<br>'+p.note:''}<br><a href="${p.url}" target="_blank" rel="noopener">Google Maps →</a>`));
  const food=e.target.food;
  food.forEach(f=>L.marker(f.ll,{icon:L.divIcon({className:'dm-food',html:'<i></i>',iconSize:[18,18],iconAnchor:[9,22],popupAnchor:[0,-20]}),title:f.name}).addTo(m)
    .bindPopup(`<b>${f.name}</b><br>Food option<br><a href="${f.url}" target="_blank" rel="noopener">Google Maps →</a>`));
  m.fitBounds(lls.concat(food.map(f=>f.ll)),{padding:[28,28],maxZoom:16});
}),{rootMargin:'400px'});
document.querySelectorAll('.daymap').forEach(el=>{
  const pts=el.dataset.pts.split(';').map(s=>{
    const [label,lat,lng]=s.split('|'), [name,note]=label.split(' · ');
    return {name,note,ll:[+lat,+lng],url:gmap(name+' '+(el.dataset.near||''))};
  });
  el.innerHTML=`<h4>${el.dataset.title}</h4><div class="dm-canvas"></div><ol>`+
    pts.map(p=>`<li><a href="${p.url}" target="_blank" rel="noopener">${p.name}</a>${p.note?`<small>${p.note}</small>`:''}</li>`).join('')+'</ol>';
  const c=el.querySelector('.dm-canvas');
  if(!window.L){c.remove();return}
  if(L.Browser.mobile) c.insertAdjacentHTML('afterend','<p class="dm-hint">Pinch with two fingers to move the map · tap a pin for details</p>');
  c.pts=pts; c.food=[]; dmo.observe(c);
});
// Food pins: a food option with data-ll="lat,lng" goes on whichever of its day's maps has the nearest stop.
document.querySelectorAll('.eats li[data-ll]').forEach(li=>{
  const ll=li.dataset.ll.split(',').map(Number), near=c=>Math.min(...c.pts.map(p=>Math.hypot(p.ll[0]-ll[0],p.ll[1]-ll[1])));
  const c=[...li.closest('.day').querySelectorAll('.dm-canvas')].sort((a,b)=>near(a)-near(b))[0];
  if(!c) return;
  if(!c.food.length) c.insertAdjacentHTML('afterend','<p class="dm-hint">Yellow pins are the food options below</p>');
  c.food.push({ll,name:li.querySelector('b').textContent,url:li.querySelector('a').href});
});

// Nav + reveals.
const nav=document.getElementById('nav');
addEventListener('scroll',()=>nav.classList.toggle('scrolled',scrollY>40));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.1});
document.querySelectorAll('.reveal').forEach((el,i)=>{el.style.transitionDelay=(i%3*70)+'ms';io.observe(el)});
