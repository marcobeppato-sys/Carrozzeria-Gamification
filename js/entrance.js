/* ===== INGRESSO: schermata iniziale (3 secondi) e schermata 2 (nome + lezione guidata o verifica) =====
   Stile: sintesi tra strade notturne tipo Vice City, linee di fuoco del ritorno al futuro e neon da tuning.
   Poi si va alla scelta dell'auto (terza schermata) e al laboratorio. sessionStorage 'lab.entered' ricorda l'ingresso. */
(function(){
  const LAB = window.LAB, esc = s=>String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  LAB.isInside = ()=>{ try{ return sessionStorage.getItem('lab.entered')==='1'; }catch(e){ return false; } };

  const SCENE = '<div class="it-sky"></div><div class="it-spot"></div><div class="it-grid"></div><div class="it-car"></div>'+
    '<div class="it-rotate"><div><span>📱↻</span><b>Ruota il telefono in orizzontale</b><small>Il gioco si vive in orizzontale.</small></div></div>';
  const goLandscape = ()=>{ try{ const de = document.documentElement; const p = de.requestFullscreen ? de.requestFullscreen() : null; const lock = ()=>{ try{ screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(()=>{}); }catch(_){} }; if(p && p.then) p.then(lock).catch(lock); else lock(); }catch(_){} };

  /* auto 3D che gira lentamente sul fondo, in argento metallizzato */
  let spinT = 0;
  const mountHero = box=>{
    clearInterval(spinT);
    const st = box.querySelector('.it-car'); if(!st || !LAB.viewer3d || !LAB.viewer3d.mount) return;
    try{
      const c = LAB.viewer3d.mount(st, {view:'hero', transparent:true, paint:{color:'#c9ced6', finish:'metallizzato'}, onFail:()=>{}});
      spinT = setInterval(()=>{ if(!box.isConnected){ clearInterval(spinT); return; } try{ c.spinCar(.7); }catch(_){} }, 40);
    }catch(_){}
  };
  LAB.showEntrance = function(){
    LAB.state.view = 'door';
    document.body.classList.add('gamemode');
    try{ screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(()=>{}); }catch(_){}
    const view = LAB.$('#view'); view.innerHTML = '';
    const box = LAB.el('section','intro');
    box.innerHTML = SCENE+
      '<div class="it-wrap it-splash">'+
        '<p class="it-kicker">CFP ENAIP MAGENTA · SETTORE CARROZZERIA</p>'+
        '<h1 class="it-title"><span class="it-t1">LABORATORIO</span><span class="it-t2">CARROZZERIA</span><span class="it-t3">GAME</span></h1>'+
        '<p class="it-sub">Carteggia. Stucca. Vernicia. Wrappa. <b>Hai la mano giusta?</b></p>'+
        '<p class="it-txt">La carrozzeria diventa un gioco: lavori su auto 3D vere, impari tecniche, attrezzi e sicurezza e ti guadagni le stelle. Ogni errore si paga.</p>'+
        '<div class="it-load"><span class="it-mph"><b>0</b> mph</span><div class="it-bar"><i></i></div><small>CARICAMENTO IN OFFICINA…</small></div>'+
      '</div>';
    view.appendChild(box); mountHero(box);
    const num = box.querySelector('.it-mph b'), t0 = performance.now(); let raf = 0;
    const tick = ()=>{ const k = Math.min(1, (performance.now()-t0)/3000); num.textContent = Math.round(88*k); if(k<1 && box.isConnected) raf = requestAnimationFrame(tick); };
    tick();
    setTimeout(()=>{ if(!box.isConnected) return; cancelAnimationFrame(raf); LAB.showStart(box); }, 3000);
    LAB.emit('nav'); LAB.scrollTop();
  };

  /* schermata 2: nome e modalità */
  LAB.showStart = function(box){
    const locked = /[?&]modo=verifica\b/.test(location.search);
    if(!box || !box.isConnected){ const view = LAB.$('#view'); view.innerHTML = ''; box = LAB.el('section','intro'); box.innerHTML = SCENE; view.appendChild(box); document.body.classList.add('gamemode'); mountHero(box); }
    box.querySelectorAll('.it-wrap').forEach(e=>e.remove());
    const w = LAB.el('div','it-wrap it-start');
    w.innerHTML = '<h2 class="it-h2">CHI GUIDA OGGI?</h2>'+
      '<input class="it-in" maxlength="40" autocomplete="name" autocapitalize="words" enterkeyhint="done" aria-label="Nome e cognome" placeholder="NOME E COGNOME">'+
      '<p class="it-err" role="alert" hidden>Servono due parole: nome e cognome.</p>'+
      '<div class="it-modes">'+
        (locked ? '' : '<button type="button" class="it-m it-m1" data-m="lezione"><b>LEZIONE GUIDATA</b><small>Ti spiega ogni passo, con aiuti e teoria</small></button>')+
        '<button type="button" class="it-m it-m2" data-m="verifica"><b>VERIFICA</b><small>Niente aiuti: conta ogni errore</small></button>'+
      '</div>';
    box.appendChild(w);
    const inp = w.querySelector('.it-in'), err = w.querySelector('.it-err'); inp.value = LAB.student || '';
    w.querySelectorAll('.it-m').forEach(b=>b.onclick = ()=>{
      if(!LAB.setStudent(inp.value)){ err.hidden = false; inp.setAttribute('aria-invalid','true'); inp.focus(); return; }
      goLandscape();
      LAB.setMode(b.dataset.m);
      try{ sessionStorage.setItem('lab.entered','1'); }catch(e){}
      clearInterval(spinT);
      LAB.showMap();
    });
    inp.addEventListener('keydown', e=>{ if(e.key==='Enter'){ e.preventDefault(); inp.blur(); } });
    setTimeout(()=>{ if(!LAB.student) try{ inp.focus(); }catch(_){} }, 80);
  };
})();
