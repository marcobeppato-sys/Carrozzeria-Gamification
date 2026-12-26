/* Domande a scelta nelle lavorazioni: 4 opzioni.
   1 esatta, 1 molto simile ma sbagliata nel dettaglio, 1 verosimile, 1 ovviamente sbagliata.
   Le opzioni vengono mescolate a ogni partita. */
(function(){
  const LAB = window.LAB;
  const C = {
"Come prepari il pezzo prima della vernice?":[
 ["Sgrassante e panno pulito, poi panno antipolvere",1,"Giusto: via grasso, silicone e polvere."],
 ["Sgrassante e panno pulito, poi subito la vernice",0,"Quasi: manca il panno antipolvere, restano pelucchi e polvere sotto la vernice."],
 ["Acqua e sapone, poi aria compressa per asciugare",0,"No: il sapone lascia residui e l'aria compressa solleva altra polvere."],
 ["Passo la mano per sentire se è liscio",0,"No: le dita lasciano sebo e grasso, che fanno occhi di pesce."]],
"Con quale modalità metti la cabina per spruzzare?":[
 ["Modalità verniciatura: aria filtrata dall'alto, temperatura ambiente",1,"Giusto: in applicazione l'aria è pulita e la temperatura moderata."],
 ["Modalità verniciatura, ma con la temperatura a 60 °C",0,"No: a caldo la vernice asciuga prima di stendersi, viene buccia d'arancia."],
 ["Modalità cottura, così la vernice asciuga subito",0,"No: la cottura si fa dopo, a pezzo verniciato."],
 ["Porte della cabina aperte, per far entrare aria fresca",0,"No: entra polvere e i vapori escono nel capannone."]],
"Hai dato la prima mano di base. Come procedi per la seconda?":[
 ["Aspetto il flash-off indicato dalla scheda tecnica, poi seconda mano",1,"Giusto: i solventi evaporano e la seconda mano non cola."],
 ["Aspetto solo un minuto, poi seconda mano",0,"No: il tempo è quello della scheda tecnica; troppo poco e i solventi restano intrappolati."],
 ["Aspetto che sia dura, carteggio e poi seconda mano",0,"No: la base non si carteggia tra le mani, si rovina l'effetto del colore."],
 ["Bagno il pezzo con acqua prima della seconda mano",0,"No: l'acqua rovina la vernice."]],
"Hai steso la base. Cosa fai ora?":[
 ["Aspetto il flash-off della base, poi do il trasparente",1,"Giusto: così il trasparente non intrappola i solventi."],
 ["Do il trasparente dopo pochi secondi, la base è già opaca",0,"No: opaca in superficie non vuol dire evaporata: compaiono bolle e opacità."],
 ["Cuocio la base in cabina a 60 °C, poi il trasparente",0,"No: la base non si cuoce da sola; dopo il flash-off si passa al trasparente."],
 ["Tocco con il dito per sentire se è asciutta",0,"No: lasci impronte nella vernice fresca."]],
"Come prepari il trasparente?":[
 ["Trasparente 2K con indurente nel rapporto della scheda, filtrato",1,"Giusto: rapporto di catalisi e filtro garantiscono durezza e niente impurità."],
 ["Trasparente 2K con indurente a occhio, filtrato",0,"No: il rapporto va misurato (riga di miscelazione o bilancia)."],
 ["Trasparente 2K nel rapporto giusto, senza filtrarlo",0,"No: le impurità finiscono sul pezzo."],
 ["Lo diluisco con acqua del rubinetto",0,"No: l'acqua non si mescola con la vernice."]],
"Il trasparente è steso. Cosa fai prima di cuocere?":[
 ["Aspetto il flash-off, poi passo la cabina in modalità cottura",1,"Giusto: prima i solventi evaporano, poi si porta in temperatura."],
 ["Passo la cabina in cottura subito, appena finita la mano",0,"No: troppo caldo troppo presto fa bolle (pinholes)."],
 ["Lascio il pezzo ad asciugare in officina, fuori dalla cabina",0,"No: la polvere si attacca e i tempi sono lunghissimi."],
 ["Passo la carta abrasiva sul trasparente fresco",0,"No: il trasparente fresco non si tocca."]],
"A fine lavoro, come tratti la pistola?":[
 ["La smonto e la lavo con diluente di lavaggio in cabina, con DPI",1,"Giusto: la vernice secca nei condotti e l'ugello si intasa se non la pulisci subito."],
 ["La lavo col diluente di lavaggio ma senza smontarla",0,"No: restano residui negli ugelli e nei condotti."],
 ["La lavo nel lavandino con acqua e sapone",0,"No: le vernici a solvente non si tolgono con acqua e i residui vanno smaltiti bene."],
 ["La lascio sporca: domani la riuso",0,"No: la vernice indurisce e la pistola si rovina."]],
"Cosa prepari per il lavaggio a mano?":[
 ["Due secchi con griglia, guanto in microfibra e shampoo per auto",1,"Giusto: due secchi e materiali morbidi evitano di graffiare la vernice."],
 ["Due secchi con griglia, guanto in microfibra e detersivo per piatti",0,"No: il detersivo per piatti sgrassa troppo e toglie la protezione."],
 ["Un solo secchio con shampoo e una spugna grande",0,"No: lo sporco resta nell'acqua e rigando la vernice si graffia."],
 ["Lavo sotto il sole di mezzogiorno per asciugare in fretta",0,"No: al sole il sapone asciuga e lascia aloni. Si lava all'ombra."]],
"Quanto lasci agire la schiuma?":[
 ["Qualche minuto come da prodotto, all'ombra, senza farla asciugare",1,"Giusto: la schiuma stacca lo sporco e non deve asciugare."],
 ["Qualche minuto come da prodotto, ma al sole",0,"No: al sole la schiuma asciuga e lascia macchie."],
 ["Un'ora: più resta, meglio pulisce",0,"No: troppo tempo e la schiuma asciuga sulla vernice."],
 ["La lascio asciugare tutta la notte",0,"No: asciutta lascia residui e aloni difficili da togliere."]],
"Come applichi l'idrorepellente sul vetro?":[
 ["Vetro pulito e sgrassato, strato sottile, poi lucido con panno pulito",1,"Giusto: strato sottile e uniforme, poi lucidato."],
 ["Vetro pulito e sgrassato, strato spesso, lo lascio così",0,"No: se non lo lucidi restano aloni e la visibilità peggiora."],
 ["Vetro solo risciacquato, senza sgrassare",0,"No: sullo sporco e sul grasso non aderisce."],
 ["Lo metto nel serbatoio del lavavetri",0,"No: non è un liquido per il serbatoio."]],
"Come proteggi la vernice?":[
 ["Strato sottile di cera o sigillante a sezioni, tolgo con microfibra pulita",1,"Giusto: poca cera, a piccole sezioni, poi tolta bene."],
 ["Strato spesso di cera su tutta l'auto, lo tolgo dopo qualche ora",0,"No: troppo spessa e difficile da togliere, resta opaca."],
 ["Cera sull'auto ancora bagnata, al sole",0,"No: sul bagnato e al sole la cera non si stende e lascia aloni."],
 ["Olio motore passato con uno straccio",0,"No: l'olio non protegge e sporca."]],
"Cosa prepari per pulire gli interni?":[
 ["Aspirapolvere con bocchette, pennello, microfibra, detergente senza ammoniaca, pinzette",1,"Giusto: strumenti morbidi e prodotti adatti ai materiali."],
 ["Aspirapolvere, pennello, microfibra e detergente multiuso con ammoniaca",0,"No: l'ammoniaca opacizza e rovina plastiche e pelle."],
 ["Aspirapolvere e spazzola dura, panno di cotone ruvido",0,"No: la spazzola dura e il panno ruvido graffiano le plastiche."],
 ["Idropulitrice e solvente",0,"No: l'acqua in pressione rovina i componenti elettrici."]],
"Cosa fai con i tappetini prima di aspirare?":[
 ["Li tolgo, li scuoto e li pulisco fuori; intanto aspiro il pavimento sotto",1,"Giusto: sotto i tappetini si accumula la sporcizia."],
 ["Li tolgo e li pulisco fuori, ma non aspiro il pavimento sotto",0,"No: sotto i tappetini c'è lo sporco e l'umidità."],
 ["Li lascio dove sono e aspiro sopra",0,"No: la sporcizia sotto resta."],
 ["Li butto",0,"No: si puliscono, non si buttano."]],
"Quale prodotto usi sulle plastiche?":[
 ["Detergente per interni senza ammoniaca, spruzzato sul panno",1,"Giusto: panno umido, niente gocce nei comandi."],
 ["Detergente per interni senza ammoniaca, spruzzato su plancia e schermi",0,"No: le gocce entrano nei comandi e lasciano aloni sugli schermi."],
 ["Detergente con ammoniaca spruzzato sul panno",0,"No: l'ammoniaca opacizza e secca le plastiche."],
 ["Solvente e carta ruvida",0,"No: il solvente scioglie e la carta ruvida graffia."]],
"Dopo aver pulito la pelle, cosa fai?":[
 ["Applico un condizionatore per pelle con un panno morbido",1,"Giusto: la pelle si nutre e non si secca."],
 ["Applico tanto condizionatore e lo lascio asciugare senza toglierlo",0,"No: l'eccesso resta appiccicoso e attira lo sporco."],
 ["Passo un lucidante siliconico per plastiche",0,"No: non è adatto alla pelle e la rende scivolosa."],
 ["Passo olio di cucina",0,"No: l'olio di cucina irrancidisce e macchia."]],
"Come pulisci i vetri interni?":[
 ["Detergente vetri sul panno, poi microfibra pulita e asciutta per lucidare",1,"Giusto: niente aloni e niente gocce sulla plancia."],
 ["Detergente vetri spruzzato forte sul vetro, poi asciugo con la microfibra",0,"No: le gocce colano sulla plancia e sui comandi."],
 ["Detergente vetri col panno già usato per le plastiche",0,"No: il panno è unto di prodotto e lascia aloni."],
 ["Spugna con detersivo per pavimenti",0,"No: il detersivo per pavimenti non è fatto per i vetri."]],
"Dove e come applichi il protettivo antistatico?":[
 ["Sul panno, poi sulle plastiche: strato sottile. Non su volante, pedali, vetri",1,"Giusto: protegge le plastiche senza rendere scivolose le parti di guida."],
 ["Sul panno, poi su plastiche, volante e pedali per farli brillare",0,"No: volante e pedali diventano scivolosi: pericoloso."],
 ["Spruzzato abbondante direttamente sulle plastiche",0,"No: cola nei comandi e lascia aloni."],
 ["Sul disco dei freni per proteggerlo",0,"No: i freni perdono aderenza."]],
"Come asciughi l'auto?":[
 ["Due panni in microfibra: il primo toglie l'acqua, il secondo rifinisce",1,"Giusto: senza aloni e senza graffi."],
 ["Un solo panno in microfibra, strofinando forte",0,"No: raccoglie sporco e graffia; ne servono due."],
 ["Lascio asciugare al sole",0,"No: l'acqua lascia aloni e macchie di calcare."],
 ["Straccio sporco del garage",0,"No: lo sporco graffia la vernice."]],
"Prima di carteggiare, come pulisci il pezzo?":[
 ["Sgrassante e panno pulito, poi panno asciutto",1,"Giusto: tolgono grasso e silicone."],
 ["Sgrassante spruzzato, lo lascio evaporare senza passare il panno",0,"No: il grasso sciolto resta sul pezzo; va tolto col panno."],
 ["Acqua e sapone, poi lascio asciugare all'aria",0,"No: l'acqua non scioglie il silicone e lascia aloni."],
 ["Uno straccio unto d'olio per lucidare",0,"No: l'olio sporca ancora di più."]],
"Hai finito di carteggiare. Cosa fai ora?":[
 ["Sgrassante e panno, poi lucido con pasta abrasiva",1,"Giusto: pezzo pulito, poi lucidatura."],
 ["Soffio via la polvere con aria compressa e lucido",0,"No: la polvere si sposta e rientra nei graffi; serve sgrassante e panno."],
 ["Lucido subito, tanto la polvere sparisce",0,"No: la polvere graffia di nuovo la vernice."],
 ["Passo la carta P40 per rifinire",0,"No: la carta grossa rovina di più la superficie."]]
  };
  const shuffle = a=>{ a = a.slice(); for(let i=a.length-1;i>0;i--){ const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; };
  /* sostituisce le opzioni con quelle ben fatte e le mescola */
  LAB.choiceFix = function(Q){
    const o = C[Q.q] || Q.o;
    return Object.assign({}, Q, {o: shuffle(o)});
  };
})();
