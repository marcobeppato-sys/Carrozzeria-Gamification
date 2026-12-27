/* ===== SCHEDE DELLE PARTI DEL VEICOLO =====
   Ogni parte che si può scegliere (pallini numerati della home, elenco "Veicolo di riferimento")
   apre una scheda: a cosa serve, di che materiali è fatta, cosa si fa in carrozzeria.
   Valori dei materiali indicativi: variano da modello a modello (vedi manuale di riparazione del costruttore). */
(function(){
  const LAB = window.LAB, B = LAB.B, R = LAB.R, G = LAB.G;

  const INFO = {
    door:{name:'Portiera',
      fn:'Chiude l\'abitacolo e permette di salire e scendere. Negli urti laterali protegge chi sta dentro grazie al rinforzo interno. Ospita vetro, alzacristalli, serratura, maniglia e specchietto.',
      mat:['Pannello esterno («pelle») in '+B('lamiera d\'acciaio zincata')+', spessore circa 0,6-0,8 mm','Rinforzo interno e barra anti-intrusione in '+B('acciaio ad alta resistenza'),'Vetro temperato o laminato','Guarnizioni in gomma '+B('EPDM')+'; maniglia e modanature in plastica (ABS, PP) o metallo'],
      work:'Si '+G('smonta intera')+' per lavorarla comoda su cavalletti. Il pannello esterno si raddrizza, si stucca e si vernicia.'},
    lamiera:{name:'Lamiera della carrozzeria',
      fn:'È la «pelle» esterna e la struttura della scocca: dà la forma all\'auto e, deformandosi in modo controllato, assorbe l\'energia degli urti.',
      mat:[B('Acciaio a basso tenore di carbonio')+' o acciaio ad alta resistenza, zincato, circa 0,6-1 mm','Su alcuni modelli '+B('alluminio')+' (si lavora in modo diverso: non si scalda e non si batte come l\'acciaio)','Rinforzi interni incollati e saldati a punti'],
      work:'Si lavora in lattoneria con '+B('martello e tasso')+', estrattori e tiro. '+R('Non stirare la lamiera')+': meno stucco serve, meglio è.'},
    roof:{name:'Tetto',
      fn:'Chiude l\'abitacolo dall\'alto. Dà rigidità alla scocca e protezione nel ribaltamento; regge barre, antenna e tetto apribile.',
      mat:['Pannello in '+B('acciaio sottile')+' (circa 0,6-0,7 mm), a volte alluminio o vetro','Traverse di rinforzo '+B('incollate')+' sotto il pannello','Rivestimento interno e isolanti sotto']
      ,work:'Nel '+B('levabolli (PDR)')+' si spinge dall\'interno: le traverse incollate limitano l\'accesso, quindi si guardano bene prima di scegliere la tecnica.'},
    rear:{name:'Parafango posteriore',
      fn:'Chiude il lato posteriore della scocca (fiancata), collega tetto, passaruota e fanali. Fa parte della struttura portante e '+R('non si smonta')+': è saldata.',
      mat:['Lamiera d\'acciaio zincata, saldata a punti o incollata','Sopra la lamiera, lo strato di vernice originale: '+B('cataforesi, fondo, base, trasparente')+', in tutto circa 100-150 µm (valore indicativo)'],
      work:'In '+B('carteggiatura e stuccatura')+' lo strato di vernice è sottile: si carteggia con attenzione per '+R('non arrivare alla lamiera sana')+' senza motivo.'},
    tailgate:{name:'Portellone',
      fn:'Chiude il vano bagagli dietro. Si apre verso l\'alto, regge il lunotto, i fanali e spesso la telecamera di retromarcia.',
      mat:['Pannello esterno e rinforzo interno in '+B('acciaio')+' (a volte alluminio o plastica)','Cerniere o ammortizzatori a gas; guarnizione in gomma sul perimetro','Cablaggio per lunotto termico, tergilunotto e serratura'],
      work:'Prima di verniciarlo si smontano '+B('maniglia, tergilunotto e guarnizioni')+'. Il perimetro con la guarnizione si '+R('maschera con cura')+'.'},
    bumperF:{name:'Paraurti anteriore',
      fn:'Assorbe gli urti a bassa velocità e protegge fari e radiatore. Migliora l\'aerodinamica e riduce i danni al pedone.',
      mat:[B('Polipropilene (PP)')+' o miscele PP/EPDM, plastica flessibile','Dietro: assorbitore in schiuma '+B('EPS')+' e traversa in acciaio o alluminio','Griglie e sensori di parcheggio incastrati nella plastica'],
      work:'Si vernicia con '+B('promotore di adesione')+' e fondo flessibile. In '+B('mascheratura')+' si proteggono fari, griglie, sensori e gomma.'},
    hood:{name:'Cofano',
      fn:'Chiude il vano motore e lo protegge. Si deforma per ridurre il danno al pedone ed è importante per l\'aerodinamica.',
      mat:['Pannello esterno e pannello interno di rinforzo in '+B('acciaio')+' (alluminio su molte auto premium)','Bordi aggraffati e incollati','Pannello isolante fonoassorbente sotto'],
      work:'È una superficie ampia e piana: ideale per capire '+B('fondo, base e trasparente')+'. I difetti si vedono col riflesso della luce.'},
    fender:{name:'Parafango anteriore',
      fn:'Copre la ruota anteriore e si raccorda a cofano, portiera e paraurti. È imbullonato, quindi si può smontare.',
      mat:['Lamiera d\'acciaio zincata, a volte plastica o alluminio','Fissaggi a bulloni e clip; guarnizioni in gomma'],
      work:'Si smonta per riparare o verniciare bene i bordi. '+R('Segna le posizioni')+' prima di svitare per rimontare le fessure uguali.'},
    mirror:{name:'Specchietto',
      fn:'Permette di vedere dietro e di lato. Ha il vetro regolabile, spesso con motorino, riscaldamento e freccia.',
      mat:['Guscio in '+B('plastica (ABS/PP)')+', verniciato o nero opaco','Vetro specchiato, cablaggio elettrico'],
      work:'Prima di smontarlo si stacca il '+R('connettore elettrico')+'. In mascheratura si copre o si toglie.'},
    handle:{name:'Maniglia',
      fn:'Serve ad aprire la portiera dall\'esterno e contiene la serratura o il sensore di apertura.',
      mat:[B('Plastica')+' verniciata, cromata o nera; meccanismo in metallo e plastica'],
      work:'Si smonta o si maschera con nastro per non verniciarla e per non lasciare scalini di vernice.'},
    glass:{name:'Vetro',
      fn:'Dà visibilità e chiude l\'abitacolo. Il vetro laterale scende nella portiera.',
      mat:[B('Vetro temperato')+' (laterali) o '+B('laminato')+' (parabrezza), con guarnizioni in gomma'],
      work:'Si copre con '+B('carta e film')+' contro polvere e vernice; si tolgono le guarnizioni solo se serve.'},
    wheel:{name:'Ruota',
      fn:'Porta il peso dell\'auto e trasmette trazione, sterzo e frenata a terra.',
      mat:['Cerchio in '+B('acciaio o lega leggera')+', pneumatico in gomma con tele e cinture d\'acciaio'],
      work:'In mascheratura si coprono per evitare nebbia di vernice sulla gomma; a volte si smontano.'},
    bumperR:{name:'Paraurti posteriore',
      fn:'Come quello anteriore: assorbe urti lievi e protegge fanali e scarico.',
      mat:[B('PP o PP/EPDM')+', traversa interna in metallo, sensori di parcheggio'],
      work:'Plastica da verniciare con '+B('promotore di adesione')+' e prodotti flessibili.'},
    headlight:{name:'Fari',
      fn:'Illuminano la strada e segnalano l\'auto agli altri.',
      mat:['Corpo in plastica, lente in '+B('policarbonato')+' con rivestimento, lampade LED o alogene'],
      work:'Si '+G('proteggono sempre')+' con nastro e film: i solventi opacizzano il policarbonato.'}
  };
  /* parte mostrata da ciascun pallino della home */
  const PIN_PART = {smontaggio:'door', lattoneria:'lamiera', cristalli:'windshield', carteggiatura:'rear', incartamento:'bumperF', verniciatura:'hood'};

  const list = a => '<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
  const html = id => { const p = INFO[id.replace(/_l$/,'')]; if(!p) return '';
    return '<h4>A cosa serve</h4><p>'+p.fn+'</p><h4>Di che cosa è fatta</h4>'+list(p.mat)+'<h4>In carrozzeria</h4><p>'+p.work+'</p>'+
      '<p class="pnote">Valori indicativi: guarda sempre il manuale del costruttore.</p>'; };

  /* scheda sopra il modello: id parte, id fase (facoltativo) */
  function card(host, partId, stationId){
    const old = host.querySelector('.partcard'); if(old) old.remove();
    const p = INFO[partId]; if(!p) return null;
    const c = LAB.el('aside','partcard'); c.setAttribute('role','dialog'); c.setAttribute('aria-label','Scheda: '+p.name);
    if(stationId){ c.dataset.st = stationId; }
    const d = stationId && LAB.stations[stationId];
    c.innerHTML = '<div class="pch"><span class="pcn">'+(d ? d.num : '')+'</span><h3>'+p.name+'</h3><button type="button" class="pcx" aria-label="Chiudi la scheda">✕</button></div>'+
      '<div class="pcb">'+html(partId)+'</div>'+
      (d ? '<button type="button" class="btn primary pcgo">'+LAB.icon(stationId)+' Apri la fase '+d.num+': '+d.short+'</button>' : '');
    const close = ()=>{ c.remove(); host.querySelectorAll('.pin.sel').forEach(b=>b.classList.remove('sel')); document.removeEventListener('keydown', esc); };
    const esc = e=>{ if(e.key==='Escape') close(); };
    c.querySelector('.pcx').onclick = close; document.addEventListener('keydown', esc);
    if(d) c.querySelector('.pcgo').onclick = ()=>{ close(); LAB.openStationView(stationId); };
    host.appendChild(c); c.querySelector('.pcx').focus({preventScroll:true});
    return c;
  }
  LAB.parts = {INFO, PIN_PART, html, card};
})();
