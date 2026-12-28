/* ===== GAME 5: LAVAGGIO ESTERNO A MANO sull'auto 3D ===== */
(function(){
  const LAB = window.LAB, G2 = LAB.g2, EASY = G2.easy;
  const ZONES = {
    cerchi:['wheel','wheel_l','rwheel','rwheel_l'],
    vetri:['glass','glass_l','rglass','rglass_l','quarterglass','quarterglass_l','windshield','rearwindow'],
    tetto:['roof'], cofano:['hood'],
    fiancate:['door','door_l','rdoor','rdoor_l','fender','fender_l','rear','rear_l','sill','sill_l','mirror','mirror_l'],
    paraurti:['bumperF','bumperR']
  };
  const BODY = ['tetto','cofano','fiancate','paraurti'], ALL = BODY.concat(['vetri']);
  const NAMES = {cerchi:'Cerchi e gomme', vetri:'Vetri', tetto:'Tetto', cofano:'Cofano', fiancate:'Fiancate', paraurti:'Paraurti'};
  const N = {cerchi:700, vetri:500, tetto:350, cofano:350, fiancate:1100, paraurti:400};

  G2.playWash3D = function(cx, hooks){
    const car = cx.car, steps = [];
    let cache = null;
    const pts = S=>{ if(!cache){ cache = {}; for(const z in ZONES) cache[z] = S.w.scatter(N[z], ZONES[z]); } return cache; };

    /* compito su dei punti: 'sub' = tolgo i punti (sporco), 'add' = li faccio comparire (schiuma, cera, gocce) */
    function task(S, o, then){
      const P = pts(S), items = [];
      /* lo sporco ha 3 misure: più è piccolo, più serve avvicinarsi (zoom) per prenderlo, soprattutto negli interstizi */
      const SZ = o.op==='sub' ? [[1.45,1],[.85,.6],[.45,.3]] : [[1,1]], layers = SZ.map(z=>S.w.dots(4200, o.color, (o.size||.09)*z[0])), layer = {remove(){ layers.forEach(l=>l.remove()); }};
      o.zones.forEach(z=>{ (P[z]||[]).forEach(q=>{ const c = o.op==='sub' ? (Math.random()<.3 ? 0 : Math.random()<.5 ? 1 : 2) : 0, L = layers[c], i = L.add(q.point, q.normal, o.op==='sub' ? (.5+Math.random()*.3) : 0, o.color); if(i>=0) items.push({i, L, f:SZ[c][1], p:q.point, v:o.op==='sub'?1:0}); }); });
      const total = items.length||1; let done = 0, warn = 0, fin = false; const R = o.radius||.16;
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

    steps.push({name:'Prepara', tip:'Prima di bagnare l\'auto si prepara tutto. Ci sono i <b>DPI</b>: guanti e scarpe antiscivolo.', layout:'wide', enter(S){
      S.choice({q:'Cosa prepari per il lavaggio a mano?', o:[['Due secchi con griglia (sapone e acqua pulita), guanto in microfibra, shampoo per auto, panni in microfibra',1,'Giusto: due secchi e materiali morbidi evitano di graffiare la vernice.'],['Un secchio, spugna da cucina e detersivo per piatti',0,'No: la spugna intrappola lo sporco e il detersivo per piatti toglie la protezione.'],['Solo idropulitrice e straccio di cotone',0,'No: senza guanto e panni in microfibra la vernice si riga.'],['Lavo sotto il sole di mezzogiorno per asciugare in fretta',0,'No: al sole il sapone asciuga e lascia aloni. Si lava all\'ombra.']]}, ()=>S.next()); }});

    add('Cerchi', 'I <b>cerchi</b> si puliscono per primi: sono la parte più sporca e la polvere dei freni non deve finire sulla vernice pulita. Gira l\'auto per raggiungere tutte le ruote.', S=>{
      tools(S, 'Cosa usi sui cerchi?', [['guanto','🧽','Guanto della carrozzeria','Quello che userai sulla vernice'],['spazz','🪥','Spazzola per cerchi + detergente cerchi','Strumento dedicato ai cerchi'],['aria','💨','Solo aria compressa','Soffio sulla polvere']]);
      task(S, {zones:['cerchi'], op:'sub', color:'#5a4a35', tools:['spazz'], radius:.2, wrong:'Sui cerchi serve la spazzola dedicata col detergente per cerchi. Il guanto della vernice si sporca di polvere dei freni; l\'aria da sola non toglie nulla.', goal:.9}, ()=>S.next()); });

    const dirtAll = (S, keep)=>{ const L = task(S, {zones:ALL, op:'sub', color:'#6a5a40', tools:['__none__'], goal:2, size:.09}, ()=>{}); return L; };

    add('Prelavaggio', 'Sciacqua tutta l\'auto <b>dall\'alto verso il basso</b> per togliere sabbia e sporco grosso prima di toccare la vernice.', S=>{
      tools(S, 'Strumento', [['getto','🚿','Getto d\'acqua a bassa pressione','Dall\'alto verso il basso'],['spazz','🪥','Spazzola asciutta','Sulla vernice sporca'],['straccio','🧻','Straccio asciutto','Per togliere la polvere']]);
      task(S, {zones:['tetto','cofano','fiancate','paraurti'], op:'add', color:'#7fb3ea', alpha:.5, tools:['getto'], radius:.22, wrong:'Per il prelavaggio serve il getto d\'acqua: strofinare lo sporco asciutto sulla vernice la riga.', goal:.93, size:.1}, ()=>S.next()); });

    add('Schiuma', 'La <b>schiuma</b> (snow foam) ammorbidisce lo sporco: copri tutta l\'auto e lasciala agire senza farla asciugare.', S=>{
      tools(S, 'Strumento', [['lancia','🧴','Lancia schiuma o foam gun','Copre l\'auto di schiuma'],['getto','🚿','Solo getto d\'acqua','Bagna senza sapone'],['guanto','🧤','Guanto asciutto','Senza acqua']]);
      task(S, {zones:BODY.concat(['vetri']), op:'add', color:'#ffffff', alpha:.95, tools:['lancia'], radius:.24, wrong:'Qui serve la lancia schiuma: la schiuma si lascia agire sullo sporco.', goal:.93, size:.11, keep:L=>{ S.foam = L; }}, ()=>{
        S.choice({q:'Quanto lasci agire la schiuma?', o:[['Qualche minuto (come indicato sul prodotto), all\'ombra, senza farla asciugare',1,'Giusto: così ammorbidisce lo sporco senza lasciare aloni.'],['Un\'ora, tanto più resta meglio pulisce',0,'No: la schiuma asciutta lascia macchie e può rovinare la vernice.'],['Zero secondi: risciacquo subito',0,'No: senza tempo di posa la schiuma non fa il suo lavoro.'],['Lascio asciugare al sole',0,'No: il prodotto secco sulla vernice lascia aloni.']]}, ()=>{ if(S.foam){ S.foam.remove(); S.foam = null; } S.next(); }); }); });

    add('Lavaggio due secchi', 'Un pannello alla volta, partendo dal <b>tetto</b>, con linee dritte. Dopo ogni pannello <b>sciacqua il guanto</b> nel secchio pulito, poi ricarica il sapone.', S=>{
      const zs = ['tetto','cofano','vetri','fiancate','paraurti']; let zi = 0, rinsed = true;
      const next = ()=>{
        if(zi>=zs.length){ S.next(); return; }
        const z = zs[zi]; rinsed = (zi===0);
        tools(S, 'Pannello '+(zi+1)+' di '+zs.length+': '+NAMES[z], [['guanto','🧤','Guanto in microfibra con sapone','Linee dritte, sovrapposte'],['spugna','🧽','Spugna da cucina','Sulla vernice'],['spazz','🪥','Spazzola dura','Sulla vernice']], 'Lavora la zona indicata. Gira l\'auto se serve.');
        S.panel.querySelector('.det-extra').innerHTML = '<button class="gm-go alt" type="button" data-a="rinse" '+(rinsed?'disabled':'')+'>🪣 Sciacqua il guanto nel secchio pulito</button>';
        S.panel.querySelector('[data-a=rinse]').onclick = ()=>{ rinsed = true; S.panel.querySelector('[data-a=rinse]').disabled = true; S.note('Guanto sciacquato: ricarichi sapone dal secchio del sapone.', 'ok'); };
        S.tip('Lavaggio · '+NAMES[z], 'Un pannello alla volta, dall\'alto. Linee dritte, non cerchi.');
        task(S, {zones:[z], op:'sub', color:'#6a5a40', tools:['guanto'], gate:()=>rinsed, gateMsg:'Prima sciacqua il guanto nel secchio pulito: così lo sporco non torna nel secchio del sapone.', wrong:'Sulla vernice si usa solo il guanto in microfibra: spugna e spazzola dura la rigano.', radius:.2, goal:.92}, ()=>{ zi++; setTimeout(next, 500); });
      };
      next(); });

    add('Risciacquo finale', 'Sciacqua tutti i residui di sapone, sempre dall\'alto, con acqua abbondante.', S=>{
      tools(S, 'Strumento', [['getto','🚿','Getto d\'acqua abbondante','Dall\'alto verso il basso'],['straccio','🧻','Straccio umido','Non toglie il sapone']]);
      task(S, {zones:ALL, op:'add', color:'#9ccaf5', alpha:.55, tools:['getto'], radius:.24, wrong:'Per togliere il sapone serve acqua abbondante.', goal:.93, size:.1, keep:L=>{ S.drops = L; }}, ()=>S.next()); });

    add('Asciugatura', 'Asciuga subito, <b>all\'ombra</b>, con panni in microfibra puliti: l\'acqua che asciuga da sola lascia aloni di calcare.', S=>{
      tools(S, 'Come asciughi?', [['micro','🧺','Panno in microfibra pulito','Passate leggere'],['carta','🧻','Carta da cucina','Lascia pelucchi'],['straccio','🧽','Straccio sporco','Dal garage']]);
      const L = S.drops; S.drops = null; if(L) L.remove();
      task(S, {zones:ALL, op:'sub', color:'#9ccaf5', tools:['micro'], radius:.2, wrong:'Serve il panno in microfibra pulito.', goal:.93, size:.1}, ()=>S.next()); });

    add('Vetri: idrorepellente', 'Sui <b>vetri</b> puliti si applica l\'idrorepellente (rain repellent): l\'acqua forma gocce e scivola via, la visibilità con la pioggia migliora.', S=>{
      S.choice({q:'Come applichi l\'idrorepellente sul vetro?', o:[['Vetro pulito e sgrassato, strato sottile e uniforme, poi lucido con panno pulito e lascio indurire il tempo indicato',1,'Giusto: preparazione, strato sottile e lucidatura danno l\'effetto perlante e lo fanno durare.'],['Sul vetro ancora sporco, strato spesso e lo lascio così',0,'No: sporco e strato spesso lasciano aloni e riducono la visibilità.'],['Senza pulire, anche sulle guarnizioni',0,'No: il vetro va prima pulito e il prodotto non va lasciato sulle guarnizioni.'],['Lo uso al posto del lavavetri nel serbatoio',0,'No: va applicato sul vetro con un panno, non nel serbatoio.']]}, ()=>{
        tools(S, 'Strumento', [['appl','🧴','Idrorepellente + panno applicatore','Passate in verticale'],['lavavetri','🫧','Lavavetri','Pulisce lo sporco senza lasciare residui'],['cera','🕯️','Cera per vernice','Non adatta al vetro']]);
        S.layout('full');
        task(S, {zones:['vetri'], op:'add', color:'#d8f0ff', alpha:.85, tools:['appl'], radius:.18, wrong:'Per far scivolare la pioggia serve l\'idrorepellente applicato col panno.', goal:.9, size:.08, keep:()=>{} }, ()=>S.next()); }); });

    add('Protezione', 'Dopo l\'asciugatura si protegge la vernice con <b>cera o sigillante</b>: strato sottile, a piccole sezioni.', S=>{
      S.choice({q:'Come proteggi la vernice?', o:[['Strato sottile di cera o sigillante, a piccole sezioni, poi tolgo con panno pulito in microfibra',1,'Giusto: la vernice resta protetta e lucida.'],['Strato spesso su tutta l\'auto, lo lascio indurire per ore',0,'No: troppo prodotto è difficile da togliere e lascia aloni.'],['Pasta abrasiva a mano sulla vernice',0,'No: la pasta abrasiva toglie vernice: non è un prodotto di protezione.'],['Niente: la vernice si protegge da sola',0,'No: senza protezione sole e sporco la rovinano prima.']]}, ()=>{
        tools(S, 'Strumento', [['cera','🧴','Cera o sigillante e applicatore','Sezione per sezione'],['pasta','⚠️','Pasta abrasiva','Toglie vernice'],['olio','🛢️','Olio motore','Per lucidare']]);
        S.layout('full');
        task(S, {zones:BODY, op:'add', color:'#fff3c4', alpha:.55, tools:['cera'], radius:.2, wrong:'Serve cera o sigillante, in strato sottile.', goal:.9, size:.1, keep:()=>{} }, ()=>S.next()); }); });

    return G2.shell(cx, {pool:'lavaggio', nq:6, title:'Lavaggio esterno a mano', sub:'Car detailing', tag:'AUTO', workLabel:'🧽 Lava', part:'door', whole:true, shine:true, zoom:1.15, steps, paint:{...cx.paint},
      onFinish:(stars)=>{ hooks && hooks.save && hooks.save(stars); }, again:()=>hooks && hooks.again && hooks.again()});
  };
})();
