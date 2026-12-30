/* ===== GAME 12: SMONTAGGIO REALE =====
   Il pezzo resta attaccato all'auto (vicini trasparenti per vedere i fissaggi), viti e clip sono oggetti 3D nei punti dove
   stanno davvero, si svitano girando il dito in senso antiorario, finiscono nei sacchetti con il nome e alla fine il pezzo si stacca. */
(function(){
  const LAB = window.LAB, G2 = LAB.g2, K = G2.stepKit, esc = K.esc, shuffle = K.shuffle;
  const easy = ()=>!!G2.easy, ver = ()=>LAB.state && LAB.state.mode==='verifica';
  const CLOCKWISE = false;   // verso richiesto per svitare nel gioco (orario, visto da chi guarda la vite)
  const V = {add:(a,b,k)=>[a[0]+b[0]*(k==null?1:k), a[1]+b[1]*(k==null?1:k), a[2]+b[2]*(k==null?1:k)], len:a=>Math.hypot(a[0],a[1],a[2]),
    norm:a=>{ const l = Math.hypot(a[0],a[1],a[2])||1; return [a[0]/l, a[1]/l, a[2]/l]; }, dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
    cross:(a,b)=>[a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]};

  /* ---- attrezzi ---- */
  const TL = {
    b10:['🔩','Chiave a bussola da 10','Per i bulloni piccoli (M6)'], b13:['🔩','Chiave a bussola da 13','Per i bulloni M8'], b15:['🔩','Chiave a bussola da 15','Per i bulloni M10'], b17:['🔩','Chiave a bussola da 17','Per i bulloni grandi'],
    t20:['✴️','Torx T20','Teste a stella piccole'], t25:['✴️','Torx T25','Teste a stella medie'], ph:['🪛','Cacciavite a croce','Per le viti a croce'],
    flat:['🪛','Cacciavite piatto','Scivola sulla testa'], pinze:['🗜️','Pinza','Spana la testa'], mart:['🔨','Martello','Non serve a svitare'],
    leva:['🪝','Leva in plastica per clip','Sgancia senza graffiare'], metal:['🪛','Cacciavite in metallo','Graffia e rompe la clip'], tenag:['🗜️','Tenaglie','Spezzano la clip'], strappo:['✋','Strappo con la mano','Rompe la clip e il pannello'],
    mano:['🧤','Mano con guanto','Premi la linguetta e sfila'], tira:['🪢','Tirare il cavo','Strappa i fili'], tronch:['✂️','Tronchese','Taglia il cablaggio']};
  const WHY = {flat:'Il cacciavite piatto scivola e rovina la testa della vite: serve l\'attrezzo della forma giusta.', pinze:'La pinza spana la testa e poi la vite non si toglie più.', mart:'Il martello non svita: rovina la vite e il pezzo.',
    metal:'Il cacciavite in metallo graffia la vernice e spezza la clip: serve la leva in plastica.', tenag:'Le tenaglie schiacciano e spezzano la clip.', strappo:'Strappare a mano rompe la clip e il rivestimento.',
    tira:'Tirare il cavo strappa i fili: si preme la linguetta e si sfila il connettore.', tronch:'Tagliare il cablaggio è un danno: i connettori si sganciano.'};
  const SOCK = ['b10','b13','b15','b17'], TORX = ['t20','t25'];
  function toolSet(kind, ok){
    let ids;
    if(kind==='bolt' || kind==='nut'){ const i = SOCK.indexOf(ok); ids = [ok, SOCK[i>0 ? i-1 : i+1], 'flat', 'pinze']; }
    else if(kind==='torx'){ ids = [ok, TORX.find(x=>x!==ok), 'flat', 'mart']; }
    else if(kind==='screw'){ ids = [ok, 'flat', 'pinze', 't25']; }
    else if(kind==='clip'){ ids = [ok, 'metal', 'tenag', 'strappo']; }
    else { ids = [ok, 'pinze', 'tira', 'tronch']; }
    const why = {};
    ids.slice(1).forEach(id=>{ why[id] = WHY[id] || ('Non è la misura giusta: '+TL[id][1].toLowerCase()+' gira a vuoto e rovina la testa. Serve '+TL[ok][1].toLowerCase()+'.'); });
    if(why.t25 && kind==='screw') why.t25 = 'La testa è a croce: il Torx non si incastra. Serve il cacciavite a croce.';
    return {ids:shuffle(ids), why};
  }

  /* ---- dove stanno davvero i fissaggi ----
     pts: [x, y, z, asse]. Un numero è la frazione dell'ingombro del pezzo (lato destro: x=0 è l'esterno, y=1 il bordo alto, z=1 la parte anteriore);
     'min'/'max' = sul bordo vero del pezzo in quella direzione (misurato sul modello di ogni auto); null = indifferente.
     assi: f avanti, b indietro, u su, d giù, o verso l'esterno, i verso l'interno, r destra, l sinistra */
  const g = (id, kind, tool, name, bag, color, ax, pts)=>({id, kind, tool, name, bag, color, ax, pts});
  const DOORLIKE = {
    screws:[
      g('cer','bolt','b15','Bulloni delle cerniere (bordo anteriore)','Cerniere M10','#ff9f0a','f',[[null,.82,'max'],[null,.69,'max'],[null,.3,'max'],[null,.17,'max']]),
      g('lim','bolt','b13','Bullone del limitatore (tra le cerniere)','Limitatore M8','#30d158','f',[[null,.5,'max']]),
      g('man','torx','t25','Vite della maniglia (bordo posteriore)','Maniglia T25','#64d2ff','b',[[null,.74,'min']])],
    clips:g('clm','clip','leva','Clip della modanatura sotto il finestrino','Clip modanatura','#bf5af2','o',[['min','max',.25],['min','max',.5],['min','max',.75]]),
    conn:g('con','conn','mano','Connettore del cablaggio (passacavo sul bordo anteriore)','','', 'f',[[null,.58,'max']])};
  const PLAN = {
    door:DOORLIKE, rdoor:DOORLIKE,
    fender:{screws:[
      g('sup','bolt','b10','Bulloni superiori (sotto il cofano)','Parafango M6','#ff9f0a','u',[[null,'max',.2],[null,'max',.5],[null,'max',.8]]),
      g('ant','torx','t20','Viti anteriori (verso paraurti e faro)','Anteriori T20','#64d2ff','f',[[null,.86,'max'],[null,.7,'max']]),
      g('mon','bolt','b10','Bulloni nel vano portiera (montante)','Montante M6','#30d158','b',[[null,.8,'min'],[null,.42,'min']]),
      g('sot','bolt','b10','Bullone inferiore (dietro il sottoporta)','Inferiore M6','#ff453a','d',[[null,'min',.07]])],
      clips:g('clw','clip','leva','Clip del passaruota (lungo l\'arco)','Clip passaruota','#bf5af2','d',[['min','min',.3],['min','min',.5],['min','min',.7]]),
      conn:g('con','conn','mano','Connettore dell\'indicatore laterale','','','o',[['min',.72,.3]])},
    rear:{screws:[
      g('arc','torx','t20','Viti del passaruota (lungo l\'arco)','Passaruota T20','#64d2ff','d',[['min','min',.35],['min','min',.5],['min','min',.65]]),
      g('fan','bolt','b10','Viti del fanale','Fanale M6','#ff9f0a','b',[[null,.86,'min'],[null,.68,'min']]),
      g('sot','screw','ph','Viti del sottoporta','Sottoporta','#ff453a','d',[[null,'min',.82],[null,'min',.95]])],
      clips:g('clm','clip','leva','Clip della modanatura','Clip modanatura','#bf5af2','o',[['min','max',.3],['min','max',.5],['min','max',.7]]),
      conn:g('con','conn','mano','Connettore del fanale','','','b',[[null,.77,'min']])},
    hood:{screws:[
      g('cer','bolt','b13','Bulloni delle cerniere (in fondo, vicino al parabrezza)','Cerniere cofano M8','#ff9f0a','u',[[.1,'max',.05],[.1,'max',.14],[.9,'max',.05],[.9,'max',.14]])],
      clips:null, conn:g('con','conn','mano','Tubo del lavavetri','','','u',[[.3,'max',.06]])},
    roof:{screws:[
      g('bar','torx','t25','Viti delle barre portatutto','Barre T25','#64d2ff','u',[[.08,'max',.2],[.08,'max',.8],[.92,'max',.2],[.92,'max',.8]]),
      g('ant','nut','b10','Dado dell\'antenna','Antenna','#ff9f0a','u',[[.5,'max',.07]])],
      clips:g('clr','clip','leva','Clip della modanatura del tetto','Clip modanatura','#bf5af2','u',[[.03,'max',.35],[.03,'max',.65],[.97,'max',.35],[.97,'max',.65]]),
      conn:g('con','conn','mano','Connettore della luce abitacolo','','','u',[[.5,'max',.55]])},
    bumperF:{screws:[
      g('sup','torx','t25','Viti superiori (sotto il cofano)','Superiori T25','#ff9f0a','u',[[.18,'max',null],[.39,'max',null],[.61,'max',null],[.82,'max',null]]),
      g('arc','torx','t20','Viti agli angoli (nel passaruota)','Passaruota T20','#64d2ff','r',[[.03,.66,'min','r'],[.03,.4,'min','r'],[.97,.66,'min','l'],[.97,.4,'min','l']]),
      g('sot','screw','ph','Viti del sottoscocca (bordo basso)','Sottoscocca','#ff453a','d',[[.2,'min',null],[.5,'min',null],[.8,'min',null]])],
      clips:g('clg','clip','leva','Clip della griglia','Clip griglia','#bf5af2','f',[[.38,.8,'max'],[.5,.8,'max'],[.62,.8,'max']]),
      conn:g('con','conn','mano','Sensori di parcheggio e fendinebbia','','','f',[[.25,.35,'max'],[.75,.35,'max'],[.12,.45,'max'],[.88,.45,'max']])},
  };
  { const m = JSON.parse(JSON.stringify(PLAN.bumperF)), flip = a=>({f:'b',b:'f'}[a]||a);
    const mg = x=>{ if(!x) return x; x.pts = x.pts.map(p=>{ const z = p[2]==null ? null : p[2]==='min' ? 'max' : p[2]==='max' ? 'min' : 1-p[2], q = [p[0],p[1],z]; if(p[3]) q.push(flip(p[3])); return q; }); x.ax = flip(x.ax); return x; };
    m.screws.forEach(mg); mg(m.clips); mg(m.conn); m.clips.name = 'Clip del rivestimento'; m.clips.bag = 'Clip rivestimento'; m.conn.name = 'Sensori di parcheggio e luci'; PLAN.bumperR = m; }
  const CENTER = {hood:[0,0,1], roof:[0,0,1], bumperF:[0,0,1], bumperR:[0,0,-1]};
  const AXN = {f:[0,0,1], b:[0,0,-1], u:[0,1,0], d:[0,-1,0], r:[-1,0,0], l:[1,0,0]};
  const OFFV = {door:[1.2,0,.25], rdoor:[1.2,0,-.25], fender:[1.2,0,.3], rear:[1.2,0,-.3], hood:[0,1.1,.5], roof:[0,1.5,0], bumperF:[0,0,1.3], bumperR:[0,0,-1.3]};

  const el = (t, c, h)=>{ const e = document.createElement(t); if(c) e.className = c; if(h!=null) e.innerHTML = h; return e; };
  const stageOf = S=>S.w.canvas.closest('.gm-stage') || document.querySelector('.gm .gm-stage');

  /* oggetto-icona SVG di una vite (per sacchetti e viti sciolte) */
  function icon(kind, color){
    const c = color || '#c9ced6';
    const body = kind==='torx' ? '<circle cx="16" cy="16" r="9" fill="'+c+'" stroke="#fff" stroke-width="1.5"/><path d="M16 11l3 2v4l-3 2-3-2v-4z" fill="#0c0d0f"/>'
      : kind==='screw' ? '<circle cx="16" cy="16" r="9" fill="'+c+'" stroke="#fff" stroke-width="1.5"/><path d="M11 16h10M16 11v10" stroke="#222" stroke-width="2"/>'
      : kind==='nut' ? '<path d="M16 5l9 5v12l-9 5-9-5V10z" fill="'+c+'" stroke="#fff" stroke-width="1.5"/><circle cx="16" cy="16" r="4" fill="#666"/>'
      : kind==='clip' ? '<circle cx="16" cy="16" r="10" fill="'+c+'" stroke="#fff" stroke-width="1.5"/><circle cx="16" cy="16" r="4" fill="#222" opacity=".45"/>'
      : '<path d="M16 5l8 4.6v9.2l-8 4.6-8-4.6V9.6z" fill="'+c+'" stroke="#fff" stroke-width="1.5"/><circle cx="16" cy="14.2" r="3.4" fill="#222" opacity=".45"/>';
    return '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">'+body+'</svg>';
  }
  function bagSvg(color){
    return '<svg viewBox="0 0 60 70" width="56" height="64" aria-hidden="true"><path d="M8 12h44l4 50a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="#cfe6ff22" stroke="'+color+'" stroke-width="2.4"/><path d="M8 20h44" stroke="'+color+'" stroke-width="2.4" stroke-dasharray="3 3"/><rect x="8" y="6" width="44" height="6" rx="2" fill="'+color+'" opacity=".85"/></svg>';
  }

  /* posizioni dei fissaggi sul pezzo di questa auto: si cercano sui punti veri del modello */
  function resolveOn(W, gp, part0, left){
    const sgn = left ? 1 : -1, dirOf = a=>a==='o' ? [sgn,0,0] : a==='i' ? [-sgn,0,0] : AXN[a];
    const B = W.bounds(), lo = B.min, ext = [0,1,2].map(k=>B.max[k]-lo[k]), D = W.samples(), mirror = left && !CENTER[part0], out = [];
    gp.pts.forEach(p=>{
      const spec = [p[0],p[1],p[2]];
      if(mirror && spec[0]!=null) spec[0] = spec[0]==='min' ? 'max' : spec[0]==='max' ? 'min' : 1-spec[0];
      const ax = dirOf(p[3] || gp.ax), want = spec.map((v,k)=>typeof v==='number' ? lo[k]+v*ext[k] : null);
      let c = [];
      for(let tol=.035; !c.length && tol<.5; tol*=1.6)
        for(let i=0;i<D.n;i++){ let ok = true;
          for(let k=0;k<3;k++) if(want[k]!=null && Math.abs(D.P[i*3+k]-want[k]) > Math.max(.02, tol*ext[k])){ ok = false; break; }
          if(ok) c.push(i); }
      if(!c.length) return;
      /* prima il bordo richiesto (l'ultima direzione è quella lungo cui si guarda la vite), poi gli altri */
      const axK = ax.map(Math.abs).indexOf(1), ks = [0,1,2].filter(k=>typeof spec[k]==='string').sort((a,b)=>(a===axK)-(b===axK));
      ks.forEach((k,n)=>{ const s = spec[k]==='max' ? 1 : -1; c.sort((i,j)=>s*(D.P[i*3+k]-D.P[j*3+k]));
        const top = D.P[c[Math.floor((c.length-1)*.98)]*3+k]; c = c.filter(i=>s*(D.P[i*3+k]-top)>=-(n<ks.length-1 ? .035 : .01)); });
      /* tra i rimasti, quello più vicino al punto medio: la vite resta al suo posto lungo il bordo */
      const mid = [0,1,2].map(k=>want[k]!=null ? want[k] : c.reduce((a,i)=>a+D.P[i*3+k],0)/c.length);
      let best = c[0], bd = 1e9; c.forEach(i=>{ const d = Math.hypot(D.P[i*3]-mid[0], D.P[i*3+1]-mid[1], D.P[i*3+2]-mid[2]); if(d<bd){ bd = d; best = i; } });
      out.push({point:V.add([D.P[best*3],D.P[best*3+1],D.P[best*3+2]], ax, .006), axis:ax});
    });
    return out;
  }
  G2.smDebug = {PLAN, resolveOn};

  G2.playDisassembly = function(cx, part, lvInfo, hooks){
    const lvl = (hooks && hooks.lvl) | 0, part0 = part.replace(/_l$/,''), left = /_l$/.test(part), sgn = left ? 1 : -1, PL = PLAN[part0] || PLAN.door;
    const bagState = {};   // id sacchetto -> {name,color,tot,in}
    const allGroups = PL.screws.concat(PL.clips ? [PL.clips] : []); const ALL = [];
    allGroups.forEach(gp=>{ const b = bagState[gp.id] = {id:gp.id, name:gp.bag, color:gp.color, tot:gp.pts.length, got:0, kind:gp.kind}; });
    const dirOf = (a)=>a==='o' ? [sgn,0,0] : a==='i' ? [-sgn,0,0] : AXN[a];
    const aux = ()=>CENTER[part0] || [sgn,0,0];
    let offVec = OFFV[part0] || [1.2,0,0]; offVec = part0==='door'||part0==='rdoor'||part0==='fender'||part0==='rear' ? [sgn*offVec[0], offVec[1], offVec[2]] : offVec;
    const camFor = (axis, ctr, spread)=>{ const a = V.norm(V.add(axis, aux(), .85)); return {dir:V.norm([a[0], a[1]+.25, a[2]]), dist:1.1+spread*1.9, tgt:ctr}; };

    const resolve = (W, gp)=>resolveOn(W, gp, part0, left);
    const ctrOf = a=>{ const c = [0,0,0]; a.forEach(p=>{ c[0] += p.point[0]; c[1] += p.point[1]; c[2] += p.point[2]; }); return c.map(v=>v/(a.length||1)); };
    const spreadOf = (a, c)=>a.reduce((m,p)=>Math.max(m, V.len(V.add(p.point, c, -1))), 0);

    /* ---------- interfaccia sul palco ---------- */
    function mkUI(S){
      const stage = stageOf(S), ui = el('div','sm-ui'); stage.appendChild(ui);
      return {ui, stage, kill(){ ui.remove(); }};
    }
    function holdBtn(ui, label, ms, cb){
      const b = el('button','sm-hold','<i></i><span>'+label+'</span>'); b.type = 'button'; ui.appendChild(b);
      let t0 = 0, iv = 0, done = false; const T = easy() ? 250 : ms;
      const stop = ()=>{ clearInterval(iv); iv = 0; if(!done) b.firstChild.style.width = '0%'; };
      b.addEventListener('pointerdown', e=>{ e.preventDefault(); if(done || iv) return; t0 = performance.now(); try{ b.setPointerCapture(e.pointerId); }catch(_){}
        iv = setInterval(()=>{ const k = Math.min(1, (performance.now()-t0)/T); b.firstChild.style.width = Math.round(k*100)+'%'; if(k>=1){ done = true; clearInterval(iv); iv = 0; b.classList.add('ok'); cb(); } }, 40); });
      ['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev, stop));
      if(dbg) b.dataset.t = T;
      return b;
    }
    const dbg = /[?&](facile|wtest)\b/.test(location.search);

    /* ---------- passo: foto prima di smontare (come screenshot che spariscono) ---------- */
    const photoStep = ()=>({name:'Fotografa il pezzo', tip:'Prima di smontare si <b>fotografa</b> il pezzo e i suoi collegamenti da più lati: aiuta a rimontare tutto nello stesso ordine.', layout:'full', enter(S){
      const U = mkUI(S), W = S.w, need = 3, azs = []; let n = 0;
      S.html('<h3>Foto prima di smontare</h3><p class="gm-note">Gira intorno al pezzo (trascina fuori dal pezzo) e tocca <b>📷</b> per fotografarlo da <b>3 lati diversi</b>.</p><p class="gm-count">Foto: 0 / '+need+'</p><p class="gm-fb"></p>');
      const cnt = S.panel.querySelector('.gm-count'), fb = S.panel.querySelector('.gm-fb');
      const cam = el('button','sm-cam','📷<small>Scatta</small>'); cam.type = 'button'; U.ui.appendChild(cam);
      const tray = el('div','sm-shots'); U.ui.appendChild(tray);
      const snap = ()=>{
        const a = W.az(); const diff = azs.length ? Math.min(...azs.map(x=>{ let d = Math.abs(a-x); if(d>Math.PI) d = 2*Math.PI-d; return d; })) : 9;
        if(diff < (easy() ? 0 : .5)){ fb.className = 'gm-fb bad'; fb.textContent = 'È la stessa inquadratura: gira intorno al pezzo e fotografalo da un altro lato.'; LAB.errFlash && 0; return; }
        azs.push(a); n++;
        const fl = el('div','sm-flash'); U.ui.appendChild(fl); setTimeout(()=>fl.remove(), 260);
        const url = W.shot(360, 202), sh = el('div','sm-shot','<img alt="" src="'+url+'"><b>📷 Foto '+n+'</b>'); tray.appendChild(sh);
        requestAnimationFrame(()=>requestAnimationFrame(()=>sh.classList.add('in')));
        setTimeout(()=>sh.classList.add('out'), 2300); setTimeout(()=>sh.remove(), 2900);
        try{ navigator.vibrate && navigator.vibrate(30); }catch(_){}
        cnt.textContent = 'Foto: '+n+' / '+need; S.progress(n/need); fb.className = 'gm-fb ok'; fb.textContent = n<need ? 'Foto scattata. Ne servono ancora '+(need-n)+' da un altro lato.' : 'Foto fatte da più lati: il pezzo è documentato.';
        if(n>=need){ cam.disabled = true; setTimeout(()=>S.next(), 1500); }
      };
      cam.onclick = snap;
      if(dbg) window.__sm = {S, snap};
      this.leave = ()=>{ U.kill(); };
    }});

    /* ---------- passo: scelta dell'azione e pressione prolungata (preparazione, batteria, vetro...) ---------- */
    const actStep = o=>({name:o.name, tip:o.tip, layout:'full', enter(S){
      const U = mkUI(S), W = S.w; let ok = false; W.ghost(true);
      S.html('<h3>Cosa fai?</h3><div class="det-tools">'+o.opts.map(([id,em,nm,ds])=>'<button type="button" data-id="'+id+'" aria-pressed="false"><b>'+em+'</b><span>'+esc(nm)+'<small>'+esc(ds)+'</small></span></button>').join('')+'</div><p class="gm-note">'+esc(o.note)+'</p><p class="gm-fb"></p>');
      const fb = S.panel.querySelector('.gm-fb'); let hb = null;
      S.panel.querySelectorAll('.det-tools button').forEach(b=>b.onclick = ()=>{ const op = o.opts.find(x=>x[0]===b.dataset.id);
        S.panel.querySelectorAll('.det-tools button').forEach(x=>x.setAttribute('aria-pressed', String(x===b)));
        if(op[4]){ ok = true; fb.className = 'gm-fb ok'; fb.textContent = pend ? 'Scelta giusta: ora tocca i cerchi blu e stendi il telo sulla vernice vicina.' : 'Scelta giusta: ora tieni premuto il pulsante.'; if(!hb && !pend){ hb = holdBtn(U.ui, o.hold, 1000, async ()=>{ fb.textContent = o.after; S.progress(1); if(o.run) await o.run(S, W); setTimeout(()=>S.next(), 900); }); }
          S.closePanel && setTimeout(()=>S.closePanel(), 600); }
        else { ok = false; S.mistake(op[5]); fb.className = 'gm-fb bad'; fb.textContent = op[5]; if(hb){ hb.remove(); hb = null; } } });
      let handIv = 0;
      if(o.hands){   // dove mettere le mani, in due persone, per sollevare il pezzo
        const bd = W.bounds(), c = [0,1,2].map(k=>(bd.min[k]+bd.max[k])/2), ext = [0,1,2].map(k=>(bd.max[k]-bd.min[k])/2), od = o.hands, ax = od.map(Math.abs).indexOf(Math.max.apply(null, od.map(Math.abs))), sg = Math.sign(od[ax])||1;
        const oa = [0,1,2].filter(k=>k!==ax), lg = ext[oa[0]]>=ext[oa[1]] ? oa[0] : oa[1], sh = lg===oa[0] ? oa[1] : oa[0];
        const mk = (u,v)=>{ const P = c.slice(); P[ax] = (sg>0 ? bd.max[ax] : bd.min[ax]); P[lg] = c[lg]+u*ext[lg]; P[sh] = c[sh]+v*ext[sh]; return P; };
        const H = [[-.72,-.45,1,'mano sinistra'],[-.72,.45,1,'mano destra'],[.72,-.45,2,'mano sinistra'],[.72,.45,2,'mano destra']], hel = [];
        H.forEach(([u,v,pn,lb])=>{ const d = el('div','sm-hand p'+pn,'<i>'+(pn===1?'🧑':'🧑‍🔧')+'</i><b>Persona '+pn+'</b><small>'+lb+'</small>'); U.ui.appendChild(d); hel.push({d, P:mk(u,v)}); });
        const dv = od.slice(), dl = Math.hypot(dv[0],dv[1],dv[2])||1, big = (Math.max.apply(null, ext)*2+.9)*2.1;
        setTimeout(()=>{ W.view(dv.map(x=>x/dl), big, c, 500); }, 420);
        const place = ()=>{ const st = U.stage.getBoundingClientRect(); hel.forEach(({d,P})=>{ const q = W.project(P); d.style.left = (q.x-st.left)+'px'; d.style.top = (q.y-st.top)+'px'; d.style.display = q.behind ? 'none' : ''; }); };
        handIv = setInterval(place, 90); place(); }
      let pend = 0, spotIv = 0; const spotEls = [];
      if(o.spots){
        const bd = W.bounds(), c = [0,1,2].map(k=>(bd.min[k]+bd.max[k])/2), ext = [0,1,2].map(k=>(bd.max[k]-bd.min[k])/2), od = o.spots, ax = od.map(Math.abs).indexOf(Math.max.apply(null, od.map(Math.abs))), sg = Math.sign(od[ax])||1;
        const oa = [0,1,2].filter(k=>k!==ax), M = .16, pts = [];
        const mk = (u,v)=>{ const P = c.slice(); P[ax] = sg>0 ? bd.min[ax] : bd.max[ax]; P[oa[0]] = c[oa[0]]+u*(ext[oa[0]]+M); P[oa[1]] = c[oa[1]]+v*(ext[oa[1]]+M); return P; };   // sul piano del pezzo, attorno al suo contorno
        [[-1,0],[1,0],[0,-1],[0,1]].forEach(([u,v])=>pts.push(mk(u,v)));  // basso/alto (o sinistra/destra) e indietro/avanti
        const names = {door:['Soglia','Cornice del tetto','Montante posteriore','Parafango'], rdoor:['Soglia','Cornice del tetto','Parafango posteriore','Portiera anteriore'], fender:['Soglia','Cofano','Portiera','Paraurti'], rear:['Soglia','Tetto','Paraurti','Portiera'], hood:['Parafango','Parafango','Parabrezza','Paraurti'], roof:['Fiancata','Fiancata','Lunotto','Parabrezza'], bumperF:['Parafango','Parafango','Sottoscocca','Cofano'], bumperR:['Parafango','Parafango','Sottoscocca','Baule']};
        const order = [[-1,0],[1,0],[0,-1],[0,1]];
        const nm = names[o.partId]||['Vernice','Vernice','Vernice','Vernice'];
        const dv = od.slice(), dl = Math.hypot(dv[0],dv[1],dv[2])||1, big = (Math.max.apply(null, ext)*2+.9)*2.1;
        setTimeout(()=>{ W.view(dv.map(x=>x/dl), big, c, 500); }, 420);
        pts.forEach((P,i)=>{ const d = el('button','sm-spot','<i>🟦</i><b>Telo: '+nm[i]+'</b>'); d.type = 'button'; U.ui.appendChild(d); pend++; spotEls.push({d, P});
          d.onclick = ()=>{ if(d.classList.contains('on')) return; d.classList.add('on'); d.querySelector('i').textContent = '✅'; pend--; fb.className = 'gm-fb ok'; fb.textContent = pend ? 'Telo steso: ancora '+pend+' punti.' : 'Vernice vicina coperta.'; S.progress(1-pend/pts.length);
            if(!pend && ok){ const pr = S.panel.querySelector('.det-tools button[aria-pressed="true"]'); if(pr) pr.click(); S.closePanel && setTimeout(()=>S.closePanel(), 300); } }; });
        const place = ()=>{ const st = U.stage.getBoundingClientRect(); spotEls.forEach(({d,P})=>{ const q = W.project(P); d.style.left = (q.x-st.left)+'px'; d.style.top = (q.y-st.top)+'px'; d.style.display = q.behind ? 'none' : ''; }); };
        spotIv = setInterval(place, 90); place();
      }
      if(o.camera) setTimeout(()=>o.camera(W), 220);
      if(dbg) window.__sm = {S, act:o};
      this.leave = ()=>{ clearInterval(spotIv); clearInterval(handIv); U.kill(); };
    }});

    /* ---------- passo: viti, clip e connettori sul pezzo ---------- */
    const fastStep = gp=>({name:gp.name, tip:gp.kind==='conn' ? 'Prima di staccare il pezzo si <b>scollegano i connettori</b>: premi la linguetta e sfila, mai tirare i cavi.' : gp.kind==='clip' ? 'Le clip si sganciano con la <b>leva in plastica</b>: non graffia la vernice e le clip si rompono meno. Mettile nel sacchetto giusto.' : 'Svita con l\'attrezzo giusto girando il dito <b>in senso antiorario ↺</b> attorno alla vite. Poi mettila nel <b>sacchetto con il suo nome</b>.', layout:'full', enter(S){
      const U = mkUI(S), W = S.w, VER = ver(), isScrew = !(gp.kind==='clip' || gp.kind==='conn'), SZ = .036, turns = easy() ? .2 : 1.3, tools = toolSet(gp.kind, gp.tool);
      let cur = null, lastMsg = 0; const items = [], chips = []; let alive = true;
      W.ghost(true);
      const pos = resolve(W, gp), ctr = ctrOf(pos), cf = camFor(V.norm(pos.reduce((a,p)=>V.add(a,p.axis),[0,0,0])), ctr, spreadOf(pos, ctr));
      setTimeout(()=>{ if(alive) W.view(cf.dir, cf.dir ? cf.dist : 1.2, cf.tgt, 600); }, 230);
      const passive = []; ALL.forEach(g2=>{ if(g2===gp) return; try{ resolve(W, g2).forEach(p2=>passive.push(W.bolt({point:p2.point, axis:p2.axis, kind:g2.kind, size:SZ*.85, ring:false, color:g2.color}))); }catch(_){} });   // anche le altre viti e parti da togliere restano in vista
      pos.forEach(p=>{ const F = W.bolt({point:p.point, axis:p.axis, kind:gp.kind, size:SZ, ring:!VER, color:gp.color}); items.push({F, p, acc:0, last:null, t:0, done:false, bagged:gp.kind==='conn', chip:null}); });
      const verb = gp.kind==='conn' ? 'Tocca ogni connettore per scollegarlo' : gp.kind==='clip' ? 'Tocca ogni clip per sganciarla, poi <b>trascinala nel sacchetto</b> con il suo nome' : 'Gira il dito in senso antiorario ↺ sulla vite, poi <b>trascina la vite nel sacchetto</b> con il suo nome';
      S.html('<h3>Cosa usi?</h3><div class="det-tools">'+tools.ids.map(id=>'<button type="button" data-id="'+id+'" aria-pressed="false"><b>'+TL[id][0]+'</b><span>'+esc(TL[id][1])+'<small>'+esc(TL[id][2])+'</small></span></button>').join('')+'</div><p class="gm-note">'+verb+'. Se non vedi i punti, gira l\'auto con il dito fuori dal pezzo.</p><p class="gm-count"></p><p class="gm-fb"></p>');
      const countEl = S.panel.querySelector('.gm-count'), fb = S.panel.querySelector('.gm-fb');
      S.panel.insertAdjacentHTML('beforeend','<div class="sm-leg"><b>Da togliere per smontare il pezzo</b>'+ALL.map(g=>'<span class="'+(g===gp?'cur':'')+'">'+(g===gp?'▶ ':'• ')+esc(g.name)+'</span>').join('')+'</div>');
      const chipTool = el('div','sm-tool','🧰 <span>Scegli l\'attrezzo</span>'); U.ui.appendChild(chipTool); chipTool.onclick = ()=>S.panelOpen && S.panelOpen();
      const note = el('div','sm-note'); U.ui.appendChild(note); let noteT = 0;
      const say = (t, bad)=>{ note.textContent = t; note.classList.toggle('bad', !!bad); note.classList.add('on'); clearTimeout(noteT); noteT = setTimeout(()=>note.classList.remove('on'), 2200); };
      S.panel.querySelectorAll('.det-tools button').forEach(b=>b.onclick = ()=>{ cur = b.dataset.id; S.panel.querySelectorAll('.det-tools button').forEach(x=>x.setAttribute('aria-pressed', String(x===b)));
        chipTool.innerHTML = '🧰 <span>'+esc(TL[cur][1])+'</span>';
        if(cur===gp.tool){ fb.className = 'gm-fb ok'; fb.textContent = 'Attrezzo giusto.'; setTimeout(()=>S.closePanel && S.closePanel(), 500); } else { const m = tools.why[cur]; S.mistake(m); fb.className = 'gm-fb bad'; fb.textContent = m; } });
      /* sacchetti con il nome */
      let bagRow = null;
      if(gp.kind!=='conn'){
        bagRow = el('div','sm-bags'); U.ui.appendChild(bagRow);
        const bagEls = {};
        Object.values(bagState).forEach(b=>{ const d = el('div','sm-bag', bagSvg(b.color)+'<b>'+esc(b.name)+'</b><i></i>'); d.dataset.b = b.id; bagRow.appendChild(d); bagEls[b.id] = d; });
        const upd = id=>{ const b = bagState[id], d = bagEls[id]; d.querySelector('i').textContent = b.got+'/'+b.tot; d.classList.toggle('full', b.got>=b.tot); };
        Object.keys(bagState).forEach(upd);
        items.bagEls = bagEls; items.upd = upd;
      }
      const refresh = ()=>{ const d = items.filter(i=>i.done).length, bg = items.filter(i=>i.bagged).length;
        countEl.textContent = (gp.kind==='conn' ? 'Connettori scollegati' : gp.kind==='clip' ? 'Clip tolte' : 'Viti tolte')+': '+d+' / '+items.length+(gp.kind==='conn' ? '' : ' · nel sacchetto: '+bg);
        S.progress(gp.kind==='conn' ? d/items.length : (d+bg)/(2*items.length));
        if(bg===items.length && d===items.length && alive){ alive = false; W.extra = null; S.setMove(null); fb.className = 'gm-fb ok'; fb.textContent = gp.kind==='conn' ? 'Connettori scollegati senza strappi.' : 'Tutto nel sacchetto giusto, con il nome.'; setTimeout(()=>S.next(), 900); } };
      refresh();
      /* viti sciolte: si trascinano nel sacchetto */
      const chipFor = it=>{
        const stg = U.stage.getBoundingClientRect(), q = W.project(it.p.point);
        const c = el('div','sm-chip', icon(gp.kind, gp.color)+'<small>'+esc(bagState[gp.id].name)+'</small>'); c.dataset.g = gp.id; U.ui.appendChild(c);
        const x0 = q.x-stg.left, y0 = q.y-stg.top; c.style.left = x0+'px'; c.style.top = y0+'px'; it.chip = c;
        let drag = null;
        c.addEventListener('pointerdown', e=>{ e.preventDefault(); e.stopPropagation(); drag = {dx:e.clientX-(parseFloat(c.style.left)+stg.left), dy:e.clientY-(parseFloat(c.style.top)+stg.top)}; c.classList.add('drag'); try{ c.setPointerCapture(e.pointerId); }catch(_){} });
        c.addEventListener('pointermove', e=>{ if(!drag) return; c.style.left = (e.clientX-drag.dx-stg.left)+'px'; c.style.top = (e.clientY-drag.dy-stg.top)+'px'; });
        const drop = e=>{ if(!drag) return; drag = null; c.classList.remove('drag');
          const r = c.getBoundingClientRect(), cxp = r.left+r.width/2, cyp = r.top+r.height/2;
          const hit = bagRow && [...bagRow.children].find(d=>{ const q2 = d.getBoundingClientRect(); return cxp>q2.left-16 && cxp<q2.right+16 && cyp>q2.top-16 && cyp<q2.bottom+16; });
          if(!hit) return;
          const bid = hit.dataset.b;
          if(bid===gp.id){ it.bagged = true; bagState[bid].got++; items.upd(bid); const r2 = hit.getBoundingClientRect(); c.classList.add('in'); c.style.left = (r2.left+r2.width/2-stg.left)+'px'; c.style.top = (r2.top+r2.height/2-stg.top)+'px'; hit.classList.add('pulse'); setTimeout(()=>{ hit.classList.remove('pulse'); c.remove(); }, 380); refresh(); }
          else { const m = 'Questa vite non va nel sacchetto «'+bagState[bid].name+'»: le viti di pezzi diversi non si mescolano, altrimenti al rimontaggio sbagli.'; S.mistake(m); say(m, true); c.classList.add('back'); c.style.left = x0+'px'; c.style.top = y0+'px'; setTimeout(()=>c.classList.remove('back'), 400); } };
        c.addEventListener('pointerup', drop); c.addEventListener('pointercancel', drop);
        chips.push(c);
      };
      const complete = it=>{ it.done = true; it.F.ring('#34c759', false); it.F.lift(SZ*3.2); const q0 = it; setTimeout(()=>{ if(gp.kind==='conn'){ it.F.lift(SZ*3.5); it.F.ring('#34c759', true); } else { it.F.remove(); chipFor(q0); say('Ora trascina la vite nel sacchetto con il suo nome ⬇'); } refresh(); }, gp.kind==='conn' ? 200 : 240); refresh(); };
      /* selezione col dito: la vite più vicina sullo schermo */
      const pxR = it=>{ const q = W.project(it.p.point), perp = Math.abs(it.p.axis[1])>.9 ? [1,0,0] : V.norm(V.cross(it.p.axis,[0,1,0])), q2 = W.project(V.add(it.p.point, perp, SZ*2.3)); return Math.hypot(q.x-q2.x, q.y-q2.y); };
      W.extra = e=>{ let best = null, bd = 1e9; const now = performance.now();
        items.forEach(it=>{ if(it.done) return; const q = W.project(it.p.point); if(q.behind) return; const d = Math.hypot(e.clientX-q.x, e.clientY-q.y), R = (now-it.t<500 ? 150 : Math.max(40, pxR(it)*1.35)); if(d<R && d<bd){ bd = d; best = it; } });
        return best ? {point:best.p.point, normal:best.p.axis, part:'bolt', it:best} : null; };
      S.setMove((h, e)=>{
        const it = h && h.it, now = performance.now(), dn = !e || e.type==='pointerdown';
        if(!it){ items.forEach(i=>{ i.last = null; }); return; }
        if(!cur){ if(now-lastMsg>1500){ lastMsg = now; say('Scegli prima l\'attrezzo nel pannello 🧰', true); S.panelOpen && S.panelOpen(); } return; }
        if(cur!==gp.tool){ if(now-lastMsg>1800){ lastMsg = now; S.mistake(tools.why[cur]); say(tools.why[cur], true); } return; }
        if(!isScrew){ if(dn) complete(it); return; }
        const q = W.project(it.p.point), dx = e.clientX-q.x, dy = e.clientY-q.y, dist = Math.hypot(dx, dy);
        if(dn || now-it.t>350) it.last = null; it.t = now;
        if(dist<9) return;
        const ang = Math.atan2(dy, dx);
        if(it.last!=null){ let da = ang-it.last; if(da>Math.PI) da -= 2*Math.PI; if(da<-Math.PI) da += 2*Math.PI;
          if(!CLOCKWISE) da = -da;
          const wasCw = it.acc;
          it.acc = Math.max(0, it.acc+da);
          if(da<0 && it.acc<=0 && now-lastMsg>1600){ lastMsg = now; say('Gira in senso antiorario ↺', true); }
          else if(it.acc-wasCw>0 && !it.said){ it.said = true; }
          const eye = W.eye(), toEye = V.add(eye, it.p.point, -1);
          const p = Math.min(1, it.acc/(Math.PI*2*turns));
          it.F.turn(-it.acc*(CLOCKWISE?1:-1)*(V.dot(it.p.axis, toEye)>=0 ? 1 : -1)); it.F.lift(p*SZ*3.2);
          if(p>=1) complete(it); }
        it.last = ang;
      });
      if(dbg) window.__sm = {S, W, items, chips, bagState, gp, say, complete, project:p=>W.project(p)};
      this.leave = ()=>{ alive = false; W.extra = null; passive.forEach(x=>{ try{ x.remove(); }catch(_){} }); items.forEach(i=>{ try{ i.F.remove(); }catch(_){} }); chips.forEach(c=>c.remove()); U.kill(); };
    }});

    /* ---------- passi senza oggetti sul pezzo ---------- */
    const PRE = actStep({name:'Prepara il lavoro', tip:'Prima di toccare il pezzo si <b>prepara il lavoro</b>: sacchetti etichettati per viti e clip e attrezzi pronti. Ci sono i <b>DPI</b>: guanti, occhiali e scarpe.', note:'Scegli che cosa fai, poi tieni premuto il pulsante.', hold:'Tieni premuto: prepara', after:'Sacchetti e attrezzi pronti.',
      opts:[['prep','🧰','Sacchetti etichettati e attrezzi pronti','Il rimontaggio è facile e nulla si perde',true],['subito','🔧','Inizio subito a svitare','Si perdono viti e posizioni',false,'Senza sacchetti etichettati al rimontaggio non sai dove vanno viti e clip, e le viti si perdono.'],['forza','🔨','Tolgo il pezzo con la forza','Si rompono clip e attacchi',false,'La forza rompe clip e attacchi: prima si prepara il lavoro.']]});
    const BATT = actStep({name:'Batteria e airbag', tip:'Con <b>sensori e airbag</b> nel pezzo si lavora senza alimentazione: prima si toglie la corrente e si aspetta, poi si smonta.', note:'Scegli come metti in sicurezza, poi tieni premuto il pulsante.', hold:'Tieni premuto: scollega', after:'Batteria scollegata e tempo di attesa rispettato.',
      opts:[['neg','🔋','Quadro spento, polo negativo scollegato, attesa','Airbag e centraline si scaricano',true],['pos','⚡','Scollego il polo positivo per primo','Scintille se la chiave tocca la carrozzeria',false,'Si toglie prima il negativo (massa): senza scintille se la chiave tocca la carrozzeria.'],['no','🚫','Lavoro con la batteria collegata','Rischio che l\'airbag si apra',false,'Con la batteria collegata l\'airbag può aprirsi: serve la procedura.']]});
    const HV = actStep({name:'Alta tensione', tip:'L\'<b>auto elettrica</b> ha cavi arancioni ad <b>alta tensione</b>: sono pericolosi per la vita. Serve una procedura precisa e personale formato.', note:'Scegli la procedura, poi tieni premuto il pulsante.', hold:'Tieni premuto: disattiva', after:'Tensione misurata a zero: si può lavorare.',
      opts:[['hv','🧤','Guanti isolanti, connettore di servizio, attesa e misura','Solo la misura dà la certezza',true],['presto','⏩','Scollego e lavoro subito','I condensatori hanno ancora carica',false,'I condensatori restano carichi: si attende e si misura che non ci sia tensione.'],['nudo','✋','Tocco i cavi arancioni a mani nude','Pericolo di morte',false,'I cavi arancioni sono ad alta tensione: servono guanti isolanti e procedura.']]});
    const WINDOW = actStep({name:'Vetro e alzacristallo', tip:'Nella portiera c\'è il <b>vetro</b> con l\'alzacristallo: va bloccato prima di togliere il pannello interno.', note:'Scegli come lo blocchi, poi tieni premuto il pulsante.', hold:'Tieni premuto: blocca', after:'Vetro alzato e bloccato con il nastro.',
      opts:[['nastro','🟨','Vetro alzato e bloccato con nastro','Non scorre e non si rompe',true],['giu','⬇️','Lo lascio abbassato','Scende e può rompersi',false,'Senza il meccanismo il vetro scende e può rompersi o ferire.'],['toglie','🪟','Lo tolgo e lo appoggio sul pavimento','Si rompe o si graffia',false,'Un vetro appoggiato sul pavimento si rompe o si graffia.']]});
    const OFF = actStep({hands:offVec, name:'Stacca il pezzo', tip:'Con viti, clip e cavi staccati il pezzo si <b>toglie</b> in <b>due persone</b>: mani nei punti indicati, uno per lato, e lo si appoggia bene.', note:'Scegli come lo togli, poi tieni premuto per sollevarlo.', hold:'Tieni premuto: solleva', after:'Pezzo staccato dall\'auto.',
      opts:[['due','🧍‍♂️','In due, sul carrello imbottito','Il pezzo non cade e non si graffia',true],['solo','🙋','Da solo, appoggiato sul pavimento','Si piega la lamiera',false,'Da soli si rischia di farlo cadere: si piega la lamiera e ci si fa male.'],['forza','💪','Tirando con forza','Si rompono clip e attacchi',false,'Tirare con forza rompe clip e attacchi.']],
      run:async (S,W)=>{ W.ghost(false); W.clip(true); await W.detach(offVec, 1700); const b = W.bounds(), c = [(b.min[0]+b.max[0])/2,(b.min[1]+b.max[1])/2,(b.min[2]+b.max[2])/2]; await W.view(V.norm(V.add(aux(), [0,.35,0])), 3.6+V.len(offVec)*.6, V.add(c, offVec, .5), 800); }});
    const TIDY = actStep({name:'Riordino e controllo', tip:'Finito lo smontaggio si <b>riordina</b> e si controlla il lavoro: così il rimontaggio è facile.', note:'Scegli che cosa fai, poi tieni premuto il pulsante.', hold:'Tieni premuto: chiudi il lavoro', after:'Viti ordinate, pezzo controllato, scheda compilata.',
      opts:[['ord','📋','Viti nei sacchetti con il nome, controllo e scheda','Il rimontaggio è facile',true],['fret','🏃','Lascio tutto sul banco','Viti mescolate e pezzi graffiati',false,'Le viti di zone diverse si mescolano e il pezzo si graffia.'],['no','🙈','Non controllo nulla','Graffi e clip rotte passano inosservati',false,'Un controllo finale evita contestazioni e ritardi.']]});

    const steps = [photoStep(), PRE];
    ALL.push(...[lvl>=1 ? PL.conn : null, ...PL.screws, PL.clips].filter(Boolean));
    if(lvl===3) steps.push(HV);
    if(lvl>=2) steps.push(BATT);
    if(lvl>=1 && PL.conn) steps.push(fastStep(PL.conn));
    PL.screws.forEach(gp=>steps.push(fastStep(gp)));
    if(PL.clips) steps.push(fastStep(PL.clips));
    if(lvl===2 && /^r?door$/.test(part0)) steps.push(WINDOW);
    steps.push(OFF, TIDY);

    return G2.shell(cx, {pool:'smontaggio', nq:6, title:LAB.viewer3d.heroName(part), sub:'Smontaggio · '+lvInfo.n, workLabel:'🔧 Smonta', part, clip:LAB.clipFor ? LAB.clipFor(part0) : null, zoom:part0==='hood'||part0==='roof'||part0==='bumperF'||part0==='bumperR' ? 1.5 : 1.8, context:true,
      also: part0==='door' ? ['handle'+(left?'_l':'')] : part0==='rdoor' ? ['rhandle'+(left?'_l':'')] : [], steps, paint:{...cx.paint},
      review:async S=>{ const w = await S.rework({part, context:true, clip:LAB.clipFor ? LAB.clipFor(part0) : null, zoom:part0==='door'||part0==='rdoor'||part0==='fender'||part0==='rear' ? 2.6 : 2.3, also: part0==='door' ? ['handle'+(left?'_l':'')] : part0==='rdoor' ? ['rhandle'+(left?'_l':'')] : []}); if(w){ w.clip(true); await w.detach(offVec, 10); const b = w.bounds(), c = [(b.min[0]+b.max[0])/2,(b.min[1]+b.max[1])/2,(b.min[2]+b.max[2])/2]; await w.view(V.norm(V.add(aux(), [0,.35,0])), 3.8+V.len(offVec)*.6, V.add(c, offVec, .5), 10); } },
      onFinish:(stars)=>{ hooks && hooks.save && hooks.save(stars); }, again:()=>hooks && hooks.again && hooks.again()});
  };
})();
