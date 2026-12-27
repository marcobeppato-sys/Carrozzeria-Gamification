/* ===== GAME 3: VERNICIATURA (sgrassa, tintometro, pistola, spruzzo) ===== */
(function(){
  const LAB = window.LAB, G2 = LAB.g2, esc = s=>String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const rnd = (a,b)=>a+Math.random()*(b-a);

  /* ---- tintometro ---- */
  const PIG = [['Bianco','#f4f4f2'],['Nero','#101114'],['Rosso','#c8102e'],['Giallo','#f5c400'],['Blu','#1550b0'],['Verde','#0a7a3a']];
  const hex2 = h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
  const rgb2 = a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
  const mixOf = parts=>{ const t = parts.reduce((s,v)=>s+v,0); if(!t) return [128,128,128]; const c = [0,0,0]; parts.forEach((n,i)=>{ const p = hex2(PIG[i][1]); for(let k=0;k<3;k++) c[k] += p[k]*n; }); return c.map(v=>v/t); };
  const dist = (a,b)=>Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]);
  /* ricetta in grammi: totale Q g, ricerca esatta in grammi interi */
  function bestRecipe(target, Q){
    const t = hex2(target), n = PIG.length, P = PIG.map(p=>hex2(p[1]));
    let w = PIG.map(()=>1/n);
    for(let it=0; it<4000; it++){ const m = [0,0,0]; w.forEach((x,i)=>{ for(let k=0;k<3;k++) m[k] += x*P[i][k]; });
      const g = w.map((x,i)=>2*[0,1,2].reduce((s,k)=>s+(m[k]-t[k])*P[i][k],0)/(255*255)); 
      w = w.map((x,i)=>Math.max(0, x-0.02*g[i])); const sm = w.reduce((s,v)=>s+v,0)||1; w = w.map(x=>x/sm); }
    let r = w.map(x=>Math.floor(x*Q)); let left = Q - r.reduce((s,v)=>s+v,0);
    w.map((x,i)=>[x*Q-r[i], i]).sort((a,b)=>b[0]-a[0]).forEach(([_,i])=>{ if(left>0){ r[i]++; left--; } });
    const cost = a=>dist(mixOf(a), t);
    let improved = true, d = cost(r);
    while(improved){ improved = false;
      for(let i=0;i<n;i++) for(let j=0;j<n;j++){ if(i===j || r[i]<1) continue; r[i]--; r[j]++; const d2 = cost(r); if(d2 < d-1e-9){ d = d2; improved = true; } else { r[i]++; r[j]--; } } }
    return {d, r:r.slice(), col:rgb2(mixOf(r))};
  }

  /* ---- scelte per la pistola ---- */
  const NOZ = [1.2,1.3,1.4,1.6,1.8], BAR = [1,1.5,2,2.5,3,3.5,4,5], FAN = ['stretto','medio','largo'], DIS = [10,15,20,30], SPD = [15,25,35,50];

  G2.playPainting = function(cx, part, lvInfo, hooks){
    const {car, paint, CLIP} = cx;
    const part0q = part.replace(/_l$/,''); const need = ({roof:400, hood:400, bumperF:300, bumperR:300, door:300, rdoor:300, fender:300, rear:300}[part0q])||200;
    const rec = bestRecipe(paint.color, need), target = rec.col;
    const parts = PIG.map(()=>0); let mixCol = null; let quality = {runs:0, dry:0, mist:0, ok:true};
    const patch = ext => ({u:ext.u*.15, v:-ext.v*.05, r:Math.min(ext.u, ext.v)*.4});
    const MODE = lvInfo.mode||'full';
    const gun = {noz:1.3, bar:2, fan:'medio', dis:15, spd:15};
    const part0 = part.replace(/_l$/,'');
    const dial = (S, title, rows, check, then)=>{
      const vals = rows.map(r=>r.v);
      const draw = (msg)=>{
        S.html('<h3>'+title+'</h3>'+rows.map((r,i)=>'<div class="dial"><span>'+r.label+'</span><button type="button" data-i="'+i+'" data-d="-1">−</button><b>'+vals[i]+' '+r.unit+'</b><button type="button" data-i="'+i+'" data-d="1">+</button></div>').join('')+'<div class="tm-btns"><button class="gm-go" type="button" data-a="ok">CONFERMA</button></div><p class="gm-fb '+(msg?'bad':'')+'">'+(msg?esc(msg):'')+'</p>');
        S.panel.querySelectorAll('.dial button').forEach(b=>b.onclick = ()=>{ const i = +b.dataset.i, r = rows[i]; vals[i] = Math.max(r.min, Math.min(r.max, vals[i]+(+b.dataset.d)*r.step)); draw(); });
        S.panel.querySelector('[data-a=ok]').onclick = ()=>{ const pr = check(vals);
          if(!pr.length){ const f = S.panel.querySelector('.gm-fb'); f.className = 'gm-fb ok'; f.textContent = 'Impostazione giusta.'; S.panel.querySelectorAll('button').forEach(x=>x.disabled = true); setTimeout(then, 900); }
          else { S.mistake('Regolazione sbagliata: '+pr[0]); draw('Non va bene: '+pr.join(' · ')+'.'); } };
      };
      draw();
    };
    /* finitura scelta: opaco = tinta piatta e più spenta; metallizzato = scaglie chiare e scure nella vernice */
    const FINC = paint.finish || 'lucido';
    const shade = c=>{ if(FINC==='lucido' || !/^#[0-9a-f]{6}$/i.test(c)) return c; const v = hex2(c);
      if(FINC==='opaco'){ const g = (v[0]+v[1]+v[2])/3; return rgb2(v.map(x=>(x*.82+g*.18)*.92)); }
      const f = Math.random()<.08 ? 1.5 : .86+Math.random()*.3; return rgb2(v.map(x=>x*f+(f>1.4?20:0))); };
    const coat = (name, tip, o)=>({name, tip, layout:'full', enter(S){
      const w = S.w, {ext} = w.frame, step = .026, items = [];
      /* il trasparente è incolore: si vede come una pellicola lucida e chiara sopra il colore scelto (versione schiarita del colore, non un'altra tinta) */
      const clearCol = ()=>{ const v = hex2(mixCol||target); return rgb2(v.map(x=>x+(255-x)*.74)); };
      const col = o.clear ? clearCol() : (o.col||mixCol||target);
      w._coat = (w._coat||0)+1; const lift = .0035+Math.min(8, w._coat)*.0007;   // ogni mano sta un filo sopra la precedente: il colore copre il fondo, il lucido copre il colore
      const layer = w.dots(5200, col, o.clear ? .074 : .062), warn = w.dots(900, '#ff3b30', .035);
      const P0 = patch(ext), reg = o.reg;   // reg: 'patch' (solo la zona), 'blend' (zona + sfumatura), assente = tutto il pannello
      if(reg){ const ring = w.dots(220, '#ffd60a', .03); for(let k=0;k<200;k++){ const t = k/200*Math.PI*2, sp = w.surface(P0.u+Math.cos(t)*P0.r, P0.v+Math.sin(t)*P0.r); if(sp) ring.add(sp.point, sp.normal, .95, '#ffd60a'); } }
      for(let a=-ext.u; a<=ext.u; a+=step) for(let b=-ext.v; b<=ext.v; b+=step){
        let f = 1; if(reg){ const d = Math.hypot(a-P0.u, b-P0.v); if(d>(reg==='blend' ? P0.r*1.6 : P0.r)) continue; if(reg==='blend' && d>P0.r) f = 1-(d-P0.r)/(P0.r*.6)*.75; }
        const sp = w.surface(a+rnd(-.008,.008), b+rnd(-.008,.008)); if(!sp) continue; const j = layer.add(sp.point, sp.normal, 0, (o.col||o.clear) ? col : shade(col), lift); if(j>=0) items.push({i:j, p:sp.point, n:sp.normal, coat:0, run:false, f}); }
      const total = items.length||1; let covered = 0, runs = 0, last = null, fin = false;
      const R = {stretto:.04, medio:.062, largo:.085}[gun.fan];
      const spf = gun.spd<=15 ? 1.6 : gun.spd>=50 ? .55 : 1;
      const gain = (o.gain||.34) * (gun.dis>=30?.5:1) * spf;
      /* indicatore di velocità (barra verticale sul bordo sinistro) + mini tutorial */
      document.querySelectorAll('.sp-meter,.sp-tut').forEach(x=>x.remove());
      const stg = document.querySelector('.gm-stage'), mt = document.createElement('div'); mt.className = 'sp-meter';
      mt.innerHTML = '<button type="button" class="sp-q" aria-label="Come si fa">?</button><div class="sp-v"><i class="sp-z3">💨</i><i class="sp-z2">✅</i><i class="sp-z1">🐢</i><u></u></div><div class="sp-m">VELOCITÀ</div>';
      if(stg) stg.appendChild(mt); const needle = mt.querySelector('u'), msg = mt.querySelector('.sp-m');
      const V0 = 2*ext.u/2.2; let lastT = 0, vs = 0, ratio = 1, st = 'ok', stT = 0, sx = .5;
      const SAY = {slow:'TROPPO PIANO', ok:'GIUSTA', fast:'TROPPO VELOCE'};
      const showSpeed = r=>{ const x = Math.max(0, Math.min(1, Math.log2(Math.max(r,.05)/.25)/4)); sx = sx*.7+x*.3; needle.style.bottom = (sx*100)+'%';
        const ns = r<.5 ? 'slow' : r>1.9 ? 'fast' : 'ok', n = performance.now();
        if(ns!==st && n-stT>600){ st = ns; stT = n; mt.classList.remove('ok','slow','fast'); mt.classList.add(st); msg.textContent = SAY[st]; } };
      mt.classList.add('ok');
      const tutorial = ()=>{
        if(!stg) return; stg.querySelectorAll('.sp-tut').forEach(x=>x.remove());
        const t = document.createElement('div'); t.className = 'sp-tut';
        t.innerHTML = '<div class="sp-tb"><h4>Come si spruzza</h4>'+
          '<div class="sp-demo"><div class="sp-lane"><span>🐢 troppo piano</span><div class="sp-trk"><b class="sl"></b><em class="drip"></em></div><small>cola</small></div>'+
          '<div class="sp-lane"><span>✅ giusta</span><div class="sp-trk"><b class="ok"></b></div><small>2 secondi</small></div>'+
          '<div class="sp-lane"><span>💨 troppo veloce</span><div class="sp-trk"><b class="fa"></b></div><small>mano leggera</small></div></div>'+
          '<ul><li><b>Una passata = tutta la larghezza del pezzo in circa 2 secondi.</b> Conta «uno… due».</li><li>Vai a velocità <b>costante</b>, senza fermarti né rallentare ai bordi.</li><li>Ogni passata <b>copre la metà</b> della precedente.</li><li>Guarda la barra a sinistra: tieni il segnalino nella zona <b>verde ✅</b>.</li></ul>'+
          '<button type="button" class="gm-go">HO CAPITO ▶</button></div>';
        stg.appendChild(t); t.querySelector('.gm-go').onclick = ()=>t.remove(); };
      mt.querySelector('.sp-q').onclick = e=>{ e.stopPropagation(); tutorial(); };
      if(!LAB._spTut){ LAB._spTut = 1; tutorial(); }
      S.setMove(h=>{
        if(last && last.distanceTo(h.point)<.007) return;
        const now = performance.now(), dt = now-lastT, dist = last ? last.distanceTo(h.point) : 0; let f = 1;
        if(last && dt>0 && dt<350){ const v = dist/dt*1000; vs = vs ? vs*.85+v*.15 : v; ratio = vs/V0; f = Math.max(.55, Math.min(1.8, Math.pow(1/Math.max(ratio,.01), .6))); showSpeed(ratio); } else { vs = 0; }
        lastT = now; last = h.point;
        for(const g of items){ const d = g.p.distanceTo(h.point); if(d>R) continue;
          const k = (1-d/R)*gain*f, before = g.coat; g.coat += k;
          if(before<.9 && g.coat>=.9) covered++;
          layer.setAlpha(g.i, Math.min(o.cap, g.coat*o.cap)*(g.f||1));
          if(g.coat>2.3 && !g.run){ g.run = true; runs++; warn.add(g.p, g.n, .95, '#ff3b30'); } }
        const p = covered/total; S.progress(p);
        if(p>=(G2.easy?.1:.95) && !fin){ fin = true; S.setMove(null); mt.remove(); quality.runs += runs;
          setTimeout(()=>{ if(runs>total*.05){ S.mistake('Troppe colature in questa mano.'); } S.next(); }, 400); }
      }); }});
    const steps = [
      {name:'Sgrassa', layout:'wide', tip:'Prima di verniciare il pezzo va pulito: grasso e silicone fanno <b>occhi di pesce</b>.', enter(S){
        S.choice({q:'Come prepari il pezzo prima della vernice?', o:[['Sgrassante e panno pulito, poi panno antipolvere',1,'Giusto: il pezzo è pulito e senza polvere.'],['Soffio con aria compressa',0,'No: sposta la polvere ma grasso e silicone restano.'],['Passo la mano per sentire se è liscio',0,'No: le dita lasciano sebo sul pezzo.'],['Acqua e sapone e poi vernice subito',0,'No: l\'acqua non toglie il silicone e il pezzo non è asciutto.']]},
          ()=>S.wipe({title:'Passa il panno su tutto il pezzo', hint:'Tieni premuto e passa lo sgrassante col panno. Percentuale in alto.', color:'#9a8d6c'}, ()=>S.next())); }},
      ...(MODE==='full' ? [] : [{name:'Zona', layout:'wide', tip:MODE==='blend' ? 'Il danno è piccolo: <b>non si riverniciano tutti i pannelli</b>. Si vernicia la zona e si <b>sfuma</b> verso fuori.' : 'Il danno è piccolo: si <b>ritocca solo la zona</b> (cerchio giallo) e poi si dà il trasparente su tutto il pannello.', enter(S){
        S.choice({q:MODE==='blend' ? 'Come eviti che si veda il bordo del ritocco?' : 'Come lavori un ritocco localizzato?', o:MODE==='blend'
          ? [['Sfumo la base verso l\'esterno con passate sempre più leggere, poi trasparente su tutto il pannello',1,'Giusto: la base sfumata non lascia un bordo netto e il trasparente uniforma la lucentezza.'],['Fermo la base con un bordo netto attorno alla zona',0,'No: il bordo netto resta visibile, soprattutto con la luce radente.'],['Spruzzo più vernice al centro finché copre bene',0,'No: troppa vernice crea colature e un rilievo visibile.'],['Do il trasparente solo sulla zona ritoccata',0,'No: si vedrebbe il cambio di lucentezza; il trasparente va su tutto il pannello.']]
          : [['Vernicio con la base solo la zona danneggiata, poi trasparente su tutto il pannello',1,'Giusto: la base copre il danno, il trasparente unifica l\'aspetto del pannello.'],['Rivernicio con la base tutta l\'auto',0,'No: è uno spreco di tempo e materiale e il colore non combacerebbe.'],['Vernicio la zona con trasparente senza la base',0,'No: senza la base il colore non c\'è e il danno resta visibile.'],['Vernicio solo la zona e lascio il resto senza trasparente',0,'No: la zona risulterebbe opaca rispetto al pannello.']]},
          ()=>S.next()); }}]),
      {name:'Colore', layout:'full', leave(){ document.querySelectorAll('.tm-full').forEach(x=>x.remove()); const r = document.querySelector('.gm'); if(r) r.classList.remove('tm-on'); }, tip:'Prepara <b>'+need+' g</b> di vernice: pesa sulla bilancia i <b>grammi di ogni pigmento</b>, uno dopo l\'altro. Con la ricetta esatta arrivi al 100%.', enter(S){
        const root = document.querySelector('.gm.working') || document.querySelector('.gm'); root.classList.add('tm-on');
        const ov = LAB.el('div','tm-full'); root.appendChild(ov); const end = ()=>{ ov.remove(); root.classList.remove("tm-on"); S.next(); };
        let tipHtml = '';
        const draw = ()=>{
          const m = mixOf(parts), d = dist(m, hex2(target)), match = Math.max(0, Math.round(100 - d/2.2)), tot = parts.reduce((s,v)=>s+v,0);
          const cur = tot ? rgb2(m) : '#2a3140';
          ov.innerHTML = '<div class="tm-l"><div class="tm-bars"><div class="tm-bx"><small>COLORE ORIGINALE DA OTTENERE · '+({opaco:'opaco',metallizzato:'metallizzato'}[FINC]||'lucido')+'</small><i style="background:'+target+'"></i></div><div class="tm-bx"><small>COME STA VENENDO LA TUA MISCELA</small><i style="background:'+cur+'"></i></div></div>'+
            '<div class="tm-pct"><b>'+(tot?match:0)+'%</b><small>somiglianza</small></div>'+
            '<div class="tm-mbar'+(tot&&match>=97?' ok':'')+'"><u style="width:'+(tot?match:0)+'%"></u><s></s><em>97%</em></div>'+
            '<div class="tm-scale"><span>MESSI</span><b>'+tot+' g</b><span>· rimasti <b>'+(need-tot)+' g</b></span><div class="tm-bar"><u style="width:'+Math.min(100,tot/need*100)+'%"></u></div></div>'+
            '<div class="tm-tiprow"><button class="tm-tipbtn" type="button" data-a="tip">💡 SUGGERIMENTO</button><button class="tm-tipbtn alt" type="button" data-a="reset">SVUOTA</button></div><p class="tm-tip">'+tipHtml+'</p>'+
            '</div>'+
            '<div class="tm-r"><h3>Prepara <b>'+need+' g</b> di vernice: scegli i pigmenti e i grammi</h3><div class="tm-grid">'+PIG.map(([n,c],i)=>'<div class="tm-row"><i style="background:'+c+'"></i><span>'+n+'</span><button type="button" data-i="'+i+'" data-d="-10">−10</button><button type="button" data-i="'+i+'" data-d="-1">−1</button><b>'+parts[i]+' g</b><button type="button" data-i="'+i+'" data-d="1">+1</button><button type="button" data-i="'+i+'" data-d="10">+10</button></div>').join('')+'</div>'+
            '<div class="tm-btns" style="display:none"><button class="gm-go" type="button" data-a="ok">PREPARA IL COLORE</button><button class="gm-go alt" type="button" data-a="hint">AIUTO: RICETTA</button></div><p class="gm-fb"></p></div>';
          const pn = ov;
          pn.querySelectorAll('.tm-row button').forEach(b=>b.onclick = ()=>{ const i = +b.dataset.i; let dd = +b.dataset.d; const t = parts.reduce((s,v)=>s+v,0); if(dd>0) dd = Math.min(dd, need-t); if(dd<0) dd = Math.max(dd, -parts[i]); if(!dd) return; parts[i] += dd; tipHtml = ''; draw(); });
          pn.querySelector('[data-a=reset]').onclick = ()=>{ parts.fill(0); tipHtml = ''; draw(); };
          pn.querySelector('[data-a=tip]').onclick = ()=>{ const diff = rec.r.map((n,i)=>n-parts[i]);
            if(!diff.some(x=>x)){ tipHtml = '✅ Ricetta esatta!'; draw(); return; }
            const best = diff.reduce((a,x,i)=>Math.abs(x)>Math.abs(diff[a])?i:a, 0), more = diff.filter(x=>x).length>1;
            tipHtml = 'Ti manca soprattutto il <b>'+PIG[best][0]+'</b>: '+(diff[best]>0?'aggiungi circa <b>'+diff[best]+' g</b>':'ne hai messo troppo, togli circa <b>'+(-diff[best])+' g</b>')+'.'+(more?' Poi controlla gli altri pigmenti.':''); draw(); };
          pn.querySelector('[data-a=hint]').onclick = ()=>{ S.mistake('Hai usato l\'aiuto: errore segnato.'); const f = pn.querySelector('.gm-fb'); f.className = 'gm-fb bad'; let acc = 0;
            f.innerHTML = '<b>Ricetta ('+need+' g):</b> '+rec.r.map((n,i)=>{ if(!n) return ''; acc += n; return PIG[i][0]+' <b>'+n+' g</b> (bilancia a '+acc+' g)'; }).filter(Boolean).join(' → ')+'.'; };
          pn.querySelector('[data-a=ok]').onclick = ()=>{ const f = pn.querySelector('.gm-fb');
            if(!tot){ f.className = 'gm-fb bad'; f.textContent = 'Il barattolo è vuoto: pesa i pigmenti.'; return; }
            const diff = rec.r.map((n,i)=>parts[i]-n), fix = diff.map((x,i)=>x?PIG[i][0]+' '+(x>0?'−':'+')+Math.abs(x)+' g':'').filter(Boolean).join(', ');
            if(tot!==need){ S.mistake(tot<need ? 'Quantità sbagliata: mancano grammi.' : 'Quantità sbagliata: troppi grammi.'); f.className = 'gm-fb bad'; f.textContent = tot<need ? 'Mancano '+(need-tot)+' g: la quantità da preparare è '+need+' g.' : 'Troppi grammi.'; return; }
            if(match>=100){ mixCol = rgb2(m); f.className = 'gm-fb ok'; f.textContent = 'Colore perfetto: 100%. Ricetta esatta, lo porti in cabina.'; pn.querySelectorAll('button').forEach(x=>x.disabled = true); setTimeout(()=>end(), 1100); }
            else if(match>=95){ mixCol = rgb2(m); f.className = 'gm-fb ok'; f.textContent = 'Colore accettabile: '+match+'%. Procedi o correggi.'; if(!pn.querySelector('[data-a=go]')){ const g = document.createElement('button'); g.className = 'gm-go'; g.type = 'button'; g.dataset.a = 'go'; g.textContent = 'VAI IN CABINA'; g.onclick = ()=>{ pn.querySelectorAll('button').forEach(x=>x.disabled = true); end(); }; pn.querySelector('.tm-btns').appendChild(g); } }
            else { S.mistake('Colore ancora diverso dal target.'); f.className = 'gm-fb bad'; f.textContent = 'Colore ancora diverso ('+match+'%). Se vuoi aiuto, premi Suggerimento.'; } };
          if(tot===need && match>=97){ mixCol = rgb2(m); pn.querySelectorAll('button').forEach(x=>x.disabled = true); const f = pn.querySelector('.gm-fb'); f.className = 'gm-fb ok'; f.textContent = 'Colore raggiunto: '+match+'%. Si va a verniciare!'; if(!ov._go){ ov._go = 1; setTimeout(()=>end(), 900); } }
        };
        draw(); }},
      {name:'Pistola', layout:'wide', tip:'Regola <b>ugello</b>, <b>pressione dell\'aria</b>, <b>ventaglio</b> e <b>distanza</b>. Poi prova lo spruzzo sul cartoncino.', enter(S){
        const eval_ = ()=>{ const w = []; let q = {runs:0, dry:0, mist:0};
          if(gun.noz>=1.6){ w.push('ugello troppo grande: la vernice cola'); q.runs++; } else if(gun.noz<=1.2){ w.push('ugello troppo piccolo: spruzzo lento e asciutto'); q.dry++; }
          if(gun.bar<2){ w.push('aria troppo bassa: buccia d\'arancia'); q.dry++; } else if(gun.bar>3){ w.push('aria troppo alta: nebbia e sprechi (overspray)'); q.mist++; }
          if(gun.fan==='stretto'){ w.push('ventaglio stretto: strisce e passate troppo numerose'); q.dry++; }
          if(gun.dis<=10){ w.push('troppo vicino: colature'); q.runs++; } else if(gun.dis>=30){ w.push('troppo lontano: spruzzo asciutto e opaco'); q.dry++; }
          if(gun.spd<=15){ w.push('velocità troppo bassa ('+gun.spd+' cm/s): vernice che si accumula e cola'); q.runs++; } else if(gun.spd>=50){ w.push('velocità troppo alta ('+gun.spd+' cm/s): copertura scarsa e superficie opaca'); q.dry++; }
          return {w, q, ok:!w.length}; };
        const draw = ()=>{
          const e = eval_();
          const btn = (arr,key,fmt)=>'<div class="gm-ch c'+Math.min(arr.length,5)+'" data-k="'+key+'">'+arr.map(v=>'<button type="button" data-v="'+v+'" aria-pressed="'+(gun[key]===v)+'">'+fmt(v)+'</button>').join('')+'</div>';
          S.html('<div class="gun-wrap"><div class="gun-set"><h3>Ugello</h3>'+btn(NOZ,'noz',v=>v+' mm')+'<h3>Pressione aria all\'ingresso</h3>'+btn(BAR,'bar',v=>v+' bar')+'<h3>Ventaglio</h3>'+btn(FAN,'fan',v=>v)+'<h3>Distanza dal pezzo</h3>'+btn(DIS,'dis',v=>v+' cm')+'<h3>Velocità di spruzzo (passata)</h3>'+btn(SPD,'spd',v=>v+' cm/s')+'</div>'+
            '<div class="gun-test"><canvas width="220" height="150"></canvas><small>CARTONCINO DI PROVA</small></div></div>'+
            '<div class="tm-btns"><button class="gm-go" type="button" data-a="ok">CONFERMA LA PISTOLA</button></div><p class="gm-fb '+(e.ok?'ok':'bad')+'">'+(e.ok?'Impostazione adatta alla base.':esc(e.w.join(' · ')))+'</p>');
          S.panel.querySelectorAll('.gm-ch button').forEach(b=>b.onclick = ()=>{ const k = b.parentNode.dataset.k; gun[k] = (k==='fan') ? b.dataset.v : +b.dataset.v; draw(); });
          const c = S.panel.querySelector('canvas').getContext('2d'); c.fillStyle = '#f4f1e8'; c.fillRect(0,0,220,150);
          const fw = {stretto:34, medio:60, largo:92}[gun.fan], col = mixCol||'#b00000', big = gun.noz>=1.6 || gun.dis<=10;
          for(let k=0;k<1400;k++){ const a = Math.random()*Math.PI*2, r = Math.pow(Math.random(),gun.bar>3?.6:.9)*(gun.bar>3 ? fw*1.5 : fw)*(gun.dis>=30?1.3:1);
            c.globalAlpha = gun.dis>=30||gun.bar<2 ? .35 : .55; c.fillStyle = col; c.beginPath(); c.arc(110+Math.cos(a)*r*1.0, 70+Math.sin(a)*r*.85, gun.bar<2?2.1:1.1, 0, 7); c.fill(); }
          c.globalAlpha = 1; if(big){ c.fillStyle = col; for(let k=0;k<3;k++){ c.fillRect(70+k*40+rnd(-10,10), 70, 3, 40+rnd(0,25)); } }
          S.panel.querySelector('[data-a=ok]').onclick = ()=>{ const f = S.panel.querySelector('.gm-fb');
            if(e.ok){ quality = {runs:0, dry:0, mist:0, ok:true}; f.className = 'gm-fb ok'; S.panel.querySelectorAll('button').forEach(x=>x.disabled = true); setTimeout(()=>S.next(), 900); }
            else { S.mistake('Pistola regolata male: '+e.w[0]); f.className = 'gm-fb bad'; f.textContent = 'Non va bene: '+e.w.join(' · ')+'.'; } };
        };
        draw(); }},
      {name:'Cabina', layout:'wide', tip:'Prima di spruzzare imposta la <b>cabina di verniciatura</b>: modalità e temperatura.', enter(S){
        S.choice({q:'Con quale modalità metti la cabina per spruzzare?', o:[['Modalità verniciatura (applicazione): aria filtrata che scende dall\'alto, temperatura ambiente',1,'Giusto: in applicazione l\'aria è pulita e la temperatura moderata.'],['Modalità cottura a 60 °C, così la vernice asciuga subito',0,'No: la cottura si fa dopo, a pezzo verniciato. Spruzzando a caldo la vernice asciuga prima di stendersi.'],['Spengo la ventilazione per non sollevare polvere',0,'No: senza flusso d\'aria i vapori ristagnano, sono pericolosi e la polvere si deposita sul pezzo.']]},
          ()=>dial(S, 'Temperatura della cabina in applicazione', [{label:'Temperatura', unit:'°C', v:40, step:1, min:10, max:80}], v=>{ const r = []; if(v[0]<18) r.push('troppo fredda ('+v[0]+' °C): la vernice scorre male e asciuga lentissima'); if(v[0]>25) r.push('troppo calda ('+v[0]+' °C): i solventi evaporano subito, buccia d\'arancia e bolle'); return r; }, ()=>S.next())); }},
      coat('Fondo', 'Prima del colore si passa il <b>fondo</b> (primer): uniforma il pezzo, protegge la lamiera e fa aderire la base. Una mano <b>uniforme</b>, passate sovrapposte e senza fermarti.', {col:'#6f7680', cap:1, gain:.34, reg:MODE==='full'?null:'patch'}),
      {name:'Fondo: asciugatura', layout:'wide', tip:'Il fondo ha i suoi tempi: va fatto <b>asciugare</b> e poi <b>carteggiato fine</b> per togliere granuli e difetti.', enter(S){
        S.choice({q:'Hai passato il fondo. Cosa fai prima della base?', o:[['Aspetto che asciughi, lo carteggio fine, tolgo la polvere e poi passo la base',1,'Giusto: il fondo asciutto e carteggiato dà una superficie liscia per il colore.'],['Passo subito la base sul fondo ancora fresco',0,'No: il fondo fresco si rovina e la base non aderisce bene.'],['Carteggio con carta grossa per togliere tutto il fondo',0,'No: la carta grossa lascia graffi che si vedono sotto il colore.'],['Passo il trasparente sul fondo',0,'No: il trasparente va sopra la base, non sul fondo.']]},
          ()=>S.wipe({title:'Carteggia il fondo con carta fine', hint:'Tieni premuto e passa la carta fine (P500–P800) su tutto il pezzo, poi togli la polvere.', color:'#a9aeb4'}, ()=>S.next())); }},
      coat('Base · 1ª mano', 'Dai la <b>prima mano</b>: leggera, non coprente al 100%. Tieni premuto e passa con passate che si sovrappongono. Non fermarti: cola.', {cap:.6, reg:MODE==='full'?null:'patch'}),
      {name:'Flash-off', layout:'wide', tip:'Tra una mano e l\'altra serve il tempo di evaporazione.', enter(S){
        S.choice({q:'Hai dato la prima mano di base. Come procedi per la seconda?', o:[['Aspetto il flash-off indicato dalla scheda tecnica (alcuni minuti, la vernice diventa opaca), poi seconda mano',1,'Giusto: così i solventi evaporano e la seconda mano non cola né fa bolle.'],['Do subito la seconda mano, bagnato su bagnato',0,'No: i solventi restano intrappolati e la vernice cola.'],['Aspetto che sia completamente dura e carteggio',0,'No: la base non si carteggia tra le mani, si rovina l\'effetto del colore.'],['Soffio aria compressa sul pezzo per asciugare',0,'No: sposta la polvere e lascia segni.']]}, ()=>S.next()); }},
      coat('Base · 2ª mano', 'Dai la <b>seconda mano</b>: ora copri tutto, in modo uniforme. Almeno due mani servono per l\'effetto colore giusto.', {cap:1, reg:MODE==='full'?null:MODE==='blend'?'blend':'patch'}),
      {name:'Asciugatura', layout:'wide', tip:'Dopo la base, la vernice ha bisogno dei suoi tempi.', enter(S){
        S.choice({q:'Hai steso la base. Cosa fai ora?', o:[['Aspetto il tempo di evaporazione (flash-off) indicato dalla scheda, poi il trasparente',1,'Giusto: i solventi della base evaporano e il trasparente non rimane intrappolato.'],['Do subito il trasparente bagnato su bagnato senza aspettare',0,'No: i solventi restano intrappolati e compaiono bolle e opacità.'],['Passo la mano per vedere se è asciutta',0,'No: lasci impronte nella vernice fresca.'],['Soffio con aria compressa per asciugarla in fretta',0,'No: spostano la polvere e rovinano l\'aspetto della base.']]}, ()=>S.next()); }},
      {name:'Trasparente', layout:'wide', tip:'Dopo la base arriva il <b>trasparente</b>: lucentezza e protezione.', enter(S){
        S.choice({q:'Come prepari il trasparente?', o:[['Trasparente 2K con indurente nel rapporto della scheda tecnica, filtrato prima di versarlo nella pistola',1,'Giusto: il rapporto di catalisi e il filtro garantiscono durezza e niente impurità.'],['Lo uso puro, senza indurente',0,'No: senza indurente il trasparente non polimerizza e resta molle.'],['Aggiungo indurente a occhio',0,'No: il rapporto va pesato o misurato con la riga di miscelazione.'],['Lo verso nella pistola senza filtrarlo',0,'No: le impurità finiscono sul pezzo.']]}, ()=>S.next()); }},
      coat('Trasparente · 1ª mano', 'Passa il <b>trasparente</b>: è incolore, lo riconosci dal <b>riflesso lucido chiaro</b> che stende sul colore. Prima mano media: tieni premuto e sovrapponi le passate.', {clear:1, cap:.5, gain:.3}),
      coat('Trasparente · 2ª mano', 'Seconda mano di <b>trasparente</b> (il riflesso lucido si fa più <b>pieno</b>): più bagnata, per la lucentezza. Attenzione alle colature.', {clear:1, cap:.5, gain:.3}),
      {name:'Cottura', layout:'wide', tip:'Ultimo passo in cabina: la <b>cottura</b>.', enter(S){
        S.choice({q:'Il trasparente è steso. Cosa fai prima di cuocere?', o:[['Aspetto il flash-off del trasparente, poi passo la cabina in modalità cottura',1,'Giusto: prima i solventi evaporano, poi si porta in temperatura.'],['Accendo subito la cottura al massimo',0,'No: troppo caldo troppo presto fa bolle (pinholes).'],['Apro la cabina e lascio asciugare all\'aria sul banco',0,'No: la polvere si attacca e i tempi sono lunghissimi.']]},
          ()=>dial(S, 'Cottura in cabina', [{label:'Temperatura', unit:'°C', v:40, step:5, min:20, max:100},{label:'Tempo', unit:'min', v:10, step:5, min:5, max:90}], v=>{ const r = []; if(v[0]<55) r.push('temperatura troppo bassa ('+v[0]+' °C): il trasparente non indurisce bene'); if(v[0]>70) r.push('temperatura troppo alta ('+v[0]+' °C): bolle e ingiallimento'); if(v[1]<25) r.push('tempo troppo breve ('+v[1]+' min): cottura incompleta'); if(v[1]>40) r.push('tempo troppo lungo ('+v[1]+' min): spreco e stress del pezzo'); return r; }, ()=>S.next())); }},
      {name:'Pulizia pistola', layout:'wide', tip:'Una pistola sporca rovina il lavoro dopo.', enter(S){
        S.choice({q:'A fine lavoro, come tratti la pistola?', o:[['La smonto e la lavo con diluente di lavaggio in cabina, con DPI e guanti',1,'Giusto: la vernice secca nei condotti e l\'ugello si intasa se non la pulisci subito.'],['La lascio con la vernice dentro: domani la riuso',0,'No: la vernice indurisce e la pistola si rovina.'],['La lavo nel lavandino con acqua',0,'No: le vernici a solvente non si tolgono con acqua e i residui vanno smaltiti correttamente.'],['La pulisco solo da fuori con uno straccio',0,'No: l\'interno resta sporco e intasa i condotti.']]}, ()=>S.next()); }}
    ];
    return G2.shell(cx, {pool:'verniciatura', nq:6, title:LAB.viewer3d.heroName(part), sub:'Verniciatura · '+lvInfo.n, workLabel:'🔫 Spruzza', part, zoom:1, clip:CLIP[part0]||null,
      also: part0==='door' ? ['handle'+(part.endsWith('_l')?'_l':'')] : part0==='rdoor' ? ['rhandle'+(part.endsWith('_l')?'_l':'')] : [], steps, paint:{...paint}, primer:'#bdb6a6',
      onFinish:(stars)=>{ hooks && hooks.save && hooks.save(stars); }, again:()=>hooks && hooks.again && hooks.again()});
  };
})();
