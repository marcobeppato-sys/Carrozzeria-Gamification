/* Cambio cristalli: 5 livelli x 100 domande, costruite da coppie vero/falso */
(function(){
  const P = (window.LAB||{}).criP||{};
  const shuf = a=>{ a = a.slice(); for(let i=a.length-1;i>0;i--){ const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; };
  const META = [
    ['l1','Livello 1 · Il vetro e gli attrezzi','Tipi di vetro, attrezzi, protezioni'],
    ['l2','Livello 2 · Smontaggio e preparazione','Taglio, flangia, ruggine, primer'],
    ['l3','Livello 3 · Adesivo e incollaggio','Cordolo, tempi, riparazione'],
    ['l4','Livello 4 · Sensori, ADAS e lunotto','Telecamera, sensore pioggia, sbrinatore'],
    ['l5','Livello 5 · Casi misti e consegna','Imprevisti, sicurezza, documenti']
  ];
  const levels = META.map((m,li)=>{
    const pairs = P[li+1]||[]; const qs = [];
    const mk = (i, wrongKind)=>{
      const others = shuf(pairs.map((_,k)=>k).filter(k=>k!==i)).slice(0,3);
      if(wrongKind==='true'){   // domanda: quale è corretta
        return {q:'Quale affermazione è corretta?', o:[pairs[i][0]].concat(others.map(k=>pairs[k][1])), a:0, e:'Corretto: '+pairs[i][0]};
      }
      return {q:'Quale affermazione è SBAGLIATA?', o:[pairs[i][1]].concat(others.map(k=>pairs[k][0])), a:0, e:'Sbagliata: '+pairs[i][1]+' Giusto: '+pairs[i][0]};
    };
    pairs.forEach((_,i)=>{ qs.push(mk(i,'true')); qs.push(mk(i,'false')); });
    let k = 0; while(qs.length<100 && pairs.length){ qs.push(mk(k%pairs.length, k%2?'true':'false')); k++; }
    return {id:m[0], name:m[1], desc:m[2], questions:qs};
  });
  window.LAB = window.LAB||{}; LAB.quizData = LAB.quizData||{};
  LAB.quizData.cristalli = {title:'Cambio cristalli', levels};
})();
