/* ===== GAME 6: PULIZIA INTERNI sull'auto 3D (abitacolo dell'auto scelta, in sezione) ===== */
(function(){
  const LAB = window.LAB, G2 = LAB.g2, EASY = G2.easy;
  const ZONES = {sedili:['int_seats'], pavimento:['int_floor'], plancia:['int_dash'], pannelli:['int_panels'], vetri:['int_glass']};
  const N = {sedili:800, pavimento:700, plancia:600, pannelli:700, vetri:500};
  const NAMES = {sedili:'Sedili', pavimento:'Pavimento', plancia:'Plancia e console', pannelli:'Pannelli porta e tetto', vetri:'Vetri'};

  G2.playInterior3D = function(cx, hooks){
    const car = cx.car, steps = [];
    let cache = null;
    const pts = S=>{ if(!cache){ cache = {}; for(const z in ZONES) cache[z] = S.w.scatter(N[z], ZONES[z], {all:true}); } return cache; };

    /* compito su dei punti: 'sub' = tolgo i punti (sporco), 'add' = li faccio comparire (schiuma, cera, gocce) */
    function task(S, o, then){
      const P = pts(S), items = [];
      /* lo sporco ha 3 misure: più è piccolo, più serve avvicinarsi (zoom) per prenderlo, soprattutto negli interstizi */
      const SZ = o.op==='sub' ? [[1.45,1],[.85,.6],[.45,.3]] : [[1,1]], layers = SZ.map(z=>S.w.dots(4200, o.color, (o.size||.07)*z[0])), layer = {remove(){ layers.forEach(l=>l.remove()); }};
      o.zones.forEach(z=>{ (P[z]||[]).forEach(q=>{ const c = o.op==='sub' ? (Math.random()<.3 ? 0 : Math.random()<.5 ? 1 : 2) : 0, L = layers[c], i = L.add(q.point, q.normal, o.op==='sub' ? (.5+Math.random()*.3) : 0, o.color); if(i>=0) items.push({i, L, f:SZ[c][1], p:q.point, v:o.op==='sub'?1:0}); }); });
      const total = items.length||1; let done = 0, warn = 0, fin = false; const R = o.radius||.13;
      S.progress(0);
      S.setMove(h=>{
        if(fin) return;
        if(o.tools && !o.tools.includes(S.tool)){ const n = Date.now(); if(n-warn>2500){ warn = n; S.mistake(o.wrong||'Non è lo strumento giusto.'); S.note(o.wrong||'Non è lo strumento giusto.', 'bad'); } return; }
        if(o.gate && !o.gate()){ const n = Date.now(); if(n-warn>2500){ warn = n; S.mistake(o.gateMsg||'Prima completa il passaggio.'); S.note(o.gateMsg||'Prima completa il passaggio.', 'bad'); } return; }
        const pt = h.point; let ch = false;
        for(const g of items){ if(g.p.distanceTo(pt)<R*g.f){
          if(o.op==='sub' && g.v>0){ g.v -= .5; done += .5; if(g.v<=0){ g.v = 0; g.L.setAlpha(g.i, 0); } else g.L.setAlpha(g.i, .7*g.v); ch = true; }
          else if(o.op==='add' && g.v<1){ g.v = 1; g.L.setAlpha(g.i, o.alpha||.9); done++; ch = true; } } }
        if(!ch) return; const p = done/total; S.progress(p);
        if(p>=(EASY?.12:(o.goal||.93))){ fin = true; S.setMove(null); S.progress(1); if(o.op==='sub') items.forEach(g=>g.L.setAlpha(g.i,0)); else items.forEach(g=>g.L.setAlpha(g.i,o.alpha||.9)); setTimeout(()=>{ if(o.keep) o.keep(layer); else layer.remove(); then(); }, 300); }
      });
      return layer;
    }
    function tools(S, title, list, hint){
      S.tool = null;
      const b = S.html('<h3>'+title+'</h3><div class="det-tools">'+list.map(([id,em,nm,ds])=>'<button type="button" data-id="'+id+'" aria-pressed="false"><b>'+em+'</b><span>'+nm+'<small>'+(ds||'')+'</small></span></button>').join('')+'</div><p class="gm-note">'+(hint||'Scegli lo strumento e passalo sull\'auto tenendo premuto. Per girare l\'auto usa "Gira".')+'</p><p class="gm-fb"></p><div class="det-extra"></div>');
      b.querySelectorAll('.det-tools button').forEach(x=>x.onclick = ()=>{ S.tool = x.dataset.id; b.querySelectorAll('.det-tools button').forEach(y=>y.setAttribute('aria-pressed', String(y===x))); S.note('', ''); });
    }
    const add = (name, tip, enter)=>steps.push({name, tip, layout:'full', enter});
    const pelle = Math.random()<.5, gomma = Math.random()<.5;

    steps.push({name:'Prepara', tip:'Prima di entrare nell\'abitacolo: <b>DPI</b> (guanti, mascherina per la polvere) e i materiali giusti. Gira l\'abitacolo con "Gira".', layout:'wide', enter(S){
      S.choice({q:'Cosa prepari per pulire gli interni?', o:[['Aspirapolvere con bocchette, pennello morbido, panni in microfibra, detergente per interni senza ammoniaca, detergente vetri, pinzette',1,'Giusto: strumenti morbidi e prodotti adatti ai materiali.'],['Solo acqua e uno straccio sporco',0,'No: lo sporco si sposta soltanto e si rovinano i materiali.'],['Solvente e carta ruvida',0,'No: il solvente scioglie le plastiche e la carta riga.'],['Idropulitrice',0,'No: l\'acqua in pressione rovina elettronica e imbottiture.']]}, ()=>S.next()); }});

    steps.push({name:'Tappetini fuori', tip:'Togli tutto dall\'abitacolo e i <b>tappetini</b>: si puliscono fuori dall\'auto, così puoi aspirare e pulire il pavimento sotto.', layout:'wide', enter(S){
      S.choice({q:'Cosa fai con i tappetini prima di aspirare?', o:[['Li tolgo dall\'auto, li scuoto e li pulisco fuori; intanto aspiro il pavimento sotto',1,'Giusto: sotto i tappetini si accumula la sporcizia.'],['Li lascio dove sono e aspiro sopra',0,'No: la sporcizia sotto resta e l\'umidità rovina il pavimento.'],['Li lavo dentro l\'auto con tanta acqua',0,'No: l\'acqua resta nella moquette e fa odore e ruggine.'],['Li butto',0,'No: si puliscono e si riutilizzano.']]}, ()=>S.next()); }});

    add('Aspirazione', 'Aspira <b>dall\'alto verso il basso</b>: prima plancia e pannelli, poi sedili, infine pavimento. Scegli la bocchetta giusta per ogni zona.', S=>{
      const zs = [['plancia','Plancia e console',['stretta','spazzola'],'Pennello o bocchetta stretta per fessure e bocchette d\'aria'],['sedili','Sedili',['spazzola'],'Spazzola morbida per i tessuti'],['pavimento','Pavimento',['larga'],'Bocchetta larga per la moquette']]; let zi = 0;
      const next = ()=>{ if(zi>=zs.length){ S.next(); return; } const [z,nm,ok,hint] = zs[zi];
        tools(S, 'Zona '+(zi+1)+' di '+zs.length+': '+nm, [['stretta','🔧','Bocchetta lunga e stretta','Fessure e bocchette'],['spazzola','🪮','Bocchetta con spazzola morbida','Tessuti e plastiche'],['larga','🧹','Bocchetta larga','Tappeti e moquette']], 'Suggerimento: '+hint+'. Passa lo strumento sulla zona tenendo premuto.');
        S.tip('Aspirazione · '+nm, hint+'.');
        task(S, {zones:[z], op:'sub', color:'#8a7a5c', tools:ok, wrong:'Per questa zona la bocchetta giusta è diversa: '+hint+'.', goal:.92, radius:.14}, ()=>{ zi++; setTimeout(next, 400); }); };
      next(); });

    add('Tappetini', 'I tappetini si puliscono <b>fuori</b> dall\'auto. Prima togli con le <b>pinzette</b> peli, sassolini e pezzetti incastrati, poi detergente e spazzola adatti al materiale. (Per allenarti lavori sul pavimento.)', S=>{
      const TT = [['pinzette','🥢','Pinzette','Peli, sassolini e pezzetti incastrati'],['rubber','🧴','Detergente per gomma + spazzola dura, poi risciacquo','Per i tappetini in gomma'],['carpet','🫧','Schiuma per moquette + spazzola morbida','Per i tappetini in tessuto'],['olio','🛢️','Olio lucidante','Rende scivolosi i pedali']];
      tools(S, 'Tappetini: prima le pinzette', TT, 'Passo 1: scegli le pinzette e togli i pezzetti incastrati.');
      task(S, {zones:['pavimento'], op:'sub', color:'#6b5b45', tools:['pinzette'], radius:.09, size:.05, wrong:'Per sassolini e peli incastrati servono le pinzette: detergente e spazzola non li tolgono.', goal:.88}, ()=>{
        const tp = gomma ? 'gomma' : 'moquette';
        tools(S, 'Tappetini in '+tp+': cosa usi?', TT, 'Passo 2: tappetini in '+tp+'. Scegli il prodotto adatto al materiale.');
        task(S, {zones:['pavimento'], op:'sub', color:'#7a6a50', tools:[gomma?'rubber':'carpet'], radius:.14, wrong:'Prodotto non adatto: per '+(gomma?'la gomma serve detergente e spazzola dura, poi risciacquo':'la moquette serve schiuma e spazzola morbida')+'. L\'olio sui tappetini li rende scivolosi: pericoloso sui pedali.', goal:.9}, ()=>S.next()); }); });

    add('Plastiche', 'Plancia e plastiche: prima la polvere con pennello, poi detergente <b>senza ammoniaca</b> su panno in microfibra.', S=>{
      S.choice({q:'Quale prodotto usi sulle plastiche?', o:[['Detergente per interni senza ammoniaca, spruzzato sul panno in microfibra',1,'Giusto: l\'ammoniaca scolorisce le plastiche e il prodotto sul panno non finisce su vetri e display.'],['Detergente con ammoniaca spruzzato direttamente su plancia e schermi',0,'No: l\'ammoniaca danneggia plastiche e schermi.'],['Solvente o diluente',0,'No: scioglie la superficie delle plastiche.'],['Acqua e carta ruvida',0,'No: la carta ruvida riga le plastiche.']]}, ()=>{
        tools(S, 'Strumento', [['pennello','🖌️','Pennello morbido per bocchette','Polvere nelle fessure'],['micro','🧺','Panno in microfibra + detergente interni','Per i segni di dita'],['carta','🧻','Carta ruvida','Riga']]);
        S.layout('full');
        task(S, {zones:['plancia','pannelli'], op:'sub', color:'#9a9080', tools:['pennello','micro'], wrong:'Sulle plastiche si usano pennello morbido e panno in microfibra, mai carta ruvida.', goal:.9, radius:.14}, ()=>S.next()); }); });

    add('Sedili', 'Scegli il prodotto in base al materiale dei sedili: <b>tessuto</b> o <b>pelle</b>.', S=>{
      tools(S, 'Sedili in '+(pelle?'pelle':'tessuto')+': cosa usi?', [['tess','🫧','Schiuma per tappezzeria + spazzola morbida','Per i sedili in tessuto'],['pelle','🧴','Detergente per pelle + pennello morbido','Poi si nutre con condizionatore'],['solvente','☣️','Solvente','Aggressivo']], 'Sedili in '+(pelle?'pelle':'tessuto')+'.');
      task(S, {zones:['sedili'], op:'sub', color:'#7a6c58', tools:[pelle?'pelle':'tess'], wrong:'Prodotto non adatto al materiale: '+(pelle?'sulla pelle serve detergente specifico per pelle, il solvente la screpola.':'sul tessuto serve schiuma per tappezzeria; il solvente rovina fibre e colore.'), goal:.9, radius:.14}, ()=>{
        if(!pelle){ S.next(); return; }
        S.choice({q:'Dopo aver pulito la pelle, cosa fai?', o:[['Applico un condizionatore per pelle con un panno morbido',1,'Giusto: la pelle resta morbida e protetta.'],['Niente, è già pulita',0,'No: senza nutrimento la pelle si secca e si screpola.'],['Passo olio di cucina',0,'No: unge, macchia e rovina la pelle.'],['Uso la pasta abrasiva',0,'No: rovina la superficie.']]}, ()=>S.next()); }); });

    add('Aspirapolvere finale', 'Dopo detergenti e pennelli cade altra polvere: un ultimo giro con l\'aspirapolvere su tutto l\'abitacolo.', S=>{
      tools(S, 'Strumento', [['stretta','🔧','Bocchetta lunga','Fessure'],['spazzola','🪮','Spazzola morbida','Sedili e plastiche'],['larga','🧹','Bocchetta larga','Moquette']]);
      task(S, {zones:['plancia','sedili','pavimento','pannelli'], op:'sub', color:'#a09882', tools:['stretta','spazzola','larga'], goal:.9, radius:.15, size:.06}, ()=>S.next()); });

    add('Vetri interni', 'I <b>vetri</b> si fanno per ultimi: gli altri prodotti schizzano e sporcano. Usa un panno in microfibra dedicato, senza residui di cera o grasso.', S=>{
      S.choice({q:'Come pulisci i vetri interni?', o:[['Detergente per vetri sul panno, poi panno in microfibra pulito e asciutto per lucidare',1,'Giusto: niente aloni e prodotto che non cola sulla plancia.'],['Detergente spruzzato forte sul vetro e carta di giornale unta',0,'No: cola sulla plancia e lascia aloni.'],['Panno usato prima per le plastiche col prodotto lucidante',0,'No: i residui di silicone rigano il vetro di aloni.'],['Acqua e aceto direttamente sugli schermi',0,'No: aceto e schermi non vanno d\'accordo.']]}, ()=>{
        tools(S, 'Strumento', [['vetro','🧺','Panno vetri pulito + detergente vetri','Passate lunghe'],['plastiche','🧽','Panno delle plastiche','Ha residui lucidanti'],['carta','🧻','Carta ruvida','Riga']]);
        S.layout('full');
        task(S, {zones:['vetri'], op:'sub', color:'#c8d0d6', tools:['vetro'], wrong:'Serve un panno vetri pulito e il detergente per vetri.', goal:.9, radius:.16}, ()=>S.next()); }); });

    add('Protezione antipolvere', 'Per tenere lontana la polvere si usa un <b>protettivo antistatico con filtro UV</b>: strato sottile su plastiche, mai su volante, pedali e vetri.', S=>{
      S.choice({q:'Dove e come applichi il protettivo antistatico?', o:[['Sul panno, poi sulle plastiche (plancia, pannelli): strato sottile e uniforme. Non su volante, pedali e vetri',1,'Giusto: protegge dai raggi UV e respinge la polvere senza rendere scivolosi volante e pedali.'],['Spruzzo abbondante anche su volante e pedali per farli brillare',0,'No: volante e pedali diventano scivolosi: è pericoloso.'],['Sui vetri, per farli brillare',0,'No: sui vetri lascia aloni.'],['Sulla moquette, per ripararla dalla polvere',0,'No: non serve e la rovina.']]}, ()=>{
        tools(S, 'Strumento', [['guard','🛡️','Protettivo antistatico UV + panno','Plancia e pannelli'],['grasso','🛢️','Grasso lubrificante','Scivoloso'],['lucido','🧴','Lucida scarpe','Macchia']]);
        S.layout('full');
        task(S, {zones:['plancia','pannelli'], op:'add', color:'#cfe6ff', alpha:.5, tools:['guard'], wrong:'Serve il protettivo antistatico per interni, in strato sottile.', goal:.9, radius:.14, keep:()=>{}}, ()=>S.next()); }); });

    return G2.shell(cx, {pool:'interni', nq:6, title:'Pulizia degli interni', sub:'Car detailing', tag:'ABITACOLO', workLabel:'🧽 Pulisci', part:'int_seats', also:['int_floor','int_dash','int_panels','int_glass'], zoom:1.2, steps, paint:{...cx.paint},
      onFinish:(stars)=>{ hooks && hooks.save && hooks.save(stars); }, again:()=>hooks && hooks.again && hooks.again()});
  };
})();
