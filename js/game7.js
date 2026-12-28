/* ===== GAME 7: WRAPPING - studio 3D, prova pratica e "Le mie auto" ===== */
(function(){
  const LAB = window.LAB, G2 = LAB.g2, EASY = G2.easy;
  const esc = s=>String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  /* ---------- opzioni ---------- */
  const COLORS = [['Bianco perla','#f2f2ee'],['Nero','#0b0b0d'],['Grigio','#7d8186'],['Argento','#c0c4c8'],['Rosso','#c0121a'],['Arancio','#ff6a00'],['Giallo','#ffcc00'],['Oro','#c9a227'],
    ['Verde','#1f8a4c'],['Verde militare','#4b5a2a'],['Turchese','#00b3a4'],['Azzurro','#2ea3e6'],['Blu','#1746b8'],['Viola','#6a2bd0'],['Rosa','#ff3d8b'],['Bronzo','#8a5a2b']];
  const EFFECTS = [[0,'Tinta unita',0],[1,'Carbonio',0],[2,'Spazzolato',0],[3,'Mimetico',1],[4,'Cangiante',1],[5,'Glitter',0],[6,'Cromato',0],[7,'Sfumato',1],[8,'Scacchi',1],[9,'PPF trasparente',0]];
  const FINISH = [[0,'Lucido'],[1,'Satinato'],[2,'Opaco'],[3,'Metallizzato']];
  const STRIPES = [[0,'Nessuna'],[1,'Singola'],[2,'Doppia'],[3,'Linea laterale'],[4,'Diagonale']];
  const ZN = ['Portiere','Cofano','Tetto','Paraurti anteriore','Paraurti posteriore','Specchietti','Baule','Parafanghi','Fiancate posteriori','Minigonne'];
  const ZID = [['door','door_l','rdoor','rdoor_l'], ['hood'], ['roof'], ['bumperF'], ['bumperR'], ['mirror','mirror_l'], ['tailgate'], ['fender','fender_l'], ['rear','rear_l'], ['sill','sill_l']];
  /* pezzo da isolare per ogni zona: il lato destro (le parti _l sono il lato sinistro) */
  const ZWORK = [['door','rdoor'], ['hood'], ['roof'], ['bumperF'], ['bumperR'], ['mirror'], ['tailgate'], ['fender'], ['rear'], ['sill']];
  const zAvail = (car,i)=>{ try{ return ZID[i].some(id=>car.hasPart(id)); }catch(_){ return true; } };   // il pezzo esiste su questa auto?
  const ZVIEW = ['door','bumperF','door','bumperF','bumperR','door','bumperR','door','door','door'];   // da dove si guarda l'auto intera dopo la posa
  const CLIP = new Proxy({}, {get:(o,k)=>LAB.clipFor ? LAB.clipFor(k) : null});   // tagli netti dei pezzi: dipendono dall'auto   // tagli netti dei pezzi (come nelle altre postazioni)
  const FIN_NAME = n=>FINISH[n] ? FINISH[n][1].toLowerCase() : '';
  const EFF_NAME = n=>(EFFECTS.find(e=>e[0]===n)||[0,'tinta unita'])[1].toLowerCase();

  const newDesign = ()=>({name:'', zones:Object.fromEntries(ZN.map((_,i)=>[i,{on:0, pat:0, c1:'#c0121a', c2:'#0b0b0d', fin:0}])), stripe:{style:0, color:'#ffffff', width:.12}, trim:'originale', decals:[]});
  const clone = o=>JSON.parse(JSON.stringify(o));
  const norm = x=>{ const b = newDesign(), o = clone(x||{}); if(o.zones && !o.zones[7] && o.zones[0]){ o.zones[7] = clone(o.zones[0]); o.zones[8] = clone(o.zones[0]); o.zones[9] = clone(o.zones[0]); }   /* vecchi progetti: la zona 0 comprendeva anche parafanghi, fiancate e minigonne */ ZN.forEach((_,i)=>{ b.zones[i] = Object.assign(b.zones[i], (o.zones||{})[i]||{}, {on:((o.zones||{})[i]||{on:0}).on?1:0}); }); b.stripe = Object.assign(b.stripe, o.stripe||{}); b.trim = o.trim==='nero' ? 'nero' : 'originale'; b.name = o.name||''; b.decals = Array.isArray(o.decals) ? o.decals.slice(0,60) : []; return b; };

  /* ---------- "database": le auto create, per giocatore ---------- */
  const garage = LAB.garage = {
    key:()=>LAB.key('lab.garage'),
    local(){ try{ return LAB.store.get(this.key(), []) || []; }catch(e){ return []; } },
    _db:null,
    async db(){
      if(this._db!==null) return this._db;
      try{ const c = window.claude; if(!c || !c.use){ this._db = false; return false; }
        const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
        if(!db || !user){ this._db = false; return false; }
        const id = await user.id(); this._db = {db, id}; return this._db;
      }catch(e){ this._db = false; return false; }
    },
    async list(){
      const a = this.local().slice(); const d = await this.db();
      if(d){ try{ const snap = await d.db.collection('data/users/'+d.id+'/lists/wrapcars').get();
        snap.docs.forEach(s=>{ const x = s.data(); if(x && x.id && x.owner===LAB.student && !a.find(y=>y.id===x.id)) a.push(x); }); }catch(e){} }
      return a.sort((p,q)=>(q.at||0)-(p.at||0));
    },
    async save(car){
      const l = this.local().filter(x=>x.id!==car.id); l.unshift(car);
      LAB.store.set(this.key(), l.slice(0,40));
      const d = await this.db();
      if(d){ try{ await d.db.doc('data/users/'+d.id+'/lists/wrapcars/'+car.id).set(car); return 'db'; }catch(e){ return 'local'; } }
      return 'local';
    },
    async remove(id){
      LAB.store.set(this.key(), this.local().filter(x=>x.id!==id));
      const d = await this.db(); if(d){ try{ await d.db.doc('data/users/'+d.id+'/lists/wrapcars/'+id).delete(); }catch(e){} }
    }
  };

  /* miniatura dell'auto dal canvas 3D */
  function thumb(cx){
    return new Promise(res=>{
      try{ const cv = cx.root.querySelector('.gm-stage canvas'); if(!cv) return res(''); cx.car.paint({...cx.paint});
        requestAnimationFrame(()=>{ try{ const t = document.createElement('canvas'); t.width = 280; t.height = 160; const g = t.getContext('2d');
          const r = Math.min(cv.width/280, cv.height/160), w = 280*r, h = 160*r; g.fillStyle = '#16213a'; g.fillRect(0,0,280,160); g.drawImage(cv, (cv.width-w)/2, (cv.height-h)/2, w, h, 0, 0, 280, 160); res(t.toDataURL('image/jpeg', .6)); }catch(e){ res(''); } }); }catch(e){ res(''); }
    });
  }

  /* ---------- STUDIO ---------- */
  G2.renderWrapping = function(cx, back){
    const {side, car, root} = cx;
    let d = newDesign(), zi = 0, tab = 'colore', studioOpen = false;   // zi = -1: tutta l'auto; studioOpen: lo Studio è la schermata attiva
    const prog = G2.wrapProg || {done:()=>false};
    const apply = ()=>{ try{ car.wrap(clone(d)); car.decals(d.decals||[]); }catch(e){} };
    const targets = ()=>zi<0 ? ZN.map((_,i)=>i).filter(i=>zAvail(car,i)) : [zi];
    const first = ()=>d.zones[targets()[0]];
    const set = (k,v)=>{ targets().forEach(i=>{ d.zones[i][k] = v; d.zones[i].on = 1; }); apply(); draw(); };

    function menu(){
      studioOpen = false; side.className = 'gm-side gm-det-menu';
      side.innerHTML = '<header class="gs-head"><button class="gm-back" type="button">← postazioni</button><h2><i>'+LAB.icon('wrapping')+'</i>Wrapping</h2></header>'+
        '<div class="gm-big"><button type="button" data-a="studio"><b>🎨</b><span><strong>Progetta e applica</strong><small>Scegli pellicole e strisce in 3D, poi applicale sul pezzo</small></span><em>'+(prog.done('studio')?'⭐':'▶')+'</em></button>'+
        '<button type="button" data-a="garage"><b>🚘</b><span><strong>Le mie auto</strong><small>Le auto che hai creato tu</small></span><em>▶</em></button>'+
        '<button type="button" data-a="quiz"><b>📚</b><span><strong>Teoria · Quiz</strong><small>5 livelli, 20 domande a caso ogni volta</small></span><em>▶</em></button></div>';
      side.querySelector('.gm-back').onclick = ()=>{ try{ sessionStorage.removeItem('lab.wrapview'); }catch(_){} back(); };
      side.querySelectorAll('[data-a]').forEach(b=>b.onclick = ()=>{ const a = b.dataset.a; if(a==='quiz') return G2.openQuiz('wrapping'); if(a==='garage') return gallery(); studio(); });
    }

    function swatches(cur, key){
      return '<div class="wr-sw">'+COLORS.map(([n,c])=>'<button type="button" class="wr-c" data-k="'+key+'" data-c="'+c+'" title="'+esc(n)+'" aria-label="'+esc(n)+'" aria-pressed="'+(cur.toLowerCase()===c)+'" style="background:'+c+'"></button>').join('')+'</div>';
    }
    /* il tocco sull'auto può cadere su maniglia, vetro, modanatura, montante, faro...: li si ricollega al pezzo che il giocatore intende (portiera, tetto, paraurti) */
    const ALIAS = {handle:['door'], rhandle:['door'], glass:['door'], rglass:['door'], trim:['door'], quarterglass:['rear','door'], pillar:['roof','door'], windshield:['hood','roof'], rearwindow:['tailgate','roof','bumperR'], headlight:['bumperF'], taillight:['bumperR'], sill:['sill']};
    function zoneOfPick(id){
      const sd = /_l$/.test(id) ? '_l' : '', b = String(id).replace(/_l$/,'');
      let i = ZID.findIndex(a=>a.includes(id)); if(i>=0 && zAvail(car,i)) return i;
      for(const c of (ALIAS[b]||[])){ i = ZID.findIndex(a=>a.includes(c+sd) || a.includes(c)); if(i>=0 && zAvail(car,i)) return i; }
      return -1; }
    /* si colora SOLO la zona scelta: cambiando zona, la precedente torna alla vernice originale (resta ricordato il suo colore) */
    function pickZone(i){
      zi = i; if(zi>=0){ try{ car.flash(ZID[zi][0]); }catch(_){} }
      ZN.forEach((_,k)=>{ d.zones[k].on = 0; }); targets().forEach(k=>{ d.zones[k].on = 1; });
      apply(); studio(); }
    function studio(){
      studioOpen = true; try{ sessionStorage.setItem('lab.wrapview','studio'); }catch(_){}
      side.className = 'gm-side wr-studio';
      const z = first(), fx = EFFECTS.find(e=>e[0]===z.pat)||EFFECTS[0];
      let h = '<header class="gs-head"><button class="gm-back" type="button">← wrapping</button><h2><i>'+LAB.icon('wrapping')+'</i>Studio</h2></header>';
      h += '<div class="wr-zones" role="tablist">'+['Tutta l\'auto'].concat(ZN).map((n,i)=>'<button type="button" data-z="'+(i-1)+'" aria-pressed="'+(zi===i-1)+'"'+(i>0 && !zAvail(car,i-1) ? ' disabled class="gm-nopart" title="Questo pezzo non c\'è su questa auto"' : '')+'>'+((i===0 ? ZN.every((_,k)=>!zAvail(car,k) || d.zones[k].on) : d.zones[i-1].on) ? '● ' : '')+esc(n)+'</button>').join('')+'</div>';
      h += '<div class="wr-tabs">'+[['colore','🎨 Colore'],['effetto','✨ Effetto'],['finitura','🪞 Finitura'],['strisce','🏁 Strisce'],['dettagli','⚙ Dettagli']].map(([k,n])=>'<button type="button" data-t="'+k+'" aria-pressed="'+(tab===k)+'">'+n+'</button>').join('')+'</div>';
      h += '<div class="wr-body">';
      const allOn = targets().every(i=>d.zones[i].on);
      h += '<div class="wr-chips wr-onrow"><button type="button" data-on="1" aria-pressed="'+allOn+'">'+(allOn?'✔ Pellicola applicata':'＋ Applica la pellicola')+'</button><button type="button" data-on="0" aria-pressed="'+(!allOn)+'">○ Vernice originale</button></div>';
      if(tab==='colore'){
        h += '<p class="wr-h">Colore principale'+(zi<0?' (tutta l\'auto)':' · '+esc(ZN[zi]))+'</p>'+swatches(z.c1,'c1');
        if(fx[2]) h += '<p class="wr-h">Secondo colore</p>'+swatches(z.c2,'c2');
        if(z.pat===1 || z.pat===9) h += '<p class="wr-n">Questo effetto ha un colore suo: il colore scelto non cambia nulla.</p>';
      } else if(tab==='effetto'){
        h += '<div class="wr-chips">'+EFFECTS.map(([k,n])=>'<button type="button" data-e="'+k+'" aria-pressed="'+(z.pat===k)+'">'+esc(n)+'</button>').join('')+'</div>'+
          '<p class="wr-n">'+({0:'Colore pieno.',1:'Trama a intreccio, tipica di tetto e cofano.',2:'Venature sottili come alluminio lavorato.',3:'Macchie sovrapposte: servono due colori.',4:'Il colore cambia con l\'angolo di vista.',5:'Minuscoli punti che brillano.',6:'Superficie a specchio. Molto delicata da posare.',7:'Passa da un colore all\'altro dal muso alla coda.',8:'Quadrettatura da corsa a due colori.',9:'Mantiene il colore della vernice e la protegge da sassi e graffi.'}[z.pat]||'')+'</p>';
      } else if(tab==='finitura'){
        h += '<div class="wr-chips">'+FINISH.map(([k,n])=>'<button type="button" data-f="'+k+'" aria-pressed="'+(z.fin===k)+'">'+esc(n)+'</button>').join('')+'</div><p class="wr-n">Lucido imita la vernice, opaco e satinato danno un tono moderno, metallizzato ha riflessi di particelle.</p>';
      } else if(tab==='strisce'){
        h += '<div class="wr-chips">'+STRIPES.map(([k,n])=>'<button type="button" data-s="'+k+'" aria-pressed="'+(d.stripe.style===k)+'">'+esc(n)+'</button>').join('')+'</div>';
        if(d.stripe.style) h += '<p class="wr-h">Colore delle strisce</p>'+swatches(d.stripe.color,'sc')+'<p class="wr-h">Larghezza</p><input type="range" class="wr-range" min="6" max="24" value="'+Math.round(d.stripe.width*100)+'">';
      } else {
        h += '<div class="wr-chips"><button type="button" data-tr="originale" aria-pressed="'+(d.trim==='originale')+'">Cromature originali</button><button type="button" data-tr="nero" aria-pressed="'+(d.trim==='nero')+'">Cromature nere (chrome delete)</button></div>'+
          '<p class="wr-n">Zone diverse possono avere pellicole diverse: scegli prima la zona, poi colore, effetto e finitura. Con due toni, per esempio, tetto nero e corpo rosso.</p>';
      }
      h += '</div><div class="wr-foot"><input class="wr-name" maxlength="28" placeholder="Nome della tua auto" value="'+esc(d.name)+'"><button class="gm-go wr-go" type="button">▶ APPLICA (PROVA PRATICA)</button></div>';
      side.innerHTML = h;
      side.querySelector('.gm-back').onclick = ()=>{ car.wrap(null); try{ car.decals([]); }catch(_){} menu(); };
      side.querySelectorAll('[data-z]').forEach(b=>b.onclick = ()=>pickZone(+b.dataset.z));
      if(window.__wrPick) window.removeEventListener('lab:pick', window.__wrPick);
      window.__wrPick = ev=>{ if(!studioOpen || !side.isConnected || !side.querySelector('.wr-zones')) return; const i = zoneOfPick(ev.detail); if(i<0) return; pickZone(i); };
      window.addEventListener('lab:pick', window.__wrPick);
      side.querySelectorAll('[data-t]').forEach(b=>b.onclick = ()=>{ tab = b.dataset.t; studio(); });
      side.querySelectorAll('.wr-c').forEach(b=>b.onclick = ()=>{ const k = b.dataset.k, c = b.dataset.c; if(k==='sc'){ d.stripe.color = c; apply(); studio(); } else set(k, c); });
      side.querySelectorAll('[data-on]').forEach(b=>b.onclick = ()=>{ targets().forEach(i=>{ d.zones[i].on = +b.dataset.on; }); apply(); studio(); });
      side.querySelectorAll('[data-e]').forEach(b=>b.onclick = ()=>set('pat', +b.dataset.e));
      side.querySelectorAll('[data-f]').forEach(b=>b.onclick = ()=>set('fin', +b.dataset.f));
      side.querySelectorAll('[data-s]').forEach(b=>b.onclick = ()=>{ d.stripe.style = +b.dataset.s; apply(); studio(); });
      side.querySelectorAll('[data-tr]').forEach(b=>b.onclick = ()=>{ d.trim = b.dataset.tr; apply(); studio(); });
      const rg = side.querySelector('.wr-range'); if(rg) rg.oninput = ()=>{ d.stripe.width = rg.value/100; apply(); };
      const nm = side.querySelector('.wr-name'); nm.oninput = ()=>{ d.name = nm.value; };
      side.querySelector('.wr-go').onclick = ()=>{ ZN.forEach((_,i)=>{ if(!zAvail(car,i)) d.zones[i].on = 0; });   // niente pellicola su pezzi che questa auto non ha
      if(!ZN.some((_,i)=>d.zones[i].on)){ if(zi>=0 && zAvail(car,zi)) d.zones[zi].on = 1; else if(zi<0) ZN.forEach((_,i)=>{ if(zAvail(car,i)) d.zones[i].on = 1; }); }
      if(!ZN.some((_,i)=>d.zones[i].on)){ LAB.errFlash('Applica la pellicola ad almeno una zona.'); return; } d.name = (nm.value||'').trim() || 'La mia auto'; start(); };
    }
    const draw = ()=>{ try{ studio(); }catch(e){ console.warn(e); } };

    function start(){
      studioOpen = false; if(window.__wrPick){ window.removeEventListener('lab:pick', window.__wrPick); window.__wrPick = null; }
      const design = clone(d);
      G2.dpiGate(root, 'wrapping', ()=>G2.playWrap(cx, design, {again:()=>{ car.wrap(null); try{ car.decals([]); }catch(_){} menu(); }, saved:()=>{} }));
    }

    /* ---------- le mie auto ---------- */
    async function gallery(){
      try{ sessionStorage.setItem('lab.wrapview','garage'); }catch(_){}
      side.className = 'gm-side wr-studio';
      side.innerHTML = '<header class="gs-head"><button class="gm-back" type="button">← wrapping</button><h2><i>'+LAB.icon('wrapping')+'</i>Le mie auto</h2></header><div class="wr-body"><p class="wr-n">Carico…</p></div>';
      side.querySelector('.gm-back').onclick = menu;
      const list = await garage.list(); const body = side.querySelector('.wr-body'); if(!body) return;
      if(!list.length){ body.innerHTML = '<p class="wr-n">Non hai ancora creato nessuna auto. Completa la prova pratica del Wrapping e la tua auto comparirà qui. Vedi solo le auto create da te.</p>'; return; }
      body.innerHTML = '<div class="wr-cars">'+list.map(c=>'<div class="wr-card" data-id="'+esc(c.id)+'">'+(c.thumb?'<img alt="" src="'+esc(c.thumb)+'">':'<div class="wr-nothumb">🚘</div>')+'<b>'+esc(c.name||'Auto')+'</b><small>'+esc((LAB.vehicles.get(c.vehicle)||{name:c.vehicle}).name)+' · '+new Date(c.at||Date.now()).toLocaleDateString('it-IT')+'</small><span><button type="button" data-o="1">Apri</button><button type="button" data-x="1">Elimina</button></span></div>').join('')+'</div>';
      body.querySelectorAll('.wr-card').forEach(el=>{ const c = list.find(x=>x.id===el.dataset.id);
        el.querySelector('[data-o]').onclick = ()=>{ if(c.vehicle && LAB.vehicles.get(c.vehicle)){ LAB.vehicles.select(c.vehicle); car.setVehicle(c.vehicle); } if(c.paint){ try{ cx.paint.color = c.paint; car.paint({...cx.paint}); }catch(_){} } d = norm(c.design); d.name = c.name; zi = -1; tab = 'colore'; setTimeout(()=>{ apply(); studio(); }, 900); };
        el.querySelector('[data-x]').onclick = async ()=>{ await garage.remove(c.id); gallery(); }; });
    }
    G2.wrapMenu = menu;
    menu();
  };

  /* ---------- PROVA PRATICA ---------- */
  G2.playWrap = function(cx, design, hooks){
    const car = cx.car, steps = [], live = clone(design);
    Object.keys(live.zones).forEach(i=>{ live.zones[i].on = 0; }); live.stripe = {style:0, color:design.stripe.color, width:design.stripe.width}; live.trim = 'originale';
    const wanted = ZN.map((_,i)=>i).filter(i=>design.zones[i].on && zAvail(car,i));
    if(!wanted.length) wanted.push(0);
    const recap = [], viewed = [];   // riepilogo finale: un elemento per ogni pezzo fatto
    const refresh = ()=>{ try{ car.wrap(clone(live)); car.decals(live.decals||[]); }catch(_){} };
    refresh();
    let cache = null;
    const scat = (S, ids, n)=>S.w.scatter(n, ids);
    function dotTask(S, o, then){
      const layer = S.w.dots(4200, o.color, o.size||.09), items = [];
      (o.zones||[]).forEach(zn=>{ scat(S, zn, o.n||400).forEach(q=>{ const i = layer.add(q.point, q.normal, o.op==='sub' ? (.5+Math.random()*.3) : 0, o.color); if(i>=0) items.push({i, p:q.point, v:o.op==='sub'?1:0}); }); });
      if(!items.length){ try{ layer.remove(); }catch(_){} S.progress(1); if(o.after) o.after(); setTimeout(then, 150); return; }   // zona senza superficie su questa auto
      if(/[?&](facile|wtest)\b/.test(location.search)) window.__dotS = S;
      const total = items.length||1; let done = 0, fin = false, lastCh = Date.now(), hinted = 0; const R = o.radius||.18; S.progress(0);
      S.setMove(h=>{
        if(fin) return; const pt = h.point; let ch = false;
        for(const g of items){ if(g.p.distanceTo(pt)<R){
          if(o.op==='sub' && g.v>0){ g.v -= .5; if(g.v<=0){ g.v = 0; layer.setAlpha(g.i, 0); done++; } else layer.setAlpha(g.i, .7*g.v); ch = true; }
          else if(o.op==='add' && g.v<1){ g.v = 1; layer.setAlpha(g.i, o.alpha||.9); done++; ch = true; } } }
        if(!ch){ if(o.op==='add' && Date.now()-lastCh>2200 && Date.now()-hinted>7000){ hinted = Date.now(); LAB.errFlash('Mancano ancora punti: ruota l\'auto (striscia a sinistra) e scalda anche gli altri lati.'); } return; }
        lastCh = Date.now(); const p = done/total; S.progress(p);
        if(p>=(EASY?.12:(o.goal||.92))){ fin = true; S.setMove(null); S.progress(1); if(o.op==='sub') items.forEach(g=>layer.setAlpha(g.i,0)); setTimeout(()=>{ try{ layer.remove(); }catch(_){} if(o.after) o.after(); then(); }, 220); }
      });
    }
    const Q = (q, ok, wrongs, fbOk)=>({q, o:[[ok,1,fbOk]].concat(wrongs.map(w=>[w[0],0,w[1]]))});
    const choice = ()=>{};   // le domande ora sono tutte prima del lavoro (bacino LAB.pool.wrapping)

    choice('Prepara', 'Prima di toccare la pellicola si prepara tutto: <b>DPI</b>, attrezzi e prodotti.', Q('Che cosa prepari per applicare la pellicola?',
      'Spatola con feltro, pistola termica, knifeless, cutter e alcol isopropilico',
      [['Martello, trapano, carta vetro grossa, solvente per vernici e una spazzola metallica','No: sono attrezzi che rovinano vernice e pellicola.'],['Pennello, cera lucida, spugna da cucina, detersivo per piatti e un secchio d\'acqua calda','No: la cera impedisce l\'adesione e la spugna lascia segni.'],['Solo forbici da sarto, nastro adesivo da imballaggio e un panno di cotone ruvido','No: servono attrezzi fatti per le pellicole.']],
      'Giusto: sono gli attrezzi tipici del wrapping.'));
    choice('Ambiente', 'Temperatura e pulizia dell\'ambiente cambiano il risultato.', Q('In che condizioni si applica la pellicola?',
      'In un box asciutto, pulito, senza correnti, con circa 18-23 gradi',
      [['All\'aperto, sotto il sole e con vento forte, che asciuga prima l\'adesivo','No: polvere, vento e calore rovinano la posa.'],['In un garage freddo sui 5 gradi, perché la pellicola resta più morbida','No: con il freddo l\'adesivo non fa presa.'],['In un locale caldissimo sopra i 35 gradi, per far attaccare subito','No: l\'adesivo si attiva troppo presto e non si posiziona.']],
      'Giusto: ambiente controllato, circa 18-23 gradi.'));
    steps.push({name:'Lavaggio e sgrassatura', tip:'Passa il panno su tutta la carrozzeria: via polvere, silicone e residui di cera. Poi <b>alcol isopropilico e acqua</b>.', layout:'full', enter(S){
      S.choice(Q('Con che cosa sgrassi prima di applicare?','Con alcol isopropilico diluito e un panno in microfibra pulito',
        [['Con cera spray liquida, per proteggere la vernice sotto la pellicola','No: la cera impedisce l\'adesione della pellicola.'],['Con detersivo per piatti puro e una spugna ruvida da cucina','No: lascia residui e può graffiare la vernice.'],['Con olio lucidante, per far scivolare meglio la pellicola sul pannello','No: l\'olio è un residuo che fa staccare il film.']],'Giusto: sgrassa senza lasciare residui.'), ()=>{
        S.layout('full'); S.html('<h3>Passa il panno</h3><p class="gm-note">Tieni premuto e passa il panno su tutta l\'auto.</p>');
        dotTask(S, {zones:[ZID[0].concat(ZID[7],ZID[8],ZID[9],ZID[5]), ZID[1], ZID[2], ZID[3].concat(ZID[4]), ZID[6]], op:'sub', color:'#9db3c9', size:.1, n:350, radius:.2}, ()=>S.next()); }); }});
    choice('Ispezione', 'Controlla la vernice con una luce forte.', Q('Trovi una piccola scrostatura con la ruggine in un angolo. Che cosa fai?',
      'Ripari e ritocchi la zona e applichi la pellicola solo a vernice asciutta',
      [['La copri con la pellicola, che la nasconde e la protegge dall\'umidità','No: la pellicola non ferma la ruggine e potrebbe portare via vernice.'],['La riempi con cera lucida e poi applichi la pellicola lo stesso giorno','No: la cera non fa aderire la pellicola.'],['Ignori il difetto, perché sotto il colore della pellicola si vedrà molto poco','No: i difetti si vedono e il rischio è che la pellicola si stacchi.']],
      'Giusto: i difetti si riparano prima della posa.'));
    choice('Misura e taglio', 'Si misura ogni pannello e si lascia un margine.', Q('Quanta pellicola tagli per ogni pannello?',
      'La misura del pannello più alcuni centimetri di margine su ogni lato',
      [['Esattamente la misura del pannello, per non sprecare nemmeno un centimetro','No: senza margine non si riesce a tendere né a rimboccare.'],['Il doppio del pannello, così c\'è sempre pellicola in più da tagliare','No: spreco di materiale e il pezzo troppo grande si piega.'],['Tanti quadrati piccoli, da unire tra loro con molte giunzioni','No: più giunzioni significa più difetti visibili.']],
      'Giusto: il margine serve per tendere e rimboccare.'));

    const TECH = {
      0:['Portiere','Come tratti le maniglie e le guarnizioni delle portiere?','Le smonti, se puoi, e infili il bordo sotto la guarnizione','Le copri con la pellicola e poi le liberi con la lama a mano libera','Le lasci montate e tiri forte la pellicola finché non le ricopre tutte','Le lasci scoperte e tagli la pellicola attorno con le forbici da sarto'],
      1:['Cofano','Come stendi la pellicola su un pannello grande e piano come il cofano?','Fissi con ancoraggi e stendi dal centro verso i bordi a passate sovrapposte','Parti da un angolo e stendi tutto con un solo gesto lungo e veloce','Premi forte dal bordo verso il centro per far uscire l\'aria in avanti','Bagni la pellicola con acqua calda e stendi con la sola mano, senza spatola'],
      2:['Tetto','Il tetto è grande e liscio: come lavori?','In due, con il pezzo teso: fissi al centro e stendi verso i bordi','Da solo, lasciando la pellicola cadere sul tetto e appiattendola a mano','In due, ma appoggiando subito tutta la pellicola sul pannello, senza tenderla','Scaldando e stirando al massimo la pellicola con la pistola termica prima di posarla'],
      3:['Paraurti anteriore','Il paraurti ha prese d\'aria e curve profonde: qual è la tecnica giusta?','Si usano calore, tagli di rilievo e, se serve, due pezzi','Si tira un unico pezzo con la massima forza possibile, senza scaldarlo mai','Si riempiono le curve con stucco e carta vetro, per renderle quasi piatte','Si evita di scaldare e si preme sempre con una spatola dura sulle curve'],
      4:['Paraurti posteriore','Sul paraurti posteriore ci sono angoli e sensori: che cosa fai?','Lasci liberi i sensori e accompagni gli angoli scaldando a tratti','Copri tutto, sensori compresi, così il colore resta uguale su tutta la superficie','Tagli la pellicola con il cutter, premendo a fondo sul paraurti per un taglio netto','Stiri molto la pellicola per farla aderire agli angoli in un solo passaggio'],
      5:['Specchietti','Come rivesti uno specchietto con curve in ogni direzione?','Un pezzo solo, scaldato e rilassato, con tagli di rilievo','Tanti piccoli ritagli, uno per ogni curva, uniti con giunzioni ben visibili','Spruzzi molto liquido e premi forte con un panno di cotone sul pezzo','Lo lasci freddo e tiri la pellicola con molta forza finché non lo copre'],
      7:['Parafanghi','I parafanghi hanno il passaruota: come ti comporti sul bordo dell\'arco?','Scaldi, tiri la pellicola e la rimbocchi all\'interno dell\'arco, senza tagliare sul bordo','Tagli la pellicola sul bordo esterno del parafango e lasci scoperto l\'arco','Stiri la pellicola al massimo, senza scaldarla, finché non copre anche l\'arco','Copri l\'arco con un pezzo separato incollato con colla universale','No'],
      8:['Fiancate posteriori','La fiancata posteriore è ampia e ha una linea di carattere: come lavori?','Stendi seguendo la linea, con calore leggero sugli incavi e bordi rimboccati','Stendi in un solo gesto veloce, ignorando la linea di carattere','Scaldi molto e tiri forte, per cancellare la linea di carattere','Tagli la pellicola lungo la linea e lasci una giunzione bene in vista','No'],
      9:['Minigonne','Le minigonne sono basse e prendono sassi e acqua: che cosa ti serve?','Bordi ben sigillati e, se serve, una pellicola protettiva più resistente','Pellicola molto sottile e bordi appena appoggiati, senza fissarli','Un pezzo con margini lasciati liberi, così non si vedono i tagli','Nessuna cura particolare: sono parti in plastica e non si rovinano','No'],
      6:['Baule','Il baule ha il bordo con la guarnizione e il logo: come procedi?','Smonti logo e maniglia, applichi dal centro e rimonti','Ti limiti a tagliare attorno al logo e alla maniglia senza smontarli','Tiri la pellicola sopra il logo e la stiri fino a coprirlo del tutto','Applichi la pellicola prima di lavare il pannello, per risparmiare un po\' di tempo']
    };
    const TECH_NAME = ['Inlay e rimboccatura','Applicazione a secco','Applicazione in due','Relief cut e calore','Sensori liberi','Pezzo unico','Smontaggio','Rimboccatura nell\'arco','Seguire la linea','Bordi sigillati'];
    /* pellicola sul pezzo isolato, in due tempi: 1) la si stende su tutto il pezzo, 2) la si appiattisce col dito (se vai veloce si formano le bolle) */
    function filmTask(S, zi, z, ids, then){
      const W = S.w, F = W.film(zi, ids);
      live.zones[zi].on = 1; refresh();                      // la pellicola compare solo dove l'hai stesa
      const fr = W.frame, rW = Math.max(.035, Math.min(.085, Math.max(fr.ext.u, fr.ext.v)*.11));
      S.layout('full'); S.closePanel(); S.spin(true);
      const stageEl = document.querySelector('.gm-stage'), ov = LAB.el('div','wr-spin wr-hud');
      ov.innerHTML = '<div class="wr-fl"><span data-k="ph">1 · Stendi</span><b data-k="laid">0%</b></div><div class="wr-fl"><span>Bolle</span><b data-k="bub">0</b></div><p class="wr-spd" data-k="spd"></p>';
      stageEl.appendChild(ov);
      const el = k=>ov.querySelector('[data-k='+k+']');
      const say = (t, c)=>{ const m = el('spd'); if(m){ m.textContent = t; m.className = 'wr-spd '+(c||''); } };
      const t00 = Date.now(); let prev = null, stroke = 0, fin = false, lastMsg = 0, phase = 1, cov = 0, flip = false, started = false;
      const cw = W.canvas.clientWidth || 600, FAST = cw*.0004;   // pixel al millisecondo: oltre questa velocità si formano bolle
      /* verso di posa: pezzi verticali dal basso verso l'alto; pezzi orizzontali dal bordo verso l'abitacolo verso l'esterno */
      const en = F.ends(), dy = Math.abs(en[1].y-en[0].y), dl = en[0].distanceTo(en[1]);
      let reqFlip, dirTxt;
      if(dy>dl*.5){ reqFlip = en[1].y<en[0].y; dirTxt = 'dal <b>basso</b> verso l\'<b>alto</b>'; }
      else { reqFlip = Math.hypot(en[1].x,en[1].z)<Math.hypot(en[0].x,en[0].z); dirTxt = 'dal bordo <b>verso l\'abitacolo</b> al bordo <b>esterno</b> (opposto)'; }
      const dirPlain = dirTxt.replace(/<[^>]+>/g,'');
      F.hint(reqFlip ? 2 : 1);
      S.tip('1 · Stendi la pellicola', 'Parti dal bordo <b>arancione</b> e trascina il dito fino al lato opposto, '+dirTxt+'. Una linea arancione segue la pellicola mentre si stende.');
      say('Parti dal bordo arancione: '+dirPlain);
      const upd = ()=>{ const st = F.stats(), goal = EASY?.12:.78, p = Math.min(1, st.laid/goal)*.85 + (st.laid>=goal ? .15*(st.made? 1-st.bubbles/st.made : 1) : 0);
        el('laid').textContent = phase===1 ? Math.min(100, Math.round(cov*100))+'%' : Math.min(100, Math.round(st.laid*100))+'%'; el('bub').textContent = st.bubbles;
        S.progress(phase===1 ? Math.min(.3, cov*.3) : Math.min(.99, .3+p*.7));
        if(phase===2 && !fin && st.laid>=goal && st.bubbles===0){ fin = true; recap.push({zi, bub:st.made, secs:Math.round((Date.now()-t00)/1000)}); S.setMove(null); S.progress(1); F.fill(); F.done(); live.zones[zi].on = 1; refresh();
          say('Pellicola stesa bene, senza bolle!', 'ok'); setTimeout(then, 900); }
        else if(phase===2 && !fin && st.laid>=goal && st.bubbles>0 && Date.now()-lastMsg>700) say('Ripassa piano sulle bolle rimaste'); };
      S.setMove((h, e)=>{
        if(fin) return; const down = !e || e.type==='pointerdown';
        if(phase===1){
          const u = F.u(h.point);
          if(down && !started){ const lo = u, hi = 1-u; if(Math.min(lo,hi)>.3){ say('Parti dal bordo arancione', 'bad'); return; } const fl = hi<lo; if(fl!==reqFlip){ say('Verso sbagliato: parti dal bordo arancione ('+dirPlain+')', 'bad'); LAB.errFlash && LAB.errFlash('Verso di posa sbagliato: parti dal bordo arancione, '+dirPlain+'.'); return; } flip = fl; started = true; }
          if(!started) return; const uu = flip ? 1-u : u;
          if(uu<=cov+.28 && uu+.04>cov){ cov = Math.max(cov, Math.min(1.15, uu+.04)); F.cover(cov, flip); }
          if(cov>=Math.min(.75, F.reach(flip)*.9)){ cov = 1.2; F.cover(1.2, flip); phase = 2; started = false; F.hint(0);
            ov.querySelector('[data-k=ph]').textContent = '2 · Appiattisci'; S.tip('2 · Appiattisci la pellicola', 'La pellicola è stesa ma è ancora <b>morbida e grinzosa</b>: passa il dito <b>piano</b> per farla aderire. Se vai troppo veloce si formano le <b>bolle</b>: ripassa più volte lentamente.');
            say('Ora passa il dito piano per farla aderire'); S.setMove(flatten); }
          upd(); return; }
        flatten(h, e); });
      function flatten(h, e){
        if(fin || !h) return; if(e && e.type==='pointerdown'){ prev = null; stroke++; }
        const t = e ? e.timeStamp : performance.now(), px = e ? [e.clientX, e.clientY] : [0,0];
        let fast = false, ratio = 1;
        if(!prev || t-prev.t>=10){ if(prev){ const sp = Math.hypot(px[0]-prev.x, px[1]-prev.y)/(t-prev.t); fast = sp>FAST; ratio = sp/FAST; } prev = {t, x:px[0], y:px[1]}; }   // eventi ravvicinati: si misura sul successivo
        F.lay(h.point, rW);
        if(fast){ if(Math.random()<Math.min(.85, .35+(ratio-1)*.25)){ const o = new h.point.constructor(h.point.x+(Math.random()-.5)*rW*1.8, h.point.y+(Math.random()-.5)*rW*1.8, h.point.z+(Math.random()-.5)*rW*1.8); F.bubble(o, rW*(.6+Math.random()*.5)); }
          say('Troppo veloce: si formano le bolle!', 'bad'); lastMsg = Date.now(); }
        else { F.clean(h.point, rW*.9, stroke); if(Date.now()-lastMsg>500) say('Vai piano e con pressione costante'); }
        upd(); }
      if(/[?&](facile|wtest)\b/.test(location.search)) window.__finishFilm = ()=>{ if(fin) return; fin = true; S.setMove(null); F.fill(); F.done(); live.zones[zi].on = 1; refresh(); setTimeout(then, 100); };
      if(/[?&](facile|wtest)\b/.test(location.search)) window.__wr = {W, S, F, rW, zi, st:()=>({phase, cov, started, flip, fin, reqFlip, laid:F.stats()})};
      upd();
    }
    /* adesivi: scegli un elemento, toccalo sul pezzo (trascina per spostarlo), regola misura e rotazione */
    const DEC_KINDS = [['star','★ Stella'],['bolt','⚡ Fulmine'],['flame','🔥 Fiamma'],['heart','❤ Cuore'],['ring','◯ Cerchio'],['arrow','➤ Freccia'],['stripe','▬ Strisce'],['check','🏁 Scacchi'],['number','7 Numero'],['text','Abc Scritta']];
    const DEC_COL = ['#ffffff','#0b0b0d','#c0121a','#ff6a00','#ffcc00','#1f8a4c','#2ea3e6','#6a2bd0','#ff3d8b','#c9a227'];
    function decalTask(S, zi, partId, then){
      if(/[?&](facile|wtest)\b/.test(location.search)) window.__dec = ()=>design.decals.filter(d=>d.zi===zi).map(d=>({...d}));
      const W = S.w, fr = W.frame, base = Math.max(fr.ext.u, fr.ext.v)*2, mine = ()=>design.decals.filter(d=>d.zi===zi);
      let kind = 'star', col = '#ffffff', scale = .5, rot = 0, text = 'LAB', num = '7', cur = null, mode = 'add';
      S.layout('full'); S.panelOpen(); S.keep(true); S.tip('Personalizza: adesivi', 'Scegli un elemento, poi <b>tocca il punto del pezzo</b> dove metterlo: ogni tocco ne aggiunge uno (trascina per aggiustarlo subito). Per spostare o girare uno già messo, passa a <b>Sposta e ruota</b>, toccalo e usa <b>Rotazione</b>. Il pezzo è già avvolto: gli adesivi vanno sopra.');
      const sync = ()=>{ live.decals = clone(design.decals); try{ car.decals(live.decals); }catch(_){} };
      const draw = ()=>{
        const html = '<h3>Adesivi sul pezzo</h3><div class="wr-dm"><button type="button" data-m="add" aria-pressed="'+(mode==='add')+'">➕ Aggiungi</button><button type="button" data-m="move" aria-pressed="'+(mode==='move')+'">✋ Sposta e ruota</button></div><div class="wr-dk">'+DEC_KINDS.map(k=>'<button type="button" data-k="'+k[0]+'" aria-pressed="'+(k[0]===kind)+'">'+esc(k[1])+'</button>').join('')+'</div>'+
          (kind==='text' ? '<label class="wr-dl">Scritta <input type="text" maxlength="12" value="'+esc(text)+'" data-t="text"></label>' : '')+(kind==='number' ? '<label class="wr-dl">Numero <input type="text" maxlength="3" value="'+esc(num)+'" data-t="num"></label>' : '')+
          '<div class="wr-dc">'+DEC_COL.map(c=>'<button type="button" data-c="'+c+'" style="background:'+c+'" aria-pressed="'+(c===col)+'" aria-label="colore"></button>').join('')+'</div>'+
          '<label class="wr-dl">Misura <input type="range" min="12" max="100" value="'+Math.round(scale*100)+'" data-r="s"></label><label class="wr-dl">Rotazione <input type="range" min="-180" max="180" value="'+rot+'" data-r="r"></label>'+
          '<p class="gm-note">Adesivi su questo pezzo: <b>'+mine().length+'</b></p><div class="wr-da"><button type="button" data-a="undo">↩ Annulla ultimo</button><button type="button" data-a="clear">🗑 Togli tutti</button></div><button class="gm-go" type="button" data-a="ok">AVANTI ▶</button>';
        S.html(html); const b = S.panel;
        b.querySelectorAll('[data-m]').forEach(x=>x.onclick = ()=>{ mode = x.dataset.m; draw(); });
        b.querySelectorAll('[data-k]').forEach(x=>x.onclick = ()=>{ kind = x.dataset.k; cur = null; mode = 'add'; draw(); });
        b.querySelectorAll('[data-c]').forEach(x=>x.onclick = ()=>{ col = x.dataset.c; if(cur){ cur.color = col; sync(); } draw(); });
        b.querySelectorAll('[data-t]').forEach(x=>x.oninput = ()=>{ if(x.dataset.t==='text') text = x.value || ' '; else num = x.value || '0'; if(cur){ cur.text = kind==='text' ? text : num; sync(); } });
        b.querySelector('[data-r=s]').oninput = e=>{ scale = e.target.value/100; if(cur){ cur.size = base*scale*.5; sync(); } };
        b.querySelector('[data-r=r]').oninput = e=>{ rot = +e.target.value; if(cur){ cur.rot = rot; sync(); } };
        b.querySelector('[data-a=undo]').onclick = ()=>{ const l = mine().pop(); if(l){ design.decals.splice(design.decals.indexOf(l),1); cur = null; sync(); draw(); } };
        b.querySelector('[data-a=clear]').onclick = ()=>{ design.decals = design.decals.filter(d=>d.zi!==zi); cur = null; sync(); draw(); };
        let armT = 0; const okb = b.querySelector('[data-a=ok]');
        okb.onclick = ()=>{ if(!armT){ okb.textContent = mine().length ? 'Confermi? Tocca ancora per proseguire' : 'Nessun adesivo: tocca ancora per proseguire'; okb.classList.add('arm'); armT = setTimeout(()=>{ armT = 0; okb.textContent = 'AVANTI ▶'; okb.classList.remove('arm'); }, 3500); return; } clearTimeout(armT); S.setMove(null); S.keep(false); then(); }; };
      let last = 0, drag = false;
      const put = (d, h)=>{ d.part = h.part || partId; d.p = [h.point.x,h.point.y,h.point.z]; d.n = [h.normal.x,h.normal.y,h.normal.z]; };
      S.setMove((h, e)=>{
        const dn = !e || e.type==='pointerdown';
        if(dn){ drag = false;
          if(mode==='move'){
            let hit = null, bd = 1e9; mine().forEach(d=>{ const dd = Math.hypot(d.p[0]-h.point.x, d.p[1]-h.point.y, d.p[2]-h.point.z); if(dd < Math.max(.06, (d.size||.1)*1.1) && dd<=bd){ bd = dd; hit = d; } });   // si prende l'adesivo più vicino al tocco
            if(hit){ cur = hit; drag = true; rot = cur.rot||0; const rr = S.panel.querySelector('[data-r=r]'); if(rr) rr.value = rot; }
            return; }
          cur = {zi, part:h.part || partId, kind, color:col, text:kind==='text' ? text : (kind==='number' ? num : ''), size:base*scale*.5, rot, p:[h.point.x,h.point.y,h.point.z], n:[h.normal.x,h.normal.y,h.normal.z]};   // ogni tocco ne aggiunge uno
          design.decals.push(cur); drag = true; sync(); const c = S.panel.querySelector('.gm-note b'); if(c) c.textContent = mine().length; return; }
        if(drag && cur && Date.now()-last>50){ put(cur, h); last = Date.now(); sync(); } });
      draw();
    }
    wanted.forEach(zi=>{
      const T = TECH[zi], z = design.zones[zi];
      steps.push({name:'Posa: '+T[0], tip:'Zona <b>'+esc(T[0].toLowerCase())+'</b>: '+esc(EFF_NAME(z.pat))+', '+esc(FIN_NAME(z.fin))+'.', layout:'wide',
        enter(S){
        const eff = z.pat===6 ? 'Cromato: la pellicola è molto delicata, si stira poco e si usa poco calore.' : z.pat===1 ? 'Carbonio: tieni la stessa direzione della trama su tutti i pannelli.' : z.pat===3 || z.pat===8 ? 'Disegni: allinea il motivo con i pannelli vicini.' : z.pat===9 ? 'PPF: pellicola a posa a secco, con calore moderato.' : 'Stendi sempre dal centro verso i bordi.';
        S.tip(T[0], eff);
        S.choice(Q(T[1], T[2], [[T[3],'No: così si rovinano la pellicola o la vernice.'],[T[4],'No: la tecnica corretta è un\'altra.'],[T[5],'No: non è il metodo da usare.']], 'Giusto: '+TECH_NAME[zi].toLowerCase()+'.'), async ()=>{
          S.html('<h3>Preparo il pezzo…</h3>'); S.layout('wide');
          let w = null, partIds = [];
          for(const id of [ZWORK[zi][0]].concat(ZID[zi].filter(x=>!/_l$/.test(x) && x!==ZWORK[zi][0]))){
            const also = (zi===0 || zi===7 || zi===8 || zi===9) && !CLIP[id] ? ZID[zi].filter(x=>!/_l$/.test(x) && x!==id) : [];   // con il taglio netto si lavora un pezzo solo
            w = await S.rework({part:id, also, clip:CLIP[id]||null, outward:/^(fender|rear)$/.test(id), zoom:(zi===2 ? 1.6 : 1.05), whole:false}); if(w){ partIds = [id].concat(also); break; } }
          if(!w){ recap.push({zi, skip:1}); live.zones[zi].on = 1; refresh(); S.progress(1); await S.rework({part:'door', zoom:1.15, whole:true}); setTimeout(()=>S.next(), 200); return; }   // questa auto non ha il pezzo
          S.tip(T[0]+' (solo il pezzo)', 'Il pezzo è isolato: stendi la pellicola e poi appiattiscila.');
          const pid = partIds[0], optsK = {part:pid, also:partIds.slice(1), clip:CLIP[pid]||null, outward:/^(fender|rear)$/.test(pid), zoom:(zi===2 ? 1.6 : 1.05), whole:false};
          filmTask(S, zi, z, partIds, ()=>{
            S.spin(false);
            decalTask(S, zi, pid, ()=>{
              viewed.push({zi, opts:optsK}); S.next(); }); }); }); } });
    });

    choice('Curve e calore', 'Le curve si seguono con il calore, senza stirare troppo.', Q('Come usi la pistola termica sulle curve?',
      'Scaldo poco e spesso, in movimento, e accompagno il film',
      [['La tengo ferma vicino alla pellicola finché non diventa molle e lucida','No: troppo calore brucia e deforma il film.'],['Scaldo al massimo e tiro forte per stirare il film il più possibile','No: stirare troppo lo assottiglia e ne cambia il colore.'],['Non scaldo mai, perché il calore rovina l\'adesivo e deforma il colore','No: il calore serve per seguire le curve.']],
      'Giusto: calore moderato e movimenti continui.'));
    choice('Tagli', 'Il taglio non deve toccare la vernice.', Q('Con quale metodo tagli la pellicola senza rischiare la vernice?',
      'Il nastro knifeless, con il filo posato sotto la pellicola',
      [['Il cutter premuto con forza sul bordo, per tagliare in un solo passaggio','No: la lama incide la vernice sotto la pellicola.'],['Le forbici da sarto passate rasenti al pannello lungo tutto il bordo','No: non tagliano in modo netto e possono graffiare.'],['La fiamma di un accendino passata sul bordo per bruciare il margine','No: brucia il film e la vernice.']],
      'Giusto: il filo taglia dal basso verso l\'alto.'));
    choice('Bordi', 'I bordi si rimboccano e si fissano.', Q('Che cosa fai con i bordi dei pannelli?',
      'Li piego attorno al bordo e li fisso con una pressione decisa',
      [['Li lascio sporgere dal pannello, tanto non si vedono dall\'esterno','No: i bordi sporgenti si sollevano e si sporcano.'],['Li taglio a filo del bordo, senza lasciare nessun margine di pellicola','No: il bordo si stacca per la tensione.'],['Li fisso con colla universale e un giro di nastro isolante nero','No: la colla universale rovina la pellicola.']],
      'Giusto: bordi rimboccati e premuti.'));
    steps.push({name:'Post-riscaldamento', tip:'Ultimo passaggio: scalda <b>bordi e incavi</b> a circa 90-100 gradi, per fissare l\'adesivo.', layout:'wide', enter(S){
      S.choice(Q('Perché si fa il post-riscaldamento?','Fissa l\'adesivo e toglie la tensione dalle zone stirate',
        [['Per far brillare di più il colore della pellicola appena applicata','No: non cambia la luce, ma fissa i bordi.'],['Per ammorbidire la vernice sotto la pellicola e farla aderire','No: scalda la pellicola, non la vernice.'],['Per accorciare la durata del lavoro e saltare il controllo finale','No: si fa sempre, prima del controllo finale.']],'Giusto: serve a fissare i bordi e le zone tese.'), async ()=>{
        S.layout('full'); S.html('<h3>Preparo l\'auto intera…</h3>'); await S.rework({part:'door', zoom:1.15, whole:true}); S.html('<h3>Scalda bordi e incavi</h3><p class="gm-note">Tieni premuto e passa sui punti evidenziati: scalda poco e spesso.</p>');
        dotTask(S, {zones:wanted.map(i=>ZID[i]), op:'add', color:'#ff8a3a', alpha:.5, size:.07, n:260, radius:.26, goal:.8, after:()=>{ live.stripe = {...design.stripe}; live.trim = design.trim; refresh(); }}, ()=>S.next()); }); }});
    choice('Controllo finale', 'Controlla tutto con la luce prima di consegnare.', Q('Che cosa controlli prima di consegnare?',
      'Con luce radente cerco bolle e grinze, poi spiego come lavare l\'auto',
      [['Niente: se il colore è uniforme e senza buchi il lavoro è finito','No: bolle e bordi si vedono solo controllando.'],['Faccio un lavaggio con gli spazzoloni rigidi per verificare che regga','No: gli spazzoloni sollevano i bordi.'],['Passo la cera comune su tutta l\'auto per farla brillare di più','No: la cera comune non va usata subito sulla pellicola.']],
      'Giusto: controllo, correzioni e istruzioni al cliente.'));

    return G2.shell(cx, {pool:'wrapping', nq:6, title:'Wrapping: '+(design.name||'La mia auto'), sub:'Wrapping', tag:'AUTO', workLabel:'🧽 Applica', part:'door', whole:true, zoom:1.15, steps, paint:{...cx.paint},
      review:async S=>{ const st = LAB.el('div','wr-rev'), seen = []; viewed.forEach(v=>{ if(!seen.find(x=>x.zi===v.zi)) seen.push(v); });
        const show = async v=>{ st.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.z===String(v?v.zi:'all'))));
          if(v) await S.rework(v.opts); else await S.rework({part:'door', zoom:1.15, whole:true}); S.mode('orbit'); };
        st.innerHTML = seen.map(v=>'<button type="button" data-z="'+v.zi+'">'+esc(ZN[v.zi])+'</button>').join('')+'<button type="button" data-z="all">Auto intera</button>';
        document.querySelector('.gm-stage').appendChild(st);
        st.querySelectorAll('button').forEach(b=>b.onclick = ()=>show(b.dataset.z==='all' ? null : seen.find(v=>String(v.zi)===b.dataset.z)));
        await show(seen[0] || null); },
      recap:()=>{ const done = recap.filter(r=>!r.skip), rest = ZN.map((_,i)=>i).filter(i=>zAvail(car,i) && !wanted.includes(i));
        return '<div class="wr-recap"><h4>Pezzi fatti</h4>'+(done.length ? '<ul>'+done.map(r=>{ const z = design.zones[r.zi]; return '<li><b>✔ '+esc(ZN[r.zi])+'</b><span>'+esc(EFF_NAME(z.pat))+', '+esc(FIN_NAME(z.fin))+' · '+(r.bub ? r.bub+' bolle tolte' : 'nessuna bolla')+' · '+r.secs+' s</span></li>'; }).join('')+'</ul>' : '<p class="gm-note">Nessun pezzo completato.</p>')+
          (recap.some(r=>r.skip) ? '<p class="gm-note">Non presente su questa auto: '+recap.filter(r=>r.skip).map(r=>esc(ZN[r.zi])).join(', ')+'.</p>' : '')+
          (rest.length ? '<p class="gm-note">Lasciati con la vernice originale: '+rest.map(i=>esc(ZN[i])).join(', ')+'.</p>' : '')+'</div>'; },
      onFinish:async (stars)=>{
        live.zones = clone(design.zones); live.stripe = {...design.stripe}; live.trim = design.trim; refresh();
        const id = 'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
        const th = await thumb(cx);
        const rec = {id, name:design.name||'La mia auto', vehicle:LAB.vehicles.current().id, paint:cx.paint.color, design:clone(design), at:Date.now(), owner:LAB.student||'', stars, thumb:th};
        const where = await garage.save(rec);
        const t = LAB.el('div','gm-errtoast gm-oktoast'); t.innerHTML = '<b>✔ SALVATA</b><span>La tua auto è in «Le mie auto»'+(where==='db'?' e nel database.':'.')+'</span>'; document.body.appendChild(t); setTimeout(()=>{ t.classList.add('out'); setTimeout(()=>t.remove(), 350); }, 3200);
        if(hooks.saved) hooks.saved(rec);
        if(G2.wrapProg && G2.wrapProg.set) G2.wrapProg.set('studio', stars);
      }, again:()=>hooks.again && hooks.again()});
  };
})();
