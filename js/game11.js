/* ===== GAME 11: CAMBIO CRISTALLI 3D (parabrezza e lunotto) =====
   Fasi: protezioni, accessori, taglio del vetro vecchio, pulizia flangia, primer, cordolo di colla, posa, controlli e consegna. */
(function(){
  const LAB = window.LAB, G2 = LAB.g2, K = G2.stepKit, esc = K.esc;
  const easy = ()=>!!G2.easy;

  /* ---- passo che si compie seguendo con il dito tutto il bordo del vetro ---- */
  /* bordo vero del vetro: si campiona il pezzo a griglia, si prende la zona connessa al centro (senza pezzetti staccati) e se ne segue il contorno */
  const glassOutline = w=>{
    const ext = w.frame.ext, GX = 48, GY = 32, grid = [], key = (i,j)=>i*100+j;
    for(let i=0;i<=GX;i++){ grid[i] = []; for(let j=0;j<=GY;j++){ const aa = (-1.15+2.3*i/GX)*ext.u, bb = (-1.15+2.3*j/GY)*ext.v; grid[i][j] = (w.surfaceOf && (w.surfaceOf(aa,bb,'windshield') || w.surfaceOf(aa,bb,'rearwindow'))) || null; } }
    if(!grid.some(r=>r.some(Boolean))){ for(let i=0;i<=GX;i++) for(let j=0;j<=GY;j++) grid[i][j] = w.surface((-1.15+2.3*i/GX)*ext.u, (-1.15+2.3*j/GY)*ext.v) || null; }
    let si = -1, sj = -1, best = 1e9;
    for(let i=0;i<=GX;i++) for(let j=0;j<=GY;j++) if(grid[i][j]){ const d = Math.hypot(i-GX/2, (j-GY/2)*1.4); if(d<best){ best = d; si = i; sj = j; } }
    if(si<0) return [];
    const comp = new Set([key(si,sj)]), q = [[si,sj]];
    while(q.length){ const [i,j] = q.pop(); [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]].forEach(([di,dj])=>{ const a = i+di, b = j+dj; if(a<0||b<0||a>GX||b>GY||!grid[a][b]||comp.has(key(a,b))) return; comp.add(key(a,b)); q.push([a,b]); }); }
    const cells = [...comp].map(k=>[Math.floor(k/100), k%100]);
    const cx = cells.reduce((s,c)=>s+c[0],0)/cells.length, cy = cells.reduce((s,c)=>s+c[1],0)/cells.length;
    const edge = cells.filter(([i,j])=>[[1,0],[-1,0],[0,1],[0,-1]].some(([di,dj])=>!comp.has(key(i+di,j+dj))));
    let bins = edge.map(([i,j])=>({i, j, ang:Math.atan2((j-cy)*1.4, i-cx)})).sort((p,q)=>p.ang-q.ang);
    { const SEC = 90, far = new Array(SEC).fill(null);   // solo il contorno esterno: si scartano i bordi di eventuali fori interni
      bins.forEach(c=>{ const k = Math.min(SEC-1, Math.floor((c.ang+Math.PI)/(2*Math.PI)*SEC)), d = Math.hypot(c.i-cx, (c.j-cy)*1.4); if(!far[k] || d>far[k].d) far[k] = {c, d}; });
      const outer = far.filter(Boolean).map(x=>x.c); if(outer.length>=12) bins = outer; }
    const picked = []; bins.forEach(c=>{ const l = picked[picked.length-1]; if(!l || Math.hypot(c.i-l.i, c.j-l.j)>=1.6) picked.push(c); });
    bins.length = 0; picked.forEach(c=>bins.push(c));
    const eset = new Set(edge.map(([i,j])=>key(i,j)));
    w.__inner = cells.filter(([i,j])=>!eset.has(key(i,j)) && [[2,0],[-2,0],[0,2],[0,-2]].every(([di,dj])=>comp.has(key(i+di,j+dj)))).map(([i,j])=>grid[i][j]).filter(Boolean);
    const gl2 = (aa,bb)=> w.surfaceOf ? (w.surfaceOf(aa,bb,'windshield') || w.surfaceOf(aa,bb,'rearwindow')) : null;
    const outl = bins.map(({i,j})=>{ const aa = (-1.15+2.3*i/GX)*ext.u, bb = (-1.15+2.3*j/GY)*ext.v; let best = grid[i][j], k = 1;   // si va fino al vero bordo del vetro, poi un filo dentro
      for(let t=1; t<=14; t++){ const h = gl2(aa*(1+t*.005), bb*(1+t*.005)); if(h){ best = h; k = 1+t*.005; } else break; }
      const back = gl2(aa*(k-.012), bb*(k-.012)); return back || best; });
    w.__outl = outl; return outl;
  };
  G2.glassPick = (w, mode)=>{
    if(!w.__outl) glassOutline(w);
    const c = w.frame.center, V = w.frame.v, vOf = sp=>sp.point.clone().sub(c).dot(V);
    const sample = pid=>{ w.__pp = w.__pp||{}; if(!w.__pp[pid]){ const ext = w.frame.ext, L = []; for(let i=0;i<=28;i++) for(let j=0;j<=20;j++){ const sp = w.surfaceOf && w.surfaceOf((-1.1+2.2*i/28)*ext.u, (-1.1+2.2*j/20)*ext.v, pid); if(sp) L.push(sp); } w.__pp[pid] = L; } return w.__pp[pid]; };
    if(mode==='cover'){ w.__cv = w.__cv||0; const D = sample('int_dash'), Sx = sample('int_seats'); const useSeat = (w.__cv++ % 2) === 1 && Sx.length, L = useSeat ? Sx : (D.length ? D : w.__inner); return L && L.length ? L[Math.floor(Math.random()*L.length)] : null; }
    if(mode==='dash'){ if(!w.__dash){ const ext = w.frame.ext, L = []; for(let i=0;i<=24;i++) for(let j=0;j<=16;j++){ const sp = w.surfaceOf && w.surfaceOf((-1+2*i/24)*ext.u, (-1+2*j/16)*ext.v, 'int_dash'); if(sp) L.push(sp); } w.__dash = L; }
      const L = w.__dash.length ? w.__dash : w.__inner; return L && L.length ? L[Math.floor(Math.random()*L.length)] : null; }
    const U = w.frame.u, gl = (a,b)=> w.surfaceOf ? (w.surfaceOf(a,b,'windshield') || w.surfaceOf(a,b,'rearwindow')) : null;
    const inset = (sp, k, du)=>{ const d = sp.point.clone().sub(c); return gl(d.dot(U)*k+(du||0), d.dot(V)*k) || sp; };
    if(mode==='mirror' || mode==='wiper' || mode==='rim'){
      const O = w.__outl || [], vs = O.map(vOf); if(!O.length) return null; const mid = (Math.max(...vs)+Math.min(...vs))/2, ext = w.frame.ext;
      if(mode==='mirror'){ const T = O.filter((_,i)=>vs[i]>mid); const best = T.slice().sort((p,q)=>Math.abs(p.point.clone().sub(c).dot(U))-Math.abs(q.point.clone().sub(c).dot(U)))[0]; return best ? inset(best, .8+Math.random()*.08, (Math.random()-.5)*.3*ext.u) : null; }
      w.__rim = (w.__rim||0)+1;
      const pool = (mode==='wiper' || w.__rim%2===0) ? O.filter((_,i)=>vs[i]<mid) : O;
      const p0 = pool[Math.floor(Math.random()*pool.length)]; return p0 ? inset(p0, .93) : null; }
    let L = mode==='inner' ? w.__inner : w.__outl;
    if(L && L.length && (mode==='top' || mode==='bottom')){ const vs = L.map(vOf), mid = (Math.max(...vs)+Math.min(...vs))/2, f = L.filter((_,i)=>mode==='top' ? vs[i]>mid : vs[i]<mid); if(f.length) L = f; }
    return L && L.length ? L[Math.floor(Math.random()*L.length)] : null; };

  const traceStep = o=>({name:o.name, tip:o.tip, layout:'full', enter(S){
    const w = S.w, ext = w.frame.ext; let cur = null, lastW = 0;
    S.html('<h3>Cosa usi?</h3><div class="det-tools">'+o.tools.map(([id,em,nm,ds])=>'<button type="button" data-id="'+id+'" aria-pressed="false"><b>'+em+'</b><span>'+esc(nm)+'<small>'+esc(ds)+'</small></span></button>').join('')+'</div><p class="gm-note">'+esc(o.note)+'</p><p class="gm-count"></p><p class="gm-fb"></p>');
    const countEl = S.panel.querySelector('.gm-count'), fb = S.panel.querySelector('.gm-fb');
    S.panel.querySelectorAll('.det-tools button').forEach(b=>b.onclick = ()=>{ cur = b.dataset.id; S.panel.querySelectorAll('.det-tools button').forEach(x=>x.setAttribute('aria-pressed', String(x===b)));
      if(o.ok.includes(cur)){ fb.className = 'gm-fb ok'; fb.textContent = 'Attrezzo giusto.'; } else { const m = o.why[cur]; S.mistake(m); fb.className = 'gm-fb bad'; fb.textContent = m; } });
    const P = glassOutline(w).map(sp=>({sp, done:false, gi:-1, di:-1}));
    const guide = w.dots(320, o.color||'#ffd60a', .045), done = w.dots(320, o.done||'#34c759', .05);
    P.forEach(p=>{ p.gi = guide.add(p.sp.point, p.sp.normal, .9); p.di = done.add(p.sp.point, p.sp.normal, 0); });
    let nDone = 0, fin = false;
    const need = Math.max(4, Math.floor(P.length*(easy() ? .5 : .82)));
    const upd = ()=>{ countEl.textContent = o.label+': '+Math.min(100, Math.round(nDone/P.length*100))+'%'; S.progress(Math.min(1, nDone/need)); };
    upd();
    S.setMove(h=>{
      const now = performance.now();
      let near = false; P.forEach(p=>{ if(p.sp.point.distanceTo(h.point) < .1) near = true; });
      if(!near){ return; }
      if(!cur){ if(now-lastW>1500){ lastW = now; LAB.errFlash('Scegli prima l\'attrezzo nel pannello (🧰 Pannello).'); } return; }
      if(!o.ok.includes(cur)){ if(now-lastW>1800){ lastW = now; S.mistake(o.why[cur]); } return; }
      P.forEach(p=>{ if(!p.done && p.sp.point.distanceTo(h.point) < .1){ p.done = true; nDone++; guide.setAlpha(p.gi,0); done.setAlpha(p.di,.95); } });
      upd();
      if(nDone>=need && !fin){ fin = true; S.setMove(null); fb.className = 'gm-fb ok'; fb.textContent = o.after; setTimeout(()=>{ guide.remove(); done.remove(); S.next(); }, 900); }
    });
  }, leave(){}});

  const T = {
    cut:[['filo','🧵','Filo da taglio con due impugnature','Taglia il poliuretano tra vetro e carrozzeria'],['coltello','🔪','Coltello elettrico per vetri','Taglia il cordolo con una lama che vibra'],['cacciavite','🪛','Cacciavite grosso e martello','Fa leva sul bordo e può rompere il vetro'],['cutter','🗡️','Cutter da carta','La lama si spezza e non arriva al cordolo']],
    trim:[['rifilatore','🪒','Rifilatore per poliuretano','Lascia un sottile strato di 1–2 mm'],['carta','📄','Carta vetrata grossa','Graffia la lamiera e la vernice'],['raschietto','🔧','Raschietto fino alla lamiera nuda','Toglie tutto e lascia la lamiera scoperta'],['solvente','🧴','Solvente forte per vernici','Rovina la vernice vicina']],
    primer:[['primer','🖌️','Primer per vetro e flangia con pennello o feltro','Prepara le superfici all\'adesivo'],['silicone','🧪','Silicone da bagno','Non incolla e rovina l\'adesione'],['grasso','🛢️','Grasso lubrificante','Impedisce l\'aggancio del poliuretano'],['acqua','💧','Acqua e sapone','Lascia umidità e non prepara la superficie']],
    bead:[['pistola','🔫','Pistola per cartucce con ugello triangolare','Stende un cordolo triangolare continuo'],['silicone','🧪','Silicone da bagno','Non regge il vetro in caso di urto'],['colla','🧷','Colla universale','Non è fatta per i vetri strutturali'],['biadesivo','🩹','Nastro biadesivo','Non fissa il vetro in modo sicuro']],
    gasket:[['leva','🪝','Leva in plastica e taglio della guarnizione','Libera la guarnizione senza rovinare la lamiera'],['cacciavite','🪛','Cacciavite in metallo','Graffia la lamiera e la vernice'],['pinza','🗜️','Pinza','Strappa e deforma la guarnizione'],['mano','✋','Strappo a mano','Rompe la guarnizione e la lascia a pezzi']]
  };
  const W = {
    cut:{cacciavite:'Fare leva con il cacciavite può rompere il vetro e piegare la lamiera: si taglia il poliuretano con filo o coltello.', cutter:'Il cutter non arriva al cordolo di poliuretano e la lama si spezza: serve filo o coltello per vetri.'},
    trim:{carta:'La carta vetrata grossa graffia la lamiera: il vecchio cordolo si rifila a 1–2 mm.', raschietto:'Raschiare fino alla lamiera nuda toglie la protezione: il vecchio poliuretano rifilato è la base del nuovo.', solvente:'Il solvente forte rovina la vernice della flangia: si rifila con l\'attrezzo adatto.'},
    primer:{silicone:'Il silicone impedisce l\'adesione: sulla zona di incollaggio serve il primer.', grasso:'Il grasso toglie aderenza: il poliuretano non attacca.', acqua:'Acqua e sapone lasciano umidità e residui: serve il primer dopo la pulizia.'},
    bead:{silicone:'Il silicone da bagno non è un adesivo strutturale: in un urto il vetro si staccherebbe.', colla:'La colla universale non è fatta per i vetri: serve poliuretano per vetri.', biadesivo:'Il biadesivo non tiene il vetro in caso di urto o di curva.'},
    gasket:{cacciavite:'Il cacciavite in metallo graffia la lamiera: la guarnizione si libera con leva in plastica o si taglia.', pinza:'La pinza strappa la guarnizione e lascia pezzi sulla flangia.', mano:'Strappare a mano rompe la guarnizione e lascia residui sulla flangia.'}
  };

  G2.playGlass = function(cx, part, lvInfo, hooks){
    const {CLIP} = cx, {orderStep, pickStep, fastenerStep} = K, part0 = part.replace(/_l$/,''), rear = part0==='rearwindow', lv0 = (hooks && hooks.lvl) | 0, lvl = rear ? (lv0===4 ? 4 : 3) : (lv0===3 ? 1 : lv0);
    const trace = (kind, o)=>traceStep(Object.assign({tools:T[kind], ok:kind==='cut' ? ['filo','coltello'] : kind==='trim' ? ['rifilatore'] : kind==='primer' ? ['primer'] : kind==='bead' ? ['pistola'] : ['leva'], why:W[kind]}, o));
    const fast = (o)=>fastenerStep(Object.assign({color:'#ffd60a', glass:true}, o));

    let PRE = orderStep({name:'Prepara il lavoro', tip:'Prima del vetro si prepara il lavoro: <b>procedura</b>, <b>protezioni</b> e <b>materiali</b>. Con i vetri servono guanti antitaglio e occhiali.', title:'Cosa fai prima di smontare il vetro?', note:'Tocca le azioni nell\'ordine giusto.',
      items:[['Leggi la procedura e controlla il vetro nuovo','Il vetro nuovo deve essere identico a quello originale e senza difetti.'],['Controlla scadenza e data di apertura di primer e adesivo','Prodotti scaduti o aperti da troppo tempo non incollano bene.'],['Indossa guanti antitaglio e occhiali','Il vetro rotto e il filo di taglio possono ferire mani e occhi.'],['Proteggi cruscotto, sedili e vernice con teli','Il poliuretano e il filo rovinano il cruscotto e la vernice.']]});
    const ACC = rear
      ? [fast({name:'Sbrinatore e antenna', tip:'Sul lunotto ci sono i fili dello <b>sbrinatore</b> e spesso l\'<b>antenna</b>: i connettori si sganciano, non si tirano.', note:'Scegli come scolleghi e tocca ogni connettore (puntini gialli).', kind:'tap', n:2, where:'top', tools:[['mano','🧤','Mano con guanto: premi la linguetta e sfila','Il connettore si sgancia senza strappare i fili'],['tira','🪢','Tirare i fili','Strappa le piste dello sbrinatore'],['pinza','🗜️','Pinza','Rompe la linguetta di sgancio'],['tronchese','✂️','Tronchese','Taglia il cablaggio dello sbrinatore']], ok:['mano'], why:{tira:'Tirare i fili strappa i contatti dello sbrinatore.', pinza:'La pinza rompe la linguetta di sgancio.', tronchese:'Tagliare i fili è un danno: i connettori si sganciano.'}, label:'Connettori scollegati', after:'Sbrinatore scollegato.', miss:'Tocca il connettore, il puntino giallo.'}),
         fast({name:'Terzo stop e tergilunotto', tip:'Con il <b>tergilunotto</b> e il terzo stop si tolgono viti e clip prima del vetro.', note:'Scegli la chiave e gira il dito in cerchio sopra ogni vite.', kind:'screw', n:2, where:'edge', tools:[['bussola','🔩','Bussola o chiave della misura giusta','Si incastra bene sulla testa della vite'],['piatto','🪛','Cacciavite piatto','Scivola sulla testa'],['pinza','🗜️','Pinza','Spana la vite'],['martello','🔨','Martello','Non serve a svitare']], ok:['bussola'], why:{piatto:'Il cacciavite piatto scivola e rovina la testa della vite.', pinza:'La pinza spana la testa della vite.', martello:'Il martello rovina vite e vetro.'}, label:'Viti tolte', after:'Viti nel sacchetto.', miss:'Gira il dito in cerchio sopra la vite.', turns:1.2})]
      : [fast({name:'Tergicristalli e modanature', tip:'Si tolgono i <b>tergicristalli</b> (davanti, vicino al cofano), le <b>modanature</b> e le <b>guarnizioni</b> lungo il bordo del vetro: le clip si sganciano con la leva in plastica.', note:'Scegli la leva e tocca ogni clip lungo il bordo del vetro (puntini gialli).', kind:'tap', n:4, where:'rim', tools:[['leva','🪝','Leva in plastica per clip','Sgancia senza graffiare la vernice'],['cacciavite','🪛','Cacciavite in metallo','Graffia la vernice e rompe la clip'],['tenaglie','🗜️','Tenaglie','Spezzano la clip'],['mano','✋','Strappo con la mano','Rompe la clip e la modanatura']], ok:['leva'], why:{cacciavite:'Il cacciavite in metallo graffia la vernice e spezza la clip.', tenaglie:'Le tenaglie schiacciano e spezzano la clip.', mano:'Strappare a mano rompe la clip e la modanatura.'}, label:'Clip sganciate', after:'Modanature tolte senza danni.', miss:'Tocca la clip, il puntino giallo.'})];
    const SENS = fast({name:'Sensori e specchietto interno', tip:'Dietro lo specchietto interno ci sono <b>sensore pioggia/luce</b> e spesso la <b>telecamera</b>: si scollegano i connettori e si segna la posizione.', note:'Scegli come scolleghi e tocca ogni connettore (puntini gialli).', kind:'tap', n:2, where:'mirror', tools:[['mano','🧤','Mano con guanto: premi la linguetta e sfila','Il connettore si sgancia senza strappare'],['tira','🪢','Tirare il cavo','Strappa i fili'],['pinza','🗜️','Pinza','Rompe la linguetta'],['tronchese','✂️','Tronchese','Taglia il cablaggio']], ok:['mano'], why:{tira:'Tirare il cavo strappa i fili.', pinza:'La pinza rompe la linguetta di sgancio.', tronchese:'Tagliare il cablaggio è un danno.'}, label:'Connettori scollegati', after:'Sensori scollegati.', miss:'Tocca il connettore, il puntino giallo.'});
    let CAM = pickStep({name:'Telecamera ADAS', tip:'Se c\'è una <b>telecamera</b> dietro lo specchietto, si segna la posizione, si smonta con cura e si ricalibra dopo.', q:'Che cosa fai con la telecamera del parabrezza?', opts:[
      ['La smonto con cura, la proteggo e la ricalibro a fine lavoro', true, 'Giusto: i costruttori richiedono la ricalibrazione dopo la sostituzione del parabrezza.'],
      ['La lascio montata sul vetro e la butto con il vetro', false, 'La telecamera è costosa e va riutilizzata sul vetro nuovo.'],
      ['La rimonto senza controllare nulla, tanto non cambia', false, 'Dopo la sostituzione la posizione cambia: serve la ricalibrazione.'],
      ['La smonto e la rimonto senza segnare la posizione', false, 'Senza riferimenti si sbaglia la posizione: poi i sistemi di guida non funzionano.']]});
    const CUT = trace('cut', {name:'Taglio del vetro vecchio', tip:'Il vecchio vetro è incollato: si <b>taglia il cordolo di poliuretano</b> tra vetro e carrozzeria, in due persone, senza toccare vernice e cruscotto.', note:'Scegli l\'attrezzo e segui tutto il bordo con il dito (puntini gialli).', label:'Taglio completato', after:'Vetro libero: si solleva con le ventose.', inset:.86});
    let REMOVE = pickStep({name:'Togli il vetro', tip:'Il vetro tagliato si solleva con le <b>ventose</b>, in due persone, e si appoggia su un supporto protetto.', q:'Come togli il vetro vecchio?', opts:[
      ['In due persone, con le ventose, e lo appoggio su un supporto imbottito', true, 'Giusto: il vetro pesa, è fragile e i bordi tagliano.'],
      ['Da solo, afferrandolo per il bordo con i guanti', false, 'Da soli si rischia di farlo cadere o di ferirsi sul bordo.'],
      ['Lo faccio cadere sul pavimento e poi spazzo i pezzi', false, 'Il vetro che si rompe ferisce e sporca la flangia e l\'abitacolo.'],
      ['Lo spingo con un piede finché si stacca dalla carrozzeria', false, 'Spingere così rompe il vetro e rovina la carrozzeria.']]});
    const FLANGE = trace('trim', {name:'Pulizia della flangia', tip:'Sulla flangia resta un po\' di vecchio poliuretano: si <b>rifila a 1–2 mm</b> e si controlla la vernice. È la base dell\'incollaggio.', note:'Scegli l\'attrezzo e segui tutto il bordo con il dito.', label:'Flangia rifilata', after:'Flangia pulita e rifilata.', inset:.88});
    let RUST = pickStep({name:'Controllo della flangia', tip:'Si controlla la lamiera: <b>ruggine</b> o vernice danneggiata vanno trattate prima dell\'incollaggio.', q:'Trovi un piccolo graffio con lamiera scoperta sulla flangia. Che cosa fai?', opts:[
      ['Lo copro con il primer e aspetto che asciughi', true, 'Giusto: i piccoli graffi si proteggono con primer. Con ruggine diffusa invece si manda il lavoro in lattoneria.'],
      ['Lo ignoro: il poliuretano copre tutto', false, 'Sotto la colla la lamiera si arrugginisce e il vetro si può staccare.'],
      ['Lo riempio di silicone per sigillarlo', false, 'Il silicone impedisce l\'adesione del poliuretano.'],
      ['Lo carteggio con carta grossa per allargare il graffio', false, 'Allargare il danno peggiora il lavoro: si tratta il graffio com\'è.']]});
    let DRY = pickStep({name:'Prova a secco', tip:'Prima di incollare si <b>prova il vetro a secco</b> e si segnano riferimenti con nastro, per posare nel punto giusto.', q:'A che cosa servono i nastri di riferimento sul vetro?', opts:[
      ['A rimettere il vetro nella posizione esatta alla posa', true, 'Giusto: con l\'adesivo applicato non c\'è molto tempo per aggiustare.'],
      ['A tenere il vetro attaccato alla carrozzeria', false, 'Il nastro non incolla il vetro: serve solo come riferimento.'],
      ['A proteggere il vetro dai graffi durante il trasporto', false, 'I riferimenti servono per la posizione, non per proteggere.'],
      ['A segnare dove tagliare il vecchio poliuretano', false, 'I nastri si mettono al montaggio del vetro nuovo, non al taglio.']]});
    const PRIM = trace('primer', {name:'Primer', tip:'Pulisci il vetro con il detergente adatto e dai il <b>primer</b> sul bordo nero del vetro e sulla flangia.', note:'Scegli il prodotto e passa lungo tutto il bordo con il dito.', label:'Primer dato', after:'Primer dato: ora si aspetta che asciughi.', inset:.88, color:'#90caf9'});
    let WAIT = pickStep({name:'Tempo del primer', tip:'Il primer deve <b>asciugare</b> per il tempo indicato dal produttore: pochi minuti (almeno 2–3).', q:'Quando applichi l\'adesivo dopo il primer?', opts:[
      ['Dopo il tempo di asciugatura indicato dal produttore', true, 'Giusto: tipicamente da 2 a 3 minuti almeno, secondo l\'etichetta.'],
      ['Subito, mentre il primer è ancora bagnato', false, 'Il primer deve evaporare: bagnato non prepara bene la superficie.'],
      ['Dopo un\'ora, per essere sicuri che sia asciutto', false, 'Aspettare troppo lascia sporcare il primer: c\'è un tempo massimo indicato.'],
      ['Solo se il primer non ha cambiato colore', false, 'Il colore non decide: si segue il tempo del produttore.']]});
    let BEAD0 = pickStep({name:'Forma del cordolo', tip:'Il cordolo di adesivo ha una <b>sezione triangolare</b>, continua, di circa 8 mm di larghezza e 13 mm di altezza (da procedura del costruttore).', q:'Che cordolo di adesivo stendi sul vetro?', opts:[
      ['Triangolare e continuo, senza interruzioni', true, 'Giusto: la forma triangolare si schiaccia in modo uniforme e sigilla.'],
      ['Tondo e a tratti, per risparmiare adesivo', false, 'Le interruzioni lasciano passare acqua e aria.'],
      ['Piatto e molto sottile, per non sporcare', false, 'Troppo sottile non riempie lo spazio e il vetro non tiene.'],
      ['Doppio cordolo parallelo su tutto il bordo', false, 'Due cordoli intrappolano aria e non sigillano bene.']]});
    const BEAD = trace('bead', {name:'Cordolo di adesivo', tip:'Con la pistola e l\'ugello giusto si stende il cordolo <b>senza interruzioni</b> lungo tutto il bordo del vetro, partendo da un punto e tornando allo stesso punto.', note:'Scegli l\'attrezzo e segui tutto il bordo con il dito.', label:'Cordolo steso', after:'Cordolo continuo: ora si posa il vetro entro il tempo aperto.', inset:.9, color:'#ff9800', done:'#212121', big:true});
    let PLACE = pickStep({name:'Posa del vetro', tip:'Si posa il vetro in <b>due persone con le ventose</b>, entro il <b>tempo aperto</b> dell\'adesivo (con il caldo è più breve), sui riferimenti.', q:'Come posi il vetro nuovo?', opts:[
      ['In due, con le ventose, sui riferimenti e subito entro il tempo aperto', true, 'Giusto: dopo il tempo aperto l\'adesivo comincia a indurire e non attacca più bene.'],
      ['Da solo, lentamente, spostandolo più volte per trovare la posizione', false, 'Spostare il vetro sul cordolo lo rovina e lascia aria.'],
      ['Aspetto dieci minuti per far asciugare la colla prima di posare', false, 'L\'adesivo si usa fresco: dopo troppo tempo non attacca.'],
      ['Lo poggio e lo premo forte con tutto il peso del corpo', false, 'Si pressa con attenzione: troppa forza rompe il vetro e schiaccia il cordolo.']]});
    let ASSEMBLE = rear
      ? orderStep({name:'Rimontaggio', tip:'Si rimonta tutto: <b>guarnizione</b>, <b>sbrinatore</b>, terzo stop, tergilunotto. Poi si prova lo sbrinatore.', title:'Rimonta e controlla il lunotto', note:'Tocca le azioni nell\'ordine giusto.',
        items:[['Rimonta la guarnizione e le modanature','Il lunotto viene sigillato e rifinito.'],['Ricollega lo sbrinatore e l\'antenna','Le piste devono avere contatto pulito.'],['Rimonta terzo stop e tergilunotto','Si rimettono viti e clip al loro posto.'],['Prova lo sbrinatore e controlla le luci del vetro','Una prova dimostra che il lavoro funziona.']]})
      : orderStep({name:'Rimontaggio', tip:'Si rimonta tutto: <b>modanature</b>, <b>tergicristalli</b>, sensori e specchietto. Poi si controlla.', title:'Rimonta e controlla il parabrezza', note:'Tocca le azioni nell\'ordine giusto.',
        items:[['Rimonta modanature e cappuccio','Le modanature coprono il bordo e fanno scorrere l\'acqua.'],['Rimonta specchietto e ricollega i sensori','I sensori devono essere connessi per funzionare.'],['Rimonta i tergicristalli','Si controllano posizione e corsa.'],['Controlla i comandi e pulisci il vetro','Si verifica che tutto funzioni e il vetro sia pulito.']]});
    let ADAS = pickStep({name:'ADAS e prova', tip:'Dopo il parabrezza con telecamera serve la <b>ricalibrazione ADAS</b>, secondo il costruttore.', q:'Che cosa fai dopo il montaggio di un parabrezza con telecamera?', opts:[
      ['Faccio la ricalibrazione ADAS e registro l\'intervento', true, 'Giusto: i costruttori la richiedono dopo la sostituzione.'],
      ['Consegno l\'auto: il vetro è montato e basta', false, 'Senza ricalibrazione i sistemi di assistenza possono sbagliare.'],
      ['Lascio la ricalibrazione al cliente, che la fa guidando', false, 'È un lavoro da officina, con strumenti e procedure precise.'],
      ['Sostituisco la telecamera perché il vetro è nuovo', false, 'La telecamera si riutilizza: si ricalibra.']]});
    let TIDY = orderStep({name:'Consegna', tip:'Alla consegna si <b>registra il lotto</b>, si comunica il <b>tempo minimo di guida in sicurezza</b> e si lascia l\'auto pulita.', title:'Chiudi il lavoro', note:'Tocca le azioni nell\'ordine giusto.',
      items:[['Pulisci il vetro e l\'abitacolo','Cliente e vetro sono consegnati puliti.'],['Registra lotto di adesivo e primer sulla scheda','La tracciabilità permette di risalire ai prodotti usati.'],['Indica il tempo minimo prima di guidare','Prima di quel tempo l\'adesivo non garantisce la sicurezza.'],['Consegna l\'auto e spiega al cliente che cosa evitare nelle prime ore','Per esempio porte sbattute e lavaggi ad alta pressione.']]});
    let SCEN = pickStep({name:'Imprevisto', tip:'In officina capitano imprevisti: si decide <b>in sicurezza</b> e si segue la procedura.', q:'Fa molto caldo e il tempo aperto dell\'adesivo è breve. Che cosa fai?', opts:[
      ['Lavoro in due, già con tutto pronto, e poso entro il tempo indicato', true, 'Giusto: il tempo aperto si accorcia con il caldo, quindi si prepara tutto prima.'],
      ['Stendo l\'adesivo e vado a prendere le ventose', false, 'Con il caldo l\'adesivo comincia a indurire: ogni minuto conta.'],
      ['Aggiungo acqua all\'adesivo per allungare il tempo', false, 'Mai alterare l\'adesivo: si perderebbe la tenuta.'],
      ['Poso il vetro e aggiusto a lungo con le mani', false, 'Spostare il vetro sul cordolo lo rovina.']]});


    /* nessuna domanda durante il lavoro: tutto si fa con gli attrezzi e con le dita */
    const act = (name, tip, note, n, where, tools, why, label, after)=>fast({name, tip, note, kind:'tap', n, where, tools, ok:[tools[0][0]],
      why:Object.fromEntries(tools.slice(1).map(t=>[t[0], why[t[0]]||('Non è l\'attrezzo giusto: '+t[2].toLowerCase()+'.')])), label, after, miss:'Tocca il puntino giallo.'});
    /* telo di protezione: si sceglie il telo, lo si stende col dito (pellicola trasparente) su plancia e sedili, poi lo si fissa tenendo premuto 1 secondo sui punti gialli */
    PRE = {name:'Prepara il lavoro', tip:'Prima del vetro si <b>copre tutto con il telo</b>: <b>plancia</b> e <b>sedili</b>, perché schegge, filo e adesivo li rovinano.', layout:'full', enter(S){
      const w = S.w, TOOLS = [['telo','🧺','Telo trasparente di protezione e nastro di carta','Copre plancia e sedili'],['nulla','🚫','Niente: il vetro non sporca','Schegge e adesivo rovinano la plancia'],['giornale','🗞️','Giornale sparso','Si sposta e lascia inchiostro']],
        WHY = {nulla:'Senza protezioni schegge, filo e adesivo rovinano plancia e vernice.', giornale:'Il giornale si sposta e lascia inchiostro: serve un telo fissato.'};
      S.html('<h3>Cosa usi?</h3><div class="det-tools">'+TOOLS.map(([id,em,nm,ds])=>'<button type="button" data-id="'+id+'" aria-pressed="false"><b>'+em+'</b><span>'+esc(nm)+'<small>'+esc(ds)+'</small></span></button>').join('')+'</div><p class="gm-note">Scegli la protezione.</p><p class="gm-count"></p><p class="gm-fb"></p>');
      const countEl = S.panel.querySelector('.gm-count'), fb = S.panel.querySelector('.gm-fb'), note = S.panel.querySelector('.gm-note');
      const pts = []; ['int_dash','int_seats'].forEach(pid=>{ const ext = w.frame.ext; for(let i=0;i<=28;i++) for(let j=0;j<=20;j++){ const sp = w.surfaceOf && w.surfaceOf((-1.1+2.2*i/28)*ext.u, (-1.1+2.2*j/20)*ext.v, pid); if(sp) pts.push(sp); } });
      for(let k=0; pts.length<80 && k<400; k++){ const sp = G2.glassPick(w, 'cover'); if(sp) pts.push(sp); }
      const sheet = w.dots(pts.length+20, '#e4f2ff', .15), items = pts.map(sp=>({sp, laid:false, i:sheet.add(sp.point, sp.normal, 0)})).filter(t=>t.i>=0);
      const spread = (n, minD)=>{ const out = []; items.slice().sort(()=>Math.random()-.5).forEach(t=>{ if(out.length<n && out.every(o=>o.sp.point.distanceTo(t.sp.point)>minD)) out.push(t); }); return out; };
      const fixG = w.dots(60, '#ffd60a', .085), fixD = w.dots(60, '#34c759', .09), hold = w.dots(12, '#ff9500', .09);
      let FIX = [];
      const pickFix = ()=>{ const vis = items.filter(t=>t.seen); const sp2 = (n, minD)=>{ const out = []; vis.slice().sort(()=>Math.random()-.5).forEach(t=>{ if(out.length<n && out.every(o=>o.sp.point.distanceTo(t.sp.point)>minD)) out.push(t); }); return out; };
        FIX = sp2(6, .5); if(FIX.length<4) FIX = sp2(5, .3); if(FIX.length<3) FIX = sp2(4, .15); if(!FIX.length) FIX = vis.slice(0,3);
        FIX.forEach(f=>{ f.g = fixG.add(f.sp.point, f.sp.normal, .95); f.d = fixD.add(f.sp.point, f.sp.normal, 0); f.fixed = false; }); if(window.__glS) window.__glS.FIX = FIX; };
      let phase = 0, laid = 0, fixed = 0, fin = false, holding = null, hT = 0, hInt = 0, lastW = 0, hi = -1;
      const HOLD = easy() ? 300 : 1000, R = .2, needLay = Math.max(8, Math.floor(items.length*(easy() ? .3 : .7)));
      const uOf = t=>t.sp.point.clone().sub(w.frame.center).dot(w.frame.u), uAll = items.map(uOf), uMin = Math.min(...uAll), uMax = Math.max(...uAll); let lMin = 1e9, lMax = -1e9;
      const upd = ()=>{ if(phase===1) countEl.textContent = 'Telo steso: '+Math.min(100, Math.round(laid/needLay*100))+'%'; else if(phase===2) countEl.textContent = 'Punti fissati: '+fixed+' / '+FIX.length; S.progress(phase<2 ? .5*Math.min(1, laid/needLay) : .5+.5*fixed/FIX.length); };
      const cancelHold = ()=>{ if(!holding) return; clearInterval(hInt); holding = null; if(hi>=0){ hold.setAlpha(hi, 0); hi = -1; } if(phase===2) countEl.textContent = 'Punti fissati: '+fixed+' / '+FIX.length+' · tieni premuto più a lungo'; };
      window.addEventListener('pointerup', cancelHold, true); window.addEventListener('pointercancel', cancelHold, true);
      const cleanup = ()=>{ window.removeEventListener('pointerup', cancelHold, true); window.removeEventListener('pointercancel', cancelHold, true); clearInterval(hInt); };
      S.panel.querySelectorAll('.det-tools button').forEach(b=>b.onclick = ()=>{ if(phase>0) return; const id = b.dataset.id; S.panel.querySelectorAll('.det-tools button').forEach(x=>x.setAttribute('aria-pressed', String(x===b)));
        if(id==='telo'){ phase = 1; fb.className = 'gm-fb ok'; fb.textContent = 'Telo giusto.'; note.innerHTML = '<b>1 · Stendi il telo:</b> passa il dito su plancia e sedili, <b>da una parte all\'altra</b> dell\'auto. Il telo si vede come una <b>pellicola trasparente</b>.'; upd(); }
        else { const m = WHY[id]; S.mistake(m); fb.className = 'gm-fb bad'; fb.textContent = m; } });
      S.setMove((h, e)=>{
        if(fin) return; const now = performance.now(), dn = !e || e.type==='pointerdown';
        if(phase===0){ if(dn && now-lastW>1500){ lastW = now; LAB.errFlash('Scegli prima la protezione nel pannello (🧰 Pannello).'); } return; }
        if(phase===1){
          let ch = false; items.forEach(t=>{ const d = t.sp.point.distanceTo(h.point); if(d < .07) t.seen = true; if(!t.laid && d < R){ t.laid = true; laid++; sheet.setAlpha(t.i, .2); ch = true; const uu = uOf(t); lMin = Math.min(lMin,uu); lMax = Math.max(lMax,uu); } });
          if(ch){ upd(); if(laid>=needLay && (easy() || lMax-lMin >= .8*(uMax-uMin))){ phase = 2; fin = true; S.setMove(null); items.forEach(t=>{ t.laid = true; sheet.setAlpha(t.i, .34); }); S.progress(1); countEl.textContent = 'Telo steso: 100%'; fb.className = 'gm-fb ok'; fb.textContent = 'Plancia e sedili protetti.'; setTimeout(()=>{ cleanup(); sheet.remove(); fixG.remove(); fixD.remove(); hold.remove(); S.next(); }, 1100); } }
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
    CAM = act('Telecamera ADAS','Se c\'è una <b>telecamera</b> dietro lo specchietto, si segna la posizione e si smonta con cura: dopo il vetro va ricalibrata.','Scegli come la segni e tocca il punto giallo.',1,'top',
      [['nastro','🟨','Nastro di carta e foto della posizione','Si segna senza lasciare segni'],['cutter','🔪','Incisione con il cutter','Graffia plancia e supporto'],['martello','🔨','Colpi per staccarla','Rompe la lente']],
      {cutter:'Il cutter graffia la plancia e il supporto.', martello:'La telecamera non si colpisce: la lente si rovina.'},'Posizione segnata','Telecamera smontata e segnata.');
    REMOVE = act('Togli il vetro','Il vetro tagliato si solleva con le <b>ventose</b>, in due persone, e si appoggia su un supporto imbottito.','Scegli come lo sollevi e tocca le ventose (punti gialli).',2,'inner',
      [['ventose','🥤','Due ventose, in due persone','Presa sicura, vetro senza stress'],['mani','🖐️','Mani nude sul bordo','Il vetro taglia e scivola'],['cacciavite','🪛','Leva con cacciavite','Rompe il vetro e graffia la flangia']],
      {mani:'A mani nude il vetro taglia e scivola: servono ventose e guanti.', cacciavite:'Il cacciavite rompe il vetro e graffia la flangia.'},'Vetro sollevato','Vetro vecchio su supporto imbottito.');
    RUST = act('Controllo della flangia','Si guarda la lamiera: <b>ruggine</b> o vernice danneggiata vanno trattate con carta fine e fondo prima del vetro nuovo.','Scegli il trattamento e tocca i punti gialli.',2,'edge',
      [['carta','🧽','Carta fine e fondo protettivo','Pulisce e protegge la lamiera'],['adesivo','🧴','Adesivo sopra la ruggine','La ruggine continua sotto'],['vernice','🎨','Vernice spray veloce','Copre ma non ferma la ruggine']],
      {adesivo:'L\'adesivo sopra la ruggine non tiene: la ruggine continua sotto.', vernice:'La vernice spray copre soltanto: la ruggine va tolta e protetta.'},'Flangia trattata','Flangia pulita e protetta.');
    DRY = act('Prova a secco','Prima di incollare si <b>prova il vetro a secco</b> e si segnano i riferimenti con il nastro, per posarlo nel punto giusto.','Scegli come segni i riferimenti e tocca i punti gialli.',4,'edge',
      [['nastro','🟨','Nastro di carta come riferimento','Si toglie senza segni'],['pennarello','🖊️','Pennarello indelebile sul vetro','Resta sul vetro'],['graffio','🔩','Graffio sulla vernice','Rovina la vernice']],
      {pennarello:'Il pennarello indelebile resta sul vetro nuovo.', graffio:'Il graffio rovina la vernice: i riferimenti si fanno con il nastro.'},'Riferimenti segnati','Posizione del vetro segnata.');
    WAIT = null; BEAD0 = null; SCEN = null;
    PLACE = act('Posa del vetro','Si posa il vetro in <b>due persone con le ventose</b>, entro il <b>tempo aperto</b> dell\'adesivo, e si preme dove serve.','Scegli come lo posi e tocca i punti gialli.',4,'inner',
      [['ventose','🥤','Ventose, in due, con riferimenti','Posa precisa e uniforme'],['pugni','👊','Colpi forti con le mani','Schiaccia il cordolo e rompe il vetro'],['piede','🦶','Spinta con un piede','Rompe il vetro']],
      {pugni:'I colpi schiacciano il cordolo e possono rompere il vetro.', piede:'Il vetro non si spinge con il piede: si rompe.'},'Vetro posato','Vetro in posizione sul cordolo.');
    ADAS = act('ADAS e prova','Con la telecamera serve la <b>ricalibrazione ADAS</b>, secondo il costruttore; poi si prova su strada.','Scegli come procedi e tocca il punto giallo.',1,'top',
      [['calibra','🖥️','Strumento diagnostico e calibrazione','Segue la procedura del costruttore'],['salta','⏭️','Salto la calibrazione','I sistemi di assistenza possono sbagliare'],['telefono','📱','App del telefono','Non è uno strumento omologato']],
      {salta:'Senza calibrazione frenata d\'emergenza e mantenimento corsia possono lavorare male.', telefono:'Il telefono non sostituisce lo strumento diagnostico e i target.'},'Calibrazione fatta','Calibrazione completata e rapporto stampato.');
    ASSEMBLE = act('Rimontaggio','Si rimonta tutto: <b>modanature</b>, <b>tergicristalli</b>, sensori e specchietto.','Scegli come rimonti e tocca i punti gialli.',3,'bottom',
      [['mano','🧤','Con guanti, clip nuove se rotte','Pezzi fermi e senza rumori'],['forza','🔨','A martellate','Rompe clip e vernice'],['colla','🧴','Con colla universale','Sporca e non è prevista']],
      {forza:'A martellate si rompono clip e modanature.', colla:'La colla universale sporca e non è prevista dal costruttore.'},'Pezzi rimontati','Modanature, tergicristalli e sensori rimontati.');
    TIDY = act('Consegna','Alla consegna si <b>puliscono i vetri</b>, si registra il lotto e si dice al cliente il <b>tempo minimo di guida</b>.','Scegli come pulisci il vetro e tocca i punti gialli.',2,'dash',
      [['panno','🧽','Panno in microfibra e detergente','Pulito, senza aloni'],['carta','🧱','Carta abrasiva','Graffia il vetro'],['lama','🔪','Lametta sul vetro','Può graffiare le piste dello sbrinatore']],
      {carta:'La carta abrasiva graffia il vetro.', lama:'La lametta graffia il vetro e le piste dello sbrinatore.'},'Vetri puliti','Vetri puliti e lavoro documentato.');

    const steps = [PRE];
    if(lvl===0)      steps.push(...ACC, CUT, REMOVE, FLANGE, PRIM, WAIT, BEAD0, BEAD, PLACE, ASSEMBLE, TIDY);
    else if(lvl===1) steps.push(...ACC, SENS, CUT, REMOVE, FLANGE, RUST, DRY, PRIM, WAIT, BEAD0, BEAD, PLACE, ASSEMBLE, TIDY);
    else if(lvl===2) steps.push(...ACC, SENS, CAM, CUT, REMOVE, FLANGE, RUST, DRY, PRIM, WAIT, BEAD0, BEAD, PLACE, ASSEMBLE, ADAS, TIDY);
    else if(lvl===3) steps.push(...ACC, trace('gasket', {name:'Guarnizione', tip:'Il lunotto può avere una <b>guarnizione</b>: si libera con leva in plastica, senza graffiare la lamiera.', note:'Scegli l\'attrezzo e segui il bordo con il dito.', label:'Guarnizione tolta', after:'Guarnizione liberata.', inset:.9}), CUT, REMOVE, FLANGE, RUST, DRY, PRIM, WAIT, BEAD0, BEAD, PLACE, ASSEMBLE, TIDY);
    else             steps.push(...ACC, SENS, CAM, CUT, REMOVE, FLANGE, RUST, PRIM, WAIT, SCEN, BEAD, PLACE, ASSEMBLE, ADAS, TIDY);

    for(let k=steps.length-1;k>=0;k--) if(!steps[k]) steps.splice(k,1);
    steps.forEach(st=>{ const e0 = st.enter; st.enter = function(S){ try{ if(S.w && S.w.tint && !S.w.__t){ S.w.__t = 1; S.w.tint(0x7fd0ff, .5); } }catch(_){} return e0.apply(this, arguments); }; });
    return G2.shell(cx, {pool:'cristalli', nq:6, title:LAB.viewer3d.heroName(part), sub:'Cambio cristalli · '+(rear ? (lvl===4 ? 'Casi misti' : 'Lunotto con sbrinatore') : lvInfo.n), workLabel:'🪟 Lavora', part, zoom:.95, clip:CLIP[part0]||null, also:['int_dash','int_seats'], steps, paint:{...cx.paint},
      onFinish:(stars)=>{ hooks && hooks.save && hooks.save(stars); }, again:()=>hooks && hooks.again && hooks.again()});
  };
})();
