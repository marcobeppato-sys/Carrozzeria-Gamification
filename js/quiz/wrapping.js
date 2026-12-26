/* ===== QUIZ WRAPPING: 5 livelli, 100+ domande ciascuno (le sessioni ne pescano 20 a caso) =====
   Le domande nascono da coppie [termine, definizione] (wrapping-data.js), poste nei due versi,
   piu' domande con numeri e l'ordine delle fasi. Le risposte sbagliate sono prese dalle altre coppie
   dello stesso livello, scegliendo quelle di lunghezza simile alla giusta: cosi' non si indovina dalla lunghezza. */
(function(){
  const LAB = window.LAB, D = LAB.wrapData, FACTS = LAB.wrapFacts;
  let seed = 20261225; const rnd = ()=>{ seed = (seed*1664525+1013904223)>>>0; return seed/4294967296; };
  const pick3 = (pool, target)=>{ /* tre sbagliate: le piu' vicine in lunghezza, con un po' di casualita' */
    const c = pool.map(t=>({t, d:Math.abs(t.length-target)+rnd()*12})).sort((a,b)=>a.d-b.d);
    return c.slice(0,3).map(x=>x.t);
  };
  const cap = s=>s.charAt(0).toUpperCase()+s.slice(1);
  const lower = s=>s.charAt(0).toLowerCase()+s.slice(1);
  const mk = (q, c, wrong, e)=>({q:q, o:[c].concat(wrong), a:0, e:e});

  const FWD = {
    l1:t=>'A cosa serve, o che cos\'è: «'+t+'»?',
    l2:t=>'Che cosa indica il termine «'+t+'»?',
    l3:t=>'Nella preparazione, che cosa significa «'+t+'»?',
    l4:t=>'Nelle tecniche di posa, che cos\'è «'+t+'»?',
    l5:t=>'Parlando di finitura e cura, che cosa indica «'+t+'»?'
  };
  const REV = {
    l1:d=>'Quale attrezzo o materiale corrisponde a questa descrizione? «'+d+'»',
    l2:d=>'Quale termine corrisponde a questa descrizione? «'+d+'»',
    l3:d=>'Quale fase o concetto di preparazione è descritto qui? «'+d+'»',
    l4:d=>'Quale tecnica di posa è descritta qui? «'+d+'»',
    l5:d=>'Quale voce di finitura o cura è descritta qui? «'+d+'»'
  };

  function build(key){
    const pairs = D[key], out = [];
    pairs.forEach(([t,d],i)=>{
      const others = pairs.filter((_,j)=>j!==i);
      out.push(mk(FWD[key](t), d, pick3(others.map(p=>p[1]), d.length), t+': '+lower(d)+'.'));
      out.push(mk(REV[key](d), t, pick3(others.map(p=>p[0]), t.length), t+': '+lower(d)+'.'));
    });
    (FACTS[key]||[]).forEach(f=>out.push(mk(f.q, f.c, f.w.slice(), f.e)));
    return out;
  }
  const levels = ['l1','l2','l3','l4','l5'].map(k=>build(k));

  /* livello 4: ordine delle fasi */
  const S = LAB.wrapSteps;
  for(let i=0;i<S.length-1;i++){
    const others = S.filter((_,j)=>j!==i+1 && j!==i);
    levels[3].push(mk('Nel lavoro di wrapping, quale fase viene subito dopo: «'+lower(S[i])+'»?', S[i+1], pick3(others, S[i+1].length), 'Ordine corretto: '+S.map((x,n)=>(n+1)+') '+lower(x)).join('; ')+'.'));
  }

  const meta = [
    ['l1','Attrezzi e materiali','Spatola, pistola termica, knifeless, cutter',1],
    ['l2','Pellicole e finiture','Cast, calandrate, finiture, PPF, durata',2],
    ['l3','Preparazione','Pulizia, sgrassatura, temperatura, controlli',3],
    ['l4','Tecniche di posa','Secco e umido, glasswork, inlay, tagli, calore',4],
    ['l5','Rifinitura e cura','Post-riscaldamento, difetti, lavaggio, rimozione, sicurezza',5]
  ];
  LAB.quizData = LAB.quizData || {};
  LAB.quizData.wrapping = {title:'Wrapping', levels: meta.map((m,i)=>({id:m[0], name:m[1], desc:m[2], stars:m[3], questions:levels[i]}))};
})();
