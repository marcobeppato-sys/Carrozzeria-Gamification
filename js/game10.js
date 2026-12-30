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
      let aa = a, bb = b; if(o.glass){ const d0 = sp.point.clone().sub(w.frame.center); aa = d0.dot(w.frame.u); bb = d0.dot(w.frame.v); }
      T.push({a:aa, b:bb, sp, g:[], d:[], acc:0, last:null, done:false}); }
    const r = o.kind==='screw' ? .03 : .024;
    T.forEach(t=>{ for(let q=0;q<14;q++){ const an = q/14*Math.PI*2, sp = q===13 ? t.sp : ((o.glass && w.surfaceOf ? (w.surfaceOf(t.a+Math.cos(an)*r*1.15, t.b+Math.sin(an)*r*1.15,'windshield') || w.surfaceOf(t.a+Math.cos(an)*r*1.15, t.b+Math.sin(an)*r*1.15,'rearwindow')) : w.surface(t.a+Math.cos(an)*r*1.15, t.b+Math.sin(an)*r*1.15)) || t.sp);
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
    /* nessuna domanda durante il lavoro: si sceglie l'attrezzo e si tocca sul pezzo */
    const act = (name, tip, note, n, where, tools, why, label, after)=>fastenerStep({name, tip, note, kind:'tap', n, where, tools, ok:[tools[0][0]],
      why:Object.fromEntries(tools.slice(1).map(t=>[t[0], why[t[0]]||('Non è la scelta giusta: '+t[2].toLowerCase()+'.')])), label, after, miss:'Tocca il puntino giallo.', color:'#ffd60a'});
    const PRE = act('Prepara il lavoro','Prima di toccare il pezzo si <b>prepara il lavoro</b>: foto, telo e contenitori per viti e pezzi. Ci sono i <b>DPI</b>: guanti, occhiali e scarpe.','Scegli che cosa fai e tocca i punti gialli del pezzo.',3,'edge',
      [['prep','📷','Foto, telo sulla vernice vicina e sacchetti','Il rimontaggio è facile e nulla si graffia'],['subito','🔧','Inizio subito a svitare','Si perdono viti e posizioni'],['forza','🔨','Tolgo il pezzo con la forza','Si rompono clip e attacchi']],
      {subito:'Senza foto e sacchetti, al rimontaggio non sai dove vanno viti e clip.', forza:'La forza rompe clip e attacchi: prima si prepara il lavoro.'},'Lavoro preparato','Foto fatte, vernice protetta, sacchetti pronti.');
    const BATT = act('Batteria e airbag','Con <b>sensori e airbag</b> nel pezzo si lavora senza alimentazione: prima si toglie il corrente e si aspetta, poi si smonta.','Scegli come metti in sicurezza e tocca i punti gialli.',2,'inner',
      [['neg','🔋','Quadro spento, polo negativo scollegato, attesa','Airbag e centraline si scaricano'],['pos','⚡','Scollego il polo positivo per primo','Scintille se la chiave tocca la carrozzeria'],['no','🚫','Lavoro con la batteria collegata','Rischio che l\'airbag si apra']],
      {pos:'Si toglie prima il negativo (massa): senza scintille se la chiave tocca la carrozzeria.', no:'Con la batteria collegata l\'airbag può aprirsi: serve la procedura.'},'Auto in sicurezza','Batteria scollegata e tempo di attesa rispettato.');
    const HV = act('Alta tensione','L\'<b>auto elettrica</b> ha cavi arancioni ad <b>alta tensione</b>: sono pericolosi per la vita. Serve una procedura precisa e personale formato.','Scegli la procedura e tocca i punti gialli.',3,'inner',
      [['hv','🧤','Guanti isolanti, connettore di servizio, attesa e misura','Solo la misura dà la certezza'],['presto','⏩','Scollego e lavoro subito','I condensatori hanno ancora carica'],['nudo','✋','Tocco i cavi arancioni a mani nude','Pericolo di morte']],
      {presto:'I condensatori restano carichi: si attende e si misura che non ci sia tensione.', nudo:'I cavi arancioni sono ad alta tensione: servono guanti isolanti e procedura.'},'Alta tensione disattivata','Tensione misurata a zero: si può lavorare.');
    const CONN = n=>fastenerStep({name:'Connettori', tip:'Prima di staccare il pezzo si <b>scollegano i connettori</b> dei fili (sensori, fari, luci): premi la linguetta e sfila, mai tirare i cavi.', note:'Scegli come scolleghi e tocca ogni connettore (puntini gialli).', kind:'tap', n, where:'inner', tools:T_CONN, ok:['mano'], why:W_CONN, color:'#ffd60a', label:'Connettori scollegati', after:'Connettori scollegati.', miss:'Tocca il connettore, il puntino giallo.'});
    const SCREW = n=>fastenerStep({name:'Viti', tip:'Le viti si tolgono con l\'attrezzo giusto, <b>girando in cerchio</b> con il dito sul puntino. Mettile nel sacchetto con la posizione.', note:'Scegli la chiave e gira il dito in cerchio sopra ogni vite (puntini gialli).', kind:'screw', n, where:'edge', tools:T_SCREW, ok:['bussola'], why:W_SCREW, color:'#ffd60a', label:'Viti tolte', after:'Tutte le viti sono nel sacchetto.', miss:'Gira il dito in cerchio sopra la vite.', turns:1.4});
    const CLIPS = n=>fastenerStep({name:'Clip', tip:'Le clip si sganciano con la <b>leva in plastica</b>: non graffia la vernice e le clip si rompono meno.', note:'Scegli la leva e tocca ogni clip (puntini gialli).', kind:'tap', n, where:'edge', tools:T_CLIP, ok:['leva'], why:W_CLIP, color:'#ffd60a', label:'Clip sganciate', after:'Clip sganciate senza danni.', miss:'Tocca la clip, il puntino giallo.'});
    const OFF = act('Stacca il pezzo','Con viti, clip e cavi staccati il pezzo si <b>toglie</b> con attenzione e si appoggia bene.','Scegli come lo togli e tocca i punti gialli per sostenerlo.',2,'edge',
      [['due','🧍‍♂️','In due, sul carrello imbottito','Il pezzo non cade e non si graffia'],['solo','🙋','Da solo, appoggiato sul pavimento','Si piega la lamiera'],['forza','💪','Tirando con forza','Si rompono clip e attacchi']],
      {solo:'Da soli si rischia di farlo cadere: si piega la lamiera e ci si fa male.', forza:'Tirare con forza rompe clip e attacchi.'},'Pezzo staccato','Pezzo tolto in due e appoggiato sul carrello.');
    const WINDOW = act('Vetro e alzacristallo','Nella portiera c\'è il <b>vetro</b> con l\'alzacristallo: va bloccato prima di togliere il pannello interno.','Scegli come lo blocchi e tocca i punti gialli.',2,'inner',
      [['nastro','🟨','Vetro alzato e bloccato con nastro','Non scorre e non si rompe'],['giu','⬇️','Lo lascio abbassato','Scende e può rompersi'],['toglie','🪟','Lo tolgo e lo appoggio sul pavimento','Si rompe o si graffia']],
      {giu:'Senza il meccanismo il vetro scende e può rompersi o ferire.', toglie:'Un vetro appoggiato sul pavimento si rompe o si graffia.'},'Vetro bloccato','Vetro alzato e bloccato con il nastro.');
    const TIDY = act('Riordino e controllo','Finito lo smontaggio si <b>riordina</b> e si controlla il lavoro: così il rimontaggio è facile.','Scegli che cosa fai e tocca i punti gialli.',3,'edge',
      [['ord','📋','Viti nei sacchetti con la posizione, controllo e scheda','Il rimontaggio è facile'],['fret','🏃','Lascio tutto sul banco','Viti mescolate e pezzi graffiati'],['no','🙈','Non controllo nulla','Graffi e clip rotte passano inosservati']],
      {fret:'Le viti di zone diverse si mescolano e il pezzo si graffia.', no:'Un controllo finale evita contestazioni e ritardi.'},'Lavoro chiuso','Viti ordinate, pezzo controllato, scheda compilata.');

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
