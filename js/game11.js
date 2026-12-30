/* ===== GAME 11: CAMBIO CRISTALLI 3D (parabrezza e lunotto) =====
   Fasi: valutazione, protezioni, smontaggio accessori, sensori, ago e filo, ventose, raschiatura, pulizia, primer, cordolo, posa, rimontaggio, ADAS, prova e consegna. */
(function(){
  const LAB = window.LAB, G2 = LAB.g2, K = G2.stepKit, esc = K.esc;
  const easy = ()=>!!G2.easy;

  /* ---- passo che si compie seguendo con il dito tutto il bordo del vetro ---- */
  /* bordo vero del vetro: si campiona il pezzo a griglia, si prende la zona connessa al centro (senza pezzetti staccati) e se ne segue il contorno */
  /* bordo del vetro: si campiona solo il pezzo del vetro e se ne prende l'inviluppo (il vetro è convesso: viene pulito e senza punte) */
  const glassOutline = w=>{
    const ext = w.frame.ext, c = w.frame.center, U = w.frame.u, V = w.frame.v, G = 72, hits = [];
    for(let i=0;i<=G;i++) for(let j=0;j<=G;j++){ const sp = w.surfaceOf((-1.05+2.1*i/G)*ext.u, (-1.05+2.1*j/G)*ext.v, w.__part); if(sp){ const d = sp.point.clone().sub(c); hits.push({sp, a:d.dot(U), b:d.dot(V)}); } }
    if(hits.length<3){ w.__inner = []; return (w.__outl = []); }
    hits.sort((p,q)=>p.a-q.a || p.b-q.b);
    const cross = (o,p,q)=>(p.a-o.a)*(q.b-o.b)-(p.b-o.b)*(q.a-o.a);
    const half = L=>{ const h = []; L.forEach(q=>{ while(h.length>1 && cross(h[h.length-2], h[h.length-1], q)<=0) h.pop(); h.push(q); }); h.pop(); return h; };
    const hull = half(hits).concat(half(hits.slice().reverse()));
    const out = [];
    hull.forEach((p,i)=>{ const q = hull[(i+1)%hull.length], n = Math.max(1, Math.round(Math.hypot(q.a-p.a, q.b-p.b)/.05));
      for(let k=0;k<n;k++){ const a = p.a+(q.a-p.a)*k/n, b = p.b+(q.b-p.b)*k/n;
        out.push(w.surfaceOf(a*.985, b*.985, w.__part) || (k<n/2 ? p.sp : q.sp)); } });
    w.__inner = hits.filter((_,i)=>i%5===0).map(h=>h.sp); w.__outl = out; return out;
  };
  G2.glassPick = (w, mode)=>{
    if(!w.__outl) glassOutline(w);
    const c = w.frame.center, V = w.frame.v, vOf = sp=>sp.point.clone().sub(c).dot(V);
    const sample = pid=>{ w.__pp = w.__pp||{}; if(!w.__pp[pid]){ const ext = w.frame.ext, L = []; for(let i=0;i<=28;i++) for(let j=0;j<=20;j++){ const sp = w.surfaceOf && w.surfaceOf((-1.1+2.2*i/28)*ext.u, (-1.1+2.2*j/20)*ext.v, pid); if(sp) L.push(sp); } w.__pp[pid] = L; } return w.__pp[pid]; };
    if(mode==='cover'){ w.__cv = w.__cv||0; const D = sample('int_dash'), Sx = sample('int_seats'); const useSeat = (w.__cv++ % 2) === 1 && Sx.length, L = useSeat ? Sx : (D.length ? D : w.__inner); return L && L.length ? L[Math.floor(Math.random()*L.length)] : null; }
    if(mode==='dash'){ if(!w.__dash){ const ext = w.frame.ext, L = []; for(let i=0;i<=24;i++) for(let j=0;j<=16;j++){ const sp = w.surfaceOf && w.surfaceOf((-1+2*i/24)*ext.u, (-1+2*j/16)*ext.v, 'int_dash'); if(sp) L.push(sp); } w.__dash = L; }
      const L = w.__dash.length ? w.__dash : w.__inner; return L && L.length ? L[Math.floor(Math.random()*L.length)] : null; }
    let L = mode==='inner' ? w.__inner : w.__outl;
    if(L && L.length && (mode==='top' || mode==='bottom')){ const vs = L.map(vOf), mid = (Math.max(...vs)+Math.min(...vs))/2, f = L.filter((_,i)=>mode==='top' ? vs[i]>mid : vs[i]<mid); if(f.length) L = f; }
    return L && L.length ? L[Math.floor(Math.random()*L.length)] : null; };

  /* ---------- disegno sopra il 3D: pezzi veri che seguono il vetro anche quando lo si gira ---------- */
  const shuffle = K.shuffle;
  const NS = 'http://www.w3.org/2000/svg';
  const sv = (tag, at, par)=>{ const e = document.createElementNS(NS, tag); for(const k in at) e.setAttribute(k, at[k]); if(par) par.appendChild(e); return e; };

  /* bordo liscio e chiuso, a passo costante */
  const smoothLoop = P=>{
    const n = P.length, A = P;
    const len = [0]; for(let i=1;i<=n;i++) len.push(len[i-1]+A[i%n].point.distanceTo(A[i-1].point));
    const N = 160, out = []; let k = 0;
    for(let i=0;i<N;i++){ const d = len[n]*i/N; while(len[k+1]<d) k++; const f = (d-len[k])/((len[k+1]-len[k])||1);
      out.push({point:A[k].point.clone().lerp(A[(k+1)%n].point, f), normal:A[k].normal}); }
    return out;
  };

  const makeScene = (S, rear)=>{
    const w = S.w; if(w.__sc) return w.__sc;
    glassOutline(w);
    const loop = smoothLoop(w.__outl), inner = w.__inner;
    const xs = loop.map(p=>p.point.x), ys = loop.map(p=>p.point.y);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    /* punto del vetro: x da -1 (un lato) a 1 (altro lato), h da 0 (in basso) a 1 (in alto) */
    const at = (x, h)=>{ const tx = (x0+x1)/2 + x*(x1-x0)/2, ty = y0 + h*(y1-y0); let best = null, bd = 1e9;
      inner.concat(loop).forEach(p=>{ const d = Math.hypot((p.point.x-tx)/(x1-x0), (p.point.y-ty)/(y1-y0)); if(d<bd){ bd = d; best = p; } }); return best.point; };
    const host = w.canvas.parentNode, root = w.canvas.closest('.gm-root') || document.body;
    const svg = sv('svg', {class:'gm-glass'}); svg.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:visible;z-index:3';
    host.appendChild(svg);
    const layers = [];
    const sc = {w, loop, at, svg, rear,
      pr(p){ const q = w.project(p), r = svg.getBoundingClientRect(); return [q.x-r.left, q.y-r.top]; },
      center(){ const P = loop.map(p=>sc.pr(p.point)); return [P.reduce((s,p)=>s+p[0],0)/P.length, P.reduce((s,p)=>s+p[1],0)/P.length]; },
      /* ogni livello è un gruppo ridisegnato a ogni fotogramma */
      add(draw){ const g = sv('g', {}, svg), L = {g, draw, remove(){ const i = layers.indexOf(L); if(i>=0) layers.splice(i,1); g.remove(); }}; layers.push(L); return L; },
      path(ix, closed){ return ix.map((i,k)=>{ const p = sc.pr(loop[i%loop.length].point); return (k?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1); }).join('')+(closed?'Z':''); },
      kill(){ alive = false; svg.remove(); }};
    let alive = true;
    const tick = ()=>{ if(!alive) return; if(!svg.isConnected || !w.canvas.isConnected || (root!==document.body && !root.querySelector('.gm-hud'))){ sc.kill(); return; }
      layers.forEach(L=>{ L.g.textContent = ''; L.draw(L.g); }); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    w.__sc = sc; return sc;
  };

  const line = (g, d, color, width, extra)=>sv('path', Object.assign({d, fill:'none', stroke:color, 'stroke-width':width, 'stroke-linecap':'round', 'stroke-linejoin':'round'}, extra||{}), g);
  const seg = (g, a, b, color, width)=>line(g, 'M'+a[0]+' '+a[1]+'L'+b[0]+' '+b[1], color, width);
  const dot = (g, p, r, fill, extra)=>sv('circle', Object.assign({cx:p[0], cy:p[1], r, fill}, extra||{}), g);
  const label = (g, p, t)=>{ const e = sv('text', {x:p[0], y:p[1], 'text-anchor':'middle', 'font-size':13, 'font-weight':700, fill:'#fff', stroke:'#111', 'stroke-width':3, 'paint-order':'stroke'}, g); e.textContent = t; };
  const range = (a, b)=>Array.from({length:b-a+1}, (_,i)=>a+i);

  /* ---------- accessori del vetro, visibili sul pezzo ---------- */
  const makeParts = sc=>{
    if(sc.parts) return sc.parts;
    const {at, pr, rear, loop} = sc, P = {};
    const item = (id, name, anchor, draw)=>{ const it = {id, name, anchor, off:false};
      it.layer = sc.add(g=>{ if(it.off) return; draw(g, pr); }); P[id] = it; return it; };
    /* guarnizione e modanature: tratti del bordo */
    const ys = loop.map(p=>p.point.y), top = ys.indexOf(Math.max(...ys)), n = loop.length, q = Math.round(n/4);
    ['Guarnizione superiore','Modanatura laterale','Guarnizione inferiore','Modanatura laterale'].forEach((name,k)=>{
      const ix = range(top+k*q-Math.floor(q/2)+n+1, top+k*q+Math.floor(q/2)+n-1);
      item('g'+k, name, loop[(top+k*q)%n].point, g=>{ line(g, sc.path(ix), '#0b0b0c', 11); line(g, sc.path(ix), k%2 ? '#aeb4bd' : '#3a3d42', 4); });
    });
    const wiper = (id, name, base, mid, a, b)=>item(id, name, at(mid[0],mid[1]), g=>{
      const B = pr(at(base[0],base[1])), M = pr(at(mid[0],mid[1])), A = pr(at(a[0],a[1])), C = pr(at(b[0],b[1]));
      seg(g, B, M, '#111316', 7); seg(g, B, M, '#4a4f57', 2); seg(g, A, C, '#08090a', 9); seg(g, A, C, '#8b9199', 2); dot(g, B, 8, '#23272e', {stroke:'#cfd4da','stroke-width':2}); });
    if(rear) wiper('w1', 'Tergilunotto', [0,.04], [.2,.22], [-.15,.2], [.62,.26]);
    else { wiper('w1', 'Tergicristallo lato guida', [-.62,.02], [-.34,.2], [-.72,.13], [-.02,.27]);
           wiper('w2', 'Tergicristallo lato passeggero', [.14,.02], [.42,.2], [.04,.13], [.74,.27]); }
    if(!rear) item('mirror', 'Specchietto retrovisore', at(0,.78), g=>{ const p = pr(at(0,.78)), t = pr(at(0,.93));
      seg(g, t, p, '#16181c', 6); sv('rect', {x:p[0]-27, y:p[1]-9, width:54, height:20, rx:9, fill:'#1d2025', stroke:'#d9dde2', 'stroke-width':2}, g);
      sv('rect', {x:p[0]-20, y:p[1]-5, width:40, height:11, rx:5, fill:'#8fc7ea'}, g); });
    sc.parts = P; return P;
  };
  const makeSensors = sc=>{
    if(sc.sensors) return sc.sensors;
    const {at, pr, rear} = sc;
    const list = rear ? [['def1','Connettore sbrinatore sinistro',-.8,.5,'⚡','#ff8a1a'],['def2','Connettore sbrinatore destro',.8,.5,'⚡','#ff8a1a'],['ant','Antenna nel lunotto',.35,.86,'📡','#2f6fd6']]
      : [['rain','Sensore pioggia',-.3,.86,'🌧️','#2f6fd6'],['lux','Sensore luce',.3,.86,'💡','#e0a100'],['cam','Telecamera ADAS',0,.93,'📷','#d23b3b']];
    if(rear) sc.add(g=>{ if(sc.noGlass) return; for(let k=0;k<5;k++){ const h = .26+k*.12; line(g, 'M'+[-.72,-.36,0,.36,.72].map(x=>pr(at(x,h)).join(' ')).join('L'), '#ff8a1a', 1.6, {opacity:.75}); } });
    sc.sensors = list.map(([id,name,x,h,ic,col])=>{ const s = {id, name, anchor:at(x,h), off:false};
      s.layer = sc.add(g=>{ if(s.off) return; const p = pr(s.anchor); dot(g, p, 13, col, {stroke:'#fff','stroke-width':2}); const t = sv('text', {x:p[0], y:p[1]+5, 'text-anchor':'middle', 'font-size':13}, g); t.textContent = ic; }); return s; });
    return sc.sensors;
  };

  const toolsHtml = tools=>'<div class="det-tools">'+tools.map(([id,em,nm,ds])=>'<button type="button" data-id="'+id+'" aria-pressed="false"><b>'+em+'</b><span>'+esc(nm)+'<small>'+esc(ds)+'</small></span></button>').join('')+'</div>';
  const panel = (S, tools, note)=>{ S.html((tools ? '<h3>Cosa usi?</h3>'+toolsHtml(shuffle(tools)) : '')+'<p class="gm-note">'+note+'</p><p class="gm-count"></p><p class="gm-fb"></p>');
    return {count:S.panel.querySelector('.gm-count'), fb:S.panel.querySelector('.gm-fb'), note:S.panel.querySelector('.gm-note')}; };
  /* scelta dell'attrezzo: il primo dell'elenco è quello giusto */
  const chooser = (S, tools, why, ui, onOk)=>{ const good = tools[0][0]; let cur = null;
    S.panel.querySelectorAll('.det-tools button').forEach(b=>b.onclick = ()=>{ cur = b.dataset.id; S.panel.querySelectorAll('.det-tools button').forEach(x=>x.setAttribute('aria-pressed', String(x===b)));
      if(cur===good){ ui.fb.className = 'gm-fb ok'; ui.fb.textContent = 'Attrezzo giusto.'; onOk && onOk(); }
      else { const m = why[cur]; S.mistake(m); ui.fb.className = 'gm-fb bad'; ui.fb.textContent = m; } });
    return ()=>{ if(cur===good) return true; LAB.errFlash(cur ? why[cur] : 'Scegli prima l\'attrezzo nel pannello (🧰 Pannello).'); return false; }; };
  const done = (S, ui, text, clean)=>{ S.setMove(null); S.progress(1); ui.fb.className = 'gm-fb ok'; ui.fb.textContent = text; S.panelOpen(); setTimeout(()=>{ clean && clean(); S.next(); }, 1300); };

  /* bersaglio da toccare (o tenere premuto) disegnato sopra il vetro */
  const hot = (g, p, fn, o)=>{ o = o||{}; dot(g, p, o.r||17, 'rgba(255,214,10,.28)', {stroke:'#ffd60a','stroke-width':3});
    const c = dot(g, p, (o.r||17)+9, 'transparent'); c.style.pointerEvents = 'auto'; c.style.cursor = 'pointer'; c.style.touchAction = 'none';
    c.addEventListener('pointerdown', e=>{ e.preventDefault(); e.stopPropagation(); fn(e); }); };
  /* i livelli sono ridisegnati a ogni fotogramma: il bersaglio deve restare lo stesso elemento per ricevere il tocco */
  const hotLayer = (sc, list, fn)=>{ const g = sv('g', {}, sc.svg), els = list.map(it=>{ const h = sv('g', {}, g); hot(h, [0,0], ()=>fn(it)); return h; }); let alive = true;
    const tick = ()=>{ if(!alive || !g.isConnected) return; list.forEach((it,i)=>{ if(it.hidden()) els[i].style.display = 'none'; else { els[i].style.display = ''; const p = sc.pr(it.anchor), o = it.shift ? it.shift() : [0,0]; els[i].setAttribute('transform', 'translate('+(p[0]+o[0])+' '+(p[1]+o[1])+')'); } }); requestAnimationFrame(tick); };
    tick(); return ()=>{ alive = false; g.remove(); }; };

  /* ---- 1. valutazione del danno con la moneta da 2 euro ---- */
  const damageStep = rear=>({name:'Valutazione del danno', tip:'Se la crepa è <b>più grande di una moneta da 2 euro</b> o è davanti agli occhi di chi guida, il vetro <b>si cambia</b>.', layout:'full', enter(S){
    const sc = makeScene(S, rear); makeParts(sc); makeSensors(sc);
    const ui = panel(S, null, '<b>Trascina la moneta da 2 €</b> sopra la crepa per misurarla.');
    const c = sc.at(-.25,.55); let coin = null, ok = false, drag = false;
    sc.crack = sc.add(g=>{ const p = sc.pr(c); [[52,-18],[38,30],[-47,22],[-35,-33],[8,-46],[-6,44]].forEach(([dx,dy])=>line(g, 'M'+p[0]+' '+p[1]+'L'+(p[0]+dx*.5+5)+' '+(p[1]+dy*.5-4)+'L'+(p[0]+dx)+' '+(p[1]+dy), '#fff', 2.2)); dot(g, p, 5, '#fff'); });
    const cg = sv('g', {}, sc.svg); cg.style.pointerEvents = 'auto'; cg.style.cursor = 'grab'; cg.style.touchAction = 'none';
    dot(cg, [0,0], 28, '#d9b44a', {stroke:'#c9ccd1','stroke-width':8}); label(cg, [0,5], '2 €');
    const place = ()=>{ const r = sc.svg.getBoundingClientRect(); if(!coin) coin = [44, r.height-60]; cg.setAttribute('transform','translate('+coin[0]+' '+coin[1]+')'); };
    setTimeout(place, 200);
    cg.addEventListener('pointerdown', e=>{ e.preventDefault(); drag = true; cg.setPointerCapture(e.pointerId); });
    cg.addEventListener('pointermove', e=>{ if(!drag) return; const r = sc.svg.getBoundingClientRect(); coin = [e.clientX-r.left, e.clientY-r.top]; place(); });
    cg.addEventListener('pointerup', ()=>{ drag = false; if(ok) return; const p = sc.pr(c); if(Math.hypot(coin[0]-p[0], coin[1]-p[1])<40){ ok = true; done(S, ui, 'La crepa è più grande della moneta: il vetro si sostituisce.', ()=>cg.remove()); } });
  }});

  /* ---- 3. tergicristalli, guarnizioni, modanature, specchietto ---- */
  const removeStep = (o)=>({name:o.name, tip:o.tip, layout:'full', enter(S){
    const sc = makeScene(S, o.rear), P = makeParts(sc), ids = o.ids.filter(id=>P[id]), ui = panel(S, o.tools, o.note), check = chooser(S, o.tools, o.why, ui);
    let n = 0; const upd = ()=>{ ui.count.textContent = (o.back?'Rimontati':'Tolti')+': '+n+' / '+ids.length; S.progress(n/ids.length); }; upd();
    const got = new Set();
    const stop = hotLayer(sc, ids.map(id=>({id, anchor:P[id].anchor, hidden:()=>got.has(id)})), it=>{ if(!check() || got.has(it.id)) return; got.add(it.id); P[it.id].off = !o.back; n++; upd(); ui.fb.className = 'gm-fb ok'; ui.fb.textContent = P[it.id].name+(o.back?' rimontato.':' tolto.');
      if(n===ids.length) done(S, ui, o.after, stop); });
  }});

  /* ---- 4. sensori e ADAS: si tiene premuto il pulsante ---- */
  const holdStep = o=>({name:o.name, tip:o.tip, layout:'wide', enter(S){
    const sc = makeScene(S, o.rear); makeParts(sc); const list = o.list(sc, makeSensors(sc));
    S.html('<p class="gm-note">'+o.note+'</p><button type="button" class="gm-go gm-hold" style="touch-action:none;user-select:none;-webkit-user-select:none;position:relative;overflow:hidden"></button><p class="gm-count"></p><p class="gm-fb"></p>');
    const b = S.panel.querySelector('.gm-hold'), count = S.panel.querySelector('.gm-count'), fb = S.panel.querySelector('.gm-fb'), MS = easy() ? 250 : (o.ms||1600);
    let i = 0, t0 = 0, iv = 0;
    const show = p=>{ const it = list[i]; if(!it) return; b.textContent = 'TIENI PREMUTO · '+o.verb+' '+it.name+(p ? ' '+Math.round(p*100)+'%' : ''); b.style.backgroundImage = 'linear-gradient(90deg,#1f9d55 '+(p*100)+'%, transparent '+(p*100)+'%)'; count.textContent = i+' / '+list.length; };
    const stop = ()=>{ if(!iv) return; clearInterval(iv); iv = 0; show(0); };
    b.addEventListener('pointerdown', e=>{ e.preventDefault(); if(i>=list.length || iv) return; try{ b.setPointerCapture(e.pointerId); }catch(_){} t0 = performance.now();
      iv = setInterval(()=>{ const p = Math.min(1, (performance.now()-t0)/MS); show(p); S.progress((i+p)/list.length);
        if(p>=1){ clearInterval(iv); iv = 0; const it = list[i]; it.apply(); i++; fb.className = 'gm-fb ok'; fb.textContent = it.after;
          if(i>=list.length){ b.disabled = true; b.textContent = '✔ Fatto'; count.textContent = i+' / '+list.length; setTimeout(()=>S.next(), 1200); } else show(0); } }, 50); });
    ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev, stop));
    b.addEventListener('contextmenu', e=>e.preventDefault());
    show(0);
  }});

  /* ---- 5. si inserisce l'ago e si passa il filo ---- */
  const needleStep = rear=>({name:'Inserisci l\'ago', tip:'Con l\'<b>ago passafilo</b> si buca il sigillante e si porta il filo <b>dall\'esterno dentro l\'abitacolo</b>.', layout:'full', enter(S){
    const sc = makeScene(S, rear);
    const tools = [['ago','🪡','Ago passafilo con filo da taglio','Buca il sigillante e porta il filo dentro'],['cacciavite','🪛','Cacciavite a punta','Può rompere il vetro'],['trapano','🛠️','Trapano','Fora la lamiera']];
    const ui = panel(S, tools, 'Scegli l\'attrezzo, poi <b>tocca il punto giallo</b> sul bordo.'), check = chooser(S, tools, {cacciavite:'Il cacciavite fa leva sul vetro e lo può rompere: serve l\'ago passafilo.', trapano:'Il trapano fora la lamiera: serve l\'ago passafilo.'}, ui);
    const xs = sc.loop.map(p=>p.point.y), low = xs.indexOf(Math.min(...xs)); sc.start = low;
    const pt = sc.loop[low].point; let t = 0, going = false;
    const L = sc.add(g=>{ const p = sc.pr(pt), c = sc.center(), d = [c[0]-p[0], c[1]-p[1]], l = Math.hypot(d[0],d[1])||1, u = [d[0]/l, d[1]/l];
      const at = k=>[p[0]+u[0]*k, p[1]+u[1]*k]; const tipK = -75+115*t;
      seg(g, at(tipK-70), at(tipK), '#dfe5ee', 4); seg(g, at(tipK-92), at(tipK-70), '#d23b3b', 11);
      if(t>0) seg(g, at(-70), at(tipK), '#ffd60a', 2); label(g, at(-112), 'ESTERNO'); if(t>=1) label(g, at(70), 'ABITACOLO'); });
    const stop = hotLayer(sc, [{anchor:pt, hidden:()=>going}], ()=>{ if(going || !check()) return; going = true; const t0 = performance.now();
      const iv = setInterval(()=>{ t = Math.min(1, (performance.now()-t0)/1100); S.progress(t); if(t>=1){ clearInterval(iv); done(S, ui, 'Il filo è passato dall\'esterno all\'abitacolo.', ()=>{ stop(); L.remove(); }); } }, 30); });
  }});

  /* ---- 6. taglio con il filo, avanti e indietro tra abitacolo ed esterno ---- */
  const wireStep = rear=>({name:'Taglia con il filo', tip:'Due persone: una <b>dentro l\'abitacolo</b> e una <b>fuori</b>. Si tira il filo un po\' a sinistra e un po\' a destra, e il filo taglia il sigillante tutto intorno.', layout:'full', enter(S){
    const sc = makeScene(S, rear), n = sc.loop.length, start = sc.start||0;
    const ui = panel(S, null, '<b>Muovi la maniglia a sinistra e a destra</b>, fino in fondo: ogni tirata taglia un pezzo del perimetro.');
    const bar = document.createElement('div');
    bar.style.cssText = 'position:absolute;left:4%;right:4%;bottom:12px;z-index:6;background:rgba(20,23,28,.9);border-radius:16px;padding:8px 12px;color:#fff;font-weight:700;touch-action:none;user-select:none;-webkit-user-select:none';
    bar.innerHTML = '<div style="display:flex;justify-content:space-between;font-size:13px"><span>◀ tira da DENTRO</span><span>tira da FUORI ▶</span></div><div class="tr" style="position:relative;height:36px;margin-top:4px;background:#3a3f48;border-radius:18px;cursor:grab"><i style="position:absolute;top:2px;width:32px;height:32px;margin-left:-16px;border-radius:50%;background:#ffd60a;left:50%"></i></div>';
    sc.w.canvas.parentNode.appendChild(bar); sc.w.pan(0, -.14);
    const tr = bar.querySelector('.tr'), knob = tr.querySelector('i');
    const need = easy() ? 6 : 24; let x = .5, side = 0, strokes = 0, down = false, fin = false;
    const move = e=>{ const r = tr.getBoundingClientRect(); x = Math.max(.06, Math.min(.94, (e.clientX-r.left)/r.width)); knob.style.left = (x*100)+'%';
      const s = x<.22 ? -1 : x>.78 ? 1 : 0; if(!s || s===side || fin) return; if(side) strokes++; side = s;
      ui.count.textContent = 'Perimetro tagliato: '+Math.round(strokes/need*100)+'%'; S.progress(strokes/need);
      if(strokes>=need){ fin = true; done(S, ui, 'Sigillante tagliato tutto intorno: il vetro è libero.', ()=>{ bar.remove(); wire.remove(); cut.remove(); sc.w.pan(0, .14); }); } };
    tr.addEventListener('pointerdown', e=>{ e.preventDefault(); down = true; tr.setPointerCapture(e.pointerId); move(e); });
    tr.addEventListener('pointermove', e=>{ if(down) move(e); });
    ['pointerup','pointercancel'].forEach(ev=>tr.addEventListener(ev, ()=>{ down = false; }));
    const cut = sc.add(g=>{ line(g, sc.path(range(0,n-1), true), '#111', 7); const k = Math.round(strokes/need*n); if(k>0) line(g, sc.path(range(start, start+k)), '#34c759', 5); });
    const wire = sc.add(g=>{ const k = start+Math.round(strokes/need*n), p = sc.pr(sc.loop[k%n].point), c = sc.center(), d = [c[0]-p[0], c[1]-p[1]], l = Math.hypot(d[0],d[1])||1, u = [d[0]/l, d[1]/l], v = [-u[1], u[0]], s = (x-.5)*90;
      const inP = [p[0]+u[0]*(70-s), p[1]+u[1]*(70-s)+v[1]*s*.3], outP = [p[0]-u[0]*(70+s), p[1]-u[1]*(70+s)-v[1]*s*.3];
      line(g, 'M'+inP.join(' ')+'L'+p.join(' ')+'L'+outP.join(' '), '#ffd60a', 3, {'stroke-dasharray':'9 4', 'stroke-dashoffset':s});
      [[inP,'DENTRO','#2f6fd6'],[outP,'FUORI','#d23b3b']].forEach(([q,t,col])=>{ sv('rect', {x:q[0]-11, y:q[1]-11, width:22, height:22, rx:6, fill:col, stroke:'#fff','stroke-width':2}, g); label(g, [q[0], q[1]-17], t); });
      dot(g, p, 6, '#fff'); });
  }});

  /* ---- 7 e 13. ventose e spostamento del vetro ---- */
  const cupsStep = o=>({name:o.name, tip:o.tip, layout:'full', enter(S){
    const sc = makeScene(S, o.rear), tools = [['ventose','🥤','Due ventose, in due persone','Presa sicura, il vetro non si piega'],['mani','🖐️','Mani nude sul bordo','Il vetro taglia e scivola'],['leva','🪛','Leva con cacciavite','Rompe il vetro']];
    const ui = panel(S, tools, 'Scegli la presa, <b>attacca le due ventose</b> e poi <b>trascina il vetro</b>.');
    const why = {mani:'A mani nude il vetro taglia e scivola: servono ventose e guanti.', leva:'Fare leva rompe il vetro e graffia la cornice.'}, check = chooser(S, tools, why, ui);
    const cups = [sc.at(-.45,.5), sc.at(.45,.5)], on = [false,false];
    let off = o.back ? null : [0,0], drag = null, fin = false;
    const home = ()=>[0,0], away = ()=>{ const r = sc.svg.getBoundingClientRect(), c = sc.center(); return [0, Math.min(-90, 20-c[1]+r.height*.16)]; };
    const glassG = sv('g', {}, sc.svg), body = sv('path', {fill:'rgba(127,208,255,.5)', stroke:'#eaf7ff', 'stroke-width':3}, glassG), cupG = sv('g', {}, glassG);
    body.style.touchAction = 'none'; body.style.cursor = 'grab';
    let alive = true;
    const tick = ()=>{ if(!alive || !glassG.isConnected) return; if(!off) off = away(); body.setAttribute('d', sc.path(range(0,sc.loop.length-1), true)); glassG.setAttribute('transform','translate('+off[0]+' '+off[1]+')');
      cupG.textContent = ''; cups.forEach((c,i)=>{ const p = sc.pr(c); if(on[i]){ dot(cupG, p, 24, '#1d2025', {stroke:'#555c66','stroke-width':4}); sv('rect', {x:p[0]-5, y:p[1]-30, width:10, height:34, rx:5, fill:'#e53935'}, cupG); } }); requestAnimationFrame(tick); };
    sc.w.pane(o.back ? 0 : .5); tick();
    const hots = hotLayer(sc, cups.map((c,i)=>({i, anchor:c, shift:()=>off||[0,0], hidden:()=>on[i]})), it=>{ if(!check()) return; on[it.i] = true; S.progress(on.filter(Boolean).length*.25);
      if(on[0] && on[1]){ body.style.pointerEvents = 'auto'; ui.fb.className = 'gm-fb ok'; ui.fb.textContent = o.back ? 'Ventose attaccate: ora porta il vetro nella sua sede.' : 'Ventose attaccate: ora solleva il vetro trascinandolo verso l\'alto.'; } });
    let from = null;
    body.addEventListener('pointerdown', e=>{ if(!on[0] || !on[1] || fin) return; e.preventDefault(); drag = true; body.setPointerCapture(e.pointerId); from = [e.clientX-off[0], e.clientY-off[1]]; });
    body.addEventListener('pointermove', e=>{ if(drag) off = [e.clientX-from[0], e.clientY-from[1]]; });
    body.addEventListener('pointerup', ()=>{ if(!drag || fin) return; drag = false; const d = Math.hypot(off[0], off[1]);
      if(o.back ? d<30 : d>70){ fin = true; if(o.back){ off = home(); sc.w.pane(.5); } hots(); done(S, ui, o.after, ()=>{ alive = false; glassG.remove(); if(o.done) o.done(sc); }); if(!o.back) off = [off[0]*1.6, off[1]*1.6]; }
      else if(o.back){ ui.fb.className = 'gm-fb bad'; ui.fb.textContent = 'Non è ancora allineato: porta il vetro esattamente sulla cornice.'; } });
  }});

  /* ---- passate lungo il bordo col dito: raschiare, pulire, primer, cordolo, prova acqua ---- */
  const edgeStep = o=>({name:o.name, tip:o.tip, layout:'full', enter(S){
    const sc = makeScene(S, o.rear), n = sc.loop.length, ui = panel(S, o.tools, o.note), check = chooser(S, o.tools, o.why, ui);
    const hit = new Array(n).fill(false); let k = 0, fin = false, lastW = 0, pos = null;
    const need = Math.floor(n*(easy() ? .35 : o.need));
    sc.w.pane(o.pane);
    const L = sc.add(g=>{
      if(o.old) hit.forEach((h,i)=>{ if(!h) line(g, sc.path([i,i+1]), o.old, o.oldW||9); });
      if(o.under) line(g, sc.path(range(0,n-1), true), o.under, 6);
      if(!o.old && !o.under) line(g, sc.path(range(0,n-1), true), '#ffd60a', 2, {'stroke-dasharray':'6 6'});
      if(o.paint) hit.forEach((h,i)=>{ if(h) line(g, sc.path([i,i+1]), o.paint, o.paintW||6); });
      if(pos && o.icon){ const t = sv('text', {x:pos[0]+14, y:pos[1]-14, 'font-size':30}, g); t.textContent = o.icon; } });
    const upd = ()=>{ ui.count.textContent = o.label+': '+Math.min(100, Math.round(k/need*100))+'%'; S.progress(Math.min(1, k/need)); }; upd();
    /* fascia invisibile lungo il bordo: il dito si misura sullo schermo, così risponde in ogni punto (fuori dalla fascia si gira il pezzo) */
    const band = sv('path', {fill:'none', stroke:'transparent', 'stroke-width':56, 'stroke-linejoin':'round'}, sc.svg);
    band.style.pointerEvents = 'stroke'; band.style.touchAction = 'none'; band.style.cursor = 'crosshair';
    let alive = true, down = false;
    const follow = ()=>{ if(!alive || !band.isConnected) return; band.setAttribute('d', sc.path(range(0,n-1), true)); requestAnimationFrame(follow); }; follow();
    const touch = e=>{
      if(fin) return; const r = sc.svg.getBoundingClientRect(), x = e.clientX-r.left, y = e.clientY-r.top, now = performance.now();
      const near = []; let best = 1e9; sc.loop.forEach((p,i)=>{ const q = sc.pr(p.point), d = Math.hypot(q[0]-x, q[1]-y); best = Math.min(best,d); if(d<28) near.push(i); });
      if(!near.length){ if(o.strict && best>42 && now-lastW>2000){ lastW = now; S.mistake(o.strict); } return; }
      if(!check()) return; pos = [x,y]; S.closePanel();
      near.forEach(i=>{ if(!hit[i]){ hit[i] = true; k++; } }); upd();
      if(k>=need){ fin = true; alive = false; band.remove(); hit.fill(true); pos = null; done(S, ui, o.after, ()=>{ if(!o.keep) L.remove(); else sc[o.keep] = L; o.done && o.done(sc); }); }
    };
    band.addEventListener('pointerdown', e=>{ e.preventDefault(); down = true; try{ band.setPointerCapture(e.pointerId); }catch(_){} touch(e); });
    band.addEventListener('pointermove', e=>{ if(down) touch(e); });
    ['pointerup','pointercancel'].forEach(ev=>band.addEventListener(ev, ()=>{ down = false; pos = null; }));
  }});

  /* ---- consegna: cosa evitare nelle prime 48 ore ---- */
  const adviceStep = ()=>({name:'Consegna al cliente', tip:'Nelle <b>prime 48 ore</b> il collante sta ancora indurendo: il cliente va avvisato.', layout:'wide', enter(S){
    const items = shuffle([['Lavaggio a rulli o ad alta pressione',1],['Togliere subito i nastri di fissaggio',1],['Parcheggiare con due ruote sul marciapiede',1],['Strade molto dissestate',1],['Guidare piano su strada liscia, dopo il tempo di presa',0],['Accendere le luci',0]]);
    S.html('<h3>Che cosa deve EVITARE il cliente?</h3><p class="gm-note">Tocca tutte le cose da evitare.</p>'+items.map((x,i)=>'<button type="button" class="gm-q" data-i="'+i+'">'+esc(x[0])+'</button>').join('')+'<p class="gm-fb"></p>');
    let left = items.filter(x=>x[1]).length; const fb = S.panel.querySelector('.gm-fb');
    S.panel.querySelectorAll('.gm-q').forEach(b=>b.onclick = ()=>{ b.disabled = true;
      if(items[+b.dataset.i][1]){ b.classList.add('good'); left--; S.progress((4-left)/4); if(!left){ fb.className = 'gm-fb ok'; fb.textContent = 'Cliente avvisato. Auto consegnata.'; setTimeout(()=>S.next(), 1200); } }
      else { b.classList.add('bad'); const m = 'Questo si può fare: cerca ciò che muove o bagna forte il vetro.'; S.mistake(m); fb.className = 'gm-fb bad'; fb.textContent = m; } });
  }});

  G2.playGlass = function(cx, part, lvInfo, hooks){
    const {CLIP} = cx, {shuffle:_s} = K, part0 = part.replace(/_l$/,''), rear = part0==='rearwindow', lvl = (hooks && hooks.lvl) | 0;
    const need = Math.min(.95, .8+lvl*.04), glassName = rear ? 'lunotto' : 'parabrezza';
    /* telo di protezione: si sceglie il telo, lo si stende col dito (pellicola trasparente) su plancia e sedili, poi lo si fissa tenendo premuto 1 secondo sui punti gialli */
    const PRE = {name:'Prepara il lavoro', tip:'Prima del vetro si <b>copre tutto con il telo</b>: <b>plancia</b> e <b>sedili</b>, perché schegge, filo e adesivo li rovinano.', layout:'full', enter(S){
      const w = S.w, TOOLS = [['telo','🧺','Telo trasparente di protezione e nastro di carta','Copre plancia e sedili'],['nulla','🚫','Niente: il vetro non sporca','Schegge e adesivo rovinano la plancia'],['giornale','🗞️','Giornale sparso','Si sposta e lascia inchiostro']],
        WHY = {nulla:'Senza protezioni schegge, filo e adesivo rovinano plancia e vernice.', giornale:'Il giornale si sposta e lascia inchiostro: serve un telo fissato.'};
      S.html('<h3>Cosa usi?</h3><div class="det-tools">'+TOOLS.map(([id,em,nm,ds])=>'<button type="button" data-id="'+id+'" aria-pressed="false"><b>'+em+'</b><span>'+esc(nm)+'<small>'+esc(ds)+'</small></span></button>').join('')+'</div><p class="gm-note">Scegli la protezione.</p><p class="gm-count"></p><p class="gm-fb"></p>');
      const countEl = S.panel.querySelector('.gm-count'), fb = S.panel.querySelector('.gm-fb'), note = S.panel.querySelector('.gm-note');
      const pts = []; ['int_dash','int_seats'].forEach(pid=>{ const ext = w.frame.ext; for(let i=0;i<=28;i++) for(let j=0;j<=20;j++){ const sp = w.surfaceOf && w.surfaceOf((-1.1+2.2*i/28)*ext.u, (-1.1+2.2*j/20)*ext.v, pid); if(sp) pts.push(sp); } });
      for(let k=0; pts.length<80 && k<400; k++){ const sp = G2.glassPick(w, 'cover'); if(sp) pts.push(sp); }
      /* solo i punti che si vedono davvero da questa vista (quelli coperti non si possono toccare col dito) */
      { const seen = pts.filter(sp=>{ const q = w.project(sp.point), r = w.canvas.getBoundingClientRect(); if(q.x<r.left+24 || q.x>r.right-24 || q.y<r.top+56 || q.y>r.bottom-24) return false; const h = w.pick({clientX:q.x, clientY:q.y}); return h && h.point.distanceTo(sp.point)<.08; }); if(seen.length>=20){ pts.length = 0; seen.forEach(q=>pts.push(q)); } }
      const sheet = w.dots(pts.length+20, '#e4f2ff', .15), items = pts.map(sp=>({sp, laid:false, i:sheet.add(sp.point, sp.normal, 0)})).filter(t=>t.i>=0);
      const spread = (n, minD)=>{ const out = []; items.slice().sort(()=>Math.random()-.5).forEach(t=>{ if(out.length<n && out.every(o=>o.sp.point.distanceTo(t.sp.point)>minD)) out.push(t); }); return out; };
      const fixG = w.dots(60, '#ffd60a', .085), fixD = w.dots(60, '#34c759', .09), hold = w.dots(12, '#ff9500', .09);
      let FIX = [];
      const pickFix = ()=>{ const vis = items.filter(t=>t.seen); const sp2 = (n, minD)=>{ const out = []; vis.slice().sort(()=>Math.random()-.5).forEach(t=>{ if(out.length<n && out.every(o=>o.sp.point.distanceTo(t.sp.point)>minD)) out.push(t); }); return out; };
        FIX = sp2(6, .5); if(FIX.length<4) FIX = sp2(5, .3); if(FIX.length<3) FIX = sp2(4, .15); if(!FIX.length) FIX = vis.slice(0,3);
        FIX.forEach(f=>{ f.g = fixG.add(f.sp.point, f.sp.normal, .95); f.d = fixD.add(f.sp.point, f.sp.normal, 0); f.fixed = false; }); if(window.__glS) window.__glS.FIX = FIX; };
      let phase = 0, laid = 0, fixed = 0, fin = false, holding = null, hT = 0, hInt = 0, lastW = 0, hi = -1;
      const HOLD = easy() ? 300 : 1000, R = .2, needLay = Math.max(8, Math.floor(items.length*(easy() ? .3 : .5)));
      const upd = ()=>{ if(phase===1) countEl.textContent = 'Telo steso: '+Math.min(100, Math.round(laid/needLay*100))+'%'; else if(phase===2) countEl.textContent = 'Punti fissati: '+fixed+' / '+FIX.length; S.progress(phase<2 ? .5*Math.min(1, laid/needLay) : .5+.5*fixed/FIX.length); };
      const cancelHold = ()=>{ if(!holding) return; clearInterval(hInt); holding = null; if(hi>=0){ hold.setAlpha(hi, 0); hi = -1; } if(phase===2) countEl.textContent = 'Punti fissati: '+fixed+' / '+FIX.length+' · tieni premuto più a lungo'; };
      window.addEventListener('pointerup', cancelHold, true); window.addEventListener('pointercancel', cancelHold, true);
      const cleanup = ()=>{ window.removeEventListener('pointerup', cancelHold, true); window.removeEventListener('pointercancel', cancelHold, true); clearInterval(hInt); };
      S.panel.querySelectorAll('.det-tools button').forEach(b=>b.onclick = ()=>{ if(phase>0) return; const id = b.dataset.id; S.panel.querySelectorAll('.det-tools button').forEach(x=>x.setAttribute('aria-pressed', String(x===b)));
        if(id==='telo'){ phase = 1; fb.className = 'gm-fb ok'; fb.textContent = 'Telo giusto.'; note.innerHTML = '<b>1 · Stendi il telo:</b> passa il dito su plancia e sedili. Il telo si vede come una <b>pellicola trasparente</b>. Poi <b>tieni premuto 1 secondo</b> sui punti gialli per fissarlo.'; upd(); }
        else { const m = WHY[id]; S.mistake(m); fb.className = 'gm-fb bad'; fb.textContent = m; } });
      S.setMove((h, e)=>{
        if(fin) return; const now = performance.now(), dn = !e || e.type==='pointerdown';
        if(phase===0){ if(dn && now-lastW>1500){ lastW = now; LAB.errFlash('Scegli prima la protezione nel pannello (🧰 Pannello).'); } return; }
        if(phase===1){
          let ch = false; items.forEach(t=>{ const d = t.sp.point.distanceTo(h.point); if(d < .07) t.seen = true; if(!t.laid && d < R){ t.laid = true; laid++; sheet.setAlpha(t.i, .2); ch = true; } });
          if(ch){ upd(); if(laid>=needLay){ phase = 2; items.forEach(t=>{ if(!t.laid){ t.laid = true; sheet.setAlpha(t.i, .2); } }); pickFix(); note.innerHTML = '<b>2 · Fissa il telo:</b> <b>tieni premuto 1 secondo</b> su ogni punto giallo, senza muovere il dito.'; fb.className = 'gm-fb'; fb.textContent = ''; upd(); } }
          return; }
        /* fase 2: pressione prolungata */
        if(dn){ const f = FIX.filter(x=>!x.fixed).sort((p,q)=>p.sp.point.distanceTo(h.point)-q.sp.point.distanceTo(h.point))[0];
          if(!f || f.sp.point.distanceTo(h.point) > .14){ if(now-lastW>1500){ lastW = now; LAB.errFlash('Premi proprio su un punto giallo.'); } return; }
          cancelHold(); holding = f; hT = now; hi = hold.add(f.sp.point, f.sp.normal, .3); countEl.textContent = 'Tieni premuto…';
          hInt = setInterval(()=>{ const p = Math.min(1, (performance.now()-hT)/HOLD); if(hi>=0) hold.setAlpha(hi, .3+.65*p); countEl.textContent = 'Tieni premuto… '+Math.round(p*100)+'%';
            if(p>=1){ const ff = holding; clearInterval(hInt); holding = null; hold.setAlpha(hi, 0); hi = -1; ff.fixed = true; fixed++; fixG.setAlpha(ff.g, 0); fixD.setAlpha(ff.d, .95);
              items.forEach(t=>{ if(t.sp.point.distanceTo(ff.sp.point) < .3) sheet.setAlpha(t.i, .34); }); upd();
              if(fixed>=FIX.length){ fin = true; S.setMove(null); S.progress(1); fb.className = 'gm-fb ok'; fb.textContent = 'Plancia e sedili protetti.'; setTimeout(()=>{ cleanup(); sheet.remove(); fixG.remove(); fixD.remove(); hold.remove(); S.next(); }, 1100); } } }, 60);
          return; }
        if(holding && holding.sp.point.distanceTo(h.point) > .16) cancelHold();
      });
      if(/[?&](facile|wtest)\b/.test(location.search)) window.__glS = {S, FIX, items, st:()=>({phase, laid, fixed, need:needLay, holding:!!holding})};
      upd();
    }};

    const levaT = [['leva','🪝','Leva in plastica e chiave giusta','Sgancia senza graffiare'],['cacciavite','🪛','Cacciavite in metallo','Graffia la vernice e rompe le clip'],['mano','✋','Strappo con la mano','Rompe clip e guarnizioni']];
    const levaW = {cacciavite:'Il cacciavite in metallo graffia la vernice e spezza le clip.', mano:'Strappare a mano rompe clip e guarnizioni.'};
    const WIP = removeStep({rear, name:'Togli i tergicristalli', tip:rear ? 'Si toglie il <b>tergilunotto</b> con dado e braccetto.' : 'Si tolgono i due <b>tergicristalli</b>.', note:'Scegli l\'attrezzo e <b>tocca i cerchi gialli</b>.', ids:['w1','w2'], tools:levaT, why:levaW, after:'Tergicristalli tolti.'});
    const TRIM = removeStep({rear, name:'Guarnizioni'+(rear?' e modanature':', modanature e specchietto'), tip:'Si tolgono <b>guarnizioni</b> e <b>modanature</b>'+(rear?'.':' e lo <b>specchietto retrovisore</b>.'), note:'Scegli l\'attrezzo e <b>tocca ogni pezzo</b> (cerchi gialli).', ids:['g0','g1','g2','g3','mirror'], tools:levaT, why:levaW, after:'Bordo del vetro libero.'});
    const SENS = holdStep({rear, name:rear?'Sbrinatore e antenna':'ADAS e sensori', tip:rear ? 'Si scollegano <b>sbrinatore</b> e <b>antenna</b>.' : 'Si smontano <b>telecamera ADAS</b> e <b>sensori</b>: andranno sul vetro nuovo.', note:'<b>Tieni premuto il pulsante</b> per togliere ogni elemento.', verb:'togli',
      list:(sc, L)=>L.map(s=>({name:s.name, after:s.name+': scollegato e messo da parte.', apply:()=>{ s.off = true; }}))});
    const OUT = cupsStep({rear, name:'Solleva il vetro', tip:'Il vetro tagliato si solleva con le <b>ventose</b>, in due persone.', after:'Vetro vecchio appoggiato sul supporto imbottito.', done:sc=>{ sc.noGlass = true; sc.w.pane(0); if(sc.crack){ sc.crack.remove(); sc.crack = null; } }});
    const SCRAPE = edgeStep({rear, name:'Raschia la guarnizione', tip:'Sulla cornice restano <b>guarnizione e sigillante vecchio</b>: si raschiano con il raschietto, senza arrivare alla lamiera.', note:'Scegli l\'attrezzo e <b>passa il dito su tutto il bordo</b>.', pane:0, need, label:'Raschiato', old:'#141414', oldW:12, under:'#77736c', icon:'🔧', after:'Guarnizione raschiata.',
      tools:[['raschietto','🔧','Raschietto per vetri','Toglie i residui e lascia uno strato sottile'],['carta','📄','Carta vetrata grossa','Graffia la lamiera'],['martello','🔨','Martello e scalpello','Rovina la cornice']], why:{carta:'La carta grossa graffia la lamiera: poi arrugginisce.', martello:'Lo scalpello piega e incide la cornice.'}});
    const CLEAN = edgeStep({rear, name:'Pulisci e togli il silicone', tip:'Si <b>rifila</b> il vecchio sigillante lasciando 1–2 mm e poi si <b>sgrassa</b> la cornice.', note:'Scegli il prodotto e <b>passa su tutto il bordo</b>.', pane:0, need, label:'Pulito', old:'#77736c', oldW:8, under:'#c9ced6', icon:'🧽', after:'Cornice pulita e senza residui.',
      tools:[['detergente','🧽','Rifilatore e panno con detergente specifico','Pulisce senza lasciare unto'],['grasso','🛢️','Grasso','Il nuovo sigillante non attacca'],['solvente','🧴','Solvente forte per vernici','Rovina la vernice']], why:{grasso:'Il grasso impedisce l\'adesione.', solvente:'Il solvente forte rovina la vernice intorno.'}});
    const PRIM = edgeStep({rear, name:'Primer', tip:'Il <b>primer</b> va sulla cornice dell\'auto e sul bordo del vetro nuovo: protegge dalla ruggine e fa aderire.', note:'Scegli il prodotto e <b>passa su tutto il bordo</b>.', pane:0, need, label:'Primer', under:'#c9ced6', paint:'#64b5f6', icon:'🖌️', after:'Primer dato su cornice e bordo del vetro: si lascia asciugare.',
      tools:[['primer','🖌️','Primer per vetri e cornice','Prepara le superfici'],['acqua','💧','Acqua e sapone','Lascia umidità'],['vernice','🎨','Vernice spray','Il sigillante non tiene']], why:{acqua:'Acqua e sapone lasciano umidità: serve il primer.', vernice:'Sopra la vernice spray il sigillante non tiene.'}});
    const BEAD = edgeStep({rear, name:'Sigillante nuovo', tip:'Con la <b>pistola</b> si stende un cordolo <b>continuo e triangolare</b> di sigillante poliuretanico, <b>solo lungo il bordo</b>.', note:'Scegli l\'attrezzo e <b>segui solo il bordo</b> con il dito.', pane:0, need:.95, label:'Cordolo', under:'#64b5f6', paint:'#0b0b0c', paintW:9, icon:'🔫', keep:'bead', strict:'Il sigillante va messo solo lungo il bordo.', after:'Cordolo continuo: ora si posa il vetro.',
      tools:[['pistola','🔫','Pistola con sigillante poliuretanico','Cordolo triangolare continuo'],['bagno','🧴','Silicone da bagno','Non regge il vetro'],['colla','🧷','Colla universale','Non è per vetri']], why:{bagno:'Il silicone da bagno non è strutturale: in un urto il vetro si stacca.', colla:'La colla universale non è fatta per i vetri.'}});
    const IN = cupsStep({rear, back:true, name:'Posa il vetro nuovo', tip:'Il <b>'+glassName+' nuovo</b> si posa con le <b>ventose</b>, in due persone, preciso sulla cornice.', after:'Vetro posato sul cordolo.', done:sc=>{ sc.noGlass = false; sc.w.pane(.5); if(sc.bead){ sc.bead.remove(); sc.bead = null; } }});
    const TAPE = {name:'Nastro di fissaggio', tip:'Il vetro si ferma con il <b>nastro adesivo</b> perché non scivoli mentre il sigillante indurisce.', layout:'full', enter(S){
      const sc = makeScene(S, rear), ui = panel(S, null, '<b>Tocca i cerchi gialli</b> per mettere i nastri.'), n = sc.loop.length;
      const pts = [0,1,2,3].map(k=>({i:Math.round(n*(k+.5)/4)%n, on:false}));
      sc.tape = sc.add(g=>pts.forEach(t=>{ if(!t.on) return; const p = sc.pr(sc.loop[t.i].point), c = sc.center(), d = [c[0]-p[0], c[1]-p[1]], l = Math.hypot(d[0],d[1])||1; seg(g, [p[0]-d[0]/l*22, p[1]-d[1]/l*22], [p[0]+d[0]/l*26, p[1]+d[1]/l*26], '#e9d9a0', 15); }));
      let k = 0; const stop = hotLayer(sc, pts.map(t=>({t, anchor:sc.loop[t.i].point, hidden:()=>t.on})), it=>{ it.t.on = true; k++; S.progress(k/4); if(k===4) done(S, ui, 'Vetro fermo in posizione.', stop); });
    }};
    const BACK = removeStep({rear, back:true, name:'Rimonta i pezzi', tip:'Si rimontano <b>guarnizioni</b>, <b>modanature</b>, <b>tergicristalli</b>'+(rear?'.':' e <b>specchietto</b>.'), note:'Scegli l\'attrezzo e <b>tocca i punti</b> dove rimontare.', ids:['g0','g1','g2','g3','mirror','w1','w2'], after:'Pezzi rimontati.',
      tools:[['mano','🧤','Mani con guanti e clip nuove','Pezzi fermi, senza rumori'],['forza','🔨','A martellate','Rompe clip e vetro'],['colla','🧴','Colla universale','Sporca e non è prevista']], why:{forza:'A martellate si rompono clip e vetro.', colla:'La colla universale non è prevista dal costruttore.'}});
    const SENSB = holdStep({rear, name:rear?'Ricollega sbrinatore e antenna':'Ricollega sensori e telecamera', tip:'Ogni elemento torna al suo posto e si ricollega.', note:'<b>Tieni premuto il pulsante</b> per ricollegare.', verb:'ricollega',
      list:(sc, L)=>L.map(s=>({name:s.name, after:s.name+' ricollegato.', apply:()=>{ s.off = false; }}))});
    const ADAS = holdStep({rear, name:'Ricalibrazione ADAS', tip:'La telecamera dietro il parabrezza va <b>ricalibrata</b> con lo strumento diagnostico.', note:'<b>Tieni premuto</b> finché la calibrazione è completa.', verb:'calibra', ms:3000,
      list:()=>[{name:'telecamera e radar', after:'Calibrazione completata.', apply:()=>{}}]});
    const DRY = holdStep({rear, name:'Asciugatura', tip:'L\'auto resta <b>ferma da 1 a 2 ore</b>, secondo il sigillante.', note:'<b>Tieni premuto</b> per far passare il tempo di presa.', verb:'aspetta', ms:2500,
      list:sc=>[{name:'1–2 ore', after:'Sigillante indurito: si possono togliere i nastri.', apply:()=>{ if(sc.tape){ sc.tape.remove(); sc.tape = null; } }}]});
    const WATER = edgeStep({rear, name:'Prova di tenuta', tip:'Si controlla che <b>non entri acqua o aria</b>: acqua a bassa pressione sul bordo.', note:'Scegli come provi e <b>passa su tutto il bordo</b>.', pane:.5, need, label:'Controllato', paint:'#4fc3f7', paintW:4, icon:'💧', after:'Nessuna infiltrazione.',
      tools:[['acqua','🚿','Acqua a bassa pressione','Mostra le infiltrazioni senza stressare il sigillante'],['idro','💦','Idropulitrice ad alta pressione','Può rovinare il cordolo fresco'],['occhio','👀','Solo un\'occhiata','Non scopre le infiltrazioni']], why:{idro:'L\'alta pressione può aprire il cordolo ancora fresco.', occhio:'A occhio non si scoprono le infiltrazioni.'}});

    const steps = [damageStep(rear), PRE, WIP, TRIM, SENS, needleStep(rear), wireStep(rear), OUT, SCRAPE, CLEAN, PRIM, BEAD, IN, TAPE, BACK, SENSB];
    if(!rear) steps.push(ADAS);
    steps.push(DRY, WATER, adviceStep());
    /* all'inizio di ogni passo: vetro azzurro ben visibile e accessori già disegnati */
    steps.forEach(st=>{ const e0 = st.enter; st.enter = function(S){ if(S.w) S.w.__part = part; try{ if(S.w && S.w.tint && !S.w.__t){ S.w.__t = 1; S.w.tint(0x7fd0ff, .5); } }catch(_){} return e0.apply(this, arguments); }; });
    return G2.shell(cx, {pool:'cristalli', nq:6, title:LAB.viewer3d.heroName(part), sub:'Cambio cristalli · '+(rear ? 'Lunotto' : lvInfo.n), workLabel:'🪟 Lavora', part, view:rear ? 'glass_rear' : 'glass_front', zoom:.92, clip:CLIP[part0]||null, also:['int_dash','int_seats'], steps, paint:{...cx.paint},
      onFinish:(stars)=>{ document.querySelectorAll('svg.gm-glass').forEach(x=>x.remove()); hooks && hooks.save && hooks.save(stars); }, again:()=>hooks && hooks.again && hooks.again()});
  };
})();
