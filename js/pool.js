/* ===== BACINO DI DOMANDE: 30 per lavorazione, estratte a caso prima del lavoro, senza ripetizioni finché non sono finite ===== */
(function(){
  const LAB = window.LAB;
  /* [domanda, risposta giusta, sbagliata 1, sbagliata 2, spiegazione] */
  const P = {};
  P.carteggiatura = [
    ["Quale carta usi per sgrossare lo stucco appena indurito?", "Grana P80, poi si affina", "Grana P240, la stessa del fondo", "Grana P400, per non scavare", "La grana grossa toglie in fretta il materiale in più; poi si affina con grane più fini."],
    ["Cosa significa un numero P più alto sulla carta?", "La grana è più fine e leviga di più", "La grana è più grossa e toglie di più", "La carta è più sottile e flessibile", "Più alto è il numero, più piccoli sono i granelli: la carta leviga più fine."],
    ["Quali DPI servono per carteggiare?", "Mascherina FFP2, occhiali e guanti", "Mascherina FFP2 e guanti, ma senza occhiali", "Occhiali e guanti, la polvere fine non conta", "La polvere di stucco e vernice è dannosa: si protegge naso, bocca e occhi."],
    ["Come muovi la carta sul pezzo?", "A cerchi o incrociati, cambiando direzione", "A cerchi sempre nello stesso senso", "In linee parallele, sempre nella stessa direzione", "Muovendo in modo incrociato non si scavano solchi e la superficie resta uniforme."],
    ["Che pressione dai alla carteggiatrice?", "Leggera e uniforme, lascia lavorare la carta", "Media e uniforme, senza far girare troppo", "Leggera, ma più forte sugli spigoli", "Premere forte scalda, scava e lascia segni difficili da togliere."],
    ["A cosa serve il blocchetto (tampone) sotto la carta?", "Mantiene il piano ed evita le onde", "Fa asportare più materiale con meno sforzo", "Evita che la carta si strappi sugli spigoli", "Con la sola mano si seguono le dita e si creano avvallamenti."],
    ["Quando cambi la carta?", "Quando è intasata o consumata", "Quando cambia la grana del pezzo", "Ogni 10 minuti di lavoro", "Una carta intasata non taglia più, scalda e graffia in modo irregolare."],
    ["Perché sgrassi il pezzo prima di carteggiare?", "Per non spingere grasso e silicone dentro", "Per far aderire meglio lo stucco", "Per togliere la ruggine superficiale", "Il silicone carteggiato entra nei graffi e poi causa i difetti detti occhi di pesce."],
    ["A cosa serve la nebbia di colore guida (guide coat)?", "A mostrare avvallamenti e graffi rimasti", "A segnare dove applicare lo stucco", "A proteggere il metallo dalla ruggine", "Dove il colore guida resta, la superficie è ancora bassa: si continua a carteggiare."],
    ["Quali zone richiedono più attenzione?", "Spigoli e linee di carattere", "Il centro dei pannelli piatti", "Le zone in ombra del pezzo", "Sugli spigoli la vernice è più sottile: è facile arrivare al metallo."],
    ["Cosa fai prima di applicare lo stucco sul metallo?", "Carteggio con grana grossa per dare presa", "Passo una mano di cera per proteggere", "Applico una mano di trasparente", "Una superficie leggermente ruvida fa ancorare meglio lo stucco."],
    ["Come si applica lo stucco poliestere?", "In strati sottili, senza troppo eccesso", "Con un unico strato, poi si livella molto", "In strati spessi, per far presto", "Gli strati sottili asciugano bene e richiedono meno carteggiatura."],
    ["Cosa fai con una zona arrugginita?", "La porto al metallo sano e poi proteggo", "La carteggio in superficie e stucco sopra", "La copro con fondo anticorrosione senza carteggiare", "La ruggine lasciata sotto continua a lavorare e fa rigonfiare la vernice."],
    ["Come controlli se la superficie è piana?", "Con la mano guantata e luce radente", "Con la mano guantata e luce frontale", "Con la luce radente, senza toccare", "La mano sente gli avvallamenti, la luce radente li fa vedere."],
    ["Come si sfuma il bordo di una riparazione?", "Con grane sempre più fini verso l'esterno", "Con grane sempre più fini verso l'interno", "Con una sola grana fine su tutto il bordo", "La sfumatura graduale non lascia gradini visibili sotto la vernice."],
    ["Quanto puoi saltare tra una grana e la successiva?", "Contenuto: da P80 a P120-P180", "Medio: da P80 a P320", "Ampio: da P80 a P600", "Se il salto è grande, i graffi vecchi restano visibili sotto la vernice."],
    ["Perché è utile la carteggiatrice con aspirazione?", "Meno polvere e carta che dura di più", "Meno polvere ma carta che si consuma prima", "Più polvere ma superficie più liscia", "L'aspirazione toglie la polvere che altrimenti intasa la carta."],
    ["Quando si carteggia ad acqua?", "Con carta apposita, per fondi e finiture fini", "Con carta apposita, per stucco grosso", "Con qualsiasi carta, anche sullo stucco fresco", "La carta ad acqua con grana fine lascia superfici lisce senza polvere."],
    ["Cosa fai prima di passare il fondo?", "Soffio e passo il panno antipolvere", "Passo un panno imbevuto di diluente nitro", "Soffio e passo carta P800 senza sgrassare", "La polvere sotto il fondo resta come puntini nella vernice finale."],
    ["Come ti comporti con le modanature e gli angoli stretti?", "Spugne abrasive flessibili", "Carteggiatrice con carta P120", "Lana d'acciaio grossa", "La spugna abrasiva segue le forme senza consumare troppo."],
    ["Perché non carteggi a lungo il metallo nudo?", "Si assottiglia e si scalda troppo", "Si indurisce e perde la presa dello stucco", "Si deforma e cambia forma al pannello", "Troppa carta consuma la lamiera e può deformarla."],
    ["Cosa vuol dire usare la carteggiatrice orbitale?", "Il disco vibra a piccole orbite, più sicuro", "Il disco gira in un senso, più aggressivo", "Il disco oscilla avanti e indietro in linea retta", "Il movimento orbitale è meno aggressivo e lascia meno segni."],
    ["Come rimuovi la polvere dallo stucco carteggiato?", "Aria compressa e panno pulito", "Aria compressa e mano guantata", "Panno umido d'acqua e sapone", "Mani e panni unti lasciano grasso sulla superficie."],
    ["Cosa controlli dopo ogni passaggio di carta?", "La superficie con luce radente", "La temperatura del pezzo con la mano", "Il livello di polvere sul pavimento", "La luce radente fa emergere graffi e onde che a luce piana non si vedono."],
    ["Quando smetti di carteggiare lo stucco?", "Quando è a livello, senza toccare il metallo", "Quando è liscio, anche se tocca il metallo", "Quando la carta non gratta più", "Si cerca il livello giusto senza consumare la vernice sana vicina."],
    ["Come tieni il blocchetto?", "Con tutta la mano, pressione uniforme", "Con le dita sul bordo, per più controllo", "Con il palmo, premendo più al centro", "La pressione distribuita evita solchi e avvallamenti."],
    ["Perché la vernice può impastarsi sulla carta?", "Per troppo calore o carta inadatta", "Per carta troppo grossa sul fondo", "Per troppa polvere sul pezzo", "Il calore ammorbidisce la vernice e intasa la carta."],
    ["Cosa fai con carte e polveri usate?", "Come rifiuti speciali, secondo le regole", "Come rifiuti normali, ben chiusi in sacco", "Nel contenitore della carta da riciclo", "La polvere di stucco e vernice è un rifiuto da smaltire correttamente."],
    ["Quale ordine di grane è corretto?", "Dalla grana più grossa alla più fine", "Dalla grana più fine alla più grossa", "Dalla grossa alla fine, saltando la media", "Si parte grossa per togliere e si finisce fine per levigare."],
    ["Perché si cambia direzione ogni tanto?", "Per non lasciare solchi paralleli", "Per far uscire la polvere dai lati", "Per non stancare il polso", "Cambiando direzione si livella meglio e i segni non si allineano."],
  ];
  P.verniciatura = [
    ["Quale DPI protegge dai vapori di vernice?", "Maschera con filtri a carboni attivi", "Maschera con filtri antipolvere P3", "Semimaschera FFP2 con occhiali", "I solventi sono vapori: servono filtri specifici, non basta una mascherina per polveri."],
    ["A che distanza tieni la pistola dal pezzo?", "Circa 15-20 cm, o come da scheda", "Circa 25-30 cm, o come da scheda", "Circa 8-10 cm, o come da scheda", "Troppo vicino fa colature, troppo lontano fa un velo rugoso."],
    ["Quanto si sovrappone una passata alla precedente?", "Circa la metà (50-75%)", "Circa un quarto (20-30%)", "Quasi del tutto (circa 90%)", "La sovrapposizione uniforma lo spessore e evita righe."],
    ["Cosa significa flash-off?", "L'attesa tra due mani per evaporare i solventi", "La pausa dopo la cottura prima di lucidare", "L'attesa dopo la miscela prima di spruzzare", "Se la mano successiva arriva troppo presto, i solventi restano intrappolati."],
    ["Cosa causa le colature?", "Troppo prodotto, pistola vicina o ferma", "Troppo prodotto, pistola lontana o veloce", "Poco prodotto, pistola vicina o lenta", "La vernice si accumula e scende prima di asciugare."],
    ["Cosa sono gli occhi di pesce?", "Piccoli crateri causati da silicone o grasso", "Piccole bolle causate da solvente intrappolato", "Piccoli crateri causati da polvere in cabina", "Il silicone respinge la vernice e lascia crateri circolari."],
    ["Come eviti gli occhi di pesce?", "Sgrassando bene con un panno pulito", "Carteggiando con una grana più fine", "Spruzzando una mano più bagnata", "Un pezzo perfettamente sgrassato non respinge la vernice."],
    ["Cosa significa buccia d'arancia?", "Superficie ondulata come la buccia d'arancia", "Superficie con striature parallele", "Superficie con piccole bolle sparse", "Dipende da pressione, distanza, viscosità o temperatura sbagliate."],
    ["Come regoli la viscosità della vernice?", "Con diluente secondo scheda e tazza graduata", "Con diluente a occhio, controllando lo scorrimento", "Con più indurente se è troppo densa", "Rapporti e tempi sono nella scheda tecnica del produttore."],
    ["Cosa serve il trasparente?", "Dà brillantezza e protezione al colore", "Dà copertura e uniformità al colore", "Dà adesione sulla lamiera nuda", "Protegge dai raggi UV e dai graffi e dà la lucentezza finale."],
    ["Cosa significa 2K?", "Prodotto a due componenti con indurente", "Prodotto a due mani da applicare insieme", "Prodotto a due strati già premiscelati", "Il trasparente 2K indurisce con la reazione fra base e indurente."],
    ["Cosa vuol dire pot-life?", "Il tempo in cui il miscelato è ancora usabile", "Il tempo prima che la base sia asciutta", "Il tempo di conservazione del barattolo aperto", "Dopo la pot-life la miscela si indurisce nella pistola."],
    ["Come si spruzzano i colori metallizzati?", "Con passate regolari e sovrapposte uguali", "Con passate regolari, ma a distanza variabile", "Con passate sovrapposte, aumentando la pressione", "Le scaglie si orientano in modo regolare solo con gesto costante."],
    ["Quale ugello è tipico per una base colore?", "Circa 1,3-1,4 mm", "Circa 1,8-2,0 mm", "Circa 0,8-0,9 mm", "Il diametro dell'ugello dipende dal prodotto: lo indica la scheda."],
    ["Perché si usa la cabina?", "Aria filtrata, temperatura controllata e aspirazione", "Aria calda ferma, polvere filtrata e luce bassa", "Temperatura alta costante, con aria che ricircola", "La cabina riduce polvere e rischi per chi lavora e per l'ambiente."],
    ["Cosa fai prima di mascherare?", "Pulisco e sgrasso le zone da proteggere", "Applico subito il nastro sulla vernice", "Passo la carta fine sulle zone vicine", "Il nastro non tiene su superfici sporche o unte."],
    ["Cosa vuol dire una mano a velo?", "Uno strato leggero, non coprente", "Uno strato medio, già coprente", "Uno strato bagnato, molto lucido", "La mano a velo dà presa alle mani successive."],
    ["Perché si cuoce la vernice?", "Per completare l'indurimento in tempi rapidi", "Per far evaporare prima il diluente", "Per far aderire meglio al fondo", "Il calore, secondo la scheda, accelera l'indurimento del trasparente."],
    ["Come pulisci la pistola a fine lavoro?", "Con diluente di lavaggio, usando i DPI", "Con diluente di lavaggio, senza smontare", "Con acqua calda e detergente, usando i DPI", "La vernice secca nei condotti rovina la pistola."],
    ["Cosa fai con i prodotti infiammabili?", "In armadio apposito, lontano da fiamme", "In un armadio chiuso, vicino al compressore", "Sul banco, lontano dalle fiamme", "Solventi e vernici sono infiammabili: si stoccano in modo sicuro."],
    ["Come si impedisce l'accumulo di polvere sul pezzo bagnato?", "Cabina pulita e panno antipolvere prima", "Cabina pulita e soffio d'aria sul bagnato", "Ventilazione forte durante la spruzzatura", "La polvere sulla vernice umida rimane fissata come puntini."],
    ["Quanto è la pressione tipica di una pistola HVLP?", "Circa 0,7 bar alla testa", "Circa 2,0 bar alla testa", "Circa 4,0 bar alla testa", "Le pistole HVLP lavorano a bassa pressione per ridurre il sovraspruzzo."],
    ["Cosa significa sovraspruzzo?", "La vernice che non si deposita sul pezzo", "La vernice che si deposita a bassa distanza", "La vernice che resta nel filtro", "Più è alto, più prodotto si spreca e più inquina."],
    ["Quando si applica il trasparente?", "Dopo il flash-off della base", "Dopo la cottura della base", "Prima del flash-off, a base lucida", "La base deve avere evaporato i solventi, altrimenti il trasparente si rovina."],
    ["Come si procede in un ritocco localizzato?", "Si sfuma la base e si dà il trasparente a tutto il pannello", "Si sfuma la base e si dà il trasparente sulla zona ritoccata, senza estenderlo", "Si dà la base a tutto il pannello e il trasparente sul ritocco", "Il trasparente su tutto il pannello nasconde il bordo del ritocco."],
    ["A cosa serve la messa a terra della pistola?", "A scaricare l'elettricità statica", "A bilanciare la pressione della pistola", "A evitare scintille dal compressore", "L'elettricità statica può attirare polvere o creare scintille con i solventi."],
    ["Quale errore causa l'effetto a righe?", "Poca sovrapposizione o distanza non costante", "Troppa sovrapposizione e distanza costante", "Pressione troppo bassa e ugello piccolo", "Passate irregolari lasciano strisce di spessore diverso."],
    ["Cosa leggi prima di cominciare?", "La scheda tecnica del prodotto", "La scheda di sicurezza (SDS)", "Il listino dei colori", "Rapporti, tempi e temperature dipendono dal prodotto."],
    ["Perché si indossa la tuta in cabina?", "Evita che peli e fibre cadano sul pezzo", "Serve a far asciugare prima la vernice", "Serve ad aumentare la pressione in cabina", "La tuta riduce la polvere portata dai vestiti e protegge la pelle dagli spruzzi."],
    ["Come lucidi dopo la verniciatura?", "Dopo l'indurimento, con pasta e panno adatti", "Dopo l'indurimento, con carta P120 e acqua", "Subito dopo l'ultima mano, a vernice fresca", "Prima dell'indurimento la vernice è tenera e si rovina."],
  ];
  P.wrapping = [
    ["Quale temperatura è migliore per applicare la pellicola?", "Circa 18-25 gradi", "Circa 8-12 gradi", "Circa 30-35 gradi", "Troppo freddo o troppo caldo cambiano la presa dell'adesivo."],
    ["Come pulisci il pannello prima della posa?", "Lavo, sgrasso con alcol isopropilico e asciugo", "Lavo, sgrasso con diluente nitro e asciugo", "Lavo e passo un lucidante prima della posa", "Sporco e grasso causano bolle e distacchi."],
    ["A cosa serve il clay bar prima del wrapping?", "A togliere contaminanti incrostati", "A togliere graffi superficiali", "A togliere la cera vecchia", "La superficie deve essere liscia come il vetro."],
    ["Con quale spatola si stende la pellicola?", "Con una spatola dal bordo in feltro", "Con una spatola dal bordo in gomma dura", "Con un panno in microfibra asciutto", "Il feltro non graffia la pellicola."],
    ["Da dove si comincia a stendere?", "Dal centro verso i bordi", "Dai bordi verso il centro", "Dal bordo più alto verso il basso", "Dal centro l'aria esce verso l'esterno."],
    ["Cos'è il glassing?", "Stendere la pellicola tesa, senza premerla", "Stendere la pellicola con il calore sul pannello", "Premere la pellicola al centro per prima", "La pellicola tesa senza grinze si posa più facilmente."],
    ["Cosa significa memoria della pellicola?", "Tende a tornare alla forma originale", "Resta nella forma in cui la stiri", "Si restringe dopo il lavaggio", "Se stirata troppo e non scaldata, la pellicola si ritira."],
    ["Cosa fai con una bolla d'aria?", "Spingo l'aria verso il bordo con la spatola", "Premo con il dito al centro della bolla", "Scaldo la bolla con la pistola termica", "Spesso con la spatola si fa uscire l'aria dal bordo più vicino."],
    ["Quando si usa lo spillo sulle bolle?", "Quando non riesco a spostare l'aria", "Su ogni bolla, appena si forma", "Sulle bolle vicino ai bordi", "Un foro minuscolo fa uscire l'aria rimasta e si richiude premendo."],
    ["A cosa serve la pistola termica?", "Rende morbida la pellicola per le curve", "Rende più forte l'adesivo sul pannello", "Toglie le bolle d'aria dalla pellicola", "Con il calore la pellicola si adatta alle forme."],
    ["Quanta pellicola lasci oltre il pannello?", "Circa 5 cm di margine", "Circa 1 cm di margine", "Circa 15 cm di margine", "Il margine serve per tendere e rimboccare i bordi."],
    ["Cos'è il knifeless tape?", "Un filo che taglia senza toccare la vernice", "Un nastro che protegge il bordo dal taglio", "Un nastro per mascherare le zone vicine", "Evita di incidere la vernice col cutter."],
    ["A cosa servono i tagli di rilievo (relief cut)?", "A far scorrere la pellicola nelle concavità", "A far uscire l'aria nelle concavità", "A tagliare via il margine nelle curve", "Rilasciano la tensione dove la pellicola non arriva."],
    ["Cosa fai con i bordi?", "Li rimbocco e li fisso con calore", "Li rimbocco e li fisso a freddo", "Li taglio a filo e li fisso con calore", "Un bordo ben rimboccato resta aderente nel tempo."],
    ["Perché si fa il post-riscaldamento?", "Fissa l'adesivo e toglie la tensione", "Fa uscire l'aria rimasta sotto", "Rende la pellicola più lucida", "Senza post-riscaldamento le zone tese si sollevano."],
    ["Quale temperatura si usa nel post-riscaldamento?", "Circa 90-100 gradi su bordi e incavi", "Circa 60-70 gradi su tutto il pannello", "Circa 130-140 gradi su bordi e incavi", "Scaldare troppo rovina la pellicola, troppo poco non fissa."],
    ["Dove si mettono le giunzioni?", "In punti poco visibili", "In punti ben visibili ma piatti", "Al centro dei pannelli", "Le giunzioni sono sempre meno estetiche del pezzo unico."],
    ["Come si applica il carbonio?", "Con la trama nella stessa direzione", "Con la trama inclinata su ogni pannello", "Con la trama diversa su ogni pannello", "Direzioni diverse si notano subito."],
    ["Cos'è il PPF?", "Pellicola trasparente che protegge dai sassi", "Pellicola trasparente contro graffi leggeri", "Pellicola colorata che protegge dai sassi", "Protegge la vernice senza cambiarne il colore."],
    ["Perché si smontano maniglie e specchietti?", "Per rivestire i bordi senza tagli visibili", "Per non rovinare le guarnizioni", "Per applicare la pellicola più in fretta", "Sotto i pezzi smontati la pellicola può essere rimboccata."],
    ["Cosa fai con ammaccature e graffi profondi?", "Li riparo prima di applicare la pellicola", "Li copro con un doppio strato di pellicola", "Li lascio e uso una pellicola più spessa", "La pellicola copia i difetti della superficie."],
    ["Cosa significa adesivo air-release?", "Ha canali per far uscire l'aria", "Ha un adesivo che non lascia residui", "Ha una superficie che respinge la polvere", "I canali sottili riducono le bolle."],
    ["Come si taglia sul pannello?", "Con knifeless tape, senza toccare la vernice", "Con lama affilata, appoggiata alla vernice", "Con forbici, seguendo il bordo del pannello", "La lama sulla vernice lascia un taglio permanente."],
    ["Come si lava un'auto con wrapping?", "A mano con shampoo neutro, dopo qualche giorno", "A mano con shampoo neutro, subito dopo la posa", "Con idropulitrice vicina ai bordi, dopo qualche giorno", "Spazzole e solventi rovinano la pellicola."],
    ["Quanto aspetti prima del primo lavaggio?", "Circa 5-7 giorni", "Circa 1-2 giorni", "Circa 3-4 settimane", "L'adesivo ha bisogno di tempo per assestarsi."],
    ["Cosa significa pre-stretch?", "Stirare leggermente la pellicola prima", "Scaldare la pellicola prima di stenderla", "Stirare la pellicola fino al massimo", "Aiuta nelle curve ma non va esagerato."],
    ["Cosa fai con i sensori di parcheggio?", "Li lascio liberi tagliando attorno", "Li copro con la pellicola e li ritaglio dopo", "Li smonto e li rivesto a parte", "Coprirli può creare errori di funzionamento."],
    ["Come si ancora la pellicola per posizionarla?", "Con magneti o nastro, tolta la carta dopo", "Con magneti o nastro, tolta la carta prima", "Con le mani, tolta la carta a metà", "I magneti tengono la pellicola senza rovinarla."],
    ["Come si toglie un wrapping?", "Con calore, tirando a basso angolo", "Con calore, tirando ad angolo alto", "A freddo, tirando a basso angolo", "Il calore ammorbidisce l'adesivo e protegge la vernice."],
    ["Perché il cromato è delicato?", "Si stira poco e si graffia facilmente", "Si stira molto e si strappa facilmente", "Si stira poco e non si graffia mai", "Si usa poco calore e molta cura."],
  ];
  P.lavaggio = [
    ["Perché si usano due secchi?", "Uno per lo shampoo, uno per sciacquare il guanto", "Uno per lo shampoo, uno per i cerchi", "Uno per il lavaggio, uno per il risciacquo finale", "Così lo sporco non torna sulla carrozzeria."],
    ["Perché si fa il pre-lavaggio?", "Toglie lo sporco più grosso prima di toccare", "Scioglie lo sporco ostinato in profondità", "Prepara la vernice alla cera", "Toccare sabbia e fango graffia la vernice."],
    ["Con quale ordine lavi l'auto?", "Dall'alto verso il basso", "Dal basso verso l'alto", "Dalle fiancate al tetto", "Lo sporco scende e le parti basse sono le più sporche."],
    ["Quando lavi i cerchi?", "Per primi, con strumenti separati", "Per ultimi, con strumenti separati", "Per primi, con gli stessi strumenti", "I cerchi sono la parte più sporca: guanto separato."],
    ["Perché non lavare al sole diretto?", "Lo shampoo asciuga e lascia aloni", "Lo shampoo non fa schiuma sul caldo", "La vernice si deforma con il calore", "Le macchie d'acqua e sapone sono difficili da togliere."],
    ["Quale detersivo NON si usa per l'auto?", "Detersivo per piatti sgrassante", "Shampoo per auto a pH neutro", "Shampoo per auto con cera", "Il detersivo per piatti sgrassa troppo e toglie la protezione."],
    ["Con cosa asciughi?", "Con panni in microfibra", "Con panni in cotone", "Con carta da cucina", "La microfibra assorbe e non graffia."],
    ["Come passi il guanto sulla vernice?", "Con movimenti rettilinei, non circolari", "Con movimenti circolari, premendo poco", "Con movimenti rettilinei, premendo molto", "I graffi circolari si notano come swirl."],
    ["Cosa fai se un panno cade a terra?", "Lo cambio o lo lavo bene", "Lo scuoto e lo riutilizzo", "Lo sciacquo nel secchio dello shampoo", "Granelli presi da terra graffiano la vernice."],
    ["A cosa serve la schiuma?", "A sollevare e ammorbidire lo sporco", "A sciogliere la cera protettiva", "A lucidare la vernice mentre lava", "La schiuma riduce il contatto e quindi i graffi."],
    ["Quanto lasci agire la schiuma?", "Alcuni minuti, senza farla asciugare", "Una decina di secondi, poi sciacquo", "Alcuni minuti, anche fino ad asciugare", "Se asciuga lascia macchie."],
    ["A cosa serve il clay bar?", "A togliere contaminazioni incrostate", "A togliere micrograffi circolari", "A togliere la cera vecchia", "Dopo il lavaggio la vernice può essere ancora ruvida."],
    ["A cosa serve il decontaminante ferroso?", "A sciogliere particelle di ferro dei freni", "A sciogliere resina e linfa degli alberi", "A sciogliere il catrame dalla vernice", "Reagisce con il ferro e cambia colore."],
    ["Quale prodotto protegge la vernice?", "Cera, sigillante o rivestimento ceramico", "Clay bar, decontaminante o pasta", "Shampoo, schiuma o pre-lavaggio", "Proteggono dai raggi UV e dallo sporco."],
    ["Come applichi la cera?", "In strato sottile, a piccole sezioni", "In strato sottile, su tutta l'auto subito", "In strato abbondante, a piccole sezioni", "La cera spessa è difficile da togliere."],
    ["Come si applica l'idrorepellente sui vetri?", "Su vetro pulito e sgrassato, strato sottile", "Su vetro pulito, in strato abbondante", "Su vetro lavato ma ancora umido", "Il vetro deve essere pulito per farlo aderire."],
    ["Cosa sono gli swirl?", "Micrograffi circolari nella vernice", "Aloni d'acqua dovuti al calcare", "Piccoli crateri nel trasparente", "Si formano con spugne sporche e movimenti circolari."],
    ["Cosa fai con insetti e resina?", "Li ammorbidisco con prodotto specifico", "Li strofino a secco con un panno", "Li tolgo con una spugna abrasiva", "Grattare a secco graffia la vernice."],
    ["Perché la temperatura della vernice è importante?", "Se è troppo calda, i prodotti asciugano subito", "Se è fredda, i prodotti non aderiscono", "Se è calda, i prodotti rendono di più", "Si lava a vernice fredda, all'ombra."],
    ["Cosa usi sui pneumatici?", "Un prodotto specifico per le gomme", "Un lucidante per plastiche esterne", "Una cera protettiva per vernice", "Il prodotto giusto protegge e dà finitura senza danni."],
    ["Come sciacqui?", "Con acqua abbondante, dall'alto", "Con acqua abbondante, dal basso", "Con poca acqua a pressione, dall'alto", "L'acqua porta via i residui di sapone."],
    ["A cosa serve la lucidatura?", "A togliere micrograffi e ridare brillantezza", "A togliere lo sporco residuo", "A riempire i micrograffi con cera", "La lucidatura leviga leggermente la vernice."],
    ["Cosa significa pH neutro?", "Né acido né basico, delicato su vernice", "Leggermente acido, scioglie i residui", "Leggermente basico, sgrassa bene", "Prodotti aggressivi rovinano protezioni e plastiche."],
    ["Come asciughi con meno graffi?", "Con due panni o con un soffiatore", "Con un panno, premendo leggero", "Con un panno di cotone, strofinando", "Il soffiatore non tocca la vernice."],
    ["Cosa fai nelle guarnizioni delle porte?", "Le pulisco con un panno umido", "Le lavo con acqua a pressione", "Le tratto con sgrassante forte", "La sporcizia nelle guarnizioni macchia i vestiti."],
    ["Come tieni le spugne?", "Pulite, separate per cerchi e vernice", "Pulite, usate per tutto", "Separate, ma risciacquate a fine giornata", "Le spugne con sabbia graffiano la vernice."],
    ["Cosa fai con un graffio sul trasparente?", "Provo a lucidare, se non basta chiedo", "Provo con carta P800, poi lucido", "Provo con più strati di cera", "Se il graffio è superficiale si leva con la pasta."],
    ["Quanto è utile l'acqua demineralizzata?", "Evita i segni di calcare", "Evita i graffi sulla vernice", "Fa asciugare più in fretta", "Non lascia residui minerali."],
    ["Come ti proteggi?", "Guanti e scarpe antiscivolo", "Guanti e occhiali da sole", "Scarpe antiscivolo e cuffie", "Il pavimento bagnato è scivoloso."],
    ["Cosa fai alla fine del lavaggio?", "Controllo l'auto con luce radente", "Controllo l'auto con luce frontale", "Controllo l'auto con luce soffusa", "Le gocce lasciano macchie, si controlla e si ripassa."],
  ];
  P.interni = [
    ["Da dove si comincia a pulire l'abitacolo?", "Dall'alto (cielo, plancia) verso il basso", "Dal basso (tappetini) verso l'alto", "Dalle porte verso il centro", "La polvere cade in basso: si finisce dal pavimento."],
    ["Cosa fai prima di aspirare?", "Tolgo i tappetini e li scuoto fuori", "Tolgo i tappetini e li lavo subito", "Lascio i tappetini e aspiro sopra", "Sotto i tappetini c'è molta sporcizia."],
    ["Quale prodotto usi sulle plastiche?", "Un detergente senza ammoniaca", "Un detergente con alcol alto", "Un detergente a base di solventi", "L'ammoniaca scolorisce le plastiche."],
    ["Come applichi il detergente sulla plancia?", "Sul panno, non direttamente sulla plancia", "Sulla plancia, poi lo spargo col panno", "Su una spugna, e poi sulla plancia", "Gli spruzzi possono bagnare elettronica e bocchette."],
    ["Come pulisci la pelle?", "Con detergente per pelle e poi crema", "Con detergente per pelle e poi cera", "Con sgrassante e poi crema", "La pelle va nutrita dopo la pulizia."],
    ["Come si puliscono i vetri interni?", "Con detergente vetri e due panni", "Con detergente vetri e un panno unico", "Con detergente neutro e due panni", "Il secondo panno asciuga e toglie gli aloni."],
    ["Dove NON metti il protettivo antistatico?", "Su volante, pedali e vetri", "Su plancia, porte e consolle", "Su tappetini, sedili e cielo", "Su volante e pedali diventa scivoloso."],
    ["Con cosa raggiungi le fessure?", "Con pennello morbido e bocchetta stretta", "Con pennello rigido e bocchetta larga", "Con panno umido e spazzola dura", "Il pennello solleva la polvere senza graffiare."],
    ["Come pulisci i tessuti dei sedili?", "Con aspirazione e detergente per tessuti", "Con aspirazione e acqua bollente", "Con spazzola dura e detergente forte", "Troppa acqua lascia muffa e odori."],
    ["Cosa fai per gli odori?", "Trovo la causa e uso un neutralizzante", "Uso un profumatore forte per coprirlo", "Pulisco i tappetini e basta", "Il profumo copre, il neutralizzante elimina."],
    ["Come tratti una macchia fresca di caffè?", "La tampono subito, senza strofinare", "La strofino subito con acqua calda", "La tampono quando è asciutta", "Strofinare spande la macchia."],
    ["Cosa fai con le cinture?", "Con panno umido e poco prodotto", "Con panno bagnato e molto prodotto", "Con spazzola e detergente forte", "I prodotti forti indeboliscono le fibre."],
    ["Perché si prova il prodotto in una zona nascosta?", "Per vedere se macchia o scolorisce", "Per vedere quanto profuma il prodotto", "Per capire quanto prodotto serve", "Alcuni tessuti reagiscono male."],
    ["Come tratti il cielo dell'abitacolo?", "Con poco prodotto su un panno", "Con poco prodotto spruzzato a distanza", "Con molto prodotto, poi asciugo", "Il cielo è incollato e si stacca se bagnato."],
    ["Cosa fai con le zone vicino agli airbag?", "Poco prodotto e senza smontare", "Poco prodotto e smontando i pannelli", "Molto prodotto e senza smontare", "Gli airbag non vanno manomessi."],
    ["Come pulisci il volante?", "Panno e detergente adatto, senza lucidanti", "Panno e detergente adatto, poi lucidante", "Spazzola e detergente forte, senza lucidanti", "Un volante scivoloso è pericoloso."],
    ["Come pulisci i pedali?", "Panno e sgrassante leggero, senza unto", "Panno e silicone spray, per proteggerli", "Panno e olio, per farli scorrere", "Pedali scivolosi sono pericolosi."],
    ["Cosa fai con le bocchette dell'aria?", "Con pennello morbido e aspirazione", "Con pennello morbido e aria compressa forte", "Con panno umido e spray lubrificante", "La polvere si toglie a secco."],
    ["Quando cambi il filtro abitacolo?", "Secondo il libretto, di solito ogni anno", "Secondo il libretto, di solito ogni 5 anni", "Quando si cambia l'olio motore", "Un filtro sporco porta odori e poco flusso."],
    ["Come ventili dopo il lavoro?", "Lascio aperte le porte per far asciugare", "Chiudo le porte e lascio acceso il clima", "Lascio aperti i finestrini, ma chiudo le porte", "L'umidità chiusa porta muffa."],
    ["Cosa fai con i panni sporchi?", "Li separo per pelle, plastica e vetri", "Li separo tra scuri e chiari", "Li uso tutti per ogni superficie", "Ogni panno sporco porta prodotti sbagliati altrove."],
    ["Quale spugna usi sulla pelle chiara?", "Panno morbido in microfibra", "Panno in microfibra con lato abrasivo", "Spugna morbida con detergente forte", "L'abrasivo rovina la pelle."],
    ["Come tratti la muffa?", "Con prodotto specifico e protezioni, poi ventilo", "Con prodotto specifico, poi chiudo per asciugare", "Con acqua e aceto, senza protezioni", "La muffa fa male alla salute."],
    ["Perché si usa il vapore?", "Per sanificare e sciogliere lo sporco", "Per sanificare e asciugare subito tutto", "Per profumare e lucidare le plastiche", "Si usa con cautela su tessuti e plastiche."],
    ["Come pulisci i portaoggetti?", "Li svuoto e passo un panno umido", "Li lascio pieni e passo un panno umido", "Li svuoto e li lavo con acqua abbondante", "Si toglie ciò che c'è dentro."],
    ["Cosa controlli al termine?", "Odori, aloni e residui di prodotto", "Odori e funzionamento dei comandi", "Aloni e rumori dell'abitacolo", "Il controllo finale evita contestazioni."],
    ["Come tratti i comandi e la plancia elettronica?", "Con un panno appena umido", "Con un panno ben bagnato", "Con detergente spruzzato sullo schermo", "Gli schermi si puliscono con panno appena umido."],
    ["Quale DPI usi con i detergenti?", "Guanti e, se serve, occhiali", "Guanti e, se serve, cuffie", "Occhiali, senza guanti", "I detergenti irritano pelle e occhi."],
    ["Come pulisci i tappetini in gomma?", "Con acqua e detergente, poi asciugo", "Con acqua e detergente, e li lascio bagnati", "Con aspirapolvere, senza acqua", "I tappetini umidi non vanno rimessi."],
    ["Come eviti gli aloni sui vetri interni?", "Con un panno pulito e asciutto alla fine", "Con un panno pulito e umido alla fine", "Con carta da cucina e detergente forte", "L'ultimo passaggio a secco leva gli aloni."],
  ];
  const shuffle = a=>{ a = a.slice(); for(let i=a.length-1;i>0;i--){ const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; };
  const toQ = r=>({q:r[0], o:[[r[1],1,'Giusto: '+r[4]]].concat([[r[2],0,'No: riprova.'],[r[3],0,'No: riprova.']]), id:r[0]});
  LAB.pool = P;
  /* n domande non ancora viste: quando il bacino è finito si ricomincia */
  LAB.drawQuestions = (key, n)=>{
    const all = P[key] || [], k = 'lab.pool.'+key; let seen = [];
    try{ seen = LAB.store.get(LAB.key(k), []) || []; }catch(_){}
    let left = all.filter(r=>!seen.includes(r[0]));
    if(left.length<n){ seen = []; left = all.slice(); }
    const lenOk = r=>r[1].length <= Math.max(r[2].length, r[3].length)*1.08;   // la giusta non deve essere la più lunga
    const pick = shuffle(left.filter(lenOk)).concat(shuffle(left.filter(r=>!lenOk(r)))).slice(0, n); seen = seen.concat(pick.map(r=>r[0]));
    try{ LAB.store.set(LAB.key(k), seen); }catch(_){}
    return pick.map(toQ);
  };
  /* schermata di domande a tutto schermo: il lavoro si apre solo a domande finite */
  LAB.preQuiz = (key, host, n, done)=>{
    const qs = LAB.drawQuestions(key, n); if(!qs.length){ done(0); return; }
    const ov = document.createElement('div'); ov.className = 'pq'; host.appendChild(ov); let i = 0, mistakes = 0;
    const esc = s=>String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    const show = ()=>{ const Q = qs[i], o = shuffle(Q.o);
      ov.innerHTML = '<div class="pq-box"><small>Prima di lavorare · domanda '+(i+1)+' di '+qs.length+'</small><div class="pq-bar"><i style="width:'+(i/qs.length*100)+'%"></i></div><h3>'+esc(Q.q)+'</h3>'+
        o.map((x,k)=>'<button type="button" class="pq-o" data-k="'+k+'">'+esc(x[0])+'</button>').join('')+'<p class="pq-fb"></p></div>';
      ov.querySelectorAll('.pq-o').forEach(b=>b.onclick = ()=>{ const x = o[+b.dataset.k], fb = ov.querySelector('.pq-fb');
        if(x[1]){ fb.className = 'pq-fb ok'; fb.textContent = x[2]; ov.querySelectorAll('.pq-o').forEach(y=>y.disabled = true); b.classList.add('good'); setTimeout(()=>{ i++; if(i>=qs.length){ ov.remove(); done(mistakes); } else show(); }, 1400); }
        else { mistakes++; (LAB.errLog = LAB.errLog||[]).push('Domanda: '+Q.q+' — risposta giusta: '+((o.find(y=>y[1])||[''])[0])); b.disabled = true; b.classList.add('bad'); fb.className = 'pq-fb bad'; fb.textContent = x[2]; } }); };
    show();
  };
})();
