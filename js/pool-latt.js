/* bacino lattoneria: 30 domande [domanda, giusta, sbagliata 1, sbagliata 2, spiegazione] */
(function(){
  const LAB = window.LAB; if(!LAB || !LAB.pool) return;
  LAB.pool.lattoneria = [
    ["Cosa fai col martello da lattoniere sul controfazzoletto?", "Livello la lamiera battendola tra martello e tassello", "Stiro la lamiera per renderla più sottile", "Rompo la vernice per cercare la ruggine", "Il tassello sostiene la lamiera: il martello la rimette in forma senza stirarla."],
    ["A cosa serve il controfazzoletto (tassello)?", "Sostiene la lamiera da dietro mentre la batti", "Taglia la lamiera lungo la linea del danno", "Misura la profondità dell'ammaccatura", "Senza il tassello dietro, il colpo spinge la lamiera verso l'interno."],
    ["Dove batti per primo su un'ammaccatura?", "Sui rialzi attorno al bordo, poi sollevo il centro", "Direttamente al centro, con colpi molto forti", "Sul pannello vicino, per tendere la lamiera", "I rialzi vanno ridotti prima: il centro si solleva dopo."],
    ["Perché non dai colpi troppo forti?", "La lamiera si stira e si assottiglia", "La vernice si scalda e perde il colore", "Il tassello si rovina e perde la forma", "Una lamiera stirata non torna più piana."],
    ["A cosa serve la leva o il tira-bolli?", "Solleva dal fuori il centro dell'ammaccatura", "Taglia il bordo della lamiera ammaccata", "Toglie la vernice dal pezzo danneggiato", "Il centro avvallato si tira su, poi si livellano i rialzi."],
    ["Come controlli che il pezzo sia piano?", "Con luce radente e passando la mano guantata", "Con luce frontale e senza toccare il pezzo", "Con la sola luce della cabina di verniciatura", "La mano sente le onde e la luce radente le fa vedere."],
    ["Perché serve la luce radente?", "Fa emergere onde e avvallamenti", "Scalda la vernice e la rende morbida", "Evidenzia i graffi superficiali", "La luce di taglio crea ombre su ogni irregolarità."],
    ["Quali DPI usi in lattoneria?", "Guanti, occhiali e cuffie antirumore", "Guanti, per lavorare più liberi", "Mascherina, il rumore non conta", "Martellate, lamiera e schegge: mani, occhi e udito vanno protetti."],
    ["Cosa fai prima di battere?", "Pulisco e controllo se la vernice è crepata", "Batto subito per fare più in fretta", "Applico lo stucco per proteggere la zona", "Si guarda il danno prima di toccarlo."],
    ["Cosa fai con una vernice crepata sull'ammaccatura?", "La rifaccio dopo la riparazione", "La lascio: la vernice tiene da sola", "La copro con nastro e la lascio così", "La vernice crepata non protegge più la lamiera."],
    ["Quando si cambia il pannello invece di ripararlo?", "Quando il danno è esteso o la lamiera è rotta", "Sempre, perché è più veloce", "Quando manca la vernice", "Se la lamiera è troppo stirata o rotta, riparare non basta."],
    ["Cosa usi per togliere i punti di saldatura?", "Fresa per punti di saldatura", "Smerigliatrice sul pannello intero", "Martello e scalpello sulla lamiera", "La fresa toglie solo il punto e non rovina la lamiera sotto."],
    ["Cosa proteggi prima di saldare?", "Vetri, plastiche e tessuti vicini dalle scintille", "Il pavimento, perché brucia più in fretta", "Niente: le scintille si spengono da sole", "Le scintille bruciano vetri, plastica e tappezzeria."],
    ["Come si fissa il nuovo pannello?", "Con saldatura a punti, dove c'erano i vecchi", "Con colla universale e qualche vite", "Con nastro adesivo fino all'asciugatura", "Si saldano gli stessi punti per ridare la resistenza originale."],
    ["A cosa serve la lima da carrozziere?", "A livellare i rialzi rimasti dopo la battitura", "A tagliare la lamiera lungo il bordo", "A togliere la vernice dall'intero pannello", "La lima mostra i rialzi e li porta a livello."],
    ["Cosa controlli dopo la lima?", "Che sia piano, senza rialzi né avvallamenti", "Che sia lucido come la vernice finita", "Che il colore sia uguale ai pannelli vicini", "Si controlla la forma: il colore viene dopo."],
    ["Perché il metallo nudo va protetto subito?", "Per evitare che si formi la ruggine", "Per far aderire meglio il nastro", "Per farlo asciugare più in fretta", "La lamiera scoperta arrugginisce in poco tempo."],
    ["Quando un'ammaccatura è lieve?", "Singola, entro 5×5 cm", "Oltre 25×25 cm, con parte mancante", "Estesa su tutto il pannello", "Lieve vuol dire piccola e singola."],
    ["Quando un'ammaccatura è grave?", "Oltre 5×5 cm, ma dentro 25×25 cm", "Singola, entro 5×5 cm", "Oltre 25×25 cm, con lamiera rotta", "Grave è una via di mezzo: si ripara ma richiede più lavoro."],
    ["Quando il pannello è da sostituire?", "Oltre 25×25 cm, rotto o con parte mancante", "Entro 5×5 cm, con vernice crepata", "Fra 5×5 e 25×25 cm, senza pieghe", "Danni molto estesi o strappi non si riparano a martello."],
    ["Cosa succede se batti senza il tassello dietro?", "La lamiera si deforma verso l'interno", "La lamiera si stira ma resta piana", "La vernice si indurisce e si stacca", "Senza appoggio il colpo affonda la lamiera."],
    ["Come impugni il martello?", "Presa salda, colpi leggeri e controllati", "Presa lenta, colpi pesanti e ampi", "Due mani, colpi forti e ripetuti", "Colpi leggeri e precisi lavorano la lamiera senza stirarla."],
    ["Cosa fai se la zona si scalda troppo?", "Mi fermo e lascio raffreddare, per non bruciare la vernice", "Continuo: il calore ammorbidisce la lamiera", "Raffreddo subito con acqua fredda sul pezzo", "Il calore eccessivo rovina vernice e lamiera."],
    ["A cosa serve il pennarello sul pezzo?", "A segnare rialzi e avvallamenti da lavorare", "A segnare il colore da dare dopo", "A segnare i punti da saldare", "Segnare aiuta a vedere dove intervenire."],
    ["Come procedi dopo i primi colpi?", "Controllo e ripeto con colpi leggeri finché è piano", "Finisco con un passaggio deciso, con colpi forti", "Passo subito lo stucco e levigo il resto", "La lamiera si porta a forma per gradi."],
    ["Perché si lavora a passate leggere?", "Si arriva piano alla forma originale", "Si risparmia il metallo da sostituire", "Si riscalda meno la vernice vicina", "Troppo forza in una volta stira e deforma."],
    ["Cosa sono i rialzi attorno al danno?", "Zone alte formate dalla lamiera stirata", "Zone di vernice più spessa", "Zone dove c'è la ruggine", "La lamiera ammaccata spinge su i bordi."],
    ["Cosa sono i bassi?", "Zone avvallate rispetto al livello originale", "Zone dove la vernice è più sottile", "Zone dove la lamiera è più spessa", "Sono gli avvallamenti da risollevare."],
    ["Perché usi le cuffie quando martelli?", "Il rumore danneggia l'udito", "Il martello si sente meno e dura di più", "Le cuffie tengono la lamiera più ferma", "L'udito si rovina senza accorgersene."],
    ["Cosa viene dopo la riparazione della lamiera?", "Stucco, carteggiatura e fondo, poi la vernice", "Subito il trasparente sulla lamiera", "Un panno per togliere la polvere", "La lamiera riparata va rifinita prima di verniciare."]
  ];
})();
