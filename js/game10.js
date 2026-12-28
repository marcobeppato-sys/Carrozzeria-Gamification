/* ===== GAME 10: SMONTAGGIO 3D (viti a cerchi, clip, connettori, batteria/alta tensione, ordine di lavoro) ===== */
(function(){
  const LAB = window.LAB, G2 = LAB.g2, esc = s=>String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const rnd = (a,b)=>a+Math.random()*(b-a);
  const shuffle = a=>{ const r = a.slice(); for(let i=r.length-1;i>0;i--){ const j = Math.floor(Math.random()*(i+1)); [r[i],r[j]] = [r[j],r[i]]; } return r; };

  const T_SCREW = [['bussola','🔩','Bussola o chiave Torx della misura giusta','Si incastra bene sulla testa della vite'],['piatto','🪛','Cacciavite piatto','Scivola sulla testa'],['pinza','🗜️','Pinza o pappagallo','Stringe e spana la vite'],['martello','🔨','Martello','Non serve a svitare']];
  const W_SCREW = {piatto:'Il cacciavite piatto scivola e rovina la testa della vite: serve la bussola o il Torx giusto.', pinza:'La pinza spana la testa della vite e poi non si toglie più.', martello:'Il martello non svita: rovina la vite e il pannello.'};
  const T_CLIP = [['leva','🪝','Leva in plastica per clip','Sgancia senza graffiare la vernice'],['cacciavite','🪛','Cacciavite in metallo','Graffia la vernice e rompe la clip'],['tenaglie','🗜️','Tenaglie','Spezzano la clip'],['mano','✋','Strappo con la mano','Rompe la clip e il pannello']];
  const W_CLIP = {cacciavite:'Il cacciavite in metallo graffia la vernice e spezza la clip: serve la leva in plastica.', tenaglie:'Le tenaglie schiacciano e spezzano la clip.', mano:'Strappare a mano rompe la clip e il rivestimento.'};
  const T_CONN = [['mano','🧤','Mano con guanto: premi la linguetta e sfila','Il connettore si sgancia senza forzare'],['pinza','🗜️','Pinza','Rompe la linguetta di sgancio'],['tira','🪢','Tirare il cavo','Strappa i fili dal connettore'],['tronchese','✂️','Tronchese','Taglia il cablaggio']];
  const W_CONN = {pinza:'La pinza rompe la linguetta di sgancio del connettore.', tira:'Tirare il cavo strappa i fili: si preme la linguetta e si sfila il connettore.', tronchese:'Tagliare il cablaggio è un danno: i connettori si sganciano.'};

  const easy = ()=>!!G2.easy;
  /* ---- ordine da rispettare: si toccano le azioni nell'ordine giusto ---- */
  const orderStep = o=>({name:o.name, tip:o.tip, layout:'wide', enter(S){
    const items = o.items.map((it,i)=>({t:it[0], w:it[1], i})); let next = 0;
    S.html('<h3>'+esc(o.title)+'</h3><p class="gm-note">'+esc(o.note)+'</p>'+shuffle(items).map(it=>'<button type="button" class="gm-q" data-i="'+it.i+'">'+esc(it.t)+'</button>').join('')+'<p class="gm-fb"></p>');
    const fb = S.panel.querySelector('.gm-fb');
    S.panel.querySelectorAll('.gm-q').forEach(b=>b.onclick = ()=>{ const i = +b.dataset.i; if(b.disabled) return;
      if(i===next){ b.disabled = true; b.classList.add('good'); b.textContent = (next+1)+' · '+items[i].t; next++; S.progress(next/items.length); fb.className = 'gm-fb ok'; fb.textContent = items[i].w;
        if(next===items.length) setTimeout(()=>S.next(), 1100); }
      else { const why = 'Non ancora. Prima: '+items[next].t.charAt(0).toLowerCase()+items[next].t.slice(1)+'.'; S.mistake(why); b.classList.add('bad'); setTimeout(()=>b.classList.remove('bad'), 500); fb.className = 'gm-fb bad'; fb.textContent = why; } });
  }});

  /* ---- scelta singola con spiegazione ---- */
  const pickStep = o=>({name:o.name, tip:o.tip, layout:'wide', enter(S){
    const opts = shuffle(o.opts);
    S.html('<h3>'+esc(o.q)+'</h3>'+opts.map((x,i)=>'<button type="button" class="gm-q" data-i="'+i+'">'+esc(x[0])+'</button>').join('')+'<p class="gm-fb"></p>');
    S.panel.querySelectorAll('.gm-q').forEach(b=>b.onclick = ()=>{ const x = opts[+b.dataset.i], fb = S.panel.querySelector('.gm-fb');
      if(x[1]){ S.panel.querySelectorAll('.gm-q').forEach(y=>y.disabled = true); b.classList.add('good'); fb.className = 'gm-fb ok'; fb.textContent = x[2]; S.progress(1); setTimeout(()=>S.next(), 1200); }
      else { b.disabled = true; b.classList.add('bad'); S.mistake(x[2]); fb.className = 'gm-fb bad'; fb.textContent = x[2]; } });
  }});

  /* ---- elementi da smontare sul pezzo: viti (cerchi col dito), clip e connettori (un tocco) ---- */
  const fastenerStep = o=>({name:o.name, tip:o.tip, layout:'full', enter(S){
    const w = S.w, ext = w.frame.ext; let cur = null;
    S.html('<h3>Cosa usi?</h3><div class="det-tools">'+o.tools.map(([id,em,nm,ds])=>'<button type="button" data-id="'+id+'" aria-pressed="false"><b>'+em+'</b><span>'+esc(nm)+'<small>'+esc(ds)+'</small></span></button>').join('')+'</div><p class="gm-note">'+esc(o.note)+'</p><p class="gm-count"></p><p class="gm-fb"></p>');
    const countEl = S.panel.querySelector('.gm-count'), fb = S.panel.querySelector('.gm-fb');
    S.panel.querySelectorAll('.det-tools button').forEach(b=>b.onclick = ()=>{ cur = b.dataset.id; S.panel.querySelectorAll('.det-tools button').forEach(x=>x.setAttribute('aria-pressed', String(x===b)));
      if(o.ok.includes(cur)){ fb.className = 'gm-fb ok'; fb.textContent = 'Attrezzo giusto.'; } else { const m = o.why[cur]; S.mistake(m); fb.className = 'gm-fb bad'; fb.textContent = m; } });
    const guide = w.dots(520, o.color, LAB.state.mode==='verifica' ? .018 : .026), done = w.dots(520, '#34c759', .03);
    /* posizioni distanziate, verso i bordi (viti e clip) o dentro il pezzo (connettori) */
    const T = [], want = o.n, tries = 600; let k = 0;
    while(T.length<want && k++<tries){
      const edge = o.where==='edge', side = Math.random()<.5 ? -1 : 1;
      const a = edge ? (Math.random()<.4 ? -rnd(.6,.8)*ext.u : rnd(-.7,.25)*ext.u) : rnd(-.55,.2)*ext.u;
      const b = edge ? (a<-.55*ext.u ? rnd(-.7,.7)*ext.v : side*rnd(.55,.75)*ext.v) : rnd(-.5,.5)*ext.v;
      const sp = (o.glass && G2.glassPick) ? G2.glassPick(w, o.where) : w.surface(a, b); if(!sp) continue;
      if(T.some(t=>t.sp.point.distanceTo(sp.point)<.16)) continue;
      T.push({a, b, sp, g:[], d:[], acc:0, last:null, done:false}); }
    const r = o.kind==='screw' ? .03 : .024;
    T.forEach(t=>{ for(let q=0;q<14;q++){ const an = q/14*Math.PI*2, sp = q===13 ? t.sp : (w.surface(t.a+Math.cos(an)*r*1.15, t.b+Math.sin(an)*r*1.15) || t.sp);
        const gi = guide.add(sp.point, sp.normal, .9), di = done.add(sp.point, sp.normal, 0); if(gi>=0) t.g.push(gi); if(di>=0) t.d.push(di); } });
    /* assi locali per misurare l'angolo del dito attorno alla vite */
    T.forEach(t=>{ const n = t.sp.normal.clone(), ax = Math.abs(n.x)<.9 ? n.clone().set(1,0,0) : n.clone().set(0,1,0); t.t1 = ax.sub(n.clone().multiplyScalar(ax.dot(n))).normalize(); t.t2 = n.clone().cross(t.t1).normalize(); });
    let nDone = 0, fin = false, lastW = 0; const turns = easy() ? .25 : (o.turns||1.4);
    const upd = ()=>{ countEl.textContent = o.label+': '+nDone+' / '+T.length; S.progress(nDone/(T.length||1)); };
    const finish = t=>{ t.done = true; nDone++; t.g.forEach(i=>guide.setAlpha(i,0)); t.d.forEach(i=>done.setAlpha(i,.95)); upd();
      if(nDone>=T.length && !fin){ fin = true; S.setMove(null); fb.className = 'gm-fb ok'; fb.textContent = o.after; setTimeout(()=>{ guide.remove(); done.remove(); S.next(); }, 900); } };
    upd();
    S.setMove((h,e)=>{
      const now = performance.now(), dn = !e || e.type==='pointerdown';
      const hit = T.find(t=>!t.done && t.sp.point.distanceTo(h.point) < (o.kind==='screw' ? .06 : .07));
      if(!hit){ if(dn && now-lastW>1400){ lastW = now; if(cur && o.ok.includes(cur)) LAB.errFlash(o.miss); } T.forEach(t=>{ t.last = null; }); return; }
      if(!cur){ if(now-lastW>1500){ lastW = now; LAB.errFlash('Scegli prima l\'attrezzo nel pannello (🧰 Pannello).'); } return; }
      if(!o.ok.includes(cur)){ if(now-lastW>1800){ lastW = now; S.mistake(o.why[cur]); } return; }
      if(o.kind==='tap'){ if(dn) finish(hit); return; }
      /* vite: conta la rotazione attorno al centro */
      const d = h.point.clone().sub(hit.sp.point), ang = Math.atan2(d.dot(hit.t2), d.dot(hit.t1));
      if(hit.last!=null){ let da = ang-hit.last; if(da>Math.PI) da -= 2*Math.PI; if(da<-Math.PI) da += 2*Math.PI; if(Math.hypot(d.dot(hit.t1), d.dot(hit.t2))>.012) hit.acc += Math.abs(da); }
      hit.last = ang; const p = Math.min(1, hit.acc/(Math.PI*2*turns));
      hit.d.forEach(i=>done.setAlpha(i, p*.9)); hit.g.forEach(i=>guide.setAlpha(i, .9*(1-p*.6)));
      if(p>=1) finish(hit);
    });
  }, leave(){}});


  G2.stepKit = {orderStep, pickStep, fastenerStep, shuffle, rnd, esc};

  G2.playDisassembly = function(cx, part, lvInfo, hooks){
    const {CLIP} = cx, {orderStep, pickStep, fastenerStep} = G2.stepKit, lvl = (hooks && hooks.lvl) | 0, part0 = part.replace(/_l$/,'');

    /* ---- passi ---- */
    const PRE = orderStep({name:'Prepara il lavoro', tip:'Prima di toccare il pezzo si <b>prepara il lavoro</b>: procedura, foto, protezioni e contenitori. Ci sono i <b>DPI</b>: guanti, occhiali e scarpe.', title:'Cosa fai prima di smontare?', note:'Tocca le azioni nell\'ordine giusto.',
      items:[['Leggi la procedura del costruttore','Dice l\'ordine di smontaggio, le viti da togliere e le coppie di serraggio.'],['Fotografa il pezzo e i dintorni','Le foto servono per il rimontaggio: clip, cavi e viti tornano nel posto giusto.'],['Proteggi la vernice vicina con il telo','Attrezzi e pezzi possono graffiare i pannelli attorno.'],['Prepara sacchetti e carrello per viti e pezzi','Così ogni vite e ogni pezzo ha il suo posto e nulla si perde.']]});
    const BATT = orderStep({name:'Batteria e airbag', tip:'Con <b>sensori e airbag</b> nel pezzo si lavora senza alimentazione: prima si toglie il corrente e si aspetta, poi si smonta.', title:'Metti l\'auto in sicurezza', note:'Tocca le azioni nell\'ordine giusto.',
      items:[['Spegni il quadro e togli la chiave','Con il quadro spento l\'impianto non è in funzione.'],['Scollega il polo negativo della batteria','Si toglie prima il negativo (massa): non ci sono scintille se la chiave tocca la carrozzeria.'],['Aspetta il tempo indicato dal costruttore','Airbag e centraline restano carichi per qualche minuto.'],['Poi lavora vicino all\'airbag e ai sensori','Solo ora il rischio che l\'airbag si apra è ridotto.']]});
    const HV = orderStep({name:'Alta tensione', tip:'L\'<b>auto elettrica</b> ha cavi arancioni ad <b>alta tensione</b>: sono pericolosi per la vita. Serve una procedura precisa e personale formato.', title:'Disattiva l\'alta tensione', note:'Tocca le azioni nell\'ordine giusto.',
      items:[['Spegni l\'auto e allontana la chiave','Con l\'auto spenta e la chiave lontana nessuno può riavviarla per sbaglio.'],['Indossa i guanti isolanti e metti il cartello di avviso','I guanti isolanti si controllano prima; il cartello avvisa gli altri.'],['Scollega il connettore di servizio dell\'alta tensione','Stacca la batteria ad alta tensione dal resto dell\'impianto.'],['Attendi il tempo di scarica del costruttore','I condensatori hanno ancora carica anche dopo lo scollegamento.'],['Misura con il tester che non ci sia tensione','Solo la misura dà la certezza che i cavi arancioni sono senza tensione.']]});
    const CONN = n=>fastenerStep({name:'Connettori', tip:'Prima di staccare il pezzo si <b>scollegano i connettori</b> dei fili (sensori, fari, luci): premi la linguetta e sfila, mai tirare i cavi.', note:'Scegli come scolleghi e tocca ogni connettore (puntini gialli).', kind:'tap', n, where:'inner', tools:T_CONN, ok:['mano'], why:W_CONN, color:'#ffd60a', label:'Connettori scollegati', after:'Connettori scollegati.', miss:'Tocca il connettore, il puntino giallo.'});
    const SCREW = n=>fastenerStep({name:'Viti', tip:'Le viti si tolgono con l\'attrezzo giusto, <b>girando in cerchio</b> con il dito sul puntino. Mettile nel sacchetto con la posizione.', note:'Scegli la chiave e gira il dito in cerchio sopra ogni vite (puntini gialli).', kind:'screw', n, where:'edge', tools:T_SCREW, ok:['bussola'], why:W_SCREW, color:'#ffd60a', label:'Viti tolte', after:'Tutte le viti sono nel sacchetto.', miss:'Gira il dito in cerchio sopra la vite.', turns:1.4});
    const CLIPS = n=>fastenerStep({name:'Clip', tip:'Le clip si sganciano con la <b>leva in plastica</b>: non graffia la vernice e le clip si rompono meno.', note:'Scegli la leva e tocca ogni clip (puntini gialli).', kind:'tap', n, where:'edge', tools:T_CLIP, ok:['leva'], why:W_CLIP, color:'#ffd60a', label:'Clip sganciate', after:'Clip sganciate senza danni.', miss:'Tocca la clip, il puntino giallo.'});
    const OFF = pickStep({name:'Stacca il pezzo', tip:'Con viti, clip e cavi staccati il pezzo si <b>toglie</b> con attenzione e si appoggia bene.', q:'Come togli il pezzo e dove lo appoggi?', opts:[
      ['In due persone, sostenendolo, e lo appoggio sul carrello imbottito', true, 'Giusto: il pezzo è pesante e si graffia se cade o si appoggia su una superficie dura.'],
      ['Da solo, tenendolo con una mano, e lo appoggio sul pavimento', false, 'Da soli si rischia di farlo cadere: si piega la lamiera e ci si fa male.'],
      ['Tirandolo con forza finché si stacca, poi lo appoggio alla parete', false, 'Tirare con forza rompe clip e attacchi; appoggiato in piedi sul bordo si ammacca.'],
      ['Lo faccio scivolare sul bordo dell\'auto e lo lascio sul banco', false, 'Strisciare sulla vernice graffia sia il pezzo sia l\'auto.']]});
    const WINDOW = pickStep({name:'Vetro e alzacristallo', tip:'Nella portiera c\'è il <b>vetro</b> con l\'alzacristallo: va bloccato prima di togliere il pannello interno.', q:'Cosa fai con il vetro del finestrino?', opts:[
      ['Lo alzo e lo blocco con nastro prima di togliere il pannello', true, 'Giusto: così non scorre e non si rompe quando si tolgono guide e meccanismo.'],
      ['Lo lascio abbassato: resta fermo nella guida', false, 'Senza il meccanismo il vetro scende e può rompersi o ferire.'],
      ['Lo tolgo subito e lo appoggio sul pavimento', false, 'Un vetro appoggiato sul pavimento si rompe o si graffia.'],
      ['Lo lascio com\'è e stacco i cavi dell\'alzacristallo', false, 'Senza il motore il vetro non è sostenuto e può cadere nella portiera.']]});
    const TIDY = orderStep({name:'Riordino e controllo', tip:'Finito lo smontaggio si <b>riordina</b> e si controlla il lavoro: così il rimontaggio è facile.', title:'Chiudi il lavoro', note:'Tocca le azioni nell\'ordine giusto.',
      items:[['Metti le viti nel sacchetto con scritta la posizione','Le viti di zone diverse non si mescolano.'],['Appoggia il pezzo sul carrello con la parte verniciata protetta','Il pezzo smontato non si graffia né si ammacca.'],['Controlla che non ci siano graffi, clip rotte o viti mancanti','Un controllo finale evita contestazioni e ritardi.'],['Segna sulla scheda lavoro quello che hai smontato','La scheda guida il rimontaggio e dimostra il lavoro svolto.']]});

    const steps = [PRE];
    if(lvl===0){ steps.push(SCREW(4), CLIPS(3), OFF, TIDY); }
    else if(lvl===1){ steps.push(CONN(2), SCREW(5), CLIPS(4), OFF, TIDY); }
    else if(lvl===2){ steps.push(BATT, CONN(3), SCREW(6), CLIPS(4), WINDOW, OFF, TIDY); }
    else { steps.push(HV, BATT, CONN(3), SCREW(6), CLIPS(4), OFF, TIDY); }

    return G2.shell(cx, {pool:'smontaggio', nq:6, title:LAB.viewer3d.heroName(part), sub:'Smontaggio · '+lvInfo.n, workLabel:'🔧 Smonta', part, zoom:1, clip:CLIP[part0]||null,
      also: part0==='door' ? ['handle'+(part.endsWith('_l')?'_l':'')] : part0==='rdoor' ? ['rhandle'+(part.endsWith('_l')?'_l':'')] : [], steps, paint:{...cx.paint},
      onFinish:(stars)=>{ hooks && hooks.save && hooks.save(stars); }, again:()=>hooks && hooks.again && hooks.again()});
  };
})();
