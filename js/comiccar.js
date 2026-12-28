/* ===== AUTO A FUMETTO della schermata iniziale: si rovina a poco a poco, il dito la ripara, poi di nuovo =====
   LAB.comicCar(host) -> {destroy()}. SVG disegnato a mano: corpo arancio, contorni neri spessi, retino a puntini. */
(function(){
  const LAB = window.LAB;
  const OUT = 'stroke="#0b0d11" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
  const wheel = (cx,id)=>'<g id="'+id+'"><circle cx="'+cx+'" cy="178" r="41" fill="#0b0d11"/>'+
    '<g class="cc-spin"><circle cx="'+cx+'" cy="178" r="34" fill="#232832" '+OUT+'/><circle cx="'+cx+'" cy="178" r="21" fill="#d5dae2" '+OUT.replace('5','4')+'/>'+
    [0,72,144,216,288].map(a=>'<line x1="'+cx+'" y1="178" x2="'+(cx+19*Math.cos(a*Math.PI/180))+'" y2="'+(178+19*Math.sin(a*Math.PI/180))+'" stroke="#0b0d11" stroke-width="4" stroke-linecap="round"/>').join('')+
    '<circle cx="'+cx+'" cy="178" r="6" fill="#0b0d11"/></g></g>';
  const SVG =
  '<svg class="cc-svg" viewBox="0 0 520 270" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Auto a fumetto che si rovina e si ripara">'+
  '<defs><pattern id="cc-dots" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="4.5" cy="4.5" r="1.9" fill="#00000040"/></pattern>'+
  '<linearGradient id="cc-shine" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'+
  '<clipPath id="cc-clip"><path d="M30 168 L30 138 Q30 120 52 116 L128 106 L168 74 Q182 60 205 58 L330 58 Q352 58 366 72 L398 104 L458 114 Q486 120 488 142 L488 168 Q488 178 478 178 L40 178 Q30 178 30 168 Z"/></clipPath></defs>'+
  '<ellipse cx="260" cy="226" rx="236" ry="14" fill="#000" opacity=".45"/>'+
  '<g id="cc-car">'+
    wheel(130,'cc-w1')+wheel(390,'cc-w2')+
    '<g id="cc-spoiler"><path d="M30 114 L22 92 L84 90 L86 106 Z" fill="#cfd5de" '+OUT+'/></g>'+
    '<g id="cc-body"><path d="M30 168 L30 138 Q30 120 52 116 L128 106 L168 74 Q182 60 205 58 L330 58 Q352 58 366 72 L398 104 L458 114 Q486 120 488 142 L488 168 Q488 178 478 178 L40 178 Q30 178 30 168 Z" fill="#ff6a13" '+OUT+'/>'+
      '<g clip-path="url(#cc-clip)"><rect x="20" y="120" width="480" height="60" fill="url(#cc-dots)"/><path d="M30 150 L488 150" stroke="#fff" stroke-width="9" opacity=".9"/></g>'+
      '<path d="M168 74 Q182 60 205 58 L330 58" fill="none" stroke="#fff" stroke-width="4" opacity=".55" stroke-linecap="round"/>'+
      '<path d="M170 102 L198 74 Q204 68 214 68 L262 68 L262 102 Z" fill="#9fc3dc" '+OUT.replace('5','4')+'/>'+
      '<path d="M272 68 L324 68 Q336 68 344 78 L372 102 L272 102 Z" fill="#9fc3dc" '+OUT.replace('5','4')+'/>'+
      '<path d="M200 76 L216 70 M285 76 L300 70" stroke="#fff" stroke-width="5" opacity=".7" stroke-linecap="round"/>'+
      '<path d="M162 104 L162 166 M268 104 L268 166 M380 104 L380 166" stroke="#0b0d11" stroke-width="3.5" fill="none"/>'+
      '<rect x="282" y="118" width="26" height="8" rx="4" fill="#0b0d11"/>'+
      '<path d="M344 70 L362 56 L376 60 L368 74 Z" fill="#ff6a13" '+OUT.replace('5','4')+'/>'+
    '</g>'+
    '<g id="cc-hood"><path d="M366 98 L398 104 L458 114 Q474 116 480 126 L480 136 L366 136 Z" fill="#ff6a13" '+OUT+'/><path d="M392 112 L452 120" stroke="#fff" stroke-width="4" opacity=".6" stroke-linecap="round"/></g>'+
    '<g id="cc-lamp"><path d="M452 124 L482 128 L482 142 L452 140 Z" fill="#fff6c8" '+OUT.replace('5','4')+'/></g>'+
    '<g id="cc-bumF"><path d="M472 144 Q494 146 494 160 L494 170 Q494 178 484 178 L466 178 L466 144 Z" fill="#2b313c" '+OUT+'/></g>'+
    '<g id="cc-bumR"><path d="M24 132 L46 128 L46 176 L28 176 Q22 176 22 168 L22 140 Z" fill="#2b313c" '+OUT+'/><rect x="26" y="136" width="14" height="12" rx="3" fill="#ff2e3a" stroke="#0b0d11" stroke-width="3"/></g>'+
    /* danni */
    '<g id="cc-d1" class="cc-dmg"><path d="M176 128 l22 -8 l-6 12 l26 -4 M180 142 l34 -6 M300 136 l26 -10 l-4 12 l22 -6" fill="none" stroke="#0b0d11" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'+
      '<path d="M404 132 l10 -14 l6 10 l12 -8 l-2 16 l10 4 l-14 8 l2 12 l-12 -8 l-8 10 l-2 -14 l-12 -2 l12 -8 z" fill="#8a2d00" '+OUT.replace('5','3')+'/></g>'+
    '<g id="cc-d2" class="cc-dmg"><path d="M408 108 l16 -4 l-4 10 l20 2 l-14 8 l10 6 l-20 -2 l-4 10 l-8 -10 l-14 0 l10 -8 z" fill="#8a2d00" '+OUT.replace('5','3')+'/><path d="M458 128 l10 6 l-8 4 l10 6" fill="none" stroke="#0b0d11" stroke-width="3.5" stroke-linecap="round"/></g>'+
    '<g id="cc-d3" class="cc-dmg"><path d="M312 70 l10 14 l-8 4 l14 12 M312 70 l-12 12 l10 4 M322 84 l16 -2" fill="none" stroke="#0b0d11" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M214 72 l10 14 l-8 6 l14 8" fill="none" stroke="#0b0d11" stroke-width="3.5" stroke-linecap="round"/></g>'+
    '<g id="cc-d4" class="cc-dmg"><path d="M184 118 l30 -6 l-4 16 l24 -2 l-8 22 l18 6 l-30 6 l-2 -14 l-24 4 l10 -14 z" fill="#8a2d00" '+OUT.replace('5','3')+'/><path d="M66 134 l14 -6 l-2 12 l16 2 l-18 10 l4 10" fill="none" stroke="#0b0d11" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>'+
    '<g id="cc-fire" class="cc-dmg"><path d="M392 100 q-14 -30 4 -46 q2 16 12 22 q2 -20 18 -30 q0 24 12 36 z" fill="#ffd60a" '+OUT.replace('5','3')+' class="cc-fl"/><path d="M400 100 q-6 -16 4 -26 q4 10 12 14 q8 -8 10 -18 q10 18 2 30 z" fill="#ff3b1f" class="cc-fl2"/></g>'+
    '<g id="cc-smoke">'+[0,1,2,3,4].map(i=>'<circle class="cc-sm" style="animation-delay:'+(i*.55)+'s" cx="'+(405+i*9)+'" cy="96" r="'+(14+i*2)+'" fill="#3a404b" stroke="#0b0d11" stroke-width="3"/>').join('')+'</g>'+
    '<rect id="cc-sweep" x="-220" y="40" width="130" height="160" fill="url(#cc-shine)" transform="skewX(-20)" opacity="0"/>'+
  '</g></svg>';

  const WORDS = ['CRASH!','BOOM!','CRUNCH!','SMASH!','BANG!','KRAK!'];
  LAB.comicCar = function(host){
    host.innerHTML = '<div class="cc-box">'+SVG+'<div class="cc-fx"></div><div class="cc-hint" hidden>👆 PASSA IL DITO SULL\'AUTO PER RIPARARLA</div></div>';
    const box = host.querySelector('.cc-box'), fx = host.querySelector('.cc-fx'), hint = host.querySelector('.cc-hint'), svg = host.querySelector('svg');
    const $ = id=>svg.querySelector('#'+id);
    const car = $('cc-car');
    let stage = 0, shown = 0, prog = 0, alive = true, timers = [], busy = false;
    const T = (fn,ms)=>{ const t = setTimeout(()=>{ if(alive) fn(); }, ms); timers.push(t); return t; };
    const MAX = 5;
    /* aspetto per livello di danno "mostrato" 0..5 */
    function apply(n){
      shown = n;
      [1,2,3,4].forEach(i=>$('cc-d'+i).style.opacity = n>=i ? 1 : 0);
      $('cc-fire').style.opacity = n>=5 ? 1 : 0;
      $('cc-smoke').style.opacity = n>=3 ? 1 : 0;
      $('cc-hood').style.transform = n>=5 ? 'rotate(-17deg)' : n>=2 ? 'rotate(-7deg)' : 'none';
      $('cc-hood').style.transformOrigin = '366px 104px';
      $('cc-bumF').style.transform = n>=5 ? 'translate(10px,14px) rotate(26deg)' : n>=3 ? 'rotate(13deg)' : 'none';
      $('cc-bumF').style.transformOrigin = '470px 150px';
      $('cc-bumR').style.transform = n>=4 ? 'translate(-4px,8px) rotate(-12deg)' : 'none';
      $('cc-bumR').style.transformOrigin = '40px 150px';
      $('cc-spoiler').style.transform = n>=4 ? 'rotate(-22deg) translate(-4px,6px)' : 'none';
      $('cc-spoiler').style.transformOrigin = '60px 108px';
      $('cc-lamp').style.opacity = n>=2 ? .35 : 1;
      $('cc-w2').style.transform = n>=5 ? 'translate(0,5px)' : 'none';
      $('cc-w1').style.transform = n>=4 ? 'translate(-2px,-8px) rotate(-8deg)' : 'none';
      $('cc-w1').style.transformOrigin = '130px 178px';
      car.style.transform = n>=5 ? 'rotate(2.2deg)' : n>=3 ? 'rotate(.8deg)' : 'none';
      car.style.transformOrigin = '260px 200px';
      svg.classList.toggle('cc-wreck', n>=3);
    }
    function boom(txt, x, y, cls){
      const b = document.createElement('div'); b.className = 'cc-boom '+(cls||''); b.style.left = x+'%'; b.style.top = y+'%';
      b.innerHTML = '<svg viewBox="0 0 160 120"><polygon points="80,2 96,30 128,12 122,44 158,50 128,70 150,100 112,92 100,118 80,94 58,116 52,88 12,102 34,70 2,52 38,42 30,10 62,28" fill="'+(cls==='good'?'#ffffff':'#ffd60a')+'" stroke="#0b0d11" stroke-width="5" stroke-linejoin="round"/></svg><b>'+txt+'</b>';
      fx.appendChild(b); setTimeout(()=>b.remove(), 1400);
    }
    function hit(){
      stage++; apply(stage); car.classList.remove('cc-shake'); void car.getBoundingClientRect(); car.classList.add('cc-shake');
      boom(WORDS[Math.floor(Math.random()*WORDS.length)], 14+Math.random()*52, 6+Math.random()*26);
      if(stage>=3) hint.hidden = false;
      if(stage<MAX) T(hit, 1500); else { busy = false; }
    }
    function startDamage(){ stage = 0; prog = 0; busy = true; apply(0); hint.hidden = true; T(hit, 1100); }
    function repaired(){
      stage = 0; prog = 0; apply(0); hint.hidden = true; busy = true;
      boom('NUOVA!', 26, 14, 'good');
      const sw = $('cc-sweep'); sw.style.transition = 'none'; sw.style.opacity = 1; sw.style.transform = 'skewX(-20deg) translateX(0)'; void sw.getBoundingClientRect(); sw.style.transition = 'transform .9s ease-in, opacity .9s'; sw.style.transform = 'skewX(-20deg) translateX(820px)'; T(()=>{ sw.style.opacity = 0; }, 900);
      for(let i=0;i<9;i++) spark(10+Math.random()*80, 10+Math.random()*70);
      T(startDamage, 3200);
    }
    function spark(px, py){ const s = document.createElement('i'); s.className = 'cc-spark'; s.textContent = '✦'; s.style.left = px+'%'; s.style.top = py+'%'; s.style.fontSize = (10+Math.random()*16)+'px'; fx.appendChild(s); setTimeout(()=>s.remove(), 700); }

    /* il dito: ogni tratto sull'auto ripara un po' */
    let last = null, acc = 0;
    const NEED = 2.4;   // lunghezze dell'auto da percorrere col dito
    function move(e){
      const r = box.getBoundingClientRect(), x = e.clientX, y = e.clientY;
      if(last && stage>=1 && !busyRepair){
        const d = Math.hypot(x-last.x, y-last.y) / r.width;
        if(x>=r.left && x<=r.right && y>=r.top && y<=r.bottom){
          if(!e.buttons && e.pointerType==='mouse'){ last = {x,y}; return; }
          acc += d; prog = Math.min(1, acc/NEED); spark((x-r.left)/r.width*100, (y-r.top)/r.height*100);
          const n = Math.ceil(stage*(1-prog)); if(n!==shown) apply(n);
          if(prog>=1){ busyRepair = true; timers.forEach(clearTimeout); timers = []; repaired(); busyRepair = false; acc = 0; }
        }
      }
      last = {x,y};
    }
    let busyRepair = false;
    box.addEventListener('pointerdown', e=>{ last = {x:e.clientX, y:e.clientY}; try{ box.setPointerCapture(e.pointerId); }catch(_){} });
    box.addEventListener('pointermove', move);
    box.addEventListener('pointerup', ()=>{ last = null; });
    box.addEventListener('pointercancel', ()=>{ last = null; });
    box.addEventListener('pointerenter', e=>{ if(e.pointerType==='mouse') last = {x:e.clientX, y:e.clientY}; });
    /* se si smette a metà, l'auto resta rovinata a quel punto; riprendendo, si continua */
    apply(0); T(startDamage, 900);
    return {destroy(){ alive = false; timers.forEach(clearTimeout); host.innerHTML = ''; }};
  };
})();
