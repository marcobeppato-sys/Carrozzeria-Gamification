/* correzioni alle risposte giuste (parole assolute tolte) e ripristino dove la stessa frase era usata come giusta */
(function(){
  const LAB = window.LAB, FIX = {
"Quanti litri si tengono in cabina?": "La quantità necessaria per il lavoro in corso",
"Quanta colla si usa sul funghetto?": "La quantità necessaria per far aderire il funghetto",
"Cosa è la verniciatura 1K?": "Vernice che indurisce per evaporazione, senza indurente",
"Qual è un metodo per sprecare meno vernice?": "Miscelare la quantità necessaria",
"Che cosa indica il termine «Pellicola spazzolata»?": "Pellicola che imita l'alluminio lavorato, con venature sottili nella stessa direzione",
"Che cosa indica il termine «Wrap parziale»?": "Rivestimento di alcune parti, come tetto, cofano, specchietti o strisce",
"Nella preparazione, che cosa significa «Non toccare l'adesivo»?": "Il sebo e la polvere riducono l'aderenza, quindi si toccano i bordi del film",
"Parlando di finitura e cura, che cosa indica «Cera sulla pellicola»?": "Si usano prodotti adatti ai wrap; le paste abrasive vanno evitate",
"Perché si asciuga subito lo sgrassante con un panno pulito?": "Se evapora da sé, lo sporco sciolto si ridepone sulla superficie",
"Qual è la differenza tra stucco poliestere e fondo riempitivo?": "Lo stucco riempie profondità di millimetri, il fondo riempitivo pochi decimi di millimetro",
"Perché per livellare è meglio un blocco lungo (25-40 cm) di uno corto (10 cm)?": "Il blocco lungo \"ponteggia\" i punti bassi e asporta i punti alti",
"Quale affermazione sulla spia è corretta?": "Deve essere un velo sottile e uniforme, così sparisce dove la carta tocca",
"Cosa indica la sigla NR su una maschera?": "Non riutilizzabile: va sostituita al termine del turno",
"Cosa è una pellicola auto-adesiva?": "Film con adesivo sul retro, che aderisce senza colla aggiunta",
"Quale errore di sgrassaggio compromette il nastro prima ancora di applicarlo?": "Sgrassante lasciato evaporare spontaneamente, senza asciugare con panno pulito",
"Quanti litri si possono tenere in cabina?": "Quantità limitate, pari a quella necessaria per il lavoro",
"Chi usa il ponte sollevatore?": "Chi ha ricevuto la formazione specifica",
"Cosa si fa dopo aver letto i codici?": "Si cancellano dopo aver risolto il problema",
"Cosa è una fresa per punti?": "Punta che asporta il punto di saldatura senza forare la lamiera sotto",
"Quanto colla si usa?": "Poca, quanto serve per fissare il funghetto",
"Il cliente vuole una riparazione \"invisibile\" ma la vernice è graffiata. Che cosa dici?": "Che il PDR ripristina la forma, e i graffi vanno trattati a parte",
"Cosa è il grilletto a metà corsa?": "Prima esce aria, poi la vernice",
"Come si limitano gli sprechi con il trasparente a reazione rapida?": "Scegliendo il formato di tazza adatto e preparandone la quantità necessaria",
"Come si evita lo spreco?": "Si miscela la quantità necessaria",
"Come si lava il vano motore?": "Se necessario, coprendo l'elettronica e con poca acqua",
"Su un pezzo già smontato dall'auto, cosa maschero?": "Poco: bordi e parti che non si verniciano"
};
  const qd = LAB.quizData || {};
  Object.keys(qd).forEach(k=>((qd[k]&&qd[k].levels)||[]).forEach(lv=>(lv.questions||[]).forEach(q=>{ if(FIX[q.q]) q.o[q.a||0] = FIX[q.q]; })));
  const P = LAB.pool || {};
  Object.keys(P).forEach(k=>(P[k]||[]).forEach(r=>{ if(FIX[r[0]]) r[1] = FIX[r[0]]; }));
})();
