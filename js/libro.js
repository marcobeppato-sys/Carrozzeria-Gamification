/* ===== LIBRO DI DIDATTICA SFOGLIABILE =====
   LAB.libro.mount(host, {station}) → {unmount}. Senza «station» mostra tutto il libro.
   Pagine: LAB.libroData.pagesOf(station). Le parole evidenziate (.kw) aprono un pannello con l'elenco; toccando una voce si legge la scheda.
   Girare pagina: pulsanti, frecce da tastiera, trascinamento del dito o del mouse. Con «riduci movimento» il foglio cambia senza animazione. */
(function(){
  const LAB = window.LAB, D = LAB.libroData;
  const still = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const ICON = '<svg viewBox="0 0 24 24" class="ico-s" aria-hidden="true"><path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1z M12 6v13"/></svg>';

  const IC = new Set(['guanti','occhiali','ffp','carboni','otoprotettori','scarpe','tuta','smontaggio','lattoneria','levabolli','cristalli','carteggiatura','incartamento','verniciatura','info','stella']);
  function mount(host, opts){
    opts = opts||{};
    if(LAB.state.libro && LAB.state.libro.unmount) LAB.state.libro.unmount();
    const pages = D.pagesOf(opts.station), N = pages.length;
    const stLabel = id => LAB.stations[id] ? LAB.stations[id].short : id;
    const root = LAB.el('section','libro');
    if(opts.station) root.dataset.st = opts.station;
    root.setAttribute('aria-label','Libro di didattica');
    root.innerHTML =
      '<div class="lb-bar"><div class="lb-chips" role="group" aria-label="Capitoli"></div></div>'+
      '<div class="lb-stage">'+
        '<button type="button" class="lb-nav prev" aria-label="Pagina precedente"><span aria-hidden="true">‹</span></button>'+
        '<div class="lb-book" tabindex="0" aria-roledescription="libro" aria-label="Pagine del libro: usa le frecce per girare pagina"><div class="lb-leaves"></div></div>'+
        '<button type="button" class="lb-nav next" aria-label="Pagina successiva"><span aria-hidden="true">›</span></button>'+
      '</div>'+
      '<div class="lb-foot"><span class="lb-count" aria-live="polite"></span><div class="lb-dots" aria-hidden="true"></div></div>'+
      '<aside class="lb-sheet" aria-hidden="true"></aside>';
    host.appendChild(root);
    const q = s => root.querySelector(s);
    const leavesEl = q('.lb-leaves'), chips = q('.lb-chips'), count = q('.lb-count'), dots = q('.lb-dots'), sheet = q('.lb-sheet');
    const prev = q('.prev'), next = q('.next');

    /* ---- fogli ---- */
    const leaves = pages.map((p,i)=>{
      const l = LAB.el('article','lb-leaf');
      l.style.zIndex = N-i; l.dataset.i = i; l.dataset.st = p.st||'';
      l.innerHTML = '<div class="lb-face">'+
        '<header class="lb-head"><span class="lb-ch">'+esc(opts.station ? p.chapter : stLabel(p.st)+' · '+p.chapter)+'</span><span class="lb-pn">'+(i+1)+' / '+N+'</span></header>'+
        '<div class="lb-body"><figure class="lb-fig"><div class="lb-art"></div><figcaption>'+esc(p.cap||'')+'</figcaption></figure>'+
        '<div class="lb-txt"><h3>'+esc(p.t)+'</h3>'+p.html+'</div></div>'+
        '<footer class="lb-src"><span class="lb-badge'+(/Approfondimento/.test(p.src)?' extra':'')+'">'+esc(p.src||'')+'</span></footer>'+
        '</div><div class="lb-shade"></div>';
      leavesEl.appendChild(l); return l;
    });
    const art = new Set();
    function fillArt(i){   // l'illustrazione si crea quando il foglio sta per essere visto; una foto in img/libro/<id>.jpg la sostituisce
      if(i<0 || i>=N || art.has(i)) return; art.add(i);
      const box = leaves[i].querySelector('.lb-art');
      box.innerHTML = LAB.libroFig(pages[i].fig);
      const img = new Image(); img.alt = esc(pages[i].cap||''); img.className = 'lb-photo';
      img.onload = ()=>box.appendChild(img); img.src = 'img/libro/'+pages[i].fig+'.jpg';
    }

    /* ---- capitoli e puntini ---- */
    const chapters = []; pages.forEach((p,i)=>{ const key = (p.st||'')+'|'+p.chapter; if(!chapters.length || chapters[chapters.length-1].key!==key) chapters.push({key, t:p.chapter, st:p.st, first:i}); });
    chips.innerHTML = chapters.map((c,k)=>'<button type="button" class="lb-chip" data-k="'+k+'">'+esc(opts.station ? c.t : stLabel(c.st)+': '+c.t)+'</button>').join('');
    dots.innerHTML = pages.map((_,i)=>'<i data-i="'+i+'"></i>').join('');

    let cur = 0, busy = false;
    function paint(){
      const ci = chapters.reduce((a,c,k)=>c.first<=cur?k:a, 0);
      chips.querySelectorAll('.lb-chip').forEach((b,k)=>{ b.classList.toggle('on', k===ci); b.setAttribute('aria-pressed', String(k===ci)); });
      dots.querySelectorAll('i').forEach((d,i)=>d.classList.toggle('on', i===cur));
      count.textContent = 'Pagina '+(cur+1)+' di '+N+' · '+pages[cur].t;
      prev.disabled = cur===0; next.disabled = cur===N-1;
      leaves.forEach((l,i)=>{ l.setAttribute('aria-hidden', String(i!==cur)); l.inert = i!==cur; });
      fillArt(cur); fillArt(cur+1); fillArt(cur-1);
      const cs = chips.querySelector('.on'); if(cs && cs.scrollIntoView) { try{ chips.scrollTo({left:cs.offsetLeft-20, behavior:still()?'auto':'smooth'}); }catch(e){} }
    }
    function turn(dir, quick){
      if(busy || (dir>0 && cur>=N-1) || (dir<0 && cur<=0)) return;
      const leaf = dir>0 ? leaves[cur] : leaves[cur-1], under = dir>0 ? leaves[cur+1] : leaves[cur];
      if(dir<0) leaf.classList.remove('gone');
      cur += dir; paint();
      if(still() || quick){ if(dir>0) leaf.classList.add('gone'); return; }
      busy = true;
      const a = dir>0 ? [0,-100] : [-100,0];
      const ease = 'cubic-bezier(.45,.05,.25,1)', dur = 720;
      const sh = leaf.querySelector('.lb-shade'), ush = under && under.querySelector('.lb-shade');
      const run = (el, frames) => el.animate(frames, {duration:dur, easing:ease, fill:'both'});
      const anim = run(leaf, [{transform:'rotateY('+a[0]+'deg)'},{transform:'rotateY('+(a[0]+a[1])/2+'deg)', offset:.5},{transform:'rotateY('+a[1]+'deg)'}]);
      run(sh, dir>0 ? [{opacity:0},{opacity:.55}] : [{opacity:.55},{opacity:0}]);
      if(ush) run(ush, dir>0 ? [{opacity:.45},{opacity:0}] : [{opacity:0},{opacity:.45}]);
      anim.onfinish = ()=>{ busy = false; if(dir>0) leaf.classList.add('gone'); [anim].forEach(x=>x.cancel()); leaf.getAnimations().forEach(x=>x.cancel()); [sh,ush].forEach(e=>e&&e.getAnimations().forEach(x=>x.cancel())); };
    }
    function go(i){
      i = Math.max(0, Math.min(N-1, i));
      if(i===cur) return;
      const dir = i>cur ? 1 : -1;
      if(Math.abs(i-cur)>1){   // salto: i fogli in mezzo cambiano subito, l'ultimo si gira
        if(dir>0){ for(let k=cur;k<i-1;k++) leaves[k].classList.add('gone'); cur = i-1; }
        else { for(let k=cur-1;k>=i+1;k--) leaves[k].classList.remove('gone'); cur = i+1; }
        paint();
      }
      turn(dir);
    }
    prev.onclick = ()=>turn(-1); next.onclick = ()=>turn(1);
    chips.onclick = e=>{ const b = e.target.closest('.lb-chip'); if(b) go(chapters[+b.dataset.k].first); };

    /* ---- trascinamento ---- */
    let sx = null, sy = 0;
    const book = q('.lb-book');
    book.addEventListener('pointerdown', e=>{ if(e.target.closest('.kw,a,button')) { sx = null; return; } sx = e.clientX; sy = e.clientY; });
    book.addEventListener('pointerup', e=>{ if(sx==null) return; const dx = e.clientX-sx, dy = e.clientY-sy; sx = null; if(Math.abs(dx)>70 && Math.abs(dy)<70) turn(dx<0?1:-1); });
    book.addEventListener('pointercancel', ()=>{ sx = null; });

    /* ---- tastiera ---- */
    const onKey = e=>{
      if(!root.isConnected || document.querySelector('.modalbg') || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target||{}).tagName||'')) return;
      if(e.key==='Escape' && sheet.classList.contains('open')){ closeKw(); e.preventDefault(); return; }
      if(sheet.classList.contains('open')) return;
      if(e.key==='ArrowRight' || e.key==='PageDown'){ turn(1); e.preventDefault(); }
      else if(e.key==='ArrowLeft' || e.key==='PageUp'){ turn(-1); e.preventDefault(); }
      else if(e.key==='Home'){ go(0); } else if(e.key==='End'){ go(N-1); }
    };
    document.addEventListener('keydown', onKey);

    /* ---- parole chiave ---- */
    let kwNow = null, kwOpener = null;
    const rows = r => '<dl class="kws-rows">'+r.map(x=>'<div><dt>'+esc(x[0])+'</dt><dd>'+x[1]+'</dd></div>').join('')+'</dl>';
    const links = s => s && s.length ? '<div class="kws-src"><h5>Per approfondire</h5><ul>'+s.map(x=>'<li><a href="'+x[1]+'" target="_blank" rel="noopener">'+esc(x[0])+' <span aria-hidden="true">↗</span></a></li>').join('')+'</ul></div>' : '';
    function showKw(k, idx){
      const d = D.kw[k]; if(!d) return;
      kwNow = {k, idx};
      const items = typeof d.items==='function' ? d.items() : d.items;
      let h = '<div class="kws-head">'+(idx!=null ? '<button type="button" class="kws-back" aria-label="Torna all\'elenco">‹ Elenco</button>' : '<span class="kws-ic">'+LAB.icon(IC.has(d.icon)?d.icon:'info')+'</span>')+
        '<h4>'+esc(idx!=null ? items[idx].n : d.t)+'</h4><button type="button" class="kws-x" aria-label="Chiudi">✕</button></div><div class="kws-body">';
      if(idx!=null){
        const it = items[idx]; h += (it.tag ? '<p class="kws-tag">'+esc(it.tag)+'</p>' : '')+rows(it.rows)+
          '<button type="button" class="kws-next btn" '+(idx+1>=items.length?'hidden':'')+'>Voce successiva ›</button>';
      } else if(d.info){ h += '<div class="kws-info">'+d.info+'</div>'+links(d.src); }
      else {
        h += (d.intro ? '<p class="kws-intro">'+d.intro+'</p>' : '')+'<ul class="kws-list">'+items.map((it,i)=>'<li><button type="button" class="kws-item" data-i="'+i+'"><b>'+esc(it.n)+'</b>'+(it.tag?'<span>'+esc(it.tag)+'</span>':'')+'<i aria-hidden="true">›</i></button></li>').join('')+'</ul>'+links(d.src);
      }
      sheet.innerHTML = h+'</div>';
      sheet.classList.add('open'); sheet.setAttribute('aria-hidden','false'); root.classList.add('kwopen');
      sheet.querySelector('.kws-body').scrollTop = 0;
      const f = sheet.querySelector(idx!=null ? '.kws-back' : '.kws-item, .kws-x'); if(f) f.focus({preventScroll:true});
    }
    function closeKw(){ sheet.classList.remove('open'); sheet.setAttribute('aria-hidden','true'); root.classList.remove('kwopen'); kwNow = null; if(kwOpener && kwOpener.isConnected) kwOpener.focus({preventScroll:true}); }
    root.addEventListener('click', e=>{
      const kw = e.target.closest('.kw'); if(kw){ kwOpener = kw; showKw(kw.dataset.k); return; }
      if(!sheet.contains(e.target)) { if(sheet.classList.contains('open') && !e.target.closest('.lb-nav,.lb-chip')) closeKw(); return; }
      if(e.target.closest('.kws-x')) return closeKw();
      if(e.target.closest('.kws-back')) return showKw(kwNow.k);
      const it = e.target.closest('.kws-item'); if(it) return showKw(kwNow.k, +it.dataset.i);
      if(e.target.closest('.kws-next')) return showKw(kwNow.k, kwNow.idx+1);
    });

    paint();
    const api = { unmount(){ document.removeEventListener('keydown', onKey); root.remove(); if(LAB.state.libro===api) LAB.state.libro = null; }, go };
    LAB.state.libro = api;
    return api;
  }

  LAB.libro = {mount};

  /* strumento nella home: tutto il libro, con filtro per postazione */
  LAB.tools.add('libro', {name:'Libro di didattica', icon:'smontaggio', text:'Sfoglia il libro di riferimento: capitoli, parole chiave e schede.',
    render(box, arg){
      const wrap = LAB.el('div','lbtool');
      const filt = LAB.el('div','lb-filter'); filt.setAttribute('role','group'); filt.setAttribute('aria-label','Postazione');
      const hold = LAB.el('div','lb-hold');
      const opts = [['', 'Tutto il libro']].concat(D.order.map(id=>[id, LAB.stations[id].num+'. '+LAB.stations[id].short]));
      let cur = null;
      const show = id => { filt.querySelectorAll('button').forEach(b=>{ const on = b.dataset.s===id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
        if(cur) cur.unmount(); hold.innerHTML = ''; cur = mount(hold, id ? {station:id} : {}); };
      filt.innerHTML = opts.map(o=>'<button type="button" class="tbtn" data-s="'+o[0]+'">'+esc(o[1])+'</button>').join('');
      filt.onclick = e=>{ const b = e.target.closest('button'); if(b) show(b.dataset.s); };
      wrap.appendChild(filt); wrap.appendChild(hold); box.appendChild(wrap);
      show(typeof arg==='string' ? arg : '');
    }});
  LAB.libroIcon = ICON;
})();
