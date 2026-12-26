/* ===== GAME 8: MASCHERATURA 3D (pulisci, scegli gli strumenti, nastro e carta sul pezzo, stacca il nastro) ===== */
(function(){
  const LAB = window.LAB, G2 = LAB.g2, esc = s=>String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const TOOLS = [['nastro','🟨','Nastro di carta da mascheratura','Bordi, fessure, fissaggio'],['carta','📰','Carta da mascheratura','Grandi superfici (col nastro)'],['imballo','📦','Nastro da imballo','Lascia colla'],['giornale','🗞️','Giornale','Inchiostro e polvere']];
  const COL = {nastro:'#cdb27a', carta:'#f6f3ec'};
  const WHY = 'Per mascherare servono nastro e carta da mascheratura: il nastro da imballo e il giornale lasciano colla e inchiostro.';
  /* zone in coordinate normalizzate 0..1 sul pezzo reale (t = lungo, s = in alto) */
  const EDGE = (t,s)=>t<.09 || t>.91 || s<.1 || s>.9;
  const TOPB = (t,s)=>s>.58 && s<=.9 && t>=.09 && t<=.91;
  const BOTB = (t,s)=>s<.42 && s>=.1 && t>=.09 && t<=.91;

  G2.playMasking = function(cx, part, lvInfo, hooks){
    const {CLIP} = cx, lvl = (hooks && hooks.lvl) | 0, part0 = part.replace(/_l$/,'');
    const placed = [];   // [{L, i, p}] tutto ciò che è stato applicato, per poterlo togliere alla fine

    const maskStep = (name, tip, zone, okTools, what)=>({name, tip, layout:'full', enter(S){
      const w = S.w, ext = w.frame.ext; let cur = null;
      S.html('<h3>Cosa usi?</h3><div class="det-tools">'+TOOLS.map(([id,em,nm,ds])=>'<button type="button" data-id="'+id+'" aria-pressed="false"><b>'+em+'</b><span>'+esc(nm)+'<small>'+esc(ds)+'</small></span></button>').join('')+'</div><p class="gm-note">Scegli lo strumento, poi passalo sulla fascia gialla tenendo premuto.</p><p class="gm-fb"></p>');
      S.panel.querySelectorAll('.det-tools button').forEach(b=>b.onclick = ()=>{ cur = b.dataset.id; S.panel.querySelectorAll('.det-tools button').forEach(x=>x.setAttribute('aria-pressed', String(x===b)));
        const f = S.panel.querySelector('.gm-fb'); if(okTools.includes(cur)){ f.className = 'gm-fb ok'; f.textContent = 'Strumento giusto. Passalo sulla fascia gialla.'; } else { S.mistake(WHY); f.className = 'gm-fb bad'; f.textContent = WHY; } });
      const guide = w.dots(2200, '#ffd60a', LAB.state.mode==='verifica' ? .001 : .034), tapeL = w.dots(2400, COL.nastro, .05), paperL = w.dots(2400, COL.carta, .055), warn = w.dots(500, '#ff3b30', .035);
      const inZ = [], out = []; const st = .03, pts = [];
      for(let a=-ext.u; a<=ext.u; a+=st) for(let b=-ext.v; b<=ext.v; b+=st){ const sp = w.surface(a, b); if(sp) pts.push({a, b, sp}); }
      let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; pts.forEach(q=>{ a0 = Math.min(a0,q.a); a1 = Math.max(a1,q.a); b0 = Math.min(b0,q.b); b1 = Math.max(b1,q.b); });
      pts.forEach(({a,b,sp})=>{ const t = (a-a0)/((a1-a0)||1), sN = (b-b0)/((b1-b0)||1);
        if(zone(t,sN)){ const g = guide.add(sp.point, sp.normal, .75), tp = tapeL.add(sp.point, sp.normal, 0), q = paperL.add(sp.point, sp.normal, 0); if(g>=0 && tp>=0 && q>=0) inZ.push({p:sp.point, n:sp.normal, g, t:tp, q, done:false}); }
        else if(((a/st)|0)%2===0 && ((b/st)|0)%2===0) out.push({p:sp.point, n:sp.normal, hit:false}); });
      const total = inZ.length || 1; let covered = 0, over = 0, fin = false, lastW = 0, last = null;
      S.setMove(h=>{
        if(last && last.distanceTo(h.point) < .006) return; last = h.point;
        if(!cur){ const n = performance.now(); if(n-lastW>1500){ lastW = n; LAB.errFlash('Scegli prima lo strumento nel pannello (🧰 Pannello).'); } return; }
        const ok = okTools.includes(cur);
        if(!ok){ const n = performance.now(); if(n-lastW>1800){ lastW = n; S.mistake(WHY); } return; }
        const R = .05, L = cur==='carta' ? paperL : tapeL, key = cur==='carta' ? 'q' : 't';
        for(const g of inZ){ if(g.done || g.p.distanceTo(h.point)>R) continue; g.done = true; covered++; guide.setAlpha(g.g, 0); L.setAlpha(g[key], .96); placed.push({L, i:g[key]}); }
        for(const o of out){ if(o.hit || o.p.distanceTo(h.point)>R) continue; o.hit = true; over++; warn.add(o.p, o.n, .9, '#ff3b30'); }
        if(over>=14){ over = 0; S.mistake('Hai coperto anche la zona da verniciare: il nastro va solo sulla fascia gialla.'); }
        const p = covered/total; S.progress(p);
        if(p>=.75 && p<.97 && !G2.easy){ const f = S.panel.querySelector('.gm-fb'); if(f && !f.dataset.gap){ f.dataset.gap = 1; f.className = 'gm-fb bad'; f.textContent = 'Chiudi il perimetro: restano dei varchi gialli senza nastro.'; } }
        if(p>=(G2.easy?.1:.97) && !fin){ fin = true; S.setMove(null); guide.remove(); warn.remove(); const f = S.panel.querySelector('.gm-fb'); if(f){ f.className = 'gm-fb ok'; f.textContent = 'Fatto: '+what+' mascherato.'; } setTimeout(()=>S.next(), 700); }
      }); }});

    const removeStep = {name:'Stacca il nastro', tip:'Dopo la verniciatura, a vernice <b>semiasciutta</b>, si toglie il nastro: <b>piano</b>, con un angolo basso.', layout:'full', enter(S){
      S.html('<h3>Vernice semiasciutta: togli il nastro</h3><p class="gm-note">Passa il dito piano sul nastro per staccarlo. Se vai troppo veloce strappi il bordo.</p><p class="gm-fb"></p>');
      const total = placed.length || 1; let gone = 0, last = null, lastT = 0, fast = 0, fin = false;
      S.setMove(h=>{
        const now = performance.now(), dt = now-lastT; let sp = 0; if(last && dt>0 && dt<300) sp = last.distanceTo(h.point)/dt*1000; last = h.point; lastT = now;
        if(sp>1.6){ fast++; if(fast>=6){ fast = 0; S.mistake('Troppo veloce: strappi il bordo della vernice.'); } }
        for(const it of placed){ if(it.off) continue; if(it.L.pos(it.i).distanceTo(h.point) > .06) continue; it.off = true; gone++; it.L.setAlpha(it.i, 0); }
        const p = gone/total; S.progress(p);
        if(p>=(G2.easy?.1:.9) && !fin){ fin = true; S.setMove(null); placed.forEach(it=>it.L.setAlpha(it.i, 0)); setTimeout(()=>S.next(), 500); }
      }); }};

    const clean = {name:'Pulisci', tip:'Prima del nastro il pezzo va <b>pulito e sgrassato</b>: il nastro non tiene sullo sporco. Ci sono i <b>DPI</b>: guanti e occhiali.', layout:'wide', enter(S){
      S.wipe({title:'Sgrassa il pezzo', hint:'Tieni premuto e passa il panno con lo sgrassante su tutto il pezzo.', color:'#9a8d6c'}, ()=>S.next()); }};

    const steps = [clean, maskStep('Bordi e guarnizioni', 'Metti il <b>nastro</b> sui bordi e sulle guarnizioni: la fascia gialla.', EDGE, ['nastro'], 'i bordi')];
    if(lvl>=1) steps.push(maskStep(lvl===1 ? 'Pannelli vicini' : 'Vetri', lvl===1 ? 'Copri la fascia vicina con <b>carta e nastro</b>: la vernice nebulizzata non deve sporcarla.' : 'Copri i <b>vetri</b> con carta e nastro.', TOPB, ['carta','nastro'], lvl===1 ? 'il pannello vicino' : 'i vetri'));
    if(lvl>=2) steps.push(maskStep('Soglia, cerchi e gomme', 'Proteggi la parte bassa: <b>soglia, cerchi e gomme</b>.', BOTB, ['carta','nastro'], 'la parte bassa'));
    steps.push(removeStep);

    return G2.shell(cx, {pool:'mascheratura', nq:6, title:LAB.viewer3d.heroName(part), sub:'Mascheratura · '+lvInfo.n, workLabel:'🟨 Maschera', part, zoom:1, clip:CLIP[part0]||null,
      also: part0==='door' ? ['handle'+(part.endsWith('_l')?'_l':'')] : part0==='rdoor' ? ['rhandle'+(part.endsWith('_l')?'_l':'')] : [], steps, paint:{...cx.paint},
      onFinish:(stars)=>{ hooks && hooks.save && hooks.save(stars); }, again:()=>hooks && hooks.again && hooks.again()});
  };
})();
