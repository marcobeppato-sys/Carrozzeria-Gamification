/* ===== GAME 9: LATTONERIA 3D (ammaccature e grandine: martello e controfazzoletto, leva, lima; sostituzione del pannello) ===== */
(function(){
  const LAB = window.LAB, G2 = LAB.g2, esc = s=>String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const rnd = (a,b)=>a+Math.random()*(b-a);
  const T_DENT = [['martello','🔨','Martello da lattoniere + controfazzoletto','Abbassa i rialzi (rosso)'],['leva','🪝','Leva / tira-bolli','Solleva gli avvallamenti (blu)'],['mazza','⚒️','Mazza da fabbro','Colpi pesanti'],['chiave','🔧','Chiave inglese','Non è per la lamiera']];
  const WHY_DENT = 'In lattoneria servono martello da lattoniere con controfazzoletto e leva: mazza e chiave stirano e rovinano la lamiera.';

  G2.playBodywork = function(cx, part, lvInfo, hooks){
    const {CLIP} = cx, lvl = (hooks && hooks.lvl) | 0, kind = (hooks && hooks.kind) || 'ammaccatura', part0 = part.replace(/_l$/,'');

    /* ---- generico: fascia o puntini da lavorare con uno strumento ---- */
    const zoneStep = o=>({name:o.name, tip:o.tip, layout:'full', enter(S){
      const w = S.w, ext = w.frame.ext; let cur = null;
      S.html('<h3>Cosa usi?</h3><div class="det-tools">'+o.tools.map(([id,em,nm,ds])=>'<button type="button" data-id="'+id+'" aria-pressed="false"><b>'+em+'</b><span>'+esc(nm)+'<small>'+esc(ds)+'</small></span></button>').join('')+'</div><p class="gm-note">'+esc(o.note)+'</p><p class="gm-fb"></p>');
      S.panel.querySelectorAll('.det-tools button').forEach(b=>b.onclick = ()=>{ cur = b.dataset.id; S.panel.querySelectorAll('.det-tools button').forEach(x=>x.setAttribute('aria-pressed', String(x===b)));
        const f = S.panel.querySelector('.gm-fb'); if(o.ok.includes(cur)){ f.className = 'gm-fb ok'; f.textContent = 'Strumento giusto.'; } else { S.mistake(o.why); f.className = 'gm-fb bad'; f.textContent = o.why; } });
      const guide = w.dots(900, '#ffd60a', LAB.state.mode==='verifica' ? .001 : .034), done = w.dots(900, o.color, .04);
      const st = .03, pts = [], zs = [];
      for(let a=-ext.u; a<=ext.u; a+=st) for(let b=-ext.v; b<=ext.v; b+=st){ const sp = w.surface(a, b); if(sp) pts.push({a, b, sp}); }
      let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; pts.forEach(q=>{ a0 = Math.min(a0,q.a); a1 = Math.max(a1,q.a); b0 = Math.min(b0,q.b); b1 = Math.max(b1,q.b); });
      pts.forEach(({a,b,sp},k)=>{ const t = (a-a0)/((a1-a0)||1), s = (b-b0)/((b1-b0)||1), ia = Math.round((a-a0)/st), ib = Math.round((b-b0)/st);
        if((t<.07||t>.93||s<.08||s>.92) && ia%3===0 && ib%3===0){ const g = guide.add(sp.point, sp.normal, .85), d = done.add(sp.point, sp.normal, 0); if(g>=0 && d>=0) zs.push({p:sp.point, g, d, done:false}); } });
      const total = zs.length || 1; let n = 0, fin = false, lastW = 0, last = null;
      S.workAt = pt=>zs.some(z=>z.p.distanceTo(pt)<.09);
      S.setMove(h=>{
        if(last && last.distanceTo(h.point) < .006) return; last = h.point;
        const now = performance.now();
        if(!cur){ if(now-lastW>1500){ lastW = now; LAB.errFlash('Scegli prima lo strumento nel pannello (🧰 Pannello).'); } return; }
        if(!o.ok.includes(cur)){ if(now-lastW>1800){ lastW = now; S.mistake(o.why); } return; }
        for(const z of zs){ if(z.done || z.p.distanceTo(h.point)>.05) continue; z.done = true; n++; guide.setAlpha(z.g, 0); done.setAlpha(z.d, .95); }
        const p = n/total; S.progress(p);
        if(p>=(G2.easy?.1:.92) && !fin){ fin = true; S.setMove(null); guide.remove(); const f = S.panel.querySelector('.gm-fb'); if(f){ f.className = 'gm-fb ok'; f.textContent = 'Fatto.'; } setTimeout(()=>S.next(), 700); }
      }); }});

    /* ---- ammaccature: rialzi (rosso) e avvallamenti (blu) da portare a livello; cerchi e linee; la forza del dito conta ---- */
    const dentStep = o=>({name:o.name, tip:o.tip, layout:'full', leave(){ try{ this._off && this._off(); }catch(_){} }, enter(S){
      const w = S.w, ext = w.frame.ext; let cur = null; const self = this;
      S.html('<h3>Cosa usi?</h3><div class="det-tools">'+o.tools.map(([id,em,nm,ds])=>'<button type="button" data-id="'+id+'" aria-pressed="false"><b>'+em+'</b><span>'+esc(nm)+'<small>'+esc(ds)+'</small></span></button>').join('')+'</div><p class="gm-note">'+esc(o.note)+' <b>Più premi, più lavori; se premi troppo crei un nuovo danno.</b></p><p class="gm-fb"></p>');
      S.panel.querySelectorAll('.det-tools button').forEach(b=>b.onclick = ()=>{ cur = b.dataset.id; S.panel.querySelectorAll('.det-tools button').forEach(x=>x.setAttribute('aria-pressed', String(x===b)));
        const f = S.panel.querySelector('.gm-fb'); if(o.ok.includes(cur)){ f.className = 'gm-fb ok'; f.textContent = 'Strumento giusto: '+o.say[cur]; } else { S.mistake(WHY_DENT); f.className = 'gm-fb bad'; f.textContent = WHY_DENT; } });
      const lowL = w.dots(3600, '#6fe0ff', .03), highL = w.dots(3600, '#ff453a', .03);
      const items = [];
      const st = .013, pts = [];
      for(let a=-ext.u; a<=ext.u; a+=st) for(let b=-ext.v; b<=ext.v; b+=st){ const sp = w.surface(a, b); if(sp) pts.push({a, b, sp, it:null}); }
      let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; pts.forEach(q=>{ a0 = Math.min(a0,q.a); a1 = Math.max(a1,q.a); b0 = Math.min(b0,q.b); b1 = Math.max(b1,q.b); });
      const cu = (a0+a1)/2, cv = (b0+b1)/2, wu = (a1-a0), wv = (b1-b0);
      /* tondi: {x,y,r}; linee: {x,y,x2,y2,r} (x,y = coordinate normalizzate sul pezzo) */
      const dents = o.dents.map(d=>({a:cu+d.x*wu, b:cv+d.y*wv, a2:d.x2!=null?cu+d.x2*wu:null, b2:d.y2!=null?cv+d.y2*wv:null, r:d.r, depth:d.depth, rim:d.rim, el:d.el||1}));
      const distTo = (d,a,b)=>{ if(d.a2==null) return Math.hypot(a-d.a, (b-d.b)*d.el);
        const vx = d.a2-d.a, vy = d.b2-d.b, L2 = vx*vx+vy*vy||1, t = Math.max(0, Math.min(1, ((a-d.a)*vx+(b-d.b)*vy)/L2)); return Math.hypot(a-(d.a+t*vx), b-(d.b+t*vy)); };
      const mk = (q,h)=>{ const it = {p:q.sp.point, n:q.sp.normal, h, h0:h, li:-1, hi:-1, a:q.a, b:q.b};
        it.li = lowL.add(q.sp.point, q.sp.normal, 0); it.hi = highL.add(q.sp.point, q.sp.normal, 0); if(it.li<0||it.hi<0) return null; q.it = it; items.push(it); return it; };
      pts.forEach(q=>{ let h = 0; for(const d of dents){ const rr = distTo(d,q.a,q.b)/d.r;
          if(rr<2.1){ const hole = -d.depth*Math.exp(-rr*rr*1.6); const ring = d.rim*Math.exp(-Math.pow((rr-1.25)/.38,2)); h += hole+ring; } }
        if(Math.abs(h)<.06) return; mk(q,h); });
      const show = it=>{ lowL.setAlpha(it.li, it.h<-.1 ? Math.min(.85, -it.h*.9) : 0); highL.setAlpha(it.hi, it.h>.1 ? Math.min(.85, it.h*1.1) : 0); };
      items.forEach(show);
      const sum0 = items.reduce((s,i)=>s+Math.abs(i.h0),0) || 1;
      let last = null, lastW = 0, lastT = 0, strokeId = 0, fin = false, hardAt = 0, hardStroke = -1, hardSince = 0;
      const R = o.R || .028;

      /* forza del dito: pressione vera se il dispositivo la dà, altrimenti area di contatto, altrimenti tempo fermo sul punto */
      const F = {t:performance.now(), x:0, y:0, base:0, held:false, ev:null, hit:null, hitT:0};
      const PR = {lo:9, hi:-9, n:0};
      const force = e=>{ const now = performance.now();
        if(e && e.pointerType!=='mouse' && e.pressure>0){ PR.n++; PR.lo = Math.min(PR.lo, e.pressure); PR.hi = Math.max(PR.hi, e.pressure);
          if(PR.n>6 && PR.hi-PR.lo>.1) return .5+e.pressure*1.4; }   // solo se il dispositivo dà una pressione che varia davvero
        if(e && e.pointerType==='touch' && e.width>2){ const ar = Math.max(e.width,e.height); F.base = F.base ? Math.min(F.base, ar) : ar; if(ar>F.base*1.25) return Math.min(1.9, .9+(ar/F.base-1.25)*2.2); return .9; }
        if(e){ if(Math.hypot(e.clientX-F.x, e.clientY-F.y)>14){ F.x = e.clientX; F.y = e.clientY; F.t = now; } }
        return .8+Math.min(.7, (now-F.t)/1500); };   // dito fermo: la forza cresce piano e non rovina mai da sola
      const stage = document.querySelector('.gm-stage') || document.body;
      const meter = document.createElement('div'); meter.className = 'dn-force'; meter.innerHTML = '<small>FORZA</small><u><i></i></u>'; stage.appendChild(meter);
      const setMeter = v=>{ const i = meter.querySelector('i'); i.style.width = Math.min(100, v/2*100)+'%'; i.style.background = v>1.75 ? '#ff453a' : v>1.3 ? '#ffd60a' : '#30d158'; };

      const spawn = (h0, sgn)=>{ let n = 0; for(const q of pts){ if(q.sp.point.distanceTo(h0)>R*.9) continue; const it = q.it || mk(q,0); if(!it) continue; it.h += sgn*.05; if(Math.abs(it.h)>.9) it.h = Math.sign(it.h)*.9; show(it); n++; } return n; };

      const apply = (h, e, s)=>{ const now = performance.now(); setMeter(s);
        if(!cur){ if(now-lastW>1500){ lastW = now; LAB.errFlash('Scegli prima lo strumento nel pannello (🧰 Pannello).'); } return; }
        if(!o.ok.includes(cur)){ if(now-lastW>1800){ lastW = now; S.mistake(WHY_DENT); } return; }
        const cap = .3*s, kk = .16*s;
        for(const it of items){ if(it.p.distanceTo(h.point)>R) continue;
          if(it.sid!==strokeId){ it.sid = strokeId; it.used = 0; }
          if(it.used>=cap) continue;
          const k = Math.max(0, Math.min(cap-it.used, kk));
          if(cur==='martello' || cur==='lima'){ if(it.h>0){ const dk = Math.min(it.h, cur==='lima' ? k*.6 : k); it.h -= dk; it.used += dk; } }
          else if(cur==='leva'){ if(it.h<0){ it.h = Math.min(.6, it.h + k); it.used += k; } else { it.h = Math.min(.7, it.h + k*.5); it.used += k*.5; } }
          show(it); }
        if(s>1.75){ if(!hardSince) hardSince = now; } else hardSince = 0;
        if(s>1.75 && now-hardSince>350){   // premuto troppo e a lungo: si crea un danno nuovo
          const sgn = cur==='leva' ? 1 : -1;
          spawn(h.point, sgn);
          if(hardStroke!==strokeId){ hardStroke = strokeId; S.mistake('Hai premuto troppo forte: hai creato un nuovo danno.'); }
          if(now-hardAt>1800){ hardAt = now; LAB.errFlash('Premi meno: stai creando un nuovo danno!'); } }
        const sum = items.reduce((s,i)=>s+Math.abs(i.h),0), p = Math.max(0, Math.min(1, 1-sum/sum0)); S.progress(p);
        const worst = items.reduce((m,i)=>Math.max(m,Math.abs(i.h)),0);
        if((p>=.93 && worst<.3 || G2.easy && p>.1) && !fin){ fin = true; S.setMove(null); cleanup(); items.forEach(i=>{ lowL.setAlpha(i.li,0); highL.setAlpha(i.hi,0); }); const f = S.panel.querySelector('.gm-fb'); if(f){ f.className = 'gm-fb ok'; f.textContent = 'Superficie a livello.'; } setTimeout(()=>S.next(), 700); } };

      const onDown = e=>{ if(e.target && e.target.tagName==='CANVAS'){ F.held = true; F.t = performance.now(); F.x = e.clientX; F.y = e.clientY; } }, onUp = ()=>{ F.held = false; F.hit = null; };
      document.addEventListener('pointerdown', onDown, true); document.addEventListener('pointerup', onUp, true); document.addEventListener('pointercancel', onUp, true);
      /* dito fermo sul pezzo: la forza cresce col tempo e si continua a lavorare */
      const tick = setInterval(()=>{ if(fin || !F.held || !F.hit) return; const now = performance.now(); if(now-F.hitT>250) strokeId++; F.hitT = now; apply(F.hit.h, F.hit.e, force(F.hit.e)); }, 160);
      const cleanup = ()=>{ clearInterval(tick); document.removeEventListener('pointerdown', onDown, true); document.removeEventListener('pointerup', onUp, true); document.removeEventListener('pointercancel', onUp, true); meter.remove(); };
      self._off = cleanup;
      S.workAt = pt=>items.some(i=>i.p.distanceTo(pt)<.08);

      S.setMove((h, e)=>{
        const now = performance.now(); if(now-lastT>260) strokeId++; lastT = now;
        F.hit = {h, e}; F.hitT = now;
        const s = force(e);
        if(last && last.distanceTo(h.point) < .004) return; last = h.point;
        apply(h, e, s);
      }); }});

    /* ---- carteggiatura della zona (prima o dopo i colpi) ---- */
    const sandStep = o=>({name:o.name, tip:o.tip, layout:'wide', enter(S){
      const T = [['p80','📄','Carta P80','Grana media: toglie la vernice e i segni'],['p120','📄','Carta P120','Grana media-fine: rifinisce'],['p40','📄','Carta P40','Troppo grossa: scava la lamiera'],['p600','📄','Carta P600','Troppo fine: non toglie niente'],['smeri','🌀','Smerigliatrice','Consuma la lamiera sana']];
      const why = {p40:'La P40 è troppo grossa: lascia solchi profondi nella lamiera.', p600:'La P600 è troppo fine: sulla lamiera grezza non toglie nulla.', smeri:'La smerigliatrice consuma la lamiera: qui serve la carta, a mano o con la levigatrice.'};
      S.html('<h3>Che carta usi?</h3><div class="det-tools">'+T.map(([id,em,nm,ds])=>'<button type="button" data-id="'+id+'"><b>'+em+'</b><span>'+esc(nm)+'<small>'+esc(ds)+'</small></span></button>').join('')+'</div><p class="gm-note">'+esc(o.note)+'</p><p class="gm-fb"></p>');
      let go = false;
      S.panel.querySelectorAll('.det-tools button').forEach(b=>b.onclick = ()=>{ if(go) return; const id = b.dataset.id, f = S.panel.querySelector('.gm-fb');
        if(o.ok.includes(id)){ go = true; f.className = 'gm-fb ok'; f.textContent = 'Giusto.'; setTimeout(()=>S.wipe({title:o.title, hint:o.hint, color:o.color||'#a9aeb4', zone:curDents}, ()=>S.next()), 700); }
        else { S.mistake(why[id]); f.className = 'gm-fb bad'; f.textContent = why[id]; } }); }});

    const clean = {name:'Pulisci', tip:'Prima di lavorare il pezzo va <b>pulito</b>: si vede meglio il danno. Ci sono i <b>DPI</b>: guanti, occhiali e cuffie.', layout:'wide', enter(S){
      S.wipe({title:'Pulisci il pezzo', hint:'Tieni premuto e passa il panno su tutto il pezzo.', color:'#9a8d6c'}, ()=>S.next()); }};
    const check = {name:'Controllo', tip:'Si controlla con la <b>mano guantata</b> e la <b>luce radente</b>: la mano sente le onde.', layout:'wide', enter(S){
      S.wipe({title:'Controlla con la mano', hint:'Passa la mano guantata su tutto il pezzo: il blu e il rosso sono spariti, la superficie è piana.', color:'#c9d4e6', goal:.9}, ()=>S.next()); }};

    const steps = [clean];
    const DOK = ['martello','leva'], SAY = {martello:'abbassa i rialzi rossi.', leva:'solleva gli avvallamenti blu.', lima:'porta a livello i rialzi piccoli.'};
    /* posizioni diverse sul pezzo, ben distanziate */
    const spread = (n, sep)=>{ const out = []; let tries = 0; while(out.length<n && tries++<400){ const q = {x:rnd(-.36,.36), y:rnd(-.3,.3)}; if(out.every(o=>Math.hypot(o.x-q.x, (o.y-q.y)*1.3)>sep)) out.push(q); } return out; };
    const line = (c, len, r, depth)=>{ const an = rnd(0,Math.PI), dx = Math.cos(an)*len/2, dy = Math.sin(an)*len/2*.8; return {x:c.x-dx, y:c.y-dy, x2:c.x+dx, y2:c.y+dy, r, depth, rim:depth*.5}; };
    let curDents = null;   // zona dei colpi: la carteggiatura si fa lì, non su tutto il pezzo
    const sandBefore = sandStep({name:'Carteggia la zona', title:'Carteggia la zona del colpo', hint:'Tieni premuto e passa la carta nella zona del colpo (macchia grigia): togli la vernice attorno al danno.', note:'Prima dei colpi si toglie la vernice attorno al danno: la lamiera si lavora meglio e si vedono le pieghe.', tip:'Con le pieghe e i colpi profondi la vernice è già screpolata: si <b>carteggia prima</b> la zona (P80), poi si lavora la lamiera.', ok:['p80','p120']});
    const sandAfter = sandStep({name:'Carteggia dopo i colpi', title:'Carteggia la zona lavorata', hint:'Tieni premuto e passa la carta nella zona che hai lavorato (macchia grigia): togli i segni del martello e della lima.', note:'Dopo il martello e la lima la zona si carteggia per togliere i segni e preparare il pezzo.', tip:'Dopo il martello la lamiera ha segni e vernice rovinata: si <b>carteggia la zona</b> (P80 poi P120) per prepararla a stucco e fondo.', ok:['p80','p120']});
    if(kind==='grandine'){
      const N = lvl===0 ? 8 : 20, pp = spread(N, lvl===0 ? .17 : .1), dents = pp.map(q=>({x:q.x, y:q.y, r:.022, depth:.8, rim:.35})); curDents = dents;
      if(lvl>0) steps.push(sandBefore);
      steps.push(dentStep({name:'Bolle di grandine', tip:'Ogni bolla ha un <b>avvallamento (blu)</b> con un <b>bordo rialzato (rosso)</b>. Premi <b>piano</b>: più premi più lavori, ma se esageri crei un nuovo danno.', note:'Martello per i rialzi rossi, leva per gli avvallamenti blu.', tools:T_DENT, ok:DOK, say:SAY, dents, R:.024}));
      steps.push(sandAfter);
    } else if(lvl===0){
      const pp = spread(3, .3), dents = [{x:pp[0].x, y:pp[0].y, r:.04, depth:.9, rim:.5}, line(pp[1], .26, .02, .8), {x:pp[2].x, y:pp[2].y, r:.025, depth:.7, rim:.4}]; curDents = dents;
      steps.push(dentStep({name:'Colpi sul pezzo', tip:'Ci sono <b>più colpi</b>: un tondo, una <b>linea</b> (piega) e uno piccolo. Il <b>blu</b> è l\'avvallamento, il <b>rosso</b> il bordo rialzato. Premi con misura.', note:'Martello per il rosso, leva per il blu.', tools:T_DENT, ok:DOK, say:SAY, dents}));
      steps.push(sandAfter);
    } else if(lvl===1){
      const pp = spread(5, .22), dents = [{x:pp[0].x, y:pp[0].y, r:.08, depth:1, rim:.55}, line(pp[1], .34, .024, .9), line(pp[2], .24, .02, .8), {x:pp[3].x, y:pp[3].y, r:.045, depth:.8, rim:.45}, {x:pp[4].x, y:pp[4].y, r:.03, depth:.7, rim:.4}]; curDents = dents;
      steps.push(sandBefore);
      steps.push(dentStep({name:'Colpi grandi e pieghe', tip:'Danno esteso, con <b>pieghe a linea</b> e colpi in più punti: lavora <b>a passate leggere</b>, alternando martello e leva.', note:'Non tirare troppo: crei un nuovo rialzo.', tools:T_DENT, ok:DOK, say:SAY, dents, R:.03}));
      steps.push(dentStep({name:'Planatura con la lima', tip:'Restano piccoli rialzi: si <b>planano con la lima</b> da carrozziere. Premi poco: la lima toglie in fretta.', note:'Scegli la lima da carrozziere e passala sui rialzi rimasti.', tools:[['lima','🪚','Lima da carrozziere','Porta a livello i rialzi'],['carta','📄','Carta vetrata fine','Non livella'],['mazza','⚒️','Mazza da fabbro','Colpi pesanti'],['chiave','🔧','Chiave inglese','Non è per la lamiera']], ok:['lima'], say:SAY, dents:spread(4,.25).map(q=>({x:q.x, y:q.y, r:.03, depth:.05, rim:.6})), R:.03}));
      steps.push(sandAfter);
    } else {
      const TS = [['fresa','🔩','Fresa per punti di saldatura','Toglie il punto senza rovinare la lamiera'],['smeri','🌀','Smerigliatrice','Taglia a caso la lamiera'],['martello','🔨','Martello','Non toglie i punti'],['pinza','🗜️','Pinza','Non è adatta']];
      steps.push(zoneStep({name:'Punti di saldatura', tip:'Il danno è troppo esteso: il pannello si <b>sostituisce</b>. Prima togli i punti di saldatura (puntini gialli).', note:'Scegli la fresa per punti di saldatura e passala sui puntini.', tools:TS, ok:['fresa'], color:'#2b2b2b', why:'Per togliere i punti di saldatura serve la fresa: la smerigliatrice rovina la lamiera sotto.'}));
      steps.push(zoneStep({name:'Stacca il pannello', tip:'Con i punti tolti, <b>stacca il pannello</b> danneggiato con la leva a spatola.', note:'Scegli la spatola o leva piatta e passala lungo il bordo.', tools:[['spatola','🔧','Leva a spatola','Separa le lamiere'],['martello','🔨','Martello','Rovina i bordi'],['smeri','🌀','Smerigliatrice','Taglia la lamiera sana'],['pinza','🗜️','Pinza','Non è adatta']], ok:['spatola'], color:'#8d8d8d', why:'Per staccare il pannello serve la leva a spatola: martello e smerigliatrice rovinano la lamiera sana.'}));
      steps.push(zoneStep({name:'Saldatura del nuovo pannello', tip:'Il pannello nuovo si fissa con la <b>saldatrice a punti</b>, negli stessi punti dei vecchi. Proteggi vetri e plastiche dalle scintille.', note:'Scegli la saldatrice a punti e passala sui puntini.', tools:[['punti','⚡','Saldatrice a punti','Fissa la lamiera nei punti giusti'],['colla','🧴','Colla universale','Non regge la struttura'],['nastro','🟨','Nastro adesivo','Non fissa'],['vite','🔩','Viti da legno','Non adatte']], ok:['punti'], color:'#ffb347', why:'La struttura si fissa con la saldatrice a punti: colla, nastro e viti non reggono.'}));
      steps.push(sandAfter);
    }
    steps.push(check);

    return G2.shell(cx, {pool:'lattoneria', nq:6, title:LAB.viewer3d.heroName(part), sub:'Lattoneria · '+(kind==='grandine'?'Grandinata':'Ammaccatura')+' · '+lvInfo.n, workLabel:'🔨 Lavora', part, zoom:1, clip:CLIP[part0]||null,
      also: part0==='door' ? ['handle'+(part.endsWith('_l')?'_l':'')] : part0==='rdoor' ? ['rhandle'+(part.endsWith('_l')?'_l':'')] : [], steps, paint:{...cx.paint},
      onFinish:(stars)=>{ hooks && hooks.save && hooks.save(stars); }, again:()=>hooks && hooks.again && hooks.again()});
  };
})();
