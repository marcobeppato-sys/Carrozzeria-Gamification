/* ===== GAME 4: CAR DETAILING (lavaggio esterno a mano e pulizia interni), scena 2D ===== */
(function(){
  const LAB = window.LAB, G2 = LAB.g2, esc = s=>String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const W = 800, H = 400, NX = 80, NY = 40, CW = W/NX, CH = H/NY;
  const rnd = (a,b)=>a+Math.random()*(b-a);

  /* ---------- scena esterna: auto vista di lato ---------- */
  const BODY = 'M60,250 L60,205 Q62,188 100,183 L188,172 Q232,112 300,96 L520,96 Q592,102 640,168 L722,180 Q754,188 754,218 L754,252 Q754,264 742,264 L72,264 Q60,264 60,250 Z';
  const WIN_R = 'M236,172 L276,116 L395,112 L395,172 Z', WIN_F = 'M410,112 L520,112 Q572,118 606,172 L410,172 Z';
  const WH = [[190,262],[622,262]], WR = 50;
  const ext = (()=>{
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
    const pB = new Path2D(BODY), pR = new Path2D(WIN_R), pF = new Path2D(WIN_F);
    const inB = (x,y)=>c.isPointInPath(pB,x,y), inW = (x,y)=>c.isPointInPath(pR,x,y)||c.isPointInPath(pF,x,y), inWh = (x,y)=>WH.some(([cx,cy])=>Math.hypot(x-cx,y-cy)<WR);
    const zones = {
      tetto:(x,y)=>inB(x,y)&&y<136&&!inW(x,y), vetri:(x,y)=>inB(x,y)&&inW(x,y), parabrezza:(x,y)=>c.isPointInPath(pF,x,y),
      cofano:(x,y)=>inB(x,y)&&!inW(x,y)&&y>=136&&y<206&&(x<256||x>606),
      fianchiAlti:(x,y)=>inB(x,y)&&!inW(x,y)&&y>=136&&y<206&&x>=256&&x<=606,
      fianchiBassi:(x,y)=>inB(x,y)&&y>=206&&!inWh(x,y), cerchi:(x,y)=>inWh(x,y)
    };
    zones.carrozzeria = (x,y)=>inB(x,y)&&!inWh(x,y);
    return {pB, pR, pF, inB, inW, inWh, zones, mask:(x,y)=>inB(x,y)||inWh(x,y)};
  })();
  function drawExt(c, st){
    const g = c.createLinearGradient(0,0,0,H); g.addColorStop(0,'#2a3550'); g.addColorStop(.7,'#1a2234'); g.addColorStop(1,'#10151f'); c.fillStyle = g; c.fillRect(0,0,W,H);
    c.fillStyle = '#2b3140'; c.fillRect(0,314,W,H-314); c.fillStyle = '#ffffff12'; for(let x=20;x<W;x+=90) c.fillRect(x,350,50,5);
    c.save(); c.fillStyle = '#0006'; c.beginPath(); c.ellipse(406,316,370,16,0,0,7); c.fill(); c.restore();
    c.fillStyle = st.color; c.fill(ext.pB); c.lineWidth = 3; c.strokeStyle = '#0006'; c.stroke(ext.pB);
    c.fillStyle = '#9fc3dc'; c.fill(ext.pR); c.fill(ext.pF); c.strokeStyle = '#0008'; c.stroke(ext.pR); c.stroke(ext.pF);
    c.fillStyle = '#ffffff22'; c.beginPath(); c.moveTo(300,100); c.lineTo(520,100); c.lineTo(520,108); c.lineTo(290,112); c.fill();
    c.fillStyle = '#ffd966'; c.fillRect(738,196,14,10); c.fillStyle = '#d94040'; c.fillRect(60,196,10,12);
    c.strokeStyle = '#0005'; c.lineWidth = 2; c.beginPath(); c.moveTo(396,112); c.lineTo(396,236); c.moveTo(72,236); c.lineTo(742,236); c.stroke();
    WH.forEach(([x,y])=>{ c.fillStyle = '#0c0d10'; c.beginPath(); c.arc(x,y,WR,0,7); c.fill(); c.fillStyle = '#9aa1ab'; c.beginPath(); c.arc(x,y,WR*.62,0,7); c.fill(); c.fillStyle = '#4b515c'; for(let k=0;k<6;k++){ c.beginPath(); c.arc(x+Math.cos(k*1.047)*WR*.36, y+Math.sin(k*1.047)*WR*.36, 6,0,7); c.fill(); } c.fillStyle = '#20242c'; c.beginPath(); c.arc(x,y,9,0,7); c.fill(); });
  }

  /* ---------- scena interna: abitacolo visto dall'alto ---------- */
  const IN = {
    body:[70,50,740,310], dash:[636,62,736,298], glassF:[736,70,752,290], glassR:[58,70,74,290],
    glassT:[190,50,620,58], glassB:[190,302,620,310], doorT:[190,58,620,84], doorB:[190,276,620,302],
    seatFL:[520,92,596,170], seatFR:[520,190,596,268], seatR:[330,92,410,268], console:[520,172,636,188],
    mats:{fl:[600,96,634,168], fr:[600,188,634,266], rl:[440,92,516,168], rr:[440,192,516,268]},
    bench:{fl:[120,330,190,386], fr:[200,330,270,386], rl:[290,330,360,386], rr:[380,330,450,386]}
  };
  const inR = (r,x,y)=>x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3];
  const intr = {
    zones:{
      sedili:(x,y)=>inR(IN.seatFL,x,y)||inR(IN.seatFR,x,y)||inR(IN.seatR,x,y),
      plastiche:(x,y)=>inR(IN.dash,x,y)||inR(IN.console,x,y), pannelli:(x,y)=>inR(IN.doorT,x,y)||inR(IN.doorB,x,y),
      vetri:(x,y)=>inR(IN.glassF,x,y)||inR(IN.glassR,x,y)||inR(IN.glassT,x,y)||inR(IN.glassB,x,y),
      tappetini:(x,y)=>Object.values(IN.bench).some(r=>inR(r,x,y)),
      pavimento:(x,y)=>inR(IN.body,x,y)&&!inR(IN.dash,x,y)&&!intr.zones.sedili(x,y)&&!inR(IN.console,x,y)&&!intr.zones.pannelli(x,y)&&!inR(IN.glassT,x,y)&&!inR(IN.glassB,x,y),
      abitacolo:(x,y)=>inR(IN.body,x,y)
    }
  };
  intr.mask = (x,y)=>inR(IN.body,x,y)||inR(IN.glassF,x,y)||inR(IN.glassR,x,y)||intr.zones.tappetini(x,y);
  const rr = (c,r,rad)=>{ c.beginPath(); c.roundRect(r[0],r[1],r[2]-r[0],r[3]-r[1],rad); };
  function drawInt(c, st){
    c.fillStyle = '#10151f'; c.fillRect(0,0,W,H); c.fillStyle = '#1b2234'; c.fillRect(0,318,W,H-318);
    c.fillStyle = '#2a3042'; rr(c,[64,40,746,320],34); c.fill();
    c.fillStyle = '#3b4258'; rr(c,IN.body,26); c.fill();
    c.fillStyle = '#7fb0cf'; [IN.glassF,IN.glassR,IN.glassT,IN.glassB].forEach(r=>{ c.fillRect(r[0],r[1],r[2]-r[0],r[3]-r[1]); });
    c.fillStyle = '#2d3140'; [IN.doorT,IN.doorB].forEach(r=>{ rr(c,r,6); c.fill(); });
    c.fillStyle = '#23262f'; rr(c,IN.dash,10); c.fill(); c.fillStyle = '#10131a'; c.beginPath(); c.arc(660,122,20,0,7); c.stroke(); c.lineWidth = 6; c.strokeStyle = '#0d0f14'; c.beginPath(); c.arc(656,128,17,0,7); c.stroke();
    c.fillStyle = '#4a4f63'; rr(c,IN.console,6); c.fill();
    c.fillStyle = st.seat; [IN.seatFL,IN.seatFR,IN.seatR].forEach(r=>{ rr(c,r,10); c.fill(); }); c.fillStyle = '#0003'; [IN.seatFL,IN.seatFR].forEach(r=>{ c.fillRect(r[0],r[1]+4,10,r[3]-r[1]-8); }); c.fillRect(IN.seatR[0],IN.seatR[1]+4,10,IN.seatR[3]-IN.seatR[1]-8);
    c.fillStyle = '#101319'; c.font = '700 11px sans-serif'; c.fillText('PLANCIA', 662, 292); c.fillStyle = '#9fb0c6'; c.fillText('SEDILI', 540, 84); c.fillText('POSTERIORE', 336, 84); c.fillText('PAVIMENTO', 450, 188); c.fillStyle = '#6a7390'; c.fillText('TAPPETINI', 60, 372);
    Object.keys(IN.mats).forEach(k=>{ const r = st.matsOut[k] ? IN.bench[k] : IN.mats[k]; c.fillStyle = k[0]==='f' ? '#1a1b1f' : '#222428'; rr(c,r,6); c.fill(); c.strokeStyle = '#ffffff22'; c.lineWidth = 1.5; c.stroke(); });
  }

  /* ---------- motore a celle ---------- */
  G2.playDetailing = function(cx, which, hooks){
    const {root, side, chip, car} = cx;
    const isMask = /^mask/.test(which), scene = (which==='esterno'||isMask) ? ext : intr, draw0 = (which==='esterno'||isMask) ? drawExt : drawInt;
    const ov = LAB.el('div','gm-det'); ov.innerHTML =
      '<div class="det-stage"><canvas width="'+W+'" height="'+H+'"></canvas><div class="gm-hud"><button class="gm-exit" type="button" aria-label="Indietro">← Indietro</button><div class="gm-title"><small>'+(isMask?'Mascheratura':'Car detailing')+'</small><b>'+(isMask?'Mascheratura · livello '+(+which.slice(4)+1):which==='esterno'?'Lavaggio esterno a mano':'Pulizia degli interni')+'</b></div><div class="gm-bar"><i></i></div><span class="gm-pct">0%</span></div><div class="gm-tag">SCENA</div></div>'+
      '<aside class="gm-work"><div class="gw-label">PASSAGGI E STRUMENTI</div><div class="gw-steps"></div><div class="gw-tip"></div><div class="gw-body"></div></aside>';
    root.appendChild(ov); ov.classList.add('dfull');
    const work = ov.querySelector('.gm-work'); work.classList.add('open'); G2.addTab(work, ov);
    const cv = ov.querySelector('canvas'), c = cv.getContext('2d'), stepsEl = ov.querySelector('.gw-steps'), tipEl = ov.querySelector('.gw-tip'), body = ov.querySelector('.gw-body');
    const bar = ov.querySelector('.gm-bar i'), pct = ov.querySelector('.gm-pct');
    const st = {color: cx.paint.color, seat:'#6b5b4a', matsOut:{}};
    const cells = []; for(let j=0;j<NY;j++) for(let i=0;i<NX;i++){ const x = (i+.5)*CW, y = (j+.5)*CH; if(scene.mask(x,y)) cells.push({x,y,i,j}); }
    const L = {}; const layer = n=>L[n]||(L[n] = new Float32Array(cells.length));
    const inZone = (z,k)=>typeof z==='function' ? z(cells[k].x,cells[k].y) : scene.zones[z](cells[k].x,cells[k].y);
    const zoneIdx = z=>{ const a = []; for(let k=0;k<cells.length;k++) if(inZone(z,k)) a.push(k); return a; };
    LAB.errLog = [];
    let mistakes = 0, alive = true, task = null, raf = 0;
    const seed = (name, zone, v, jitter)=>{ const a = layer(name); zoneIdx(zone).forEach(k=>{ a[k] = v - Math.random()*(jitter||0); }); };

    /* ---- disegno ---- */
    function render(){
      raf = 0; if(!alive) return;
      draw0(c, st);
      const clipMask = ()=>{};
      if(scene===ext){ c.save(); const p = new Path2D(BODY); WH.forEach(([x,y])=>{ const q = new Path2D(); q.arc(x,y,WR,0,7); p.addPath(q); }); c.clip(p); }
      const lay = (n,fn)=>{ const a = L[n]; if(!a) return; for(let k=0;k<cells.length;k++){ const v = a[k]; if(v>.04) fn(cells[k], v, k); } };
      lay('dirt',(q,v)=>{ c.fillStyle = 'rgba(86,68,40,'+(.62*v).toFixed(2)+')'; c.fillRect(q.x-CW/2, q.y-CH/2, CW+.5, CH+.5); });
      lay('crumbs',(q,v,k)=>{ c.fillStyle = 'rgba(190,160,110,'+(.9*v).toFixed(2)+')'; c.fillRect(q.x-2+((k*7)%5)-2, q.y-2+((k*13)%5)-2, 3, 3); c.fillStyle = 'rgba(70,55,35,'+(.7*v).toFixed(2)+')'; c.fillRect(q.x+1, q.y-1, 2, 2); });
      lay('stain',(q,v)=>{ c.fillStyle = 'rgba(40,30,22,'+(.55*v).toFixed(2)+')'; c.fillRect(q.x-CW/2, q.y-CH/2, CW+.5, CH+.5); });
      lay('dust',(q,v)=>{ c.fillStyle = 'rgba(205,205,200,'+(.55*v).toFixed(2)+')'; c.fillRect(q.x-CW/2, q.y-CH/2, CW+.5, CH+.5); });
      lay('smudge',(q,v)=>{ c.fillStyle = 'rgba(235,235,235,'+(.42*v).toFixed(2)+')'; c.fillRect(q.x-CW/2, q.y-CH/2, CW+.5, CH+.5); });
      lay('wet',(q,v)=>{ c.fillStyle = 'rgba(110,170,235,'+(.28*v).toFixed(2)+')'; c.fillRect(q.x-CW/2, q.y-CH/2, CW+.5, CH+.5); });
      lay('suds',(q,v)=>{ c.fillStyle = 'rgba(230,242,255,'+(.62*v).toFixed(2)+')'; c.fillRect(q.x-CW/2, q.y-CH/2, CW+.5, CH+.5); });
      lay('foam',(q,v,k)=>{ c.fillStyle = 'rgba(255,255,255,'+(.94*v).toFixed(2)+')'; c.beginPath(); c.arc(q.x+((k*5)%4)-2, q.y+((k*11)%4)-2, 6.5*Math.min(1,.5+v), 0, 7); c.fill(); });
      lay('drops',(q,v,k)=>{ c.fillStyle = 'rgba(150,200,255,'+(.8*v).toFixed(2)+')'; c.beginPath(); c.arc(q.x+((k*5)%6)-3, q.y+((k*7)%6)-3, 2.4, 0, 7); c.fill(); });
      lay('wax',(q,v)=>{ c.fillStyle = 'rgba(255,255,255,'+(.2*v).toFixed(2)+')'; c.fillRect(q.x-CW/2, q.y-CH/2, CW+.5, CH+.5); });
      lay('film',(q,v)=>{ c.fillStyle = 'rgba(200,220,255,'+(.4*v).toFixed(2)+')'; c.fillRect(q.x-CW/2, q.y-CH/2, CW+.5, CH+.5); });
      lay('bead',(q,v,k)=>{ c.fillStyle = 'rgba(255,255,255,'+(.85*v).toFixed(2)+')'; c.beginPath(); c.arc(q.x+((k*3)%5)-2, q.y+((k*9)%5)-2, 2.1, 0, 7); c.fill(); });
      lay('tape',(q,v)=>{ c.fillStyle = 'rgba(214,190,120,'+(.93*v).toFixed(2)+')'; c.fillRect(q.x-CW/2, q.y-CH/2, CW+.5, CH+.5); });
      lay('paint',(q,v)=>{ c.fillStyle = 'rgba(40,200,90,'+(.55*v).toFixed(2)+')'; c.fillRect(q.x-CW/2, q.y-CH/2, CW+.5, CH+.5); });
      lay('guard',(q,v)=>{ c.fillStyle = 'rgba(120,255,200,'+(.22*v).toFixed(2)+')'; c.fillRect(q.x-CW/2, q.y-CH/2, CW+.5, CH+.5); });
      if(scene===ext) c.restore();
      if(task && task.zoneIdx && task.hl){ c.save(); c.strokeStyle = '#ff8a2a'; c.lineWidth = 2; c.setLineDash([6,5]); let x0=1e9,y0=1e9,x1=-1,y1=-1; task.zoneIdx.forEach(k=>{ const q = cells[k]; x0 = Math.min(x0,q.x); y0 = Math.min(y0,q.y); x1 = Math.max(x1,q.x); y1 = Math.max(y1,q.y); }); c.strokeRect(x0-6,y0-6,x1-x0+12,y1-y0+12); c.restore(); }
      if(task && task.cursor){ c.save(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(task.cursor[0], task.cursor[1], task.radius||24, 0, 7); c.stroke(); c.fillStyle = '#ffffff22'; c.fill(); c.restore(); }
    }
    const redraw = ()=>{ if(!raf) raf = requestAnimationFrame(render); };
    const setBar = p=>{ bar.style.width = Math.round(p*100)+'%'; pct.textContent = Math.round(p*100)+'%'; };

    /* ---- compiti: passare uno strumento su una zona ---- */
    /* t: {zone, layer, op:'add'|'sub', rate, radius, goal, tools:[id], effects:fn(k,amount), topdown, before:fn} */
    const toolState = {cur:null};
    function startTask(t, then){
      const a = layer(t.layer), zi = zoneIdx(t.zone); t.zoneIdx = zi; t.radius = t.radius||24; t.hl = t.hl!==false;
      const ok = k=>t.op==='add' ? a[k]>=.85 : a[k]<=.12, count = ()=>{ let n = 0; zi.forEach(k=>{ if(ok(k)) n++; }); return n; };
      const sorted = zi.map(k=>cells[k].y); const yMin = Math.min(...sorted), yMax = Math.max(...sorted);
      let last = 0, fin = false, warned = 0, warnT = 0, topdownBad = 0;
      const hit = (x,y)=>{
        if(!zi.length) return;
        if(t.tools && !t.tools.includes(toolState.cur)){ const n = Date.now(); if(n-warnT>2500){ warnT = n; mistakes++; LAB.errFlash(t.wrong||'Non è lo strumento giusto per questa fase.'); fb(t.wrong||'Non è lo strumento giusto per questa fase.', 'bad'); } return; }
        if(t.gate && !t.gate()){ const n = Date.now(); if(n-warnT>2500){ warnT = n; mistakes++; LAB.errFlash(t.gateMsg||'Prima completa il passaggio richiesto.'); fb(t.gateMsg||'Prima completa il passaggio richiesto.', 'bad'); } return; }
        t.cursor = [x,y];
        zi.forEach(k=>{ const q = cells[k]; if(Math.hypot(q.x-x, q.y-y)>t.radius) return;
          if(t.topdown){ const frontier = zi.reduce((m,kk)=>(!ok(kk)&&cells[kk].y<m)?cells[kk].y:m, 1e9); if(q.y>frontier+90){ const n = Date.now(); if(n-warnT>3500 && topdownBad<3){ warnT = n; topdownBad++; mistakes++; LAB.errFlash('Lavora dall\'alto verso il basso.'); fb('Lavora dall\'alto verso il basso: la sporcizia scende e sporcherebbe le parti già pulite.', 'bad'); } return; } }
          const before = a[k]; a[k] = t.op==='add' ? Math.min(1,a[k]+t.rate) : Math.max(0,a[k]-t.rate); if(t.effects) t.effects(k, before-a[k]); });
        redraw(); const p = count()/zi.length; setBar(p);
        if(p>=(G2.easy?.15:(t.goal||.94)) && !fin){ fin = true; t.cursor = null; task = null; zi.forEach(k=>{ if(t.op==='add') a[k] = Math.max(a[k],.9); else a[k] = 0; }); setBar(1); redraw(); setTimeout(then, 500); }
      };
      task = {hit, zoneIdx:zi, hl:t.hl, radius:t.radius, cursor:null}; setBar(count()/Math.max(1,zi.length)); redraw();
    }
    let ptr = false;
    const pos = e=>{ const r = cv.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*W, (e.clientY-r.top)/r.height*H]; };
    cv.addEventListener('pointerdown', e=>{ ptr = true; if(task) work.classList.remove('open'); try{ cv.setPointerCapture(e.pointerId); }catch(_){} const [x,y] = pos(e); if(tapFn) tapFn(x,y); else if(task) task.hit(x,y); e.preventDefault(); });
    cv.addEventListener('pointermove', e=>{ if(!ptr||!task) return; const [x,y] = pos(e); task.hit(x,y); });
    const up = ()=>{ ptr = false; if(task) task.cursor = null; redraw(); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    let tapFn = null;

    /* ---- pannello ---- */
    const fb = (t, cls)=>{ const f = body.querySelector('.gm-fb'); if(f){ f.className = 'gm-fb '+(cls||''); f.textContent = t; } };
    const POOL = isMask ? null : (which==='esterno' ? 'lavaggio' : 'interni');
    function choice(Q, then){
      if(POOL){ setTimeout(then, 0); return; }   // domande tutte prima del lavoro (LAB.preQuiz)
      Q = LAB.choiceFix(Q);
      body.innerHTML = '<h3>'+esc(Q.q)+'</h3>'+Q.o.map((x,i)=>'<button type="button" class="gm-q" data-i="'+i+'">'+esc(x[0])+'</button>').join('')+'<p class="gm-fb"></p>';
      body.querySelectorAll('.gm-q').forEach(b=>b.onclick = ()=>{ const x = Q.o[+b.dataset.i], f = body.querySelector('.gm-fb');
        if(x[1]){ f.className = 'gm-fb ok'; f.textContent = x[2]; body.querySelectorAll('button').forEach(y=>y.disabled = true); b.classList.add('good'); setTimeout(then, 1200); }
        else { mistakes++; LAB.errFlash(x[2]); b.disabled = true; b.classList.add('bad'); f.className = 'gm-fb bad'; f.textContent = x[2]; } });
    }
    function toolsPanel(title, tools, tipTxt){   // elenco strumenti: [id, emoji, nome, spiegazione]
      toolState.cur = null;
      body.innerHTML = '<h3>'+esc(title)+'</h3><div class="det-tools">'+tools.map(([id,em,nm,ds])=>'<button type="button" data-id="'+id+'" aria-pressed="false"><b>'+em+'</b><span>'+esc(nm)+'<small>'+esc(ds||'')+'</small></span></button>').join('')+'</div><p class="gm-note">'+(tipTxt||'Scegli lo strumento, poi passalo sulla scena tenendo premuto.')+'</p><p class="gm-fb"></p><div class="det-extra"></div>';
      body.querySelectorAll('.det-tools button').forEach(b=>b.onclick = ()=>{ toolState.cur = b.dataset.id; body.querySelectorAll('.det-tools button').forEach(x=>x.setAttribute('aria-pressed', String(x===b))); fb('', ''); });
    }
    const extra = html=>{ const e = body.querySelector('.det-extra'); if(e) e.innerHTML = html; return e; };

    /* ---- i passaggi ---- */

    const T = [['nastro','🟨','Nastro di carta da mascheratura','Bordi e fessure'],['carta','📰','Carta da mascheratura','Grandi superfici'],['imballo','📦','Nastro da imballo','Lascia colla'],['giornale','🗞️','Giornale','Inchiostro e polvere']];
    const maskStep = (name, tip, zone, tools, why)=>({name, tip, run(done){ toolsPanel('Cosa usi?', T, 'Passa lo strumento sulla zona tratteggiata.'); startTask({zone, layer:'tape', op:'add', rate:.45, radius:22, tools, wrong:why||'Per mascherare serve nastro e carta da mascheratura: nastro da imballo e giornale lasciano colla e inchiostro.', goal:.92}, done); }});
    const SX = (x0,x1,y0,y1)=>(x,y)=>ext.inB(x,y)&&!ext.inW(x,y)&&x>=x0&&x<=x1&&y>=y0&&y<=y1;
    const PAINT = (x,y)=>ext.inB(x,y)&&!ext.inW(x,y)&&x>=256&&x<=606&&y>=136&&y<206;
    const maskIntro = (txt, ok)=>({name:'Prepara', tip:'Prima di mascherare si decide cosa va <b>protetto</b>. Ci sono i <b>DPI</b>: guanti e occhiali.', run(done){ seed('paint',PAINT,1,0); choice({q:txt, o:ok}, done); }});
    const STEPS_MASK = [
      [ maskIntro('Il pezzo (zona verde) è smontato. Cosa mascheri?', [['Solo bordi, fessure e parti che non si verniciano (es. guarnizioni)',1,'Giusto: da smontato si maschera poco.'],['Tutta l\'auto',0,'No: il pezzo è fuori dall\'auto, non serve.'],['Niente: si vernicia senza protezioni',0,'No: bordi e guarnizioni vanno protetti.'],['Solo i vetri',0,'No: i vetri non ci sono sul pezzo smontato.']]),
        maskStep('Bordi e guarnizioni','Applica nastro di carta sui bordi e sulle guarnizioni attorno al pezzo.', (x,y)=>ext.inB(x,y)&&!ext.inW(x,y)&&y>=130&&y<=210&&((x>=252&&x<=262)||(x>=600&&x<=610)||(y>=134&&y<=142)||(y>=198&&y<=208))&&x>=252&&x<=610, ['nastro']) ],
      [ maskIntro('Maniglia e specchietto sono tolti, il pannello resta sull\'auto. Cosa mascheri?', [['Fessure e pannelli vicini, con nastro e carta',1,'Giusto: si protegge quello che sta attorno.'],['Niente: la vernice si ferma da sola',0,'No: la vernice nebulizzata sporca i pannelli vicini.'],['Tutta l\'auto, compresi i cerchi',0,'No: è troppo per un pezzo solo.'],['Il cofano e il bagagliaio, che stanno vicino al pannello',0,'No: i pannelli vicini sono le fiancate.']]),
        maskStep('Fessure','Nastro nelle fessure e attorno al pannello (specchietto, maniglia).', (x,y)=>ext.inB(x,y)&&!ext.inW(x,y)&&y>=130&&y<=212&&(x<262||x>600||y<142||y>200)&&x>=240&&x<=626, ['nastro']),
        maskStep('Pannelli vicini','Copri i pannelli vicini con carta e nastro.', SX(262,600,206,262), ['carta','nastro']) ],
      [ maskIntro('L\'auto resta intera. Cosa copri prima di verniciare il pannello?', [['Vetri, cerchi e gomme, fari, fessure e pannelli vicini',1,'Giusto: mascheratura completa.'],['Solo la zona da verniciare',0,'No: la nebbia di vernice sporca tutto.'],['Solo i vetri',0,'No: anche cerchi, fari e pannelli vicini.'],['Niente, si lava dopo',0,'No: la vernice secca non si toglie.']]),
        maskStep('Vetri','Copri tutti i vetri con carta e nastro.', 'vetri', ['carta','nastro']),
        maskStep('Cerchi e gomme','Proteggi cerchi e gomme.', 'cerchi', ['carta','nastro']),
        maskStep('Fari e paraurti','Copri la parte anteriore e posteriore.', SX(60,256,160,262), ['carta','nastro']),
        maskStep('Fessure','Nastro nelle fessure attorno al pannello.', (x,y)=>ext.inB(x,y)&&!ext.inW(x,y)&&y>=130&&y<=212&&(x<262||x>600||y<142||y>200)&&x>=240&&x<=626, ['nastro']),
        maskStep('Pannelli vicini','Copri tetto e fiancate vicine.', (x,y)=>ext.inB(x,y)&&!ext.inW(x,y)&&((x>=262&&x<=600&&y>206&&y<262)||(x>=256&&x<=606&&y<130)), ['carta','nastro']) ]
    ][isMask?+which.slice(4):0];
    const STEPS = isMask ? STEPS_MASK : which==='esterno' ? [
      {name:'Prepara', tip:'Prima di bagnare l\'auto si prepara tutto. Ci sono i <b>DPI</b>: guanti e scarpe con suola antiscivolo.', run(done){ choice({q:'Cosa prepari per il lavaggio a mano?', o:[['Due secchi con griglia (sapone e acqua pulita), guanto in microfibra, shampoo per auto, panni in microfibra',1,'Giusto: due secchi e materiali morbidi evitano di graffiare la vernice.'],['Un secchio, spugna da cucina e detersivo per piatti',0,'No: la spugna intrappola lo sporco e il detersivo per piatti toglie la protezione dalla vernice.'],['Solo idropulitrice e straccio di cotone',0,'No: senza guanto in microfibra e panni giusti la vernice si riga.'],['Lavo sotto il sole di mezzogiorno per asciugare in fretta',0,'No: al sole il sapone asciuga e lascia aloni. Si lava all\'ombra.']]}, done); }},
      {name:'Cerchi', tip:'I <b>cerchi</b> si puliscono per primi: sono la parte più sporca e gli schizzi di polvere dei freni non devono finire sulla vernice già pulita.', run(done){
        seed('dirt','cerchi',1,.15); toolsPanel('Cosa usi sui cerchi?', [['spugna','🧽','Guanto della carrozzeria','Quello che userai sulla vernice'],['spazz','🪥','Spazzola per cerchi + detergente cerchi','Strumento dedicato ai cerchi'],['aria','💨','Solo aria compressa','Soffio sulla polvere']]);
        startTask({zone:'cerchi', layer:'dirt', op:'sub', rate:.28, radius:26, tools:['spazz'], wrong:'Sui cerchi serve la spazzola dedicata col detergente per cerchi. Il guanto della vernice si sporca di polvere dei freni; l\'aria da sola non toglie nulla.', goal:.9}, done); }},
      {name:'Prelavaggio', tip:'Sciacqua tutta l\'auto <b>dall\'alto verso il basso</b> per togliere sabbia e sporco grosso prima di toccare la vernice.', run(done){
        seed('dirt','carrozzeria',.85,.2); seed('dirt','vetri',.6,.2); seed('dirt','cerchi',.2,.1);
        toolsPanel('Strumento', [['getto','🚿','Getto d\'acqua a bassa pressione','Dall\'alto verso il basso'],['spazz','🪥','Spazzola asciutta','Sulla vernice sporca'],['straccio','🧻','Straccio asciutto','Per togliere la polvere']]);
        startTask({zone:'carrozzeria', layer:'wet', op:'add', rate:.35, radius:30, tools:['getto'], topdown:true, wrong:'Per il prelavaggio serve il getto d\'acqua: strofinare la vernice con lo sporco asciutto la riga.', goal:.95,
          effects:(k)=>{ const d = layer('dirt'); d[k] = Math.max(.45, d[k]-.08); }}, done); }},
      {name:'Schiuma', tip:'La <b>schiuma</b> (snow foam) ammorbidisce lo sporco: lasciala agire senza farla asciugare.', run(done){
        toolsPanel('Strumento', [['lancia','🧴','Lancia schiuma o foam gun','Copre l\'auto di schiuma'],['getto','🚿','Solo getto d\'acqua','Bagna senza sapone'],['guanto','🧤','Guanto asciutto','Senza acqua']]);
        startTask({zone:'carrozzeria', layer:'foam', op:'add', rate:.4, radius:32, tools:['lancia'], wrong:'Qui serve la lancia schiuma: la schiuma si lascia agire sullo sporco.', goal:.93, effects:(k)=>{ const d = layer('dirt'); d[k] = Math.max(.35, d[k]-.03); }}, ()=>{
          choice({q:'Quanto lasci agire la schiuma?', o:[['Qualche minuto (come indicato sul prodotto), all\'ombra, senza farla asciugare',1,'Giusto: così ammorbidisce lo sporco senza lasciare aloni.'],['Un\'ora, tanto più resta meglio pulisce',0,'No: la schiuma asciutta lascia macchie e può rovinare la vernice.'],['Zero secondi: risciacquo subito',0,'No: senza tempo di posa la schiuma non fa il suo lavoro.'],['Lascio asciugare al sole',0,'No: il prodotto secco sulla vernice lascia aloni.']]}, done); }); }},
      {name:'Risciacquo', tip:'Togli la schiuma e lo sporco sciolto, sempre <b>dall\'alto verso il basso</b>.', run(done){
        toolsPanel('Strumento', [['getto','🚿','Getto d\'acqua','Dall\'alto verso il basso'],['spazz','🪥','Spazzola','Strofina la schiuma']]);
        startTask({zone:'carrozzeria', layer:'foam', op:'sub', rate:.4, radius:32, tools:['getto'], topdown:true, wrong:'Per sciacquare la schiuma serve il getto d\'acqua.', goal:.93}, done); }},
      {name:'Lavaggio due secchi', tip:'Lavora un pannello alla volta, partendo dal <b>tetto</b>, con linee dritte. Dopo ogni pannello sciacqua il guanto nel secchio con acqua pulita.', run(done){
        const zs = [['tetto','Tetto'],['vetri','Vetri'],['cofano','Cofano e portellone'],['fianchiAlti','Fiancate alte'],['fianchiBassi','Fiancate basse e paraurti']];
        seed('dirt','carrozzeria',.45,.15); seed('dirt','vetri',.4,.1); let zi = 0, rinsed = true;
        const next = ()=>{
          if(zi>=zs.length){ done(); return; }
          const [z,nm] = zs[zi]; rinsed = (zi===0);
          toolsPanel('Pannello '+(zi+1)+' di '+zs.length+': '+nm, [['guanto','🧤','Guanto in microfibra con sapone','Linee dritte, sovrapposte'],['spugna','🧽','Spugna da cucina','Sulla vernice'],['spazz','🪥','Spazzola dura','Sulla vernice']], 'Tieni premuto e lavora il pannello evidenziato. Linee dritte, non cerchi.');
          extra('<button class="gm-go alt" type="button" data-a="rinse" '+(rinsed?'disabled':'')+'>🪣 Sciacqua il guanto nel secchio pulito</button>');
          body.querySelector('[data-a=rinse]').onclick = ()=>{ rinsed = true; body.querySelector('[data-a=rinse]').disabled = true; fb('Guanto sciacquato: ricarichi sapone dal secchio del sapone.', 'ok'); };
          startTask({zone:z, layer:'dirt', op:'sub', rate:.3, radius:24, tools:['guanto'], gate:()=>rinsed, gateMsg:'Prima sciacqua il guanto nel secchio pulito: così lo sporco non torna nel secchio del sapone.', wrong:'Sulla vernice si usa solo il guanto in microfibra: spugna e spazzola dura la rigano.', goal:.92,
            effects:(k,d)=>{ const s2 = layer('suds'); s2[k] = Math.min(1, s2[k]+.5); }}, ()=>{ zi++; if(zi>=zs.length){ done(); } else setTimeout(next, 600); });
        };
        next(); }},
      {name:'Risciacquo finale', tip:'Sciacqua tutti i residui di sapone, sempre dall\'alto, con acqua abbondante.', run(done){
        toolsPanel('Strumento', [['getto','🚿','Getto d\'acqua abbondante','Dall\'alto verso il basso'],['straccio','🧻','Straccio umido','Non toglie il sapone']]);
        startTask({zone:'carrozzeria', layer:'suds', op:'sub', rate:.4, radius:32, tools:['getto'], topdown:true, wrong:'Per togliere il sapone serve acqua abbondante.', goal:.93, effects:(k)=>{ const d = layer('drops'); d[k] = 1; }}, done); }},
      {name:'Asciugatura', tip:'Asciuga subito, <b>all\'ombra</b>, con panni in microfibra puliti: l\'acqua che asciuga da sola lascia aloni di calcare.', run(done){
        seed('drops','carrozzeria',1,.1); seed('drops','vetri',1,.1); seed('drops','cerchi',1,0);
        choice({q:'Come asciughi l\'auto?', o:[['Panno in microfibra per asciugare l\'auto, con due panni: il primo toglie l\'acqua, il secondo rifinisce',1,'Giusto: la microfibra assorbe senza graffiare.'],['Lascio asciugare al sole',0,'No: l\'acqua che evapora lascia aloni di calcare.'],['Asciugamano di spugna da bagno strofinato forte',0,'No: strofinare un panno ruvido graffia la vernice.'],['Straccio sporco del garage',0,'No: lo sporco nel panno diventa abrasivo.']]}, ()=>{
          toolsPanel('Strumento', [['micro','🧺','Panno in microfibra pulito','Passate leggere'],['carta','🧻','Carta da cucina','Lascia pelucchi'],['straccio','🧽','Straccio sporco','Dal garage']]);
          startTask({zone:'carrozzeria', layer:'drops', op:'sub', rate:.45, radius:30, tools:['micro'], topdown:true, wrong:'Serve il panno in microfibra pulito.', goal:.93, effects:(k)=>{ const d = layer('drops'); }}, ()=>{ seed('drops','vetri',0,0); done(); }); }); }},
      {name:'Vetri: idrorepellente', tip:'Sul <b>parabrezza</b> pulito si applica un prodotto idrorepellente (rain repellent): l\'acqua forma gocce e scivola via, la visibilità con la pioggia migliora.', run(done){
        seed('film','parabrezza',.7,.2);
        choice({q:'Come applichi l\'idrorepellente sul vetro?', o:[['Vetro pulito e sgrassato, strato sottile e uniforme, poi lucido con panno pulito e lascio indurire il tempo indicato',1,'Giusto: preparazione, strato sottile e lucidatura danno l\'effetto perlante e lo fanno durare.'],['Sul vetro ancora sporco, strato spesso e lo lascio così',0,'No: sporco e strato spesso lasciano aloni e riducono la visibilità.'],['Lo spruzzo anche sui finestrini nel punto dove passano le guarnizioni, senza pulire',0,'No: il vetro va prima pulito e il prodotto non va lasciato sulle guarnizioni.'],['Lo uso al posto del lavavetri nel serbatoio',0,'No: va applicato sul vetro con un panno, non nel serbatoio.']]}, ()=>{
          toolsPanel('Strumento', [['appl','🧴','Idrorepellente + panno applicatore','Passate in verticale'],['lavavetri','🫧','Lavavetri','Pulisce lo sporco senza lasciare residui'],['cera','🕯️','Cera per vernice','Non adatta al vetro']]);
          startTask({zone:'parabrezza', layer:'bead', op:'add', rate:.4, radius:22, tools:['appl'], wrong:'Per far scivolare la pioggia serve l\'idrorepellente applicato col panno.', goal:.9, effects:(k)=>{ const f = layer('film'); f[k] = Math.max(0,f[k]-.2); }}, done); }); }},
      {name:'Protezione', tip:'Dopo l\'asciugatura si protegge la vernice con <b>cera o sigillante</b>: strato sottile, a piccole sezioni.', run(done){
        choice({q:'Come proteggi la vernice?', o:[['Strato sottile di cera o sigillante, a piccole sezioni, poi tolgo con panno pulito in microfibra',1,'Giusto: la vernice resta protetta e lucida.'],['Strato spesso su tutta l\'auto, lo lascio indurire per ore',0,'No: troppo prodotto è difficile da togliere e lascia aloni.'],['Cera abrasiva a mano sulla vernice',0,'No: la pasta abrasiva toglie vernice: non è un prodotto di protezione.'],['Niente: la vernice si protegge da sola',0,'No: senza protezione sole e sporco la rovinano prima.']]}, ()=>{
          toolsPanel('Strumento', [['cera','🧴','Cera o sigillante e applicatore','Sezione per sezione'],['pasta','⚠️','Pasta abrasiva','Toglie vernice'],['olio','🛢️','Olio motore','Per lucidare']]);
          startTask({zone:'carrozzeria', layer:'wax', op:'add', rate:.4, radius:30, tools:['cera'], wrong:'Serve cera o sigillante, in strato sottile.', goal:.93}, done); }); }}
    ] : [
      {name:'Tappetini fuori', tip:'Togli tutto dall\'abitacolo e i <b>tappetini</b>, poi pulisci. Tocca ogni tappetino per toglierlo.', run(done){
        seed('crumbs','abitacolo',0,0); body.innerHTML = '<h3>Tocca i 4 tappetini per toglierli</h3><p class="gm-note">Così puoi aspirare e pulire il pavimento sotto.</p><p class="gm-fb"></p>';
        let n = 0; tapFn = (x,y)=>{ Object.keys(IN.mats).forEach(k=>{ if(!st.matsOut[k] && inR(IN.mats[k],x,y)){ st.matsOut[k] = true; n++; setBar(n/4); redraw(); if(n===4){ tapFn = null; setTimeout(done, 500); } } }); }; }},
      {name:'Aspirazione', tip:'Aspira <b>dall\'alto verso il basso</b>: prima plancia e sedili, poi pavimento. Scegli la bocchetta giusta per ogni zona.', run(done){
        seed('crumbs','abitacolo',1,.6); st.seat = Math.random()<.5 ? '#6b5b4a' : '#3b3f4a';
        const zs = [['plastiche','Plancia e console',['stretta','spazzola'],'Pennello o bocchetta stretta per fessure e bocchette d\'aria'],['sedili','Sedili',['spazzola'],'Spazzola per tessuti'],['pavimento','Pavimento',['larga'],'Bocchetta larga per la moquette']]; let zi = 0;
        const next = ()=>{ if(zi>=zs.length){ done(); return; } const [z,nm,ok,hint] = zs[zi];
          toolsPanel('Zona '+(zi+1)+' di '+zs.length+': '+nm, [['stretta','🔧','Bocchetta lunga e stretta','Fessure e bocchette'],['spazzola','🪮','Bocchetta con spazzola morbida','Tessuti e plastiche'],['larga','🧹','Bocchetta larga','Tappeti e moquette']], 'Suggerimento: '+hint+'.');
          startTask({zone:z, layer:'crumbs', op:'sub', rate:.4, radius:26, tools:ok, wrong:'Per questa zona la bocchetta giusta è diversa: '+hint+'.', goal:.93}, ()=>{ zi++; setTimeout(next, 400); }); };
        next(); }},
      {name:'Tappetini', tip:'I tappetini si puliscono <b>fuori</b> dall\'auto. Prima togli con le <b>pinzette</b> peli, sassolini e pezzetti incastrati, poi detergente e spazzola.', run(done){
        seed('stain','tappetini',1,.3); seed('crumbs','tappetini',1,.2); st.matType = Math.random()<.5 ? 'gomma' : 'moquette';
        const tp = st.matType, TT = [['pinzette','🥢','Pinzette','Peli, sassolini e pezzetti incastrati'],['rubber','🧴','Detergente per gomma + spazzola dura, poi risciacquo','Per i tappetini in gomma'],['carpet','🫧','Schiuma per moquette + spazzola morbida','Per i tappetini in tessuto'],['olio','🛢️','Olio lucidante','Rende scivolosi i pedali']];
        toolsPanel('Tappetini: prima le pinzette', TT, 'Passo 1: scegli le pinzette e togli i pezzetti incastrati.');
        startTask({zone:'tappetini', layer:'crumbs', op:'sub', rate:.5, radius:14, tools:['pinzette'], wrong:'Per sassolini e peli incastrati servono le pinzette: detergente e spazzola non li tolgono.', goal:.9}, ()=>{
          toolsPanel('Tappetini in '+(tp==='gomma'?'gomma':'moquette')+': cosa usi?', TT, 'Passo 2: tappetini in '+(tp==='gomma'?'gomma':'moquette')+'. Scegli il prodotto adatto al materiale.');
          startTask({zone:'tappetini', layer:'stain', op:'sub', rate:.3, radius:24, tools:[tp==='gomma'?'rubber':'carpet'], wrong:'Prodotto non adatto: per '+(tp==='gomma'?'la gomma serve detergente e spazzola dura, poi risciacquo':'la moquette serve schiuma e spazzola morbida')+'. L\'olio sui tappetini li rende scivolosi: pericoloso sui pedali.', goal:.92}, done); }); }},
      {name:'Plastiche', tip:'Plancia e plastiche: prima la polvere con pennello, poi detergente <b>senza ammoniaca</b> su panno in microfibra.', run(done){
        seed('dust','plastiche',1,.3); seed('smudge','plastiche',.8,.3);
        choice({q:'Quale prodotto usi sulle plastiche?', o:[['Detergente per interni senza ammoniaca, spruzzato sul panno in microfibra',1,'Giusto: l\'ammoniaca scolorisce le plastiche e il prodotto sul panno non finisce sui vetri e sui display.'],['Detergente con ammoniaca spruzzato direttamente su plancia e schermi',0,'No: l\'ammoniaca danneggia plastiche e schermi.'],['Solvente o diluente',0,'No: scioglie la superficie delle plastiche.'],['Acqua e carta ruvida',0,'No: la carta ruvida riga le plastiche.']]}, ()=>{
          toolsPanel('Strumento', [['pennello','🖌️','Pennello morbido per bocchette','Polvere nelle fessure'],['micro','🧺','Panno in microfibra + detergente interni','Per i segni di dita'],['carta','🧻','Carta ruvida','Riga']]);
          startTask({zone:'plastiche', layer:'dust', op:'sub', rate:.3, radius:24, tools:['pennello','micro'], wrong:'Sulle plastiche si usano pennello morbido e panno in microfibra, mai carta ruvida.', goal:.9, effects:(k)=>{ const s = layer('smudge'); if(toolState.cur==='micro') s[k] = Math.max(0,s[k]-.25); }}, ()=>{ seed('smudge','plastiche',0,0); done(); }); }); }},
      {name:'Sedili e tappezzeria', tip:'Scegli il prodotto in base al materiale dei sedili: tessuto o pelle.', run(done){
        const pelle = Math.random()<.5; st.seat = pelle ? '#3b3026' : '#59617a'; seed('stain','sedili',.9,.4);
        toolsPanel('Sedili in '+(pelle?'pelle':'tessuto')+': cosa usi?', [['tess','🫧','Schiuma per tappezzeria + spazzola morbida','Per i sedili in tessuto'],['pelle','🧴','Detergente per pelle + pennello morbido','Poi si nutre con condizionatore'],['solvente','☣️','Solvente','Aggressivo']], 'Sedili in '+(pelle?'pelle':'tessuto')+'.');
        startTask({zone:'sedili', layer:'stain', op:'sub', rate:.28, radius:24, tools:[pelle?'pelle':'tess'], wrong:'Prodotto non adatto al materiale: '+(pelle?'sulla pelle serve detergente specifico per pelle, il solvente la screpola.':'sul tessuto serve schiuma per tappezzeria; il solvente rovina fibre e colore.'), goal:.9}, ()=>{
          if(!pelle){ done(); return; }
          choice({q:'Dopo aver pulito la pelle, cosa fai?', o:[['Applico un condizionatore per pelle con un panno morbido',1,'Giusto: la pelle resta morbida e protetta.'],['Niente, è già pulita',0,'No: senza nutrimento la pelle si secca e si screpola.'],['Passo olio di cucina',0,'No: unge, macchia e rovina la pelle.'],['Uso la pasta abrasiva',0,'No: rovina la superficie.']]}, done); }); }},
      {name:'Aspirapolvere finale', tip:'Dopo detergenti e pennelli cade altra polvere: un ultimo giro con l\'aspirapolvere.', run(done){
        seed('crumbs','abitacolo',.8,.5);
        toolsPanel('Strumento', [['stretta','🔧','Bocchetta lunga','Fessure'],['spazzola','🪮','Spazzola morbida','Sedili e plastiche'],['larga','🧹','Bocchetta larga','Moquette']]);
        startTask({zone:'abitacolo', layer:'crumbs', op:'sub', rate:.5, radius:30, tools:['stretta','spazzola','larga'], goal:.93}, ()=>{ Object.keys(st.matsOut).forEach(k=>{ st.matsOut[k] = false; }); redraw(); done(); }); }},
      {name:'Vetri interni', tip:'I <b>vetri</b> si fanno per ultimi: gli altri prodotti schizzano e sporcano. Usa un panno in microfibra dedicato (a nido d\'ape) senza residui di cera o grasso.', run(done){
        seed('film','vetri',.9,.3);
        choice({q:'Come pulisci i vetri interni?', o:[['Detergente per vetri sul panno, poi panno in microfibra pulito e asciutto per lucidare',1,'Giusto: niente aloni e prodotto che non cola sul cruscotto.'],['Detergente spruzzato forte sul vetro e carta di giornale unta',0,'No: cola sulla plancia e lascia aloni.'],['Panno usato prima per le plastiche col prodotto lucidante',0,'No: i residui di silicone rigano il vetro di aloni.'],['Acqua e aceto direttamente sugli schermi',0,'No: aceto e schermi non vanno d\'accordo.']]}, ()=>{
          toolsPanel('Strumento', [['vetro','🧺','Panno vetri pulito + detergente vetri','Passate lunghe'],['plastiche','🧽','Panno delle plastiche','Ha residui lucidanti'],['carta','🧻','Carta ruvida','Riga']]);
          startTask({zone:'vetri', layer:'film', op:'sub', rate:.35, radius:22, tools:['vetro'], wrong:'Serve un panno vetri pulito e il detergente per vetri.', goal:.9}, done); }); }},
      {name:'Protezione antipolvere', tip:'Per tenere lontana la polvere si usa un <b>protettivo antistatico con filtro UV</b>: strato sottile su plastiche, mai sul volante, sui pedali o sui vetri.', run(done){
        choice({q:'Dove e come applichi il protettivo antistatico?', o:[['Sul panno, poi sulle plastiche (plancia, pannelli): strato sottile e uniforme. Non su volante, pedali e vetri',1,'Giusto: protegge dai raggi UV e respinge la polvere senza rendere scivolosi volante e pedali.'],['Spruzzo abbondante anche su volante e pedali per farli brillare',0,'No: volante e pedali diventano scivolosi: è pericoloso.'],['Sui vetri, per farli brillare',0,'No: sui vetri lascia aloni.'],['Sulla moquette, per ripararla dalla polvere',0,'No: sulla moquette macchia e non serve.']]}, ()=>{
          toolsPanel('Strumento', [['guard','🛡️','Protettivo antistatico UV + panno','Plancia e pannelli'],['grasso','🛢️','Grasso lubrificante','Scivoloso'],['lucido','🧴','Lucida scarpe','Macchia']]);
          startTask({zone:(x,y)=>intr.zones.plastiche(x,y)||intr.zones.pannelli(x,y), layer:'guard', op:'add', rate:.4, radius:24, tools:['guard'], wrong:'Serve il protettivo antistatico per interni, in strato sottile.', goal:.9}, done); }); }}
    ];

    /* ---- esecuzione ---- */
    let si = -1;
    const go = i=>{
      if(!alive) return; if(task){ task.cursor = null; } task = null; tapFn = null; si = i;
      if(i>=STEPS.length){ finish(); return; }
      work.classList.add('open');
      stepsEl.innerHTML = STEPS.map((s,k)=>'<span class="'+(k<i?'ok':(k===i?'on':''))+'"><b>'+(k<i?'✓':k+1)+'</b>'+esc(s.name)+'</span>').join('');
      tipEl.innerHTML = '<b>'+(i+1)+' · '+esc(STEPS[i].name)+'</b><span>'+STEPS[i].tip+'</span>'; setBar(0); redraw();
      STEPS[i].run(()=>go(i+1));
    };
    function finish(){ work.classList.add('open');
      const stars = Math.max(1, 3 - (mistakes>=8 ? 2 : mistakes>=4 ? 1 : 0)); setBar(1); redraw();
      if(hooks && hooks.save) hooks.save(stars);
      stepsEl.innerHTML = STEPS.map(s=>'<span class="ok"><b>✓</b>'+esc(s.name)+'</span>').join('');
      const VER = LAB.state.mode==='verifica', VS = LAB.verScore(mistakes);
      tipEl.innerHTML = '<b>Lavoro finito!</b><span>'+(VS.pct+'% · '+VS.n+' stelle su 5')+'</span>';
      body.innerHTML = '<h3>Risultato</h3>'+VS.html+(VER ? '' : '<p class="gm-note">Errori: <b>'+mistakes+'</b></p>')+LAB.errListHtml()+'<button class="gm-go" data-a="again" type="button">RIGIOCA</button><button class="gm-go alt" data-a="menu" type="button">TORNA AL MENÙ</button>';
      body.querySelector('[data-a=again]').onclick = ()=>{ exit(); G2.playDetailing(cx, which, hooks); };
      body.querySelector('[data-a=menu]').onclick = exit;
      LAB.finishScreen(exit);
    }
    function exit(){ if(!alive) return; alive = false; cancelAnimationFrame(raf); ov.remove(); if(hooks && hooks.afterExit) hooks.afterExit(); }
    ov.querySelector('.gm-exit').onclick = exit;
    redraw(); if(POOL && LAB.preQuiz) LAB.preQuiz(POOL, ov, 6, m=>{ mistakes += m; go(0); }); else go(0);
  };
})();
