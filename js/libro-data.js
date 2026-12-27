/* ===== CONTENUTI DEL LIBRO DI DIDATTICA =====
   Base: «Apprendista carrozziere, vol. 2» (pagine indicate in ogni foglio). Dove il libro non copre l'argomento
   (levabolli, mascheratura, dettagli sulle carte abrasive, ugelli, paste) il foglio è segnato «Approfondimento» e rimanda alle fonti.
   Struttura: stations[id].chapters[].pages[] · kw[id] = parola chiave con elenco di voci e scheda di dettaglio.
   Per aggiungere una pagina basta un oggetto {id,t,fig,cap,src,html}; per una parola chiave un oggetto in kw e K('id','testo') nel testo. */
(function(){
  const LAB = window.LAB, B = LAB.B, R = LAB.R, G = LAB.G;
  const K = (k, t) => '<button type="button" class="kw" data-k="'+k+'">'+t+'</button>';
  const L = (u, t) => '<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>';
  const BOOK = 'Libro, ';
  const APP = 'Approfondimento (non è nel libro)';

  /* ---------- PAROLE CHIAVE ---------- */
  const SRC = {
    kmk:['KMK Refinish: guida completa alla carteggiatura','https://www.kmk-refinish.it/it-it/blog/guida-completa-alla-carteggiatura-auto'],
    m3carte:['3M Italia: carteggiatura auto','https://www.3mitalia.it/3M/it_IT/collision-repair-it/processi-di-riparazione-e-finitura-dei-veicoli/carteggiatura-auto/'],
    care:['The Care: come stuccare l\'auto','https://the-care.it/it/blog/come-stuccare-lauto-guida-passo-dopo-passo-n64'],
    star:['Stardust Colors: come usare lo stucco','https://www.stardustcolors.it/content/276-riempire'],
    crop:['CROP / Nonpaints: stucco da carrozzeria','https://www.nonpaints.com/it/blog/post/stucco-da-carrozzeria-quale-stucco-mi-serve-e-come-si-fa'],
    gomme1:['Al Volante: come si leggono le sigle di un pneumatico','https://www.alvolante.it/da_sapere/vivere-l-auto/come-si-leggono-sigle-un-pneumatico-e-cosa-significano-382512'],
    gomme2:['Autoblog: marcature sugli pneumatici','https://www.autoblog.it/post/marcature-pneumatici-significati'],
    gomme3:['Motor1: etichetta e dimensioni degli pneumatici','https://it.motor1.com/news/398661/etichetta-dimensioni-pneumatici-come-leggerle/'],
    ponte1:['Puntosicuro: la sicurezza nel sollevamento del veicolo','https://www.puntosicuro.it/materiale-informativo-C-64/autoriparazione-la-sicurezza-nel-sollevamento-del-veicolo-AR-16905/'],
    ponte2:['Suva: lista di controllo sui sollevatori per veicoli','https://www.suva.ch/it-ch/download/liste-di-controllo/sollevatori-per-veicoli/sollevatori-per-veicoli--67102.i'],
    ponte3:['Automobilista.it: manutenzione dei ponti sollevatori','https://www.automobilista.it/come-fare-la-manutenzione-dei-ponti-sollevatori-per-auto/'],
    pdr1:['Quotidiano Motori: il levabolli e la grandine','https://motori.quotidiano.net/comefare/levabolli-grandine-carglass.htm'],
    pdr2:['Würth Academy: scheda corso Levabolli (PDR)','https://www.wuerth.it/academy/wp-content/uploads/2025/01/Scheda_LEVABOLLI.pdf'],
    pdr3:['CROP: riparazioni PDR','https://www.nonpaints.com/it/spot-repair/riparazioni-pdr-e-pbs'],
    pdr4:['ACI: il tirabolli, vantaggi e limiti','https://www.lautomobile.aci.it/?p=13985'],
    ugelli:['CROP: pistola HVLP e scelta dell\'ugello','https://www.nonpaints.com/it/crop-aerografo-hvlp-black-serial-con-tazza-superiore'],
    hvlp:['Graco: pistole HVLP (pressione al cappello max 0,7 bar)','https://www.graco.com/content/dam/graco/tech_documents/manuals/407/407194/3A9364IT-D.pdf'],
    luc1:['3M: catalogo prodotti carrozzeria (paste, polish, tamponi)','https://multimedia.3m.com/mws/media/2281238O/3m-aad-product-catalogue-2023-emea-italy-it.pdf'],
    luc2:['Henkel Teroson: brochure lucidatura professionale','https://dm.henkel-dam.com/is/content/henkel/Brochure_Polish'],
    mask1:['3M Italia: nastri e carta per mascheratura','https://www.3mitalia.it/3M/it_IT/p/c/nastri/nastri-per-mascherature-e-carta/i/automotive/autocarrozzeria'],
    mask2:['tesa 4309: nastro per verniciatura, forno fino a 120 °C','https://tesa.com/it-it/professional/tesa-4309-pv1.html']
  };
  const S = (...ids) => ids.map(i=>SRC[i]);
  const row = (a,b) => [a,b];

  const KW = {
    carte:{t:'Carte abrasive', icon:'disco', intro:'Il numero con la P dice quanto è fine la grana: '+B('più il numero è alto, più la grana è fine')+'. I valori sono indicativi: leggi sempre la '+B('scheda tecnica')+' del prodotto.',
      items:[
        {n:'P40 – P60', tag:'Grana molto grossa', rows:[row('Uso','Togliere ruggine, vecchia vernice o stucco in grande quantità.'),row('Si usa con','Disco o striscia su levigatrice, a secco.'),row('Attenzione','Lascia '+R('graffi profondi')+': poi vanno tolti con grane più fini, passo dopo passo.')]},
        {n:'P80', tag:'Sgrossatura', rows:[row('Uso','Portare il danno fino alla lamiera nuda e sagomare lo stucco ancora grosso.'),row('Si usa con','Levigatrice rotorbitale o blocco.'),row('Attenzione','Non è una grana di finitura. '+R('Non saltare più di 2 grane')+' quando passi alla successiva.')]},
        {n:'P120', tag:'Modellare', rows:[row('Uso','Togliere i graffi del P80 e dare forma allo stucco.'),row('Si usa con','Blocco di carteggiatura o levigatrice.'),row('Consiglio','Lavora a movimenti incrociati, con la '+B('spia di carteggiatura')+'.')]},
        {n:'P150 – P180', tag:'Livellare lo stucco', rows:[row('Uso','Livellare lo stucco fino a vedere la forma giusta della portiera.'),row('Si usa con','Blocco lungo o flessibile secondo la curva.'),row('Consiglio','Controlla con la mano e la luce radente: gli alti e bassi si sentono.')]},
        {n:'P240', tag:'Affinare', rows:[row('Uso','Affinare stucco e fondi prima di passare alla finitura.'),row('Si usa con','Levigatrice o blocco, a secco.')]},
        {n:'P320 – P400', tag:'Finitura dello stucco', rows:[row('Uso','Superficie liscia, pronta per il fondo.'),row('Si usa con','Blocco o levigatrice.'),row('Consiglio','Dopo l\'ultima grana, '+B('sgrassa e soffia via la polvere')+' prima del fondo.')]},
        {n:'P400 – P600', tag:'Fondo prima del colore', rows:[row('Uso','Carteggiare il fondo riempitivo prima di applicare la base.'),row('Si usa con','Disco fine a secco, o carta ad acqua.'),row('Attenzione','Le basi metallizzate vogliono una grana più fine: segui la scheda.')]},
        {n:'P800 – P1000', tag:'Opacizzare', rows:[row('Uso','Opacizzare la vernice vecchia perché la nuova si «aggrappi».'),row('Si usa con','Carta ad acqua o spugna abrasiva.'),row('Attenzione','Su pezzi con bordi e spigoli '+R('si arriva alla lamiera molto in fretta')+'.')]},
        {n:'P1500 – P3000', tag:'Lucidatura', rows:[row('Uso','Togliere buccia d\'arancia e puntini dal trasparente, prima della pasta abrasiva.'),row('Si usa con','Carta o disco finissimo, spesso ad acqua.'),row('Dopo','Si passa alla lucidatrice con '+B('pasta abrasiva')+' e tampone.')]}
      ], src:S('kmk','m3carte')},
    stucco:{t:'Stucco', icon:'tubo', intro:'Lo stucco riempie le piccole irregolarità. È di solito '+B('bicomponente')+': stucco + indurente. '+R('Non sostituisce la lamiera in forma')+': si stende sottile.',
      items:[
        {n:'Stucco universale (poliestere)', tag:'Il più usato', rows:[row('Uso','Ammaccature e irregolarità dopo la lattoneria.'),row('Spessore','Un unico strato, massimo circa '+B('3 mm')+'.'),row('Attenzione','Oltre i 3 mm di profondità prima si torna in '+R('lattoneria')+'.')]},
        {n:'Stucco fine', tag:'Finitura', rows:[row('Uso','Chiudere porosità, fori piccoli e graffi leggeri sopra lo stucco universale.'),row('Spessore','Molto sottile.')]},
        {n:'Stucco con fibra di vetro', tag:'Rinforzato', rows:[row('Uso','Fori e parti da rinforzare, dove serve resistenza.'),row('Attenzione','È duro da carteggiare: poi si copre con stucco fine.')]},
        {n:'Stucco per plastica', tag:'Flessibile', rows:[row('Uso','Paraurti e parti in plastica: segue la flessione senza spaccarsi.'),row('Attenzione','Lo stucco rigido su plastica '+R('si crepa')+'.')]},
        {n:'Stucco a spruzzo', tag:'Grandi superfici', rows:[row('Uso','Si applica a pistola per livellare superfici ampie, poi si carteggia.'),row('Si usa con','Pistola con ugello grande (vedi «Ugello»).')]}
      ], src:S('care','star','crop')},
    indurente:{t:'Indurente (catalizzatore)', icon:'tubo', intro:'È il secondo componente: fa «indurire» lo stucco. Va mescolato '+B('fino a colore uniforme')+'.',
      items:[
        {n:'Dosaggio', tag:'Circa 2–2,5 %', rows:[row('Regola','Quantità indicata dalla scheda del prodotto, di solito 2-2,5 % del peso dello stucco.'),row('Come','Con la bilancia o con la striscia di lunghezza indicata.'),row('Attenzione','Troppo poco: non indurisce. Troppo: si crepa e cambia colore.')]},
        {n:'Colore dell\'indurente', tag:'Rosa, rosso, blu', rows:[row('Perché','Lo stucco è chiaro e l\'indurente è colorato.'),row('Controllo','Quando il colore è '+G('uniforme')+', lo stucco è mescolato bene.')]},
        {n:'Estivo e invernale', tag:'Tempi diversi', rows:[row('Idea','Gli indurenti attivano lo stucco con tempi diversi: uno è più lento (estate), uno più rapido (inverno).'),row('Libro','Spiegato a p. 57.')]},
        {n:'Tempo di lavorabilità', tag:'Breve', rows:[row('Regola','Una volta mescolato, hai pochi minuti per stendere.'),row('Attenzione','Non ritoccare lo stucco che sta già indurendo: '+R('si rovina')+'.')]}
      ], src:S('care','star')},
    spatole:{t:'Spatole', icon:'tampone', intro:'Servono per mescolare e per stendere. Tre misure principali: piccola, media e grande.',
      items:[
        {n:'Spatola a manico (piano di lavoro)', tag:'Per mescolare', rows:[row('Uso','Fa da «piano» per miscelare e sostenere i prodotti (libro, p. 57).')]},
        {n:'Spatola piccola rigida', tag:'Punti stretti', rows:[row('Uso','Ammaccature piccole e punti difficili.')]},
        {n:'Spatola media flessibile', tag:'Uso generale', rows:[row('Uso','La più usata per stendere lo stucco su portiere e fiancate.')]},
        {n:'Spatola grande flessibile', tag:'Superfici ampie', rows:[row('Uso','Superfici piane e grandi, per una stesura uniforme.')]}
      ], src:S('care')},
    blocco:{t:'Blocchi e tamponi', icon:'tampone', intro:'Il blocco tiene la carta piana e '+B('rivela gli alti e i bassi')+'. A mano libera si fanno onde.',
      items:[
        {n:'Blocco rigido', tag:'Superfici piane', rows:[row('Uso','Livellare lo stucco su zone piane.')]},
        {n:'Blocco flessibile', tag:'Curve', rows:[row('Uso','Segue le curve della carrozzeria senza fare spigoli.')]},
        {n:'Blocco lungo', tag:'Guida', rows:[row('Uso','Sfrutta la lunghezza per livellare e scoprire gli avvallamenti.')]},
        {n:'Tampone per levigatrice', tag:'A macchina', rows:[row('Uso','Supporto morbido tra disco e piatto: uniforma la pressione.')]}
      ], src:S('kmk')},
    levigatrice:{t:'Levigatrice', icon:'disco', intro:'Macchina che muove il disco abrasivo. La più usata in carrozzeria è la '+B('rotorbitale')+'.',
      items:[
        {n:'Rotorbitale', tag:'Disco rotondo', rows:[row('Come lavora','Il disco gira e orbita insieme: finitura uniforme.'),row('Uso','Sgrossare e livellare stucco e fondo.'),row('Aspirazione','Dischi forati con aspirazione: meno polvere.')]},
        {n:'Orbitale a mano o a triangolo', tag:'Punti stretti', rows:[row('Uso','Spigoli e angoli dove il disco rotondo non arriva.')]},
        {n:'Sicurezza', tag:'DPI', rows:[row('Obbligo','Mascherina FFP2/FFP3, occhiali e '+B('otoprotettori')+': la levigatrice è rumorosa.')]}
      ], src:S('m3carte','kmk')},
    spia:{t:'Spia di carteggiatura', icon:'punti', info:'<p>È una <b>polvere o spray di colore contrastante</b> che si stende in strato sottilissimo prima di livellare.</p><p>Quando carteggi, la spia sparisce sulle zone alte e <b>resta nelle zone basse</b>: lì lo stucco è ancora da livellare.</p><p>Si finisce quando la spia è sparita su tutta la zona.</p>', src:S('m3carte','kmk')},
    dpi:{t:'DPI: protezioni personali', icon:'guanti', intro:'Si indossano '+B('prima')+' di iniziare, e si tolgono solo a lavoro finito.',
      items:()=>LAB.DPI.map(d=>({n:d.label, tag:'DPI', rows:[row('Perché',LAB.sentence(d.why,true))]}))},
    chiavi:{t:'Chiavi e attacchi', icon:'smontaggio', intro:'Una chiave giusta non rovina la vite. Prima di tutto si sceglie la '+B('misura')+' e il tipo di impronta.',
      items:[
        {n:'Cricchetto', tag:'Attacco quadro', rows:[row('Come funziona','Gira in un verso e scatta nell\'altro: non serve staccare la chiave.'),row('Attacchi','1/4", 3/8", 1/2" (anche 3/4" e 1" per viti grandi).'),row('Libro','p. 9: maschio quadro nel cricchetto, bussola con impronta esagonale.')]},
        {n:'Bussola esagonale', tag:'Si monta sul cricchetto', rows:[row('Uso','Viti e dadi a testa esagonale.'),row('Attenzione','Bussola della misura esatta: se è larga '+R('arrotonda la testa')+'.')]},
        {n:'Chiave a forchetta', tag:'Due lati', rows:[row('Uso','Dadi dove la bussola non entra.'),row('Attenzione','Prende solo due lati: più facile da rovinare.')]},
        {n:'Chiave a stella (poligonale)', tag:'Presa sicura', rows:[row('Uso','Sbloccare viti dure: abbraccia tutta la testa.')]},
        {n:'Chiave dinamometrica', tag:'Serraggio preciso', rows:[row('Uso','Per serrare alla coppia indicata (ruote, parti importanti).'),row('Attenzione','Mai usarla per sbloccare: perde precisione.')]},
        {n:'Brugola e torx', tag:'Impronte interne', rows:[row('Uso','Viti con esagono o stella incassati.')]}
      ]},
    clip:{t:'Clip, mollette e profili', icon:'incartamento', intro:'Molti pezzi si fissano con clip di plastica: '+R('si rompono facilmente')+'. Vanno staccate con l\'attrezzo giusto.',
      items:[
        {n:'Molletta con alette', tag:'Libro p. 35', rows:[row('Come funziona','Le alette si chiudono per entrare nel foro e poi si aprono, bloccando la molletta.'),row('Attenzione','Plastica fragile: non forzare.')]},
        {n:'Clip a pressione (testa a sfera)', tag:'Libro p. 38', rows:[row('Come funziona','Come la molletta, ma con una sfera di plastica che si incastra nella sede del profilo.')]},
        {n:'Guide con invito', tag:'Sede del profilo', rows:[row('Come si monta','Si appoggia il profilo perpendicolare, si fa entrare la testa della molletta nell\'invito e si spinge a destra o sinistra fino al bloccaggio.')]},
        {n:'Staccare un profilo', tag:'Libro p. 33', rows:[row('Come','Punta di cacciavite o coltello di plastica sotto il profilo, con una leggera leva.'),row('Proteggi','Nastro sul bordo del pannello, per non graffiare la vernice.'),row('Attenzione','Il bordo di plastica è sottile: si piega.')]}
      ]},
    ponte:{t:'Ponte sollevatore', icon:'smontaggio', intro:'Solleva l\'auto per lavorare sotto o sui fianchi. Prima di salire: '+B('veicolo centrato')+', bracci sui punti di sollevamento del costruttore.',
      items:[
        {n:'Ponte a bracci retrattili con tamponi', tag:'Libro p. 19', rows:[row('Come','I tamponi si mettono sotto i punti di sollevamento della scocca.'),row('Vantaggio','Ruote libere, per smontarle.')]},
        {n:'Ponte con pedane sul piano', tag:'Libro p. 19', rows:[row('Come','L\'auto sta sulle ruote, sopra due pedane.'),row('Uso','Lavori di lattoneria e carrozzeria sulla scocca.')]},
        {n:'Ponte con piano intero', tag:'Libro p. 19', rows:[row('Come','Piano unico sotto tutta l\'auto.')]},
        {n:'Ponte a forbice', tag:'Poco ingombro', rows:[row('Come','Braccia incrociate a «X» che si aprono sotto l\'auto.')]},
        {n:'Regole di sicurezza', tag:'Sempre', rows:[row('Stop di emergenza','Sai dov\'è e funziona.'),row('Mai','Lasciare '+R('oggetti appoggiati')+' al ponte anche solo per un attimo (libro, p. 21).'),row('Sotto il ponte','Solo con ponte fermo sui blocchi di sicurezza.')]}
      ], src:S('ponte1','ponte2','ponte3')},
    cric:{t:'Cric e cavalletti', icon:'smontaggio', intro:'Il cric '+B('solleva')+', ma '+R('non regge')+': sotto un\'auto sollevata si lavora solo con i '+B('cavalletti di sicurezza')+'.',
      items:[
        {n:'Cric a carrello', tag:'Libro p. 29', rows:[row('Come','Leva a mano e leva a piede; altezza massima circa 400 mm.'),row('Tampone','Appoggio in gomma sul punto della scocca.')]},
        {n:'Cavalletto con perno di sicurezza', tag:'Libro p. 27', rows:[row('Come','Si alza e si blocca col perno di sicurezza.'),row('Regola','Si mette dopo aver sollevato col cric.')]},
        {n:'Portata e angolo', tag:'Libro p. 25', rows:[row('Esempio del libro','A 90° portata massima 2 T; a 65° scende a 1 T.'),row('Attenzione','Cric storto o fuori dal punto: '+R('l\'auto può scivolare')+'.')]},
        {n:'Dove appoggiare', tag:'Libro p. 27', rows:[row('Regola','Il tampone sta negli incavi della scocca, tra porta e parafango, senza schiacciare la lamiera o i cavi.')]}
      ], src:S('ponte1','ponte2')},
    pneumatico:{t:'La sigla dello pneumatico', icon:'smontaggio', intro:'Esempio del libro: '+B('185 / 55 R 14 85 T')+'. Ogni pezzo dice una cosa.',
      items:[
        {n:'185', tag:'Larghezza', rows:[row('Significa','185 millimetri di larghezza del battistrada.')]},
        {n:'55', tag:'Rapporto altezza/larghezza', rows:[row('Significa','Il fianco è alto il 55 % di 185, cioè circa 102 mm.')]},
        {n:'R', tag:'Struttura radiale', rows:[row('Significa','Tele disposte «a raggio»: è il tipo più comune.')]},
        {n:'14', tag:'Diametro del cerchio', rows:[row('Significa','14 pollici (1 pollice = 2,54 cm), circa 35,6 cm.')]},
        {n:'85', tag:'Indice di carico', rows:[row('Significa','Carico massimo per ruota: l\'indice 85 corrisponde a circa 515 kg.'),row('Regola','Mai un indice più basso di quello indicato sul libretto.')]},
        {n:'T', tag:'Indice di velocità', rows:[row('Significa','Velocità massima per cui è progettato: T = 190 km/h.'),row('Altre lettere','S 180 · T 190 · H 210 · V 240 km/h.')]},
        {n:'Tasselli e battistrada', tag:'Usura', rows:[row('Come si legge','I tasselli hanno una profondità: sotto il minimo di legge (1,6 mm) lo pneumatico è da sostituire.')]}
      ], src:S('gomme1','gomme2','gomme3')},

    lattoneria:{t:'Lattoneria a freddo', icon:'lattoneria', info:'<p>Raddrizzare una lamiera serve a <b>ridurre il materiale mancante</b> rispetto alla forma originale. Così si applica <b>meno stucco possibile</b> e la carteggiatura è più semplice (libro, p. 45).</p><p>Non esiste una procedura unica: contano tecnica e abilità.</p>', src:[]},
    estrattore:{t:'Estrattore a massa', icon:'martello', intro:'Attrezzo con una '+B('massa scorrevole')+': i colpi tirano la lamiera verso l\'esterno. Si distribuiscono i colpi lungo tutta la rientranza.',
      items:[
        {n:'Aggancio attraverso un foro', tag:'Libro p. 51', rows:[row('Come','Il gancio passa in un foro già presente e tira da dietro.')]},
        {n:'Aggancio su un labbro', tag:'Libro p. 51', rows:[row('Come','Il gancio si ferma dietro il bordo (labbro) della lamiera.')]},
        {n:'Vite nel foro, bloccata con dado', tag:'Libro p. 51', rows:[row('Come','Si inserisce una vite nel foro, si blocca col dado e si tira la vite.')]},
        {n:'Attenzione alla filettatura', tag:'Libro p. 49', rows:[row('Rischio','La filettatura può rovinarsi per lo sforzo.'),row('Regola','Meglio usare madreviti '+B('non vitali')+' e le aperture del telaio con leve.')]}
      ]},
    morsetti:{t:'Morsetti', icon:'lattoneria', intro:'Servono ad agganciare la lamiera per tirarla o raddrizzarla senza bucarla.',
      items:[
        {n:'Morsetto a becco', tag:'Libro p. 53', rows:[row('Uso','Prende il bordo della lamiera e si lavora con la tiratura.')]},
        {n:'Morsetto autosnodato per vano porte', tag:'Libro p. 53', rows:[row('Uso','Si adatta agli angoli del vano porta.')]},
        {n:'Dima e ponte', tag:'Lamierati fissi', rows:[row('Uso','Per riportare la forma allo stato originario si ancora l\'auto al ponte e si controlla con la dima.')]}
      ]},
    martinetto:{t:'Pompa idraulica (martinetto)', icon:'martello', intro:'Spinge tra due punti, come l\'ossatura della portiera, il telaio del vano motore o il bagagliaio. Alle estremità si monta una testa adatta.',
      items:[
        {n:'Prolunghe', tag:'Si allunga la spinta', rows:[row('Uso','Raggiungono il punto da raddrizzare.')]},
        {n:'Base a 4 punte', tag:'Presa sicura', rows:[row('Uso','Le punte mordono la superficie e non scivolano.')]},
        {n:'Base tonda zigrinata', tag:'Superficie ruvida', rows:[row('Uso','Distribuisce la spinta su una superficie piana.')]},
        {n:'Base rettangolare', tag:'Spinta larga', rows:[row('Uso','Spinge su un lato lungo senza segnarlo.')]},
        {n:'Testa in gomma', tag:'Non segna', rows:[row('Uso','Su parti già verniciate o delicate.')]},
        {n:'Base a sbalzo e raccordo doppio', tag:'Angoli difficili', rows:[row('Uso','Raggiungere punti storti o allungare con due accessori.')]}
      ]},

    pdr:{t:'Levabolli (PDR)', icon:'levabolli', info:'<p><b>PDR</b> significa <i>Paintless Dent Repair</i>: riparazione dell\'ammaccatura <b>senza verniciare</b>.</p><p>Si può fare solo se la <b>vernice è integra</b>. Si spinge la lamiera da dietro, a piccoli tocchi, fino a ritrovare la forma.</p><p>Il tecnico «legge la lamiera» con una lampada a righe e capisce dove spingere.</p>', src:S('pdr1','pdr2','pdr3','pdr4')},
    lampada:{t:'Lampada a righe', icon:'lampada', info:'<p>Proietta <b>righe di luce</b> sulla lamiera. Dove c\'è un bollo, le righe si piegano.</p><p>Serve a <b>mappare</b> i bolli, a seguire il lavoro e a controllare il risultato finale.</p>', src:S('pdr1')},
    leve:{t:'Leve e tasselli', icon:'leva', intro:'Due famiglie di attrezzi: si spinge da dietro oppure si tira da davanti.',
      items:[
        {n:'Leva levabolli', tag:'Da dietro', rows:[row('Come','Asta sagomata che passa dietro il pannello e spinge in piccoli tocchi.'),row('Guida','Guarda il riflesso nella lampada a righe.')]},
        {n:'Tassello a colla', tag:'Da davanti', rows:[row('Come','Si incolla a caldo sul bollo e si tira con l\'estrattore.'),row('Quando','Dove non si arriva da dietro.')]},
        {n:'Lampada a righe', tag:'Controllo', rows:[row('Come','Vedi la voce «Lampada a righe».')]}
      ], src:S('pdr2','pdr3')},
    pdrno:{t:'Quando NON si può', icon:'levabolli', intro:'Il PDR non è adatto a tutti i danni.',
      items:[
        {n:'Vernice rotta o scheggiata', tag:'No', rows:[row('Perché','Senza vernice integra il metodo non basta: serve ripararla.')]},
        {n:'Piega netta o spigolo', tag:'Difficile', rows:[row('Perché','La lamiera è stirata: non torna con le sole spinte.')]},
        {n:'Dietro non si arriva', tag:'Dipende', rows:[row('Cosa si fa','Si può usare la colla (tasselli) o un foro di accesso, se il costruttore lo permette.')]},
        {n:'Push to Paint', tag:'Metodo misto', rows:[row('Cos\'è','Si raddrizza col PDR e si vernicia poco: meno stucco del metodo tradizionale.')]}
      ], src:S('pdr1','pdr4')},

    colore:{t:'Il colore e gli strumenti', icon:'barattolo', intro:'Il colore giusto si ottiene con strumenti precisi: bastano '+R('pochi milligrammi')+' per cambiare il risultato.',
      items:[
        {n:'Tintometro', tag:'Libro p. 65', rows:[row('Cos\'è','Macchina con un software che calcola la quantità esatta dei prodotti da mescolare.')]},
        {n:'Spettrofotometro', tag:'Libro p. 65', rows:[row('Cos\'è','«Fotografa» il colore dell\'auto e trova i colori primari della vernice.')]},
        {n:'Bilancia digitale', tag:'Libro p. 65', rows:[row('Cos\'è','Misura le quantità al milligrammo.')]},
        {n:'Armadio vernici', tag:'Libro p. 65', rows:[row('Cos\'è','Contiene i barattoli delle tinte, mescolati di continuo per evitare depositi e essiccazioni.')]},
        {n:'Codice colore', tag:'Libro p. 67', rows:[row('Come si usa','Si cerca nel computer del tintometro con marca, modello, versione e anno.'),row('Esempio del libro','FIAT Panda 1.2 Easy, 06/2015.'),row('Varianti','Lo stesso codice può avere varianti: 610 Bianco, 610-A Bianco.')]},
        {n:'Mazzetta colore', tag:'Libro p. 67', rows:[row('Cos\'è','Ventaglio di piastrine colorate, ognuna con il suo codice.'),row('Come','Si confronta all\'aperto, '+G('non in pieno sole')+'; con maltempo, lampade UV.')]},
        {n:'Piastrina di prova', tag:'Libro p. 69', rows:[row('Cos\'è','Una piastrina colorata che si appoggia sulle parti vicine.'),row('Serve','A vedere se il colore va «accompagnato» sul pezzo vicino.')]}
      ]},
    pistola:{t:'La pistola a gravità', icon:'pistola', intro:'Valori del libro (p. 73) per leggere i dati di una pistola.',
      items:[
        {n:'Capacità del serbatoio', tag:'600 ml', rows:[row('Cos\'è','Quanta vernice contiene la tazza: qui 600 ml (la piccola è 100 ml).')]},
        {n:'Diametro dell\'ugello', tag:'1 – 1,5 mm', rows:[row('Cos\'è','Il foro da cui esce la vernice. Più grande per i fondi, più piccolo per base e trasparente.')]},
        {n:'Portata del liquido', tag:'140 ml/min', rows:[row('Cos\'è','La quantità di vernice spruzzabile in un minuto.')]},
        {n:'Pressione di esercizio', tag:'2,5 bar', rows:[row('Cos\'è','Pressione dell\'aria alla pistola: 2,5 bar corrispondono a circa 36 PSI.'),row('HVLP','Nelle pistole HVLP la pressione al cappello è al massimo 0,7 bar.')]},
        {n:'Presa d\'aria del coperchio', tag:'Libro p. 77', rows:[row('Cos\'è','Il foro sul tappo lascia entrare l\'aria al posto della vernice uscita.'),row('Se è otturato','La vernice '+R('smette di uscire')+'.')]}
      ], src:S('ugelli','hvlp')},
    ugello:{t:'Ugello: quale misura', icon:'ugello', intro:'La misura dell\'ugello cambia con il prodotto. Valori indicativi: guarda la scheda tecnica.',
      items:[
        {n:'1,3 mm', tag:'Base e colore', rows:[row('Uso','Strati di colore.')]},
        {n:'1,4 mm', tag:'Trasparente 2K', rows:[row('Uso','Vernice 2K e trasparente.')]},
        {n:'1,7 mm', tag:'Fondo (primer)', rows:[row('Uso','Fondi e primer.')]},
        {n:'2,0 mm', tag:'Fondo ad alto spessore', rows:[row('Uso','Primer high solid.')]},
        {n:'2,5 mm', tag:'Stucco a spruzzo', rows:[row('Uso','Riempitivo spray.')]}
      ], src:S('ugelli')},
    antisilicone:{t:'Antisilicone (sgrassante)', icon:'goccia', info:'<p>Toglie grasso, cera e silicone rimasti dopo le lavorazioni (libro, p. 79).</p><ol><li><b>Bagna</b> il pezzo completo con il panno imbevuto.</li><li><b>Asciuga subito</b> con un panno asciutto e pulito, senza lasciare tracce di bagnato.</li><li>Ripeti per <b>ogni pezzo</b> da verniciare.</li></ol><p>Il silicone causa i difetti detti <b>«occhi di pesce»</b> nella vernice.</p>', src:S('crop')},
    difetti:{t:'Difetti della vernice', icon:'barattolo', intro:'Il libro indica le cause: essiccazione non idonea, prodotto applicato male, cattiva areazione, incrostazioni nell\'attrezzatura (p. 83).',
      items:[
        {n:'Buccia d\'arancia', tag:'Superficie ondulata', rows:[row('Cause','Viscosità, pressione, distanza o passate sbagliate.'),row('Rimedio','Carteggiare fine e lucidare, se è leggera.')]},
        {n:'Colature', tag:'Troppo prodotto', rows:[row('Cause','Mani troppo cariche o troppo ravvicinate.'),row('Rimedio','Aspettare l\'indurimento, carteggiare e rifinire.')]},
        {n:'Occhi di pesce', tag:'Crateri', rows:[row('Cause','Silicone o grasso sulla superficie.'),row('Prevenzione','Sgrassa bene con l\'antisilicone.')]},
        {n:'Puntini di polvere', tag:'Sporco nella vernice', rows:[row('Cause','Aria o ambiente non puliti, attrezzatura incrostata.'),row('Rimedio','Carteggiare fine e lucidare.')]},
        {n:'Bolle', tag:'Solvente intrappolato', rows:[row('Cause','Mani spesse o asciugatura troppo rapida.'),row('Rimedio','Di solito si deve ripetere l\'applicazione.')]}
      ], src:S('luc1')},
    tamponi:{t:'Tamponi per lucidare', icon:'tampone', intro:'Il tampone decide quanto «taglia» la pasta. Si parte dal più duro e si finisce con il più morbido.',
      items:[
        {n:'Tampone duro', tag:'Taglio forte', rows:[row('Uso','Toglie i segni profondi, con pasta di taglio.'),row('Libro','Nel disegno di p. 83 è giallo.')]},
        {n:'Tampone medio', tag:'Taglio medio', rows:[row('Uso','Toglie i segni del duro, con pasta media.'),row('Libro','Nel disegno è verde.')]},
        {n:'Tampone morbido', tag:'Finitura', rows:[row('Uso','Dà la lucentezza, con pasta fine.'),row('Libro','Nel disegno è blu.')]},
        {n:'Attenzione ai colori', tag:'Cambiano', rows:[row('Perché','Ogni marca usa colori diversi per duro, medio e morbido: leggi la scheda.')]}
      ], src:S('luc1','luc2')},
    paste:{t:'Paste abrasive', icon:'tubo', intro:'Una pasta è fatta di '+B('liquido denso')+' e '+B('micro-granuli')+' (libro, p. 85).',
      items:[
        {n:'Il liquido', tag:'Fa scivolare', rows:[row('Serve','A far scivolare il tampone e a non far scaldare la superficie.')]},
        {n:'I micro-granuli', tag:'Tolgono materiale', rows:[row('Serve','A «limare» un piccolissimo spessore della vernice lucidata.')]},
        {n:'Pasta grossa, media, fine', tag:'Tre passaggi', rows:[row('Ordine','Si parte dalla grossa (taglio), poi la media, infine la fine (finitura).')]},
        {n:'Pasta nuova sul tampone', tag:'Libro p. 87', rows:[row('Regola','Aggiungi sempre un po\' di pasta nuova: quella vecchia si secca e '+R('i grumi graffiano')+'.')]}
      ], src:S('luc1','luc2')},
    masch:{t:'Materiali di mascheratura', icon:'rotolo', intro:'Il nastro segna il confine, la carta e il film coprono il resto.',
      items:[
        {n:'Nastro di carta', tag:'Il più usato', rows:[row('Uso','Delimita le parti e fissa carta e film.'),row('Attenzione','Deve resistere alla temperatura del forno: alcuni arrivano a 110-120 °C (scheda tecnica).')]},
        {n:'Carta per mascheratura', tag:'Copertura', rows:[row('Uso','Copre vetri e parti vicine alla zona da verniciare.'),row('Attenzione','Non usare giornali: l\'inchiostro e la polvere macchiano.')]},
        {n:'Film trasparente', tag:'Auto intera', rows:[row('Uso','Copre ampie superfici contro la nebbia di vernice.')]},
        {n:'Cordolino in schiuma', tag:'Bordi morbidi', rows:[row('Uso','Chiude le fessure con un bordo morbido: niente scalini di vernice.')]},
        {n:'Tappi e copri-ruota', tag:'Aperture', rows:[row('Uso','Chiudono fori e proteggono le ruote.')]}
      ], src:S('mask1','mask2')},
    consegna:{t:'Consegna al cliente: le 15 operazioni', icon:'punti', intro:'Il libro (p. 89-91) elenca i passaggi per riconsegnare l\'auto riparata.',
      items:[
        {n:'1 · Pulire i vani', tag:'Prima di rimontare', rows:[row('Cosa','Vano ruota di scorta o bagagliaio, vano portiera, vano portellone, vano cofano anteriore.')]},
        {n:'2 · Sigillare', tag:'Dove serve', rows:[row('Cosa','Verifica i sigillanti e i pezzi di isolante catramato.')]},
        {n:'3 · Ordinare viti e clip', tag:'Su un piano', rows:[row('Cosa','Viti, clip e bottoni, raggruppati per pezzo di appartenenza.')]},
        {n:'4 · Rimontare', tag:'Dall\'ultima tolta', rows:[row('Cosa','Parti nell\'ordine inverso, aiutandoti con le etichette (nastro) messe su ogni pezzo.')]},
        {n:'5 · Profili di plastica', tag:'Dopo la lucidatura', rows:[row('Cosa','Se si lucida, rimonta i profili dopo: si sporcano più facilmente.')]},
        {n:'6 – 10 · Interni', tag:'Pulizia', rows:[row('Cosa','Aspirare, lavare i tessuti, pulire cruscotto e plastiche (vedi pagine sul lavaggio interni).')]},
        {n:'11 · Vetri', tag:'In ordine', rows:[row('Cosa','Pulisci i vetri partendo da uno e segui un ordine (orario o antiorario).')]},
        {n:'12 · Cera', tag:'Anche nei vani', rows:[row('Cosa','Togli la cera, controlla anche i vani porta e le intercapedini.')]},
        {n:'13 · Plastiche', tag:'Esterne', rows:[row('Cosa','Pulisci le eventuali plastiche.')]},
        {n:'14 · Ruote e cerchioni', tag:'Acqua tiepida', rows:[row('Cosa','Pulisci con acqua tiepida.')]},
        {n:'15 · Liquido ruote', tag:'Finale', rows:[row('Cosa','Applica il liquido per le ruote.')]}
      ]}
  };

  /* ---------- PAGINE ---------- */
  const P = (id, t, fig, cap, src, html) => ({id, t, fig, cap, src, html});

  const ST = {
    smontaggio:[
      {t:'Organizzazione', pages:[
        P('s-org','Prima di smontare: organizzati','viti_ordinate','Un posto per ogni pezzo: viti e clip in gruppi, con l\'etichetta.',BOOK+'p. 23',
          '<p>Le operazioni difficili richiedono '+B('concentrazione')+'. Prepara prima gli attrezzi e usa un banco con tutto pronto: non perdere tempo a cercare.</p>'+
          '<p>Guarda bene il lavoro e immagina l\'auto finita. Occhio ai '+B('particolari')+': passaggi dei cavi elettrici, fori di scolo dell\'acqua, sedi delle madreviti, fori delle clip dei tubi.</p>'+
          '<p>Copri sempre le parti delicate: '+K('proteggere','sedili, volante, pomello e tappetino')+'. Con saldature e smerigliatura copri vetri, interni e auto vicine.</p>'+
          '<p>Tutte le '+K('dpi','protezioni (DPI)')+' prima di iniziare.</p>')]},
      {t:'Attrezzatura componibile', pages:[
        P('s-chiavi','Cricchetto, bussole e innesti','cricchetto','Maschio e femmina: la piccola sfera blocca i due pezzi.',BOOK+'p. 7-9',
          '<p>Alcuni attrezzi si '+B('combinano')+' con accessori, così si adattano a più situazioni.</p>'+
          '<p>Nel '+B('meccanico')+' i pezzi ad incastro hanno una parte '+B('maschio')+' e una '+B('femmina')+
          ' che si incastrano senza ruotare. Sul maschio una piccola sfera blocca i due pezzi.</p>'+
          '<p>Esempio: il '+K('chiavi','cricchetto')+' (attacco quadro da 1/4, 1/2 o 1 pollice) con la '+K('chiavi','bussola')+' esagonale.</p>'),
        P('s-viti','Sbloccare, svitare, togliere','tre_viti','1 – sblocca con un quarto di giro · 2 – svita · 3 – togli con la mano.',BOOK+'p. 41',
          '<p>Quando stacchi o riattacchi un pezzo, segui sempre '+B('l\'ordine')+':</p>'+
          '<ol><li>'+R('Sblocca')+': la vite è dura, basta un quarto di giro di chiave.</li><li>'+B('Svita')+': ora è più morbida, fermati quando manca poco.</li><li>'+G('Togli')+': con una mano svita la vite, con l\'altra tieni il pezzo.</li></ol>'+
          '<p>Con il cacciavite: la mano sinistra accompagna il gambo, la destra ruota il manico.</p>'+
          '<p>Scegli la chiave giusta: '+K('chiavi','vedi chiavi e attacchi')+'.</p>'),
        P('s-clip','Clip, mollette e profili','clip','Plastica fragile: usa l\'attrezzo giusto e non forzare.',BOOK+'p. 33-38',
          '<p>Molti pezzi sono fissati con '+K('clip','clip e mollette')+' di plastica. '+R('Si rompono facilmente')+'.</p>'+
          '<p>Per staccare un profilo: punta di cacciavite o coltello di plastica sotto il profilo, con una leggera leva. Metti prima un nastro sul bordo del pannello per non graffiare la vernice.</p>'+
          '<p>Per rimontare, fai entrare la testa della molletta nell\'invito e spingi a destra o a sinistra fino al bloccaggio.</p>')]},
      {t:'Attrezzatura fissa', pages:[
        P('s-ponte','Il ponte sollevatore','ponte','Mai lasciare oggetti appoggiati al ponte, nemmeno per un attimo.',BOOK+'p. 17-21',
          '<p>L\'attrezzatura fissa non si sposta: ha bisogno di '+B('manutenzione e pulizia')+'. Sono macchine pesanti: serve attenzione e tutti i DPI.</p>'+
          '<p>Il '+K('ponte','ponte sollevatore')+' può avere bracci con tamponi, pedane o piano intero. Sai dov\'è lo '+R('stop di emergenza')+'.</p>'+
          '<p>Segnala subito ogni anomalia, anche piccola, prima che diventi grave.</p>')]},
      {t:'Cric e ruote', pages:[
        P('s-cric','Il cric: dove si appoggia','cric','Il tampone del cric va sul punto della scocca, non sulla lamiera.',BOOK+'p. 25-29',
          '<p>Il '+K('cric','cric')+' solleva ma non regge: dopo aver sollevato si mettono i '+B('cavalletti di sicurezza')+'.</p>'+
          '<p>Nel libro: portata '+B('massima 2 T')+' se il cric è a 90°, scende a '+B('1 T')+' se è inclinato a 65°.</p>'+
          '<p>Il tampone va negli '+B('incavi della scocca')+', tra porta e parafango. '+R('Fuori dal punto l\'auto scivola.')+'</p>'),
        P('s-gomme','Leggere lo pneumatico','pneumatico','185 larghezza · 55 altezza % · R radiale · 14 pollici · 85 carico · T velocità.',BOOK+'p. 31',
          '<p>Sul fianco c\'è una sigla. Esempio: '+K('pneumatico','185 / 55 R 14 85 T')+'.</p>'+
          '<ul><li><b>185</b>: larghezza in mm</li><li><b>55</b>: altezza = 55 % della larghezza</li><li><b>R</b>: radiale</li><li><b>14</b>: diametro del cerchio in pollici</li><li><b>85</b>: indice di carico</li><li><b>T</b>: indice di velocità massima</li></ul>'+
          '<p>Tocca la sigla per i dettagli di ogni parte.</p>')]}
    ],
    lattoneria:[
      {t:'Operazioni di lattoneria', pages:[
        P('l-intro','Perché si raddrizza la lamiera','lamiera_bollo','Più la lamiera torna alla forma originale, meno stucco serve.',BOOK+'p. 45',
          '<p>La '+K('lattoneria','lattoneria')+' è l\'insieme di tecniche e attrezzi, scelti secondo il danno. Raddrizzare una lamiera, o una parte anche di plastica, serve a ridurre il '+B('materiale mancante')+' rispetto alla forma originale.</p>'+
          '<p>Si usa '+G('meno stucco possibile')+' e la carteggiatura è più facile.</p>'+
          '<p>Le lamiere esterne e interne '+B('assorbono gli urti')+': si deformano. Non esiste una procedura unica per ogni forma: servono '+B('tecnica e abilità')+'.</p>')]},
      {t:'Percussione e tiro', pages:[
        P('l-massa','L\'estrattore a massa','estrattore','I colpi della massa tirano la lamiera verso l\'esterno.',BOOK+'p. 45-47',
          '<p>L\''+K('estrattore','estrattore a massa')+' ha una massa che scorre: con i colpi tira la lamiera dalla parte della rientranza.</p>'+
          '<p>Regola: '+B('distribuisci i colpi')+' sulla lunghezza della rientranza, non sempre nello stesso punto.</p>'),
        P('l-aggancio','Dove si aggancia l\'estrattore','punti_aggancio','Foro, labbro oppure vite bloccata con un dado.',BOOK+'p. 49-51',
          '<p>Tre modi per agganciare: '+K('estrattore','attraverso un foro, su un labbro, con vite e dado')+'.</p>'+
          '<p>'+R('Attenzione')+': la filettatura può rovinarsi per lo sforzo. Meglio usare madreviti '+B('non vitali')+'. Nel telaio ci sono aperture dove passano leve: spesso evitano questo metodo.</p>')]},
      {t:'Morsetti e pompa idraulica', pages:[
        P('l-morsetti','I morsetti','morsetto','Il morsetto a becco prende il bordo senza bucare la lamiera.',BOOK+'p. 53',
          '<p>I '+K('morsetti','morsetti')+' agganciano la lamiera per tirarla. Su lamierati fissi, anteriori o posteriori, si riporta la forma allo '+B('stato originario')+' con dima e ponte.</p>'+
          '<p>Il morsetto '+B('a becco')+' lavora sul bordo; l\'autosnodato si adatta al vano porte.</p>'),
        P('l-martinetto','La pompa idraulica','martinetto','Pompa + prolunghe + basi: spinge tra due punti.',BOOK+'p. 55',
          '<p>La '+K('martinetto','pompa idraulica (martinetto)')+' esercita una spinta tra due punti: ossatura della portiera, telaio del vano motore, bagagliaio.</p>'+
          '<p>All\'estremità si monta una testa, un morsetto o un tampone, secondo la forma. Con le prolunghe si arriva più lontano.</p>')]}
    ],
    levabolli:[
      {t:'Levabolli (PDR)', pages:[
        P('v-cos','Cos\'è il PDR','leve_pdr','La leva spinge da dietro; il riflesso guida il lavoro.',APP,
          '<p>'+K('pdr','PDR')+' = riparazione dell\'ammaccatura '+B('senza verniciare')+'. Funziona se la '+G('vernice è integra')+': tipico per grandine e piccoli bolli.</p>'+
          '<p>Non servono stucco né vernice: si risparmiano tempo e materiali, e resta la vernice originale.</p>'),
        P('v-lampada','Leggere la lamiera','lampada_righe','Le righe si piegano dove c\'è il bollo.',APP,
          '<p>Il tecnico «legge» la lamiera con la '+K('lampada','lampada a righe')+'. Dove le righe si deformano c\'è un bollo.</p>'+
          '<p>Si segna la mappa dei bolli e si comincia dai più profondi.</p>'),
        P('v-leve','Leve e tasselli','leve_pdr','Da dietro con la leva, o da davanti con il tassello incollato.',APP,
          '<p>Due famiglie di attrezzi: '+K('leve','leve e tasselli')+'.</p>'+
          '<p>La leva passa dietro al pannello e spinge a piccoli tocchi. Il tassello si incolla a caldo e si tira con l\'estrattore.</p>'),
        P('v-no','Quando non si può','pdr_no','Vernice rotta: serve il metodo tradizionale.',APP,
          '<p>Il PDR non va bene se la vernice è '+R('rotta')+', se la lamiera è piegata a spigolo o stirata, o se dietro non si arriva.</p>'+K('pdrno','Vedi tutti i casi')+'.')]}
    ],
    carteggiatura:[
      {t:'Area di preparazione', pages:[
        P('c-area','L\'area di preparazione','area_prep','Bracci aspiranti e griglie tolgono la polvere mentre si carteggia.',BOOK+'p. 13',
          '<p>Reparto separato dagli altri spazi, ben illuminato e con buona aerazione.</p>'+
          '<p>Dotazione: due '+B('bracci aspiranti')+', due postazioni auto con '+B('griglie di aspirazione')+', teli di separazione, supporto per le carte abrasive, levigatrici e tamponi.</p>'+
          '<p>DPI: mascherina antipolvere, guanti, occhiali, tappi o cuffie. '+K('dpi','Vedi tutte le protezioni')+'.</p>')]},
      {t:'Carte abrasive', pages:[
        P('c-carte','La grana: quanto è fine','carte','Più il numero è alto, più la grana è fine.',APP,
          '<p>La '+K('carte','carta abrasiva')+' è classificata con un numero preceduto da P: '+B('più alto = più fine')+'.</p>'+
          '<p>Si lavora dalla grana grossa a quella fine, '+R('senza saltare più di 2 grane')+'. Con la '+K('levigatrice','levigatrice')+' e il '+K('blocco','blocco')+' giusti.</p>'+
          '<p>Tocca «carta abrasiva» per l\'elenco completo.</p>')]},
      {t:'Tecniche di stuccatura', pages:[
        P('c-miscela','Stucco e indurente','mescola_stucco','Lo stucco è chiaro, l\'indurente colorato: mescola fino al colore uniforme.',BOOK+'p. 57',
          '<p>Lo stucco si stende a mano. Se è fatto bene, la carteggiatura è più semplice e si evitano grane troppo grosse come P60 e P80.</p>'+
          '<p>Lo '+K('stucco','stucco')+', di solito chiaro, si mescola con l\''+K('indurente','indurente')+' (rosa, rosso o blu) '+G('fino a colore uniforme')+'.</p>'+
          '<p>Gli indurenti agiscono con tempi diversi: più lenti d\'estate, più rapidi d\'inverno.</p>'+
          '<p>Servono due '+K('spatole','spatole')+': una a manico per mescolare e una per spalmare.</p>'),
        P('c-stendi','Stendere lo stucco','spatola','Spatola leggermente inclinata, una passata ordinata.',BOOK+'p. 59-63',
          '<p>Segui una procedura ordinata, '+B('da una parte alla parte opposta')+' del pezzo.</p>'+
          '<p>Non lasciare '+R('residui di stucco')+' fuori dalla zona riparata: renderebbero difficile la carteggiatura.</p>'+
          '<p>Alla fine si rifiniscono i bordi con la spatola '+B('inclinata di lato')+', per assottigliare lo spessore.</p>'),
        P('c-livella','Livellare con il blocco','blocco','Movimenti incrociati e spia: dove sparisce, è livellato.',APP,
          '<p>Quando lo stucco è duro, si '+B('livella')+' con il '+K('blocco','blocco')+' e la '+K('spia','spia di carteggiatura')+'.</p>'+
          '<p>Movimenti '+B('incrociati')+' a «X», mai a mano libera. La spia resta nei bassi: lì c\'è ancora da lavorare.</p>'+
          '<p>Finisci con grane sempre più fini, fino a pronto-fondo. Poi sgrassa.</p>')]}
    ],
    incartamento:[
      {t:'Mascheratura', pages:[
        P('m-cosa','Perché si maschera','mascheratura','Si copre tutto ciò che non si vernicia.',APP,
          '<p>La '+K('masch','mascheratura')+' protegge vetri, gomme, maniglie, fari e pannelli vicini dalla vernice.</p>'+
          '<p>Il nastro segna il confine, '+B('carta e film')+' coprono il resto. Un lavoro fatto bene evita ritocchi.</p>'),
        P('m-mat','I materiali','materiali_masch','Nastro, carta, film e cordolino.',APP,
          '<p>Nastro di carta, carta per mascheratura, film e cordolino in schiuma: '+K('masch','tocca per i dettagli')+'.</p>'+
          '<p>Il nastro deve '+B('resistere alla temperatura')+' del forno e non lasciare residui.</p>')]},
      {t:'Pulizia e protezione', pages:[
        P('m-pulizia','Pulire prima di verniciare','panno','Prima si bagna, poi si asciuga: un pezzo alla volta.',BOOK+'p. 79',
          '<p>Prima di verniciare pulisci con l\''+K('antisilicone','antisilicone')+': toglie grasso e sporco delle lavorazioni.</p>'+
          '<ol><li>'+B('Bagna')+' il singolo pezzo completo.</li><li>'+G('Asciuga')+' con un panno pulito, senza lasciare tracce.</li><li>Ripeti per ogni pezzo.</li></ol>'),
        P('m-interni','Proteggi interni e auto vicine','mascheratura','Copri sedili, volante, pomello e tappetino.',BOOK+'p. 23',
          '<p>Per i lavori in carrozzeria copri sempre le parti delicate: '+B('sedili, volante, pomello del cambio, tappetino')+'.</p>'+
          '<p>Quando saldi o smerigli, copri '+B('vetri e interni')+' e anche le '+B('altre auto vicine')+' con teli adatti.</p>')]}
    ],
    verniciatura:[
      {t:'Area verniciatura', pages:[
        P('r-area','La cabina e il locale vernici','cabina','L\'aria filtrata scende dall\'alto e viene aspirata dal basso.',BOOK+'p. 15',
          '<p>Il '+B('forno')+' ha il ripiano per le pistole, il tubo dell\'aria con '+B('regolatore di pressione')+', i filtri e le griglie di aspirazione.</p>'+
          '<p>Il '+B('locale vernici')+' ha lo scaffale, il tavolo con computer e '+B('bilancia digitale')+' e le piastrine di confronto.</p>'+
          '<p>DPI: maschera con '+B('filtri a carboni attivi')+', guanti in nitrile, tuta da verniciatura. '+K('dpi','Tutti i DPI')+'</p>')]},
      {t:'Il colore', pages:[
        P('r-tinto','Il tintometro e la bilancia','tintometro','Pochi milligrammi di differenza cambiano il colore.',BOOK+'p. 65',
          '<p>Per preparare la vernice servono strumenti di '+K('colore','precisione')+'.</p>'+
          '<p>Il '+B('tintometro')+' con il software calcola le quantità esatte. Lo '+B('spettrofotometro')+' «fotografa» il colore. La bilancia digitale misura. L\'armadio vernici mescola di continuo le tinte.</p>'),
        P('r-codice','Il codice colore e le mazzette','mazzette','Confronta la mazzetta con l\'auto in luce naturale.',BOOK+'p. 67-69',
          '<p>Trovato il '+K('colore','codice colore')+', lo cerchi nel computer con '+B('marca, modello, versione e anno')+'.</p>'+
          '<p>Cerca il codice anche sulle '+B('mazzette')+'. Lo stesso codice può avere varianti: 610 Bianco, 610-A Bianco.</p>'+
          '<p>Confronta '+G('all\'aperto, non in pieno sole')+'. Con maltempo usa lampade UV. Metti le piastrine sulle parti vicine.</p>'),
        P('r-mescola','Mescolare la vernice','tazza_miscela','Anche lungo le pareti laterali e sul fondo.',BOOK+'p. 71',
          '<p>Prima dell\'uso mescola '+B('bene')+' la vernice: anche lungo le pareti laterali e sul fondo del barattolo, dove si deposita.</p>'+
          '<p>Leggi i rapporti di miscela nella scheda tecnica.</p>')]},
      {t:'Pistola e pulizia', pages:[
        P('r-pistola','La pistola: leggere i valori','pistola','Serbatoio, ugello, portata e pressione.',BOOK+'p. 73',
          '<p>La '+K('pistola','pistola a gravità')+' ha dei dati da saper leggere:</p>'+
          '<ul><li><b>Serbatoio</b>: 600 ml</li><li><b>Ugello</b>: 1-1,5 mm</li><li><b>Portata</b>: 140 ml/min</li><li><b>Pressione</b>: 2,5 bar</li></ul>'+
          '<p>Quale ugello? '+K('ugello','Vedi le misure')+'.</p>'),
        P('r-guasti','Pulire e controllare','pistola_guasto','Il foro sul tappo deve essere libero.',BOOK+'p. 75-77',
          '<p>Anche le attrezzature piccole vogliono '+B('ottima pulizia dopo ogni uso')+'. Se non sono pulite, danneggiano il lavoro.</p>'+
          '<p>Residui di vernice sull\'ugello o sul foro dell\'aria deformano il getto. Il foro sul tappo lascia entrare l\'aria: se è '+R('otturato')+', la vernice non esce.</p>'),
        P('r-antisil','Pulire la superficie','panno','Prima si bagna, poi si asciuga.',BOOK+'p. 79',
          '<p>Prima di verniciare pulisci con l\''+K('antisilicone','antisilicone')+'.</p>'+
          '<p>'+B('Bagna')+' il pezzo, '+G('asciuga')+' con panno pulito, ripeti per ogni pezzo.</p>')]},
      {t:'Finitura', pages:[
        P('r-difetti','Difetti e rimedi','pasta','Spesso un difetto nasce da un errore a monte.',BOOK+'p. 83',
          '<p>In caso di errore bisogna riportare il pezzo allo stato desiderato. Le cause dei difetti: essiccazione non idonea, prodotto applicato male, cattiva aerazione, incrostazioni nell\'attrezzatura.</p>'+
          '<p>'+K('difetti','Vedi i difetti più comuni')+'. Cura e pulizia di attrezzi e ambienti sono la prima prevenzione.</p>'),
        P('r-luc','Lucidare: tamponi e paste','lucidatrice','Duro, medio, morbido: dal taglio alla finitura.',BOOK+'p. 83-87',
          '<p>La lucidatrice usa '+K('tamponi','tamponi')+' duro, medio e morbido, e le '+K('paste','paste abrasive')+'.</p>'+
          '<p>Il liquido fa scivolare il tampone e non fa scaldare; i micro-granuli «limano» lo spessore. '+R('Aggiungi pasta nuova')+': la vecchia si secca e graffia.</p>'),
        P('r-cons','Consegna al cliente','consegna','Rimonta dall\'ultima parte tolta.',BOOK+'p. 89-91',
          '<p>Procedure per riconsegnare l\'auto: '+K('consegna','le 15 operazioni')+'.</p>'+
          '<p>Prima pulisci i vani e controlla i sigillanti. Poi organizza viti e clip, e rimonta '+B('cominciando dall\'ultima parte tolta')+', con le etichette.</p>'),
        P('r-interni','Lavaggio interni','pulizia_interni','Poca acqua: aspira subito e copri il cruscotto.',BOOK+'p. 95-99',
          '<p>Per i tessuti dei sedili si usa il '+B('lava-moquette')+'. Copri le parti delicate, come cruscotto e tunnel centrale, e '+R('non spruzzare troppa acqua')+'.</p>'+
          '<p>Per le plastiche basta un panno di '+B('microfibra asciutto')+'. Se serve, una spugna appena umida, poi asciuga. Fai asciugare lontano dal sole.</p>')]}
    ]
  };

  /* ---------- APPROFONDIMENTI (non sono nel libro): grane, sgrassanti, car detailing, wrapping ---------- */
  ST.carteggiatura.push({t:'Grane e pulizia', pages:[
    P('c-grane','Quale grana, e quando','carte','Dal grosso al fine, senza saltare: ogni grana toglie i segni della precedente.',APP,
      '<p>'+B('Metallo e stucco (a secco):')+' P80-P120 per dare forma, P150-P180 per rifinire, P220-P240 per finire lo stucco.</p>'+
      '<p>'+B('Fondo:')+' si parte da P320-P400 e si finisce con P400-P600, su tampone morbido.</p>'+
      '<p>'+B('Colore e trasparente (a umido):')+' P800-P1000 per opacizzare, P1500-P2000 per il trasparente, P3000 prima della lucidatura.</p>'+
      '<p>'+R('Non fare salti grandi')+' tra una grana e l\'altra: i graffi profondi della carta grossa non si tolgono più con una carta troppo fine.</p>'),
    P('c-controllo','Come controlli di aver finito','lampada_righe','Spia di carteggiatura e luce radente mostrano i segni che l\'occhio non vede.',APP,
      '<p>Dopo ogni grana si passa la '+B('spia di carteggiatura')+': una polvere o uno spray di colore diverso che resta nei graffi e nelle ondulazioni.</p>'+
      '<p>Si carteggia finché la spia sparisce. Poi si controlla con la '+B('luce radente')+' e con la '+B('mano guantata')+', che sente i dislivelli.</p>'+
      '<p>Prima di mettere il fondo si tolgono '+R('tutti')+' i segni delle grane grosse.</p>'),
    P('c-sgrassanti','Sgrassante e panno giusti','panno','Antisilicone e panno pulito prima e dopo; il panno adesivo solo alla fine.',APP,
      '<p>Si sgrassa '+B('prima')+' di carteggiare, perché il silicone e il grasso si infilano nei graffi, e '+B('dopo')+' per togliere la polvere.</p>'+
      '<p>Lo '+B('sgrassante antisilicone a solvente')+' scioglie silicone, cera e grasso. Quello '+B('a base acqua')+' è antistatico e va bene anche per le vernici ad acqua. '+R('No')+' a diluente nitro e detersivo per piatti.</p>'+
      '<p>Si usa un panno in '+B('microfibra pulito')+' per stendere e un secondo panno asciutto per togliere, prima che il prodotto asciughi. Il '+B('panno adesivo antipolvere')+' serve solo come ultimo passaggio prima di spruzzare il fondo o la vernice.</p>')]});

  ST.detailing = [
    {t:'Lavaggio esterno', pages:[
      P('d-lav','Lavare senza graffiare','generica','Due secchi, guanto pulito, dall\'alto verso il basso.',APP,
        '<p>Si parte con un '+B('prelavaggio')+' a pressione moderata o con schiuma, per togliere lo sporco grosso.</p>'+
        '<p>Poi si lava a mano con '+B('due secchi')+': uno con shampoo, uno con acqua pulita per sciacquare il guanto. Si lava '+B('dall\'alto verso il basso')+' e si lasciano per ultime le parti più sporche (soglie, paraurti, ruote).</p>'+
        '<p>Si asciuga con panni in '+B('microfibra')+' puliti, senza strofinare. '+R('Mai')+' lavare al sole o con la vernice calda.</p>'),
      P('d-deco','Decontaminazione','pasta','Argilla e prodotti specifici tolgono quello che il lavaggio lascia.',APP,
        '<p>Dopo il lavaggio la vernice può essere ancora ruvida: ci sono '+B('particelle di ferro')+', resina, catrame e smog.</p>'+
        '<p>Si usano prodotti '+B('decontaminanti')+' e la '+B('barra d\'argilla')+' con un lubrificante, passando piano. Si sciacqua e si asciuga di nuovo.</p>')]},
    {t:'Lucidatura e protezione', pages:[
      P('d-luc','Lucidare la vernice','lucidatrice','Pasta abrasiva, tampone e movimenti lenti e incrociati.',APP,
        '<p>La lucidatura '+B('toglie uno strato sottilissimo')+' di trasparente: elimina graffi leggeri e opacità. Si parte dalla pasta e dal tampone meno aggressivi che funzionano.</p>'+
        '<p>Si lavora a '+B('piccole zone')+', con la lucidatrice che gira a velocità media, e si controlla con una luce forte. Si finisce con una pasta fine e un tampone morbido.</p>'+
        '<p>I graffi profondi, che si sentono con l\'unghia, '+R('non')+' si tolgono: servono carteggiatura e verniciatura.</p>'),
      P('d-prot','Proteggere la vernice','pasta','Cera, sigillante e rivestimento ceramico: durata diversa.',APP,
        '<p>Dopo la lucidatura la vernice si '+B('protegge')+'. La '+B('cera')+' dà brillantezza ma dura poco; il '+B('sigillante sintetico')+' dura mesi; il '+B('rivestimento ceramico')+' dura anni ma va steso su vernice perfettamente pulita.</p>'+
        '<p>Prima di proteggere si sgrassa con un prodotto adatto, per togliere i residui della pasta.</p>')]},
    {t:'Interni', pages:[
      P('d-int','Pulizia degli interni','pulizia_interni','Aspira prima, poi plastiche, tessuti, pelle e vetri.',APP,
        '<p>Si parte da '+B('aspirare')+' tappetini, sedili e fessure. Poi si puliscono le plastiche con un panno in microfibra e un detergente neutro.</p>'+
        '<p>I tessuti si trattano con detergente specifico e poca acqua. La '+B('pelle')+' si pulisce con prodotto delicato e poi si nutre. I '+B('vetri')+' si puliscono per ultimi, con panno pulito.</p>'+
        '<p>Non si spruzza il prodotto direttamente su cruscotto e display: si mette sul panno.</p>')]}
  ];

  ST.wrapping = [
    {t:'La pellicola', pages:[
      P('w-film','Che pellicola scegliere','generica','Cast o calandrata: qualità, durata e curve diverse.',APP,
        '<p>La pellicola '+B('cast')+' è molto sottile e segue bene le curve. Costa di più e dura più a lungo (circa 5-7 anni).</p>'+
        '<p>La pellicola '+B('calandrata')+' è più spessa e più economica: va bene su superfici piane e per usi più brevi, ma tende a ritirarsi nelle curve.</p>'+
        '<p>Finiture: lucida, opaca, satinata, metallizzata, carbonio. Ogni finitura chiede cura diversa, per esempio '+R('niente cera')+' sulle opache.</p>')]},
    {t:'Preparazione', pages:[
      P('w-prep','Preparare la superficie','panno','Pulita, sgrassata e senza imperfezioni: la pellicola le mostra tutte.',APP,
        '<p>Si lava e si '+B('decontamina')+' la vernice, poi si sgrassa con alcol isopropilico o un prodotto adatto, senza lasciare residui.</p>'+
        '<p>Si lavora a temperatura moderata (circa 15-25 gradi), al riparo da polvere e vento. Le vernici sfogliate o i graffi profondi vanno prima riparati.</p>'+
        '<p>Se serve si smontano maniglie, fanalini e specchietti, per poter rimboccare i bordi.</p>')]},
    {t:'Posa', pages:[
      P('w-posa','Stendere e far aderire','generica','Ancora, tendi, appiattisci dal centro ai bordi.',APP,
        '<p>Si ritaglia la pellicola più grande del pezzo, si '+B('fissa al centro')+' e si tende. Poi si appiattisce con la '+B('spatola')+' dal centro verso i bordi, con passate sovrapposte.</p>'+
        '<p>Nelle curve si scalda con moderazione: il calore ammorbidisce la pellicola, ma troppo calore la '+R('stira e ne cambia il colore')+'.</p>'+
        '<p>Le bolle d\'aria si spingono verso il bordo con passate lente. Se sono troppe, si solleva e si ripete.</p>'),
      P('w-taglio','Tagli e bordi','generica','Nastro knifeless, bordi rimboccati e post-riscaldamento.',APP,
        '<p>Per tagliare senza toccare la vernice si usa il '+B('nastro knifeless')+', posato sotto la pellicola. Il cutter sulla vernice la incide.</p>'+
        '<p>I bordi si '+B('rimboccano')+' e si fissano con pressione decisa. Alla fine si fa il '+B('post-riscaldamento')+' di bordi e incavi, a circa 90-100 gradi, per bloccare la memoria del film.</p>'+
        '<p>Dopo la posa si aspetta alcuni giorni prima del primo lavaggio, che si fa a mano.</p>')]}
  ];
  LAB.libroDataExtra = ['detailing','wrapping'];

  /* elenco ordinato dei capitoli e pagine per postazione, con indici globali di pagina */
  KW.proteggere = {t:'Proteggere parti delicate', icon:'incartamento', info:'<p>Prima di lavorare copri:</p><ul><li><b>Interni:</b> sedili, volante, pomello del cambio, tappetino.</li><li><b>Saldatura e smerigliatura:</b> vetri, interni e auto vicine, con teli adatti.</li></ul>', src:[]};

  LAB.libroData = {stations:ST, kw:KW, order:['smontaggio','lattoneria','cristalli','carteggiatura','incartamento','verniciatura','detailing','wrapping']};
  LAB.libroData.pagesOf = id => { const out = []; (id ? ST[id]||[] : LAB.libroData.order.reduce((a,s)=>a.concat(ST[s].map(c=>Object.assign({st:s},c))),[])).forEach(ch=>ch.pages.forEach(p=>out.push(Object.assign({}, p, {chapter:ch.t, st:ch.st||id})))); return out; };
})();
