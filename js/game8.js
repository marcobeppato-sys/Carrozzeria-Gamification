/* ===== GAME 8: MASCHERATURA 3D (pulisci, scegli gli strumenti, nastro e carta sul pezzo, stacca il nastro) ===== */
(function(){
  const LAB = window.LAB, G2 = LAB.g2, esc = s=>String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const TOOLS = {
    fine:['fine','🟩','Nastro fine-line 3-6 mm','Curve, angoli, dettagli'],
    nastro:['nastro','🟨','Nastro di carta 19-25 mm','Bordi dritti, fissare la carta'],
    largo:['largo','🟧','Nastro largo 36-48 mm','Grandi superfici, teli e carta'],
    foam:['foam','🟦','Nastro in gommapiuma 13-21 mm','Fessure, battute, interni porta'],
    carta:['carta','📰','Carta da mascheratura','Grandi superfici (col nastro)'],
    imballo:['imballo','📦','Nastro da imballo','Lascia colla'],
    giornale:['giornale','🗞️','Giornale','Inchiostro e polvere']};
  const COL = {nastro:'#cdb27a', carta:'#f6f3ec', fine:'#7fd66a', largo:'#e8a24a', foam:'#4f8fe0'};
  const WHY = 'Per mascherare servono nastro e carta da mascheratura: il nastro da imballo e il giornale lasciano colla e inchiostro.';
  const EDGE0 = 0;

  /* ---------- il nastro si fa scorrere col dito lungo il percorso: troppo veloce e si strappa ---------- */
  const LIMIT = {fine:.6, nastro:.8, largo:.9, foam:.7, carta:.85};   // m/s sul pezzo
  const WIDTH = {fine:.016, nastro:.03, largo:.05, foam:.03, carta:.085};
  const PEEL_LIMIT = .7;
  const rect = (t0,s0,t1,s1)=>[[t0,s0],[t1,s0],[t1,s1],[t0,s1],[t0,s0]];
  const line = (t0,s0,t1,s1)=>[[t0,s0],[t1,s1]];
  const curve = (p0,c,p1)=>{ const o = []; for(let k=0;k<=8;k++){ const u = k/8; o.push([(1-u)*(1-u)*p0[0]+2*u*(1-u)*c[0]+u*u*p1[0], (1-u)*(1-u)*p0[1]+2*u*(1-u)*c[1]+u*u*p1[1]]); } return o; };
  const PATH = {
    edges:()=>[line(.2,.93,.8,.93), line(.94,.8,.94,.2), line(.8,.07,.2,.07), line(.06,.2,.06,.8)],
    curves:()=>[curve([.06,.8],[.06,.93],[.2,.93]), curve([.8,.93],[.94,.93],[.94,.8]), curve([.94,.2],[.94,.07],[.8,.07]), curve([.2,.07],[.06,.07],[.06,.2])],
    gaps:()=>[line(.12,.25,.12,.75), line(.88,.25,.88,.75)],
    paper:()=>[line(.2,.82,.8,.82), line(.8,.18,.2,.18)],
    fix:()=>[line(.2,.9,.8,.9), line(.8,.1,.2,.1)],
    near:()=>[line(.2,.7,.8,.7)], low:()=>[line(.8,.3,.2,.3)]
  };
  /* piccoli elementi da bordare: la maniglia è quella vera, gli altri sono oggetti messi nei punti dove stanno */
  const ELEMS = {
    door:[{k:'jet', n:'Serratura', t:.42, s:.52, r:.022}], rdoor:[{k:'jet', n:'Serratura', t:.42, s:.52, r:.022}],
    fender:[{k:'lamp', n:'Indicatore laterale', t:.5, s:.55, r:.035}, {k:'badge', n:'Logo', t:.72, s:.72, r:.04}],
    rear:[{k:'badge', n:'Sportello carburante', t:.5, s:.65, r:.07}, {k:'badge', n:'Logo', t:.78, s:.5, r:.04}],
    hood:[{k:'jet', n:'Ugello lavavetri', t:.3, s:.5, r:.025}, {k:'jet', n:'Ugello lavavetri', t:.7, s:.5, r:.025}, {k:'badge', n:'Logo', t:.5, s:.85, r:.05}],
    roof:[{k:'badge', n:'Base antenna', t:.5, s:.12, r:.05}],
    bumperF:[{k:'sensor', n:'Sensore', t:.3, s:.42, r:.03}, {k:'sensor', n:'Sensore', t:.43, s:.42, r:.03}, {k:'sensor', n:'Sensore', t:.57, s:.42, r:.03}, {k:'sensor', n:'Sensore', t:.7, s:.42, r:.03}, {k:'lamp', n:'Fendinebbia', t:.12, s:.3, r:.04}, {k:'lamp', n:'Fendinebbia', t:.88, s:.3, r:.04}],
    bumperR:[{k:'sensor', n:'Sensore', t:.3, s:.42, r:.03}, {k:'sensor', n:'Sensore', t:.43, s:.42, r:.03}, {k:'sensor', n:'Sensore', t:.57, s:.42, r:.03}, {k:'sensor', n:'Sensore', t:.7, s:.42, r:.03}, {k:'badge', n:'Portatarga', t:.5, s:.2, r:.07}]
  };
  const loop = (ca, cb, ha, hb)=>{ const o = []; for(let k=0;k<=24;k++){ const an = k/24*Math.PI*2, e = 5, c = Math.cos(an), sn = Math.sin(an); o.push([ca+ha*Math.sign(c)*Math.pow(Math.abs(c),2/e), cb+hb*Math.sign(sn)*Math.pow(Math.abs(sn),2/e)]); } return o; };   // rettangolo smussato

  G2.playMasking = function(cx, part, lvInfo, hooks){
    const {CLIP} = cx, lvl = (hooks && hooks.lvl) | 0, part0 = part.replace(/_l$/,''), left = /_l$/.test(part);
    window.__dbgOn = /[?&](facile|wtest)\b/.test(location.search);
    const strips = [];   // ogni nastro posato: {items:[{L,i,p}], off:false}
    const tool = k=>TOOLS[k];

    /* nastro che scorre: path = lista di percorsi in coordinate (t,s) 0..1 sul pezzo; elems = piccoli elementi da bordare */
    const maskStep = (name, tip, paths, okTools, what, opt)=>({name, tip, layout:'full', enter(S){
      opt = opt||{}; const TL = (opt.tools||['nastro','carta','imballo']).map(k=>TOOLS[k]), WY = opt.why||{};
      const w = S.w, ext = w.frame.ext, fr = w.frame; let cur = null, alive = true;
      S.html('<h3>Cosa usi?</h3><div class="det-tools">'+TL.map(([id,em,nm,ds])=>'<button type="button" data-id="'+id+'" aria-pressed="false"><b>'+em+'</b><span>'+esc(nm)+'<small>'+esc(ds)+'</small></span></button>').join('')+'</div><p class="gm-note">Scegli il nastro, poi <b>tieni premuto</b> sul <b>punto verde</b> e fallo scorrere piano lungo la linea gialla. Se vai troppo veloce il nastro si strappa: riprendi da dove si è rotto.</p><p class="gm-fb"></p>');
      S.panel.querySelectorAll('.det-tools button').forEach(b=>b.onclick = ()=>{ cur = b.dataset.id; S.panel.querySelectorAll('.det-tools button').forEach(x=>x.setAttribute('aria-pressed', String(x===b)));
        const f = S.panel.querySelector('.gm-fb'); if(okTools.includes(cur)){ f.className = 'gm-fb ok'; f.textContent = 'Strumento giusto. Fallo scorrere sulla linea gialla.'; setTimeout(()=>S.closePanel && S.closePanel(), 500); } else { const m = WY[cur]||WHY; S.mistake(m); f.className = 'gm-fb bad'; f.textContent = m; } });
      /* griglia della superficie, per agganciare i percorsi al pezzo */
      const grid = [], st = .03;
      for(let a=-ext.u; a<=ext.u; a+=st) for(let b=-ext.v; b<=ext.v; b+=st){ const sp = w.surface(a, b); if(sp) grid.push({a, b, sp}); }
      let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; grid.forEach(q=>{ a0 = Math.min(a0,q.a); a1 = Math.max(a1,q.a); b0 = Math.min(b0,q.b); b1 = Math.max(b1,q.b); });
      const ab = (p)=>{ const dx = p.x-fr.center.x, dy = p.y-fr.center.y, dz = p.z-fr.center.z; return [dx*fr.u.x+dy*fr.u.y+dz*fr.u.z, dx*fr.v.x+dy*fr.v.y+dz*fr.v.z]; };
      const surfAt = (a,b)=>{ const sp = w.surface(a,b); if(sp) return sp; let best = null, bd = 1e9; grid.forEach(q=>{ const d = (q.a-a)*(q.a-a)+(q.b-b)*(q.b-b); if(d<bd){ bd = d; best = q.sp; } }); return best; };
      const NA = t=>a0+t*(a1-a0), NB = s=>b0+s*(b1-b0);
      /* elementi da bordare: oggetti visibili sul pezzo e contorno da seguire */
      let polys = paths ? paths() : [];
      const extra = [], labels = [];
      if(opt.elems){
        const list = ELEMS[part0] || [];
        let hb = w.box && (part0==='door' ? w.box('handle'+(left?'_l':'')) : part0==='rdoor' ? w.box('rhandle'+(left?'_l':'')) : null);
        if(!hb && (part0==='door' || part0==='rdoor') && w.bounds){   // l'auto non ha la maniglia come pezzo: la metto dove sta davvero, in alto verso il bordo posteriore
          const bd = w.bounds(), xo = Math.abs(bd.min[0])>Math.abs(bd.max[0]) ? bd.min[0] : bd.max[0], yh = bd.min[1]+(bd.max[1]-bd.min[1])*.74, zh = bd.min[2]+(bd.max[2]-bd.min[2])*.2;
          hb = {min:[xo-.01, yh-.02, zh-.08], max:[xo+.01, yh+.02, zh+.08]}; }
        if(hb){ let am = 1e9, aM = -1e9, bm = 1e9, bM = -1e9; for(const x of [hb.min[0],hb.max[0]]) for(const y of [hb.min[1],hb.max[1]]) for(const z of [hb.min[2],hb.max[2]]){ const [aa,bb] = ab({x,y,z}); am = Math.min(am,aa); aM = Math.max(aM,aa); bm = Math.min(bm,bb); bM = Math.max(bM,bb); }
          const ha = .12, hbb = .05, ca = Math.min(a1-ha-.02, Math.max(a0+ha+.02, (am+aM)/2)), cb = Math.min(b1-(b1-b0)*.24, Math.max(b0+(b1-b0)*.3, (bm+bM)/2));
          polys.push({abLoop:loop(ca, cb, ha, hbb), name:'Maniglia', ca, cb}); const hs = surfAt(ca, cb); if(hs) if(!w.__handle) w.__handle = w.bolt({kind:'doorhandle', point:[hs.point.x+hs.normal.x*.004, hs.point.y+hs.normal.y*.004, hs.point.z+hs.normal.z*.004], axis:[hs.normal.x, hs.normal.y, hs.normal.z], along:[0,0,1], size:.17, color:cx.paint.color, ring:false}); }
        list.forEach(e=>{ if((e.n==='Serratura') && !hb) return; const a = e.n==='Serratura' && hb ? (polys.find(p=>p.name==='Maniglia').ca + .0) : NA(e.t), b = e.n==='Serratura' && hb ? (polys.find(p=>p.name==='Maniglia').cb - .13) : NB(e.s);
          const sp = surfAt(a, b); if(!sp) return; const q = ab(sp.point);
          extra.push(w.bolt({kind:e.n==='Serratura' ? 'lock' : e.k, point:[sp.point.x+sp.normal.x*.012, sp.point.y+sp.normal.y*.012, sp.point.z+sp.normal.z*.012], axis:[sp.normal.x, sp.normal.y, sp.normal.z], size:e.r*(e.k==='badge'?.75:1.15), ring:false}));
          polys.push({abLoop:loop(q[0], q[1], e.r+.03, e.r+.03), name:e.n, ca:q[0], cb:q[1], p:sp.point}); });
      }
      /* campioni del percorso */
      const samples = [], stripsDef = [];
      polys.forEach(pl=>{
        const pts = pl.abLoop ? pl.abLoop : pl.map(p=>[NA(p[0]), NB(p[1])]), seq = [];
        for(let k=0;k<pts.length-1;k++){ const A = pts[k], B2 = pts[k+1], L = Math.hypot(B2[0]-A[0], B2[1]-A[1]), n = Math.max(1, Math.ceil(L/.012)); for(let m=0;m<n;m++){ const u = m/n, sp = surfAt(A[0]+(B2[0]-A[0])*u, A[1]+(B2[1]-A[1])*u); if(!sp) continue; const prev = seq[seq.length-1]; if(prev && prev.p.distanceTo(sp.point)<.004) continue; seq.push({p:sp.point, n:sp.normal}); } }
        if(seq.length>1){ stripsDef.push(seq); seq.forEach(s=>samples.push({p:s.p, n:s.n, cov:false, g:-1})); }
      });
      const guide = w.dots(Math.max(300, samples.length*2+60), '#ffd60a', .017), warn = w.dots(900, '#ff3b30', .035), starts = w.dots(60, '#34c759', .06);
      samples.forEach(s=>{ s.g = guide.add(s.p, s.n, LAB.state.mode==='verifica' ? .0 : .9); });
      { let o = 0; stripsDef.forEach(seq=>{ const f = samples[o], l = samples[o+seq.length-1]; starts.add(f.p, f.n, .95); if(!(seq[0].p.distanceTo(seq[seq.length-1].p)<.05)) starts.add(l.p, l.n, .55, '#8fe3a3'); o += seq.length; }); }
      /* etichette dei piccoli elementi */
      const ui = document.createElement('div'); ui.className = 'sm-ui'; (w.canvas.closest('.gm-stage')||document.body).appendChild(ui);
      if(opt.elems){ polys.filter(p=>p.name).forEach(p=>{ const d = document.createElement('div'); d.className = 'mk-lab'; d.textContent = p.name; ui.appendChild(d); labels.push({d, p}); });
        const place = ()=>{ if(!alive) return; const stg = ui.getBoundingClientRect(); labels.forEach(l=>{ const P = l.p.p || (()=>{ const sp = surfAt(l.p.ca, l.p.cb); return sp ? sp.point : null; })(); if(!P){ l.d.style.display = 'none'; return; } const q = w.project([P.x,P.y,P.z]); l.d.style.left = (q.x-stg.left)+'px'; l.d.style.top = (q.y-stg.top-30)+'px'; l.d.style.display = q.behind ? 'none' : ''; }); setTimeout(place, 120); };
        place(); }
      const cells = new Map(), key = (x,y,z)=>Math.floor(x/.05)+','+Math.floor(y/.05)+','+Math.floor(z/.05);
      samples.forEach((s,i)=>{ const k = key(s.p.x,s.p.y,s.p.z); (cells.get(k)||cells.set(k,[]).get(k)).push(i); });
      const nearIdx = (p, R)=>{ const out = [], cx0 = Math.floor(p.x/.05), cy0 = Math.floor(p.y/.05), cz0 = Math.floor(p.z/.05);
        for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) for(let k=-1;k<=1;k++){ const c = cells.get((cx0+i)+','+(cy0+j)+','+(cz0+k)); if(c) c.forEach(ix=>{ if(samples[ix].p.distanceTo(p)<R) out.push(ix); }); } return out; };
      const total = samples.length || 1; let covered = 0, over = 0, fin = false, lastW = 0, last = null, strip = null, broken = null, fast = 0, torn = 0; const layers = {};
      const layerOf = k=>layers[k] || (layers[k] = w.dots(7000, COL[k]||COL.nastro, WIDTH[k]||.03));
      const say = (t, cls)=>{ const f = S.panel.querySelector('.gm-fb'); if(f){ f.className = 'gm-fb '+(cls||''); f.textContent = t; } };
      /* il nastro è una fascia che avanza uniforme lungo il percorso: non colora l'area sotto il dito */
      const T = []; { let o = 0; stripsDef.forEach(seq=>{ T.push({a:o, n:seq.length, prog:-1, dir:1, done:false}); o += seq.length; }); }
      const TOL = .09, OFF = .11; let actT = null, brokenT = null, offN = 0, lastOff = 0;
      const headP = t=>samples[t.a+t.prog].p;
      const lay = (t, i2, key)=>{ const sm = samples[i2], prev = t.prog>=0 ? samples[t.a+t.prog].p : null, L = layerOf(key);
        const pts = []; if(prev && prev!==sm.p){ const dd = prev.distanceTo(sm.p), n = Math.max(1, Math.ceil(dd/.004)); for(let q=1;q<=n;q++) pts.push(prev.clone().lerp(sm.p, q/n)); } else pts.push(sm.p.clone());
        pts.forEach(pp=>{ const ix = L.add(pp, sm.n, .97); if(ix>=0 && strip) strip.items.push({L, i:ix, p:pp}); });
        if(!sm.cov){ sm.cov = true; covered++; guide.setAlpha(sm.g, 0); } };
      const tear = (p)=>{ broken = {p:p.clone()}; torn++; S.mistake('Nastro strappato: vai più piano. Premi sul punto rosso e riprendi da dove si è rotto.');
        const sp = w.surface.apply(null, ab(p)); if(sp){ broken.m = warn.add(sp.point, sp.normal, 1, '#ff3b30'); for(let k=0;k<9;k++){ const a = Math.random()*6.28, rr = .01+Math.random()*.02, s2 = w.surface.apply(null, [ab(p)[0]+Math.cos(a)*rr, ab(p)[1]+Math.sin(a)*rr]); if(s2) warn.add(s2.point, s2.normal, .9, '#ff7a6b'); } }
        say('Nastro strappato! Premi sul punto rosso e riprendi da lì.', 'bad'); };
      S.setMove((h,e)=>{
        const now = performance.now(), dn = !e || e.type==='pointerdown';
        if(!cur){ if(now-lastW>1500){ lastW = now; LAB.errFlash('Scegli prima il nastro nel pannello (🧰 Pannello).'); S.panelOpen && S.panelOpen(); } return; }
        if(!okTools.includes(cur)){ if(now-lastW>1800){ lastW = now; S.mistake(WY[cur]||WHY); } return; }
        const key2 = cur, P = h.point;
        if(broken){ if(dn && broken.p.distanceTo(P)<.12){ if(broken.m!=null) warn.setAlpha(broken.m, 0); broken = null; actT = brokenT; strip = {items:[], off:false}; strips.push(strip); last = {p:P.clone(), t:now}; fast = 0; say('Riprendi: fai scorrere piano il nastro.', 'ok'); } return; }
        if(dn || !actT){
          let best = null, bd = .12;
          T.forEach(t=>{ if(t.done) return; if(t.prog<0){ const d1 = samples[t.a].p.distanceTo(P), d2 = samples[t.a+t.n-1].p.distanceTo(P); if(d1<bd){ bd = d1; best = [t, 1, 0]; } if(d2<bd){ bd = d2; best = [t, -1, t.n-1]; } } else { const d = headP(t).distanceTo(P); if(d<bd){ bd = d; best = [t, t.dir, null]; } } });
          if(best){ actT = best[0]; if(actT.prog<0){ actT.dir = best[1]; strip = {items:[], off:false}; strips.push(strip); lay(actT, actT.a+best[2], key2); actT.prog = best[2]; } else { strip = {items:[], off:false}; strips.push(strip); } last = {p:P.clone(), t:now}; fast = 0; offN = 0; }
          else if(now-lastW>1600){ lastW = now; say('Appoggia il dito su un punto verde, all\'inizio della linea gialla.', 'bad'); }
          return; }
        const d = last.p.distanceTo(P), dt = now-last.t; if(d<.004 || dt<=0) return;
        const sp = d/dt*1000, lim = window.__tapeLimit || ((G2.easy&&!window.__hard) ? 99 : LIMIT[cur]||1.2);
        if(sp>lim){ fast++; if(fast>=2){ tear(headP(actT)); brokenT = actT; actT = null; return; } } else fast = 0;
        last = {p:P.clone(), t:now};
        /* il nastro avanza fino al punto del percorso più vicino al dito (solo in avanti) */
        let bi = -1, bd2 = 1e9; const t = actT;
        for(let q=1;q<=40;q++){ const pr = t.prog+t.dir*q; if(pr<0 || pr>=t.n) break; const dd = samples[t.a+pr].p.distanceTo(P); if(dd<bd2){ bd2 = dd; bi = pr; } }
        if(bi>=0 && bd2<TOL){ offN = 0; const dir = t.dir; for(let pr=t.prog+dir; dir>0 ? pr<=bi : pr>=bi; pr+=dir){ lay(t, t.a+pr, key2); t.prog = pr; }
          if(t.prog===0 || t.prog===t.n-1){ t.done = true; actT = null; } }
        else if(bd2>OFF){ offN++; if(offN>=3 && now-lastOff>1500){ offN = 0; lastOff = now; S.mistake('Sei uscito dalla linea gialla: riporta il dito sul nastro e seguila.'); } } else offN = Math.max(0, offN-1);
        const p = covered/total; S.progress(p);
        if(p>=((G2.easy&&!window.__hard)?.1:.96) && !fin){ fin = true; alive = false; S.setMove(null); guide.remove(); warn.remove(); starts.remove(); ui.remove(); extra.forEach(x=>{ try{ x.remove(); }catch(_){} }); const f = S.panel.querySelector('.gm-fb'); if(f){ f.className = 'gm-fb ok'; f.textContent = 'Fatto: '+what+' mascherato.'; } setTimeout(()=>S.next(), 700); }
      });
      if(window.__dbgOn){ window.__mk = {S, w, hasHandle:()=>polys.some(p=>p.name==='Maniglia'), samples, strips, stripsDef, get covered(){ return covered; }, total, get torn(){ return torn; }, get broken(){ return broken; }, ab}; }
      this.leave = ()=>{ alive = false; try{ guide.remove(); warn.remove(); starts.remove(); }catch(_){} ui.remove(); extra.forEach(x=>{ try{ x.remove(); }catch(_){} }); };
    }});

    /* ---------- si toglie il nastro: da un'estremità, piano; se strappi si rompe e riprendi da lì ---------- */
    const removeStep = {name:'Stacca il nastro', tip:'Dopo la verniciatura, a vernice <b>semiasciutta</b>, si toglie il nastro: <b>piano</b>, tirando indietro a circa <b>45°</b>, partendo da un\'estremità.', layout:'full', enter(S){
      S.html('<h3>Vernice semiasciutta: togli il nastro</h3><p class="gm-note">Tieni premuto su un\'<b>estremità del nastro</b> (punto verde) e passa il dito lungo il nastro per staccarlo, <b>piano</b>. Se vai troppo veloce il nastro si strappa: riprendi da dove si è rotto.</p><p class="gm-fb"></p>');
      const w = S.w, list = strips.filter(s=>s.items.length>1), total = list.reduce((a,s)=>a+s.items.length,0) || 1; let gone = 0, fin = false, act = null, last = null, fast = 0, lastW = 0, torn = 0;
      list.forEach(s=>{ s.lo = 0; s.hi = s.items.length-1; });
      const mk = w.dots(400, '#34c759', .06), warn = w.dots(600, '#ff3b30', .04);
      const sp0 = it=>{ const q = it.L.pos(it.i); return q; };
      list.forEach(s=>{ s.mL = mk.add(sp0(s.items[0]), {x:0,y:1,z:0}, .95); s.mH = mk.add(sp0(s.items[s.items.length-1]), {x:0,y:1,z:0}, .95); });
      const say = (t, cls)=>{ const f = S.panel.querySelector('.gm-fb'); if(f){ f.className = 'gm-fb '+(cls||''); f.textContent = t; } };
      const peel = (s, side, idx)=>{ if(side==='lo'){ for(let k=s.lo;k<=idx;k++){ s.items[k].L.setAlpha(s.items[k].i, 0); gone++; } s.lo = idx+1; } else { for(let k=s.hi;k>=idx;k--){ s.items[k].L.setAlpha(s.items[k].i, 0); gone++; } s.hi = idx-1; } };
      S.setMove((h,e)=>{
        const now = performance.now(), dn = !e || e.type==='pointerdown'; window.__lastH = {p:[h.point.x,h.point.y,h.point.z], dn};
        if(act && act.torn){ const s = act.s, fr = act.side==='lo' ? s.items[s.lo] : s.items[s.hi]; if(dn && fr && sp0(fr).distanceTo(h.point)<.1){ act.torn = false; if(act.mm!=null) warn.setAlpha(act.mm, 0); last = null; fast = 0; say('Riprendi: stacca piano.', 'ok'); } else return; }
        const lim = window.__tapeLimit ? window.__tapeLimit*.8 : ((G2.easy&&!window.__hard) ? 99 : PEEL_LIMIT);
        if(dn || !last){ last = {p:h.point.clone(), t:now}; act = null;
          let best = null, bd = .09; list.forEach(s=>{ if(s.lo>s.hi) return; const a = sp0(s.items[s.lo]).distanceTo(h.point), b2 = sp0(s.items[s.hi]).distanceTo(h.point); if(a<bd){ bd = a; best = {s, side:'lo'}; } if(b2<bd){ bd = b2; best = {s, side:'hi'}; } });
          if(best){ act = best; best.s['m'+(best.side==='lo'?'L':'H')]!=null && mk.setAlpha(best.s['m'+(best.side==='lo'?'L':'H')], 0); }
          else if(now-lastW>1600){ lastW = now; say('Parti da un\'estremità del nastro (punto verde).', 'bad'); }
          return; }
        if(!act) return;
        const d = last.p.distanceTo(h.point), dt = now-last.t; if(d<.004 || dt<=0) return;
        const sp = d/dt*1000; if(sp>lim){ fast++; if(fast>=2){ act.torn = true; torn++; S.mistake('Troppo veloce: il nastro si strappa e lascia un pezzo attaccato.'); const s = act.s, fr = act.side==='lo' ? s.items[s.lo] : s.items[s.hi]; act.mm = warn.add(sp0(fr), {x:0,y:1,z:0}, 1, '#ff3b30'); for(let k=0;k<7;k++){ const q = sp0(fr).clone(); q.x += (Math.random()-.5)*.04; q.y += (Math.random()-.5)*.04; q.z += (Math.random()-.5)*.04; warn.add(q, {x:0,y:1,z:0}, .9, '#ff7a6b'); } say('Nastro strappato! Premi sul punto rosso e riprendi da lì.', 'bad'); return; } } else fast = 0;
        last = {p:h.point.clone(), t:now};
        const s = act.s; let idx = -1, bd = .06;
        for(let k=s.lo;k<=s.hi;k++){ const dd = sp0(s.items[k]).distanceTo(h.point); if(dd<bd){ bd = dd; idx = k; } }
        if(idx>=0){ if(act.side==='lo' && idx>=s.lo) peel(s,'lo',idx); else if(act.side==='hi' && idx<=s.hi) peel(s,'hi',idx); }
        const p = gone/total; S.progress(p);
        if(p>=((G2.easy&&!window.__hard)?.1:.9) && !fin){ fin = true; S.setMove(null); strips.forEach(q=>q.items.forEach(it=>it.L.setAlpha(it.i, 0))); mk.remove(); warn.remove(); setTimeout(()=>S.next(), 500); }
      });
      if(window.__dbgOn) window.__rm = {S, list, get act(){ return act ? {side:act.side, torn:!!act.torn} : null; }, get fast(){ return fast; }, get lim(){ return window.__tapeLimit; }, get gone(){ return gone; }, total, get torn(){ return torn; }};
      this.leave = ()=>{ try{ mk.remove(); warn.remove(); }catch(_){} };
    }};

    const clean = {name:'Pulisci', tip:'Prima del nastro il pezzo va <b>lavato, asciugato e sgrassato</b>: il nastro non tiene sullo sporco. Ci sono i <b>DPI</b>: guanti e occhiali.', layout:'wide', enter(S){
      S.wipe({title:'Sgrassa il pezzo', hint:'Tieni premuto e passa il panno con lo sgrassante su tutto il pezzo.', color:'#9a8d6c'}, ()=>S.next()); }};

    /* carta e film sulle zone vicine: un riquadro per zona, attorno al pezzo, senza sovrapporre nulla */
    const coverStep = lv=>({name:'Copri le zone vicine', tip:'Finiti i bordi, si coprono le <b>grandi superfici</b> vicine con <b>carta o film da mascheratura</b>, fissati sul nastro già messo, senza lasciare angoli scoperti.', layout:'full', enter(S){
      const w = S.w; let tool = null, done = 0, alive = true, fin = false;
      const Z = [['top','Vetri'],['left','Pannello a sinistra'],['right','Pannello a destra']].concat(lv>=2 ? [['bottom','Cerchi e gomme']] : []);
      const TL = [['carta','📰','Carta o film da mascheratura','Fissati con il nastro'],['giornale','🗞️','Giornale','Inchiostro e polvere'],['straccio','🧻','Stracci appoggiati','Lasciano pelucchi']];
      S.html('<h3>Con cosa copri?</h3><div class="det-tools">'+TL.map(([id,em,nm,ds])=>'<button type="button" data-id="'+id+'" aria-pressed="false"><b>'+em+'</b><span>'+esc(nm)+'<small>'+esc(ds)+'</small></span></button>').join('')+'</div><p class="gm-note">Scegli il materiale, poi <b>tocca ogni riquadro tratteggiato</b> per coprirlo.</p><p class="gm-fb"></p>');
      const say = (t, cls)=>{ const f = S.panel.querySelector('.gm-fb'); if(f){ f.className = 'gm-fb '+(cls||''); f.textContent = t; } };
      S.panel.querySelectorAll('.det-tools button').forEach(b=>b.onclick = ()=>{ tool = b.dataset.id; S.panel.querySelectorAll('.det-tools button').forEach(x=>x.setAttribute('aria-pressed', String(x===b)));
        if(tool==='carta'){ say('Giusto. Ora tocca i riquadri.', 'ok'); setTimeout(()=>S.closePanel && S.closePanel(), 500); } else { const m = tool==='giornale' ? 'Il giornale lascia inchiostro e lascia passare la vernice.' : 'Gli stracci si muovono e lasciano pelucchi sulla vernice fresca.'; S.mistake(m); say(m, 'bad'); } });
      const stage = w.canvas.closest('.gm-stage')||document.body, ui = document.createElement('div'); ui.className = 'sm-ui'; stage.appendChild(ui);
      const boxes = Z.map(([side,nm])=>{ const d = document.createElement('button'); d.type = 'button'; d.className = 'mk-cover'; d.dataset.side = side; d.innerHTML = '<b>'+esc(nm)+'</b>'; ui.appendChild(d);
        d.onclick = ()=>{ if(fin || d.classList.contains('on')) return; if(tool!=='carta'){ S.mistake('Scegli prima carta o film da mascheratura nel pannello.'); S.panelOpen && S.panelOpen(); return; }
          d.classList.add('on'); done++; S.progress(done/boxes.length); if(done>=boxes.length){ fin = true; say('Zone vicine coperte.', 'ok'); setTimeout(()=>S.next(), 900); } }; return d; });
      const ext = w.frame.ext, pts = []; for(let a=-ext.u; a<=ext.u; a+=ext.u/12) for(let b=-ext.v; b<=ext.v; b+=ext.v/10){ const sp = w.surface(a,b); if(sp) pts.push(sp.point); }
      const place = ()=>{ if(!alive) return; const R = ui.getBoundingClientRect(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; pts.forEach(P=>{ const q = w.project([P.x,P.y,P.z]); x0 = Math.min(x0,q.x-R.left); x1 = Math.max(x1,q.x-R.left); y0 = Math.min(y0,q.y-R.top); y1 = Math.max(y1,q.y-R.top); });
        const g = 6, sw = Math.max(70, Math.min(150, Math.min(x0, R.width-x1)-g-8)), sh = lim=>Math.max(44, Math.min(90, lim));
        boxes.forEach(d=>{ const k = d.dataset.side; let l, t, wd, h;
          if(k==='left'){ l = x0-g-sw; t = y0; wd = sw; h = y1-y0; } else if(k==='right'){ l = x1+g; t = y0; wd = sw; h = y1-y0; }
          else { wd = x1-x0; l = x0; h = sh(k==='top' ? y0-g-58 : R.height-y1-g-8); t = k==='top' ? y0-g-h : y1+g; }
          Object.assign(d.style, {left:Math.max(2,l)+'px', top:Math.max(2,t)+'px', width:wd+'px', height:h+'px'}); });
        setTimeout(place, 150); };
      place();
      this.leave = ()=>{ alive = false; ui.remove(); };
    }});

    const kit = ()=>G2.stepKit || {};
    const check = ()=>kit().pickStep({name:'Controllo finale', tip:'Prima di verniciare si <b>controlla tutto il lavoro</b>: un varco costa un\'intera ripassata.', q:'Prima di entrare in cabina, come controlli la mascheratura?', opts:[
      ['Passo il dito lungo i bordi: nastro ben premuto, nessun varco, carta fissata e senza pieghe', 1, 'Giusto: un bordo non premuto lascia entrare vernice e crea la riga di vernice sotto il nastro.'],
      ['Guardo solo da lontano: se sembra a posto, entro in cabina', 0, 'No: i varchi piccoli si vedono solo da vicino e dopo la verniciatura è tardi.'],
      ['Aggiungo altra carta sopra, anche dove non serve, per sicurezza', 0, 'No: troppa carta fa pieghe e peso; si controlla, non si copre a caso.'],
      ['Soffio con la pistola ad aria sui bordi per farli aderire', 0, 'No: l\'aria solleva il nastro e porta polvere sul pezzo.']]});
    const steps = [clean];
    if((ELEMS[part0]||[]).length) steps.push(maskStep('Elementi da bordare', 'Maniglia, serratura, sensori, ugelli e loghi si mascherano con il <b>nastro fine-line 3-6 mm</b>, <b>bordando</b> tutto il contorno: lasciarli scoperti li sporca di vernice. Cerca i nomi sul pezzo.', null, ['fine'], 'gli elementi', {elems:true, tools:['fine','nastro','largo','imballo'], why:{
      nastro:'Il nastro da 19-25 mm sul contorno di un dettaglio piccolo fa pieghe e lascia varchi.',
      largo:'Troppo largo: copre anche la zona da verniciare attorno all\'elemento.',
      imballo:'Il nastro da imballo lascia colla sull\'elemento e sulla vernice.'}}));
    steps.push(maskStep('Fessure e battute', 'Nelle fessure e nelle battute si usa il <b>nastro in gommapiuma</b>: sigilla e ammorbidisce la riga di vernice.', PATH.gaps, ['foam'], 'le fessure', {tools:['foam','nastro','imballo'], why:{
        nastro:'Il nastro piatto nelle fessure lascia una riga dura di vernice: serve la gommapiuma, che ammorbidisce il bordo.',
        imballo:'Il nastro da imballo lascia colla e non sigilla la fessura.'}}));
    steps.push(maskStep('Bordi e guarnizioni', 'Sui bordi dritti serve il <b>nastro di carta da 19-25 mm</b>: lo fai scorrere piano lungo la linea e copre bene la guarnizione.', PATH.edges, ['nastro'], 'i bordi', {tools:['fine','nastro','largo','imballo'], why:{
        fine:'Il fine-line (3-6 mm) è per linee nitide e curve: su un bordo lungo e dritto non copre abbastanza.',
        largo:'Troppo largo: sul bordo non segue la linea e copre anche la zona da verniciare.',
        imballo:'Il nastro da imballo lascia colla e si stacca male dalla vernice.'}}));
    if(lvl>=1) steps.push(coverStep(lvl));
    steps.push(check());
    steps.push(removeStep);

    return G2.shell(cx, {pool:'mascheratura', nq:6, title:LAB.viewer3d.heroName(part), sub:'Mascheratura · '+lvInfo.n, workLabel:'🟨 Maschera', part, zoom:1, clip:CLIP[part0]||null,
      also: part0==='door' ? ['handle'+(part.endsWith('_l')?'_l':'')] : part0==='rdoor' ? ['rhandle'+(part.endsWith('_l')?'_l':'')] : [], steps, paint:{...cx.paint},
      onFinish:(stars)=>{ hooks && hooks.save && hooks.save(stars); }, again:()=>hooks && hooks.again && hooks.again()});
  };
})();
