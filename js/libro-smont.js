/* ===== TEORIA SMONTAGGIO: capitoli di approfondimento (non sono nel libro) =====
   Fonti: CEI 11-27 e CEI C.1317 (sicurauto.it, puntosicuro.it, CNI), manuali Tesla di riparazione carrozzeria,
   cataloghi di clip e rivetti (Essentra, LISI Automotive, Tooled-Up), schede su airbag (Kia, Volvo, SicurAUTO, MASE). Testi riscritti con parole nostre. */
(function(){
  const LAB = window.LAB, B = LAB.B, R = LAB.R, G = LAB.G;
  const D = window.LAB.libroData; if(!D || !D.stations || !D.stations.smontaggio) return;
  const K = (k,t)=>'<button type="button" class="kw" data-k="'+k+'">'+t+'</button>';
  const P = (id,t,fig,cap,src,html)=>({id,t,fig,cap,src,html});
  const APP = 'Approfondimento (non è nel libro)';
  const L = (u,t)=>'<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>';

  const CH = [
    {t:'Perché e come si smonta', pages:[
      P('sm-perche','Perché si smonta','generica','Smontare costa tempo, ma evita mascherature lunghe e bordi mal verniciati.',APP,
        '<p>Si smontano i pezzi per '+B('raggiungere bene la zona')+' da riparare e per verniciare anche i '+B('bordi')+': con il pezzo attaccato resterebbe uno scalino di vernice o una linea di mascheratura.</p>'+
        '<p>Si smonta tutto ciò che è '+B('fragile, vicino o in plastica')+' e si rovinerebbe con levigatura, calore o vernice: maniglie, modanature, fanali, specchietti, stemmi.</p>'+
        '<p>Il pezzo smontato si lavora meglio e in modo più sicuro. Però ogni vite tolta va rimessa: '+R('uno smontaggio fatto male costa più del lavoro stesso')+'.</p>'),
      P('sm-seq','La sequenza di lavoro','viti_ordinate','Procedura, foto, protezioni, viti e clip, connettori, riordino. Poi il rimontaggio al contrario.',APP,
        '<ol><li>'+B('Leggi la procedura')+' del costruttore: indica l\'ordine, le viti nascoste e le coppie di serraggio.</li>'+
        '<li>'+B('Fotografa')+' il pezzo e i collegamenti, prima di toccarli.</li>'+
        '<li>'+B('Proteggi')+' la vernice vicina con teli e nastro.</li>'+
        '<li>Se ci sono elettronica o airbag: '+R('metti in sicurezza l\'impianto')+' (vedi il capitolo sulla sicurezza).</li>'+
        '<li>Togli '+B('viti')+' e sgancia '+B('clip')+'.</li>'+
        '<li>Scollega i '+B('connettori')+', senza tirare i cavi.</li>'+
        '<li>Togli il pezzo, in due persone se è pesante, e appoggialo su un '+B('supporto pulito')+'.</li>'+
        '<li>Riponi viti e clip in contenitori '+B('etichettati')+' e segna tutto sulla scheda lavoro.</li></ol>'+
        '<p>Il rimontaggio si fa nell\'ordine inverso. '+G('Se avanza una vite, qualcosa è sbagliato.')+'</p>')]},

    {t:'Viti, clip e fissaggi', pages:[
      P('sm-viti2','Viti: impronta e chiave giusta','tre_viti','L\'attrezzo deve riempire l\'impronta: così non si spana la vite.',APP,
        '<p>La testa della vite ha un\'impronta: '+B('croce')+' (Phillips), '+B('Torx')+' a stella, '+B('esagonale')+' o a taglio. Serve l\'attrezzo della '+B('stessa forma e misura')+'.</p>'+
        '<p>Un attrezzo troppo piccolo o di forma sbagliata gira a vuoto e '+R('spana')+' la testa: poi la vite non si toglie più. Si preme bene l\'attrezzo nell\'impronta e si gira lentamente.</p>'+
        '<p>Le viti sul pezzo spesso sono '+B('nascoste')+' sotto tappi in plastica, guarnizioni, cappucci o dietro i fari: la procedura del costruttore le indica.</p>'+
        '<p>Con una vite spanata si ferma il lavoro: si usa un '+B('estrattore per viti')+' o un metodo adatto, senza rovinare il pezzo.</p>'),
      P('sm-clip2','I tipi di clip','clip','Clip a pressione, a spillo, a quarto di giro: ognuna si toglie a modo suo.',APP,
        '<p>I rivestimenti e i paraurti sono fissati con tanti tipi di clip di plastica:</p>'+
        '<ul><li><b>A pressione</b> (a spinta): entrano in un foro e restano bloccate; si tolgono con la leva o con l\'estrattore.</li>'+
        '<li><b>Ad abete</b> (fir tree): il gambo ha alette flessibili che si allargano nel foro e tengono forte.</li>'+
        '<li><b>A spillo o a doppia parte</b>: si spinge prima lo spillo centrale, poi si sfila la clip.</li>'+
        '<li><b>A quarto di giro</b>: si ruotano per aprirle, comode per pannelli che si tolgono spesso.</li></ul>'+
        '<p>Molte si '+R('rompono o si deformano')+' allo smontaggio: tieni una scorta di clip uguali. Una clip rotta non tiene il pezzo e provoca rumori.</p>'),
      P('sm-leve','Leve e attrezzi in plastica','generica','La plastica non graffia la vernice e non segna il pannello.',APP,
        '<p>Per modanature, pannelli e clip si usano '+B('leve in plastica')+' di forme diverse, a lama piatta, a forcella o a gancio, e pinze estrattrici per clip.</p>'+
        '<p>Il cacciavite in metallo '+R('graffia')+' vernice e plastica e spezza le clip. Se serve un\'altra leva, si mette del '+B('nastro')+' sul bordo del pannello.</p>'+
        '<p>Si fa leva '+B('vicino alla clip')+', non in mezzo al pannello, e con movimento lento: la clip deve uscire dal suo foro senza strappi.</p>'),
      P('sm-coppia','Coppie di serraggio e rimontaggio','tre_viti','Troppa forza spana la filettatura, troppa poca lascia il pezzo allentato.',APP,
        '<p>Ogni vite ha una '+B('coppia di serraggio')+' indicata dal costruttore, in newton metro (Nm). Si stringe con la '+B('chiave dinamometrica')+' dove richiesto.</p>'+
        '<p>Viti diverse per lunghezza o filetto non si scambiano. Dove la procedura lo prevede, '+B('viti e dadi si sostituiscono')+' (per esempio quelli autobloccanti o a deformazione), perché da usati non tengono più come nuovi.</p>'+
        '<p>Dopo il rimontaggio si controllano '+B('luci, giochi e allineamento')+' del pezzo: luci uniformi tra pannello e parti vicine.</p>')]},

    {t:'Cablaggi e connettori', pages:[
      P('sm-conn','Connettori: si sganciano, non si tirano','generica','Premi la linguetta, poi sfila il connettore dalla sua presa.',APP,
        '<p>Fari, luci, sensori di parcheggio, alzacristalli e specchietti sono collegati con '+B('connettori')+'. Ogni connettore ha una '+B('linguetta o una levetta di sgancio')+': si preme e poi si sfila.</p>'+
        '<p>Tirare il cavo '+R('strappa i fili')+' dal connettore e rovina i contatti. Si afferra sempre il '+B('corpo del connettore')+'.</p>'+
        '<p>Prima di scollegare: '+B('fotografa')+' il collegamento e, se serve, segnalo con nastro. Un paraurti con sensori non va tirato via finché i connettori sono collegati.</p>'+
        '<p>Con la spina sporca o ossidata si usa spray per contatti. Non si tagliano mai i cavi per fare prima.</p>')]},

    {t:'Sicurezza: batteria e airbag', pages:[
      P('sm-bat','Batteria a 12 V','generica','Si scollega prima il polo negativo, che è la massa dell\'auto.',APP,
        '<p>Prima di lavorare vicino a airbag, centraline, sensori e cablaggi si '+B('mette in sicurezza l\'impianto')+'. Si spegne il quadro, si toglie la chiave e si scollega la batteria.</p>'+
        '<p>Si stacca prima il polo '+B('negativo')+' (massa): se la chiave tocca la carrozzeria non si fanno scintille né cortocircuiti. Al rimontaggio si ricollega per ultimo.</p>'+
        '<p>Scollegare la batteria cancella orologio, radio e memorie: si seguono le istruzioni del costruttore e, dove serve, si fa la '+B('procedura di inizializzazione')+' (finestrini, sensori).</p>'),
      P('sm-airbag','Airbag e pretensionatori','generica','Dentro ci sono cariche pirotecniche: un errore può farli aprire.',APP,
        '<p>Un airbag si apre perché una centralina manda un impulso elettrico a un '+B('detonatore')+' che accende la carica: si gonfia in pochi millesimi di secondo.</p>'+
        '<p>Dopo lo spegnimento l\'impianto può restare '+B('carico per un po\'')+'. Si scollega la batteria e si '+B('aspetta il tempo indicato dal costruttore')+' prima di toccare moduli e connettori degli airbag.</p>'+
        '<p>Anche i '+B('pretensionatori delle cinture')+' sono pirotecnici. Non si fanno cadere, non si scaldano, non si aprono.</p>'+
        '<p>Un modulo smontato si appoggia con il lato di apertura '+B('verso l\'alto')+', lontano da calore, urti e persone. Dopo un\'attivazione il vano è '+R('molto caldo')+': non si tocca subito.</p>'+
        '<p>Dopo un incidente con airbag aperti vanno sostituiti i componenti indicati dal costruttore, come la centralina di ritenuta o il fusibile pirotecnico di scollegamento batteria, dove presente. I moduli '+R('non si buttano come rifiuto comune')+': seguono le regole per i veicoli fuori uso.</p>')]},

    {t:'Auto elettriche e ibride', pages:[
      P('sm-hv','Alta tensione: cosa cambia','generica','I cavi arancioni portano tensioni che possono essere pericolose per la vita.',APP,
        '<p>Le auto elettriche e ibride hanno oltre alla batteria a 12 V una '+B('batteria di trazione ad alta tensione')+'. La norma CEI C.1317 considera i veicoli con sistema di propulsione sopra '+B('60 V in corrente continua o 25 V in alternata')+' e fino a 1000 V in alternata o 1500 V in continua.</p>'+
        '<p>I cavi dell\'alta tensione sono '+B('arancioni')+'. Componenti come batteria, inverter e compressore del clima sono collegati a questa rete.</p>'+
        '<p>Spegnere l\'auto '+R('non basta')+': alcune parti conservano energia anche dopo lo spegnimento. La semplice disattivazione del veicolo non equivale quindi all\'assenza di rischio elettrico.</p>'),
      P('sm-hv2','Chi può fare cosa (PEC, PAV, PES, PEI)','generica','Il carrozziere non è esentato: conta il tipo di lavoro, non il mestiere.',APP,
        '<p>La CEI 11-27 distingue le persone in base alla formazione:</p>'+
        '<ul><li><b>PEC</b> (persona comune): non ha formazione elettrica e non lavora a contatto con le parti in tensione.</li>'+
        '<li><b>PAV</b> (persona avvertita): lavora sotto la supervisione di una PES.</li>'+
        '<li><b>PES</b> (persona esperta): esegue lavori elettrici in autonomia.</li>'+
        '<li><b>PEI</b> (persona idonea): è una PES o PAV con l\'idoneità per i lavori sotto tensione.</li></ul>'+
        '<p>La norma non guarda la professione ma il '+B('tipo di lavoro')+': sostituire una gomma su un\'auto integra non è un lavoro elettrico; se l\'auto è '+R('danneggiata')+' e si può toccare una parte scoperta, il lavoro diventa elettrico e servono le qualifiche adatte.</p>'+
        '<p>La formazione si aggiorna almeno ogni cinque anni. Chi non è abilitato non tocca i cavi arancioni né il pacco batteria: li fa scollegare da chi può.</p>'),
      P('sm-hv3','La procedura di messa in sicurezza','generica','Spegni, avvisa, scollega, aspetta, misura: solo dopo si lavora.',APP,
        '<p>La procedura esatta dipende dal costruttore, ma segue sempre questi passaggi:</p>'+
        '<ol><li>'+B('Spegni')+' l\'auto e allontana la chiave, così nessuno può riavviarla.</li>'+
        '<li>Segnala la '+B('zona di lavoro')+' con cartelli e transenne: è tutto il veicolo e lo spazio necessario.</li>'+
        '<li>Indossa '+B('guanti isolanti controllati')+', occhiali e scarpe. Gli attrezzi devono essere a norma.</li>'+
        '<li>Disattiva il sistema con il '+B('connettore di servizio')+' (service plug) o la procedura indicata.</li>'+
        '<li>Attendi il '+B('tempo di scarica')+' del costruttore.</li>'+
        '<li>'+B('Misura con un tester')+' che non ci sia tensione sui punti interessati.</li></ol>'+
        '<p>Solo dopo la misura il lavoro può cominciare. Serve anche chi sia formato per il '+B('primo soccorso')+' in caso di folgorazione o arco elettrico. Fonti: '+L('https://www.sicurauto.it/b2b-auto-flotte/riparazione-auto-elettriche-in-arrivo-la-norma-specifica-cei-c-1317/','SicurAUTO · CEI C.1317')+', '+L('https://www.puntosicuro.it/view-pdf/veicoli-elettrici-ibridi-la-nuova-cei-ts-78-24-1-il-rischio-elettrico-AR-26939/','PuntoSicuro · rischio elettrico')+'.</p>')]},

    {t:'Pezzi, DPI e riordino', pages:[
      P('sm-dpi','Protezioni e movimentazione','viti_ordinate','Guanti, occhiali, scarpe, tuta. Pezzi pesanti in due persone.',APP,
        '<p>I bordi della lamiera tagliano, le schegge saltano negli occhi e i pezzi cadono sui piedi: servono '+B('guanti, occhiali, scarpe antinfortunistiche e tuta')+'.</p>'+
        '<p>Una '+B('portiera')+' pesa parecchio: si toglie in '+B('due persone')+', sostenendola prima di liberare le ultime viti o i cardini. Un '+B('paraurti')+' è leggero ma ingombrante e si rovina facilmente.</p>'+
        '<p>Il '+B('vetro')+' del finestrino si alza e si blocca con nastro prima di togliere il pannello interno, altrimenti scorre e può rompersi.</p>'),
      P('sm-ripo','Dove si appoggia il pezzo','generica','Su cavalletto o carrello imbottito, con la faccia verniciata protetta.',APP,
        '<p>Il pezzo smontato si appoggia su un '+B('cavalletto o carrello imbottito')+', mai sul pavimento e mai in piedi sul bordo, perché si graffia o si piega.</p>'+
        '<p>Viti e clip stanno in '+B('sacchetti etichettati')+' per pezzo e posizione; le viti di zone diverse non si mescolano.</p>'+
        '<p>A fine smontaggio si controlla che non ci siano '+B('graffi, clip rotte o viti mancanti')+' e si segna sulla scheda lavoro ciò che è stato tolto. Questa scheda guida il rimontaggio.</p>'),
      P('sm-err','Errori frequenti','generica','Quasi tutti nascono dalla fretta e dall\'attrezzo sbagliato.',APP,
        '<ul><li>Forzare le clip: '+R('si rompono')+'.</li>'+
        '<li>Cacciavite in metallo sulla vernice: graffi.</li>'+
        '<li>Tirare i cavi invece di sganciare i connettori.</li>'+
        '<li>Non scollegare la batteria prima di toccare airbag o sensori.</li>'+
        '<li>Mischiare le viti di pezzi diversi.</li>'+
        '<li>Appoggiare i pezzi verniciati sul pavimento.</li>'+
        '<li>Lavorare su cavi arancioni senza formazione e senza misurare l\'assenza di tensione.</li></ul>')]}
  ];

  const old = D.stations.smontaggio;
  D.stations.smontaggio = old.slice(0,1).concat(CH, old.slice(1));
})();
