/* ===== TEORIA CAMBIO CRISTALLI (approfondimento, non è nel libro) =====
   Fonti consultate: Carglass / SicurAUTO ("Come si cambia il parabrezza"), schede e guide Sika per vetri auto (primer, tempo aperto,
   tempo di guida sicura MDAT, ricalibrazione ADAS), procedura 3M per sostituzione parabrezza, manuali di riparazione Tesla,
   articoli su lunotto e sbrinatore (Quotidiano.net, ScegliAuto). Testi riscritti con parole nostre. */
(function(){
  const LAB = window.LAB, B = LAB.B, R = LAB.R, G = LAB.G;
  const D = LAB.libroData; if(!D || !D.stations) return;
  const P = (id,t,fig,cap,src,html)=>({id,t,fig,cap,src,html});
  const APP = 'Approfondimento (non è nel libro)';
  D.stations.cristalli = [
    {t:'I vetri dell\'auto', pages:[
      P('cr-tipi','Stratificato e temperato','generica','Il parabrezza trattiene i frammenti, il lunotto e i laterali si sbriciolano.',APP,
        '<p>Il '+B('parabrezza')+' è in '+B('vetro stratificato')+': due lastre unite da una pellicola di plastica. Se si rompe, i frammenti restano attaccati alla pellicola e non feriscono.</p>'+
        '<p>Il '+B('lunotto')+' e i '+B('vetri laterali')+' sono in genere '+B('temperati')+': se si rompono si riducono in tanti granelli piccoli e poco taglienti.</p>'+
        '<p>Alcuni vetri sono '+B('acustici')+' (pellicola che riduce il rumore), '+B('atermici')+' (fermano parte del calore del sole) o '+B('riscaldati')+'.</p>'),
      P('cr-ruolo','A cosa serve il parabrezza','generica','Non è solo un vetro: fa parte della sicurezza.',APP,
        '<p>Il parabrezza è '+B('incollato')+' alla scocca e ne aumenta la '+B('rigidità')+'. In un urto sostiene anche l\'airbag del passeggero, che si appoggia sul vetro per gonfiarsi nella direzione giusta.</p>'+
        '<p>Per questo '+R('un vetro incollato male può staccarsi')+' proprio quando serve. È il motivo per cui la procedura va seguita con precisione.</p>'),
      P('cr-marchi','Marchi e codici','generica','Il vetro nuovo deve avere la stessa omologazione e lo stesso codice.',APP,
        '<p>Sul vetro sono stampati il '+B('marchio di omologazione')+' e un codice. Il ricambio deve essere '+B('equivalente all\'originale')+': stessa forma, spessore, fascia colorata, area per sensori e telecamera.</p>'+
        '<p>I '+B('puntini neri')+' e la banda nera sul bordo (serigrafia) coprono la linea di adesivo e la '+B('proteggono dai raggi UV')+'.</p>')]},
    {t:'Smontaggio del vetro vecchio', pages:[
      P('cr-prep','Prima di iniziare','generica','Protezioni per le persone e per l\'auto.',APP,
        '<p>Si indossano '+B('guanti antitaglio, occhiali e scarpe di sicurezza')+'. Si copre la '+B('plancia')+' e il cofano con un telo, perché schegge e adesivo graffiano e macchiano.</p>'+
        '<p>Si lavora al coperto, a vettura ferma, con '+B('un aiutante')+': il vetro è grande, pesante e scivoloso.</p>'),
      P('cr-taglio','Il taglio dell\'adesivo','clip','Filo, coltello elettrico o coltello a freddo: si taglia l\'adesivo, non si forza il vetro.',APP,
        '<ol><li>Smonta '+B('tergicristalli, mascherina, guarnizione superiore e cornici')+' con leve di plastica.</li>'+
        '<li>Scollega i '+B('cavi dello specchietto')+', del sensore pioggia e della telecamera.</li>'+
        '<li>Taglia il cordolo con il '+B('filo')+', il '+B('coltello elettrico')+' o il '+B('coltello a freddo')+'.</li>'+
        '<li>Solleva il vetro con le '+B('ventose')+' e appoggialo su un supporto imbottito.</li></ol>'+
        '<p>'+R('Non si strappa il vetro')+': si rovinerebbero vernice e flangia.</p>'),
      P('cr-flangia','La flangia','generica','Si lascia uno strato sottile e uniforme di vecchio adesivo.',APP,
        '<p>Sulla flangia si taglia il vecchio adesivo a '+B('1-2 mm')+' di spessore, uniforme. Su questo strato il nuovo adesivo aderisce bene, purché sia '+B('pulito')+'.</p>'+
        '<p>Si aspirano i residui di vetro. Dove la vernice è graffiata o la lamiera è nuda si passa il '+B('primer per lamiera')+'. Il primer '+R('non va steso sopra l\'adesivo vecchio')+'.</p>'),
      P('cr-ruggine','Ruggine','generica','Piccola: si tratta. Con fori: prima la carrozzeria.',APP,
        '<p>La ruggine '+B('superficiale')+' si carteggia con carta fine e si protegge con un fondo. Se la lamiera è '+R('bucata')+' si ferma il lavoro e l\'auto va prima in carrozzeria: un adesivo su lamiera marcia non tiene.</p>')]},
    {t:'Adesivo e primer', pages:[
      P('cr-adesivo','L\'adesivo poliuretanico','generica','Indurisce con l\'umidità dell\'aria.',APP,
        '<p>L\'adesivo è un '+B('poliuretano monocomponente')+': indurisce grazie all\'umidità dell\'aria. Con il '+B('freddo')+' si indurisce più lentamente, con il '+B('caldo e l\'umidità alta')+' il tempo di lavorazione si accorcia.</p>'+
        '<p>Si controllano '+B('scadenza')+' e conservazione della cartuccia, e si segna il '+B('lotto')+' sul documento di lavoro.</p>'),
      P('cr-primer','Il primer','generica','Si stende uniforme e si aspetta che evapori.',APP,
        '<p>Il primer ('+B('per vetro')+' sul bordo nero, '+B('per lamiera')+' dove manca la vernice) serve a far '+B('aderire')+' l\'adesivo. Si applica con un applicatore pulito, in strato uniforme, senza gocciolare.</p>'+
        '<p>Poi si aspetta l\'evaporazione, in genere '+B('qualche minuto')+' (almeno 3 per alcuni prodotti): vedi la scheda. Si richiude subito il flacone.</p>'+
        '<p>Mani nude sul bordo preparato: '+R('vietato')+'. Il grasso rovina l\'adesione.</p>'),
      P('cr-cordolo','Il cordolo','generica','Triangolare, continuo, senza interruzioni.',APP,
        '<p>Il beccuccio si taglia a '+B('V')+' per ottenere un cordolo '+B('triangolare')+', alto circa 12-14 mm e largo circa 8 mm. Si stende con pressione costante sul perimetro, curando gli '+B('angoli')+'.</p>'+
        '<p>Un cordolo '+R('interrotto')+' lascia passare acqua e aria (rumori, infiltrazioni).</p>'),
      P('cr-posa','La posa','generica','Con le ventose, entro il tempo aperto.',APP,
        '<p>Prima si '+B('prova il vetro a secco')+' e si segnano i riferimenti con il nastro. Poi si stende l\'adesivo e si posa il vetro con le ventose, tra due persone, in un solo movimento.</p>'+
        '<p>Il '+B('tempo aperto')+' è il tempo utile per correggere la posizione: più breve con il caldo. Si preme dove serve, senza schiacciare il cordolo, e si toglie subito l\'adesivo in eccesso con un panno.</p>')]},
    {t:'Sensori e ADAS', pages:[
      P('cr-sensori','Sensore pioggia e telecamera','generica','Si smontano, si rimontano con cura, si provano.',APP,
        '<p>Dietro lo specchietto ci sono spesso il '+B('sensore pioggia e luce')+', la '+B('telecamera')+' dei sistemi di assistenza e a volte un microfono.</p>'+
        '<p>I connettori si sganciano premendo la linguetta, '+R('mai tirando il cavo')+'. La lente non si tocca. Il '+B('cuscinetto ottico')+' del sensore pioggia si cambia: non è riutilizzabile.</p>'),
      P('cr-adas','Ricalibrazione ADAS','generica','Dopo il vetro la telecamera va ricalibrata.',APP,
        '<p>ADAS indica i sistemi di assistenza alla guida (frenata d\'emergenza, mantenimento corsia). Dopo il cambio del parabrezza la telecamera '+B('va ricalibrata')+', secondo le indicazioni del costruttore.</p>'+
        '<p>La calibrazione può essere '+B('statica')+' (con pannelli di riferimento) o '+B('dinamica')+' (guida su strada con strisce chiare). Contano pavimento piano, pneumatici gonfi e luce adeguata. Al cliente si dà il '+B('rapporto di calibrazione')+'.</p>'+
        '<p>Senza calibrazione i sistemi possono lavorare male: '+R('si spiega al cliente che non vanno considerati attivi')+'.</p>')]},
    {t:'Il lunotto', pages:[
      P('cr-lunotto','Lunotto e sbrinatore','generica','Vetro temperato con fili stampati.',APP,
        '<p>Il lunotto è in genere '+B('temperato')+' e ha le '+B('tracce dello sbrinatore')+' stampate sulla superficie interna. Spesso porta anche l\'antenna e la terza luce stop.</p>'+
        '<p>Si scollegano i '+B('terminali')+' e i cablaggi, si stacca il tergilunotto, si controlla la '+B('guarnizione')+' e si rimonta tutto sul vetro nuovo.</p>'+
        '<p>Le tracce non si raschiano con lame: si puliscono con panno morbido e alcol. Un tester misura la '+B('continuità')+' dei fili.</p>'),
      P('cr-guarn','Lunotto con guarnizione o incollato','generica','Due sistemi di montaggio.',APP,
        '<p>Alcuni lunotti hanno una '+B('guarnizione in gomma')+': si usa una cordina nella scanalatura per tirare il labbro sopra la flangia, con acqua e sapone neutro come lubrificante.</p>'+
        '<p>Altri sono '+B('incollati')+' come il parabrezza: primer, cordolo continuo e attesa.</p>')]},
    {t:'Riparazione, tempi e consegna', pages:[
      P('cr-ripara','Riparare o sostituire','generica','Una piccola scheggiatura si ripara; una crepa lunga no.',APP,
        '<p>Una '+B('scheggiatura piccola')+' (non sul bordo, non davanti agli occhi del guidatore) si ripara in circa '+B('mezz\'ora')+' iniettando '+B('resina')+' e indurendola con luce UV. Il segno resta, ma il vetro riprende solidità.</p>'+
        '<p>Una '+R('crepa lunga')+', una scheggiatura sul bordo o nel campo visivo del guidatore richiedono la '+B('sostituzione')+'.</p>'),
      P('cr-tempi','Tempi di attesa','generica','Il tempo di guida sicura dipende dall\'adesivo.',APP,
        '<p>Il tempo minimo prima di rimettersi alla guida (MDAT) '+B('dipende dall\'adesivo')+', dalla temperatura, dall\'umidità e dagli airbag. Con adesivi rapidi può bastare circa '+B('un\'ora')+'; con quelli standard si aspetta di più. La sostituzione dura in genere '+B('un\'ora e mezza')+' circa.</p>'+
        '<p>Le chiavi si consegnano '+R('dopo')+' quel tempo, mai prima.</p>'),
      P('cr-consegna','La consegna','consegna','Pulizia, prova, istruzioni e documenti.',APP,
        '<p>Si pulisce il vetro, si provano '+B('tergicristalli, sensori e sbrinatore')+', si controlla il cordolo da fuori e i rumori nella prova su strada.</p>'+
        '<p>Al cliente si dice di '+B('non sbattere le porte')+' e di evitare il lavaggio con idropulitrice nelle prime 24 ore. Si lascia il documento di lavoro con i lotti e, se serve, il rapporto di calibrazione.</p>'),
      P('cr-errori','Errori da evitare','generica','Quasi tutti nascono dalla fretta.',APP,
        '<ul><li>Saltare il primer o usarlo scaduto.</li><li>Cordolo interrotto o troppo basso.</li><li>Vetro non centrato o con distanziali dimenticati.</li>'+
        '<li>Toccare il bordo pulito con le mani.</li><li>Consegnare le chiavi prima del tempo.</li><li>Dimenticare la calibrazione ADAS.</li><li>Lavorare senza guanti, occhiali e aiutante.</li></ul>')]}
  ];
})();
