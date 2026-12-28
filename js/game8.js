/* ===== GAME 8: MASCHERATURA 3D (pulisci, scegli gli strumenti, nastro e carta sul pezzo, stacca il nastro) ===== */
(function(){
  const LAB = window.LAB, G2 = LAB.g2, esc = s=>String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const TOOLS = {
    fine:['fine','🟩','Nastro fine-line 3-6 mm','Curve, angoli, dettagli'],
    nastro:['nastro','🟨','Nastro di carta 19-25 mm','Bordi dritti, fissare la carta'],
    largo:['largo','🟧','Nastro largo 36-48 mm','Grandi superfici, teli e carta'],
    foam:['foam','🟦','Nastro in gommapiuma 13-21 mm','Fessure, battute, interni porta'],
    carta:['carta','📰','Carta da mascheratura','Grandi superfici (col nastro)'],
    imballo:['imballo','📦','Nastro da imballo','Lascia colla'],
    giornale:['giornale','🗞️','Giornale','Inchiostro e polvere']};
  const COL = {nastro:'#cdb27a', carta:'#f6f3ec', fine:'#7fd66a', largo:'#e8a24a', foam:'#4f8fe0'};
  const WHY = 'Per mascherare servono nastro e carta da mascheratura: il nastro da imballo e il giornale lasciano colla e inchiostro.';
  /* zone in coordinate normalizzate 0..1 sul pezzo reale (t = lungo, s = in alto) */
  const EDGE = (t,s)=>t<.09 || t>.91 || s<.1 || s>.9;
  const TOPB = (t,s)=>s>.58 && s<=.9 && t>=.09 && t<=.91;
  const BOTB = (t,s)=>s<.42 && s>=.1 && t>=.09 && t<=.91;

  G2.playMasking = function(cx, part, lvInfo, hooks){
    const {CLIP} = cx, lvl = (hooks && hooks.lvl) | 0, part0 = part.replace(/_l$/,'');
    const placed = [];   // [{L, i, p}] tutto ciò che è stato applicato, per poterlo togliere alla fine

    const maskStep = (name, tip, zone, okTools, what, opt)=>({name, tip, layout:'full', enter(S){
      opt = opt||{}; const TL = (opt.tools||['nastro','carta','imballo']).map(k=>TOOLS[k]), WY = opt.why||{};
      const w = S.w, ext = w.frame.ext; let cur = null;
      S.html('<h3>Cosa usi?</h3><div class="det-tools">'+TL.map(([id,em,nm,ds])=>'<button type="button" data-id="'+id+'" aria-pressed="false"><b>'+em+'</b><span>'+esc(nm)+'<small>'+esc(ds)+'</small></span></button>').join('')+'</div><p class="gm-note">Scegli lo strumento, poi passalo sulla fascia gialla tenendo premuto.</p><p class="gm-fb"></p>');
      S.panel.querySelectorAll('.det-tools button').forEach(b=>b.onclick = ()=>{ cur = b.dataset.id; S.panel.querySelectorAll('.det-tools button').forEach(x=>x.setAttribute('aria-pressed', String(x===b)));
        const f = S.panel.querySelector('.gm-fb'); if(okTools.includes(cur)){ f.className = 'gm-fb ok'; f.textContent = 'Strumento giusto. Passalo sulla fascia gialla.'; } else { const m = WY[cur]||WHY; S.mistake(m); f.className = 'gm-fb bad'; f.textContent = m; } });
      const guide = w.dots(2200, '#ffd60a', LAB.state.mode==='verifica' ? .001 : .034), tapeL = w.dots(2400, COL.nastro, .05), fineL = w.dots(2400, COL.fine, .04), largoL = w.dots(2400, COL.largo, .06), foamL = w.dots(2400, COL.foam, .05), paperL = w.dots(2400, COL.carta, .055), warn = w.dots(500, '#ff3b30', .035);
      const inZ = [], out = []; const st = .03, pts = [];
      for(let a=-ext.u; a<=ext.u; a+=st) for(let b=-ext.v; b<=ext.v; b+=st){ const sp = w.surface(a, b); if(sp) pts.push({a, b, sp}); }
      let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; pts.forEach(q=>{ a0 = Math.min(a0,q.a); a1 = Math.max(a1,q.a); b0 = Math.min(b0,q.b); b1 = Math.max(b1,q.b); });
      pts.forEach(({a,b,sp})=>{ const t = (a-a0)/((a1-a0)||1), sN = (b-b0)/((b1-b0)||1);
        if(zone(t,sN)){ const g = guide.add(sp.point, sp.normal, .75), tp = tapeL.add(sp.point, sp.normal, 0), q = paperL.add(sp.point, sp.normal, 0), tf = fineL.add(sp.point, sp.normal, 0), tl = largoL.add(sp.point, sp.normal, 0), tm = foamL.add(sp.point, sp.normal, 0); if(g>=0 && tp>=0 && q>=0) inZ.push({p:sp.point, n:sp.normal, g, t:tp, q, f:tf, l:tl, m:tm, done:false}); }
        else if(((a/st)|0)%2===0 && ((b/st)|0)%2===0) out.push({p:sp.point, n:sp.normal, hit:false}); });
      const total = inZ.length || 1; let covered = 0, over = 0, fin = false, lastW = 0, last = null;
      S.setMove(h=>{
        if(last && last.distanceTo(h.point) < .006) return; last = h.point;
        if(!cur){ const n = performance.now(); if(n-lastW>1500){ lastW = n; LAB.errFlash('Scegli prima lo strumento nel pannello (🧰 Pannello).'); } return; }
        const ok = okTools.includes(cur);
        if(!ok){ const n = performance.now(); if(n-lastW>1800){ lastW = n; S.mistake(WY[cur]||WHY); } return; }
        const R = .05, L = ({carta:paperL, fine:fineL, largo:largoL, foam:foamL})[cur]||tapeL, key = ({carta:'q', fine:'f', largo:'l', foam:'m'})[cur]||'t';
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

    const CURVE = (t,s)=>!EDGE(t,s) && (t<.22||t>.78) && (s<.24||s>.76);
    const FESS = (t,s)=>!EDGE(t,s) && !CURVE(t,s) && (t<.16||t>.84);
    const TOPB2 = (t,s)=>TOPB(t,s) && !CURVE(t,s) && !FESS(t,s), BOTB2 = (t,s)=>BOTB(t,s) && !CURVE(t,s) && !FESS(t,s);
    const kit = ()=>G2.stepKit || {};
    const check = ()=>kit().pickStep({name:'Controllo finale', tip:'Prima di verniciare si <b>controlla tutto il lavoro</b>: un varco costa un\'intera ripassata.', q:'Prima di entrare in cabina, come controlli la mascheratura?', opts:[
      ['Passo il dito lungo i bordi: nastro ben premuto, nessun varco, carta fissata e senza pieghe', 1, 'Giusto: un bordo non premuto lascia entrare vernice e crea la riga di vernice sotto il nastro.'],
      ['Guardo solo da lontano: se sembra a posto, entro in cabina', 0, 'No: i varchi piccoli si vedono solo da vicino e dopo la verniciatura è tardi.'],
      ['Aggiungo altra carta sopra, anche dove non serve, per sicurezza', 0, 'No: troppa carta fa pieghe e peso; si controlla, non si copre a caso.'],
      ['Soffio con la pistola ad aria sui bordi per farli aderire', 0, 'No: l\'aria solleva il nastro e porta polvere sul pezzo.']]});
    const HANDLE = (t,s)=>!EDGE(t,s) && !CURVE(t,s) && !FESS(t,s) && t>.34 && t<.66 && s>.38 && s<.62;
    const RING = (t,s)=>!EDGE(t,s) && !CURVE(t,s) && !FESS(t,s) && (s<.24||s>.76) && t>=.16 && t<=.84;
    const steps = [clean,
      maskStep('Bordi e guarnizioni', 'Sui bordi dritti serve il <b>nastro di carta da 19-25 mm</b>: segue la linea e copre bene la guarnizione.', EDGE, ['nastro'], 'i bordi', {tools:['fine','nastro','largo','imballo'], why:{
        fine:'Il fine-line (3-6 mm) è per linee nitide e curve: su un bordo lungo e dritto non copre abbastanza.',
        largo:'Troppo largo: sul bordo non segue la linea e copre anche la zona da verniciare.',
        imballo:'Il nastro da imballo lascia colla e si stacca male dalla vernice.'}}),
      maskStep('Angoli e curve', 'Sugli angoli e sulle curve serve il <b>nastro fine-line 3-6 mm</b>: si piega senza fare pieghe e dà una linea netta.', CURVE, ['fine'], 'gli angoli', {tools:['fine','nastro','largo'], why:{
        nastro:'Il nastro da 19-25 mm sulle curve fa pieghe e lascia varchi: sugli angoli serve il fine-line.',
        largo:'Troppo largo: sulle curve si arriccia e non segue la forma.'}}),
      maskStep('Fessure e battute', 'Nelle fessure e nelle battute si usa il <b>nastro in gommapiuma</b>: sigilla e ammorbidisce la riga di vernice.', FESS, ['foam'], 'le fessure', {tools:['foam','nastro','imballo'], why:{
        nastro:'Il nastro piatto nelle fessure lascia una riga dura di vernice: serve la gommapiuma, che ammorbidisce il bordo.',
        imballo:'Il nastro da imballo lascia colla e non sigilla la fessura.'}})];
    steps.push(maskStep('Maniglia, serratura e logo', 'Maniglia, serratura e logo si mascherano con il <b>nastro fine-line 3-6 mm</b>, seguendo il contorno: lasciarli scoperti li sporca di vernice.', HANDLE, ['fine'], 'maniglia e dettagli', {tools:['fine','nastro','largo','imballo'], why:{
      nastro:'Il nastro da 19-25 mm sul contorno di un dettaglio piccolo fa pieghe e lascia varchi.',
      largo:'Troppo largo: copre anche la zona da verniciare attorno alla maniglia.',
      imballo:'Il nastro da imballo lascia colla sulla maniglia e sulla vernice.'}}));
    steps.push(maskStep('Carta di protezione', 'Dopo i bordi si stende la <b>carta da mascheratura</b>: copre la fascia vicina al pezzo, così la nebbia di vernice non la sporca.', RING, ['carta'], 'la fascia vicina', {tools:['carta','giornale','imballo','nastro'], why:{
      giornale:'Il giornale lascia inchiostro e lascia passare la vernice: serve carta da mascheratura.',
      imballo:'Il nastro da imballo non è carta e lascia colla sulla vernice.',
      nastro:'Il nastro da solo non basta per le superfici: serve la carta, fissata con il nastro.'}}));
    steps.push(maskStep('Fissa la carta', 'La carta si <b>fissa con nastro 19-25 mm</b> su tutto il bordo, senza lasciare varchi: se si alza, la vernice ci passa sotto.', RING, ['nastro'], 'la carta', {tools:['nastro','fine','largo','imballo'], why:{
      fine:'Il fine-line è troppo stretto per tenere ferma la carta.',
      largo:'Il nastro largo copre troppo e ostacola la linea di verniciatura.',
      imballo:'Il nastro da imballo lascia colla e si stacca male.'}}));
    if(lvl>=1) steps.push(maskStep(lvl===1 ? 'Pannelli vicini' : 'Vetri', lvl===1 ? 'Copri la fascia vicina con <b>carta fissata con nastro largo 36-48 mm</b>: la vernice nebulizzata non deve sporcarla.' : 'Copri i <b>vetri</b> con carta fissata con nastro largo.', TOPB2, ['carta','largo'], lvl===1 ? 'il pannello vicino' : 'i vetri', {tools:['carta','largo','fine','giornale'], why:{
      fine:'Il fine-line è troppo stretto: per le grandi superfici servono carta e nastro largo.',
      giornale:'Il giornale lascia inchiostro e lascia passare la vernice.'}}));
    if(lvl>=2) steps.push(maskStep('Soglia, cerchi e gomme', 'Proteggi la parte bassa: <b>soglia, cerchi e gomme</b>, con carta e nastro largo.', BOTB2, ['carta','largo'], 'la parte bassa', {tools:['carta','largo','fine','giornale'], why:{
      fine:'Il fine-line è troppo stretto per proteggere cerchi e gomme.',
      giornale:'Il giornale lascia inchiostro e lascia passare la vernice.'}}));
    steps.push(check());
    steps.push(removeStep);

    return G2.shell(cx, {pool:'mascheratura', nq:6, title:LAB.viewer3d.heroName(part), sub:'Mascheratura · '+lvInfo.n, workLabel:'🟨 Maschera', part, zoom:1, clip:CLIP[part0]||null,
      also: part0==='door' ? ['handle'+(part.endsWith('_l')?'_l':'')] : part0==='rdoor' ? ['rhandle'+(part.endsWith('_l')?'_l':'')] : [], steps, paint:{...cx.paint},
      onFinish:(stars)=>{ hooks && hooks.save && hooks.save(stars); }, again:()=>hooks && hooks.again && hooks.again()});
  };
})();
