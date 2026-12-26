/* ===== DOMANDE QUIZ - CAR DETAILING (lavaggio a mano, interni, protezione) =====
   5 sezioni x 20 domande. Formato: Q(domanda, GIUSTA, simile, sbagliata2, sbagliata3, spiegazione) */
(function(){
  const Q = (q,c,t,w1,w2,e)=>({q:q, o:[c,t,w1,w2], a:0, e:e});
  const L1 = [
    Q('Quali DPI servono per il lavaggio a mano e la pulizia interni?','Guanti in nitrile, occhiali e scarpe con suola antiscivolo','I guanti in nitrile, che coprono anche i polsi','Un grembiule di cotone e guanti da giardinaggio','Nessun DPI: sono prodotti da casa','I detergenti irritano pelle e occhi e il bagnato rende il pavimento scivoloso.'),
    Q('Perché si indossano i guanti con i detergenti?','Per proteggere la pelle da prodotti irritanti','Per non sporcare i panni','Per scaldare le mani','Per non lasciare impronte sull\'auto','Detergenti, solventi e cerchi acidi irritano la pelle.'),
    Q('Perché servono gli occhiali quando si spruzzano prodotti?','Gli spruzzi possono finire negli occhi','Per vedere meglio le macchie','Per riparare dal sole','Non servono','Anche un prodotto "delicato" negli occhi è dannoso.'),
    Q('Quando si deve leggere l\'etichetta di un prodotto?','Prima di usarlo, per dosi, tempi e precauzioni','Quando si rovina l\'auto o c\'è un incidente','Mai: sono tutti uguali','Dopo averlo finito','L\'etichetta indica dosi, tempi di posa, DPI e rischi.'),
    Q('Dove si lava un\'auto a mano?','All\'ombra, a carrozzeria fredda','Sotto il sole a mezzogiorno','Subito dopo un lungo viaggio, con i freni ancora caldi','Sul prato sotto la grandine','Al sole il sapone asciuga e lascia aloni.'),
    Q('Perché non si mescolano prodotti chimici diversi?','Possono reagire e sviluppare gas o danni','Costano di più','Fanno meno schiuma','Si possono mescolare tutti, tanto sono detergenti','Le miscele possono produrre vapori pericolosi.'),
    Q('Come si tengono i prodotti chimici?','Nei contenitori originali con etichetta, chiusi e lontani dai bambini','In bottiglie d\'acqua senza etichetta','Aperti sul ripiano','Mescolati in un secchio','Le bottiglie senza etichetta causano scambi pericolosi.'),
    Q('Cosa si fa se il pavimento del box è bagnato e scivoloso?','Si asciuga o si usano scarpe antiscivolo e si lavora con attenzione','Si corre per finire prima','Si lascia così','Si mette altro sapone','Il rischio di caduta è tra i più comuni nel lavaggio.'),
    Q('Con che acqua si lavano i cerchi in un impianto professionale?','Con l\'acqua che finisce nello scarico con separatore, non nel terreno','Nel prato','In strada','In un tombino qualsiasi','Le acque di lavaggio con oli e detergenti vanno smaltite correttamente.'),
    Q('I prodotti per cerchi acidi vanno usati con cautela perché','Sono aggressivi per pelle, occhi e alcuni cerchi','Costano molto','Sono profumati','Non fanno schiuma','Alcuni cerchi (verniciati o lucidati) si macchiano con acidi forti.'),
    Q('Cosa serve per aspirare in sicurezza in un\'auto?','Cavo e presa in ordine e area asciutta','Presa con mani bagnate','Cavo steso in mezzo al passaggio','Prolunga avvolta e calda','Elettricità e acqua non vanno d\'accordo.'),
    Q('Cosa fai se il detergente va negli occhi?','Sciacqui subito con acqua abbondante e avvisi l\'insegnante','Aspetti che passi','Strofini forte','Metti altro detergente','Il lavaggio immediato riduce il danno.'),
    Q('Perché si tolgono anelli e orologi?','Per non graffiare le superfici e non impigliarsi','Per non sporcarli','Per non perderli nel secchio','Non serve','Possono rigare vernice e plastiche.'),
    Q('Dove si trova la scheda di sicurezza di un prodotto?','Si chiede al fornitore: è la scheda di dati di sicurezza (SDS)','Non esiste','Sul volante','Solo online','La SDS elenca rischi, DPI e primo soccorso.'),
    Q('Perché si usa il guanto in nitrile e non il lattice per alcuni solventi?','Il nitrile resiste meglio a molti prodotti chimici','Il lattice costa di più','Il nitrile è più morbido','Non ci sono differenze','Il materiale del guanto deve essere adatto al prodotto.'),
    Q('Si può mangiare o bere mentre si usano prodotti chimici?','No: si lavano le mani prima','Sì, con i guanti','Sì, bevendo acqua dal rubinetto dell\'officina','Sì, se si sta fermi','Si evita di ingerire residui.'),
    Q('Cosa indica un pittogramma con fiamma?','Prodotto infiammabile: lontano da fiamme e scintille','Prodotto caldo','Prodotto di lusso','Prodotto per il motore','Il simbolo ricorda il pericolo di incendio.'),
    Q('Quando si usa la mascherina FFP?','Con polveri o nebbie di prodotto che si respirano','Mai nel detailing','Quando fa freddo, per scaldare l\'aria che si respira','Sì, ma di notte, quando la temperatura è più stabile','Aspirare polvere fine o spruzzare prodotti richiede protezione.'),
    Q('Dopo il lavoro come si lasciano gli attrezzi?','Puliti, ordinati e al loro posto','Dove capita','Bagnati nel secchio','Sporchi nel cassetto','Panni puliti si riutilizzano, quelli sporchi rigano.'),
    Q('Cosa si fa con i panni sporchi di prodotti?','Si lavano a parte senza ammorbidente e si asciugano','Si buttano nel cestino dell\'umido','Si stendono sul parabrezza','Si usano per i vetri','L\'ammorbidente rovina l\'assorbimento della microfibra.')
  ];
  const L2 = [
    Q('Perché si usa la microfibra e non uno straccio qualsiasi?','Trattiene lo sporco nelle fibre senza graffiare','Costa meno','Lascia più pelucchi','Si asciuga prima senza bagnarsi','Le fibre morbide raccolgono la polvere.'),
    Q('A cosa serve la griglia (grit guard) sul fondo del secchio?','A trattenere la sabbia sul fondo e non riportarla sul guanto','A far schiuma','A scaldare l\'acqua','A tenere dritto il secchio','Impedisce che lo sporco torni sulla vernice.'),
    Q('Perché due secchi?','Uno col sapone e uno con acqua pulita per sciacquare il guanto','Per lavare due auto','Per avere più acqua calda','Per fare più schiuma','Lo sporco resta nel secchio di risciacquo.'),
    Q('Cosa è lo shampoo per auto?','Detergente a pH neutro che non toglie la protezione','Detersivo per piatti','Sgrassatore per motori','Solvente diluente','Il sapone per auto è formulato per la vernice.'),
    Q('Cosa è la schiuma attiva (snow foam)?','Prelavaggio che ammorbidisce lo sporco prima del contatto','Cera spray','Spugna','Lucidante','Riduce i graffi perché toglie sporco prima di toccare.'),
    Q('A cosa serve la spazzola con setole morbide per cerchi?','A pulire cerchi e parti difficili senza usare il guanto della vernice','A lavare il tetto','A pulire i vetri','A lucidare la vernice','Gli attrezzi dei cerchi si tengono separati.'),
    Q('Perché il guanto dei cerchi non si usa sulla vernice?','Ha polvere di freni e sabbia che rigano','Costa troppo','È troppo grande','È troppo morbido','Polvere ferrosa e sporco abrasivo restano nelle fibre.'),
    Q('A cosa serve il clay (argilla) per auto?','A togliere contaminanti incastrati nella vernice','A lucidare','A proteggere dal sole','A lavare i vetri','Dopo il lavaggio, rende la vernice liscia.'),
    Q('Con cosa si usa l\'argilla?','Con lubrificante abbondante','A secco','Con acqua calda','Con alcol','Senza lubrificante graffia.'),
    Q('Quale panno si usa per i vetri?','Panno in microfibra specifico, pulito','Panno delle plastiche col lucidante','Carta ruvida','Panno unto','I residui di silicone lasciano aloni.'),
    Q('Cosa è un pennello da detailing?','Pennello morbido per bocchette e fessure','Pennello per vernice','Spazzola dura per cerchi','Spugna','Raccoglie polvere in zone dove il panno non arriva.'),
    Q('Perché la bocchetta lunga e stretta dell\'aspirapolvere?','Raggiunge fessure e bordi dei sedili','Aspira più forte','Spazza il tappeto','Lava i vetri','Si usa per cuciture, fessure e guide dei sedili.'),
    Q('Cosa è un\'idropulitrice a bassa pressione adatta per auto?','Getto controllato che non rovina vernice e guarnizioni','Getto ad altissima pressione vicino alla vernice','Un tubo senza regolazione','Un getto di acqua calda a vapore','La pressione eccessiva stacca vernice e rovina guarnizioni.'),
    Q('Perché non si avvicina il getto ad alta pressione ai bordi dei fari?','Può infiltrare acqua o danneggiare guarnizioni e adesivi','Fa rumore','Spreca acqua','Rende opachi i fari','L\'acqua forzata entra dove non deve.'),
    Q('A cosa serve la pelle di daino o il panno assorbente per auto?','A togliere l\'acqua senza lasciare aloni','A pulire i cerchi','A lucidare il motore','A togliere vernice','Asciuga evitando aloni di calcare.'),
    Q('Cosa serve per pulire i tappetini in gomma?','Detergente per gomma e spazzola','Olio lucidante','Solvente','Cera','L\'olio li renderebbe scivolosi.'),
    Q('Cosa serve per i tappetini in moquette?','Aspirazione, schiuma per moquette e spazzola morbida','Acqua bollente','Solo olio','Cera spray','Si toglie lo sporco senza rovinare le fibre.'),
    Q('Quale prodotto serve per i sedili in pelle?','Detergente per pelle e poi condizionatore','Solvente','Pasta abrasiva','Sgrassatore motori','La pelle va nutrita dopo la pulizia.'),
    Q('Cosa è un estrattore per tappezzeria?','Macchina che spruzza e aspira il liquido dal tessuto','Aspirapolvere a secco','Lucidatrice','Pistola ad aria','Rimuove macchie profonde dalle fibre.'),
    Q('Perché si usa carta o panno a nido d\'ape per i vetri?','Pulisce senza lasciare pelucchi','Costa meno','È più morbida','Non assorbe','Il vetro mostra pelucchi e aloni.')
  ];
  const L3 = [
    Q('Qual è il primo passaggio del lavaggio esterno?','Pulire cerchi e pneumatici','Lavare il tetto','Asciugare','Mettere la cera','Sono la parte più sporca: si fanno per primi.'),
    Q('Dopo i cerchi, cosa si fa?','Prelavaggio con acqua dall\'alto verso il basso','Cera','Asciugatura','Lucidatura','Si toglie lo sporco grosso prima del contatto.'),
    Q('In che direzione si lava la carrozzeria?','Dall\'alto verso il basso','Dal basso verso l\'alto','A caso','In orizzontale, da un lato all\'altro del pezzo','Lo sporco scende e la zona bassa è la più sporca.'),
    Q('Come si muove il guanto sulla vernice?','Con linee dritte e sovrapposte','A cerchi veloci','Con forza','A zig zag stretti e brutali','I cerchi creano graffi circolari (swirl).'),
    Q('Quando si sciacqua il guanto?','Dopo ogni pannello, nel secchio pulito','Mai','A fine lavoro, con uno sciacquo finale','Dopo il cofano, prima di passare al tetto','Per non sporcare il secchio del sapone.'),
    Q('Quanto tempo si lascia agire la schiuma?','Qualche minuto, senza farla asciugare','Un\'ora','Zero secondi','Fino a che asciuga al sole','Asciugando, lascia aloni.'),
    Q('Cosa si fa se un panno cade a terra?','Si cambia o si lava prima di riusarlo','Si usa subito','Si scuote e si usa','Si usa sul tetto','Raccoglie sabbia che graffia.'),
    Q('Perché si risciacqua bene prima di asciugare?','Per togliere residui di sapone','Per bagnare di più','Per far brillare','Non si deve','Il sapone secco lascia macchie.'),
    Q('Come si asciuga l\'auto?','Con panni in microfibra puliti, all\'ombra','Al sole','Con carta ruvida','Con uno straccio sporco','Evita aloni e graffi.'),
    Q('Dove si comincia a lavare la carrozzeria, dopo cerchi e prelavaggio?','Dal tetto, scendendo pannello per pannello','Dalle soglie in basso','Dai paraurti','Dalle ruote di nuovo','Lo sporco scende: si parte dal punto più alto.'),
    Q('Perché si lavano per ultime le parti più sporche (soglie, paraurti bassi)?','Per non trascinare lo sporco sulle parti pulite','Perché sono piccole','Perché sono lontane','Non c\'è motivo','Lo sporco abrasivo non deve passare su tutta l\'auto.'),
    Q('A cosa serve un secondo panno per asciugare?','A rifinire e togliere l\'ultima umidità','A pulire i cerchi','Non serve','A lavare i vetri','Il primo toglie l\'acqua, il secondo rifinisce.'),
    Q('Cosa fa la lancia schiuma?','Ricopre la carrozzeria di schiuma','Lucida','Asciuga','Toglie vernice','Prelavaggio che scioglie lo sporco.'),
    Q('Perché si puliscono anche gli stipiti delle portiere?','Lo sporco nascosto colerebbe sulla vernice pulita o sui vestiti','Per farli più caldi','Non si puliscono mai','Per non far aprire le portiere','Gli stipiti nascondono sporco e acqua.'),
    Q('Quale errore è tipico nel lavaggio?','Usare spugna da cucina e detersivo per piatti','Usare microfibra','Lavare all\'ombra','Usare due secchi','La spugna intrappola sabbia, il detersivo toglie la protezione.'),
    Q('Perché non si lava subito dopo aver guidato a lungo?','I freni e la carrozzeria sono caldi','Si consuma troppa acqua','Non si può','Sporca di più','Il caldo asciuga il sapone e può rovinare i dischi.'),
    Q('Cosa si fa con i gocciolamenti dagli specchietti?','Si asciugano dopo con un panno','Si ignorano','Si lasciano asciugare','Si spruzza cera','Evitano righe d\'acqua sulla vernice asciutta.'),
    Q('Come si puliscono i paraurti con insetti?','Con prodotto anti insetti e panno morbido','Con spazzola dura','Con carta vetrata','Con solvente','Gli insetti si ammorbidiscono, poi si tolgono.'),
    Q('Quando si usa il sigillante dopo il lavaggio?','A vernice pulita e asciutta','Subito, a vernice sporca','Con vernice bagnata','Prima del lavaggio','Va su superficie pulita.'),
    Q('Cosa significa "pannello per pannello"?','Si completa una parte prima di passare alla successiva','Si lava tutto insieme','Si salta da un lato all\'altro','Si cambia attrezzo ogni minuto','Aiuta a non far asciugare il sapone.')
  ];
  const L4 = [
    Q('Quale è l\'ordine corretto degli interni?','Rimuovere tappetini, aspirare dall\'alto, pulire, vetri per ultimi, protezione','Vetri per primi, poi tappetini','Cera, poi aspirapolvere','Pavimento, poi plancia sporca','La polvere scende e i vetri si sporcano con gli altri prodotti.'),
    Q('Perché si tolgono i tappetini all\'inizio?','Per pulire il pavimento sotto e lavarli fuori','Per allegerire l\'auto','Per rubarli','Non si tolgono','Sotto i tappetini si accumula sporco.'),
    Q('Perché si aspira dall\'alto verso il basso?','La polvere cade e si aspira alla fine','Per comodità','Per consumare meno','Non conta','Così non si sporca ciò che è già pulito.'),
    Q('Quale detergente è adatto alle plastiche?','Detergente per interni senza ammoniaca','Detergente con ammoniaca','Solvente','Acido','L\'ammoniaca scolorisce e secca le plastiche.'),
    Q('Dove si spruzza il detergente per plancia?','Sul panno, non direttamente su schermi e vetri','Direttamente sullo schermo','Sul vetro','Sul volante','Gli spruzzi si spargono dove non devono.'),
    Q('Perché i vetri interni si puliscono per ultimi?','Gli altri prodotti schizzano e sporcano il vetro','Sono piccoli','Si asciugano prima','Per caso','Così si evitano aloni da polvere e spruzzi.'),
    Q('Come si pulisce un sedile in tessuto?','Schiuma per tappezzeria e spazzola morbida','Detergente per pelle','Olio','Acqua bollente','Si evita di impregnare troppo.'),
    Q('Cosa si fa dopo aver pulito il sedile in pelle?','Si applica condizionatore con panno morbido','Niente','Si passa olio da cucina','Si usa pasta abrasiva','Previene secchezza e crepe.'),
    Q('Perché non si bagna troppo la tappezzeria?','Resta umida, può fare muffa e cattivo odore','Costa troppo','Non assorbe','Diventa dura sempre','L\'umidità resta nell\'imbottitura.'),
    Q('Cosa si fa con i cattivi odori?','Si cerca e si toglie la causa, poi si deodora','Si copre con profumo forte','Si chiudono i finestrini','Si ignora','Il profumo non toglie la causa.'),
    Q('Cosa si usa per bocchette e tasti?','Pennello morbido e bocchetta stretta','Spazzola dura','Idropulitrice','Solvente','Raggiunge le fessure senza graffiare.'),
    Q('Quale errore si evita con i tappetini?','Rimetterli prima che siano asciutti','Pulirli fuori','Aspirarli','Spazzolarli','Umidi creano muffa e possono scivolare.'),
    Q('Perché i tappetini lucidati con olio sono pericolosi?','Il piede può scivolare sui pedali','Sporcano le scarpe','Costano','Sono pesanti','La sicurezza di guida viene prima.'),
    Q('Cosa si fa con il cielo (rivestimento del tetto)?','Si pulisce con poco prodotto su panno, delicatamente','Si bagna tanto','Si usa spazzola dura','Si ignora','Si stacca se si bagna troppo.'),
    Q('Cosa si usa per macchie su alcantara o tessuti delicati?','Prodotti specifici e spazzola morbida','Candeggina','Solvente forte','Acqua molto calda','Si rovina il materiale.'),
    Q('Perché non si usano prodotti lucidanti su volante e pedali?','Diventano scivolosi','Fanno rumore','Costano','Non si vedono','Perdere la presa è pericoloso.'),
    Q('Qual è l\'ultimo passaggio degli interni?','Rimettere i tappetini puliti e controllare tutto','Lavare i vetri esterni','Aspirare di nuovo','Accendere il motore','Controllo finale e ordine.'),
    Q('Come si evitano aloni sul vetro?','Panno pulito e asciutto, passate in un verso, ripassando con panno asciutto','Straccio unto','Carta ruvida','Acqua e detersivo per piatti','Si toglie il film di prodotto.'),
    Q('Cosa si fa prima di spruzzare nei punti elettrici?','Si evita di bagnare e si usa poco prodotto sul panno','Si spruzza forte','Si usa l\'idropulitrice','Si usa acqua','L\'umidità danneggia l\'elettronica.'),
    Q('Cosa si usa per le impronte su schermi e display?','Panno in microfibra asciutto o leggermente umido','Detergente con ammoniaca','Carta ruvida','Solvente','Gli schermi si graffiano e si opacizzano.')
  ];
  const L5 = [
    Q('A cosa serve l\'idrorepellente sul parabrezza?','A far scorrere la pioggia in gocce e migliorare la visibilità','A pulire il vetro','A colorare il vetro','A far schiuma','L\'acqua perla e scivola via.'),
    Q('Come si prepara il vetro all\'idrorepellente?','Pulito e sgrassato, asciutto','Sporco','Con cera','Bagnato di sapone','Residui impediscono l\'aderenza.'),
    Q('Come si applica l\'idrorepellente?','Strato sottile e uniforme, poi si lucida','Strato spesso','Su un angolo del vetro, poi si estende al resto','Sulle guarnizioni','Troppo prodotto lascia aloni.'),
    Q('Cosa è un protettivo antistatico per interni?','Prodotto che protegge dai raggi UV e respinge la polvere','Detergente per vetri','Solvente','Lucido per volante','Riduce la carica che attira polvere.'),
    Q('Dove si evita il protettivo antistatico?','Volante, pedali, vetri','Cruscotto','Pannelli porta','Plancia','Rendono scivoloso o lasciano aloni.'),
    Q('Perché si protegge la vernice con cera o sigillante?','Contro sole, pioggia, sporco e per far scivolare l\'acqua','Per farla più pesante','Per cambiarne colore','Per profumarla','La protezione rallenta l\'invecchiamento.'),
    Q('Come si stende la cera?','Strato sottile, a piccole sezioni','Strato spesso su tutta l\'auto','Con panno sporco','Con carta vetrata','Troppo prodotto è difficile da togliere.'),
    Q('Cosa non si usa mai per "proteggere" la vernice?','Pasta abrasiva','Cera','Sigillante','Panno morbido','Rimuove vernice.'),
    Q('Cosa è la lucidatura?','Rimuove uno strato sottile di vernice per eliminare piccoli difetti','Una cera','Un lavaggio','Un deodorante','Va fatta con prodotti e tecniche adatte.'),
    Q('Perché si usa UV protection sulle plastiche?','I raggi UV le scoloriscono e seccano','Per farle lucide','Per renderle profumate','Per farle pesare','Le protegge dall\'invecchiamento.'),
    Q('Come si trattano le plastiche esterne opache?','Con prodotto specifico per plastiche esterne','Con olio motore','Con solvente','Con cera abrasiva','Restituisce colore e protezione.'),
    Q('Cosa è il trattamento per tessuti (fabric guard)?','Protegge dalle macchie e dallo sporco','Fa lucido','Toglie odori','Colora','Fa scivolare i liquidi.'),
    Q('Quando si applica un trattamento ai vetri esterni?','Dopo il lavaggio, a vetro pulito','Prima di lavare','Sulla vernice','Con il vetro sporco','Il trattamento non aderisce allo sporco.'),
    Q('Perché si rispettano i tempi di posa?','Il prodotto ha bisogno di tempo per agire e legarsi','Per perdere tempo','Non conta','Per farlo asciugare male','Lucidare troppo presto o troppo tardi dà aloni.'),
    Q('Come si controlla il risultato finale?','Con luce adeguata, controllando aloni e residui','Al buio','Con gli occhi chiusi','Senza guardare','Gli aloni si vedono con luce radente.'),
    Q('Cosa si fa a fine lavoro?','Si lasciano area e attrezzi puliti e ordinati','Si lascia tutto','Si apre il motore','Si butta tutto','L\'area pulita è sicura per tutti.'),
    Q('Come si mantiene un\'auto trattata?','Con lavaggi regolari e prodotti adatti','Con detersivo per piatti','Con straccio duro','Mai lavandola','I lavaggi sbagliati rovinano la protezione.'),
    Q('Cosa si fa con la spugna da cucina?','Non si usa sulla vernice','Si usa per la vernice','Si usa sul vetro','Si usa sugli specchietti','Intrappola sabbia e graffia.'),
    Q('Perché il tecnico spiega al cliente cosa ha fatto?','Per mostrare cure e prodotti usati e come mantenerli','Per perdere tempo','Per vendere altro','Non lo fa','Il cliente mantiene il risultato più a lungo.'),
    Q('Quale DPI si usa quando si lucida o si spruzza il prodotto?','Occhiali e guanti, mascherina se necessario','Nessuno','Cuffie antirumore, occhiali e mascherina antipolvere','Solo scarpe aperte','La sicurezza viene prima del risultato.')
  ];
  LAB.quizData = LAB.quizData || {};
  LAB.quizData.detailing = {title:'Car detailing', levels:[
    {id:'l1',name:'Sicurezza e DPI',desc:'Guanti, occhiali, scarpe e prodotti',stars:1,questions:L1},
    {id:'l2',name:'Prodotti e attrezzi',desc:'Secchi, microfibra, schiuma, clay',stars:2,questions:L2},
    {id:'l3',name:'Lavaggio esterno',desc:'Fasi del lavaggio a mano',stars:3,questions:L3},
    {id:'l4',name:'Pulizia interni',desc:'Aspirazione, plastiche, tappezzeria, vetri',stars:4,questions:L4},
    {id:'l5',name:'Protezione e finitura',desc:'Idrorepellente, antipolvere, cera',stars:5,questions:L5}
  ]};
})();
