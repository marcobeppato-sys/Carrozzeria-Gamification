/* ===== INGRESSO: schermata iniziale (3 secondi) e schermata 2 (nome + lezione guidata o verifica) =====
   Stile: sintesi tra strade notturne tipo Vice City, linee di fuoco del ritorno al futuro e neon da tuning.
   Poi si va alla scelta dell'auto (terza schermata) e al laboratorio. sessionStorage 'lab.entered' ricorda l'ingresso. */
(function(){
  const LAB = window.LAB, esc = s=>String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  LAB.isInside = ()=>{ try{ return sessionStorage.getItem('lab.entered')==='1'; }catch(e){ return false; } };

  const SCENE = '<div class="it-sky"></div><div class="it-spot"></div><div class="it-grid"></div><div class="it-car"></div>'+
    '<div class="it-rotate"><div><span>📱↻</span><b>Ruota il telefono in orizzontale</b><small>Il gioco si vive in orizzontale.</small></div></div>';
  const goLandscape = ()=>{ try{ const de = document.documentElement; const p = de.requestFullscreen ? de.requestFullscreen() : null; const lock = ()=>{ try{ screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(()=>{}); }catch(_){} }; if(p && p.then) p.then(lock).catch(lock); else lock(); }catch(_){} };

  /* Bugatti Veyron 3D: si accartoccia a colpi, il dito la rimette a posto, poi di nuovo */
  let hero = null;
  /* l'auto prende tutto lo spazio a destra delle scritte: parte dove finisce il testo più lungo, così non le copre mai */
  const fitHero = ()=>{
    const car = document.querySelector('.it-car'); if(!car) return;
    let right = 0;
    document.querySelectorAll('.it-kicker,.it-t1,.it-t2,.it-t3,.it-sub,.it-txt,.it-load,.it-h2,.it-in,.it-m').forEach(n=>{ right = Math.max(right, n.getBoundingClientRect().right); });
    if(!right) return;
    const left = Math.min(right + 6, innerWidth*0.56);
    [['left', left+'px'], ['right', '0px'], ['top', '0px'], ['bottom', '0px']].forEach(([k,v])=>car.style.setProperty(k, v, 'important'));
  };
  /* prima il riquadro, poi la distanza: l'auto riempie il riquadro e resta intera mentre gira */
  const frame = ()=>{ fitHero(); setTimeout(()=>{ if(!hero || !hero.car) return; try{ hero.car.home(); hero.car.lock(); hero.car.dist(.76); }catch(_){} }, 120); };
  window.addEventListener('resize', ()=>setTimeout(frame, 60));
  const clearHero = ()=>{ if(hero){ hero.alive = false; hero.timers.forEach(clearTimeout); clearInterval(hero.spin); try{ hero.car.unmount(); }catch(_){} hero = null; } };
  const mountHero = box=>{
    clearHero();
    const st = box.querySelector('.it-car'); if(!st || !LAB.viewer3d || !LAB.viewer3d.mount) return;
    st.innerHTML = '<div class="hb-box"><div class="hb-fx"></div><div class="hb-hint" hidden>👆 PASSA IL DITO SULL\'AUTO PER RIPARARLA</div></div>';
    const hb = st.querySelector('.hb-box'), fx = st.querySelector('.hb-fx'), hint = st.querySelector('.hb-hint');
    const H = hero = {alive:true, timers:[], spin:0, car:null};
    const T = (fn,ms)=>{ H.timers.push(setTimeout(()=>{ if(H.alive) fn(); }, ms)); };
    let level = 0, shown = 0, prog = 0, acc = 0, last = null, hits = 0, ready = false, raf = 0, want = 0;
    const MAX = 6;
    const show = n=>{ shown = n; want = n; if(!raf) raf = requestAnimationFrame(()=>{ raf = 0; try{ H.car.wreck(want); }catch(_){} }); };
    const puff = ()=>{ for(let i=0;i<6;i++){ const d = document.createElement('i'); d.className = 'hb-dust'; d.style.left = (30+Math.random()*40)+'%'; d.style.top = (40+Math.random()*25)+'%'; fx.appendChild(d); setTimeout(()=>d.remove(), 900); } };
    const spark = (px,py)=>{ const s = document.createElement('i'); s.className = 'hb-spark'; s.textContent = '✦'; s.style.left = px+'%'; s.style.top = py+'%'; s.style.fontSize = (10+Math.random()*16)+'px'; fx.appendChild(s); setTimeout(()=>s.remove(), 700); };
    const hit = ()=>{
      level++; show(level); hb.classList.remove('hb-shake'); void hb.offsetWidth; hb.classList.add('hb-shake');
      if(level>=3) hint.hidden = false;
      if(level<MAX) T(hit, 1500);
    };
    const startDamage = ()=>{ level = 0; prog = 0; acc = 0; show(0); hint.hidden = true; T(hit, 1200); };
    const repaired = ()=>{
      level = 0; show(0); hint.hidden = true; H.timers.forEach(clearTimeout); H.timers = [];
      const f = document.createElement('div'); f.className = 'hb-new'; f.textContent = 'COME NUOVA!'; fx.appendChild(f); setTimeout(()=>f.remove(), 2200);
      for(let i=0;i<10;i++) spark(10+Math.random()*80, 15+Math.random()*60);
      T(startDamage, 3200);
    };
    const move = e=>{
      const r = hb.getBoundingClientRect(), x = e.clientX, y = e.clientY;
      if(last && level>=1 && x>=r.left && x<=r.right && y>=r.top && y<=r.bottom && (e.buttons || e.pointerType!=='mouse')){
        acc += Math.hypot(x-last.x, y-last.y)/r.width; prog = Math.min(1, acc/2.2); spark((x-r.left)/r.width*100, (y-r.top)/r.height*100);
        const n = level*(1-prog); if(Math.abs(n-shown)>.05) show(n);
        if(prog>=1){ last = null; repaired(); return; }
      }
      last = {x,y};
    };
    hb.addEventListener('pointerdown', e=>{ last = {x:e.clientX, y:e.clientY}; try{ hb.setPointerCapture(e.pointerId); }catch(_){} });
    hb.addEventListener('pointermove', move);
    hb.addEventListener('pointerup', ()=>{ last = null; }); hb.addEventListener('pointercancel', ()=>{ last = null; });
    /* mentre il modello arriva si vede un avviso; se il telefono non lo carica si riprova, poi si può toccare per riprovare */
    const wait = document.createElement('div'); wait.className = 'hb-wait'; wait.textContent = 'ARRIVA LA BUGATTI…'; hb.appendChild(wait);
    let tries = 0;
    const retry = ()=>{
      if(!H.alive) return;
      ready = false; clearInterval(H.spin); H.timers.forEach(clearTimeout); H.timers = []; hint.hidden = true;
      try{ H.car && H.car.unmount(); }catch(_){} H.car = null;
      wait.hidden = false;
      if(++tries<3){ wait.textContent = 'ARRIVA LA BUGATTI…'; T(load, 900); }
      else { wait.textContent = '↻ TOCCA PER RICARICARE LA BUGATTI'; wait.classList.add('tap'); }
    };
    wait.addEventListener('click', ()=>{ if(!wait.classList.contains('tap')) return; wait.classList.remove('tap'); tries = 0; wait.textContent = 'ARRIVA LA BUGATTI…'; load(); });
    const load = ()=>{
      try{
        H.car = LAB.viewer3d.mount(hb, {view:'hero', maxPR:tries ? 1 : 2, vehicle:'bugatti-veyron', transparent:true, paint:{color:'#d9dde3', finish:'metallizzato'}, onFail:()=>T(retry, 0),
          onReady:()=>{ if(!H.alive || ready) return; ready = true; wait.hidden = true; setTimeout(frame, 80); clearInterval(H.spin); H.spin = setInterval(()=>{ if(!box.isConnected){ clearHero(); return; } try{ H.car.spinCar(.35); }catch(_){} }, 40); T(startDamage, 900); }});
      }catch(_){ T(retry, 0); }
    };
    load(); fitHero();
  };
  LAB.showEntrance = function(){
    LAB.state.view = 'door';
    document.body.classList.add('gamemode');
    try{ screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(()=>{}); }catch(_){}
    const view = LAB.$('#view'); view.innerHTML = '';
    const box = LAB.el('section','intro');
    box.innerHTML = SCENE+
      '<div class="it-wrap it-splash">'+
        '<div class="it-top"><p class="it-kicker">CFP ENAIP MAGENTA · SETTORE CARROZZERIA</p>'+
        '<h1 class="it-title"><span class="it-t1">LABORATORIO</span><span class="it-t2">CARROZZERIA</span><span class="it-t3">GAME</span></h1></div>'+
        '<div class="it-bottom"><p class="it-sub">Carteggia. Stucca. Vernicia. Wrappa. <b>Hai la mano giusta?</b></p>'+
        '<p class="it-txt">La carrozzeria diventa un gioco: lavori su auto 3D vere, impari tecniche, attrezzi e sicurezza e ti guadagni le stelle. Ogni errore si paga.</p>'+
        '<div class="it-load"><span class="it-mph"><b>0</b> mph</span><div class="it-bar"><i></i></div><small>CARICAMENTO IN OFFICINA…</small></div></div>'+
      '</div>';
    view.appendChild(box); mountHero(box); [60,600].forEach(ms=>setTimeout(fitHero, ms));
    const num = box.querySelector('.it-mph b'), t0 = performance.now(); let raf = 0;
    const tick = ()=>{ const k = Math.min(1, (performance.now()-t0)/7000); num.textContent = Math.round(88*k); if(k<1 && box.isConnected) raf = requestAnimationFrame(tick); };
    tick();
    setTimeout(()=>{ if(!box.isConnected) return; cancelAnimationFrame(raf); LAB.showStart(box); }, 7000);
    LAB.emit('nav'); LAB.scrollTop();
  };

  /* schermata 2: nome e modalità */
  LAB.showStart = function(box){
    const locked = /[?&]modo=verifica\b/.test(location.search);
    if(!box || !box.isConnected){ const view = LAB.$('#view'); view.innerHTML = ''; box = LAB.el('section','intro'); box.innerHTML = SCENE; view.appendChild(box); document.body.classList.add('gamemode'); mountHero(box); }
    box.querySelectorAll('.it-wrap').forEach(e=>e.remove());
    const w = LAB.el('div','it-wrap it-start');
    w.innerHTML = '<h2 class="it-h2">CHI GUIDA OGGI?</h2>'+
      '<div class="it-ctl"><div class="it-row"><input class="it-in" maxlength="40" autocomplete="name" autocapitalize="words" enterkeyhint="done" aria-label="Nome e cognome" placeholder="NOME E COGNOME">'+
      '<div class="it-modes">'+
        (locked ? '' : '<button type="button" class="it-m it-m1" data-m="lezione"><b>LEZIONE GUIDATA</b><small>Ti spiega ogni passo, con aiuti e teoria</small></button>')+
        '<button type="button" class="it-m it-m2" data-m="verifica"><b>VERIFICA</b><small>Niente aiuti: conta ogni errore</small></button>'+
      '</div></div><p class="it-err" role="alert" hidden>Servono due parole: nome e cognome.</p></div>';
    box.appendChild(w);
    const inp = w.querySelector('.it-in'), err = w.querySelector('.it-err'); inp.value = LAB.student || '';
    w.querySelectorAll('.it-m').forEach(b=>b.onclick = ()=>{
      if(!LAB.setStudent(inp.value)){ err.hidden = false; inp.setAttribute('aria-invalid','true'); inp.focus(); return; }
      goLandscape();
      LAB.setMode(b.dataset.m);
      try{ sessionStorage.setItem('lab.entered','1'); }catch(e){}
      clearHero();
      LAB.showMap();
    });
    [60,400,1200].forEach(ms=>setTimeout(frame, ms));
    inp.addEventListener('keydown', e=>{ if(e.key==='Enter'){ e.preventDefault(); inp.blur(); } });
    setTimeout(()=>{ if(!LAB.student) try{ inp.focus(); }catch(_){} }, 80);
  };
})();
