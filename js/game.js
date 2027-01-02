/* ===== LABORATORIO GAME: schermo orizzontale in stile videogame =====
   Flusso: scelta veicolo e colore (il menù sparisce appena scelto) -> auto a sinistra e le 6 postazioni a destra
   -> si sceglie parte e tipo di danno -> percorso a livelli -> si lavora sul solo pezzo, in 3D, non smontato.
   Esempio giocabile: Carteggiatura, danno "graffio", livello 1 (graffio superficiale). Il resto è già nel menù, bloccato. */
(function(){
  const LAB = window.LAB, G2 = LAB.g2, esc = s=>String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  /* diagnosi: se il gioco si ferma o si riavvia, si ricorda l'ultimo errore e lo si mostra al riavvio; la modalità (lezione/verifica) resta */
  const crashSave = m=>{ try{ sessionStorage.setItem('lab.crash', String(m).slice(0,300)); }catch(_){} };
  if(!window.__labCrashHook){ window.__labCrashHook = 1;
    window.addEventListener('error', e=>crashSave('Errore: '+(e.message||'?')+' ('+String(e.filename||'').split('/').pop()+':'+(e.lineno||'?')+')'));
    window.addEventListener('unhandledrejection', e=>crashSave('Errore: '+((e.reason&&e.reason.message)||e.reason||'?')));
    window.addEventListener('pagehide', ()=>{ try{ if(document.body.classList.contains('gamemode')) sessionStorage.setItem('lab.unload', String(Date.now())); }catch(_){} });
    try{ if(LAB.on) LAB.on('mode', m=>{ try{ sessionStorage.setItem('lab.mode', m); }catch(_){} }); }catch(_){} }

  const COLORS = [['Grigio','#6b7280'],['Rosso','#b00000'],['Blu','#0b3d91'],['Verde','#0e6b3a'],['Giallo','#e8a812'],['Arancio','#d35400'],['Nero','#15181c'],['Bianco','#e8e8e6']];
  const PARTS = ['door','rdoor','fender','rear','hood','roof','bumperF','bumperR'];
  const READY = ['door','rdoor','fender','rear','hood','roof','bumperF','bumperR','windshield','rearwindow'];
  const ST_PARTS = {cristalli:['windshield','rearwindow']};   // parti proprie di una postazione   // parti con taglio pulito: le altre arrivano dopo

  /* danni: tipologie e livelli. play:true = livello giocabile in questo esempio. */
  const DAMAGES = {
    graffio:{name:'Graffio', icon:'✏️', levels:[
      {n:'Lieve · superficiale', d:'Graffio singolo di 5–10 cm, solo nella vernice trasparente.', layer:'trasparente', play:true, count:2, len:[.06,.10], zoom:1, grit:1500, hint:'solo nella vernice trasparente', dec:.22, col:'#dfe6ee'},
      {n:'Lieve · nel colore', d:'5–10 cm: arriva allo strato di colore, riga chiara.', layer:'colore', play:true, count:2, len:[.07,.10], zoom:1, grit:800, hint:'fino allo strato di colore: serve una carta più decisa', dec:.15, col:'#ffe3b0'},
      {n:'Grave · fino al primer', d:'Più lungo di 10 cm: si vede il fondo grigio.', layer:'primer', play:true, count:3, len:[.12,.2], zoom:1.15, grit:400, hint:'fino al fondo grigio (primer): graffio lungo, serve una carta più decisa', dec:.11, col:'#b9bec4'},
      {n:'Grave · fino alla lamiera', d:'Più di 10 cm, metallo a vista: rischio ruggine.', layer:'lamiera', play:true, count:3, len:[.14,.22], zoom:1.2, grit:320, hint:'fino alla lamiera: metallo a vista, va trattato subito per evitare la ruggine', dec:.09, col:'#c9b9a6'}]},
    ruggine:{name:'Ruggine e vernice scrostata', icon:'🟠', levels:[
      {n:'Puntini', d:'Piccole bolle sotto la vernice.'}, {n:'Diffusa', d:'Vernice sollevata su una zona estesa.'}]},
    ammaccatura:{name:'Ammaccatura', icon:'🔨', levels:[
      {play:true, n:'Lieve', d:'Singola, entro 5×5 cm.'}, {play:true, n:'Grave', d:'Oltre 5×5 cm ma dentro 25×25 cm.'},
      {play:true, n:'Da sostituire', d:'Oltre 25×25 cm, rotta o parte mancante.'}]},
    grandine:{name:'Grandinata', icon:'🧊', levels:[{play:true, n:'Poche bolle', d:'Alcune piccole ammaccature sparse.'}, {play:true, n:'Tante bolle', d:'Tutto il pannello è butterato.'}]},
    verniciatura:{name:'Verniciatura', icon:'🎨', levels:[
      {n:'Ciclo completo su pezzo nuovo', d:'Pezzo smontato: sgrassa, crea il colore, regola la pistola, base in due mani, trasparente e cottura.', play:true, mode:'full'},
      {n:'Ritocco localizzato', d:'Vernicia solo la zona danneggiata (cerchio giallo), poi il trasparente su tutto il pannello.', play:true, mode:'spot'},
      {n:'Ritocco e sfumatura', d:'Vernicia una zona e sfuma la base verso l\'esterno, poi il trasparente su tutto il pannello.', play:true, mode:'blend'}]},
    smontaggio:{name:'Smontaggio', icon:'🔧', levels:[
      {play:true, n:'Pezzo semplice', d:'Viti e clip: attrezzo giusto, ordine di lavoro e viti nel sacchetto.'},
      {play:true, n:'Con sensori e connettori', d:'Prima di staccare il pezzo si scollegano i connettori dei sensori e delle luci.'},
      {play:true, n:'Con airbag e alzacristallo', d:'Si mette in sicurezza l\'auto (batteria e airbag), si blocca il vetro, poi si smonta.'},
      {play:true, n:'Auto elettrica', d:'Alta tensione: disattivazione, attesa e misura dell\'assenza di tensione prima di smontare.'}]},
    cristalli:{name:'Cambio cristalli', icon:'🪟', levels:[
      {play:true, n:'Parabrezza semplice', d:'Tolgo modanature, taglio il vetro vecchio, preparo la flangia, incollo il vetro nuovo.'},
      {play:true, n:'Parabrezza con sensori', d:'In più si scollegano il sensore pioggia e lo specchietto, e si controlla la flangia.'},
      {play:true, n:'Parabrezza con telecamera', d:'In più si smonta la telecamera ADAS e dopo il montaggio si ricalibra.'},
      {play:true, n:'Lunotto con sbrinatore', d:'Si lavora sul vetro posteriore: sbrinatore, guarnizione e rimontaggio.'},
      {play:true, n:'Casi misti', d:'Imprevisti: caldo, tempi, controlli. Serve scegliere bene.'}]},
    mascheratura:{name:'Mascheratura', icon:'🎭', levels:[
      {play:true, n:'Pezzo smontato', d:'Il pezzo è fuori dall\'auto: si maschera poco, solo bordi e parti che non si verniciano.'},
      {play:true, n:'Parzialmente smontato', d:'Maniglia e specchietto tolti, il pannello resta sull\'auto: fessure e pannelli vicini.'},
      {play:true, n:'Non smontato', d:'Mascheratura completa: vetri, gomme, fari, pannelli vicini e fessure.'}]}
  };
  const STATION_DAMAGE = {carteggiatura:['graffio','ruggine'], lattoneria:['ammaccatura','grandine'], incartamento:['mascheratura'], verniciatura:['verniciatura'], smontaggio:['smontaggio'], cristalli:['cristalli']};
  const ONE_GROUP = {incartamento:1, verniciatura:1, smontaggio:1, cristalli:1};   // un solo percorso: niente scelta del tipo di danno
  /* bordi netti del pezzo smontato, in misure di riferimento (z lungo l'auto, y in altezza) */
  const CLIP = new Proxy({}, {get:(o,k)=>LAB.clipFor ? LAB.clipFor(k) : null});   // tagli netti dei pezzi: dipendono dall'auto
  const WITH_LEVELS = {carteggiatura:1, lattoneria:1, incartamento:1, verniciatura:1, smontaggio:1, cristalli:1};   // smontaggio, mascheratura e verniciatura: nessun livello
  const INFO = {
    smontaggio:'Togli i pezzi nell\'ordine giusto, con i DPI.', cristalli:'Cambia parabrezza e lunotto: taglio, primer, colla e posa.',
    carteggiatura:'Togli il danno dalla vernice con la carta abrasiva.', lattoneria:'Rimetti in forma la lamiera.',
    incartamento:'Proteggi quello che non va verniciato.', verniciatura:'Stendi la vernice a regola d\'arte.',
    detailing:'Lavaggio a mano, interni e protezione.', wrapping:'Pellicole adesive: progetta la tua auto in 3D e applicala.'};

  const prog = {
    get(){ return LAB.store.get('lab.game', {}) || {}; },
    done(st, dmg, lvl){ return !!this.get()[st+'|'+dmg+'|'+lvl]; },
    set(st, dmg, lvl, stars){ const p = this.get(), k = st+'|'+dmg+'|'+lvl; p[k] = Math.max(stars, p[k]||0); LAB.store.set('lab.game', p); },
    unlocked(st, dmg, lvl){ return lvl===0 || this.done(st, dmg, lvl-1); }
  };

  const G2w = ()=>{ LAB.g2.wrapProg = {done:(a)=>prog.done('wrapping',a,0), set:(a,s)=>prog.set('wrapping',a,0,s)}; };
  let chosenThisVisit = (()=>{ try{ return sessionStorage.getItem('lab.chosen')==='1'; }catch(e){ return false; } })();   // a ogni ingresso in laboratorio si sceglie auto e colore
  LAB.showGame = function(){
    LAB.state.view = 'game';
    if(LAB.viewer3d && LAB.viewer3d.disposeAll) LAB.viewer3d.disposeAll();
    const view = LAB.$('#view'); view.innerHTML = '';
    document.body.classList.add('gamemode');
    const root = LAB.el('section','gm'); root.id = 'pathbox';
    root.innerHTML =
      '<div class="gm-rotate"><div><span>📱↻</span><b>Ruota il dispositivo in orizzontale</b><small>Il laboratorio si gioca in orizzontale.</small></div></div>'+
      '<div class="gm-stage"></div>'+
      '<button class="gm-chip" type="button">🚗 Auto e colore</button>'+
      '<button class="gm-fs" type="button" aria-label="Schermo intero" title="Schermo intero">⛶</button>'+
      '<button class="gm-door" type="button" aria-label="Torna alla schermata iniziale" title="Torna alla schermata iniziale">🏠</button>'+
      '<div class="gm-hint">Trascina per girare l\'auto · rotella per lo zoom</div>'+
      '<aside class="gm-side"></aside>'+
      '<div class="gm-choose" hidden></div>';
    view.appendChild(root);
    const fsb = root.querySelector('.gm-fs'); fsb.onclick = ()=>{ const de = document.documentElement; try{ if(document.fullscreenElement) document.exitFullscreen(); else (de.requestFullscreen||de.webkitRequestFullscreen||(()=>{})).call(de); }catch(_){} }; if(!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen)) fsb.hidden = true;
    const stage = root.querySelector('.gm-stage'), side = root.querySelector('.gm-side'), choose = root.querySelector('.gm-choose'), chip = root.querySelector('.gm-chip');

    const saved = LAB.store.get('lab.paint', null);
    const paint = {color: saved&&saved.version===2&&/^#[0-9a-f]{6}$/i.test(saved.color||'') ? saved.color : '#6b7280', finish: saved&&['lucido','opaco','metallizzato'].includes(saved.finish) ? saved.finish : 'lucido'};
    const sel = {station:null, part:null, dmg:null, lvl:0};
    let car = null;

    function mountCar(){
      if(car) car.unmount();
      car = LAB.viewer3d.mount(stage, {view:'hero', transparent:true, paint, onPick:id=>{ if(sel.station==='lattoneria' && /^bumper/.test(id||'')) return; if(sel.station && LAB.stations[sel.station] && id && READY.includes(id.replace(/_l$/,'')) && (ST_PARTS[sel.station] ? ST_PARTS[sel.station].includes(id) : !/^(windshield|rearwindow)$/.test(id))){ sel.part = id; renderSetup(); } },
        onFail:()=>{ stage.insertAdjacentHTML('beforeend','<p class="gm-fail">Vista 3D non disponibile su questo dispositivo.</p>'); }});
    }

    /* ---- scelta veicolo e colore: sparisce appena si sceglie il colore ---- */
    function openChoose(){
      choose.hidden = false; chip.hidden = true;
      let step = 1;
      const draw = ()=>{
        if(step===1){
          choose.innerHTML = '<div class="gm-card"><h2>1 · Scegli il veicolo</h2><div class="gm-veh"></div></div>';
          const grid = choose.querySelector('.gm-veh'), cur = LAB.vehicles.current().id;
          LAB.vehicles.list().forEach(v=>{
            const b = LAB.el('button','gm-opt'); b.type='button'; b.setAttribute('aria-pressed', String(v.id===cur));
            b.innerHTML = '<strong>'+esc(v.name)+'</strong>'; b.onclick = ()=>{ LAB.vehicles.select(v.id); car.setVehicle(v.id); step = 2; draw(); };
            grid.appendChild(b);
          });
        } else {
          choose.innerHTML = '<div class="gm-card gm-card-low"><h2>2 · Scegli il colore</h2><p>L\'auto si colora subito. Toccando un colore si entra in laboratorio.</p><div class="gm-fin" role="group" aria-label="Finitura"></div><div class="gm-sw"></div>'+
            '<button class="gm-back" type="button">← cambia veicolo</button></div>';
          const sw = choose.querySelector('.gm-sw'), fin = choose.querySelector('.gm-fin');
          [['lucido','Lucido'],['opaco','Opaco'],['metallizzato','Metallizzato']].forEach(([k,n])=>{ const b = LAB.el('button','gm-fbtn'); b.type = 'button'; b.textContent = n; b.setAttribute('aria-pressed', String(paint.finish===k));
            b.onclick = ()=>{ paint.finish = k; LAB.store.set('lab.paint', {version:2, ...paint}); car.paint({...paint}); fin.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed', String(x===b))); }; fin.appendChild(b); });
          COLORS.forEach(([n,c])=>{ const b = LAB.el('button','gm-swatch'); b.type='button'; b.style.background = c; b.title = n; b.setAttribute('aria-label','Colore '+n);
            b.onclick = ()=>{ paint.color = c; LAB.store.set('lab.paint', {version:2, ...paint}); car.paint({...paint}); chosenThisVisit = true; try{ sessionStorage.setItem('lab.chosen','1'); }catch(e){} closeChoose(); };
            b.onmouseenter = ()=>car.paint({...paint, color:c}); /* l'anteprima al passaggio mantiene la finitura */ b.onmouseleave = ()=>car.paint({...paint});
            sw.appendChild(b); });
          choose.querySelector('.gm-back').onclick = ()=>{ step = 1; draw(); };
        }
      };
      draw();
    }
    function closeChoose(){ choose.hidden = true; chip.hidden = false; }
    chip.onclick = openChoose;
    /* tasto con la porta: torna alla schermata principale */
    root.querySelector('.gm-door').onclick = ()=>{ try{ sessionStorage.removeItem('lab.entered'); sessionStorage.removeItem('lab.resume'); }catch(_){}
      try{ if(LAB.viewer3d && LAB.viewer3d.disposeAll) LAB.viewer3d.disposeAll(); }catch(_){}
      document.body.classList.remove('gamemode'); LAB.showStart(); };

    /* se la pagina si ricarica (il telefono libera memoria) si riprende da dove si era */
    function keep(){ try{ if(sel.station) sessionStorage.setItem('lab.resume', JSON.stringify({st:sel.station, part:sel.part, dmg:sel.dmg, lvl:sel.lvl})); else sessionStorage.removeItem('lab.resume'); }catch(e){} }

    /* ---- menù di destra: le 6 postazioni ---- */
    function renderMenu(){
      sel.station = null; sel.part = null; sel.dmg = null; sel.lvl = 0; keep();
      side.className = 'gm-side';
      side.innerHTML = '<h2>Cosa vuoi fare?</h2><div class="gm-mode"><button type="button" data-m="pratica" aria-pressed="'+(LAB.menuMode!=='teoria')+'">🔧 PRATICA</button><button type="button" data-m="teoria" aria-pressed="'+(LAB.menuMode==='teoria')+'">📖 TEORIA</button><button type="button" data-m="quiz" aria-pressed="'+(LAB.menuMode==='quiz')+'">📚 QUIZ</button></div><div class="gm-menu"></div>';
      side.querySelectorAll('.gm-mode button').forEach(bt=>bt.onclick = ()=>{ LAB.menuMode = bt.dataset.m; renderMenu(); });
      const m = side.querySelector('.gm-menu');
      LAB.order.concat(['detailing','wrapping']).forEach(id=>{
        const d = LAB.stations[id] || (id==='wrapping' ? {num:8, short:'Wrapping'} : {num:7, short:'Car detailing'}), b = LAB.el('button','gm-st'); b.type='button'; b.dataset.st = id;
        b.innerHTML = '<i>'+LAB.icon(id)+'</i><span><b>'+d.num+'. '+esc(d.short)+'</b><small>'+esc(INFO[id]||'')+'</small></span><em>▶</em>';
        b.onclick = ()=>{ if(LAB.menuMode==='teoria'){ openTheory(id); return; } if(LAB.menuMode==='quiz'){ openQuiz(id); return; } sel.station = id; sel.part = null; sel.dmg = (STATION_DAMAGE[id]||[])[0]||null; sel.lvl = 0; keep(); if(id==='detailing') renderDetailing(); else if(id==='wrapping') G2.renderWrapping(cx, renderMenu); else renderSetup(); };
        m.appendChild(b);
      });
    }

    /* ---- teoria: il libro di didattica della postazione ---- */
    function openTheory(id){
      const ov = LAB.el('div','gm-theoryov'); ov.innerHTML = '<div class="gm-quizbar"><button class="gm-exit" type="button">← Indietro</button><b>'+esc((LAB.stations[id]||{short:id==='wrapping'?'Wrapping':'Car detailing'}).short)+' · Teoria</b></div><div class="gm-theorybody"></div>';
      root.appendChild(ov); const body = ov.querySelector('.gm-theorybody');
      let api = null; try{ api = LAB.libro.mount(body, {station:id}); }catch(e){ body.innerHTML = '<p style="padding:16px">La teoria di questa postazione arriva a breve.</p>'; }
      ov.querySelector('.gm-exit').onclick = ()=>{ try{ api && api.unmount(); }catch(_){} ov.remove(); };
    }

    /* ---- quiz teorico (20 domande a caso per livello) ---- */
    function openQuiz(st){
      const data = LAB.quizData && LAB.quizData[st]; if(!data){ LAB.modal('<h2 class="kg">QUIZ</h2><p>Le domande di questa postazione arrivano a breve.</p>', [{label:'OK'}]); return; }
      const ov = LAB.el('div','gm-quizov'); ov.innerHTML = '<div class="gm-quizbar"><button class="gm-exit" type="button">← Indietro</button><b>'+esc((LAB.stations[st]||{short:st==='wrapping'?'Wrapping':'Car detailing'}).short)+' · Quiz</b></div><div class="gm-quizbody"></div>';
      root.appendChild(ov); ov.querySelector('.gm-exit').onclick = ()=>ov.remove();
      try{ LAB.state.stationId = st; LAB.mountQuiz(ov.querySelector('.gm-quizbody'), Object.assign({stationId:st}, data)); }catch(e){ ov.querySelector('.gm-quizbody').textContent = 'Quiz non disponibile: '+e.message; }
    }
    LAB.g2.openQuiz = openQuiz;

    /* ---- car detailing: esterno, interni, teoria ---- */
    function renderDetailing(){
      side.className = 'gm-side gm-det-menu';
      side.innerHTML = '<header class="gs-head"><button class="gm-back" type="button">← postazioni</button><h2><i>'+LAB.icon('detailing')+'</i>Car detailing</h2></header>'+
        '<div class="gm-big"><button type="button" data-a="esterno"><b>🚿</b><span><strong>Lavaggio esterno</strong><small>Cerchi, prelavaggio, schiuma, due secchi, asciugatura, idrorepellente, protezione</small></span><em>'+(prog.done('detailing','esterno',0)?'⭐':'▶')+'</em></button>'+
        '<button type="button" data-a="interni"><b>🧽</b><span><strong>Pulizia interni</strong><small>Aspirazione, tappetini, plastiche, sedili, vetri, protezione antipolvere</small></span><em>'+(prog.done('detailing','interni',0)?'⭐':'▶')+'</em></button>'+
        '<button type="button" data-a="quiz"><b>📚</b><span><strong>Teoria · Quiz</strong><small>5 sezioni, 20 domande a caso ogni volta</small></span><em>▶</em></button></div>';
      side.querySelector('.gm-back').onclick = renderMenu;
      side.querySelectorAll('[data-a]').forEach(b=>b.onclick = ()=>{ const a = b.dataset.a;
        if(a==='quiz') return openQuiz('detailing');
        G2.dpiGate(root, 'detailing', ()=>a==='esterno' ? G2.playWash3D(cx, {save:stars=>prog.set('detailing',a,0,stars), again:()=>renderDetailing()}) : a==='interni' ? G2.playInterior3D(cx, {save:stars=>prog.set('detailing',a,0,stars), again:()=>renderDetailing()}) : G2.playDetailing(cx, a, {save:stars=>prog.set('detailing',a,0,stars), afterExit:()=>renderDetailing()})); });
    }

    /* ---- scelta di parte, danno e livello ---- */
    function renderSetup(){
      keep();
      const st = sel.station, d = LAB.stations[st], dmgs = STATION_DAMAGE[st]||[];
      side.className = 'gm-side gm-setup'; side.dataset.st = st;
      let h = '<header class="gs-head"><button class="gm-back" type="button">← postazioni</button><h2><i>'+LAB.icon(st)+'</i>'+esc(d.short)+'</h2><button class="gm-quizbtn" type="button">📚 Quiz</button></header>';
      h += '<section class="gs-parts"><h3>1 · Parte dell\'auto <small>(o toccala sull\'auto)</small></h3><div class="gm-grid">';
      const has = p=>{ try{ return !car || !car.hasPart || car.hasPart(p); }catch(_){ return true; } };
      (ST_PARTS[st]||(st==='lattoneria' ? PARTS.filter(p=>!/^bumper/.test(p)) : PARTS)).forEach(p=>{ h += '<button type="button" data-p="'+p+'" '+(READY.includes(p)&&has(p)?'':'disabled ')+(READY.includes(p)&&!has(p)?'class="gm-nopart" ':'')+'aria-pressed="'+(sel.part===p||sel.part===p+'_l')+'">'+esc(LAB.viewer3d.heroName(p))+(!READY.includes(p)?' <small>presto</small>':(has(p)?'':' <small>non su questa auto</small>'))+'</button>'; });
      h += '</div></section><section class="gs-rest">';
      if(dmgs.length){
        if(!ONE_GROUP[st]){
          h += '<h3>2 · Tipo di danno</h3><div class="gm-grid">';
          dmgs.forEach(k=>{ h += '<button type="button" data-d="'+k+'" aria-pressed="'+(sel.dmg===k)+'">'+DAMAGES[k].icon+' '+esc(DAMAGES[k].name)+'</button>'; });
          h += '</div>';
        }
        if(WITH_LEVELS[st] && sel.dmg){
          h += '<h3>'+(ONE_GROUP[st]?'2':'3')+' · Livello</h3><ol class="gm-lv">';
          DAMAGES[sel.dmg].levels.forEach((l,i)=>{
            const open = prog.unlocked(st, sel.dmg, i), done = prog.done(st, sel.dmg, i), playable = !!l.play;
            h += '<li><button type="button" data-l="'+i+'" '+(open?'':'disabled')+' aria-pressed="'+(sel.lvl===i)+'"><b>'+(i+1)+'</b><span><strong>'+esc(l.n)+'</strong></span><em>'+
              (done?'⭐':(open?(playable?'':'presto'):'🔒'))+'</em></button></li>';
          });
          h += '</ol><p class="gs-desc">'+esc((DAMAGES[sel.dmg].levels[sel.lvl]||{}).d||'')+'</p>';
        }
      }
      h += '</section><button class="gm-go" type="button" '+(sel.part?'':'disabled')+'>'+(sel.part?'INIZIA ▶':'Scegli una parte')+'</button>';
      side.innerHTML = h;
      side.querySelector('.gm-back').onclick = renderMenu;
      side.querySelector('.gm-quizbtn').onclick = ()=>openQuiz(st);
      side.querySelectorAll('[data-p]').forEach(b=>b.onclick = ()=>{ sel.part = b.dataset.p; renderSetup(); if(car && car.focus) car.focus(sel.part); });
      side.querySelectorAll('[data-d]').forEach(b=>b.onclick = ()=>{ sel.dmg = b.dataset.d; sel.lvl = 0; renderSetup(); });
      side.querySelectorAll('[data-l]').forEach(b=>b.onclick = ()=>{ sel.lvl = +b.dataset.l; renderSetup(); });
      side.querySelector('.gm-go').onclick = start;
    }

    /* ---- il lavoro vero e proprio ---- */
    /* modalità verifica: durante il lavoro niente suggerimenti (testi guida, descrizioni, conferme, fasce guida) */
    { const syncVer = ()=>{ const v = LAB.state.mode==='verifica' && root.classList.contains('working'); if(root.classList.contains('verifica')!==v) root.classList.toggle('verifica', v); };
      new MutationObserver(syncVer).observe(root, {attributes:true, attributeFilter:['class']}); syncVer(); }
    const cx = {root, side, chip, get car(){ return car; }, paint, CLIP, renderSetup:()=>(sel.station==='detailing' ? renderDetailing() : renderSetup()), esc};
    if(/[?&]facile\b/.test(location.search)) window.__dbg = {cx, sel, PARTS, READY, get car(){ return car; }, start:()=>start()};
    function start(){
      const st = sel.station, dmgLv = sel.dmg && DAMAGES[sel.dmg].levels[sel.lvl];
      const playable = dmgLv && dmgLv.play && ((st==='carteggiatura' && sel.dmg==='graffio') || st==='verniciatura' || st==='incartamento' || st==='smontaggio' || st==='cristalli' || (st==='lattoneria' && (sel.dmg==='ammaccatura' || sel.dmg==='grandine')));
      if(!playable){
        LAB.modal('<h2 class="kg">PRESTO DISPONIBILE</h2><p>Si giocano <b>Carteggiatura → Graffio → 4 livelli</b> e <b>Verniciatura → 3 livelli</b>, <b>Mascheratura</b> (3 livelli) e <b>Car detailing</b>. Il resto è già nel percorso e arriva nei prossimi passi.</p>', [{label:'OK'}]);
        return;
      }
      G2.dpiGate(root, st, ()=>{
        if(st==='incartamento') return G2.playMasking(cx, sel.part, dmgLv, {lvl:sel.lvl, save:stars=>prog.set('incartamento','mascheratura',sel.lvl,stars), again:()=>start()});
        if(st==='cristalli') return G2.playGlass(cx, sel.part, dmgLv, {lvl:sel.lvl, save:stars=>prog.set('cristalli','cristalli',sel.lvl,stars), again:()=>start()});
        if(st==='smontaggio') return G2.playDisassembly(cx, sel.part, dmgLv, {lvl:sel.lvl, save:stars=>prog.set('smontaggio','smontaggio',sel.lvl,stars), again:()=>start()});
        if(st==='lattoneria') return G2.playBodywork(cx, sel.part, dmgLv, {lvl:sel.lvl, kind:sel.dmg, save:stars=>prog.set('lattoneria',sel.dmg,sel.lvl,stars), again:()=>start()});
        if(st==='verniciatura') return G2.playPainting(cx, sel.part, dmgLv, {save:stars=>prog.set('verniciatura','verniciatura',sel.lvl,stars), again:()=>start()});
        playSanding(sel.part, dmgLv);
      });
    }

    function playSanding(part, lv){
      root.classList.add('working'); side.hidden = true; chip.hidden = true; root.querySelector('.gm-hint').hidden = true;
      const hud = LAB.el('div','gm-hud');
      hud.innerHTML =
        '<button class="gm-exit" type="button" aria-label="Indietro">← Indietro</button>'+
        '<div class="gm-title"><small>Carteggiatura · Graffio · Livello '+(sel.lvl+1)+'</small><b>'+esc(LAB.viewer3d.heroName(part))+'</b></div>'+
        '<div class="gm-bar" aria-label="Progresso"><i></i></div><span class="gm-pct">0%</span>'+
        '<div class="gm-tools"><button type="button" data-m="work" aria-pressed="true">🧽 Carteggia</button><button type="button" data-m="orbit" aria-pressed="false">✋ Gira</button></div>';
      const work = LAB.el('aside','gm-work'); work.innerHTML = '<div class="gw-steps"></div><div class="gw-tip"></div><div class="gw-body"></div>';
      const tip = work.querySelector('.gw-tip'), bar2 = work.querySelector('.gw-steps'), panel = work.querySelector('.gw-body');
      root.appendChild(hud); root.appendChild(work); LAB.g2.addTab(work, root);
      work.insertAdjacentHTML('afterbegin','<div class="gw-label">PASSAGGI E STRUMENTI</div>');
      const tagEl = LAB.el('div','gm-tag','PEZZO DA LAVORARE'); root.querySelector('.gm-stage').appendChild(tagEl);
      const drawerBtn = LAB.el('button',null,'🧰 Strumenti'); drawerBtn.type = 'button'; drawerBtn.className = 'gm-drawer-btn'; drawerBtn.onclick = ()=>work.classList.toggle('open'); hud.querySelector('.gm-tools').appendChild(drawerBtn);
      let W = null, over = false, finished = false;
      let done = ()=>{ if(W) W.exit(); hud.remove(); work.remove(); tagEl.remove(); root.classList.remove('working','wide','full'); side.hidden = false; chip.hidden = false; root.querySelector('.gm-hint').hidden = false; renderSetup(); };
      hud.querySelector('.gm-exit').onclick = ()=>done();
      car.work({part, bodyOnly:true, outward:/^(fender|rear)(_l)?$/.test(part), zoom:lv.zoom||1, clip:window.__clip||CLIP[part.replace(/_l$/,'')]||null, also: part==='door' || part==='door_l' ? ['handle'+(part.endsWith('_l')?'_l':'')] : part==='rdoor' || part==='rdoor_l' ? ['rhandle'+(part.endsWith('_l')?'_l':'')] : []}).then(w=>{
        if(!w){ LAB.modal('<h2 class="kr">PARTE NON DISPONIBILE</h2><p>Questa parte non si trova su questo veicolo. Scegline un\'altra.</p>', [{label:'OK', fn:done}]); return; }
        W = w; window.__W = w;
        const {ext} = w.frame, scr = [], rnd = (a,b)=>a+Math.random()*(b-a);
        /* 2 o 3 graffi, ciascuno una riga curva fatta di puntini sulla superficie */
        const nScr = lv.count||2, layer = w.dots(nScr*90, '#e9eef5', .013), trail = w.dots(3600, '#9aa3ad', .014);
        const idx = [];   // [{i, p, left}]
        const vis = {u:ext.u*(lv.zoom||1), v:ext.v*(lv.zoom||1)};   // metà della parte visibile
        for(let s=0;s<nScr;s++){
          let best = null;
          for(let tr=0; tr<140 && !(best && best.hit>=best.n*(tr<40 ? .97 : .7)); tr++){
            const wide = tr>=40;   // se al centro non c'è vernice (paraurti posteriore) si cerca ai lati
            const len = rnd(lv.len[0], lv.len[1]), ang = wide ? rnd(1.25,1.9) : rnd(-.8,.8), cu = wide ? rnd(.7,.98)*vis.u*(Math.random()<.5 ? -1 : 1) : rnd(-vis.u*.55, vis.u*.55), cv = rnd(-vis.v*.5, vis.v*(wide ? .9 : .5)), bend = rnd(-.2,.2), pts = [], n = Math.floor(len/.003)+1;
            let hit = 0;
            for(let k=0;k<n;k++){
              const t = k*.003/len - .5, a = cu + Math.cos(ang)*t*len + Math.sin(ang)*bend*len*t*t*4, b = cv + Math.sin(ang)*t*len - Math.cos(ang)*bend*len*t*t*4;
              const sp = w.surface(a, b); if(sp){ hit++; pts.push([sp,k]); }
            }
            if(!best || hit/n > best.hit/best.n) best = {pts, hit, n};
          }
          if(best && best.hit>=best.n*.6) best.pts.forEach(([sp,k])=>{ const j = layer.add(sp.point, sp.normal, .95, k%9===0 ? '#ffffff' : (lv.col||'#dfe6ee')); if(j>=0) idx.push({i:j, p:sp.point, left:1}); });
        }
        if(idx.length<25){ LAB.modal('<h2 class="kr">NESSUN DANNO GENERATO</h2><p>Riprova o scegli un\'altra parte.</p>', [{label:'OK', fn:done}]); return; }
        const total = idx.length; let cleared = 0, removed = 0, wrong = 0, strokes = 0, t0 = 0, warnT0 = 0; const warnOut = m=>{ const n = Date.now(); if(n-warnT0>2500){ warnT0 = n; LAB.errFlash(m); } };
        const bar = hud.querySelector('.gm-bar i'), pct = hud.querySelector('.gm-pct');
        const R = .03, TOL = .052, GOAL = /[?&]facile\b/.test(location.search) ? .2 : .97;   // raggio del tampone e distanza massima "vicino al graffio"
        const touch = (pt, k)=>{ k = k==null ? 1 : k;
          let near = false;
          for(const g of idx){
            const d = g.p.distanceTo(pt);
            if(d<TOL) near = true;
            if(g.left>0 && d<R){ if(g.st!==strokes){ g.st = strokes; g.dd = 0; } const d1 = Math.min((lv.dec||.22)*1.34*eff.speed*k, Math.max(0, .36*1.34-g.dd), g.left); g.dd += d1; g.left -= d1; removed += d1; if(g.left<=0){ g.left = 0; layer.setAlpha(g.i, 0); cleared++; } else layer.setAlpha(g.i, .95*g.left); }
          }
          return near;
        };
        LAB.errLog = []; let linear = 0, down = false, last = null, hist = [], mode = 'work', phase = 0, mistakes = 0, wipeT = null, wipeNext = null;
        w.mode('work'); const ptrs = new Set();
        const eff = {speed:1, bad:false, why:''};   // effetto degli strumenti scelti mentre si carteggia
        const setEff = ()=>{ const gr = +tools.grit, sp = tools.sup, wt = tools.wet, why = [];
          eff.speed = gr<lv.grit ? 1.7 : gr>lv.grit ? (gr>=lv.grit*1.9 ? .15 : .45) : 1; if(sp==='levigatrice') eff.speed *= 1.8; if(sp==='blocco') eff.speed *= .9;
          if(gr<lv.grit) why.push('carta troppo grossa: lascia graffi'); if(sp==='levigatrice') why.push('levigatrice troppo aggressiva'); if(wt==='dry') why.push('a secco si graffia'); if(gr>lv.grit) why.push('carta troppo fine: lavori lento');
          eff.bad = gr<lv.grit || sp==='levigatrice' || wt==='dry'; eff.why = why.join(' · '); };
        const cv = w.canvas;
        const move = e=>{
          if(!down || ptrs.size>1 || mode!=='work' || (finished && phase!==4 && phase!==7) || (phase!==2 && phase!==4 && phase!==7)) return;
          const h = w.pick(e); if(!h) return;
          if(phase===4){ if(wipeT){ const p = wipeT.move(h.point); bar.style.width = (p*100)+'%'; pct.textContent = Math.round(p*100)+'%'; if(p>=(G2.easy?.12:.96)){ const t = wipeT; wipeT = null; t.remove(); const f = wipeNext; setTimeout(f, 250); } } return; }
          if(last && last.distanceTo(h.point)<.005) return; last = h.point;
          if(!t0) t0 = performance.now();
          /* si carteggia a cerchi: una passata dritta lungo il segno toglie poco */
          hist.push(h.point.clone()); if(hist.length>16) hist.shift();
          let k = .03; if(hist.length>=9){ let L = 0, D = 0, pv = null; const cs = hist[0].clone().set(0,0,0); for(let a=1;a<hist.length;a++){ L += hist[a].distanceTo(hist[a-1]); const v = hist[a].clone().sub(hist[a-1]); if(pv && v.length()>1e-5 && pv.length()>1e-5) cs.add(pv.clone().cross(v).multiplyScalar(1/(v.length()*pv.length()))); pv = v; } for(let a=0;a<hist.length;a++) for(let b=a+1;b<hist.length;b++) D = Math.max(D, hist[a].distanceTo(hist[b])); k = D<.012 ? .03 : Math.max(.03, Math.min(1, (cs.length()-.8)/1.0)); }   /* conta solo il movimento che GIRA (somma delle curve nello stesso verso): una linea dritta o un avanti-e-indietro tolgono quasi niente */
          if(k<.5) linear++; else linear = 0;
          const near = touch(h.point, k);
          if(near && k<.5 && linear>=10) warnOut('Fai dei cerchi con la carta: passare dritto sul segno non lo toglie.');
          if(near && eff.bad){ wrong++; warnOut('Con questa carta o strumento rovini il pezzo: cambia la scelta.'); trail.add(h.point, h.normal, .6, '#c0392b'); }
          else if(near){ trail.add(h.point, h.normal, .35, '#aab3bd'); }
          else { wrong++; warnOut('Sei fuori dalla zona da lavorare.'); trail.add(h.point, h.normal, .6, '#c0392b'); }
          const p = cleared/total, pv = p>=GOAL ? 1 : Math.min(.99, removed/total); bar.style.width = (pv*100)+'%'; pct.textContent = Math.round(pv*100)+'%';
          if(p>=GOAL && !finished){ finished = true; const nx = phase===7 ? 3 : 5; LAB.errFlash && 0; { const t = LAB.el('div','gm-donetoast','✅ Zona carteggiata! Ora: '+(nx===5?'controllo':'pulizia')); root.appendChild(t); setTimeout(()=>t.remove(), 1800); } setTimeout(()=>setPhase(nx), 500); }
        };
        const dn = e=>{ ptrs.add(e.pointerId); if(ptrs.size>1){ down = false; return; } if(mode!=='work' || (phase!==2 && phase!==4 && phase!==7) || e.button!==0) return; work.classList.remove('open'); down = true; last = null; hist = []; strokes++; try{ cv.setPointerCapture(e.pointerId); }catch(_){} e.preventDefault(); move(e); };
        const up = e=>{ if(e) ptrs.delete(e.pointerId); down = false; };
        LAB.gestures(cv, w, {active:()=>mode==='work', start:e=>{ ptrs.clear(); dn(e); }, move:e=>move(e), end:e=>up(e)});
        if(/[?&]facile\b/.test(location.search)) window.__sandSim = ()=>{ if(phase!==2 && phase!==7) return 'phase'+phase; for(const g of idx) for(let k=0;k<30;k++){ strokes++; touch(g.p); } const p = cleared/total; bar.style.width = (p*100)+'%'; pct.textContent = Math.round(p*100)+'%'; if(p>=GOAL && !finished){ finished = true; setPhase(phase===7 ? 3 : 5); } return p; };
        cv.addEventListener('contextmenu', e=>e.preventDefault());
        hud.querySelectorAll('.gm-tools button').forEach(b=>b.onclick = ()=>{ mode = b.dataset.m; w.mode(mode);
          hud.querySelectorAll('.gm-tools button').forEach(x=>x.setAttribute('aria-pressed', String(x===b))); });

        /* ---- passaggi e scelta degli strumenti (sempre visibili nel pannello a destra) ---- */
        const ORDER = [0,1,2,5,6,7,3], SNAME = {0:'Sgrassa',1:'Strumenti',2:'Carteggia',5:'Controllo',6:'Grana fine',7:'Affina',3:'Pulizia'};
        const tools = {grit:null, sup:null, wet:null};
        /* scelta di sgrassante e panno, prima e dopo la carteggiatura */
        const DEG = (after)=>({q: after ? 'Carteggiatura finita. Quale sgrassante usi per pulire il pezzo?' : 'Quale sgrassante scegli prima di carteggiare?', tip:'Il silicone si toglie solo con prodotti fatti apposta. Vanno bene sia quelli a solvente sia quelli a base acqua.',
          o:[['Antisilicone a solvente',1,'Giusto: scioglie silicone, grasso e cera. Si stende col panno e si toglie subito, senza farlo asciugare sul pezzo.'],['Sgrassante a base acqua (antistatico)',1,'Giusto: toglie silicone e grasso, riduce l\'elettricità statica ed è adatto anche alle vernici ad acqua.'],['Diluente nitro',0,'No: aggredisce vernice e fondi e non è fatto per sgrassare.'],['Detersivo per piatti',0,'No: lascia residui e aloni e non rimuove il silicone.']]});
        const CLOTH = (after)=>{ const deep = lv.layer==='primer' || lv.layer==='lamiera';
          if(!after) return {q:'Con quale panno lo passi?', tip:'Si lavora a piccole zone, con due panni puliti.', o:[['Microfibra o panno senza pelucchi, poi un secondo asciutto',1,'Giusto: col primo scioglie lo sporco, col secondo lo togli prima che asciughi.'],['Panno adesivo antipolvere',0,'No: il panno adesivo serve solo alla fine per la polvere, non sgrassa.'],['Straccio di cotone vecchio',0,'No: lascia pelucchi e filacce sul pezzo.'],['Carta da cucina ruvida',0,'No: si sfalda e lascia fibre e piccoli graffi.']]};
          return deep ? {q:'E per gli ultimi residui di polvere prima del fondo?', tip:'Prima di spruzzare il fondo la superficie deve essere priva di polvere.', o:[['Dopo la microfibra, il panno adesivo antipolvere con tocco leggero',1,'Giusto: il panno adesivo cattura le ultime particelle prima di spruzzare.'],['Solo aria compressa',0,'No: sposta la polvere, che si rideposita sul pezzo.'],['Una passata di diluente con lo straccio',0,'No: rovina il fondo e lascia pelucchi.'],['La mano nuda, per sentire la polvere',0,'No: il sebo della pelle sporca la superficie.']]}
            : {q:'Con quale panno finisci la pulizia?', tip:'Dopo si lucida: il pezzo deve essere pulito e senza residui.', o:[['Microfibra pulita, poi un secondo panno asciutto',1,'Giusto: toglie i residui senza lasciare pelucchi, pronto per la lucidatura.'],['Panno adesivo antipolvere',0,'No: serve prima di spruzzare, non prima di lucidare.'],['Straccio di cotone sporco',0,'No: la polvere graffia di nuovo la vernice.'],['Spugna con detersivo',0,'No: lascia aloni e residui di sapone.']]}; };
        const askSeq = (list, then)=>{ let i = 0; const one = ()=>{ const Q = list[i], k = (i+1)+' di '+list.length;
          panel.innerHTML = '<h3>'+Q.q+'</h3><p class="gm-note">'+Q.tip+'</p>'+Q.o.map((o,j)=>'<button type="button" class="gm-q" data-i="'+j+'">'+esc(o[0])+'</button>').join('')+'<p class="gm-fb"></p>';
          panel.querySelectorAll('.gm-q').forEach(b=>b.onclick = ()=>{ const o = Q.o[+b.dataset.i], fb = panel.querySelector('.gm-fb');
            if(o[1]){ fb.className = 'gm-fb ok'; fb.textContent = o[2]; panel.querySelectorAll('button').forEach(x=>x.disabled = true); b.classList.add('good'); setTimeout(()=>{ i++; if(i<list.length) one(); else then(); }, 1300); }
            else { mistakes++; LAB.errFlash(o[2]); b.disabled = true; b.classList.add('bad'); fb.className = 'gm-fb bad'; fb.textContent = o[2]; } }); }; one(); };
        const CTRL = {q:'Come controlli di aver tolto tutti i segni?', tip:'I segni della carta si vedono solo con gli strumenti giusti.', o:[['Spia di carteggiatura, luce radente e mano guantata',1,'Giusto: la spia mostra i graffi, la luce radente le onde, la mano guantata i dislivelli.'],['A occhio, con luce frontale',0,'No: con la luce frontale i graffi e le onde non si vedono.'],['Con il dito nudo sulla superficie',0,'No: il sebo sporca il pezzo e non senti i graffi fini.'],['Guardando il colore della carta usata',0,'No: la carta non dice se il pezzo è a posto.']]};

        const QUESTIONS = [
          {t:'1 · Sgrassa la zona', q:'Prima di carteggiare, come pulisci il pezzo?', tip:'Grasso e silicone impastano la carta e si infilano nei graffi.',
           o:[['Sgrassante e panno pulito, poi panno asciutto',1,'Giusto: tolgono grasso e silicone.'],['Acqua e sapone, poi lascio asciugare all\'aria',0,'No: l\'acqua non scioglie il silicone e lascia aloni.'],['Diluente nitro con uno straccio',0,'No: il diluente aggredisce la vernice e lo straccio lascia pelucchi.'],['Soffio con aria compressa',0,'No: la polvere si sposta soltanto, grasso e silicone restano.']]},
          {t:'4 · Pulizia finale', q:'Hai finito di carteggiare. Cosa fai ora?', tip:'La polvere di carteggiatura rovina la lucidatura.',
           o:[['Sgrassante e panno, poi lucido con pasta abrasiva',1,'Giusto: pezzo pulito, poi lucidatura per riportare la brillantezza.'],['Lucido subito, tanto la polvere sparisce',0,'No: la polvere graffia di nuovo la vernice.'],['Passo la mano sulla zona per controllare',0,'No: il sebo delle dita sporca la superficie.'],['Lavo con acqua calda e sapone',0,'No: acqua e sapone lasciano aloni e non tolgono il silicone.']]}];
        if(lv.layer==='primer' || lv.layer==='lamiera') QUESTIONS[1] = {t:'4 · Pulizia finale', q:'Hai finito di carteggiare il danno profondo. Cosa fai ora?', tip:lv.layer==='lamiera' ? 'La lamiera nuda arrugginisce in poche ore: va protetta subito.' : 'Il bordo tra fondo e colore va sfumato e la zona pulita.',
          o:[[lv.layer==='lamiera' ? 'Sgrassante e panno, poi subito il fondo protettivo anti-ruggine' : 'Sgrassante e panno, poi stucco o fondo a seconda del danno',1,lv.layer==='lamiera' ? 'Giusto: la lamiera scoperta va protetta subito col fondo epossidico.' : 'Giusto: pezzo pulito, poi si ricostruisce lo spessore con fondo o stucco.'],['Lucido subito con pasta abrasiva',0,'No: la lucidatura è solo per la vernice finita, qui manca ancora il ciclo di verniciatura.'],['Lascio il pezzo all\'aria fino a domani',0,'No: la lamiera nuda si ossida in poche ore e la polvere si deposita.'],['Lavo con acqua e sapone e lascio asciugare',0,'No: l\'acqua sulla lamiera nuda causa ruggine e non toglie il silicone.']]};
        /* tutte le carte del modello precedente (P40–P600, a secco) più quelle fini per il lavoro a umido */
        const GD = {40:'via ruggine e vernice',80:'metallo e stucco grosso',120:'forma dello stucco',150:'stucco',180:'stucco fine',240:'finitura stucco, primo fondo',320:'fondo',400:'fondo fine',600:'finitura del fondo',800:'opacizzare il colore',1000:'colore fine',1500:'trasparente',2000:'trasparente fine',3000:'pre-lucidatura'};
        const GR_DRY = [40,80,120,150,180,240,320,400,600], GR_WET = [320,400,600,800,1000,1500,2000,3000];
        const SUP = [['mano','Tampone morbido'],['blocco','Blocco rigido'],['levigatrice','Levigatrice']];
        const SUPN = {mano:'tampone morbido', blocco:'blocco rigido', levigatrice:'levigatrice'};
        const lab = ()=>'P'+tools.grit+' · '+(tools.wet==='wet'?'a umido':'a secco')+' · '+SUPN[tools.sup];
        let pick = {};
        function renderTools(strict, fine){
          const st = strict ? pick : tools, keep = panel.scrollTop;
          const grits = st.wet==='dry' ? GR_DRY : st.wet==='wet' ? GR_WET : [];
          panel.innerHTML = '<h3>1 · Come si usa</h3><div class="gm-ch c2" data-k="wet"><button type="button" data-v="wet" aria-pressed="'+(st.wet==='wet')+'">💧 A umido</button><button type="button" data-v="dry" aria-pressed="'+(st.wet==='dry')+'">🏜️ A secco</button></div>'+
            '<h3>2 · Carta abrasiva</h3>'+(grits.length ? '<div class="gm-ch c4" data-k="grit">'+grits.map(g=>'<button type="button" data-v="'+g+'" title="'+GD[g]+'" aria-pressed="'+(+st.grit===g)+'">P'+g+'</button>').join('')+'</div>'+
              '<p class="gm-note">'+(st.grit ? 'P'+st.grit+': '+GD[st.grit] : 'Tocca una grana')+'</p>' : '<p class="gm-note">Scegli prima se lavori a umido o a secco: le carte cambiano.</p>')+
            '<h3>3 · Supporto</h3><div class="gm-ch c3" data-k="sup">'+SUP.map(([v,d])=>'<button type="button" data-v="'+v+'" aria-pressed="'+(st.sup===v)+'">'+d+'</button>').join('')+'</div>'+
            (strict ? '<button class="gm-go" type="button" '+(st.grit&&st.sup&&st.wet?'':'disabled')+'>CONFERMA</button>' : '')+'<p class="gm-fb"></p>';
          const fb = panel.querySelector('.gm-fb');
          panel.querySelectorAll('.gm-ch button').forEach(b=>b.onclick = ()=>{ const k = b.parentNode.dataset.k;
            if(k==='grit') st.grit = +b.dataset.v; else st[k] = b.dataset.v;
            if(k==='wet'){ const L = st.wet==='dry' ? GR_DRY : GR_WET; if(strict){ if(!L.includes(+st.grit)) st.grit = null; } else if(!L.includes(+st.grit)) st.grit = L.reduce((p,c)=>Math.abs(c-st.grit)<Math.abs(p-st.grit)?c:p); }
            renderTools(strict, fine);
            if(!strict){ setEff(); hudLab(); const f = panel.querySelector('.gm-fb'); f.className = 'gm-fb '+(eff.bad||eff.speed<.5?'bad':'ok'); f.textContent = eff.why || 'Scelta adatta a questo graffio.'; } });
          panel.scrollTop = keep;
          if(strict && fine) panel.querySelector('.gm-go').onclick = ()=>{ const err = [], GF = nextFine(lv.grit), f = panel.querySelector('.gm-fb');
            if(+pick.grit<=lv.grit) err.push('Per affinare serve una grana più fine di P'+lv.grit+'.');
            else if(+pick.grit>GF) err.push('Troppo fine di colpo: dopo P'+lv.grit+' il passo giusto è P'+GF+'.');
            else if(+pick.grit<GF) err.push('Il salto è troppo piccolo: il passo giusto è P'+GF+'.');
            if(pick.sup!=='mano') err.push('Per affinare serve il tampone morbido.');
            if(pick.wet!=='wet') err.push('La finitura si fa a umido.');
            if(!err.length){ tools.grit = GF; tools.sup = 'mano'; tools.wet = 'wet'; f.className = 'gm-fb ok'; f.textContent = 'Giusto: P'+GF+' a umido con tampone morbido.'; panel.querySelectorAll('button').forEach(x=>x.disabled = true); setTimeout(()=>setPhase(7), 1000); }
            else { mistakes++; LAB.errFlash(err[0]); f.className = 'gm-fb bad'; f.innerHTML = err.map(esc).join('<br>'); } };
          else if(strict) panel.querySelector('.gm-go').onclick = ()=>{ const err = [], G0 = lv.grit;
            if(+pick.grit===3000) err.push('P3000 è per la lucidatura: per togliere il graffio serve P'+G0+'.');
            else if(+pick.grit<G0) err.push(+pick.grit<=320 ? 'La carta è troppo grossa: lascerebbe graffi più profondi del danno.' : 'Troppo aggressiva per questo graffio: serve P'+G0+'.');
            else if(+pick.grit>G0) err.push('Troppo fine: il graffio nel colore non si toglie, serve P'+G0+'.');
            if(pick.sup!=='mano') err.push(pick.sup==='blocco' ? 'Il blocco rigido va bene per stucco e piani, non per un graffio sulla vernice.' : 'La levigatrice è troppo aggressiva per un graffio superficiale.');
            if(pick.wet!=='wet') err.push('La vernice si carteggia a umido: meno polvere, meno graffi.');
            const f = panel.querySelector('.gm-fb');
            if(!err.length){ tools.grit = lv.grit; tools.sup = 'mano'; tools.wet = 'wet'; setEff(); f.className = 'gm-fb ok'; f.textContent = 'Scelta giusta: P'+lv.grit+' a umido con tampone morbido.'; panel.querySelectorAll('button').forEach(x=>x.disabled = true); setTimeout(()=>setPhase(2), 1000); }
            else { mistakes++; LAB.errFlash(err[0]); f.className = 'gm-fb bad'; f.innerHTML = err.map(esc).join('<br>'); } };
        }
        const nextFine = g=>{ const i = GR_WET.indexOf(g); return GR_WET[Math.min(GR_WET.length-1, (i<0?0:i)+1)]; };
        function hudLab(){ const t = panel.querySelector('.gm-cur'); if(t) t.textContent = lab(); }
        function startWipe(n){
          phase = 4; root.classList.remove('wide'); root.classList.add('full'); work.classList.remove('open'); setTimeout(()=>{ if(W) W.refit(); }, 140);
          bar.style.width = '0%'; pct.textContent = '0%';
          tip.innerHTML = '<b>'+(n===0?'Sgrassa col panno':'Pulisci col panno')+'</b><span>Tieni premuto e passa il panno su tutto il pezzo: la percentuale è in alto.</span>';
          wipeT = G2.makeWipe(W, {color: n===0 ? '#9a8d6c' : '#b8b2a6', size:.03});
          wipeNext = ()=>{ bar.style.width = (Math.min(1,removed/total)*100)+'%'; pct.textContent = Math.round(Math.min(1,removed/total)*100)+'%'; if(n===0) setPhase(1); else end(); };
        }
        function setPhase(n){
          phase = n; root.classList.add('working'); root.classList.toggle('wide', n!==2 && n!==7); root.classList.toggle('full', n===2 || n===7); work.classList.toggle('open', n!==7); setTimeout(()=>{ if(W) W.refit(); }, 140);
          { const cur = ORDER.indexOf(n); bar2.innerHTML = ORDER.map((ph,i)=>'<span class="'+(i<cur?'ok':(i===cur?'on':''))+'"><b>'+(i<cur?'✓':i+1)+'</b>'+SNAME[ph]+'</span>').join(''); }
          panel.innerHTML = '';
          if(n===0||n===3){ const after = n===3; tip.innerHTML = '<b>'+(after?'Pulizia finale':'1 · Sgrassa la zona')+'</b><span>'+(after?'Prima si toglie la polvere di carteggiatura, poi si va avanti.':'Grasso e silicone impastano la carta e si infilano nei graffi.')+'</span>'; startWipe(n); }
          else if(n===5){ tip.innerHTML = '<b>Controllo</b><span>Prima di finire controlla che non restino segni.</span>'; setTimeout(()=>setPhase(6), 900); }
          else if(n===6){ tip.innerHTML = '<b>Grana fine</b><span>Ora si affina: serve una grana più fine per togliere i segni della carta precedente.</span>'; pick = {}; renderTools(true, true); }
          else if(n===7){ for(const g of idx){ g.left = 1; layer.setAlpha(g.i, .55); } cleared = 0; removed = 0; finished = false; eff.speed = 1; eff.bad = false; eff.why = ''; bar.style.width = '0%'; pct.textContent = '0%'; tip.innerHTML = '<b>Affina</b><span>Ripassa tutta la zona a <b>piccoli cerchi</b> con la carta fine: servono per togliere i segni lasciati dalla grana precedente.</span>'; panel.innerHTML = '<p class="gm-note">Carta P'+tools.grit+' · a umido · tampone morbido. Fai piccoli cerchi e ripassa più volte.</p>'; }
          else if(false){ startWipe(n); }
          else if(n===0||n===3){ const Q = LAB.choiceFix(QUESTIONS[n===0?0:1]);
            tip.innerHTML = '<b>'+Q.t+'</b><span>'+Q.tip+'</span>';
            panel.innerHTML = '<h3>'+Q.q+'</h3>'+Q.o.map((o,i)=>'<button type="button" class="gm-q" data-i="'+i+'">'+esc(o[0])+'</button>').join('')+'<p class="gm-fb"></p>';
            panel.querySelectorAll('.gm-q').forEach(b=>b.onclick = ()=>{ const o = Q.o[+b.dataset.i], fb = panel.querySelector('.gm-fb');
              if(o[1]){ fb.className = 'gm-fb ok'; fb.textContent = o[2]; panel.querySelectorAll('button').forEach(x=>x.disabled = true); b.classList.add('good');
                setTimeout(()=>startWipe(n), 1100); }
              else { mistakes++; LAB.errFlash(o[2]); b.disabled = true; b.classList.add('bad'); fb.className = 'gm-fb bad'; fb.textContent = o[2]; } });
          } else if(n===1){
            tip.innerHTML = '<b>2 · Scegli gli strumenti</b><span>Il graffio è '+lv.hint+'.</span>'; pick = {}; renderTools(true);
          } else {
            tip.innerHTML = '<b>3 · Carteggia</b><span>Fai <b>piccoli cerchi</b> con la carta sulle <b>righe chiare</b> e <b>ripassa più volte</b>: una passata sola non basta. Resta vicino: non consumare vernice sana. Puoi cambiare carta e supporto quando vuoi.</span>';
            renderTools(false); panel.insertAdjacentHTML('afterbegin','<p class="gm-cur"></p>'); hudLab();
          }
        }
        LAB.preQuiz('carteggiatura', root, 6, m=>{ mistakes += m; setPhase(0); });
        function end(){
          const secs = Math.round((performance.now()-t0)/1000), badFrac = wrong/Math.max(1, wrong+trail.count-wrong);
          const stars = Math.max(1, (badFrac<.12 ? 3 : badFrac<.3 ? 2 : 1) - (mistakes>=3 ? 1 : 0));
          prog.set('carteggiatura','graffio', sel.lvl, stars);
          const next = sel.lvl+1 < DAMAGES.graffio.levels.length;
          setTimeout(()=>{ const VER = LAB.state.mode==='verifica'; const res = ()=>LAB.modal('<h2 class="kg">GRAFFIO RIMOSSO!</h2>'+LAB.verScore(mistakes+Math.floor(wrong/4)).html+LAB.errListHtml()+'<p>Tempo: <b>'+secs+' s</b>'+(VER ? '' : ' · passaggi fuori zona: <b>'+wrong+'</b> · errori di scelta: <b>'+mistakes+'</b>')+'</p>'+(VER ? '' : '<p>'+(lv.layer==='lamiera' ? 'Metallo a vista: adesso serve subito il fondo anti-ruggine.' : stars===3 ? 'Lavoro pulito: hai consumato solo il graffio.' : 'Hai carteggiato anche vernice sana: la prossima volta resta più vicino al graffio.')+'</p>')+
            (next ? '<p>Hai sbloccato il livello '+(sel.lvl+2)+': <b>'+esc(DAMAGES.graffio.levels[sel.lvl+1].n.toLowerCase())+'</b>.</p>' : ''),
            [{label:'RIGIOCA', cls:'red', fn:()=>{ done(); start(); }}, {label:'TORNA AL MENÙ', fn:done}]); LAB.finishScreen(done, res); }, 350);
        }
      });
    }

    try{ const m0 = sessionStorage.getItem('lab.mode'); if(m0==='verifica' && LAB.state.mode!=='verifica') LAB.state.mode = 'verifica'; }catch(_){}
    try{ const c = sessionStorage.getItem('lab.crash'), u = sessionStorage.getItem('lab.unload'); sessionStorage.removeItem('lab.crash'); sessionStorage.removeItem('lab.unload');
      if(c || (u && Date.now()-(+u) < 60000 && sessionStorage.getItem('lab.resume'))) setTimeout(()=>{ try{ LAB.modal('<h2 class="kr">Il gioco si è riavviato</h2><p>'+esc(c || 'La pagina è stata ricaricata dal dispositivo (probabile memoria piena).')+'</p><p>Il lavoro in corso va rifatto dall\'inizio. Modalità: <b>'+(LAB.state.mode==='verifica'?'verifica':'lezione')+'</b>.</p>', [{label:'OK'}]); }catch(_){} }, 900); }catch(_){}
    G2w(); mountCar(); renderMenu();
    if(!chosenThisVisit) openChoose(); else closeChoose();
    try{ const r = JSON.parse(sessionStorage.getItem('lab.resume')||'null');
      if(r && chosenThisVisit && r.st && (LAB.stations[r.st] || r.st==='detailing' || r.st==='wrapping')){
        sel.station = r.st; sel.part = r.part||null; sel.dmg = r.dmg||null; sel.lvl = r.lvl||0;
        if(r.st==='detailing') renderDetailing(); else if(r.st==='wrapping') G2.renderWrapping(cx, renderMenu); else { renderSetup(); if(sel.part && car && car.focus) setTimeout(()=>{ try{ car.focus(sel.part); }catch(e){} }, 600); }
      } }catch(e){}
  };
  LAB.showMap = LAB.showGame;   // dalla porta si entra direttamente nel laboratorio-game
})();
