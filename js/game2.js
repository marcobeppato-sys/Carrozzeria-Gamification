/* ===== GAME 2: DPI, panno da passare, guscio generico di lavoro, verniciatura ===== */
(function(){
  const LAB = window.LAB, esc = s=>String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  /* frase di chiusura a caso al termine di ogni lavoro completo */
  const PRAISE = ['Hai terminato. Gran bel lavoro!','Lavoro completato: sei stato preciso!','Ottimo lavoro, da vero professionista!','Fatto! Questa sì che è qualità.','Complimenti, hai portato a termine tutto il ciclo!','Bravo! Un lavoro fatto a regola d\'arte.','Missione compiuta: l\'auto ringrazia!','Che precisione! Lavoro finito alla grande.','Eccellente, un risultato da carrozziere esperto!','Ce l\'hai fatta: lavoro concluso con successo!','Splendido! Ogni passaggio al posto giusto.','Hai finito. Mani d\'oro!','Perfetto, il cliente sarà contento!','Grande! Dalla prima all\'ultima fase, tutto in ordine.','Bel colpo: lavoro terminato e fatto bene!','Sei stato metodico e attento. Complimenti!','Lavoro finito: il laboratorio è fiero di te!','Che squadra: tu e il tuo lavoro ben fatto!','Hai chiuso il lavoro in bellezza!','Risultato da applausi. Bravissimo!','Hai terminato il lavoro con cura: bravo!'];
  LAB.praise = ()=>PRAISE[Math.floor(Math.random()*PRAISE.length)];
  /* schermata di chiusura: sfondo scurito, frase e pulsante per tornare alla schermata iniziale */
  LAB.finishScreen = (home, result, extra)=>{
    const el = document.createElement('div'); el.className = 'gm-end'; el.setAttribute('role','dialog');
    el.innerHTML = '<div class="gm-end-box"><p class="gm-end-msg">'+LAB.praise()+'</p>'+(extra||'')+'<button class="gm-end-home" type="button">🏠 Torna alla schermata iniziale</button><button class="gm-end-res" type="button">Vedi il risultato</button></div>';
    document.body.appendChild(el);
    const close = ()=>el.remove();
    const armed = performance.now()+1600;   // il dito che finisce l'ultimo gesto non deve premere un pulsante appena comparso
    el.querySelector('.gm-end-home').onclick = e=>{ if(performance.now()<armed){ e.preventDefault(); return; } close(); home(); };
    el.querySelector('.gm-end-res').onclick = e=>{ if(performance.now()<armed){ e.preventDefault(); return; } close(); if(result) result(); };
    setTimeout(()=>{ const b = el.querySelector('.gm-end-home'); if(b) b.focus(); }, 50);
  };
  const G2 = LAB.g2 = {};
  const rnd = (a,b)=>a+Math.random()*(b-a);
  const EASY = G2.easy = /[?&]facile\b/.test(location.search);

  /* ---------- DPI: prima di ogni lavoro ---------- */
  const DPI_REQ = {
    carteggiatura:['guanti','occhiali','ffp','tuta','scarpe'],
    verniciatura:['guanti','occhiali','carboni','tuta','scarpe'],
    detailing:['guanti','occhiali','scarpe'],
    wrapping:['guanti','occhiali','scarpe'],
    incartamento:['guanti','occhiali','scarpe'],
    lattoneria:['guanti','occhiali','otoprotettori','scarpe']
  };
  const DPI_WHY = {
    lattoneria:{guanti:'GUANTI: LA LAMIERA TAGLIA E I BORDI SONO AFFILATI.', occhiali:'OCCHIALI: PROTEGGONO DA SCHEGGE, SCINTILLE E RESIDUI.', otoprotettori:'OTOPROTETTORI: MARTELLATE E UTENSILI FANNO MOLTO RUMORE.', scarpe:'SCARPE ANTINFORTUNISTICHE: PROTEGGONO DA CADUTA DI ATTREZZI E PEZZI.'},
    wrapping:{guanti:'GUANTI: PROTEGGONO DAL CALORE DELLA PISTOLA TERMICA E DAI PRODOTTI SGRASSANTI.', occhiali:'OCCHIALI: PROTEGGONO DAGLI SCHIZZI DI ALCOL E DAI FRAMMENTI DI LAMA.', scarpe:'SCARPE CON SUOLA ANTISCIVOLO: IL PAVIMENTO BAGNATO E LA PELLICOLA A TERRA SONO SCIVOLOSI.'},
    detailing:{guanti:'GUANTI IN NITRILE: I PRODOTTI (SGRASSANTI, ACIDI DEI CERCHI) IRRITANO LA PELLE.', occhiali:'OCCHIALI: PROTEGGONO DAGLI SCHIZZI DEI PRODOTTI.', scarpe:'SCARPE CON SUOLA ANTISCIVOLO: IL PAVIMENTO BAGNATO È SCIVOLOSO.'}
  };

  /* linguetta laterale: apre/chiude il pannello (tocco o swipe) */
  G2.addTab = function(work, host){
    const tab = document.createElement('button'); tab.type = 'button'; tab.className = 'gm-tab'; tab.setAttribute('aria-label','Strumenti e passaggi');
    const sync = ()=>{ tab.textContent = work.classList.contains('open') ? '▶ chiudi' : '◀ strumenti'; };
    sync(); work.after(tab);
    new MutationObserver(sync).observe(work, {attributes:true, attributeFilter:['class']});
    const swipe = (el, test, fn)=>{ let x0 = null, y0 = 0; el.addEventListener('pointerdown', e=>{ if(test(e)){ x0 = e.clientX; y0 = e.clientY; } });
      el.addEventListener('pointermove', e=>{ if(x0===null) return; const dx = e.clientX-x0, dy = e.clientY-y0; if(Math.abs(dx)>28 && Math.abs(dx)>Math.abs(dy)){ fn(dx); x0 = null; } });
      const end = ()=>{ x0 = null; }; el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); };
    new MutationObserver(()=>{ if(!work.isConnected){ tab.remove(); } }).observe(work.parentNode, {childList:true});
    let moved = false;
    tab.addEventListener('click', ()=>{ if(moved){ moved = false; return; } work.classList.toggle('open'); });
    swipe(tab, ()=>true, dx=>{ moved = true; work.classList.toggle('open', dx<0); setTimeout(()=>{ moved = false; }, 300); });
    swipe(work, ()=>work.classList.contains('open'), dx=>{ if(dx>0) work.classList.remove('open'); });
    swipe(host, e=>{ const r = host.getBoundingClientRect(); return e.clientX > r.right-26 && !work.classList.contains('open'); }, dx=>{ if(dx<0) work.classList.add('open'); });
    return tab;
  };
  G2.dpiGate = function(root, stationId, then){
    const req = DPI_REQ[stationId] || ['guanti','occhiali','tuta','scarpe'], chosen = new Set();
    const bg = LAB.el('div','gm-dpi');
    const draw = ()=>{
      bg.innerHTML = '<div class="gm-dpi-card"><h2>🦺 Prima di iniziare: i DPI</h2><p>Tocca i dispositivi di protezione che indossi per questo lavoro.</p><div class="gm-dpi-grid">'+
        LAB.DPI.map(d=>'<button type="button" data-id="'+d.id+'" aria-pressed="'+chosen.has(d.id)+'"><i>'+LAB.icon(d.id)+'</i><span><b>'+esc(d.label)+'</b></span></button>').join('')+'</div>'+
        '<p class="gm-dpi-msg"></p><div class="gm-dpi-row"><button class="gm-dpi-back" type="button">← Indietro</button><button class="gm-go" type="button">INIZIA ▶</button></div></div>';
      bg.querySelectorAll('[data-id]').forEach(b=>b.onclick = ()=>{ const id = b.dataset.id; chosen.has(id) ? chosen.delete(id) : chosen.add(id); draw(); show(id); });
      bg.querySelector('.gm-dpi-back').onclick = ()=>{ bg.remove(); };
      bg.querySelector('.gm-go').onclick = ()=>{
        const miss = req.filter(id=>!chosen.has(id)), msg = bg.querySelector('.gm-dpi-msg');
        if(miss.length){ msg.className = 'gm-dpi-msg bad'; msg.innerHTML = '<b>Ti manca:</b> '+miss.map(id=>esc(LAB.dpiById(id).label)).join(', ')+'.<br>'+esc(why(miss[0])); try{ LAB.logError && LAB.logError({station:stationId, code:'DPI', title:'DPI mancanti', msg:miss.join(','), penalty:5, key:'dpi'}); }catch(_){} return; }
        chosen.forEach(id=>LAB.state.dpi.add(id)); bg.remove(); then();
      };
    };
    const why = id => ((DPI_WHY[stationId]||{})[id]) || LAB.dpiById(id).why;
    const show = id=>{ const msg = bg.querySelector('.gm-dpi-msg'); msg.className = 'gm-dpi-msg'; msg.innerHTML = '<b>'+esc(LAB.dpiById(id).label)+':</b> '+(req.includes(id) ? esc(why(id)) : 'Non serve per questo lavoro.'); };
    draw(); root.appendChild(bg);
  };

  /* ---------- panno da passare: sporco sul pezzo da togliere ---------- */
  G2.makeWipe = function(w, o){
    o = o||{};
    const {ext} = w.frame, step = o.step||.03, col = o.color||'#8a7b5d', items = [];
    const layer = w.dots(3000, col, o.size||.03);
    const cand = [];
    for(let a=-ext.u; a<=ext.u; a+=step) for(let b=-ext.v; b<=ext.v; b+=step){
      const sp = w.surface(a+rnd(-.01,.01), b+rnd(-.01,.01)); if(!sp) continue; cand.push({a, b, sp}); }
    /* solo la faccia esterna: sotto, dietro e dentro il pezzo non si arriva con il dito */
    { const dir = w.frame && w.frame.dir; if(dir){ const front = cand.filter(q=>q.sp.normal.dot(dir) > .2); if(front.length>=30){ cand.length = 0; front.forEach(q=>cand.push(q)); } } }
    let keep = cand;
    if(o.zone && o.zone.length && cand.length){   /* solo la zona lavorata: attorno ai colpi (tondi e linee) */
      let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; cand.forEach(q=>{ a0 = Math.min(a0,q.a); a1 = Math.max(a1,q.a); b0 = Math.min(b0,q.b); b1 = Math.max(b1,q.b); });
      const cu = (a0+a1)/2, cv = (b0+b1)/2, wu = a1-a0, wv = b1-b0;
      const zs = o.zone.map(d=>({a:cu+d.x*wu, b:cv+d.y*wv, a2:d.x2!=null?cu+d.x2*wu:null, b2:d.y2!=null?cv+d.y2*wv:null, rad:Math.max(.11, (d.r||.03)*3)}));
      const dist = (d,a,b)=>{ if(d.a2==null) return Math.hypot(a-d.a, b-d.b); const vx = d.a2-d.a, vy = d.b2-d.b, L2 = vx*vx+vy*vy||1, t = Math.max(0, Math.min(1, ((a-d.a)*vx+(b-d.b)*vy)/L2)); return Math.hypot(a-(d.a+t*vx), b-(d.b+t*vy)); };
      const sub = cand.filter(q=>zs.some(d=>dist(d,q.a,q.b)<d.rad)); if(sub.length>=12) keep = sub;
    }
    keep.forEach(({sp})=>{ const j = layer.add(sp.point, sp.normal, rnd(.4,.65), col); if(j>=0) items.push({i:j, p:sp.point, n:sp.normal, left:1, cut:false}); });
    /* carteggiatura: sotto resta il metallo opaco e i graffi della carta */
    const bare = o.scratch ? w.dots(items.length+1, '#b9c0c6', step*1.7) : null, marks = o.scratch && w.scratches ? w.scratches(Math.min(5000, items.length*4)) : null;
    const rate = .45;
    const total = items.length||1; let cleared = 0; const R = o.radius||.05;
    return {
      total, progress:()=>cleared/total,
      move(pt){ for(const g of items){ const near = g.p.distanceTo(pt)<R, entra = near && !g.in; g.in = near; if(g.left>0 && near){
          /* carteggiatura: conta soprattutto ogni passata (il dito esce e rientra), così serve insistere di più */
          if(o.scratch){ if(!g.cut){ g.cut = true; bare.add(g.p, g.n, .45); } if(entra && marks) marks.add(g.p, g.n, 1); g.left -= entra ? .24 : .012; }
          else g.left -= rate; if(g.left<=0){ g.left = 0; layer.setAlpha(g.i, 0); cleared++; } else layer.setAlpha(g.i, .8*g.left); } } return cleared/total; },
      remove(){ try{ layer.remove(); }catch(_){} }
    };
  };

  /* segnale di errore visibile in ogni lavorazione */
  /* punteggio in verifica: percentuale e stelle da 0 a 5, senza elenco degli errori */
  LAB.verScore = function(errs){
    const pct = Math.max(40, Math.min(100, Math.round(100 - errs*4))), n = pct>=90 ? 5 : pct>=78 ? 4 : pct>=62 ? 3 : pct>=44 ? 2 : 1;   // chi finisce il lavoro prende almeno il 40% e 1 stella
    return {pct, n, html:'<p class="gm-stars">'+[1,2,3,4,5].map(k=>k<=n?'⭐':'☆').join(' ')+'</p><p class="gm-note vs"><b>'+pct+'%</b> del lavoro · <b>'+n+' stelle su 5</b></p>'};
  };
  /* elenco degli errori della sessione, mostrato nel risultato di ogni lavoro */
  LAB.errLog = [];
  LAB.errListHtml = function(){
    const m = new Map(); (LAB.errLog||[]).forEach(t=>{ t = String(t); m.set(t, (m.get(t)||0)+1); });
    const esc = x=>String(x).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
    if(!m.size) return '<div class="gm-errs ok"><b>✔ Nessun errore: ottimo!</b></div>';
    return '<div class="gm-errs"><b>✖ I tuoi errori ('+(LAB.errLog.length)+')</b><ul>'+[...m].map(([t,n])=>'<li>'+esc(t)+(n>1?' <i>×'+n+'</i>':'')+'</li>').join('')+'</ul></div>';
  };
  LAB.errFlash = function(msg){
    try{ (LAB.errLog = LAB.errLog||[]).push(String(msg||'Qualcosa non va: riprova.')); }catch(_){}
    if(LAB.state && LAB.state.mode==='verifica') msg = 'Errore';
    try{
      document.querySelectorAll('.gm-errtoast').forEach(x=>x.remove());
      const t = document.createElement('div'); t.className = 'gm-errtoast'; t.setAttribute('role','alert');
      t.innerHTML = '<b>✖ ERRORE</b><span>'+String(msg||'Qualcosa non va: riprova.').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))+'</span>';
      document.body.appendChild(t); if(navigator.vibrate) try{ navigator.vibrate(120); }catch(_){}
      setTimeout(()=>{ t.classList.add('out'); setTimeout(()=>t.remove(), 350); }, 2800);
    }catch(_){}
  };

  /* ---------- guscio generico di lavoro su un pezzo ---------- */
  /* o: {title, sub, part, zoom, clip, also, station, steps:[{name,tip,layout:'wide'|'full',enter(S)}], onFinish(info), paint} */
  G2.shell = function(cx, o){
    const {root, side, chip, car, renderSetup} = cx;
    root.classList.add('working'); side.hidden = true; chip.hidden = true; root.querySelector('.gm-hint').hidden = true;
    const hud = LAB.el('div','gm-hud');
    hud.innerHTML = '<button class="gm-exit" type="button" aria-label="Indietro">← Indietro</button><div class="gm-title"><small>'+esc(o.sub||'')+'</small><b>'+esc(o.title||'')+'</b></div>'+
      '<div class="gm-bar"><i></i></div><span class="gm-pct">0%</span>'+
      '<div class="gm-tools"><button type="button" data-m="work" aria-pressed="true">'+(o.workLabel||'🖐 Lavora')+'</button><button type="button" data-m="orbit" aria-pressed="false">✋ Gira</button><button type="button" class="gm-drawer-btn">🧰 Pannello</button></div>';
    const work = LAB.el('aside','gm-work');
    work.innerHTML = '<div class="gw-label">PASSAGGI E STRUMENTI</div><div class="gw-steps"></div><div class="gw-tip"></div><div class="gw-body"></div>';
    const stage = root.querySelector('.gm-stage'), tag = LAB.el('div','gm-tag', o.tag||'PEZZO DA LAVORARE'); stage.appendChild(tag);
    root.appendChild(hud); root.appendChild(work); G2.addTab(work, root);
    const stepsEl = work.querySelector('.gw-steps'), tipEl = work.querySelector('.gw-tip'), body = work.querySelector('.gw-body');
    const bar = hud.querySelector('.gm-bar i'), pct = hud.querySelector('.gm-pct');
    LAB.errLog = [];
    let keepPanel = false, W = null, mode = 'work', idx = -1, mistakes = 0, down = false, ptrs = new Set(), onMove = null, alive = true, cur = null;
    const S = {w:null, panel:body, mistakes:()=>mistakes};
    const setBar = p=>{ bar.style.width = Math.round(p*100)+'%'; pct.textContent = Math.round(p*100)+'%'; };
    const layout = l=>{ root.classList.toggle('wide', l==='wide'); root.classList.toggle('full', l!=='wide'); work.classList.add('open'); setTimeout(()=>{ if(W && alive) W.refit(); }, 140); };
    const exit = ()=>{ if(!alive) return; alive = false; stage.querySelectorAll('.wr-spin,.wr-rev,.wr-prova,.wr-hint,.wr-strip,.sp-meter,.sp-tut,.sp-cnt').forEach(x=>x.remove()); document.querySelectorAll('.tm-full').forEach(x=>x.remove()); root.classList.remove('tm-on','pnl'); try{ cur && cur.leave && cur.leave(); }catch(_){} if(W) W.exit(); if(o.paint) car.paint({...o.paint}); hud.remove(); work.remove(); tag.remove(); root.classList.remove('working','wide','full'); side.hidden = false; chip.hidden = false; root.querySelector('.gm-hint').hidden = false; (o.afterExit||renderSetup)(); };
    S.exit = exit; S.layout = layout; S.keep = on=>{ keepPanel = !!on; root.classList.toggle('pnl', !!on); setTimeout(()=>{ if(W && alive) W.refit(); }, 200); }; S.closePanel = ()=>work.classList.remove('open'); S.panelOpen = ()=>work.classList.add('open');
    S.mode = m=>{ mode = m; W && W.mode(m); hud.querySelectorAll('.gm-tools button[data-m]').forEach(x=>x.setAttribute('aria-pressed', String(x.dataset.m===m))); };
    S.note = (t, cls)=>{ const f = body.querySelector('.gm-fb'); if(f){ f.className = 'gm-fb '+(cls||''); f.textContent = t; } };
    S.tip = (t, h)=>{ tipEl.innerHTML = '<b>'+esc(t)+'</b>'+(h?'<span>'+h+'</span>':''); };
    S.progress = setBar;
    S.mistake = m=>{ mistakes++; LAB.errFlash(m); };
    S.setMove = fn=>{ onMove = fn; };
    S.next = ()=>go(idx+1);
    /* cambia il pezzo in lavorazione (o torna all'auto intera) senza uscire dal gioco */
    S.rework = async opt=>{
      if(W){ try{ W.exit(); }catch(_){} } W = null; S.w = null;
      const w = await car.work(opt); if(!alive){ if(w) w.exit(); return null; }
      if(w){ W = w; S.w = w; w.mode(mode); } return w; };
    /* cursore per girare il pezzo di 180 gradi e guardarlo di lato */
    S.spin = on=>{ stage.querySelectorAll('.wr-spin').forEach(x=>x.remove()); if(!on) return;
      const d = LAB.el('div','wr-spin'); d.innerHTML = '<span>↻ Gira il pezzo</span><input type="range" min="-80" max="80" value="0" aria-label="Gira il pezzo di 180 gradi"><small>fronte ← → lato</small>'; stage.appendChild(d);
      d.querySelector('input').oninput = e=>{ if(W && W.spin) W.spin(+e.target.value); }; };
    S.choice0 = null;
    if(/[?&]facile\b/.test(location.search)) window.__skip = ()=>go(idx+1);
    S.html = h=>{ body.innerHTML = h; return body; };
    /* domanda a risposta multipla con spiegazione */
    S.choice = (Q, then)=>{
      if(o.pool){ setTimeout(then, 0); return; }   // le domande si fanno tutte prima del lavoro (LAB.preQuiz)
      Q = LAB.choiceFix(Q);
      body.innerHTML = '<h3>'+esc(Q.q)+'</h3>'+Q.o.map((x,i)=>'<button type="button" class="gm-q" data-i="'+i+'">'+esc(x[0])+'</button>').join('')+'<p class="gm-fb"></p>';
      body.querySelectorAll('.gm-q').forEach(b=>b.onclick = ()=>{ const x = Q.o[+b.dataset.i], fb = body.querySelector('.gm-fb');
        if(x[1]){ fb.className = 'gm-fb ok'; fb.textContent = x[2]; body.querySelectorAll('button').forEach(y=>y.disabled = true); b.classList.add('good'); setTimeout(then, 1100); }
        else { mistakes++; LAB.errFlash(x[2]); b.disabled = true; b.classList.add('bad'); fb.className = 'gm-fb bad'; fb.textContent = x[2]; } });
    };
    /* panno da passare con percentuale */
    S.wipe = (opts, then)=>{
      body.innerHTML = '<h3>'+esc(opts.title||'Passa il panno')+'</h3><p class="gm-note">'+(opts.hint||'Tieni premuto e passa il panno su tutto il pezzo.')+'</p>'; layout('full');
      const t = G2.makeWipe(W, opts); let fin = false; setBar(0);
      onMove = h=>{ const p = t.move(h.point); setBar(p); if(p>=(EASY?.12:(opts.goal||.96)) && !fin){ fin = true; onMove = null; t.remove(); setBar(1); setTimeout(then, 250); } };
    };
    const steps = o.steps;
    const go = i=>{
      if(!alive) return;
      try{ cur && cur.leave && cur.leave(); }catch(_){}
      if(i>=steps.length){ finish(); return; }
      idx = i; cur = steps[i]; onMove = null;
      stepsEl.innerHTML = '<div class="gw-now"><b>Passo '+(i+1)+' di '+steps.length+'</b> · '+esc(steps[i].name)+'</div><div class="gw-dots">'+steps.map((s,k)=>'<i class="'+(k<i?'ok':(k===i?'on':''))+'"></i>').join('')+'</div>';
      body.innerHTML = ''; layout(cur.layout||'wide'); S.tip(cur.name, cur.tip||''); setBar(0);
      cur.enter(S);
    };
    /* "Vedi il risultato": il lavoro finito a pieno schermo, da girare e ingrandire */
    const review = async ()=>{ if(!alive) return; stage.querySelectorAll('.wr-spin,.wr-prova').forEach(x=>x.remove()); layout('full'); work.classList.remove('open'); S.mode('orbit');
      if(o.review) await o.review(S); else await S.rework({part:o.part||'door', whole:true, zoom:o.zoom||1.15}); S.mode('orbit'); };
    const finish = ()=>{
      const stars = Math.max(1, 3 - (mistakes>=6 ? 2 : mistakes>=3 ? 1 : 0));
      onMove = null; layout('wide');
      stepsEl.innerHTML = '<div class="gw-now"><b>Tutti i passi fatti</b></div><div class="gw-dots">'+steps.map(()=>'<i class="ok"></i>').join('')+'</div>';
      const VER = LAB.state.mode==='verifica', VS = LAB.verScore(mistakes);
      S.tip('Lavoro finito!', VS.pct+'% · '+VS.n+' stelle su 5');
      if(o.onFinish) o.onFinish(stars, mistakes);
      body.innerHTML = '<h3>Risultato</h3>'+VS.html+(VER ? '' : '<p class="gm-note">Errori di scelta: <b>'+mistakes+'</b></p>')+LAB.errListHtml()+(o.recap ? o.recap() : '')+'<button class="gm-go" type="button" data-a="again">RIGIOCA</button><button class="gm-go alt" type="button" data-a="menu">TORNA AL MENÙ</button>';
      const armed = performance.now()+1600;
      body.querySelector('[data-a=again]').onclick = ()=>{ if(performance.now()<armed) return; exit(); if(o.again) o.again(); };
      body.querySelector('[data-a=menu]').onclick = ()=>{ if(performance.now()<armed) return; exit(); };
      if(o.shine){
        try{ car.paint({...o.paint, finish:'brillante'}); }catch(_){}
        const sp = LAB.el('div','gm-sparkles'); sp.innerHTML = Array.from({length:14},(_,i)=>'<i style="left:'+(8+Math.random()*84)+'%;top:'+(18+Math.random()*60)+'%;animation-delay:'+(i*0.13).toFixed(2)+'s">✦</i>').join('')+'<b>✨ Che brillantezza!</b>';
        stage.appendChild(sp); setTimeout(()=>sp.remove(), 2600);
        setTimeout(()=>{ if(alive) LAB.finishScreen(exit, review, VS.html+(o.recap ? o.recap() : '')); }, 2300);
      } else LAB.finishScreen(exit, review, VS.html+(o.recap ? o.recap() : ''));
    };
    hud.querySelector('.gm-exit').onclick = exit;
    hud.querySelector('.gm-drawer-btn').onclick = ()=>work.classList.toggle('open');
    hud.querySelectorAll('.gm-tools button[data-m]').forEach(b=>b.onclick = ()=>{ mode = b.dataset.m; W && W.mode(mode); hud.querySelectorAll('.gm-tools button[data-m]').forEach(x=>x.setAttribute('aria-pressed', String(x===b))); });
    if(o.primer) car.paint({...o.paint, color:o.primer});
    car.work({part:o.part, view:o.view, outward:!o.context && /^(fender|rear)(_l)?$/.test(o.part||''), zoom:o.zoom||1, clip:o.clip||null, also:o.also||[], whole:!!o.whole, context:!!o.context}).then(w=>{
      if(!alive){ if(w) w.exit(); return; }
      if(!w){ LAB.modal('<h2 class="kr">PARTE NON DISPONIBILE</h2><p>Questa parte non si trova su questo veicolo. Scegline un\'altra.</p>', [{label:'OK', fn:exit}]); return; }
      W = w; S.w = w;
      const cv = w.canvas;
      let pinchD = 0, pinchM = null; const hands = new Map(); const rotBy = (e, hd)=>{ if(W && W.nudge){ W.nudge((e.clientX-hd.x)*.008, (e.clientY-hd.y)*.006); } hd.x = e.clientX; hd.y = e.clientY; };
      if(o.twoHand!==false){ if(W.lock) W.lock(true); cv.style.touchAction = 'none';
        /* gesti: striscia a sinistra = gira il pezzo · due dita sul pezzo = zoom · un dito sul pezzo = lavora */
        
        const showHint = ()=>{ if(!alive) return; if(root.querySelector('.pq')){ setTimeout(showHint, 500); return; } const hint = LAB.el('div','wr-hint'); hint.innerHTML = 'Trascina <b>fuori dal pezzo</b> (o ✋ Gira): gira il pezzo &nbsp;·&nbsp; <b>due dita</b>: zoom e sposta &nbsp;·&nbsp; <b>un dito</b> sul pezzo: lavora'; stage.appendChild(hint); setTimeout(()=>hint.classList.add('off'), 9000); setTimeout(()=>hint.remove(), 10000); }; showHint();
        const inStrip = e=>{ const r = cv.getBoundingClientRect(); return e.clientX - r.left < r.width*.3; };
        const pinchHands = ()=>[...hands.values()].filter(q=>q.role==='pinch');
        cv.addEventListener('pointerdown', e=>{ if(e.button!==0 || mode!=='work') return; e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(_){}
          const hd = {x:e.clientX, y:e.clientY, role: !W.pick(e) ? 'rot' : 'work'};
          { const w0 = [...hands.values()].find(q=>q.role==='work' || q.role==='rot');
            if(w0){ w0.role = 'pinch'; hd.role = 'pinch'; down = false; pinchD = Math.hypot(hd.x-w0.x, hd.y-w0.y); pinchM = [(hd.x+w0.x)/2, (hd.y+w0.y)/2]; }
            else if(hd.role==='work'){ down = true; if(!keepPanel) work.classList.remove('open'); if(onMove && W){ const h = W.pick(e); if(h) onMove(h, e); } } }
          hands.set(e.pointerId, hd); }, true);
        cv.addEventListener('pointermove', e=>{ const hd = hands.get(e.pointerId); if(!hd) return;
          if(hd.role==='rot'){ rotBy(e, hd); return; }
          if(hd.role==='pinch'){ hd.x = e.clientX; hd.y = e.clientY; const ph = pinchHands(); if(ph.length===2 && W && W.zoom){ const d = Math.hypot(ph[0].x-ph[1].x, ph[0].y-ph[1].y), mx = (ph[0].x+ph[1].x)/2, my = (ph[0].y+ph[1].y)/2; if(pinchD>0 && d>0) W.zoom(Math.pow(d/pinchD, 2.4)); if(pinchM && W.pan){ const r = cv.getBoundingClientRect(); W.pan((mx-pinchM[0])/r.width, (my-pinchM[1])/r.height); } pinchM = [mx, my]; pinchD = d; } return; }
          if(hd.role==='work' && down && onMove && W){ const h = W.pick(e); if(h) onMove(h, e); } }, true);
        const lift = e=>{ const hd = hands.get(e.pointerId); if(!hd) return; hands.delete(e.pointerId); if(hd.role==='work') down = false; if(hd.role==='pinch'){ pinchD = 0; pinchM = null; hands.forEach(q=>{ if(q.role==='pinch') q.role = 'idle'; }); } if(hands.size===0) ptrs.clear(); };
        cv.addEventListener('pointerup', lift, true); cv.addEventListener('pointercancel', lift, true);
      }
            const oneHand = o.twoHand===false;
      cv.addEventListener('pointerdown', e=>{ if(o.twoHand!==false) return; ptrs.add(e.pointerId); if(ptrs.size>1){ down = false; return; } if(mode!=='work' || e.button!==0 || !onMove || !W) return; if(!keepPanel) work.classList.remove('open'); down = true; try{ cv.setPointerCapture(e.pointerId); }catch(_){} e.preventDefault(); const h = W.pick(e); if(h && onMove) onMove(h, e); });
      cv.addEventListener('pointermove', e=>{ if(o.twoHand!==false || !down || ptrs.size>1 || mode!=='work' || !onMove || !W) return; const h = W.pick(e); if(h) onMove(h, e); });
      const up = e=>{ if(o.twoHand!==false) return; ptrs.delete(e.pointerId); down = false; };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e=>e.preventDefault());
      if(o.pool && LAB.preQuiz) LAB.preQuiz(o.pool, root, o.nq||6, m=>{ mistakes += m; go(0); }); else go(0);
    });
    return S;
  };
})();

/* gesti condivisi: striscia a sinistra = gira · due dita = zoom · un dito sul pezzo = lavora */
LAB.gestures = function(cv, W, h){
  if(W.lock) W.lock(true); cv.style.touchAction = 'none';
  const hands = new Map(); let pinchD = 0, pinchM = null;
  const inStrip = e=>{ const r = cv.getBoundingClientRect(); return e.clientX - r.left < r.width*.3; };
  const ph = ()=>[...hands.values()].filter(q=>q.role==='pinch');
  cv.addEventListener('pointerdown', e=>{ if(e.button!==0 || !h.active()) return; e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(_){}
    const hd = {x:e.clientX, y:e.clientY, role: !W.pick(e) ? 'rot' : 'work'};
    { const w0 = [...hands.values()].find(q=>q.role==='work' || q.role==='rot');
      if(w0){ if(w0.role==='work') h.end(e); w0.role = 'pinch'; hd.role = 'pinch'; pinchD = Math.hypot(hd.x-w0.x, hd.y-w0.y); pinchM = [(hd.x+w0.x)/2, (hd.y+w0.y)/2]; } else if(hd.role==='work') h.start(e); }
    hands.set(e.pointerId, hd); }, true);
  cv.addEventListener('pointermove', e=>{ const hd = hands.get(e.pointerId); if(!hd) return;
    if(hd.role==='rot'){ W.nudge && W.nudge((e.clientX-hd.x)*.008, (e.clientY-hd.y)*.006); hd.x = e.clientX; hd.y = e.clientY; return; }
    if(hd.role==='pinch'){ hd.x = e.clientX; hd.y = e.clientY; const p = ph(); if(p.length===2 && W.zoom){ const d = Math.hypot(p[0].x-p[1].x, p[0].y-p[1].y), mx = (p[0].x+p[1].x)/2, my = (p[0].y+p[1].y)/2; if(pinchD>0 && d>0) W.zoom(Math.pow(d/pinchD, 2.4)); if(pinchM && W.pan){ const r = cv.getBoundingClientRect(); W.pan((mx-pinchM[0])/r.width, (my-pinchM[1])/r.height); } pinchM = [mx, my]; pinchD = d; } return; }
    if(hd.role==='work') h.move(e); }, true);
  const lift = e=>{ const hd = hands.get(e.pointerId); if(!hd) return; hands.delete(e.pointerId); if(hd.role==='work') h.end(e); if(hd.role==='pinch'){ pinchD = 0; pinchM = null; hands.forEach(q=>{ if(q.role==='pinch') q.role = 'idle'; }); } };
  cv.addEventListener('pointerup', lift, true); cv.addEventListener('pointercancel', lift, true);
};
