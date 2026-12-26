/* ===== ILLUSTRAZIONI DEL LIBRO =====
   Immagini disegnate in vettoriale con luci, ombre e riflessi, nello stile di una foto da studio (sfondo chiaro, oggetto in primo piano).
   Nessuna immagine esterna. Se in img/libro/<id>.jpg c'è una foto vera con lo stesso nome della figura, il libro usa quella.
   LAB.libroArt[id](prefisso) → stringa SVG. Gli id interni usano il prefisso per non scontrarsi tra figure. */
(function(){
  const LAB = window.LAB, ART = LAB.libroArt = {};
  let uid = 0;

  /* gradiente lineare: stops [[offset,colore],...], dir 'v' o 'h' */
  const lg = (id, stops, dir) => '<linearGradient id="'+id+'" '+(dir==='h'?'x1="0" y1="0" x2="1" y2="0"':'x1="0" y1="0" x2="0" y2="1"')+'>'+stops.map(s=>'<stop offset="'+s[0]+'" stop-color="'+s[1]+'"/>').join('')+'</linearGradient>';
  const shade = (id, c1, c2, c3, dir) => lg(id, [[0,c1],[.5,c2],[1,c3]], dir);

  function defs(P){
    return '<defs>'+
      lg(P+'bg', [[0,'#f4f7fa'],[.62,'#dfe5ec'],[1,'#c3ccd6']])+
      '<radialGradient id="'+P+'vig" cx=".5" cy=".42" r=".75"><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#7c8896" stop-opacity=".38"/></radialGradient>'+
      lg(P+'floor', [[0,'#cfd6de'],[1,'#aab4c0']])+
      lg(P+'metal', [[0,'#fbfcfd'],[.28,'#a9b2bc'],[.5,'#eef1f4'],[.74,'#7c8691'],[1,'#d3d9df']], 'h')+
      lg(P+'metalv', [[0,'#fbfcfd'],[.3,'#b3bbc4'],[.52,'#eef1f4'],[.78,'#808a95'],[1,'#c8cfd6']])+
      lg(P+'steel', [[0,'#8e98a3'],[.5,'#4a535d'],[1,'#242a31']])+
      lg(P+'rubber', [[0,'#4a4f55'],[1,'#121417']])+
      shade(P+'red','#ff6d5f','#cf281f','#7c120d')+shade(P+'blue','#5aa2ee','#1f62b5','#103a73')+
      shade(P+'yellow','#ffe26b','#f2b705','#b07d00')+shade(P+'green','#6fdc9a','#1f9b5b','#0f5e36')+
      shade(P+'orange','#ffa860','#f2690f','#a53f00')+shade(P+'grey','#eceff2','#b4bcc5','#7a858f')+
      shade(P+'paper','#ffffff','#f3efe6','#d9d3c4')+shade(P+'glass','#dff1ff','#8ec4ec','#3b7fb5')+
      shade(P+'car','#8fa2b8','#5d7089','#33415a')+shade(P+'steelh','#d9dee3','#8b95a0','#59636d','h')+
      '<filter id="'+P+'blur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>'+
      '<filter id="'+P+'soft"><feGaussianBlur stdDeviation="1.6"/></filter>'+
    '</defs>';
  }
  /* sfondo da studio con pavimento e ombra morbida; floorY = linea del pavimento */
  function stage(P, floorY){
    floorY = floorY||330;
    return '<rect width="640" height="440" fill="url(#'+P+'bg)"/><rect y="'+floorY+'" width="640" height="'+(440-floorY)+'" fill="url(#'+P+'floor)" opacity=".75"/>'+
      '<rect width="640" height="440" fill="url(#'+P+'vig)"/>';
  }
  const shadow = (P,x,y,rx,ry,o) => '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="#1b2430" opacity="'+(o||.38)+'" filter="url(#'+P+'blur)"/>';
  const T = (x,y,t,o) => '<text x="'+x+'" y="'+y+'" font-family="Barlow,Arial,sans-serif" font-weight="800" font-size="'+((o&&o.s)||18)+'" fill="'+((o&&o.c)||'#1c2530')+'" text-anchor="'+((o&&o.a)||'middle')+'"'+(o&&o.x?' '+o.x:'')+'>'+t+'</text>';
  const tag = (x,y,t,c) => '<g><rect x="'+(x-t.length*5.6-12)+'" y="'+(y-19)+'" width="'+(t.length*11.2+24)+'" height="30" rx="15" fill="'+(c||'#1c2530')+'"/>'+T(x,y+2,t,{s:16,c:'#fff'})+'</g>';
  const arrow = (x1,y1,x2,y2,c) => { const a = Math.atan2(y2-y1,x2-x1), l = 13; return '<g stroke="'+(c||'#f2690f')+'" fill="'+(c||'#f2690f')+'" stroke-width="5" stroke-linecap="round"><line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"/><path stroke-width="1" d="M'+x2+' '+y2+' L'+(x2-l*Math.cos(a-.5))+' '+(y2-l*Math.sin(a-.5))+' L'+(x2-l*Math.cos(a+.5))+' '+(y2-l*Math.sin(a+.5))+' Z"/></g>'; };
  const hi = (d, w) => '<path d="'+d+'" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="'+(w||3)+'" stroke-linecap="round"/>';
  const wrap = (body) => P => '<svg viewBox="0 0 640 440" xmlns="http://www.w3.org/2000/svg" role="img" preserveAspectRatio="xMidYMid slice">'+defs(P)+body(P)+'</svg>';

  /* auto vista di lato (muso a destra), occupa circa 600×200 in coordinate locali */
  function car(P, x, y, s, o){
    o = o||{};
    const body = o.body || 'url(#'+P+'car)';
    return '<g transform="translate('+x+' '+y+') scale('+s+')">'+
      '<ellipse cx="300" cy="206" rx="285" ry="13" fill="#1b2430" opacity=".35" filter="url(#'+P+'blur)"/>'+
      '<path d="M18 168C18 146 34 138 66 132L146 120C176 84 214 62 266 60L372 60C412 62 442 86 464 118L548 128C576 132 586 146 586 166L586 184L18 184Z" fill="'+body+'"/>'+
      '<path d="M156 118C182 88 216 70 264 69L304 69L304 118Z" fill="url(#'+P+'glass)"/><path d="M314 69L372 69C404 71 428 90 446 118L314 118Z" fill="url(#'+P+'glass)"/>'+
      '<path d="M304 66L304 186" stroke="#1d2a3d" stroke-opacity=".55" stroke-width="3"/><path d="M146 124L146 186M452 126L452 186" stroke="#1d2a3d" stroke-opacity=".35" stroke-width="2"/>'+
      '<rect x="326" y="124" width="34" height="8" rx="4" fill="url(#'+P+'grey)"/>'+
      '<path d="M40 150C140 140 330 146 570 142" stroke="#fff" stroke-opacity=".45" stroke-width="4" fill="none" stroke-linecap="round"/>'+
      '<rect x="18" y="172" width="568" height="14" rx="5" fill="#222a33" opacity=".8"/>'+
      [118,484].map(cx=>'<g><circle cx="'+cx+'" cy="186" r="38" fill="url(#'+P+'rubber)"/><circle cx="'+cx+'" cy="186" r="25" fill="url(#'+P+'metalv)"/><circle cx="'+cx+'" cy="186" r="8" fill="#5a636d"/>'+[0,72,144,216,288].map(a=>'<circle cx="'+(cx+16*Math.cos(a*Math.PI/180))+'" cy="'+(186+16*Math.sin(a*Math.PI/180))+'" r="3" fill="#59636d"/>').join('')+'</g>').join('')+
      '<rect x="560" y="146" width="26" height="10" rx="4" fill="#ffd96b"/><rect x="18" y="146" width="16" height="10" rx="4" fill="#ff5a4d"/>'+
    '</g>';
  }

  /* ---------- SMONTAGGIO ---------- */
  ART.viti_ordinate = wrap(P => stage(P,300)+
    '<rect x="60" y="215" width="520" height="150" rx="14" fill="url(#'+P+'grey)"/><rect x="60" y="215" width="520" height="150" rx="14" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>'+shadow(P,320,380,250,12,.3)+
    [['PORTA',[90,190,150,60]],['CRUSCOTTO',[240,190,150,60]],['PARAURTI',[390,190,150,60]]].map((g,i)=>{
      const x = 82+i*168; return '<g><rect x="'+x+'" y="235" width="148" height="110" rx="12" fill="#fff" stroke="#c9d0d8" stroke-width="2"/>'+
        '<rect x="'+(x+22)+'" y="226" width="104" height="26" rx="5" fill="#f2b705" transform="rotate(-2 '+(x+74)+' 239)"/>'+T(x+74,245,g[0],{s:15})+
        [0,1,2,3,4].map(k=>'<g transform="translate('+(x+22+(k%3)*44)+' '+(280+Math.floor(k/3)*40)+')"><rect x="-7" y="-4" width="14" height="8" rx="3" fill="url(#'+P+'metal)"/><rect x="-2.5" y="4" width="5" height="22" rx="2" fill="url(#'+P+'metal)"/>'+
          [0,1,2,3].map(j=>'<line x1="-3" x2="3" y1="'+(8+j*5)+'" y2="'+(10+j*5)+'" stroke="#6b7580" stroke-width="1.4"/>').join('')+'</g>').join('')+'</g>';}).join('')+
    tag(320,110,'UN POSTO PER OGNI PEZZO','#165a8c')+
    '<g transform="translate(510 105) rotate(18)"><rect width="70" height="28" rx="5" fill="url(#'+P+'steelh)"/><rect x="62" y="6" width="34" height="16" rx="8" fill="url(#'+P+'steelh)"/></g>');

  ART.cricchetto = wrap(P => stage(P,320)+shadow(P,320,340,260,14)+
    /* cricchetto */
    '<g transform="translate(70 195)"><rect x="70" y="14" width="250" height="30" rx="15" fill="url(#'+P+'metalv)"/><rect x="190" y="20" width="120" height="18" rx="9" fill="url(#'+P+'rubber)"/>'+
      [0,1,2,3,4,5].map(i=>'<line x1="'+(205+i*17)+'" x2="'+(205+i*17)+'" y1="22" y2="36" stroke="#43484e" stroke-width="3"/>').join('')+
      '<circle cx="62" cy="29" r="46" fill="url(#'+P+'metal)"/><circle cx="62" cy="29" r="34" fill="url(#'+P+'steel)"/><circle cx="62" cy="29" r="24" fill="url(#'+P+'metalv)"/>'+
      '<rect x="42" y="9" width="40" height="40" rx="3" fill="#aab3bd"/><circle cx="62" cy="29" r="5" fill="#56606a"/>'+hi('M26 16C36 0 62 -6 90 6',3)+'<circle cx="74" cy="34" r="4" fill="#fff" opacity=".8"/></g>'+
    arrow(190,300,190,250,'#f2690f')+
    /* bussola */
    '<g transform="translate(330 100)"><ellipse cx="80" cy="30" rx="58" ry="17" fill="url(#'+P+'metal)"/><rect x="22" y="30" width="116" height="130" fill="url(#'+P+'metal)"/><ellipse cx="80" cy="160" rx="58" ry="17" fill="url(#'+P+'steel)"/>'+
      '<ellipse cx="80" cy="30" rx="42" ry="12" fill="#3a424b"/><path d="M58 30l11-9h22l11 9-11 9H69z" fill="#161a1e"/>'+hi('M34 46V150',4)+'<text x="80" y="108" font-family="Barlow,Arial" font-weight="900" font-size="24" fill="#4c5560" text-anchor="middle">13</text></g>'+
    /* vite esagonale */
    '<g transform="translate(500 262)"><ellipse cx="50" cy="62" rx="44" ry="10" fill="#1b2430" opacity=".3" filter="url(#'+P+'soft)"/><path d="M8 28l22-20h40l22 20v22l-22 18H30L8 50z" fill="url(#'+P+'metal)"/><path d="M30 8h40l22 20H8z" fill="#f4f6f8"/><rect x="38" y="56" width="24" height="46" fill="url(#'+P+'metal)" transform="translate(0 4)"/></g>'+
    tag(140,95,'CRICCHETTO','#165a8c')+tag(470,70,'BUSSOLA ESAGONALE','#165a8c')+tag(560,205,'VITE','#14704a')+
    '<g>'+T(190,330,'MASCHIO ↔ FEMMINA',{s:15,c:'#3a4654'})+'</g>');

  ART.tre_viti = wrap(P => stage(P,330)+
    '<rect x="40" y="150" width="560" height="170" rx="18" fill="url(#'+P+'red)"/>'+hi('M58 168H582',4)+'<rect x="40" y="290" width="560" height="30" rx="14" fill="#7c120d" opacity=".55"/>'+shadow(P,320,330,270,10,.3)+
    [['1','SBLOCCA','¼ DI GIRO',110],['2','SVITA','GIRI LIBERI',320],['3','TOGLI','CON LA MANO',530]].map((s,i)=>
      '<g><circle cx="'+s[3]+'" cy="235" r="44" fill="url(#'+P+'steelh)"/><circle cx="'+s[3]+'" cy="235" r="32" fill="url(#'+P+'metal)"/><path d="M'+(s[3]-15)+' 235l7.5-13h15l7.5 13-7.5 13h-15z" fill="#4b545e"/>'+
      '<circle cx="'+s[3]+'" cy="235" r="44" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>'+
      '<g transform="translate('+(s[3]-8)+' '+(i===2?150:200)+') rotate('+(i===2?0:-35)+' 8 40)">'+(i===2?'<rect x="-4" y="-30" width="30" height="46" rx="12" fill="#fff" opacity=".9"/>':'<rect width="16" height="12" rx="4" fill="url(#'+P+'steelh)"/><rect x="-60" y="-6" width="64" height="12" rx="6" fill="url(#'+P+'steelh)" transform="translate(30 6)"/>')+'</g></g>'+
      '<g>'+tag(s[3],72,s[0]+'· '+s[1],['#b3261e','#8d5f00','#14704a'][i])+T(s[3],112,s[2],{s:16,c:'#3a4654'})+'</g>').join('')+
    arrow(190,70,236,70,'#f2690f')+arrow(400,70,446,70,'#f2690f'));

  ART.clip = wrap(P => stage(P,330)+shadow(P,320,338,250,12)+
    '<rect x="60" y="110" width="300" height="210" rx="10" fill="url(#'+P+'paper)"/><rect x="60" y="110" width="300" height="210" rx="10" fill="#b9c9d9" opacity=".25"/>'+
    '<circle cx="210" cy="215" r="20" fill="#1b2430" opacity=".5"/><circle cx="210" cy="215" r="14" fill="#0e1318"/>'+
    '<g transform="translate(420 140)"><ellipse cx="60" cy="0" rx="48" ry="12" fill="url(#'+P+'grey)"/><rect x="18" y="0" width="84" height="22" fill="url(#'+P+'grey)"/><ellipse cx="60" cy="22" rx="42" ry="9" fill="#8a95a0"/>'+
      '<path d="M32 30l-14 70 26-28 16 40V30zM88 30l14 70-26-28-16 40V30z" fill="url(#'+P+'steelh)" opacity=".0"/><path d="M36 30h48v8l-12 74-12-24-12 24-12-74z" fill="url(#'+P+'orange)"/><path d="M60 38v66" stroke="#8a3d00" stroke-width="3"/>'+hi('M40 34L52 100',3)+'</g>'+
    arrow(440,250,330,222,'#f2690f')+
    '<g transform="translate(90 340) rotate(-6)"><rect width="190" height="20" rx="10" fill="url(#'+P+'blue)"/><path d="M190 4l34 6-34 6z" fill="#165a8c"/></g>'+
    tag(190,80,'ATTENZIONE: CLIP DI PLASTICA','#b3261e')+tag(470,300,'CLIP','#165a8c')+tag(210,150,'FORO NELLA LAMIERA','#165a8c'));

  ART.ponte = wrap(P => stage(P,340)+
    '<rect x="70" y="260" width="500" height="40" rx="8" fill="url(#'+P+'steelh)"/><rect x="82" y="300" width="26" height="40" fill="url(#'+P+'steel)"/><rect x="532" y="300" width="26" height="40" fill="url(#'+P+'steel)"/>'+
    shadow(P,320,348,290,10,.35)+car(P,10,50,1,{body:'url(#'+P+'red)'})+
    '<g><rect x="76" y="40" width="30" height="230" rx="8" fill="url(#'+P+'steelh)"/><rect x="534" y="40" width="30" height="230" rx="8" fill="url(#'+P+'steelh)"/></g>'+
    tag(320,48,'STOP DI EMERGENZA SEMPRE A PORTATA','#b3261e')+tag(320,402,'MAI LASCIARE OGGETTI SUL PONTE','#b3261e'));

  ART.cric = wrap(P => stage(P,330)+shadow(P,330,340,270,13)+
    '<rect x="40" y="60" width="560" height="130" rx="14" fill="url(#'+P+'car)"/><rect x="40" y="190" width="560" height="24" rx="8" fill="#222a33"/>'+
    '<path d="M70 190V215" stroke="#fff" stroke-opacity=".3"/>'+
    '<g transform="translate(150 215)"><rect width="170" height="16" rx="5" fill="url(#'+P+'yellow)"/><path d="M0 16l210 70H0z" fill="url(#'+P+'yellow)"/><rect x="190" y="30" width="22" height="96" rx="6" fill="url(#'+P+'steelh)"/>'+
      '<circle cx="24" cy="102" r="22" fill="url(#'+P+'rubber)"/><circle cx="24" cy="102" r="9" fill="url(#'+P+'metal)"/><circle cx="196" cy="108" r="14" fill="url(#'+P+'rubber)"/>'+
      '<rect x="204" y="-6" width="150" height="14" rx="7" fill="url(#'+P+'steelh)" transform="rotate(-48 210 60)"/><rect x="62" y="-8" width="96" height="12" rx="4" fill="#2b323a"/>'+hi('M10 20L150 40',3)+'</g>'+
    '<g transform="translate(120 198)"><rect width="110" height="14" rx="5" fill="url(#'+P+'rubber)"/></g>'+
    arrow(230,170,230,208,'#f2690f')+tag(330,48,'PUNTO DI APPOGGIO: TAMPONE SULLA SCOCCA','#165a8c')+tag(470,300,'PORTATA 2 T','#14704a'));

  ART.pneumatico = wrap(P => stage(P,360)+shadow(P,320,370,250,12)+
    '<path d="M40 300C40 160 160 70 320 70C480 70 600 160 600 300V330H40Z" fill="url(#'+P+'rubber)"/><path d="M80 300C80 190 170 112 320 112C470 112 560 190 560 300" fill="none" stroke="#2f343a" stroke-width="3"/>'+
    '<path d="M96 300C96 200 184 128 320 128C456 128 544 200 544 300" fill="none" stroke="#fff" stroke-opacity=".15" stroke-width="2"/>'+
    '<g font-family="Barlow,Arial" font-weight="900" fill="#e8ecef" text-anchor="middle" transform="translate(320 192)">'+
      T(-205,0,'185',{s:46,c:'#f4f6f8'})+T(-125,0,'/55',{s:46,c:'#f4f6f8'})+T(-25,0,'R',{s:46,c:'#f4f6f8'})+T(35,0,'14',{s:46,c:'#f4f6f8'})+T(110,0,'85',{s:46,c:'#f4f6f8'})+T(180,0,'T',{s:46,c:'#f4f6f8'})+'</g>'+
    [[115,'LARGHEZZA','mm'],[195,'ALTEZZA','% larg.'],[295,'RADIALE',''],[355,'CERCHIO','pollici'],[430,'CARICO','kg'],[500,'VELOCITÀ','max']].map((k,i)=>
      '<g>'+T(k[0],238+(i%2)*38,k[1],{s:13,c:'#ffd96b'})+(k[2]?T(k[0],252+(i%2)*38,k[2],{s:12,c:'#c9d0d8'}):'')+'</g>').join('')+
    '<rect x="40" y="318" width="560" height="14" fill="#0c0e10"/>'+tag(320,40,'LA SIGLA SUL FIANCO','#165a8c'));

  /* ---------- LATTONERIA ---------- */
  ART.lamiera_bollo = wrap(P => stage(P,330)+shadow(P,320,330,260,10,.3)+
    '<path d="M50 250C150 250 230 250 280 288C300 302 340 302 360 288C410 250 490 250 590 250V274C490 274 410 274 360 312C340 326 300 326 280 312C230 274 150 274 50 274Z" fill="url(#'+P+'metalv)"/>'+
    '<path d="M50 250C150 250 230 250 280 288C300 302 340 302 360 288C410 250 490 250 590 250" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/>'+
    '<path d="M50 150H590" stroke="#b3261e" stroke-dasharray="10 8" stroke-width="3" opacity=".0"/>'+
    '<path d="M50 190H590" stroke="#14704a" stroke-width="3" stroke-dasharray="12 8"/>'+T(560,178,'LIVELLO ORIGINALE',{s:15,c:'#14704a',a:'end'})+
    arrow(320,330,320,242,'#f2690f')+'<rect x="228" y="318" width="184" height="26" rx="13" fill="#1c2530"/>'+T(320,337,'ZONA ALL\'INDENTRO',{s:14,c:'#fff'})+
    tag(320,70,'«AMMANCO» DI MATERIALE','#b3261e')+'<path d="M320 90V248" stroke="#b3261e" stroke-width="3" stroke-dasharray="4 6"/>'+
    '<g transform="translate(110 130)"><rect width="150" height="20" rx="10" fill="url(#'+P+'steelh)"/><rect x="-60" y="-8" width="60" height="36" rx="8" fill="url(#'+P+'orange)"/></g>');

  ART.estrattore = wrap(P => stage(P,330)+shadow(P,330,340,270,12)+
    '<path d="M40 100H210C216 140 230 175 262 215C210 235 130 236 40 232Z" fill="url(#'+P+'red)"/>'+hi('M48 112H196',3)+
    '<rect x="210" y="190" width="40" height="10" fill="#7c120d"/>'+
    '<g transform="translate(240 198)"><path d="M0 4h30l8 20" fill="none" stroke="url(#'+P+'steel)" stroke-width="8" stroke-linecap="round"/><rect x="30" y="-3" width="170" height="14" rx="7" fill="url(#'+P+'metalv)"/>'+
      '<rect x="70" y="-14" width="76" height="36" rx="10" fill="url(#'+P+'steelh)"/>'+[0,1,2,3,4,5].map(i=>'<line x1="'+(82+i*11)+'" x2="'+(82+i*11)+'" y1="-12" y2="20" stroke="#5a636d" stroke-width="2"/>').join('')+
      '<rect x="190" y="-18" width="110" height="44" rx="20" fill="url(#'+P+'rubber)"/>'+[0,1,2,3,4,5,6].map(i=>'<line x1="'+(204+i*12)+'" x2="'+(204+i*12)+'" y1="-12" y2="20" stroke="#6d747b" stroke-width="3"/>').join('')+'</g>'+
    arrow(330,150,430,150,'#f2690f')+arrow(430,140,330,140,'#f2690f')+
    tag(160,60,'LAMIERA','#165a8c')+tag(470,100,'MASSA SCORREVOLE','#165a8c')+tag(540,275,'IMPUGNATURA','#165a8c')+tag(150,300,'GANCIO','#14704a'));

  ART.punti_aggancio = wrap(P => stage(P,360)+
    [['ATTRAVERSO UN FORO',0],['SU UN LABBRO',1],['VITE NEL FORO + DADO',2]].map((s,i)=>{
      const x = 24+i*204;
      return '<g transform="translate('+x+' 60)"><rect width="188" height="250" rx="16" fill="#fff" opacity=".78"/><rect x="0" y="0" width="188" height="250" rx="16" fill="none" stroke="#c9d0d8" stroke-width="2"/>'+
        '<path d="M30 40V210" stroke="url(#'+P+'red)" stroke-width="22" stroke-linecap="round"/>'+
        (i===0?'<rect x="19" y="108" width="22" height="30" fill="#fff"/><path d="M0 122H70L100 100" stroke="url(#'+P+'steelh)" stroke-width="9" fill="none" stroke-linecap="round"/>':'')+
        (i===1?'<path d="M30 76C70 76 70 120 30 120" fill="none" stroke="#7c120d" stroke-width="9"/><path d="M52 98H110" stroke="url(#'+P+'steelh)" stroke-width="9" stroke-linecap="round"/>':'')+
        (i===2?'<rect x="14" y="104" width="32" height="14" rx="3" fill="url(#'+P+'metal)"/><rect x="46" y="108" width="40" height="7" fill="url(#'+P+'metal)"/><rect x="82" y="100" width="12" height="23" rx="2" fill="url(#'+P+'steelh)"/>':'')+
        '<rect x="102" y="102" width="70" height="18" rx="9" fill="url(#'+P+'rubber)"/>'+arrow(118,150,160,150,'#f2690f')+
        T(94,236,s[0],{s:14})+'</g>';}).join('')+
    tag(320,38,'TRE MODI PER AGGANCIARE','#165a8c')+tag(320,350,'LA FILETTATURA SI PUÒ ROVINARE','#b3261e'));

  ART.morsetto = wrap(P => stage(P,340)+shadow(P,320,346,250,12)+
    '<path d="M60 150H580V200H60Z" fill="url(#'+P+'car)"/>'+hi('M70 160H570',3)+
    '<path d="M240 200V240C240 262 270 262 270 240V200" fill="url(#'+P+'steelh)"/>'+
    '<g transform="translate(290 112)"><path d="M0 40C0 8 30-8 60-8H132V28H70C50 28 40 36 40 50V110H0Z" fill="url(#'+P+'red)"/><path d="M120 -8H210V28H120Z" fill="url(#'+P+'red)"/>'+
      '<rect x="40" y="40" width="130" height="22" fill="url(#'+P+'steelh)"/>'+hi('M8 40C10 16 34 0 60 0',3)+'<path d="M178 28l4 100" stroke="url(#'+P+'steelh)" stroke-width="12"/><rect x="152" y="120" width="60" height="16" rx="8" fill="url(#'+P+'rubber)"/></g>'+
    tag(320,70,'MORSETTO A BECCO','#165a8c')+tag(320,402,'TIRO SU LAMIERATI FISSI','#14704a'));

  ART.martinetto = wrap(P => stage(P,330)+shadow(P,320,336,270,12)+
    '<g transform="translate(60 140)"><rect width="150" height="60" rx="10" fill="url(#'+P+'red)"/>'+hi('M10 14H140',3)+'<rect x="20" y="-70" width="16" height="80" rx="6" fill="url(#'+P+'steelh)" transform="rotate(25 28 -30)"/><rect x="-16" y="-92" width="70" height="16" rx="8" fill="url(#'+P+'rubber)" transform="rotate(25 28 -30)"/></g>'+
    '<g stroke="#2b323a" stroke-width="5" fill="none"><path d="M210 190C250 190 250 130 290 130" /></g>'+
    '<g transform="translate(290 112)"><rect width="140" height="40" rx="8" fill="url(#'+P+'steelh)"/><rect x="140" y="6" width="64" height="28" rx="6" fill="url(#'+P+'red)"/><rect x="204" y="-6" width="24" height="52" rx="6" fill="url(#'+P+'rubber)"/>'+hi('M12 10H128',3)+'</g>'+
    [['BASE 4 PUNTE',300],['BASE TONDA ZIGRINATA',480]].map((a,i)=>'<g transform="translate('+(a[1]-54)+' 250)"><rect width="108" height="30" rx="8" fill="url(#'+P+'steelh)"/>'+(i===0?[0,1,2,3].map(k=>'<path d="M'+(14+k*26)+' 0l6-12 6 12z" fill="#4b545e"/>').join(''):'<ellipse cx="54" cy="0" rx="42" ry="8" fill="#6c7580"/>')+T(54,50,a[0],{s:12,c:'#3a4654'})+'</g>').join('')+
    tag(320,60,'POMPA IDRAULICA + PROLUNGHE','#165a8c')+tag(540,170,'TESTA IN GOMMA','#14704a'));

  /* ---------- LEVABOLLI (PDR) ---------- */
  ART.lampada_righe = wrap(P => stage(P,360)+shadow(P,320,370,260,12,.3)+
    '<path d="M60 120C150 90 490 90 580 120V300C490 330 150 330 60 300Z" fill="url(#'+P+'car)"/>'+
    [0,1,2,3,4,5,6].map(i=>'<path d="M70 '+(135+i*24)+'C170 '+(112+i*24)+' 280 '+(112+i*24)+' 320 '+(120+i*24+(i>1&&i<5?14:0))+'C360 '+(112+i*24)+' 470 '+(112+i*24)+' 570 '+(135+i*24)+'" fill="none" stroke="#fff" stroke-width="7" stroke-opacity=".78" stroke-linecap="round"/>').join('')+
    '<ellipse cx="320" cy="215" rx="54" ry="30" fill="#0b1b2f" opacity=".22"/>'+
    tag(320,60,'LE RIGHE SI PIEGANO SUL BOLLO','#165a8c')+arrow(500,360,420,250,'#f2690f')+tag(520,378,'BOLLO','#b3261e'));

  ART.leve_pdr = wrap(P => stage(P,340)+shadow(P,320,346,260,12)+
    '<path d="M40 100H600V200C470 200 170 200 40 200Z" fill="url(#'+P+'car)"/><path d="M280 200C300 214 340 214 360 200" fill="#0b1b2f" opacity=".3"/>'+
    '<path d="M60 340C150 330 250 300 320 214" fill="none" stroke="url(#'+P+'steelh)" stroke-width="10" stroke-linecap="round"/><circle cx="320" cy="212" r="7" fill="#f2690f"/>'+
    '<rect x="20" y="326" width="140" height="30" rx="14" fill="url(#'+P+'orange)" transform="rotate(-10 90 340)"/>'+arrow(320,200,320,148,'#f2690f')+
    '<g transform="translate(470 250)"><ellipse cx="70" cy="40" rx="64" ry="14" fill="#1b2430" opacity=".28" filter="url(#'+P+'soft)"/><circle cx="70" cy="20" r="46" fill="url(#'+P+'orange)"/><circle cx="70" cy="20" r="30" fill="#e8ecef"/>'+hi('M40 8C50 -8 80 -12 100 4',3)+'<rect x="55" y="-60" width="30" height="40" rx="6" fill="url(#'+P+'steelh)"/></g>'+
    tag(190,70,'LEVA DIETRO LA LAMIERA','#165a8c')+tag(560,230,'TASSELLO A COLLA','#165a8c'));

  ART.pdr_no = wrap(P => stage(P,340)+shadow(P,320,346,250,12,.3)+
    '<path d="M70 120H570V280H70Z" fill="url(#'+P+'red)"/><path d="M240 120L330 210L390 160L400 280" fill="none" stroke="#2b0a08" stroke-width="5" stroke-linejoin="round"/>'+
    '<path d="M252 128L266 150L252 160ZM336 214L358 246L330 252Z" fill="#c9d0d8"/>'+hi('M80 134H560',4)+
    '<circle cx="540" cy="300" r="34" fill="#b3261e"/><path d="M524 284L556 316M556 284L524 316" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'+
    tag(320,70,'VERNICE ROTTA = NIENTE PDR','#b3261e'));

  /* ---------- CARTEGGIATURA E STUCCATURA ---------- */
  ART.carte = wrap(P => stage(P,350)+shadow(P,320,356,270,12,.3)+
    [['P80','#a9753a',70],['P120','#c28a45',160],['P240','#cf9d5d',250],['P400','#6b7480',340],['P800','#4c5663',430],['P1500','#2e3743',520]].map((s,i)=>
      '<g transform="translate('+s[2]+' '+(110+(i%2)*14)+') rotate('+((i-2.5)*3)+' 45 100)"><rect width="92" height="200" rx="4" fill="'+s[1]+'"/><rect width="92" height="200" rx="4" fill="url(#'+P+'metal)" opacity=".18"/>'+
      Array.from({length:70},(_,k)=>'<circle cx="'+(6+((k*37)%80))+'" cy="'+(10+((k*59)%176))+'" r="'+(2.4-i*.3>.5?2.4-i*.3:.6)+'" fill="'+(i<3?'#5b3a14':'#1c2530')+'" opacity=".45"/>').join('')+
      '<rect x="10" y="160" width="72" height="28" rx="8" fill="#fff"/>'+T(46,180,s[0],{s:19})+'</g>').join('')+
    tag(320,60,'PIÙ IL NUMERO È ALTO, PIÙ LA GRANA È FINE','#165a8c'));

  ART.mescola_stucco = wrap(P => stage(P,330)+shadow(P,320,340,260,12)+
    '<rect x="70" y="230" width="500" height="70" rx="12" fill="url(#'+P+'paper)"/><rect x="70" y="288" width="500" height="14" rx="6" fill="#bdb6a3"/>'+
    '<ellipse cx="270" cy="250" rx="130" ry="30" fill="#efe3c6"/><ellipse cx="270" cy="246" rx="102" ry="22" fill="#f6eed7"/>'+
    '<path d="M180 252C230 236 300 262 350 244" fill="none" stroke="#ff7ba7" stroke-width="12" stroke-linecap="round" opacity=".9"/>'+
    '<g transform="translate(120 100) rotate(-12)"><rect x="50" y="48" width="180" height="16" rx="8" fill="url(#'+P+'steelh)"/><path d="M0 40L60 36V76L0 72Z" fill="url(#'+P+'steelh)"/><rect x="210" y="30" width="100" height="40" rx="18" fill="url(#'+P+'orange)"/></g>'+
    '<g transform="translate(450 90)"><rect width="74" height="130" rx="12" fill="url(#'+P+'red)"/><rect x="18" y="-26" width="38" height="30" rx="6" fill="#ddd"/><rect x="8" y="30" width="58" height="44" rx="6" fill="#fff"/>'+T(37,60,'INDURENTE',{s:11})+hi('M14 20V120',3)+'</g>'+
    tag(260,80,'IMPASTA FINO A COLORE UNIFORME','#14704a')+tag(320,402,'STUCCO + INDURENTE','#165a8c'));

  ART.spatola = wrap(P => stage(P,330)+shadow(P,320,336,260,11,.3)+
    '<rect x="40" y="170" width="560" height="140" rx="12" fill="url(#'+P+'blue)"/>'+hi('M52 184H588',3)+
    '<ellipse cx="300" cy="240" rx="150" ry="46" fill="#f3d36b"/><ellipse cx="298" cy="236" rx="120" ry="30" fill="#ffe58a" opacity=".85"/><ellipse cx="270" cy="238" rx="74" ry="17" fill="#e07a5a" opacity=".55"/>'+
    '<g transform="translate(360 120) rotate(14)"><rect x="0" y="0" width="150" height="20" rx="6" fill="url(#'+P+'steelh)"/><rect x="146" y="-6" width="120" height="32" rx="16" fill="url(#'+P+'orange)"/></g>'+
    arrow(180,142,420,142,'#14704a')+arrow(420,134,180,134,'#14704a')+
    tag(320,70,'UNA PASSATA SOTTILE E ORDINATA','#14704a')+tag(320,402,'SPATOLA LEGGERMENTE INCLINATA','#165a8c'));

  ART.blocco = wrap(P => stage(P,330)+shadow(P,320,336,260,11,.3)+
    '<path d="M50 150H590V290H50Z" fill="url(#'+P+'car)"/>'+
    '<ellipse cx="320" cy="225" rx="140" ry="54" fill="#222" opacity=".55"/>'+
    Array.from({length:22},(_,i)=>'<line x1="'+(190+i*12)+'" y1="'+(262-i*4.4)+'" x2="'+(220+i*12)+'" y2="'+(190-i*0)+'" stroke="#f2f4f7" stroke-opacity=".6" stroke-width="3"/>').join('')+
    '<g transform="translate(220 100) rotate(-8)"><rect width="230" height="56" rx="14" fill="url(#'+P+'rubber)"/><rect x="10" y="40" width="210" height="14" rx="6" fill="#d8b890"/><rect x="38" y="-28" width="150" height="40" rx="18" fill="url(#'+P+'orange)"/>'+hi('M16 10H214',3)+'</g>'+
    arrow(120,330,120,300,'#14704a')+
    tag(320,60,'MOVIMENTI INCROCIATI A «X»','#165a8c')+tag(480,380,'LA SPIA SPARISCE DOVE È LIVELLATO','#14704a'));

  ART.area_prep = wrap(P => stage(P,330)+
    '<rect x="40" y="90" width="560" height="250" rx="10" fill="#e9eef3"/><rect x="40" y="90" width="560" height="26" fill="#14704a" opacity=".85"/>'+T(320,110,'REPARTO PREPARAZIONE',{s:15,c:'#fff'})+
    '<rect x="60" y="230" width="190" height="90" fill="#9aa4af"/><rect x="390" y="230" width="190" height="90" fill="#9aa4af"/>'+
    [[60],[390]].map(a=>Array.from({length:7},(_,i)=>'<line x1="'+(a[0]+8)+'" x2="'+(a[0]+182)+'" y1="'+(238+i*12)+'" y2="'+(238+i*12)+'" stroke="#6c7580" stroke-width="3"/>').join('')).join('')+
    car(P,70,150,.3,{body:'url(#'+P+'car)'})+car(P,400,150,.3,{body:'url(#'+P+'blue)'})+
    '<path d="M250 150C300 150 300 200 330 200" stroke="#f2b705" stroke-width="14" fill="none" stroke-linecap="round"/><rect x="322" y="190" width="40" height="22" rx="6" fill="#165a8c"/>'+
    tag(320,70,'BRACCI ASPIRANTI + GRIGLIE','#165a8c')+tag(320,390,'CARTEGGIARE CON ASPIRAZIONE','#14704a'));

  /* ---------- INCARTAMENTO ---------- */
  ART.mascheratura = wrap(P => stage(P,340)+car(P,20,70,1,{body:'url(#'+P+'red)'})+
    '<path d="M290 130H470L470 215H290Z" fill="#f4f1e9" opacity=".95"/><path d="M290 130H470L470 215H290Z" fill="none" stroke="#f2b705" stroke-width="6"/>'+
    '<path d="M146 126H300" stroke="#f2b705" stroke-width="7"/><path d="M146 126V190" stroke="#f2b705" stroke-width="7"/>'+
    '<g opacity=".92"><path d="M40 240C150 220 250 280 340 230C420 190 520 260 600 220V270H40Z" fill="#cfe5f6" opacity=".6"/></g>'+
    tag(320,48,'COPRI TUTTO CIÒ CHE NON SI VERNICIA','#8d5f00')+tag(320,402,'NASTRO + CARTA + FILM','#165a8c'));

  ART.materiali_masch = wrap(P => stage(P,340)+shadow(P,320,348,270,12)+
    [['#f2b705',120,'NASTRO'],['#2f80d0',250,'NASTRO BLU']].map(a=>'<g transform="translate('+(a[1]-60)+' 170)"><ellipse cx="60" cy="70" rx="58" ry="16" fill="#1b2430" opacity=".28" filter="url(#'+P+'soft)"/><circle cx="60" cy="40" r="58" fill="'+a[0]+'"/><circle cx="60" cy="40" r="22" fill="#e8ecef"/><circle cx="60" cy="40" r="58" fill="url(#'+P+'metal)" opacity=".16"/>'+hi('M14 24C24 0 56-8 86 0',3)+T(60,120,a[2],{s:13})+'</g>').join('')+
    '<g transform="translate(400 120)"><rect width="190" height="190" rx="8" fill="url(#'+P+'paper)"/><path d="M0 120C60 100 140 140 190 118V190H0Z" fill="#e5dcc6"/>'+T(95,100,'CARTA',{s:18})+'<rect y="150" width="190" height="40" rx="8" fill="#d0d9a8" opacity=".0"/></g>'+
    '<g transform="translate(60 300)"><rect width="260" height="34" rx="17" fill="#6a6f78"/><rect x="6" y="4" width="248" height="14" rx="7" fill="#9aa0a8"/>'+T(130,26,'CORDOLINO IN SCHIUMA',{s:13,c:'#fff'})+'</g>'+
    '<g transform="translate(340 290)"><path d="M0 40C40 0 100 70 200 20L230 40V80H0Z" fill="#cfe5f6" opacity=".75"/>'+T(110,66,'FILM',{s:15})+'</g>'+
    tag(320,60,'I MATERIALI DELLA MASCHERATURA','#8d5f00'));

  ART.panno = wrap(P => stage(P,340)+shadow(P,320,346,260,12,.3)+
    '<rect x="70" y="130" width="500" height="170" rx="14" fill="url(#'+P+'blue)"/>'+hi('M84 146H556',4)+
    '<path d="M200 240C260 220 380 252 440 226" stroke="#fff" stroke-opacity=".5" stroke-width="22" stroke-linecap="round"/>'+
    '<g transform="translate(180 170) rotate(-10)"><rect width="150" height="96" rx="20" fill="#7ea6d3"/><rect x="10" y="8" width="130" height="70" rx="16" fill="#a9c7e6"/><path d="M20 30H120M20 50H120" stroke="#fff" stroke-opacity=".6" stroke-width="3"/></g>'+
    '<g transform="translate(360 150) rotate(8)"><rect width="130" height="86" rx="20" fill="#f4f1e9"/><rect x="10" y="8" width="110" height="60" rx="14" fill="#fff"/></g>'+
    tag(220,95,'1· BAGNA','#165a8c')+tag(430,95,'2· ASCIUGA','#14704a')+tag(320,402,'ANTISILICONE: UN PEZZO ALLA VOLTA','#8d5f00'));

  /* ---------- VERNICIATURA ---------- */
  ART.cabina = wrap(P => stage(P,340)+
    '<rect x="30" y="50" width="580" height="290" rx="12" fill="#eef2f6"/><rect x="30" y="50" width="580" height="46" rx="12" fill="url(#'+P+'steelh)"/>'+
    Array.from({length:12},(_,i)=>'<rect x="'+(50+i*46)+'" y="60" width="34" height="26" rx="4" fill="#fffbe6" opacity=".95"/>').join('')+
    '<rect x="30" y="320" width="580" height="22" fill="#8a949f"/>'+Array.from({length:30},(_,i)=>'<line x1="'+(34+i*19)+'" x2="'+(34+i*19)+'" y1="322" y2="340" stroke="#59636d" stroke-width="3"/>').join('')+
    car(P,45,110,.9,{body:'url(#'+P+'blue)'})+
    Array.from({length:9},(_,i)=>'<path d="M'+(60+i*62)+' 100V150" stroke="#8ec4ec" stroke-width="2" stroke-dasharray="3 7" opacity=".8"/>').join('')+
    tag(320,404,'ARIA FILTRATA DALL\'ALTO · ASPIRAZIONE DAL BASSO','#6845b4'));

  ART.tintometro = wrap(P => stage(P,340)+shadow(P,320,348,270,12)+
    '<rect x="70" y="90" width="270" height="240" rx="14" fill="url(#'+P+'steelh)"/><rect x="86" y="106" width="238" height="120" rx="8" fill="#14202c"/>'+
    Array.from({length:12},(_,i)=>'<rect x="'+(98+(i%6)*38)+'" y="'+(116+Math.floor(i/6)*54)+'" width="28" height="44" rx="5" fill="'+['#d33','#e8a812','#2a6fd0','#1d9a5c','#fff','#222','#8a3df0','#e86a1a','#e8e8e6','#0aa','#f3b','#999'][i]+'"/>').join('')+
    '<rect x="86" y="236" width="238" height="80" rx="8" fill="url(#'+P+'grey)"/><circle cx="205" cy="276" r="26" fill="#2b323a"/><circle cx="205" cy="276" r="14" fill="#5a636d"/>'+
    '<g transform="translate(400 190)"><rect width="170" height="130" rx="12" fill="url(#'+P+'steelh)"/><rect x="16" y="14" width="138" height="34" rx="6" fill="#1b2f1f"/>'+T(85,38,'142.8 g',{s:22,c:'#7bffa0'})+'<ellipse cx="85" cy="86" rx="46" ry="14" fill="#cfd6dd"/><path d="M60 60h50l-6 24H66z" fill="#fff" opacity=".9"/></g>'+
    tag(205,62,'TINTOMETRO','#6845b4')+tag(485,150,'BILANCIA DIGITALE','#6845b4')+tag(320,404,'POCHI MILLIGRAMMI CAMBIANO IL COLORE','#b3261e'));

  ART.mazzette = wrap(P => stage(P,340)+shadow(P,300,350,260,12,.3)+
    [['#a31411',0],['#b4241c',1],['#c43a2c',2],['#d44e38',3],['#b01f26',4],['#9c1a17',5]].map(a=>'<g transform="translate(130 330) rotate('+(-52+a[1]*17)+')"><rect x="-26" y="-250" width="52" height="250" rx="8" fill="'+a[0]+'"/><rect x="-26" y="-250" width="52" height="250" rx="8" fill="url(#'+P+'metal)" opacity=".22"/><rect x="-18" y="-60" width="36" height="22" rx="4" fill="#fff"/>'+T(0,-44,'61'+a[1]+'-A',{s:10,x:'transform="rotate(0)"'})+'<circle cx="0" cy="-18" r="5" fill="#222" opacity=".6"/></g>').join('')+
    '<g transform="translate(300 150)"><rect width="300" height="160" rx="12" fill="url(#'+P+'red)"/>'+hi('M14 20H286',4)+'<rect x="120" y="20" width="80" height="120" fill="#c9a4a0" opacity=".0"/><rect x="108" y="30" width="86" height="100" rx="6" fill="#fff" stroke="#b3261e" stroke-width="3"/><rect x="116" y="38" width="70" height="84" fill="#a31411"/></g>'+
    tag(430,98,'PIASTRINA SULL\'AUTO','#165a8c')+tag(210,404,'CONFRONTA IN LUCE NATURALE','#14704a'));

  ART.tazza_miscela = wrap(P => stage(P,340)+shadow(P,320,348,200,12)+
    '<path d="M200 110H440L420 320H220Z" fill="url(#'+P+'glass)" opacity=".9"/>'+
    '<path d="M214 230H426L420 320H220Z" fill="url(#'+P+'blue)" opacity=".92"/><path d="M216 200H424V232H216Z" fill="#ff9770" opacity=".7"/>'+
    Array.from({length:7},(_,i)=>'<line x1="'+(206+i*0)+'" x2="'+(228+i*0)+'" y1="'+(140+i*24)+'" y2="'+(140+i*24)+'" stroke="#3a4654" stroke-width="3"/>').join('')+
    '<path d="M214 118L226 312" stroke="#fff" stroke-width="5" opacity=".6" stroke-linecap="round"/>'+
    '<g transform="translate(300 40) rotate(12)"><rect width="22" height="260" rx="6" fill="url(#'+P+'paper)"/><rect y="200" width="22" height="60" fill="#dcd4bd"/></g>'+
    '<path d="M250 300C300 270 340 310 390 280" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="6" stroke-linecap="round"/>'+
    tag(320,50,'MESCOLA ANCHE LUNGO LE PARETI E IL FONDO','#14704a')+tag(500,230,'LIVELLO','#165a8c'));

  ART.pistola = wrap(P => stage(P,340)+shadow(P,320,346,250,12)+
    '<g transform="translate(120 100)"><ellipse cx="120" cy="-6" rx="56" ry="14" fill="#cfe5f6"/><path d="M70 -6H170V60H70Z" fill="url(#'+P+'glass)" opacity=".92"/><path d="M76 24H164V60H76Z" fill="url(#'+P+'blue)"/>'+
      '<rect x="100" y="60" width="40" height="22" fill="url(#'+P+'steelh)"/>'+
      '<path d="M20 82H250C262 82 270 90 270 104V126C270 140 258 146 246 146H160L132 270H82L100 146H20C8 146 0 138 0 126V104C0 90 8 82 20 82Z" fill="url(#'+P+'steelh)"/>'+
      '<rect x="-34" y="90" width="38" height="40" rx="6" fill="url(#'+P+'orange)"/>'+
      '<path d="M236 90l42 10-4 34-38-8z" fill="url(#'+P+'steel)"/><rect x="272" y="104" width="10" height="26" fill="#2b323a"/>'+
      '<path d="M186 146C200 168 210 180 232 180" fill="none" stroke="#2b323a" stroke-width="12" stroke-linecap="round"/>'+hi('M20 94H240',4)+
      '<path d="M283 112h50" stroke="#8ec4ec" stroke-width="3" stroke-dasharray="4 7"/><ellipse cx="410" cy="117" rx="60" ry="28" fill="#8ec4ec" opacity=".35" filter="url(#'+P+'soft)"/></g>'+
    tag(250,70,'SERBATOIO 600 ml','#165a8c')+tag(105,214,'UGELLO 1–1,5 mm','#165a8c')+tag(500,360,'2,5 bar','#6845b4')+tag(430,70,'140 ml/min','#165a8c'));

  ART.pistola_guasto = wrap(P => stage(P,340)+
    [['PRESA ARIA LIBERA',false],['PRESA ARIA OTTURATA',true]].map((s,i)=>{
      const x = 20+i*312; return '<g transform="translate('+x+' 70)"><rect width="296" height="270" rx="16" fill="#fff" opacity=".8"/>'+
        '<rect x="80" y="40" width="90" height="100" rx="8" fill="url(#'+P+'red)" opacity=".92"/><rect x="74" y="26" width="102" height="16" rx="6" fill="url(#'+P+'grey)"/>'+
        '<circle cx="125" cy="34" r="'+(s[1]?7:5)+'" fill="'+(s[1]?'#b3261e':'#14704a')+'"/>'+
        (s[1]?'<path d="M100 8C112 -6 138 -6 150 8" stroke="#b3261e" stroke-width="4" fill="none"/><path d="M104 -2L146 18M146 -2L104 18" stroke="#b3261e" stroke-width="5"/>':'<path d="M96 8C108 -8 142 -8 154 8M108 0L108 22M142 0L142 22" stroke="#2f80d0" stroke-width="3" fill="none"/>')+
        '<rect x="60" y="140" width="130" height="34" rx="10" fill="url(#'+P+'steelh)"/>'+
        (s[1]?'<ellipse cx="230" cy="158" rx="30" ry="10" fill="#ff8f85" opacity=".35"/>':'<path d="M196 150C230 140 260 140 286 150M196 160C230 160 260 160 286 164" stroke="#ff8f85" stroke-width="6" stroke-linecap="round" opacity=".7"/>')+
        T(148,220,s[0],{s:15,c:s[1]?'#b3261e':'#14704a'})+T(148,246,s[1]?'LA VERNICE NON ESCE':'LA VERNICE SCENDE REGOLARE',{s:13,c:'#3a4654'})+'</g>';}).join('')+
    tag(320,40,'DOPO OGNI USO: PULISCI','#6845b4'));

  ART.lucidatrice = wrap(P => stage(P,340)+shadow(P,320,346,220,12)+
    '<g transform="translate(150 90)"><path d="M0 40C0 14 20 0 44 0H170C200 0 220 14 220 40V70H0Z" fill="url(#'+P+'steelh)"/><rect x="170" y="-10" width="56" height="36" rx="14" fill="url(#'+P+'rubber)"/>'+
      '<rect x="14" y="70" width="192" height="26" rx="6" fill="#2b323a"/><ellipse cx="110" cy="100" rx="130" ry="26" fill="url(#'+P+'yellow)"/><ellipse cx="110" cy="112" rx="130" ry="26" fill="#c79500"/>'+
      '<path d="M-20 100V112C-20 126 36 138 110 138C184 138 240 126 240 112V100" fill="url(#'+P+'yellow)"/>'+hi('M20 12H180',4)+'<rect x="60" y="-26" width="90" height="30" rx="14" fill="url(#'+P+'rubber)"/></g>'+
    [['DURO','#f2b705',120],['MEDIO','#1f9b5b',320],['MORBIDO','#1f62b5',520]].map(a=>'<g transform="translate('+(a[2]-46)+' 300)"><ellipse cx="46" cy="22" rx="46" ry="12" fill="'+a[1]+'"/><rect y="22" width="92" height="22" rx="8" fill="'+a[1]+'" opacity=".85"/>'+T(46,66,a[0],{s:13,c:'#3a4654'})+'</g>').join('')+
    tag(320,60,'TAMPONE DURO → MEDIO → MORBIDO','#6845b4'));

  ART.pasta = wrap(P => stage(P,340)+
    '<ellipse cx="320" cy="320" rx="270" ry="60" fill="url(#'+P+'orange)"/><ellipse cx="320" cy="306" rx="270" ry="54" fill="#ff9d57"/>'+
    '<circle cx="320" cy="200" r="150" fill="#fff6e8" opacity=".9"/><circle cx="320" cy="200" r="150" fill="none" stroke="#f2690f" stroke-width="4"/>'+
    Array.from({length:60},(_,i)=>'<circle cx="'+(200+((i*53)%240))+'" cy="'+(110+((i*79)%180))+'" r="'+(3+(i%4))+'" fill="#6845b4" opacity=".6"/>').join('')+
    '<path d="M330 292C380 300 430 316 480 330" stroke="#fff" stroke-width="4" opacity=".4" fill="none"/>'+
    tag(320,60,'LIQUIDO + MICRO-GRANULI','#6845b4')+tag(530,150,'MICRO-GRANULI','#165a8c')+tag(110,150,'LIQUIDO DENSO','#14704a'));

  ART.pulizia_interni = wrap(P => stage(P,340)+shadow(P,320,346,260,12)+
    '<path d="M80 250C80 190 130 130 210 130H430C510 130 560 190 560 250V300H80Z" fill="url(#'+P+'red)"/><rect x="100" y="210" width="440" height="60" rx="20" fill="#e9b5aa" opacity=".4"/>'+
    '<path d="M120 270C250 250 390 250 520 270" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none"/>'+
    '<g transform="translate(300 160) rotate(-14)"><rect width="110" height="26" rx="12" fill="url(#'+P+'steelh)"/><path d="M104 4l50 22-50 4z" fill="#59636d"/></g>'+
    arrow(190,236,260,206,'#2f80d0')+arrow(480,206,410,236,'#14704a')+
    tag(320,60,'POCA ACQUA · ASPIRA SUBITO','#165a8c')+tag(320,402,'COPRI CRUSCOTTO E TUNNEL','#b3261e'));

  ART.consegna = wrap(P => stage(P,340)+car(P,20,60,1,{body:'url(#'+P+'blue)'})+
    '<g transform="translate(250 250)"><circle r="60" cx="60" cy="60" fill="#fff" opacity=".9"/><path d="M30 62l22 22 42-48" fill="none" stroke="#14704a" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></g>'+
    tag(320,48,'PRONTA PER IL CLIENTE','#14704a')+tag(320,402,'RIMONTA DALL\'ULTIMA PARTE TOLTA','#165a8c'));

  /* copertina e figure generiche */
  ART.copertina = wrap(P => stage(P,340)+car(P,20,90,1,{body:'url(#'+P+'orange)'})+tag(320,50,'APPRENDISTA CARROZZIERE · VOL. 2','#1c2530'));
  ART.generica = ART.consegna;

  /* restituisce l'SVG (con id unici) di una figura */
  LAB.libroFig = function(id){
    const f = ART[id] || ART.generica;
    return f('f'+(++uid)+'_');
  };
})();
