/* ===== VEICOLO 3D =====
   Carica solo il veicolo scelto (js/vehicles.js), in home e in tutte le sezioni. I modelli incorporati in js/vendor funzionano anche col doppio clic su index.html.
   Si carica solo quando serve. Se WebGL o il modello mancano chi ha montato decide cosa mostrare (opts.onFail).
   LAB.viewer3d.mount(host, opts) → { dent(v), stucco(a), coat(k), cover(zona, attrezzo), clearCovers(), flash(zona), setVehicle(id), unmount() }
   opts: { vehicle:id (assente = scelto), onReady({paintable}), zones:[id] (assente = tutte), list:[id], onPick(id), onHover(nome), dent:bool, view:'porta'|'lato'|'auto'|'hero', label, onFail }
   view:'hero' è la vetrina della home: rotazione completa, zoom, clic su una parte = resta evidenziata col suo nome. */
(function(){
  const LAB = window.LAB;

  /* nomi delle parti: gli id senza suffisso sono il lato destro (quello su cui si lavora), "_l" il sinistro */
  const NAMES = {
    door:'PORTIERA', handle:'MANIGLIA', mirror:'SPECCHIETTO', trim:'MODANATURA / GUARNIZIONE', glass:'VETRO PORTIERA',
    fender:'PARAFANGO ANTERIORE', rear:'PARAFANGO POSTERIORE', tailgate:'PORTELLONE', wheel:'RUOTA ANTERIORE', rwheel:'RUOTA POSTERIORE',
    gapF:'FESSURA ANTERIORE (PORTA / PARAFANGO)', gapR:'FESSURA POSTERIORE (PORTA / PARAFANGO POSTERIORE)',
    dentArea:'ZONA DELL\'AMMACCATURA (AREA DI LAVORO)', dentLow:'PUNTO PIÙ PROFONDO DELL\'AMMACCATURA',
    hood:'COFANO', roof:'TETTO', windshield:'PARABREZZA', rearwindow:'LUNOTTO', quarterglass:'VETRO LATERALE POSTERIORE',
    bumperF:'PARAURTI ANTERIORE', bumperR:'PARAURTI POSTERIORE', sill:'SOTTOPORTA', pillar:'MONTANTE',
    headlight:'FARI', taillight:'FANALI POSTERIORI'
  };
  const nameOf = id => id.endsWith('_l') ? NAMES[id.slice(0,-2)]+' (SINISTRA)' : NAMES[id];

  /* La Innova è una mesh unica senza nomi di parte: la parte si ricava da materiale e posizione
     (coordinate mondo in metri: +Z muso, +Y alto, -X lato destro, quello su cui si lavora). */
  /* confini tra parafango, portiera e fiancata: la Innova li ha così, altre auto possono avere un proprio veicolo.zb */
  let ZB = {fenderF:0.96, doorR:-0.09};
  LAB.zoneBounds = ()=>ZB;
  LAB.clipFor = part=>{ const b = ZB, y = [0.46,0.95]; if(b.clip && b.clip[part]) return b.clip[part];   // tagli netti dei pezzi (coordinate di riferimento), derivati dai confini dell'auto
    return part==='door' ? {z:[b.doorR+.04, b.fenderF-.03], y} : part==='rdoor' ? {z:[b.doorR-.76, b.doorR-.04], y} : part==='fender' ? {z:[b.fenderF-.01, b.fenderF+.66], y:[.5,1.05]} : part==='rear' ? {z:[-1.62,-.95], y:[.5,1.05]} : null; };
  function classify(mesh, p){
    const mat = (mesh.material && mesh.material.name) || '';
    const side = p.x>0 ? '_l' : '', ax = Math.abs(p.x);
    if(/shader7[012]$/.test(mat) || (/shader6[13]$/.test(mat) && p.y<0.72 && ax>0.55))
      return (p.z>0 ? 'wheel' : 'rwheel')+side;
    { const mb = ZB.mirror || {y:[0.95,1.42], z:[0.6,1.25]}; if(ax>0.94 && p.y>mb.y[0] && p.y<mb.y[1] && p.z>mb.z[0] && p.z<mb.z[1]) return 'mirror'+side; }
    if(mat==='Glass'){
      if(p.z<-1.72 && ax<0.82) return (p.y<1.3 && ax>0.38) ? 'taillight' : 'rearwindow';   // sotto 1.3 e di lato ci sono le lenti dei fari
      if(p.z<-0.9 && ax<0.62 && p.y>1.0) return 'rearwindow';   // lunotto inclinato (berline e coupé): arriva fin verso il tetto
      if(p.z>1.5 && p.y<1.15) return ax>0.3 && ax<0.95 ? 'headlight' : null;   // vetri bassi sul muso: sono le lenti dei fari, non il parabrezza
      if(p.z>0.42 && ax<0.82) return 'windshield';
      if(ax>0.55) return (p.z<-0.78 ? 'quarterglass' : 'glass')+side;
      return null;
    }
    if(p.z<-1.95 && p.y>=1.0 && p.y<1.85 && ax<0.86 && mat!=='Glass' && !/shader(55|65|66|69)$/.test(mat)) return 'tailgate';   // portellone: la parte alta e centrale del posteriore
    if(p.z>2.02 && p.y>0.72 && p.y<1.14 && ax>0.42 && /shader(55|61|63)$/.test(mat)) return 'headlight';
    if(p.z<-2.02 && p.y>0.92 && p.y<1.3 && ax>0.4 && /shader(55|65|66|69)$/.test(mat)) return 'taillight';
    if(ax>0.7 && p.y>1.14 && p.z>-1.95 && p.z<1.12){
      if(mat==='Glass' || /shader55$/.test(mat)) return (p.z<-0.78 ? 'quarterglass' : 'glass')+side;
      if(/shader61$/.test(mat)) return 'trim'+side;
      return 'pillar'+side;
    }
    if(mat==='Paint' && p.y>1.58 && ax<0.8 && p.z>-2.05 && p.z<0.68) return 'roof';
    if(mat==='Paint' && p.z>1.16 && p.y>0.96 && ax<(ZB.hoodAx||0.8)) return 'hood';
    if(p.z>2.0 && p.y<1.02) return 'bumperF';
    if(p.z<-2.0 && p.y<1.06) return 'bumperR';
    if(ax>(ZB.sideAx||0.7)){
      const DT = ZB.doorTop || 1.14, YL = ZB.sillTop ? ZB.sillTop-0.04 : 0.32;   // quota alta della fiancata (la Innova: 1.14; auto basse o con portiera alta la hanno diversa)
      if(p.y>1.06 && p.y<1.62 && p.z>-2.0 && p.z<1.15 && mat!=='Paint') return 'pillar'+side;
      if(!ZB.noHandle && p.y>0.97 && p.y<1.10 && ((p.z>-0.08 && p.z<0.21) || (p.z>-1.16 && p.z<-0.88))) return 'handle'+side;   // posizioni misurate sulle maniglie vere (anteriore e posteriore)
      if(p.y>DT-0.11 && p.y<DT && p.z>-1.75 && p.z<1.1) return 'trim'+side;
      if(p.y<(ZB.sillTop||0.4) && p.z>-1.1 && p.z<1.15) return 'sill'+side;
      if(p.z>=ZB.fenderF && p.y>YL && p.y<(ZB.fenderTop||DT)) return 'fender'+side;          // bordo anteriore reale della portiera: z ≈ 0.92-1.00
      if(p.z>=ZB.doorR && p.z<ZB.fenderF && p.y>YL && p.y<DT) return 'door'+side;   // bordo posteriore reale: z ≈ -0.07/-0.12
      if(p.z<ZB.doorR && p.z>-2.05 && p.y>YL && p.y<DT) return 'rear'+side;
      if(p.y>=DT && p.z>-2.0 && p.z<1.15) return 'pillar'+side;
    }
    return null;
  }

  /* altri modelli: il tipo di materiale/nome decide ruote, vetri e fari, il resto va per posizione come sulla Innova */
  function classifyByKind(kind, p){
    const side = p.x>0 ? '_l' : '';
    if(kind==='wheel') return p.y>0.9 || Math.abs(p.x)<0.5 ? null : (p.z>0 ? 'wheel' : 'rwheel')+side;   // volante e simili stanno dentro l'abitacolo
    if(kind==='light') return p.z>0 ? 'headlight' : 'taillight';
    const z = classify({material:{name:kind==='glass' ? 'Glass' : 'Paint'}}, p);
    /* materiali non verniciati (plastiche, pelle, tessuti, cromature): quelli dentro l'abitacolo non devono finire nella portiera, nel parafango o nei montanti */
    if(kind==='other' && !/^(bumper[FR]|hood|roof|mirror(_l)?|tailgate)$/.test(z||'')) return null;
    return z;
  }

  const DENT = {z:0.62, y:0.72, rz:0.28, ry:0.19, depth:0.07};
  const dentR = p => Math.hypot((p.z-DENT.z)/DENT.rz, (p.y-DENT.y)/DENT.ry);
  const COVER = {nastro:['#e4cc8c',.96,.85], cordolo:['#f2c230',1,.9], film:['#c9b8ee',.62,.12], carta:['#b79566',1,.95], sfuma:['#7fd1bd',.96,.8]};

  /* ---- home: parti con lato e posizione, nomi per lo studente ---- */
  const HERO = {   // [nome, genere m/f per "destro/destra"; assente = nessun lato]
    door:['Portiera anteriore','f'], rdoor:['Portiera posteriore','f'], handle:['Maniglia anteriore','f'], rhandle:['Maniglia posteriore','f'],
    mirror:['Specchietto','m'], glass:['Vetro anteriore','m'], rglass:['Vetro posteriore','m'], quarterglass:['Vetro laterale posteriore','m'],
    fender:['Parafango anteriore','m'], rear:['Parafango posteriore','m'], wheel:['Ruota anteriore','f'], rwheel:['Ruota posteriore','f'],
    headlight:['Faro','m'], taillight:['Fanale','m'], sill:['Sottoporta','m'], pillar:['Montante','m'], trim:['Modanatura','f'],
    hood:['Cofano'], roof:['Tetto'], windshield:['Parabrezza'], rearwindow:['Lunotto'], bumperF:['Paraurti anteriore'], bumperR:['Paraurti posteriore']
  };
  /* id di classify + punto (misure di riferimento) -> id con portiera posteriore distinta e lato (_l = sinistro) */
  function heroPart(id, p){
    if(!id) return null;
    let base = id.replace(/_l$/,'');
    if(base==='rear' && p.z>-0.9 && !ZB.twoDoor) base = 'rdoor';   // auto a due porte: dietro la portiera c'è il parafango posteriore
    else if((base==='glass' || base==='handle') && p.z<0.18) base = 'r'+base;
    const h = HERO[base];
    return h ? base+(h[1] && p.x>0 ? '_l' : '') : null;
  }
  function heroName(id){
    const [name, g] = HERO[id.replace(/_l$/,'')];
    return g ? name+' '+(id.endsWith('_l') ? 'sinistr' : 'destr')+(g==='f' ? 'a' : 'o') : name;
  }
  const heroList = ()=>Object.keys(HERO).flatMap(k=>HERO[k][1] ? [k, k+'_l'] : [k]);

  function spread(pts, min, w, h){
    const keep = p => { p.x = Math.max(26, Math.min(w-26, p.x)); p.y = Math.max(26, Math.min(h-26, p.y)); };
    pts.forEach(keep);
    for(let k=0;k<60;k++) for(let i=0;i<pts.length;i++) for(let j=i+1;j<pts.length;j++){
      const a = pts[i], b = pts[j], dx = b.x-a.x, dy = b.y-a.y, d = Math.hypot(dx,dy);
      if(d>=min) continue;
      const ux = d ? dx/d : Math.cos(j), uy = d ? dy/d : Math.sin(j), m = (min-d)/2;
      a.x -= ux*m; a.y -= uy*m; b.x += ux*m; b.y += uy*m; keep(a); keep(b);
    }
    return pts;
  }

  const live = new Set();
  let libs;
  const ASSET_V = '20261215.1';   // three.js
  const loadScript = (src, v) => new Promise((ok, ko)=>{ const s = document.createElement('script'); s.src = src+'?v='+v; s.onload = ok; s.onerror = ()=>{ s.remove(); ko(new Error('manca '+src)); }; document.head.appendChild(s); });
  const three = () => libs || (libs = loadScript('js/vendor/three.bundle.js', ASSET_V).catch(e=>{ libs = null; throw e; }));
  const cache = new Map();   // un modello per veicolo e versione, per tutta la sessione
  function loadModel(veh){
    const key = veh.id+'@'+veh.version;
    if(!cache.has(key)){
      const p = three().then(()=>{
        if(!veh.chunks) return new window.T.GLTFLoader().loadAsync(veh.url+'?v='+veh.version);   // solo da http(s)
        return veh.chunks.reduce((q,src)=>q.then(()=>loadScript(src, veh.version)), Promise.resolve()).then(()=>{
          const s = atob(window[veh.global]), bin = new Uint8Array(s.length);
          for(let i=0;i<s.length;i++) bin[i] = s.charCodeAt(i);
          delete window[veh.global];
          return new window.T.GLTFLoader().parseAsync(bin.buffer, '');
        });
      });
      p.catch(()=>cache.delete(key));   // si può ritentare
      cache.set(key, p);
    }
    return cache.get(key);
  }
  const hasWebGL = () => { try{ return !!document.createElement('canvas').getContext('webgl2'); }catch(e){ return false; } };

  function mount(host, opts){
    opts = opts||{};
    const zones = opts.zones||null;
    const box = document.createElement('div'); box.className = 'v3d';
    host.appendChild(box);
    const savedPaint = LAB.store && LAB.store.get('lab.paint', null);
    const state = {dent: opts.dent ? 1 : 0, stucco:0, coat:null, covers:{}, show:null, paint: opts.paint||(savedPaint&&savedPaint.version===2&&/^#[0-9a-f]{6}$/i.test(savedPaint.color||'') ? {color:savedPaint.color, finish:savedPaint.finish} : {color:'#6b7280', finish:'metallizzato'})};
    let api = null, dead = false, seq = 0, veh = (opts.vehicle && LAB.vehicles.get(opts.vehicle)) || LAB.vehicles.current();
    const waiting = [];   // richieste (es. snapshot) arrivate prima che il modello sia pronto
    const h = {
      dent(v){ state.dent = v; if(api) api.dent(); },
      stucco(a){ state.stucco = a; if(api) api.stucco(); },
      coat(k){ state.coat = k; if(api) api.coat(); },
      cover(z, tool){ state.covers[z] = tool; if(api) api.cover(z); },
      clearCovers(){ state.covers = {}; if(api) api.clearCovers(); },
      flash(z){ if(api) api.flash(z); },
      show(v){ state.show = v; if(api) api.show(); },
      home(){ if(api) api.home(); },
      spinCar(d){ if(api && api.spinCar) api.spinCar(d); }, wreck(l){ if(api && api.wreck) api.wreck(l); }, dist(f){ if(api && api.dist) api.dist(f); }, lock(){ if(api && api.lock) api.lock(); },
      focus(id){ if(api) api.focus(id); }, hiInfo(){ return api && api.hiInfo ? api.hiInfo() : null; }, wzDebug(){ return api && api.wzDebug ? api.wzDebug() : null; }, zoneStats(id){ return api && api.zoneStats ? api.zoneStats(id) : null; },
      hasPart(id){ return api ? api.hasPart(id) : true; }, partStat(id){ return api && api.partStat ? api.partStat(id) : null; },
      decals(list){ state.decals = list||[]; if(api) api.decals(state.decals); },
      /* immagine piatta della portiera (e basta) per l'esercitazione: Promise<canvas> oppure null se il 3D non c'è */
      snapshot(o){ return new Promise(res=>{ const go = ()=>{ try{ res(api.snapshot(o||{})); }catch(e){ console.warn('snapshot 3D', e); res(null); } }; if(api) go(); else if(dead) res(null); else waiting.push({go, fail:()=>res(null)}); }); },
      paint(v){ state.paint = v; if(api) api.paint(); },
      wrap(spec){ state.wrap = spec; if(api) api.wrap(); },
      work(o){ return new Promise(res=>{ const go = ()=>{ try{ res(api.work(o)); }catch(e){ console.warn('lavoro 3D', e); res(null); } }; if(api) go(); else if(dead) res(null); else waiting.push({go, fail:()=>res(null)}); }); },
      setVehicle(id){ const next = LAB.vehicles.get(id); if(dead || !next || (next===veh && !box.classList.contains('failed'))) return; veh = next; load(); },
      unmount(){ if(dead) return; dead = true; live.delete(h); if(api) api.dispose(); box.remove(); host.classList.remove('has3d'); }
    };
    live.add(h);
    const fail = e => { console.warn('Veicolo 3D non disponibile:', e.message||e); if(dead) return; box.classList.add('failed'); box.innerHTML = ''; host.classList.remove('has3d'); if(opts.onFail) opts.onFail(); };
    function load(){
      const token = ++seq, wanted = veh;   // un cambio durante il caricamento scarta il modello precedente
      if(api){ api.dispose(); api = null; }
      host.classList.remove('has3d'); box.className = 'v3d';
      box.innerHTML = '<div class="v3d-load" role="status">CARICAMENTO MODELLO 3D…</div>';
      const run = hasWebGL() ? loadModel(wanted) : Promise.reject(new Error('WebGL assente'));
      run.then(model=>{ if(!dead && token===seq){ api = build(box, host, opts, zones, state, model, wanted); waiting.splice(0).forEach(w=>w.go()); } })
        .catch(e=>{ if(token===seq){ waiting.splice(0).forEach(w=>w.fail()); fail(e); } });
    }
    load();
    return h;
  }

  function build(box, host, opts, zones, state, model, veh){
    ZB = Object.assign({fenderF:0.96, doorR:-0.09}, veh.zb||{});
    const {THREE, OrbitControls, RoomEnvironment} = window.T;
    const V = (x,y,z)=>new THREE.Vector3(x,y,z);
    const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, opts.maxPR||1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene(); scene.background = opts.transparent ? null : new THREE.Color(0xffffff);   // ovunque: sfondo totalmente bianco, neutro
    const pm = new THREE.PMREMGenerator(renderer);
    const env = pm.fromScene(new RoomEnvironment(), 0.03); scene.environment = env.texture; if('environmentIntensity' in scene) scene.environmentIntensity = 0.62; pm.dispose();
    const hero = opts.view==='hero';
    const VEH = LAB.vehicles, inner = model.scene.clone(true), car = new THREE.Group(); car.add(inner); scene.add(car); car.updateMatrixWorld(true);
    /* ingombro della sola auto: alcuni modelli hanno sotto un piano piatto (ombra o pavimento) che falserebbe misure e scala */
    const boxOf = root => { const box = new THREE.Box3(); root.traverse(o=>{ if(!o.isMesh) return;
      const m = new THREE.Box3().setFromObject(o, true), z = m.getSize(V()); if(z.y < 0.004*Math.max(z.x, z.z)) return; box.union(m); });
      return box.isEmpty() ? new THREE.Box3().setFromObject(root, true) : box; };
    const raw = boxOf(car);   // preciso: le ruote sono sterzate
    const fit = VEH.normalize({min:raw.min.toArray(), max:raw.max.toArray()}, veh.rotationY);
    inner.rotation.y = fit.rotationY; car.scale.setScalar(fit.scale); car.position.fromArray(fit.position); car.updateMatrixWorld(true);
    const bb = boxOf(car);
    /* toRef: punto del modello -> misure di riferimento, dove valgono zone e ammaccatura; fromRef: il contrario */
    const sx = (bb.max.x-bb.min.x)/2/VEH.REF.halfW || 1, sy = bb.max.y/VEH.REF.height || 1;
    /* assi delle ruote: le altre auto hanno il passo e le portiere in punti diversi dalla Innova, su cui sono tarate le zone.
       La coordinata lungo l'auto viene quindi deformata a tratti (estremi e due assi) per sovrapporre le portiere a quelle di riferimento. */
    const INNOVA_AX = {f:1.45, r:-1.41};   // centri ruote della Innova, misurati di profilo
    let wz = null;   // [z modello], [z riferimento]
    const toRef = p => V(p.x/sx, p.y/sy, wz ? mapZ(p.z, wz[0], wz[1]) : p.z), fromRef = (x,y,z) => V(x*sx, y*sy, wz ? mapZ(z, wz[1], wz[0]) : z);
    function mapZ(z, a, b){
      if(z<=a[0]) return b[0]+(z-a[0]); if(z>=a[3]) return b[3]+(z-a[3]);
      for(let i=0;i<3;i++) if(z<=a[i+1]) return b[i]+(z-a[i])*(b[i+1]-b[i])/(a[i+1]-a[i]);
      return z;
    }
    /* le lenti dei fari posteriori sono spesso vetro (Light_Glass, taillight...): non fanno parte del lunotto */
    const isLens = mesh => mesh.userData.kind==='glass' && (/light|lamp|lanterna|fanal/i.test((mesh.material.name||'')+' '+(mesh.name||'')) || (veh.lensMaterials||[]).includes(mesh.material.name));
    const kindOf = mesh => isLens(mesh) ? 'light' : mesh.userData.kind;
    const cls = (mesh, p) => { const r = toRef(p), z = veh.profile==='innova' ? classify(mesh, r) : classifyByKind(kindOf(mesh), r); return hero ? heroPart(z, r) : z; };
    const label = id => hero ? heroName(id) : nameOf(id);
    const meshes = []; const owned = []; const own = x => (owned.push(x), x);
    car.traverse(o=>{ if(o.isMesh){ o.castShadow = true; meshes.push(o);
      if(!o.geometry.attributes.normal) o.geometry.computeVertexNormals();
      o.userData.kind = VEH.materialKind(o.material.name, o.name, veh.paintMaterials); if((o.userData.kind==='wheel' || o.userData.kind==='body') && /(^|[^a-z])(arch|liner|steer|volante)/i.test((o.material.name||'')+' '+(o.name||''))) o.userData.kind = 'other';
      if(veh.wrapMaterials && veh.wrapMaterials.includes(o.material.name)){ o.userData.kind = 'body'; o.userData.wrapOnly = true; }
      { o.material = own(o.material.clone()); const m = o.material; if(o.userData.wrapOnly) m.userData.wrapOnly = true;
        m.envMapIntensity = 1.1;
        if(o.userData.kind==='body' && !o.userData.wrapOnly){ m.map = null; m.color.set(0x6b7280); m.metalness = .85; m.clearcoat = .6; m.clearcoatRoughness = .12; m.roughness = .32; m.envMapIntensity = 1.1; if('specularIntensity' in m) m.specularIntensity = .5; if(m.specularColor) m.specularColor.set(0x888888); if('iridescence' in m) m.iridescence = 0; m.needsUpdate = true; }
        else if(m.name==='Glass' || (o.userData.kind==='glass' && m.transmission>0)){                 // vetro trasparente semplice: la trasmissione vera raddoppia il lavoro del telefono
          m.transmission = 0; m.transparent = true; m.opacity = .3; m.depthWrite = false; m.color.set(0x0c1418); m.roughness = .03; m.envMapIntensity = 1.65; o.castShadow = false; }
        else if(o.userData.kind==='glass' && !isLens(o) && m.color && (m.color.r+m.color.g+m.color.b)/3 > .5){   // vetri chiari del modello: restano chiari ma azzurrati e trasparenti, mai del colore della carrozzeria
          m.color.set(0x8fa9b8); m.transparent = true; m.opacity = .38; m.depthWrite = false; m.metalness = 0; m.roughness = .05; m.envMapIntensity = .5; if(m.map) m.map = null; o.castShadow = false; }
        else if(m.roughness < .1){ m.envMapIntensity = 1.45; }   // cromature
      }
    } });

    /* i riquadri di ingombro del modello non sono affidabili: senza ricalcolarli il clic sulle parti (es. la portiera) non trova mai nulla */
    new Set(meshes.map(m=>m.geometry)).forEach(g=>{ g.computeBoundingBox(); g.computeBoundingSphere(); });

    { const bodyNames = new Set(meshes.filter(o=>o.userData.kind==='body').map(o=>o.material.name)); meshes.forEach(o=>{ if(o.userData.kind==='other' && bodyNames.has(o.material.name)) o.userData.kind = 'body'; }); }   // stessa vernice della carrozzeria (es. archi dei parafanghi della BMW, verdi): segue il colore scelto
    const paintMats = meshes.filter(o=>o.userData.kind==='body').map(o=>o.material);   // nessuna carrozzeria riconosciuta: non si colora nulla
    meshes.forEach(o=>{ if(o.userData.kind!=='body' || !o.material.vertexColors) return; const ca = o.geometry.attributes.color; if(!ca) return;   // colori di vertice colorati (es. parafanghi verdi della BMW): coprirebbero il colore scelto
      let sat = 0; const n = ca.count, st = Math.max(1, Math.floor(n/400)); for(let i=0;i<n;i+=st){ const r = ca.getX(i), g = ca.getY(i), b2 = ca.getZ(i); sat = Math.max(sat, Math.max(r,g,b2)-Math.min(r,g,b2)); }
      if(sat>.2){ o.material.vertexColors = false; o.material.needsUpdate = true; } });
    box.dataset.paintable = paintMats.length ? 'si' : 'no';
    if(/[?&]facile\b/.test(location.search)) window.__meshes = meshes;
    try{ box.dataset.pm = JSON.stringify(veh.paintMaterials)+veh.id; box.dataset.mats = JSON.stringify(meshes.map(o=>[o.material.name, o.name, o.userData.kind, o.material.color&&o.material.color.getHexString(), !!o.material.map]).filter((x,i,a)=>a.findIndex(y=>y[0]===x[0])===i)); }catch(e){}
    const FINISH = {
      lucido:{metalness:.05, roughness:.18, clearcoat:.9, clearcoatRoughness:.06, envMapIntensity:.45, specularIntensity:.12},
      opaco:{metalness:0, roughness:.85, clearcoat:0, clearcoatRoughness:.6, envMapIntensity:.25, specularIntensity:.05},
      brillante:{metalness:.35, roughness:.03, clearcoat:1, clearcoatRoughness:.01, envMapIntensity:1.9, specularIntensity:.9},
      metallizzato:{metalness:.85, roughness:.32, clearcoat:.6, clearcoatRoughness:.12, envMapIntensity:1.1, specularIntensity:.5}
    };
    function applyPaint(){ const f = FINISH[state.paint.finish]||FINISH.metallizzato;
      paintMats.forEach(m=>{ if(m.userData.wrapOnly) return; if(veh.stripMap && m.map){ m.userData.map0 = m.map; m.map = null; } m.color.set(state.paint.color||'#6b7280'); Object.assign(m, f);
        if(m.specularColor) m.specularColor.set(state.paint.finish==='brillante' ? 0xffffff : state.paint.finish==='metallizzato' ? 0x888888 : 0x180000);
        m.needsUpdate = true; }); }

    /* ---- INCIDENTE (solo vetrina iniziale): la carrozzeria si accartoccia in più punti, da 0 a 6 colpi ---- */
    let wr = null;
    function initWreck(){
      const list = meshes.filter(o=>o.userData.kind==='body' && !o.userData.wrapOnly);
      const c = bb.getCenter(V()), sz = bb.getSize(V()), L = Math.max(sz.x, sz.y, sz.z);
      const mk = (fx,fy,fz,r,d)=>{ const p = V(c.x+fx*sz.x, bb.min.y+fy*sz.y, c.z+fz*sz.z); const dir = c.clone().sub(p); dir.y *= .35; dir.normalize(); return {p, dir, r:r*L, d:d*L}; };
      const hits = [ mk(0,.42,.5,.26,.05), mk(-.5,.45,.32,.22,.05), mk(0,1,.02,.3,.05), mk(.5,.5,-.05,.24,.05), mk(0,.5,-.5,.26,.055), mk(.35,.4,.5,.2,.045) ];
      const rnd = i=>{ const x = Math.sin(i*127.1+311.7)*43758.5453; return x-Math.floor(x); };
      wr = {L, items:list.map(m=>{
        m.geometry = own(m.geometry.clone());   // la geometria in cache è condivisa col gioco: qui se ne usa una copia
        const P = m.geometry.attributes.position, N0 = m.geometry.attributes.normal.array.slice(), n = P.count, w0 = new Float32Array(n*3), disp = new Float32Array(n*3), idx = new Uint8Array(n), wt = new Float32Array(n);
        const M = m.matrixWorld, inv = m.matrixWorld.clone().invert(), v = V();
        for(let i=0;i<n;i++){
          v.fromBufferAttribute(P,i).applyMatrix4(M); w0[i*3]=v.x; w0[i*3+1]=v.y; w0[i*3+2]=v.z;
          let best = 0, bi = 0;
          for(let h=0;h<hits.length;h++){ const dd = v.distanceTo(hits[h].p)/hits[h].r; if(dd<1){ const f = (1-dd*dd); const q = f*f; if(q>best){ best = q; bi = h; } } }
          idx[i] = bi; wt[i] = best;
          if(best>0){ const H = hits[bi], k = best*H.d, j = (rnd(i)-.5)*H.d*.5*best;
            disp[i*3] = H.dir.x*k + (rnd(i+7)-.5)*j; disp[i*3+1] = H.dir.y*k + (rnd(i+13)-.5)*j; disp[i*3+2] = H.dir.z*k + (rnd(i+19)-.5)*j; }
        }
        return {m, P, N0, w0, disp, idx, inv, n, base:m.material.color.clone()};
      })};
      wr.v = V();
    }
    function applyWreck(level){
      if(!wr) initWreck();
      const v = wr.v, dark = new THREE.Color(0x2a2420), k = Math.min(1, level/6)*.55;
      for(const it of wr.items){
        const {P, w0, disp, idx, inv, n} = it, e = inv.elements;
        for(let i=0;i<n;i++){
          const s = Math.max(0, Math.min(1, level - idx[i]));
          const x = w0[i*3]+disp[i*3]*s, y = w0[i*3+1]+disp[i*3+1]*s, z = w0[i*3+2]+disp[i*3+2]*s;
          P.setXYZ(i, e[0]*x+e[4]*y+e[8]*z+e[12], e[1]*x+e[5]*y+e[9]*z+e[13], e[2]*x+e[6]*y+e[10]*z+e[14]);
        }
        P.needsUpdate = true; if(level>0) it.m.geometry.computeVertexNormals(); else { it.m.geometry.attributes.normal.array.set(it.N0); it.m.geometry.attributes.normal.needsUpdate = true; } it.m.geometry.computeBoundingSphere(); it.m.geometry.computeBoundingBox();
        it.m.material.color.copy(it.base).lerp(dark, k); it.m.material.roughness = Math.min(1, (it.m.material.roughness||.3) + 0);
      }
      draw();
    }
    applyPaint();

    /* ---- WRAPPING: pellicola per zona, disegnata dallo shader della vernice (coordinate nel mondo, senza UV) ---- */
    const WZ = LAB.WRAP_ZONES = ['portiere','cofano','tetto','paraurtiF','paraurtiR','specchietti','baule','parafanghi','fiancate','minigonne'];
    const WZMAP = id => { const b = String(id).replace(/_l$/,''); return b==='hood' ? 1 : b==='roof' ? 2 : b==='bumperF' ? 3 : b==='bumperR' ? 4 : b==='mirror' ? 5 : b==='tailgate' ? 6 : b==='fender' ? 7 : b==='rear' ? 8 : b==='sill' ? 9 : 0; };
    const WU = {uZon:{value:new Array(10).fill(0)}, uZc1:{value:WZ.map(()=>new THREE.Color(0x888888))}, uZc2:{value:WZ.map(()=>new THREE.Color(0x222222))},
      uZpat:{value:new Array(10).fill(0)}, uZfin:{value:new Array(10).fill(0)}, uStr:{value:new THREE.Vector4(0,.12,0,0)}, uStc:{value:new THREE.Color(0xffffff)},
      uLayB:{value:.07}, uLayT:{value:new THREE.DataTexture(new Uint8Array(4),1,1)}, uLay:{value:new THREE.Vector4(-1,0,0,0)}, uLayC:{value:new THREE.Vector3()}, uLayU:{value:new THREE.Vector3(1,0,0)}, uLayW:{value:new THREE.Vector3(0,1,0)}, uLayE:{value:new THREE.Vector2(1,1)}};
    WU.uLayT.value.needsUpdate = true;
    const WGLSL = `
      flat varying float vWz; varying vec3 vWP; varying vec3 vWN;
      uniform float uZon[10]; uniform vec3 uZc1[10]; uniform vec3 uZc2[10]; uniform float uZpat[10]; uniform float uZfin[10]; uniform float uLayB; uniform sampler2D uLayT; uniform vec4 uLay; uniform vec3 uLayC; uniform vec3 uLayU; uniform vec3 uLayW; uniform vec2 uLayE; uniform vec4 uStr; uniform vec3 uStc;
      float wh(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float wn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(wh(i),wh(i+vec2(1,0)),f.x), mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x), f.y); }`;
    function wrapShader(m){
      m.onBeforeCompile = sh=>{
        Object.assign(sh.uniforms, WU);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aWZ; flat varying float vWz; varying vec3 vWP; varying vec3 vWN;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWz = aWZ; vWP = (modelMatrix*vec4(position,1.0)).xyz; vWN = normalize(mat3(modelMatrix)*objectNormal);');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n'+WGLSL)
          .replace('#include <lights_physical_fragment>', `
          float wCC = -1.;
          { int zi = int(vWz+.5); vec3 wnrm = normalize(vWN); vec3 an = abs(wnrm); if(zi==2 && an.y<.6) zi = 0;   /* il tetto in senso largo comprende montanti e fiancata alta: solo la parte rivolta in alto resta "tetto" */
            vec2 uv = an.y>=an.x && an.y>=an.z ? vWP.xz : (an.x>=an.z ? vWP.zy : vWP.xy);
            bool on = uZon[zi]>.5;
            vec3 col = diffuseColor.rgb; float met = metalnessFactor, rou = roughnessFactor; int fin = int(uZfin[zi]+.5); vec3 oCol = col; float oMet = met, oRou = rou;
            if(on){
              int pat = int(uZpat[zi]+.5); vec3 c1 = uZc1[zi], c2 = uZc2[zi]; col = c1;
              if(fin==0){ met = .05; rou = .16; wCC = 1.; } else if(fin==1){ met = .1; rou = .42; wCC = .2; } else if(fin==2){ met = 0.; rou = .88; wCC = 0.; } else { met = .85; rou = .3; wCC = .6; }
              if(pat==1){ vec2 q = uv*95.; vec2 c = floor(q), f = fract(q); float d = mod(c.x+c.y,4.)<2. ? f.x : f.y; float tw = mod(c.x-c.y,2.)<1. ? .5 : 1.; col = vec3(.03)+vec3(.16)*d*tw; met = .3; rou = .28; wCC = 1.; }
              else if(pat==2){ float h = wh(vec2(floor(uv.x*500.), floor(uv.y*3.))); col = c1*(.78+.22*h); met = .9; rou = .38; wCC = 0.; }
              else if(pat==3){ float n1 = wn(uv*5.), n2 = wn(uv*5.+17.), n3 = wn(uv*9.+41.); col = n1>.56 ? c2 : (n2>.58 ? c2*.45 : c1); if(n3>.7) col = mix(col, c1*.6, .6); }
              else if(pat==4){ float fr = 1.-abs(dot(normalize(normal), normalize(vViewPosition))); col = mix(c1, c2, smoothstep(.05,.85,fr)); met = .7; rou = .22; wCC = 1.; }
              else if(pat==5){ float h = wh(floor(uv*260.)); col = c1 + vec3(step(.975,h)*.9); met = .8; rou = .3; wCC = .8; }
              else if(pat==6){ col = mix(c1, vec3(.92), .55); met = 1.; rou = .03; wCC = 0.; }
              else if(pat==7){ float t = clamp((vWP.z+2.4)/4.8, 0., 1.); col = mix(c2, c1, smoothstep(0.,1.,t)); }
              else if(pat==8){ vec2 q = floor(uv*22.); col = mod(q.x+q.y,2.)<1. ? c1 : c2; }
              else if(pat==9){ col = diffuseColor.rgb; met = metalnessFactor; rou = roughnessFactor*.35; wCC = 1.; }
            }
            if(on && uLay.x>-.5 && int(uLay.x+.5)==zi){
              vec3 dq = vWP-uLayC; vec2 q = vec2(dot(dq,uLayU)/uLayE.x, dot(dq,uLayW)/uLayE.y)*.5+.5; vec4 T = texture2D(uLayT, q);
              float qx = uLay.z>.5 ? 1.-q.x : q.x; float cov = 1.-smoothstep(uLay.y-.05, uLay.y+.05, qx);      /* il rullo di pellicola copre il pezzo da un lato all'altro */
              float loose = (1.-smoothstep(.3,.7,T.r))*cov; float b = T.g;     /* R = pellicola già schiacciata, G = bolle */
              float e = 1./128.; float gx = texture2D(uLayT, q+vec2(e,0.)).g-texture2D(uLayT, q-vec2(e,0.)).g; float gy = texture2D(uLayT, q+vec2(0.,e)).g-texture2D(uLayT, q-vec2(0.,e)).g;
              vec3 bu = normalize((viewMatrix*vec4(uLayU,0.)).xyz), bw = normalize((viewMatrix*vec4(uLayW,0.)).xyz);
              float w1 = wn(uv*13.)-.5, w2 = wn(uv*13.+9.)-.5, w3 = wn(uv*31.+3.)-.5;
              normal = normalize(normal - (bu*gx+bw*gy)*3.2*cov + (bu*(w1+w3*.5)+bw*(w2-w3*.5))*loose*1.1);
              col = mix(oCol, col, cov); met = mix(oMet, met, cov); rou = mix(oRou, rou, cov);
              col = mix(col, col*1.12+vec3(.08), loose*.75); col = mix(col, col+vec3(.2), loose*.55); rou = mix(rou, .08, loose*.6);
              if(uLay.w>.5){ float qs = uLay.w>1.5 ? 1.-q.x : q.x; float hnt = (1.-smoothstep(.03,.1,abs(qs-uLayB)))*(1.-cov); float frt = (uLay.y>-.05 && uLay.y<1.1) ? (1.-smoothstep(.0,.035,abs(qx-uLay.y+.02))) : 0.; col = mix(col, vec3(1.,.55,.05), clamp(hnt*.9+frt*.8,0.,1.)); met = mix(met, 0., clamp(hnt+frt,0.,1.)); rou = mix(rou, .5, clamp(hnt+frt,0.,1.)); }
              col = mix(col, col*1.3+vec3(.14), clamp(b*1.2,0.,1.)*cov); col = mix(col, vec3(.86,.9,1.), clamp(b,0.,1.)*.4*cov); rou = mix(rou, .05, b*cov);
              if(cov<.5) wCC = -1.;
            }
            if(uStr.x>.5 && uZon[zi]>-1.){
              float w = uStr.y; float m = 0.; int s = int(uStr.x+.5);
              if(s==1) m = step(abs(vWP.x), w)*step(.5, wnrm.y);
              else if(s==2) m = step(abs(abs(vWP.x)-w*1.6), w*.55)*step(.5, wnrm.y);
              else if(s==3) m = step(abs(vWP.y-(.62+w)), w*.45)*step(.55, an.x);
              else if(s==4) m = step(abs(vWP.z+vWP.x*.9-.2), w*.6)*step(.4, an.x);
              if(m>.5){ col = uStc; if(fin==0 || !on){ met = .05; rou = .2; wCC = 1.; } }
            }
            diffuseColor.rgb = col; metalnessFactor = met; roughnessFactor = rou;
          }
          #include <lights_physical_fragment>
          #ifdef USE_CLEARCOAT
            if(wCC>=0.){ material.clearcoat = wCC; material.clearcoatRoughness = wCC>.5 ? .04 : .3; }
          #endif`);
      };
      m.customProgramCacheKey = ()=>'wrap5'; m.needsUpdate = true;
    }
    let wrapAttrOk = false;
    function wrapBuildAttr(){
      if(wrapAttrOk) return; wrapAttrOk = true;
      const bodyMeshes = meshes.filter(o=>o.userData.kind==='body');
      bodyMeshes.forEach(o=>{ const g = o.geometry; if(!g.attributes.aWZ) g.setAttribute('aWZ', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count), 1)); });
      const T = triangles();
      /* il tetto viene per primo (le sue liste possono sconfinare sulle fiancate); le portiere vanno per ultime e hanno la precedenza */
      const put = (zid, zi)=>{ (T[zid]||[]).forEach(([mesh, ids])=>{ const a = mesh.geometry.attributes.aWZ; if(a && mesh.userData.kind==='body') ids.forEach(i=>a.setX(i, zi)); }); };
      const keys = Object.keys(T).sort((x,y)=>(x==='roof')?-1:(y==='roof')?1:0);
      keys.forEach(zid=>{ const zi = WZMAP(zid); if(zi) put(zid, zi); });
      ['door','door_l','rdoor','rdoor_l'].forEach(zid=>put(zid, 0));
      bodyMeshes.forEach(o=>{ o.geometry.attributes.aWZ.needsUpdate = true; });
    }
    const trimOrig = new Map(); let wrapShaderOn = false;
    function applyWrap(){
      let w = state.wrap; if(!w && !wrapShaderOn) return; w = w || {zones:{}, stripe:{style:0}, trim:'originale'};
      wrapBuildAttr();
      wrapShaderOn = true; paintMats.forEach(m=>{ if(!m.userData.wrapped){ m.userData.wrapped = true; wrapShader(m); } if(m.clearcoat<=0){ m.clearcoat = .01; m.needsUpdate = true; } });
      WZ.forEach((_,i)=>{ const z = (w.zones||{})[i]; WU.uZon.value[i] = z && z.on ? 1 : 0;
        if(z){ WU.uZc1.value[i].set(z.c1||'#888888'); WU.uZc2.value[i].set(z.c2||'#222222'); WU.uZpat.value[i] = z.pat||0; WU.uZfin.value[i] = z.fin||0; } });
      const s = w.stripe||{style:0}; WU.uStr.value.set(s.style||0, s.width||.12, 0, 0); WU.uStc.value.set(s.color||'#ffffff');
      meshes.forEach(o=>{ if(o.userData.kind!=='other') return; const m = o.material; if(!m || !/chrom|cromo|chromium/i.test(m.name||'')) return;
        if(!trimOrig.has(m)) trimOrig.set(m, {c:m.color.clone(), met:m.metalness, r:m.roughness});
        const t = trimOrig.get(m); if(w.trim==='nero'){ m.color.set(0x0b0b0c); m.metalness = .3; m.roughness = .35; } else { m.color.copy(t.c); m.metalness = t.met; m.roughness = t.r; } m.needsUpdate = true; });
      draw();
    }
    const sun = new THREE.DirectionalLight(0xfff2df, 1.35); sun.position.set(-2.5, 6, 2); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 6;
    Object.assign(sun.shadow.camera, {left:-3.2, right:3.2, top:3.2, bottom:-3.2, near:1, far:12});
    scene.add(sun);
    renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;   // scena ferma: ombra calcolata una volta
    { const fill = new THREE.DirectionalLight(0xdcecff, .25); fill.position.set(4,3,-2); scene.add(fill);
      const rim = new THREE.DirectionalLight(0xffffff, .45); rim.position.set(2.5,4,-5); scene.add(rim); }
    const floor = null;   // niente piano d'appoggio: ruotando in verticale perderebbe senso

    /* ammaccatura sulla portiera anteriore destra: si deformano i vertici verniciati
       (mesh unica: niente pezzo separato). Coordinate mondo ricavate dalla matrice della mesh. */
    const dentMeshes = [], dentVerts = [];
    for(const mesh of hero ? [] : meshes.filter(o=>o.userData.kind==='body')){
      const P = mesh.geometry.attributes.position, v = V(), found = [];
      // copia float di posizione/normale: gli attributi originali sono quantizzati e condivisi col modello in cache
      const pos = new Float32Array(P.count*3), nor = new Float32Array(P.count*3), N = mesh.geometry.attributes.normal;
      for(let i=0;i<P.count;i++){ pos.set([P.getX(i),P.getY(i),P.getZ(i)], i*3); nor.set([N.getX(i),N.getY(i),N.getZ(i)], i*3); }
      const inv = new THREE.Matrix4().copy(mesh.matrixWorld).invert();
      for(let i=0;i<P.count;i++){
        v.set(pos[i*3],pos[i*3+1],pos[i*3+2]).applyMatrix4(mesh.matrixWorld);
        const r = toRef(v);
        if(r.x<-0.78 && dentR(r)<1.35) found.push({mesh, i, x:v.x, y:v.y, z:v.z, ry:r.y, rz:r.z,
          nx:nor[i*3], ny:nor[i*3+1], nz:nor[i*3+2], inv});
      }
      if(!found.length) continue;
      const g = mesh.geometry.clone();
      g.setAttribute('position', new THREE.BufferAttribute(pos,3));
      g.setAttribute('normal', new THREE.BufferAttribute(nor,3));
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(P.count*3).fill(1),3));
      mesh.geometry = own(g); mesh.material.vertexColors = true;
      dentMeshes.push(mesh); dentVerts.push(...found);
    }
    const depth = (z,y) => DENT.depth*Math.exp(-2.2*(((z-DENT.z)/DENT.rz)**2 + ((y-DENT.y)/DENT.ry)**2));
    function applyDent(){ if(hero) return;
      const k = state.dent, e = 0.004, v = V();
      for(const d of dentVerts){
        const {position:P, normal:N, color:C} = d.mesh.geometry.attributes, nm = new THREE.Matrix3().getNormalMatrix(d.mesh.matrixWorld);
        v.set(d.x + k*depth(d.rz,d.ry), d.y, d.z).applyMatrix4(d.inv);
        P.setXYZ(d.i, v.x, v.y, v.z);
        const q = depth(d.rz,d.ry)/DENT.depth,
              shade = 1 - k*q*(0.45 + Math.max(-0.45, Math.min(0.4, (DENT.y-d.ry)/DENT.ry*0.6)));
        C.setXYZ(d.i, shade, shade, shade);
        const wn = V(d.nx,d.ny,d.nz).applyMatrix3(nm).normalize();
        if(wn.x < -0.2){
          const hy = k*(depth(d.rz,d.ry+e)-depth(d.rz,d.ry-e))/(2*e), hz = k*(depth(d.rz+e,d.ry)-depth(d.rz-e,d.ry))/(2*e);
          const n = V(-1, -wn.y/wn.x + hy, -wn.z/wn.x + hz).normalize();
          const ln = n.applyMatrix3(new THREE.Matrix3().getNormalMatrix(d.inv)).normalize();
          N.setXYZ(d.i, ln.x, ln.y, ln.z);
        }
      }
      for(const mesh of dentMeshes){
        const a = mesh.geometry.attributes;
        a.position.needsUpdate = a.normal.needsUpdate = a.color.needsUpdate = true;
        mesh.geometry.computeBoundingSphere();
        mesh.geometry.computeBoundingBox();
      }
    }

    /* geometria di una zona = triangoli che le appartengono, spostati di "off" lungo la normale */
    let zoneTris = null;
    function triangles(){
      if(zoneTris) return zoneTris;
      zoneTris = {};
      const add = (z, t) => (zoneTris[z] = zoneTris[z]||[]).push(t);
      const a = V(), b = V(), c = V(), m = V();
      for(const mesh of meshes){
        const P = mesh.geometry.attributes.position, idx = mesh.geometry.index, n = idx ? idx.count : P.count;
        for(let i=0;i<n;i+=3){
          const ids = [0,1,2].map(k=>idx ? idx.getX(i+k) : i+k);
          a.fromBufferAttribute(P, ids[0]).applyMatrix4(mesh.matrixWorld);
          b.fromBufferAttribute(P, ids[1]).applyMatrix4(mesh.matrixWorld);
          c.fromBufferAttribute(P, ids[2]).applyMatrix4(mesh.matrixWorld);
          m.copy(a).add(b).add(c).divideScalar(3);
          const z = cls(mesh, m); if(!z) continue;
          add(z, [mesh, ids]);
          if(z==='door' && toRef(m).x<-0.78){
            const r = dentR(toRef(m));
            if(r<1) add('dentArea', [mesh, ids]);
            if(r<0.42) add('dentLow', [mesh, ids]);
          }
        }
      }
      return zoneTris;
    }
    /* fessure: bordi anteriore e posteriore della portiera anteriore destra della Innova */
    /* punti misurati sulle fessure vere del modello (x, y, z in metri): il nastro segue il bordo preciso */
    const GAP_PTS = {
      front:[[-0.894,.32,.915],[-0.908,.405,.935],[-0.919,.48,.947],[-0.922,.556,.959],[-0.923,.63,.97],[-0.923,.70,.982],[-0.913,.77,.991],[-0.915,.84,.996],[-0.909,.91,.994],[-0.883,.976,.989],[-0.85,1.04,.983],[-0.813,1.10,.976]],
      rear:[[-0.869,.32,-.097],[-0.913,.446,-.076],[-0.893,.549,-.074],[-0.883,.655,-.076],[-0.889,.764,-.08],[-0.907,.875,-.088],[-0.909,.975,-.093],[-0.885,1.075,-.106],[-0.821,1.168,-.124]]
    };
    function gapCurve(front){
      return new THREE.CatmullRomCurve3(GAP_PTS[front?'front':'rear'].map(p=>fromRef(p[0]-0.012,p[1],p[2])));   // 1 cm verso l'esterno: sopra la superficie
    }
    const gaps = hero ? {} : {gapF:gapCurve(true), gapR:gapCurve(false)};
    const picks = Object.entries(gaps).map(([id,c])=>{
      const m = new THREE.Mesh(own(new THREE.TubeGeometry(c, 40, 0.035, 8)), own(new THREE.MeshBasicMaterial({visible:false})));
      m.userData.zone = id; scene.add(m); m.updateMatrixWorld(); return m;
    });
    if(veh.profile!=='innova' && veh.axles){ const L = VEH.REF.length/2;
      wz = [[bb.min.z, veh.axles[0], veh.axles[1], bb.max.z], [-L, INNOVA_AX.r, INNOVA_AX.f, L]]; }
    function zoneGeometry(id, off){
      if(gaps[id]) return new THREE.TubeGeometry(gaps[id], 40, 0.012+off, 10);
      const list = triangles()[id]; if(!list) return null;
      const pos = [], nor = [], p = V(), n = V(), nm = new THREE.Matrix3();
      for(const [mesh, ids] of list){
        const P = mesh.geometry.attributes.position, N = mesh.geometry.attributes.normal;
        nm.getNormalMatrix(mesh.matrixWorld);
        for(const i of ids){
          n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();
          p.fromBufferAttribute(P,i).applyMatrix4(mesh.matrixWorld).addScaledVector(n, off);
          pos.push(p.x,p.y,p.z); nor.push(n.x,n.y,n.z);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor,3));
      return g;
    }

    /* sovrapposizioni: evidenziazione, coperture, stucco */
    function overlay(id, off, mat){
      const g = zoneGeometry(id, off); if(!g) return null;
      const m = new THREE.Mesh(g, mat); m.renderOrder = 2; scene.add(m); return m;
    }
    const drop = m => { if(m){ scene.remove(m); m.geometry.dispose(); } };
    const hiMat = own(new THREE.MeshBasicMaterial({color:0xffc233, transparent:true, opacity:.45, depthWrite:false, side:THREE.DoubleSide, polygonOffset:true, polygonOffsetFactor:-4}));
    let hi = null, hiId = null, flashTimer = 0;
    function highlight(id){
      if(parts) id = null;      // con le parti separate l'evidenziazione resterebbe sulla posizione originale
      if(id===hiId) return;
      drop(hi); hiId = id; hi = id ? overlay(id, 0.014, hiMat) : null; draw();
    }
    const covers = {}, coverMats = {};
    function cover(id){
      drop(covers[id]);
      const tool = state.covers[id], [color, opacity, rough] = COVER[tool];
      const mat = coverMats[tool] || (coverMats[tool] = own(new THREE.MeshStandardMaterial({color, roughness:rough, transparent:opacity<1, opacity, side:THREE.DoubleSide, envMapIntensity:.7})));
      covers[id] = overlay(id, id.startsWith('gap') ? 0.006 : 0.012, mat); draw();
    }
    function clearCovers(){ Object.keys(covers).forEach(k=>{ drop(covers[k]); delete covers[k]; }); draw(); }
    const stuccoMat = own(new THREE.MeshStandardMaterial({color:0xd9bfa6, roughness:.92, transparent:true, vertexColors:true, depthWrite:false, side:THREE.DoubleSide, polygonOffset:true, polygonOffsetFactor:-2}));
    let stucco = null;
    function applyStucco(){ if(hero) return;
      drop(stucco); stucco = null;
      if(state.stucco>0){ stuccoMat.opacity = state.stucco; stucco = overlay('dentArea', 0.004, stuccoMat);
        if(stucco){                        // bordo sfumato
          const P = stucco.geometry.attributes.position, col = new Float32Array(P.count*4), p = V();
          for(let i=0;i<P.count;i++){ p.fromBufferAttribute(P,i); col.set([1,1,1, Math.max(0, Math.min(1, (0.97-dentR(toRef(p)))/0.2))], i*4); }
          stucco.geometry.setAttribute('color', new THREE.BufferAttribute(col, 4));
        }
      }
      draw();
    }
    let coatMesh = null;
    const coatMat = own(new THREE.MeshPhysicalMaterial({transparent:true, opacity:.5, roughness:.6, clearcoat:0, depthWrite:false, side:THREE.DoubleSide, polygonOffset:true, polygonOffsetFactor:-3}));
    function applyCoat(){ if(hero) return;
      drop(coatMesh); coatMesh = null;
      if(state.coat){
        if(state.coat==='base'){ coatMat.color.set(state.paint.color||'#6b7280'); coatMat.opacity = .55; coatMat.roughness = .62; coatMat.clearcoat = 0; }
        else { coatMat.color.set(0xffffff); coatMat.opacity = .22; coatMat.roughness = .08; coatMat.clearcoat = 1; }
        coatMat.needsUpdate = true;
        coatMesh = overlay('door', 0.008, coatMat);
      }
      draw();
    }

    /* camera e comandi */
    const camera = new THREE.PerspectiveCamera(28, 4/3, 0.1, 60);
    const canvas = renderer.domElement;
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', veh.name+' in 3D: trascina con un dito in ogni direzione per ruotarla, pizzica con due dita o usa la rotella per lo zoom, frecce per ruotare, + e - per lo zoom'+', tocca una parte per sceglierla');
    const controls = new OrbitControls(camera, canvas);
    canvas.style.touchAction = 'none';   // un dito sul modello ruota in ogni direzione; fuori dal modello la pagina scorre
    controls.enablePan = false; controls.minDistance = 2.2; controls.maxDistance = 12; controls.zoomSpeed = 1;
    controls.minPolarAngle = 0.05; controls.maxPolarAngle = Math.PI-0.05;
    controls.touches = {ONE:THREE.TOUCH.ROTATE, TWO:THREE.TOUCH.DOLLY_ROTATE};   // un dito ruota, due dita zoomano (e ruotano)
    controls.enableZoom = true;   // pizzico e rotella zoomano sul veicolo
    const VIEWS = {
      porta:{t:V(-0.45,0.78,0.62), d:V(-1,0.24,0.3), w:2.6, h:1.9},
      lato:{t:V(0,0.85,0), d:V(-1,0.22,0.25), w:5.4, h:2.3},
      auto:{t:V(0,0.8,0), d:V(-0.9,0.38,0.75), w:5.8, h:2.6},
      didattica:{t:V(0,0.8,0), d:V(-0.9,0.45,0.75), w:6.6, h:3.2},
      hero:{t:V(0,0.55,0), d:V(-0.9,0.34,0.72), w:6.4, h:2.8}
    };
    let aspect = 4/3;
    function home(){
      const v = VIEWS[opts.view||'porta'], t = Math.tan(camera.fov*Math.PI/360);
      const d = Math.max(v.h/(2*t), v.w/(2*t*aspect)) * (hero ? 1.12 : 1.06);   // margine: ruotando, il muso o la coda si avvicinano alla camera e non devono uscire dal riquadro
      controls.target.copy(v.t); camera.position.copy(v.t).addScaledVector(v.d.clone().normalize(), d);
      controls.update();
      draw();
    }
    /* porta la telecamera sul lato della parte e la tiene accesa */
    let focReq = 0;
    function focus(id){
      if(!id){ highlight(null); return; }
      highlight(id);
      const base = id.replace(/_l$/,''), left = /_l$/.test(id), d = dirOf(id);
      let x = d.x, z = d.z;
      if(Math.hypot(x, z) < .35){ x = (base==='roof'||base==='hood') ? -.6 : -.4; z = base==='roof' ? .5 : 1; }
      else if(base==='bumperF'){ x = left ? .5 : -.5; z = 1; } else if(base==='bumperR'){ x = left ? .5 : -.5; z = -1; }
      else if(Math.abs(z) < .35){ z = .4; }
      const h = new THREE.Vector3(x, 0, z).normalize(), want = new THREE.Vector3(h.x, .42, h.z).normalize();
      const off0 = camera.position.clone().sub(controls.target), len = off0.length(), from = off0.clone().normalize();
      cancelAnimationFrame(focReq); let k = 0;
      const step = ()=>{ k++; const t = Math.min(1, k/16), e = t*t*(3-2*t);
        const v = from.clone().lerp(want, e); if(v.lengthSq() < 1e-4) v.copy(want); v.setLength(len);
        camera.position.copy(controls.target).add(v); controls.update(); draw(); if(t<1) focReq = requestAnimationFrame(step); };
      step();
    }
    function turn(a, zoom, tilt){
      const off = camera.position.clone().sub(controls.target);
      if(tilt){ const sph = new THREE.Spherical().setFromVector3(off); sph.phi = Math.max(controls.minPolarAngle, Math.min(controls.maxPolarAngle, sph.phi+tilt)); off.setFromSpherical(sph); }
      off.applyAxisAngle(V(0,1,0), a).multiplyScalar(zoom||1);
      off.setLength(Math.min(controls.maxDistance, Math.max(controls.minDistance, off.length())));
      camera.position.copy(controls.target).add(off); controls.update(); draw();
    }

    /* ---- modalità didattiche: ogni zona diventa un gruppo a sé (stesse geometrie, indici diversi) ---- */
    const DIR = {door:[-1,0,0], rdoor:[-1,0,0], handle:[-1.5,0,0], mirror:[-1.3,.3,0], trim:[-1.15,.45,0], glass:[-1,.8,0], hood:[0,.8,.3], roof:[0,.9,0],
      windshield:[0,.75,.15], rearwindow:[0,.75,-.2], glass_front:[0,.8,.82], glass_rear:[0,.8,-.82], quarterglass:[-.7,.5,0], fender:[-.7,.1,.2], rear:[-.7,.1,-.2], wheel:[-.9,0,.15], rwheel:[-.9,0,-.15],
      int_seats:[-.75,.8,.12], int_floor:[-.75,.8,.12], int_dash:[-.75,.8,.12], int_panels:[-.75,.8,.12], int_glass:[-.75,.8,.12], bumperF:[0,0,.8], bumperR:[0,0,-.8], tailgate:[0,.25,-1], headlight:[0,.3,1.1], taillight:[0,.3,-1.1], sill:[-.5,-.05,0], pillar:[-.4,.6,0]};
    const dirOf = id => { const left = id.endsWith('_l'), d = DIR[left ? id.slice(0,-2) : id]||[0,0,0]; return V(left ? -d[0] : d[0], d[1], d[2]); };
    let parts = null, partMeshes = null, marker = null, markerKey = '';
    const boxes = {}, tints = {}, marks = {};
    /* abitacolo: le stesse geometrie, copiate in 4 zone (pavimento, sedili, plancia, pannelli) + vetri; nascoste finché non si lavora */
    const INTRE = /inter|seat|sedil|dash|steer|leather|pelle|carpet|cockpit|volante|cruscotto|console|belt|headliner|fabric|alcantara|tapp|floor|cloth|cabin|abitacolo/;
    function intZone(mesh, r){
      const k = kindOf(mesh); if(k==='body' || k==='wheel' || k==='light') return null;
      if(k==='glass') return 'int_glass';
      const nm = ((mesh.material.name||'')+' '+(mesh.name||'')).toLowerCase(), named = INTRE.test(nm);
      if(named ? (Math.abs(r.x)>1.0 || r.y>1.6 || r.z>1.3 || r.z<-1.7) : (Math.abs(r.x)>.8 || r.y<.3 || r.y>1.5 || r.z>.95 || r.z<-1.35)) return null;
      if(r.y<.5) return 'int_floor';
      if(Math.abs(r.x)>.7 || r.y>1.22) return 'int_panels';
      return r.z>.35 ? 'int_dash' : 'int_seats';
    }
    function split(){
      if(parts) return;
      highlight(null); parts = {}; partMeshes = [];
      const a = V(), b = V(), c = V(), m = V();
      for(const mesh of meshes){
        const P = mesh.geometry.attributes.position, idx = mesh.geometry.index, n = idx ? idx.count : P.count, lists = {}, lists2 = {};
        for(let i=0;i<n;i+=3){
          const ids = [0,1,2].map(k=>idx ? idx.getX(i+k) : i+k);
          a.fromBufferAttribute(P, ids[0]).applyMatrix4(mesh.matrixWorld);
          b.fromBufferAttribute(P, ids[1]).applyMatrix4(mesh.matrixWorld);
          c.fromBufferAttribute(P, ids[2]).applyMatrix4(mesh.matrixWorld);
          m.copy(a).add(b).add(c).divideScalar(3);
          const z = cls(mesh, m)||'rest';
          (lists[z] = lists[z]||[]).push(ids[0], ids[1], ids[2]);
          (boxes[z] = boxes[z]||new THREE.Box3()).expandByPoint(a).expandByPoint(b).expandByPoint(c);
          const iz = intZone(mesh, toRef(m));
          if(iz){ (lists2[iz] = lists2[iz]||[]).push(ids[0], ids[1], ids[2]); (boxes[iz] = boxes[iz]||new THREE.Box3()).expandByPoint(a).expandByPoint(b).expandByPoint(c); }
        }
        for(const z in lists2){
          const g = own(new THREE.BufferGeometry());
          for(const [k,attr] of Object.entries(mesh.geometry.attributes)) g.setAttribute(k, attr);
          g.setIndex(lists2[z]);
          let pm = mesh.material; if(z==='int_glass'){ pm = own(pm.clone()); pm.transmission = 0; pm.transparent = true; pm.opacity = .16; pm.depthWrite = false; pm.side = THREE.DoubleSide; }
          const piece = new THREE.Mesh(g, pm); piece.matrixAutoUpdate = false; piece.matrix.copy(mesh.matrixWorld);
          piece.userData = {part:z, base:mesh.material, kind:kindOf(mesh)};
          if(!parts[z]){ parts[z] = new THREE.Group(); parts[z].visible = false; scene.add(parts[z]); }
          parts[z].add(piece);
        }
        for(const z in lists){
          const g = own(new THREE.BufferGeometry());
          for(const [k,attr] of Object.entries(mesh.geometry.attributes)) g.setAttribute(k, attr);
          g.setIndex(lists[z]);
          const piece = new THREE.Mesh(g, mesh.material); piece.castShadow = true;
          piece.matrixAutoUpdate = false; piece.matrix.copy(mesh.matrixWorld);
          piece.userData = {part:z, base:mesh.material, kind:kindOf(mesh)};
          if(!parts[z]){ parts[z] = new THREE.Group(); scene.add(parts[z]); }
          parts[z].add(piece); partMeshes.push(piece);
        }
        mesh.visible = false;
      }
    }
    /* simbolo del danno disegnato su canvas: nessuna immagine esterna */
    function damageMaterial(type){
      if(marks[type]) return marks[type];
      const cv = document.createElement('canvas'); cv.width = cv.height = 128;
      const g = cv.getContext('2d');
      const line = (pts, color, w) => { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); pts.forEach((p,i)=>i ? g.lineTo(p[0],p[1]) : g.moveTo(p[0],p[1])); g.stroke(); };
      const disc = (x,y,r,color) => { g.fillStyle = color; g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fill(); };
      g.lineCap = 'round';
      disc(64,64,58,'rgba(255,255,255,.35)');
      line(Array.from({length:49},(x,i)=>[64+58*Math.cos(i*Math.PI/24), 64+58*Math.sin(i*Math.PI/24)]), '#ffc233', 6);
      if(type==='dent'){ disc(64,64,40,'rgba(20,10,10,.45)'); disc(72,72,24,'rgba(10,0,0,.55)'); disc(50,48,12,'rgba(255,255,255,.8)'); }
      else if(type==='scratch'){ line([[26,88],[100,36]], '#171c24', 9); line([[26,88],[100,36]], '#fff', 4); line([[40,100],[92,66]], '#fff', 3); }
      else if(type==='rust'){ [[58,62,26],[80,74,16],[46,82,11],[82,48,9]].forEach(d=>disc(d[0],d[1],d[2],'#9a4a12')); disc(62,66,12,'#5c2a08'); }
      else line([[30,34],[54,56],[46,70],[72,78],[68,92],[96,100]], '#171c24', 8);
      const map = own(new THREE.CanvasTexture(cv)); map.colorSpace = THREE.SRGBColorSpace;
      return marks[type] = own(new THREE.SpriteMaterial({map, depthTest:false}));
    }
    function show(){
      const v = state.show; if(!v) return;
      split();
      const out = new Set(v.explode), gone = new Set(v.hidden);
      for(const id in parts){
        const group = parts[id], color = v.tint[id] || v.tint['*'];
        group.visible = !gone.has(id);
        group.position.copy(out.has(id) ? dirOf(id) : V(0,0,0));
        const mat = color && (tints[color] || (tints[color] = own(new THREE.MeshStandardMaterial({color, roughness:.6, side:THREE.DoubleSide, envMapIntensity:.6}))));
        group.children.forEach(m=>{ if(m.isMesh) m.material = mat || m.userData.base; });
      }
      scene.updateMatrixWorld(true);
      const d = v.damage, key = d ? d.zone+'|'+d.type : '';
      if(key!==markerKey){
        markerKey = key;
        if(marker){ marker.removeFromParent(); marker = null; }
        if(d && parts[d.zone]){
          const dir = dirOf(d.zone).normalize(); if(!dir.lengthSq()) dir.set(-1,0,0);
          const center = boxes[d.zone].getCenter(V());
          const hit = new THREE.Raycaster(center.clone().addScaledVector(dir,3), dir.clone().negate()).intersectObjects(parts[d.zone].children, false)[0];
          marker = new THREE.Sprite(damageMaterial(d.type)); marker.scale.setScalar(0.34); marker.renderOrder = 3;
          marker.position.copy(hit ? hit.point : center); parts[d.zone].add(marker);
          const dist = camera.position.distanceTo(controls.target);      // si gira la vista verso la parte danneggiata
          camera.position.copy(controls.target).addScaledVector(dir.add(V(0,.35,.15)).normalize(), dist); controls.update();
        }
      }
      draw();
    }

    box.innerHTML = '';
    const stage = document.createElement('div'); stage.className = 'v3d-stage'; box.appendChild(stage);
    stage.appendChild(canvas);
    const ui = document.createElement('div'); ui.className = 'v3d-ui'; ui.setAttribute('role','group'); ui.setAttribute('aria-label','Comandi della vista 3D');
    ui.innerHTML = [['u','Ruota in alto','M4 15l8-8 8 8'],['d','Ruota in basso','M4 9l8 8 8-8'],['l','Ruota a sinistra','M9 4L5 8l4 4M5 8h8a6 6 0 0 1 0 12h-3'],['r','Ruota a destra','M15 4l4 4-4 4M19 8h-8a6 6 0 0 0 0 12h3'],['in','Ingrandisci il veicolo (zoom avanti)','M12 5v14M5 12h14'],['out','Riduci il veicolo (zoom indietro)','M5 12h14'],['home','Vista iniziale','M4 11l8-7 8 7M6 10v10h12V10']]
      .map(b=>'<button type="button" data-v="'+b[0]+'" aria-label="'+b[1]+'" title="'+b[1]+'"><svg class="ico-s" viewBox="0 0 24 24" aria-hidden="true"><path d="'+b[2]+'"/></svg></button>').join('');
    box.appendChild(ui);   // fuori dal riquadro: non copre pin, COLORE, VEICOLO né il suggerimento
    const act = v => { if(v==='u') turn(0,1,-0.35); else if(v==='d') turn(0,1,0.35); else if(v==='l') turn(-0.4); else if(v==='r') turn(0.4); else if(v==='in') turn(0,0.85); else if(v==='out') turn(0,1.18); else home(); };
    ui.onclick = e=>{ e.stopPropagation(); const b = e.target.closest('[data-v]'); if(b) act(b.dataset.v); };
    canvas.addEventListener('keydown', e=>{
      const k = {ArrowLeft:'l', ArrowRight:'r', ArrowUp:'u', ArrowDown:'d', '+':'in', '-':'out', Home:'home'}[e.key];
      if(k){ e.preventDefault(); act(k); }
    });
    const tip = document.createElement('div'); tip.className = 'v3d-tip'; tip.setAttribute('aria-live','polite'); stage.appendChild(tip);
    const mark = document.createElement('div'); mark.className = 'v3d-mark'; mark.textContent = opts.label||''; if(opts.label) stage.appendChild(mark);
    const coarse = window.matchMedia && window.matchMedia('(pointer:coarse)').matches;
    const say = id => { tip.textContent = id ? label(id) : (coarse ? 'TRASCINA IN OGNI DIREZIONE · PIZZICA CON DUE DITA PER LO ZOOM · TOCCA UNA PARTE' : 'TRASCINA PER RUOTARE · ROTELLA PER LO ZOOM · CLICCA UNA PARTE'); tip.classList.toggle('sel', hero && !!id); if(opts.onHover) opts.onHover(id ? label(id) : null); };
    say(null);

    /* elenco parti: alternativa da tastiera e da tocco al clic sul modello */
    const list = opts.list || zones || [];
    if(list.length){
      const bar = document.createElement('div'); bar.className = 'v3d-parts'; bar.setAttribute('role','group'); bar.setAttribute('aria-label','Parti del veicolo');
      bar.innerHTML = list.map(id=>'<button type="button" data-p="'+id+'">'+nameOf(id)+'</button>').join('');
      box.appendChild(bar);
      const over = e=>{ const b = e.target.closest('[data-p]'); if(b){ highlight(b.dataset.p); say(b.dataset.p); } };
      bar.addEventListener('pointerover', over); bar.addEventListener('focusin', over);
      bar.addEventListener('pointerleave', ()=>{ highlight(null); say(null); });
      bar.onclick = e=>{ e.stopPropagation(); const b = e.target.closest('[data-p]'); if(b) pick(b.dataset.p); };
    }

    function pick(id){
      highlight(id); say(id); clearTimeout(flashTimer);
      if(!hero) flashTimer = setTimeout(()=>highlight(null), 900);   // in home la parte resta accesa
      if(opts.onPick) opts.onPick(id);
      try{ window.dispatchEvent(new CustomEvent('lab:pick', {detail:id})); }catch(_){}
    }

    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    function zoneAt(e){
      const r = canvas.getBoundingClientRect();
      ndc.set((e.clientX-r.left)/r.width*2-1, -(e.clientY-r.top)/r.height*2+1);
      ray.setFromCamera(ndc, camera);
      const hits = ray.intersectObjects(parts ? partMeshes.filter(m=>m.parent.visible) : meshes.concat(picks), false);
      if(!hits.length) return null;
      const gid = hits[0].object.userData.zone;
      if(gid && (!zones || zones.includes(gid))) return gid;
      const hit = hits.find(x=>!x.object.userData.zone); if(!hit) return null;
      let z = hit.object.userData.part || cls(hit.object, hit.point);
      if(z==='rest') return null;
      if(z==='door' && zones){
        const d = dentR(toRef(hit.point));
        if(d<0.42 && zones.includes('dentLow')) z = 'dentLow';
        else if(d<1.1 && zones.includes('dentArea')) z = 'dentArea';
      }
      return z && (!zones || zones.includes(z)) ? z : null;
    }
    let down = null, moveReq = 0;
    const moved = e => Math.hypot(e.clientX-down.x, e.clientY-down.y)>=14;
    canvas.addEventListener('pointerdown', e=>{ down = e.isPrimary===false ? null : {x:e.clientX, y:e.clientY, t:Date.now()}; });   // due dita = zoom, non selezione
    canvas.addEventListener('pointerup', e=>{
      // tocco del dito: tolleranza ampia, un trascinamento non seleziona per errore
      if(down && !moved(e) && Date.now()-down.t<600){ const z = zoneAt(e); if(z) pick(z); else if(hero){ highlight(null); say(null); } }
      down = null;
    });
    canvas.addEventListener('pointercancel', ()=>{ down = null; });
    canvas.addEventListener('pointermove', e=>{
      if(down && moved(e)) down = null;   // è una rotazione, anche se poi il puntatore torna dov'era partito
      if(hero || down || e.pointerType==='touch' || moveReq) return;
      moveReq = requestAnimationFrame(()=>{ moveReq = 0; const z = zoneAt(e); highlight(z); say(z); canvas.style.cursor = z ? 'pointer' : 'grab'; });
    });
    canvas.addEventListener('pointerleave', ()=>{ if(!hero){ highlight(null); say(null); } });


    /* Vista frontale della sola portiera, in proiezione ortogonale: o.ppm pixel per metro, il centro dell'ammaccatura cade nel punto o.at.
       Serve a disegnare lo sfondo dell'esercitazione con la stessa grafica del 3D. Sfondo trasparente, ammaccatura e rivestimenti tolti. */
    function snapshot(o){
      const W = o.w||960, H = o.h||540, ppm = o.ppm||440, at = o.at||[430,345], keep = new Set(o.keep||['door','handle','trim','glass','mirror']);
      const keepState = {dent:state.dent, stucco:state.stucco, coat:state.coat}, size = renderer.getSize(new THREE.Vector2()), pr = renderer.getPixelRatio(), bg = scene.background;
      let cv = null; const was = {};
      try{
      state.dent = 0; state.stucco = 0; state.coat = null; applyDent(); applyStucco(); applyCoat();
      split();  for(const id in parts){ was[id] = parts[id].visible; parts[id].visible = keep.has(id); }
      scene.updateMatrixWorld(true);
      const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 30), tgt = V(-0.93, 0.9, 0.63);
      cam.position.copy(tgt).addScaledVector(V(-1, .05, -.12).normalize(), 6); cam.up.set(0,1,0); cam.lookAt(tgt); cam.updateMatrixWorld(true);
      const hw = W/ppm/2, hh = H/ppm/2; cam.left = -hw; cam.right = hw; cam.top = hh; cam.bottom = -hh; cam.updateProjectionMatrix();
      const p = V(-0.94, DENT.y, DENT.z).project(cam), dx = (at[0]/W*2-1) - p.x, dy = (1-at[1]/H*2) - p.y;
      cam.left -= dx*hw; cam.right -= dx*hw; cam.top -= dy*hh; cam.bottom -= dy*hh; cam.updateProjectionMatrix();
        renderer.setPixelRatio(1); renderer.setSize(W, H, false); scene.background = null;
        renderer.render(scene, cam);
        cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').drawImage(renderer.domElement, 0, 0);
      } finally {
        for(const id in parts) parts[id].visible = was[id]!==false;
        scene.background = bg; renderer.setPixelRatio(pr); renderer.setSize(size.x, size.y, false);
        state.dent = keepState.dent; state.stucco = keepState.stucco; state.coat = keepState.coat; applyDent(); applyStucco(); applyCoat(); draw();
      }
      return cv;
    }

    let req = 0, gone = false;

    /* ---------- adesivi: elementi grafici posati dove vuole il giocatore sul pezzo ---------- */
    const decalMeshes = []; let decClip = null; const decTex = {}, triCache = {};
    const decalTex = (kind, color, text)=>{
      const key = kind+'|'+color+'|'+(text||''); if(decTex[key]) return decTex[key];
      const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'); g.lineJoin = 'round'; g.lineCap = 'round';
      const dark = '#0b0b0d', fill = ()=>{ g.fillStyle = color; g.fill(); g.lineWidth = 7; g.strokeStyle = 'rgba(0,0,0,.55)'; g.stroke(); };
      const poly = pts=>{ g.beginPath(); pts.forEach((q,i)=>i ? g.lineTo(q[0],q[1]) : g.moveTo(q[0],q[1])); g.closePath(); fill(); };
      if(kind==='star'){ const pts = []; for(let i=0;i<10;i++){ const a = -Math.PI/2+i*Math.PI/5, r = i%2 ? 52 : 118; pts.push([128+Math.cos(a)*r, 132+Math.sin(a)*r]); } poly(pts); }
      else if(kind==='bolt') poly([[150,10],[60,140],[120,140],[96,246],[200,100],[138,100]]);
      else if(kind==='flame'){ g.beginPath(); g.moveTo(128,8); g.bezierCurveTo(150,70,214,100,200,170); g.bezierCurveTo(194,222,150,248,128,248); g.bezierCurveTo(60,248,40,190,66,140); g.bezierCurveTo(78,166,96,170,102,160); g.bezierCurveTo(88,100,112,50,128,8); g.closePath(); fill(); }
      else if(kind==='heart'){ g.beginPath(); g.moveTo(128,226); g.bezierCurveTo(20,150,30,40,100,40); g.bezierCurveTo(120,40,128,60,128,70); g.bezierCurveTo(128,60,136,40,156,40); g.bezierCurveTo(226,40,236,150,128,226); g.closePath(); fill(); }
      else if(kind==='ring'){ g.beginPath(); g.arc(128,128,92,0,Math.PI*2); g.lineWidth = 36; g.strokeStyle = 'rgba(0,0,0,.55)'; g.stroke(); g.lineWidth = 28; g.strokeStyle = color; g.stroke(); }
      else if(kind==='arrow') poly([[10,92],[140,92],[140,40],[246,128],[140,216],[140,164],[10,164]]);
      else if(kind==='stripe'){ [[70,36],[140,36]].forEach(a=>{ g.beginPath(); g.rect(4,a[0],248,a[1]); fill(); }); }
      else if(kind==='check'){ const c = 8, w = 232/c; g.fillStyle = '#fff'; g.fillRect(12,12,232,232); for(let y=0;y<c;y++) for(let x=0;x<c;x++){ if((x+y)%2===0){ g.fillStyle = color; g.fillRect(12+x*w,12+y*w,w,w); } } g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,.6)'; g.strokeRect(12,12,232,232); }
      else { const t = String(text||(kind==='number'?'7':'LAB')).slice(0,12); let fs = kind==='number' ? 210 : 120; g.textAlign = 'center'; g.textBaseline = 'middle'; do{ g.font = '900 '+fs+'px "Arial Black",Arial,sans-serif'; fs -= 6; }while(g.measureText(t).width>236 && fs>20);
        g.lineWidth = 14; g.strokeStyle = 'rgba(0,0,0,.6)'; g.strokeText(t,128,134); g.fillStyle = color; g.fillText(t,128,134); }
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return decTex[key] = tx;
    };
    const partTris = id=>{
      if(triCache[id]) return triCache[id]; try{ split(); }catch(_){} const g0 = parts && parts[id], out = []; if(!g0) return out;
      const a = V(), b = V(), c = V(), e1 = V(), e2 = V();
      g0.children.forEach(m=>{ if(!m.isMesh || (m.userData.kind && m.userData.kind!=='body')) return; m.updateWorldMatrix(true,false); const ge = m.geometry, pa = ge.attributes.position, ix = ge.index, cnt = ix ? ix.count/3 : pa.count/3;
        for(let t=0;t<cnt;t++){ const i0 = ix?ix.getX(t*3):t*3, i1 = ix?ix.getX(t*3+1):t*3+1, i2 = ix?ix.getX(t*3+2):t*3+2;
          a.fromBufferAttribute(pa,i0).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(pa,i1).applyMatrix4(m.matrixWorld); c.fromBufferAttribute(pa,i2).applyMatrix4(m.matrixWorld);
          e1.subVectors(b,a); e2.subVectors(c,a); const nn = V().crossVectors(e1,e2); if(nn.lengthSq()<1e-12) continue; nn.normalize(); out.push([a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z,nn.x,nn.y,nn.z]); } });
      return triCache[id] = out; };
    function setDecals(list){
      decalMeshes.splice(0).forEach(m=>{ scene.remove(m); m.geometry.dispose(); m.material.dispose(); });
      (list||[]).forEach(d=>{
        const T = partTris(d.part); if(!T.length) return; const p = V(...d.p), n = V(...d.n).normalize(), up = Math.abs(n.y)>.9 ? V(0,0,1) : V(0,1,0);
        const t0 = up.clone().cross(n).normalize(), b0 = n.clone().cross(t0).normalize(), ar = (d.rot||0)*Math.PI/180, cs = Math.cos(ar), sn = Math.sin(ar);
        const tt = t0.clone().multiplyScalar(cs).addScaledVector(b0,sn), bb = b0.clone().multiplyScalar(cs).addScaledVector(t0,-sn), sz = d.size, pos = [], uv = [], nor = [];
        const q = V();
        T.forEach(tri=>{ const nx = tri[9], ny = tri[10], nz = tri[11]; if(nx*n.x+ny*n.y+nz*n.z < .3) return;
          const pd = Math.abs((p.x-tri[0])*nx+(p.y-tri[1])*ny+(p.z-tri[2])*nz); if(pd>sz*.6) return;
          const us = [], vs = []; for(let k=0;k<3;k++){ q.set(tri[k*3]-p.x, tri[k*3+1]-p.y, tri[k*3+2]-p.z); us.push(q.dot(tt)/sz+.5); vs.push(q.dot(bb)/sz+.5); }
          if(Math.max(...us)<0 || Math.min(...us)>1 || Math.max(...vs)<0 || Math.min(...vs)>1) return;
          for(let k=0;k<3;k++){ pos.push(tri[k*3]+nx*.003, tri[k*3+1]+ny*.003, tri[k*3+2]+nz*.003); uv.push(us[k], vs[k]); nor.push(nx,ny,nz); } });
        if(!pos.length) return;
        const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos,3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(uv,2)); ge.setAttribute('normal', new THREE.Float32BufferAttribute(nor,3));
        const mt = new THREE.MeshStandardMaterial({map:decalTex(d.kind, d.color||'#ffffff', d.text), transparent:true, roughness:.28, metalness:0, polygonOffset:true, polygonOffsetFactor:-8, polygonOffsetUnits:-8, depthWrite:false, side:THREE.DoubleSide, envMapIntensity:.7, alphaTest:.03});
        if(decClip) mt.clippingPlanes = decClip;
        const me = new THREE.Mesh(ge, mt); me.userData.part = d.part; me.renderOrder = 5; me.frustumCulled = false; scene.add(me); decalMeshes.push(me); });
      draw(); }
    const setDecClip = pl=>{ decClip = pl && pl.length ? pl : null; decalMeshes.forEach(m=>{ m.material.clippingPlanes = decClip; m.material.needsUpdate = true; }); };
    function draw(){ if(!req) req = requestAnimationFrame(()=>{ req = 0; if(floor) floor.visible = !working || !!working.ctx; if(working && working.tick) working.tick(); decalMeshes.forEach(d=>{ const g = parts[d.userData.part]; d.visible = !!g && g.visible!==false; }); renderer.render(scene, camera); placeMark(); }); }
    const pcenter = bb.getCenter(V()), phalf = bb.getSize(V()).multiplyScalar(.5);
    function placePins(){
      if(!hero || !opts.pins || !opts.pins.length) return;
      const w = stage.clientWidth, hh = stage.clientHeight, view = camera.position.clone().sub(controls.target).normalize();
      const pts = opts.pins.map(pin=>{
        const p = V(...pin.at).multiply(phalf).add(pcenter).project(camera);
        pin.el.classList.toggle('far', p.z>1 || V(...pin.n).dot(view) < -0.15);   // lato nascosto: attenuato ma sempre cliccabile
        return {x:(p.x+1)/2*w, y:(1-p.y)/2*hh};
      });
      spread(pts, 56, w, hh).forEach((p,i)=>{ opts.pins[i].el.style.left = p.x+'px'; opts.pins[i].el.style.top = p.y+'px'; });
    }
    function placeMark(){
      placePins();
      if(!opts.label) return;
      const p = fromRef(-1.02, DENT.y+DENT.ry, DENT.z).project(camera);
      mark.style.display = state.dent>0.3 && camera.position.x<-0.9 && Math.abs(p.x)<1 && Math.abs(p.y)<1 ? 'block' : 'none';
      mark.style.left = (p.x+1)*50+'%'; mark.style.top = (1-p.y)*50+'%';
    }
    let first = true;
    const size = new ResizeObserver(()=>{
      const w = stage.clientWidth, hh = stage.clientHeight; if(!w||!hh) return;
      renderer.setSize(w, hh, false); aspect = w/hh; camera.aspect = aspect; camera.updateProjectionMatrix();
      if(first){ first = false; home(); }
      renderer.render(scene, camera); placeMark();
    });
    controls.addEventListener('change', draw);
    canvas.addEventListener('webglcontextlost', e=>{ e.preventDefault(); if(gone) return; box.classList.add('failed'); box.classList.remove('ready'); host.classList.remove('has3d'); if(hero && box.isConnected && opts.onFail) opts.onFail(); });

    applyDent(); applyStucco(); applyCoat(); Object.keys(state.covers).forEach(cover); show(); if(state.wrap) applyWrap(); if(state.decals && state.decals.length) setDecals(state.decals);
    host.classList.add('has3d'); box.classList.add('ready'); size.observe(stage);
    if(opts.onReady) opts.onReady({paintable:paintMats.length>0});


    /* ---- modalità lavoro (gioco): si vede solo il pezzo scelto, con danni disegnati sulla sua superficie ----
       work({part, also}) -> {frame, pick(e), surface(a,b), dots(punti,{color,size}), trail(max,{color,size}), mode(m), exit()} */
    /* ---- raycast veloce: BVH sui triangoli del pezzo (il raycast standard li prova tutti: a ogni tocco e a ogni puntino) ---- */
    function buildBVH(mesh){
      const g = mesh.geometry, pa = g.attributes.position, ix = g.index, nT = Math.floor((ix ? ix.count : pa.count)/3);
      const T = new Float32Array(nT*9), C = new Float32Array(nT*3);
      for(let t=0;t<nT;t++){ for(let k=0;k<3;k++){ const vi = ix ? ix.getX(t*3+k) : t*3+k; T[t*9+k*3] = pa.getX(vi); T[t*9+k*3+1] = pa.getY(vi); T[t*9+k*3+2] = pa.getZ(vi); }
        for(let a=0;a<3;a++) C[t*3+a] = (T[t*9+a]+T[t*9+3+a]+T[t*9+6+a])/3; }
      const ord = new Uint32Array(nT); for(let i=0;i<nT;i++) ord[i] = i;
      const bnd = [], L = [], R = [], S = [], N = [];
      const node = (lo, hi)=>{
        const id = bnd.length; bnd.push(null); L.push(-1); R.push(-1); S.push(lo); N.push(hi-lo);
        let x0=1e30,y0=1e30,z0=1e30,x1=-1e30,y1=-1e30,z1=-1e30, cx0=1e30,cy0=1e30,cz0=1e30,cx1=-1e30,cy1=-1e30,cz1=-1e30;
        for(let i=lo;i<hi;i++){ const t = ord[i]; for(let k=0;k<3;k++){ const x = T[t*9+k*3], y = T[t*9+k*3+1], z = T[t*9+k*3+2]; if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; if(z<z0)z0=z; if(z>z1)z1=z; }
          const a = C[t*3], b = C[t*3+1], c = C[t*3+2]; if(a<cx0)cx0=a; if(a>cx1)cx1=a; if(b<cy0)cy0=b; if(b>cy1)cy1=b; if(c<cz0)cz0=c; if(c>cz1)cz1=c; }
        bnd[id] = [x0,y0,z0,x1,y1,z1];
        if(hi-lo<=8) return id;
        const dx = cx1-cx0, dy = cy1-cy0, dz = cz1-cz0, ax = dx>=dy && dx>=dz ? 0 : (dy>=dz ? 1 : 2), mid = ax===0 ? (cx0+cx1)/2 : ax===1 ? (cy0+cy1)/2 : (cz0+cz1)/2;
        let i = lo, j = hi-1; while(i<=j){ if(C[ord[i]*3+ax] < mid) i++; else { const tmp = ord[i]; ord[i] = ord[j]; ord[j] = tmp; j--; } }
        let m = i; if(m===lo || m===hi) m = (lo+hi)>>1;
        const l = node(lo, m), r = node(m, hi); L[id] = l; R[id] = r; N[id] = 0; return id;
      };
      node(0, nT);
      return {T, ord, bnd, L, R, S, N};
    }
    const _inv = new THREE.Matrix4(), _o = new THREE.Vector3(), _d = new THREE.Vector3(), _p = new THREE.Vector3(), _n = new THREE.Vector3();
    function bvhRaycast(raycaster, hits){
      const mesh = this; let B = mesh.userData.bvh; if(!B || B.gid !== mesh.geometry.uuid){ B = mesh.userData.bvh = buildBVH(mesh); B.gid = mesh.geometry.uuid; }
      _inv.copy(mesh.matrixWorld).invert(); _o.copy(raycaster.ray.origin).applyMatrix4(_inv); _d.copy(raycaster.ray.direction).transformDirection(_inv);
      const ox = _o.x, oy = _o.y, oz = _o.z, dx = _d.x, dy = _d.y, dz = _d.z, ix = 1/dx, iy = 1/dy, iz = 1/dz, T = B.T, side = mesh.material.side;
      const stack = [0]; const found = [];
      while(stack.length){
        const id = stack.pop(), b = B.bnd[id];
        let t0 = -1e30, t1 = 1e30, a = (b[0]-ox)*ix, c = (b[3]-ox)*ix; if(a>c){ const q = a; a = c; c = q; } t0 = Math.max(t0,a); t1 = Math.min(t1,c);
        a = (b[1]-oy)*iy; c = (b[4]-oy)*iy; if(a>c){ const q = a; a = c; c = q; } t0 = Math.max(t0,a); t1 = Math.min(t1,c);
        a = (b[2]-oz)*iz; c = (b[5]-oz)*iz; if(a>c){ const q = a; a = c; c = q; } t0 = Math.max(t0,a); t1 = Math.min(t1,c);
        if(t1<Math.max(t0,0)) continue;
        if(B.L[id]>=0){ stack.push(B.L[id], B.R[id]); continue; }
        for(let i=B.S[id], e=i+B.N[id]; i<e; i++){ const t = B.ord[i], o = t*9;
          const e1x = T[o+3]-T[o], e1y = T[o+4]-T[o+1], e1z = T[o+5]-T[o+2], e2x = T[o+6]-T[o], e2y = T[o+7]-T[o+1], e2z = T[o+8]-T[o+2];
          const px = dy*e2z-dz*e2y, py = dz*e2x-dx*e2z, pz = dx*e2y-dy*e2x, det = e1x*px+e1y*py+e1z*pz; if(Math.abs(det)<1e-12) continue;
          const nx = e1y*e2z-e1z*e2y, ny = e1z*e2x-e1x*e2z, nz = e1x*e2y-e1y*e2x, facing = nx*dx+ny*dy+nz*dz;
          if(side===THREE.FrontSide && facing>0) continue; if(side===THREE.BackSide && facing<0) continue;
          const inv = 1/det, sx = ox-T[o], sy = oy-T[o+1], sz = oz-T[o+2], u = (sx*px+sy*py+sz*pz)*inv; if(u<0||u>1) continue;
          const qx = sy*e1z-sz*e1y, qy = sz*e1x-sx*e1z, qz = sx*e1y-sy*e1x, v = (dx*qx+dy*qy+dz*qz)*inv; if(v<0||u+v>1) continue;
          const tt = (e2x*qx+e2y*qy+e2z*qz)*inv; if(tt<0) continue;
          _p.set(ox+dx*tt, oy+dy*tt, oz+dz*tt).applyMatrix4(mesh.matrixWorld); const dist = raycaster.ray.origin.distanceTo(_p);
          if(dist<raycaster.near || dist>raycaster.far) continue;
          _n.set(nx,ny,nz).normalize();
          found.push({distance:dist, point:_p.clone(), face:{a:0,b:1,c:2,normal:_n.clone(), materialIndex:0}, faceIndex:t, object:mesh}); } }
      found.sort((p,q)=>p.distance-q.distance); for(const f of found) hits.push(f);
    }

    let working = null;
    function work(o){
      const sk = veh.skip || []; if(sk.includes(o.part)) return null; if(o.also) o = Object.assign({}, o, {also:o.also.filter(x=>!sk.includes(x))});
      if(working) working.exit();
      split();
      const keep = o.whole ? new Set(Object.keys(parts).filter(id=>!id.startsWith('int_'))) : new Set([o.part].concat(o.also||[])), was = {};
      for(const id in parts){ was[id] = parts[id].visible; parts[id].visible = (o.whole||o.context) ? true : keep.has(id); }
      if(marker) marker.visible = false;
      scene.updateMatrixWorld(true);
      const box = new THREE.Box3(); keep.forEach(id=>{ if(boxes[id]) box.union(boxes[id]); });
      const center = box.getCenter(V()), size = box.getSize(V());
      let dir = dirOf(o.view||o.part).clone(); if(!dir.lengthSq()) dir.set(-1,0,0); dir.normalize();
      const up = Math.abs(dir.y)>.9 ? V(1,0,0) : V(0,1,0);
      const U = V().crossVectors(up, dir).normalize(), W = V().crossVectors(dir, U).normalize();
      const ext = {u:0, v:0};
      for(const sx of [box.min.x,box.max.x]) for(const sy of [box.min.y,box.max.y]) for(const sz of [box.min.z,box.max.z]){
        const d = V(sx,sy,sz).sub(center); ext.u = Math.max(ext.u, Math.abs(d.dot(U))); ext.v = Math.max(ext.v, Math.abs(d.dot(W)));
      }
      const meshesW = []; keep.forEach(id=>{ if(parts[id]) parts[id].children.forEach(m=>{ if(m.isMesh) meshesW.push(m); }); });
      meshesW.forEach(m=>{ m.raycast = bvhRaycast; });
      if(!meshesW.length || box.isEmpty() || !isFinite(ext.u) || !isFinite(ext.v)){ for(const id in was) parts[id].visible = was[id]; if(marker) marker.visible = true; return null; }   // questa auto non ha il pezzo
      /* il pezzo è ritagliato da una mesh unica: i triangoli a cavallo del confine escono dal bordo (spuntoni).
         Con o.clip (misure di riferimento) si taglia il pezzo con piani esatti: bordi netti e dritti. */
      const restore = [];
      let locked = false; const clipPl = []; setTimeout(()=>setDecClip(clipPl), 0);
      const clipMats = [];
      if(o.clip && renderer){
        renderer.localClippingEnabled = true;
        const zw = z => fromRef(0,0,z).z, yw = y => fromRef(0,y,0).y, planes = clipPl;
        if(o.clip.z){ planes.push(new THREE.Plane(V(0,0,1), -zw(o.clip.z[0])), new THREE.Plane(V(0,0,-1), zw(o.clip.z[1]))); }
        if(o.clip.y){ planes.push(new THREE.Plane(V(0,1,0), -yw(o.clip.y[0])), new THREE.Plane(V(0,-1,0), yw(o.clip.y[1]))); }
        meshesW.forEach(m=>{ restore.push([m, m.material]); const mt = m.material.clone(); if(m.material.onBeforeCompile){ mt.onBeforeCompile = m.material.onBeforeCompile; mt.customProgramCacheKey = ()=>'wrap5clip'; } mt.clippingPlanes = o.context ? null : planes; mt.side = THREE.DoubleSide; m.material = mt; clipMats.push(mt); });
      }
      /* parafango e fiancata: la mesh unica comprende anche l'interno del passaruota (nero, rivolto in basso/dentro): si tengono solo i triangoli rivolti verso l'esterno */
      const geoRestore = [];
      if(o.outward){
        const nw = V(), a = V(), b = V(), c = V(), e1 = V(), e2 = V(), dn = dir.clone();
        meshesW.slice().forEach(m=>{
          if(m.userData && m.userData.part===o.part && m.userData.kind && m.userData.kind!=='body'){ m.visible = false; geoRestore.push([m, null]); meshesW.splice(meshesW.indexOf(m),1); }   // plastiche e fascioni neri del passaruota: non si lavorano
        });
        meshesW.forEach(m=>{
          if(!m.userData || m.userData.part!==o.part) return;
          const g = m.geometry, P = g.attributes.position, ix = g.index; if(!P) return;
          const n = ix ? ix.count : P.count, out = [];
          for(let i=0;i<n;i+=3){
            const i0 = ix ? ix.getX(i) : i, i1 = ix ? ix.getX(i+1) : i+1, i2 = ix ? ix.getX(i+2) : i+2;
            a.fromBufferAttribute(P,i0).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(P,i1).applyMatrix4(m.matrixWorld); c.fromBufferAttribute(P,i2).applyMatrix4(m.matrixWorld);
            nw.crossVectors(e1.subVectors(b,a), e2.subVectors(c,a)).normalize();
            if(Math.abs(nw.dot(dn))>.3) out.push(i0,i1,i2);
          }
          if(out.length>=30){ const ng = new THREE.BufferGeometry(); for(const [k,at] of Object.entries(g.attributes)) ng.setAttribute(k, at); ng.setIndex(out); geoRestore.push([m, g]); m.geometry = ng; }
        });
      }
      const swapped = [];
      const old = {min:controls.minDistance, max:controls.maxDistance, floor:floor && floor.visible};
      controls.minDistance = .35; controls.maxDistance = o.whole ? 16 : 6;
      const t = Math.tan(camera.fov*Math.PI/360);
      const fit = Math.max(ext.v*1.12/t, ext.u*1.12/(t*aspect))*(o.zoom||1);
      const look = dir.clone().add(V(0,Math.abs(dir.y)>.9 ? 0 : .12,0)).normalize();
      controls.target.copy(center); camera.position.copy(center).addScaledVector(look, Math.max(.8,fit)); controls.update();
      const ray = new THREE.Raycaster(), layers = [];
      const ndc = e => { const r = canvas.getBoundingClientRect(); return new THREE.Vector2((e.clientX-r.left)/r.width*2-1, -((e.clientY-r.top)/r.height*2-1)); };
      const hitInfo = h => { if(!h) return null; const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); if(n.dot(ray.ray.direction)>0) n.negate(); let pid = null; for(const id in parts) if(parts[id]===h.object.parent){ pid = id; break; } return {point:h.point.clone(), normal:n, part:pid}; };
      const mkLayer = (n, color, sizeM, init) => {
        const geo = own(new THREE.BufferGeometry()), pos = new Float32Array(n*3), alpha = new Float32Array(n), col = new Float32Array(n*3);
        geo.setAttribute('position', new THREE.BufferAttribute(pos,3)); geo.setAttribute('alpha', new THREE.BufferAttribute(alpha,1)); geo.setAttribute('col', new THREE.BufferAttribute(col,3));
        const mat = own(new THREE.ShaderMaterial({transparent:true, depthWrite:false, uniforms:{scale:{value:600}, size:{value:sizeM}},
          vertexShader:'attribute float alpha; attribute vec3 col; uniform float scale; uniform float size; varying float vA; varying vec3 vC; void main(){ vA = alpha; vC = col; vec4 mv = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv; gl_PointSize = max(2., size*scale/(-mv.z)); }',
          fragmentShader:'varying float vA; varying vec3 vC; void main(){ vec2 c = gl_PointCoord-.5; float d = length(c); if(d>.5 || vA<.01) discard; gl_FragColor = vec4(vC, vA*(1.-smoothstep(.32,.5,d))); }'}));
        const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 5+layers.length; scene.add(pts);
        const L = {pts, count:0, max:n,
          add(p, nrm, a, c, lift){ if(L.count>=n) return -1; const i = L.count++, q = p.clone().addScaledVector(nrm, lift||.0035), cc = new THREE.Color(c||color);
            pos.set([q.x,q.y,q.z], i*3); alpha[i] = a==null ? 1 : a; col.set([cc.r,cc.g,cc.b], i*3);
            geo.setDrawRange(0, L.count); L.dirty(); return i; },
          setAlpha(i, a){ alpha[i] = a; geo.attributes.alpha.needsUpdate = true; draw(); },
          pos(i){ return V(pos[i*3],pos[i*3+1],pos[i*3+2]); },
          dirty(){ geo.attributes.position.needsUpdate = true; geo.attributes.alpha.needsUpdate = true; geo.attributes.col.needsUpdate = true; draw(); },
          remove(){ scene.remove(pts); } };
        geo.setDrawRange(0,0); layers.push(L); return L;
      };
      const cleanups = [], vv = a=>Array.isArray(a) ? V(a[0],a[1],a[2]) : a;
      working = {
        ctx:!!o.context,
        tick(){ const sc = renderer.domElement.height/(2*Math.tan(camera.fov*Math.PI/360)); layers.forEach(L=>{ L.pts.material.uniforms.scale.value = sc; }); },
        exit(){
          cleanups.splice(0).forEach(f=>{ try{ f(); }catch(_){} }); meshesW.forEach(m=>{ if(m.userData && m.userData.kind==='glass') m.visible = true; }); setDecClip(null); meshesW.forEach(m=>{ delete m.raycast; }); layers.forEach(L=>{ L.remove(); }); restore.forEach(([m,mt])=>{ m.material.dispose(); m.material = mt; }); geoRestore.forEach(([m,g])=>{ if(!g){ m.visible = true; return; } m.geometry.dispose(); m.geometry = g; }); for(const id in parts) parts[id].visible = was[id]!==false;
          if(marker) marker.visible = true; controls.enabled = true; controls.enableRotate = true; controls.enablePan = false; controls.touches = {ONE:THREE.TOUCH.ROTATE, TWO:THREE.TOUCH.DOLLY_ROTATE}; controls.mouseButtons = {LEFT:THREE.MOUSE.ROTATE, MIDDLE:THREE.MOUSE.DOLLY, RIGHT:THREE.MOUSE.PAN}; controls.minDistance = old.min; controls.maxDistance = old.max;
          WU.uLay.value.x = -1; working = null; home();
        }
      };

      const bounds3 = m=>{ const g = m.geometry, pa = g.attributes.position, ix = g.index, n = ix ? ix.count : pa.count, b = new THREE.Box3(), v = V(); m.updateWorldMatrix(true,false); const st = Math.max(1, Math.floor(n/3000)); for(let i=0;i<n;i+=st) b.expandByPoint(v.fromBufferAttribute(pa, ix ? ix.getX(i) : i).applyMatrix4(m.matrixWorld)); return b; };
      let vtx = null, smp = null, bnd = null; const ghosted = [], ghostLines = [];
      cleanups.push(()=>{ ghosted.splice(0).forEach(([m,mt])=>{ m.material.dispose(); m.material = mt; }); ghostLines.splice(0).forEach(([m,l])=>{ m.remove(l); try{ l.geometry.dispose(); l.material.dispose(); }catch(_){} delete m.userData._edges; }); });
      const mkFastener = sp=>{
        const s = sp.size||.02, kind = sp.kind||'bolt', ax = sp.axis.clone().normalize();
        const M = (c, me, ro)=>own(new THREE.MeshStandardMaterial({color:c, metalness:me==null?.7:me, roughness:ro==null?.35:ro, emissive:0x2a2a2a}));
        const outer = new THREE.Group(), inner = new THREE.Group(); outer.add(inner);
        const add = (geo, mat, x, y, z)=>{ const m = new THREE.Mesh(own(geo), mat); m.position.set(x||0,y||0,z||0); inner.add(m); return m; };
        /* sp.color = colore del sacchetto: la testa della vite ha lo stesso colore */
        const col = sp.color ? own(new THREE.MeshStandardMaterial({color:new THREE.Color(sp.color), emissive:new THREE.Color(sp.color).multiplyScalar(.35), metalness:.25, roughness:.45})) : null;
        const zinc = col || M(0xc9ced6,.85,.3), dark = col || M(0x23262b,.5,.5), blk = M(0x15171a,.1,.7), pla = col || M(0xe8e2cf,0,.8), hex = col || blk;
        if(kind==='bolt'){ add(new THREE.CylinderGeometry(.95*s,.95*s,.7*s,6), zinc, 0,.55*s,0); add(new THREE.CylinderGeometry(1.3*s,1.3*s,.2*s,24), zinc, 0,.1*s,0); add(new THREE.CylinderGeometry(.42*s,.42*s,3*s,12), zinc, 0,-1.5*s,0); }
        else if(kind==='torx'){ add(new THREE.CylinderGeometry(.85*s,.95*s,.6*s,22), dark, 0,.3*s,0); add(new THREE.CylinderGeometry(.5*s,.5*s,.12*s,6), blk, 0,.62*s,0); add(new THREE.CylinderGeometry(.4*s,.4*s,3*s,12), zinc, 0,-1.5*s,0); }
        else if(kind==='screw'){ add(new THREE.CylinderGeometry(.8*s,.9*s,.45*s,20), zinc, 0,.22*s,0); add(new THREE.BoxGeometry(1.1*s,.1*s,.18*s), blk, 0,.47*s,0); add(new THREE.BoxGeometry(.18*s,.1*s,1.1*s), blk, 0,.47*s,0); add(new THREE.CylinderGeometry(.35*s,.35*s,2.6*s,10), zinc, 0,-1.3*s,0); }
        else if(kind==='nut'){ add(new THREE.CylinderGeometry(1.1*s,1.1*s,1.1*s,6), hex, 0,.55*s,0); add(new THREE.CylinderGeometry(.55*s,.55*s,.2*s,16), M(0x555a62,.8,.4), 0,1.15*s,0); add(new THREE.CylinderGeometry(.4*s,.4*s,3*s,10), zinc, 0,-1.5*s,0); }
        else if(kind==='sensor'){ add(new THREE.CylinderGeometry(1.5*s,1.5*s,.5*s,24), blk, 0,.25*s,0); add(new THREE.TorusGeometry(1.5*s,.2*s,8,24), zinc, 0,.5*s,0).rotation.x = Math.PI/2; add(new THREE.CylinderGeometry(.6*s,.6*s,.1*s,16), M(0x2f3a46,.3,.3), 0,.55*s,0); }
        else if(kind==='badge'){ add(new THREE.BoxGeometry(3.4*s,.45*s,1.9*s), zinc, 0,.22*s,0); add(new THREE.BoxGeometry(2.4*s,.1*s,1.1*s), blk, 0,.47*s,0); }
        else if(kind==='jet'){ add(new THREE.CylinderGeometry(.9*s,1.1*s,.7*s,16), blk, 0,.35*s,0); add(new THREE.SphereGeometry(.55*s,12,8), M(0x9aa3ad,.6,.3), 0,.75*s,0); }
        else if(kind==='lamp'){ add(new THREE.CylinderGeometry(1.7*s,1.7*s,.45*s,24), own(new THREE.MeshStandardMaterial({color:0xff9a1a, emissive:0x6a3300, roughness:.3})), 0,.22*s,0); add(new THREE.TorusGeometry(1.7*s,.15*s,8,24), zinc, 0,.45*s,0).rotation.x = Math.PI/2; }
        else if(kind==='clip'){ add(new THREE.CylinderGeometry(1.25*s,1.25*s,.28*s,24), pla, 0,.14*s,0); add(new THREE.CylinderGeometry(.5*s,.5*s,.45*s,14), M(0xbdb7a4,0,.8), 0,.45*s,0); add(new THREE.CylinderGeometry(.35*s,.55*s,2.4*s,10), pla, 0,-1.2*s,0); }
        else if(kind==='doorhandle'){   // maniglia vera: incavo scuro, impugnatura verniciata ad arco con filetto cromato; size = lunghezza in metri, color = colore dell'auto
          const Lh = s, paint = own(new THREE.MeshStandardMaterial({color:new THREE.Color(sp.color||'#8a9099'), metalness:.45, roughness:.22})), chrome = own(new THREE.MeshStandardMaterial({color:0xdfe4ea, metalness:.9, roughness:.18, emissive:0x333333}));
          add(new THREE.CylinderGeometry(1,1,.003,48), M(0x2a2e34,.3,.55), 0,.004,0).scale.set(Lh*.52, 1, Lh*.17);
          const arc = y=>new THREE.CatmullRomCurve3([V(-Lh/2,.006+y*.3,0), V(-Lh*.34,.02+y,0), V(0,.024+y,0), V(Lh*.34,.02+y,0), V(Lh/2,.006+y*.3,0)]);
          add(new THREE.TubeGeometry(arc(0),40,Lh*.062,14,false), paint).scale.z = 1.3;
          [-1,1].forEach(k=>add(new THREE.SphereGeometry(Lh*.075,18,12), paint, k*Lh/2,.007,0).scale.set(1.2,.7,1.25));
          add(new THREE.TubeGeometry(arc(Lh*.058),40,Lh*.014,8,false), chrome); }
        else if(kind==='lock'){ add(new THREE.CylinderGeometry(s,s*1.1,s*.35,28), M(0xcfd4da,.9,.2), 0,s*.18,0); add(new THREE.CylinderGeometry(s*.62,s*.62,s*.08,24), M(0x50555c,.7,.35), 0,s*.38,0); add(new THREE.BoxGeometry(s*.16,s*.08,s*.8), M(0x08090a,0,.8), 0,.43*s,0); }
        else { add(new THREE.BoxGeometry(2.6*s,1.3*s,1.7*s), blk, 0,.65*s,0); add(new THREE.BoxGeometry(1.3*s,.45*s,.9*s), M(0xff8a1a,0,.6), 0,1.5*s,0); add(new THREE.CylinderGeometry(.28*s,.28*s,3*s,8), blk, 0,.7*s,2.3*s).rotation.x = Math.PI/2; }
        let ring = null;
        if(sp.ring!==false){ ring = new THREE.Mesh(own(new THREE.TorusGeometry(1.9*s,.14*s,8,36)), own(new THREE.MeshBasicMaterial({color:sp.color||0xffd60a, transparent:true, opacity:.95, depthTest:false}))); ring.rotation.x = Math.PI/2; ring.position.y = .4*s; ring.renderOrder = 20; outer.add(ring); }
        outer.position.copy(sp.point); outer.quaternion.setFromUnitVectors(V(0,1,0), ax); if(sp.along){ const xa = V(1,0,0).applyQuaternion(outer.quaternion), al = sp.along.clone().addScaledVector(ax, -sp.along.dot(ax)); if(al.lengthSq()>1e-6){ al.normalize(); let ang = Math.acos(Math.max(-1,Math.min(1,xa.dot(al)))); if(xa.clone().cross(al).dot(ax)<0) ang = -ang; outer.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(ax, ang)); } } scene.add(outer); draw();
        const F = {obj:outer, point:sp.point.toArray(), axis:ax.toArray(), kind, size:s,
          turn(r){ inner.rotation.y = r; draw(); }, lift(d){ inner.position.y = d; draw(); },
          ring(c, on){ if(ring){ ring.visible = on!==false; if(c) ring.material.color.set(c); draw(); } },
          remove(){ scene.remove(outer); draw(); } };
        cleanups.push(()=>{ scene.remove(outer); }); return F; };
      const refit = k=>{ const f2 = Math.max(ext.v*1.12/t, ext.u*1.12/(t*aspect))*(k||o.zoom||1), dn = camera.position.clone().sub(controls.target).normalize();
        controls.target.copy(center); camera.position.copy(center).addScaledVector(dn, Math.max(.8,f2)); controls.update(); draw(); };
      const api2 = {refit, 
        frame:{center, dir, u:U, v:W, ext, size},
        canvas,
        pick(e){ if(api2.extra){ const x = api2.extra(e); if(x) return x; } ray.setFromCamera(ndc(e), camera); return hitInfo(ray.intersectObjects(meshesW,false).find(h=>!clipPl.some(pl=>pl.distanceToPoint(h.point)<-1e-4))); },
        surface(a, b){   // punto della superficie a (a,b) metri dal centro lungo i due assi del pezzo
          const o2 = center.clone().addScaledVector(U,a).addScaledVector(W,b).addScaledVector(dir,3);
          ray.set(o2, dir.clone().negate()); return hitInfo(ray.intersectObjects(meshesW,false).find(h=>!clipPl.some(pl=>pl.distanceToPoint(h.point)<-1e-4)));
        },
        surfaceOf(a, b, pid){   // come surface(), ma cerca il primo punto di un certo pezzo (es. la plancia sotto il vetro)
          const o2 = center.clone().addScaledVector(U,a).addScaledVector(W,b).addScaledVector(dir,3);
          ray.set(o2, dir.clone().negate());
          const idOf = h=>{ for(const id in parts) if(parts[id]===h.object.parent) return id; return null; };
          return hitInfo(ray.intersectObjects(meshesW,false).find(h=>idOf(h)===pid && !clipPl.some(pl=>pl.distanceToPoint(h.point)<-1e-4))); },
        dots(n, color, sizeM){ return mkLayer(n, color, sizeM); },
        /* segni del carteggio: metallo opacizzato con graffi incrociati, restano sul pezzo fino a fine lavoro */
        scratches(max){
          const geo = own(new THREE.BufferGeometry()), pos = new Float32Array(max*18), col = new Float32Array(max*18);   // ogni graffio è un nastrino sottile (due triangoli)
          geo.setAttribute('position', new THREE.BufferAttribute(pos,3)); geo.setAttribute('color', new THREE.BufferAttribute(col,3)); geo.setDrawRange(0,0);
          const mat = own(new THREE.MeshBasicMaterial({vertexColors:true, transparent:true, opacity:.9, depthWrite:false, side:THREE.DoubleSide}));
          const ms = new THREE.Mesh(geo, mat); ms.frustumCulled = false; ms.renderOrder = 40; scene.add(ms); cleanups.push(()=>scene.remove(ms));
          const COL = ['#ffffff','#e1e6ea','#4a5058','#24292f'].map(c=>new THREE.Color(c)); let n = 0;
          return { add(p, nrm, k){
              const t1 = V().crossVectors(nrm, Math.abs(nrm.y)<.9 ? V(0,1,0) : V(1,0,0)).normalize(), t2 = V().crossVectors(nrm, t1);
              for(let s=0;s<(k||1) && n<max;s++){
                const an = (Math.random()<.5 ? -.55 : .55) + (Math.random()-.5)*.5, d = t1.clone().multiplyScalar(Math.cos(an)).addScaledVector(t2, Math.sin(an)), len = .025+Math.random()*.035;
                const w2 = V().crossVectors(nrm, d).normalize().multiplyScalar(.0014);
                const c = p.clone().addScaledVector(nrm, .0055).addScaledVector(t1, (Math.random()-.5)*.035).addScaledVector(t2, (Math.random()-.5)*.035);
                const a = c.clone().addScaledVector(d, -len/2), b = c.addScaledVector(d, len/2), cc = COL[Math.floor(Math.random()*COL.length)];
                [a.clone().add(w2), a.clone().sub(w2), b.clone(), b.clone(), a.clone().sub(w2), b.clone().addScaledVector(w2,.3)].forEach((q,i)=>{ pos.set([q.x,q.y,q.z], n*18+i*3); col.set([cc.r,cc.g,cc.b], n*18+i*3); }); n++; }
              geo.setDrawRange(0, n*6); geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; draw(); } };
        },
        scatter(n, ids, opt){   // punti a caso sulla superficie esterna dei pezzi indicati (auto intera)
          const A = [], cum = []; let tot = 0; const va = V(), vb = V(), vc = V(), e1 = V(), e2 = V(), nn = V();
          ids.forEach(id=>{ const g0 = parts[id]; if(!g0) return; g0.children.forEach(m=>{ if(!m.isMesh) return; m.updateWorldMatrix(true,false); const g = m.geometry, pa = g.attributes.position, ix = g.index, cnt = ix ? ix.count/3 : pa.count/3;
            for(let t=0;t<cnt;t++){ const i0 = ix?ix.getX(t*3):t*3, i1 = ix?ix.getX(t*3+1):t*3+1, i2 = ix?ix.getX(t*3+2):t*3+2;
              va.fromBufferAttribute(pa,i0).applyMatrix4(m.matrixWorld); vb.fromBufferAttribute(pa,i1).applyMatrix4(m.matrixWorld); vc.fromBufferAttribute(pa,i2).applyMatrix4(m.matrixWorld);
              e1.subVectors(vb,va); e2.subVectors(vc,va); nn.crossVectors(e1,e2); const ar = nn.length()/2; if(ar<1e-7) continue; nn.normalize();
              const mid = V().add(va).add(vb).add(vc).multiplyScalar(1/3); { const dd = nn.dot(mid.clone().sub(center)); if(opt && opt.all){ if(dd>0) nn.negate(); } else if(dd<=.04) continue; }   // facce rivolte verso l'interno: escluse (salvo opt.all: abitacolo)
              tot += ar; cum.push(tot); A.push([va.x,va.y,va.z,vb.x,vb.y,vb.z,vc.x,vc.y,vc.z,nn.x,nn.y,nn.z]); } }); });
          const out = []; if(!A.length) return out;
          for(let k=0;k<n;k++){ const r = Math.random()*tot; let lo = 0, hi = cum.length-1; while(lo<hi){ const m2 = (lo+hi)>>1; if(cum[m2]<r) lo = m2+1; else hi = m2; }
            const T = A[lo]; let u = Math.random(), v = Math.random(); if(u+v>1){ u = 1-u; v = 1-v; }
            out.push({point:V(T[0]+u*(T[3]-T[0])+v*(T[6]-T[0]), T[1]+u*(T[4]-T[1])+v*(T[7]-T[1]), T[2]+u*(T[5]-T[2])+v*(T[8]-T[2])), normal:V(T[9],T[10],T[11])}); }
          return out; },
        tint(hex, op){   // vetro ben visibile nella vista di lavoro: azzurro semi-trasparente (si ripristina all'uscita)
          meshesW.forEach(m=>{ if(!m.userData || m.userData.kind!=='glass' || m.parent!==parts[o.part]) return; restore.push([m, m.material]);
            m.material = new THREE.MeshBasicMaterial({color:hex||0x7fd0ff, transparent:true, opacity:op||.45, side:THREE.DoubleSide, depthWrite:false, clippingPlanes:clipPl}); }); draw(); },
        pane(v){   // vetro del pezzo: opacità (0 = tolto). Il tocco continua a funzionare
          meshesW.forEach(m=>{ if(!m.userData || m.userData.kind!=='glass' || !m.parent || m.parent!==parts[o.part]) return; m.visible = v>0; if(v>0 && m.material.isMeshBasicMaterial) m.material.opacity = v; }); restore.length && draw(); },
        lift(dx, dy){   // sposta il vetro vero del pezzo (in pixel sullo schermo)
          const r = canvas.getBoundingClientRect(), k = 2*camera.position.distanceTo(center)*Math.tan(camera.fov*Math.PI/360)/(r.height||1);
          const mv = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0).multiplyScalar(dx*k).add(new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1).multiplyScalar(-dy*k));
          meshesW.forEach(m=>{ if(!m.userData || m.userData.kind!=='glass' || m.parent!==parts[o.part]) return; if(!m.userData.m0){ m.userData.m0 = m.matrix.clone(); cleanups.push(()=>{ m.matrix.copy(m.userData.m0); m.matrixWorldNeedsUpdate = true; delete m.userData.m0; }); }
            m.matrix.copy(m.userData.m0).premultiply(new THREE.Matrix4().makeTranslation(mv.x, mv.y, mv.z)); m.matrixWorldNeedsUpdate = true; }); draw(); },
        /* CRISTALLI: si vede solo la metà dell'auto che serve (davanti o dietro); carrozzeria trasparente con profili spessi, interni pieni e di colore diverso */
        section(rear){
          if(!renderer) return;
          renderer.localClippingEnabled = true;
          const zw = z => fromRef(0,0,z).z, cutZ = rear ? -.12 : -.42;
          const sec = [rear ? new THREE.Plane(V(0,0,-1), zw(cutZ)) : new THREE.Plane(V(0,0,1), -zw(cutZ))];
          const swap = [], hide = [], added = [], own2 = [];
          const COL = {int_seats:0xc8874a, int_dash:0x4f7fb8, int_panels:0x8a909a, int_floor:0x343942};
          for(const id in parts){ if(id===o.part || !parts[id].visible) continue;
            parts[id].children.slice().forEach(m=>{ if(!m.isMesh) return;
              if(id==='int_glass'){ if(m.visible){ m.visible = false; hide.push(m); } return; }
              let mt;
              if(COL[id]!=null) mt = new THREE.MeshStandardMaterial({color:COL[id], roughness:.8, metalness:0, emissive:new THREE.Color(COL[id]).multiplyScalar(.2), side:THREE.DoubleSide, clippingPlanes:sec, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-4});
              else { const k = m.userData && m.userData.kind; mt = new THREE.MeshBasicMaterial({color:k==='wheel' ? 0x222831 : 0x5f9fd6, transparent:true, opacity:k==='wheel' ? .3 : .05, depthWrite:false, side:THREE.FrontSide, clippingPlanes:sec}); }
              swap.push([m, m.material]); own2.push(mt); m.material = mt; }); }
          /* profili spessi: ogni spigolo della carrozzeria diventa un sottile tondino (le linee WebGL sono larghe solo 1 punto) */
          const pos = [], R = .0045, a = V(), b = V(), d = V(), n1 = V(), n2 = V(), mid = V(); let count = 0;
          meshes.forEach(mesh=>{ if(!mesh.userData || mesh.userData.kind!=='body' || count>=60000) return;
            let eg; try{ eg = new THREE.EdgesGeometry(mesh.geometry, 38); }catch(_){ return; }
            const P = eg.attributes.position;
            for(let i=0;i+1<P.count && count<60000;i+=2){
              a.fromBufferAttribute(P,i).applyMatrix4(mesh.matrixWorld); b.fromBufferAttribute(P,i+1).applyMatrix4(mesh.matrixWorld);
              mid.addVectors(a,b).multiplyScalar(.5); if(sec[0].distanceToPoint(mid)<0) continue;
              d.subVectors(b,a); if(d.length()<.007) continue; d.normalize();
              n1.set(0,1,0); if(Math.abs(d.y)>.9) n1.set(1,0,0); n1.cross(d).normalize(); n2.crossVectors(d,n1);
              const ring = [0,1,2].map(k=>{ const an = k*Math.PI*2/3; return n1.clone().multiplyScalar(Math.cos(an)*R).addScaledVector(n2, Math.sin(an)*R); });
              for(let k=0;k<3;k++){ const p = ring[k], q = ring[(k+1)%3];
                pos.push(a.x+p.x,a.y+p.y,a.z+p.z, b.x+p.x,b.y+p.y,b.z+p.z, b.x+q.x,b.y+q.y,b.z+q.z, a.x+p.x,a.y+p.y,a.z+p.z, b.x+q.x,b.y+q.y,b.z+q.z, a.x+q.x,a.y+q.y,a.z+q.z); }
              count++; }
            eg.dispose(); });
          if(pos.length){ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
            const mt = new THREE.MeshBasicMaterial({color:0x9fdcff, side:THREE.DoubleSide, clippingPlanes:sec, transparent:true, opacity:.8}); const lines = new THREE.Mesh(g, mt); lines.frustumCulled = false; scene.add(lines); added.push(lines); own2.push(mt, g); }
          /* inquadratura sulla metà scelta: vetro e abitacolo davanti (o dietro) */
          const frameHalf = ()=>{
          const gb = new THREE.Box3(); parts[o.part].children.forEach(m=>{ if(m.isMesh) gb.union(bounds3(m)); });
          if(!gb.isEmpty()){
            const z0 = rear ? gb.min.z-.25 : zw(cutZ), z1 = rear ? zw(cutZ) : gb.max.z+.25;
            const c = V((gb.min.x+gb.max.x)/2, gb.min.y-.12, (z0+z1)/2 + (rear ? -.3 : .3)), tn = Math.tan(camera.fov*Math.PI/360);
            const dist = Math.max(.95/(tn*aspect), Math.max(.8, (z1-z0)*.5)/tn)*1.2;
            const look = dir.clone().normalize();
            controls.maxDistance = 16; controls.target.copy(c); camera.position.copy(c).addScaledVector(look, dist); controls.update(); }
          draw(); };
          frameHalf(); this.refit = frameHalf;   // il pannello che si apre richiama refit: deve tenere questa inquadratura
          cleanups.push(()=>{ swap.forEach(([m,mt])=>{ m.material = mt; }); hide.forEach(m=>{ m.visible = true; }); added.forEach(l=>scene.remove(l)); own2.forEach(x=>x.dispose()); });
          draw(); },
        /* punti di sedili e cruscotto che si vedono davvero; mentre si stende il telo il dito li tocca attraverso il vetro */
        interior(){
          const list = []; ['int_dash','int_seats'].forEach(id=>{ if(parts[id]) parts[id].children.forEach(m=>{ if(m.isMesh) list.push(m); }); });
          const rc = new THREE.Raycaster();
          const cast = (x, y)=>{ const r = canvas.getBoundingClientRect(); rc.setFromCamera(new THREE.Vector2((x-r.left)/r.width*2-1, -((y-r.top)/r.height*2-1)), camera);
            const h = rc.intersectObjects(list,false)[0]; if(!h) return null; const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); if(n.dot(rc.ray.direction)>0) n.negate();
            let pid = null; for(const id in parts) if(parts[id]===h.object.parent) pid = id; return {point:h.point.clone(), normal:n, part:pid}; };
          camera.updateMatrixWorld();
          return {cast, grid(poly){ const out = [], r = canvas.getBoundingClientRect(), xs = poly.map(p=>p[0]), ys = poly.map(p=>p[1]);
            const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), st = Math.max(7, (x1-x0)/34);
            for(let y=y0;y<=y1;y+=st) for(let x=x0;x<=x1;x+=st){ let inside = false; for(let i=0,j=poly.length-1;i<poly.length;j=i++){ const a = poly[i], b = poly[j]; if((a[1]>y)!==(b[1]>y) && x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]) inside = !inside; }
              if(!inside) continue; const h = cast(x+r.left, y+r.top); if(h) out.push(h); }
            return out; }};
        },
        ghostNear(margin){   // trasparente solo la zona di carrozzeria intorno al pezzo: il resto dell'auto resta pieno
          const bb = new THREE.Box3(); meshesW.forEach(m=>{ if(m.parent!==parts[o.part]) return; const b = bounds3(m); bb.union(b); }); if(bb.isEmpty()) return; bb.expandByScalar(margin==null ? .16 : margin);
          const cut = (mt, inside)=>{ const c = mt.clone(), prev = mt.onBeforeCompile; c.onBeforeCompile = (sh, rd)=>{ if(prev) prev.call(c, sh, rd); sh.uniforms.uGLo = {value:bb.min}; sh.uniforms.uGHi = {value:bb.max};
              sh.vertexShader = 'varying vec3 vGW;\n'+sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vGW = (modelMatrix*vec4(transformed,1.0)).xyz;');
              sh.fragmentShader = 'varying vec3 vGW; uniform vec3 uGLo; uniform vec3 uGHi;\n'+sh.fragmentShader.replace('void main() {', 'void main() {\n bool gIn = all(greaterThan(vGW,uGLo)) && all(lessThan(vGW,uGHi)); if('+(inside ? '!gIn' : 'gIn')+') discard;'); };
            c.customProgramCacheKey = ()=>'near'+(inside?1:0)+(mt.customProgramCacheKey ? mt.customProgramCacheKey() : ''); return c; };
          for(const id in parts){ if(keep.has(id) || !parts[id].visible) continue; parts[id].children.slice().forEach(m=>{ if(!m.isMesh || !bounds3(m).intersectsBox(bb)) return;
            const orig = m.material, solid = cut(orig, false), gh = cut(orig, true); gh.transparent = true; gh.opacity = .16; gh.depthWrite = false; if('transmission' in gh) gh.transmission = 0;
            const twin = new THREE.Mesh(m.geometry, gh); twin.raycast = ()=>{}; twin.renderOrder = 2; m.material = solid; m.add(twin);
            cleanups.push(()=>{ m.remove(twin); m.material = orig; solid.dispose(); gh.dispose(); }); }); }
          draw(); },
        mode(m){ const wk = m!=='orbit'; controls.enabled = !locked || m==='orbit'; controls.enableRotate = !wk; controls.enableZoom = true; controls.enablePan = wk; controls.screenSpacePanning = true;
          controls.touches = wk ? {ONE:-1, TWO:THREE.TOUCH.DOLLY_PAN} : {ONE:THREE.TOUCH.ROTATE, TWO:THREE.TOUCH.DOLLY_ROTATE}; controls.mouseButtons = wk ? {LEFT:-1, MIDDLE:THREE.MOUSE.DOLLY, RIGHT:THREE.MOUSE.PAN} : {LEFT:THREE.MOUSE.ROTATE, MIDDLE:THREE.MOUSE.DOLLY, RIGHT:THREE.MOUSE.PAN}; canvas.style.cursor = wk ? 'crosshair' : 'grab'; },
        zoom(f){ const off = camera.position.clone().sub(controls.target), r = off.length(), r2 = Math.max(controls.minDistance||.2, Math.min(controls.maxDistance||50, r/f)); camera.position.copy(controls.target).addScaledVector(off.normalize(), r2); controls.update(); draw(); },
        lock(b){ locked = !!b; controls.enabled = !locked; },
        pan(dx, dy){ /* dx, dy: frazione dello schermo; sposta il pezzo di lato nella vista */
          const off = camera.position.clone().sub(controls.target), r = off.length(), h = 2*r*Math.tan((camera.fov||45)*Math.PI/360), asp = (camera.aspect||1.6);
          const right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0), up = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1), mv = right.multiplyScalar(-dx*h*asp).add(up.multiplyScalar(dy*h));
          controls.target.add(mv); camera.position.add(mv); camera.updateMatrixWorld(); controls.update && controls.update(); },
        nudge(dt, dp){ const off = camera.position.clone().sub(controls.target), r = off.length(); let th = Math.atan2(off.x, off.z) - dt, ph = Math.acos(Math.max(-1, Math.min(1, off.y/r))) - dp; ph = Math.max(.12, Math.min(Math.PI-.12, ph));
          camera.position.set(controls.target.x + r*Math.sin(ph)*Math.sin(th), controls.target.y + r*Math.cos(ph), controls.target.z + r*Math.sin(ph)*Math.cos(th)); controls.update(); draw(); },
        spin(deg){ const a = deg*Math.PI/180, axis = Math.abs(dir.y)>.9 ? U : V(0,1,0), dist = camera.position.distanceTo(center), off = look.clone().applyAxisAngle(axis, a).multiplyScalar(dist);
          controls.target.copy(center); camera.position.copy(center).add(off); controls.update(); draw(); },
        /* pellicola stesa col dito: una texture (R = pellicola stesa, G = bolle) proiettata sul piano del pezzo */
        film(zi, ids){
          const N = 128, data = new Uint8Array(N*N*4), tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat); tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
          WU.uLayT.value = tex; WU.uLay.value.set(zi,-.12,0,0); WU.uLayC.value.copy(center); WU.uLayU.value.copy(U); WU.uLayW.value.copy(W); WU.uLayE.value.set(Math.max(ext.u,.05), Math.max(ext.v,.05));
          const eu = Math.max(ext.u,.05), ev = Math.max(ext.v,.05), mask = new Uint8Array(N*N);
          const uvOf = p=>{ const d = p.clone().sub(center); return [(d.dot(U)/eu*.5+.5)*N, (d.dot(W)/ev*.5+.5)*N]; };
          api2.scatter(5000, ids||[o.part], {all:true}).filter(q=>!clipPl.some(pl=>pl.distanceToPoint(q.point)<-1e-4)).forEach(q=>{ const [x,y] = uvOf(q.point); for(let j=-1;j<=1;j++) for(let i=-1;i<=1;i++){ const xx = Math.floor(x)+i, yy = Math.floor(y)+j; if(xx>=0&&yy>=0&&xx<N&&yy<N) mask[yy*N+xx] = 1; } });
          let total = 0; for(let i=0;i<N*N;i++){ total += mask[i]; data[i*4] = mask[i] ? 0 : 255; }
          const bub = []; const touch = ()=>{ tex.needsUpdate = true; draw(); }; tex.needsUpdate = true;
          const paintG = ()=>{ for(let i=0;i<N*N;i++) data[i*4+1] = 0;
            bub.forEach(b=>{ if(b.v<=0) return; const rx = b.ru, ry = b.rv; for(let j=Math.max(0,Math.floor(b.y-ry)); j<=Math.min(N-1,Math.ceil(b.y+ry)); j++) for(let i=Math.max(0,Math.floor(b.x-rx)); i<=Math.min(N-1,Math.ceil(b.x+rx)); i++){
              const dx = (i-b.x)/rx, dy = (j-b.y)/ry, d = Math.sqrt(dx*dx+dy*dy); if(d>=1) continue; const h = Math.round(255*b.v*Math.cos(d*Math.PI/2)); if(h>data[(j*N+i)*4+1]) data[(j*N+i)*4+1] = h; } }); };
          const F = {
            lay(p, rW){ const [x,y] = uvOf(p), rx = rW/eu*.5*N, ry = rW/ev*.5*N; let ch = false;
              for(let j=Math.max(0,Math.floor(y-ry)); j<=Math.min(N-1,Math.ceil(y+ry)); j++) for(let i=Math.max(0,Math.floor(x-rx)); i<=Math.min(N-1,Math.ceil(x+rx)); i++){
                const dx = (i-x)/rx, dy = (j-y)/ry; if(dx*dx+dy*dy>1) continue; const k = (j*N+i)*4; if(data[k]<255){ data[k] = 255; ch = true; } }
              if(ch) touch(); },
            bubble(p, rW){ if(bub.length>=140) return; const [x,y] = uvOf(p); bub.push({x, y, ru:Math.max(2.2, rW/eu*.5*N), rv:Math.max(2.2, rW/ev*.5*N), v:1, s:-1}); paintG(); touch(); },
            clean(p, rW, stroke){ const [x,y] = uvOf(p), rx = rW/eu*.5*N, ry = rW/ev*.5*N; let ch = false;
              bub.forEach(b=>{ if(b.v<=0 || b.s===stroke) return; const dx = (b.x-x)/rx, dy = (b.y-y)/ry; if(dx*dx+dy*dy>1.3) return; b.s = stroke; b.v -= .5; ch = true; });
              if(ch){ paintG(); touch(); } return ch; },
            stats(){ let c = 0; for(let i=0;i<N*N;i++) if(mask[i] && data[i*4]>127) c++; return {laid:total? c/total : 1, bubbles:bub.filter(b=>b.v>0).length, made:bub.length, total}; },
            u(p){ const d = p.clone().sub(center); return d.dot(U)/eu*.5+.5; },
            cover(t, flip){ WU.uLay.value.y = t; WU.uLay.value.z = flip ? 1 : 0; draw(); },
            hint(s){ const col = new Array(N).fill(0); let tot = 0; for(let j=0;j<N;j++) for(let i=0;i<N;i++) if(mask[j*N+i]){ col[i]++; tot++; }
              const edge = (rev)=>{ let a = 0; for(let k=0;k<N;k++){ const i = rev ? N-1-k : k; a += col[i]; if(a>=tot*.06) return (k+.5)/N; } return .08; };
              WU.uLayB.value = Math.max(.07, edge(s===2)) + .02; WU.uLay.value.w = s; draw(); },
            reach(rev){ const col = new Array(N).fill(0); let tot = 0; for(let j=0;j<N;j++) for(let i=0;i<N;i++) if(mask[j*N+i]){ col[i]++; tot++; } let a = 0; for(let k=0;k<N;k++){ const i = rev ? N-1-k : k; a += col[i]; if(a>=tot*.94) return (k+.5)/N; } return 1; },
            ends(){ return [center.clone().addScaledVector(U,-eu), center.clone().addScaledVector(U,eu)]; },
            done(){ WU.uLay.value.x = -1; draw(); },
            fill(){ for(let i=0;i<N*N;i++) if(mask[i]) data[i*4] = 255; bub.length = 0; paintG(); touch(); }
          };
          return F; },

        /* ---- smontaggio: pezzo attaccato all'auto, viti vere, vicini trasparenti, distacco finale ---- */
        project(p){ const v = vv(p).clone().project(camera), r = canvas.getBoundingClientRect(); return {x:r.left+(v.x*.5+.5)*r.width, y:r.top+(-v.y*.5+.5)*r.height, behind:v.z>1}; },
        eye(){ return camera.position.toArray(); },
        box(id){ const b = boxes[id]; return b && !b.isEmpty() ? {min:b.min.toArray(), max:b.max.toArray()} : null; },
        az(){ const off = camera.position.clone().sub(controls.target); return Math.atan2(off.x, off.z); },
        verts(){   // campione dei vertici del pezzo (dentro i tagli): punti e normali in coordinate mondo
          if(vtx) return vtx;
          let tot = 0; meshesW.forEach(m=>{ tot += m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count; });
          const st = Math.max(1, Math.floor(tot/60000)), P = [], N = [], a = V(), n = V(), nm = new THREE.Matrix3();
          meshesW.forEach(m=>{ m.updateWorldMatrix(true,false); nm.getNormalMatrix(m.matrixWorld); const g = m.geometry, pa = g.attributes.position, na = g.attributes.normal, ix = g.index, cnt = ix ? ix.count : pa.count;
            for(let i=0;i<cnt;i+=st){ const vi = ix ? ix.getX(i) : i; a.fromBufferAttribute(pa, vi).applyMatrix4(m.matrixWorld);
              if(clipPl.some(pl=>pl.distanceToPoint(a)<-1e-4)) continue;
              if(na) n.fromBufferAttribute(na, vi).applyMatrix3(nm).normalize(); else n.set(0,0,0);
              P.push(a.x,a.y,a.z); N.push(n.x,n.y,n.z); } });
          vtx = {P:new Float32Array(P), N:new Float32Array(N), n:P.length/3}; return vtx; },
        samples(n){   // punti distribuiti in modo uniforme sulla superficie del pezzo (dentro i tagli): anche dove la mesh ha pochi vertici. Sempre uguali
          if(smp) return smp; const T = [], cum = []; let tot = 0; const a = V(), b = V(), c = V(), e1 = V(), e2 = V(), nn = V();
          meshesW.forEach(m=>{ m.updateWorldMatrix(true,false); const g = m.geometry, pa = g.attributes.position, ix = g.index, cnt = ix ? ix.count/3 : pa.count/3;
            for(let t=0;t<cnt;t++){ a.fromBufferAttribute(pa, ix?ix.getX(t*3):t*3).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(pa, ix?ix.getX(t*3+1):t*3+1).applyMatrix4(m.matrixWorld); c.fromBufferAttribute(pa, ix?ix.getX(t*3+2):t*3+2).applyMatrix4(m.matrixWorld);
              nn.crossVectors(e1.subVectors(b,a), e2.subVectors(c,a)); const ar = nn.length()/2; if(ar<1e-8) continue; tot += ar; cum.push(tot); T.push([a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z]); } });
          const P = []; let seed = 7; const rnd = ()=>(seed = (seed*16807)%2147483647)/2147483647, q = V();
          for(let k=0;k<(n||40000) && T.length;k++){ const r = (k+rnd())/(n||40000)*tot; let lo = 0, hi = cum.length-1; while(lo<hi){ const md = (lo+hi)>>1; if(cum[md]<r) lo = md+1; else hi = md; }
            const t = T[lo]; let u = rnd(), v = rnd(); if(u+v>1){ u = 1-u; v = 1-v; }
            q.set(t[0]+u*(t[3]-t[0])+v*(t[6]-t[0]), t[1]+u*(t[4]-t[1])+v*(t[7]-t[1]), t[2]+u*(t[5]-t[2])+v*(t[8]-t[2]));
            if(q.y>.09 && !clipPl.some(pl=>pl.distanceToPoint(q)<-1e-4)) P.push(q.x,q.y,q.z); }
          smp = {P:new Float32Array(P), n:P.length/3}; return smp; },
        bounds(){   // ingombro del pezzo senza gli spuntoni: dal 1% al 99% dei vertici
          if(bnd) return bnd; const D = api2.verts(), lo = V(), hi = V();
          ['x','y','z'].forEach((k,ax)=>{ const arr = []; for(let i=0;i<D.n;i++) arr.push(D.P[i*3+ax]); arr.sort((p,q)=>p-q); lo[k] = arr[Math.floor(arr.length*.01)]||0; hi[k] = arr[Math.floor(arr.length*.99)]||0; });
          bnd = {min:lo.toArray(), max:hi.toArray()}; return bnd; },
        near(P, pref){   // punto del pezzo più vicino a P (se pref: preferisce facce rivolte in quella direzione)
          P = vv(P); pref = pref && vv(pref); const D = api2.verts(); let best = -1, bd = 1e9;
          for(let pass=0; pass<2 && best<0; pass++) for(let i=0;i<D.n;i++){
            if(pass===0 && pref && (D.N[i*3]*pref.x+D.N[i*3+1]*pref.y+D.N[i*3+2]*pref.z) < -.1) continue;
            const dx = D.P[i*3]-P.x, dy = D.P[i*3+1]-P.y, dz = D.P[i*3+2]-P.z, d = dx*dx+dy*dy+dz*dz; if(d<bd){ bd = d; best = i; } }
          if(best<0) return null; return {point:[D.P[best*3],D.P[best*3+1],D.P[best*3+2]], normal:[D.N[best*3],D.N[best*3+1],D.N[best*3+2]]}; },
        clip(on){ clipMats.forEach(mt=>{ mt.clippingPlanes = on ? clipPl : null; mt.needsUpdate = true; }); draw(); },
        ghost(on){   // le parti vicine diventano trasparenti: si vedono viti e attacchi sui bordi del pezzo; il pezzo si taglia netto
          if(o.context) clipMats.forEach(mt=>{ mt.clippingPlanes = on ? clipPl : null; mt.needsUpdate = true; });
          if(on && !ghosted.length){
            for(const id in parts){ if(keep.has(id) || !parts[id].visible) continue; parts[id].children.forEach(m=>{ if(!m.isMesh) return; try{ if(/^(door|rdoor|fender|rear|hood|roof|bumperF|bumperR)(_l)?$/.test(id) && !m.userData._edges && m.geometry.attributes.position.count<30000){ m.userData._edges = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 55), new THREE.LineBasicMaterial({color:0x8fd3ff, transparent:true, opacity:.75, depthWrite:false})); m.userData._edges.renderOrder = 3; m.userData._edges.raycast = ()=>{}; } if(m.userData._edges){ m.add(m.userData._edges); ghostLines.push([m, m.userData._edges]); } }catch(_){} const mt = m.material.clone(); if(m.material.onBeforeCompile){ mt.onBeforeCompile = m.material.onBeforeCompile; } mt.customProgramCacheKey = ()=>'ghost1';
              mt.transparent = true; mt.opacity = .13; mt.depthWrite = false; if('transmission' in mt) mt.transmission = 0; ghosted.push([m, m.material]); m.material = mt; }); }
          } else if(!on){ ghosted.splice(0).forEach(([m,mt])=>{ m.material.dispose(); m.material = mt; }); ghostLines.splice(0).forEach(([m,l])=>{ m.remove(l); try{ l.geometry.dispose(); l.material.dispose(); }catch(_){} delete m.userData._edges; }); }
          draw(); },
        view(dirv, dist, tgt, ms){   // porta la camera a guardare il punto tgt da una direzione
          const to = (tgt ? vv(tgt) : controls.target).clone(), d = vv(dirv).clone().normalize(), from = camera.position.clone(), t0 = controls.target.clone(), end = to.clone().addScaledVector(d, dist), st = performance.now(), T = ms==null ? 500 : ms;
          return new Promise(res=>{ const step = ()=>{ const k = T<=0 ? 1 : Math.min(1, (performance.now()-st)/T), e = k<.5 ? 2*k*k : 1-Math.pow(-2*k+2,2)/2;
            controls.target.lerpVectors(t0, to, e); camera.position.lerpVectors(from, end, e); controls.update(); draw(); if(k<1 && working) setTimeout(step, 16); else res(); }; step(); }); },
        bolt(spec){ return mkFastener({kind:spec.kind, size:spec.size, ring:spec.ring, color:spec.color, point:vv(spec.point), axis:vv(spec.axis), along:spec.along ? vv(spec.along) : null}); },
        shot(w, h){ renderer.render(scene, camera); const c2 = document.createElement('canvas'); c2.width = w||320; c2.height = h||180; const x = c2.getContext('2d'); x.drawImage(canvas, 0, 0, c2.width, c2.height); try{ return c2.toDataURL('image/jpeg', .72); }catch(_){ return ''; } },
        detach(off, ms, rot){   // il pezzo si stacca e si sposta di off (vettore mondo)
          off = vv(off); const T = ms||1500, st = performance.now(), base = clipPl.map(p=>p.constant), ids = [...keep];
          return new Promise(res=>{ const step = ()=>{ const k = Math.min(1, (performance.now()-st)/T), e = k<.5 ? 4*k*k*k : 1-Math.pow(-2*k+2,3)/2;
            ids.forEach(id=>{ if(parts[id]){ parts[id].position.copy(off).multiplyScalar(e); parts[id].rotation.set(0,0,0); } });
            clipPl.forEach((p,i)=>{ p.constant = base[i] - p.normal.dot(off)*e; }); draw(); if(k<1 && working) setTimeout(step, 16); else res(); };
            cleanups.push(()=>{ ids.forEach(id=>{ if(parts[id]) parts[id].position.set(0,0,0); }); clipPl.forEach((p,i)=>{ p.constant = base[i]; }); }); step(); }); },
        redraw: draw,
        exit(){ working && working.exit(); }
      };
      api2.mode('work'); draw();
      return api2;
    }

    return {
      dent(){ applyDent(); applyStucco(); }, paint(){ applyPaint(); draw(); }, wrap:applyWrap, decals:setDecals, snapshot, work,
      stucco:applyStucco, coat:applyCoat, cover, clearCovers, show, home,
      focus, dist(f){ const off = camera.position.clone().sub(controls.target).multiplyScalar(f); camera.position.copy(controls.target).add(off); controls.update(); draw(); }, wreck:applyWreck, lock(){ controls.enabled = false; },
      spinCar(deg){ const off = camera.position.clone().sub(controls.target).applyAxisAngle(V(0,1,0), deg*Math.PI/180); camera.position.copy(controls.target).add(off); controls.update(); draw(); },
      hasPart(id){ try{ if((veh.skip||[]).includes(id)) return false; const t = triangles()[id]; if(!t) return false; const n = t.reduce((a,e)=>a+(e[0].userData.kind==='body' ? e[1].length/3 : 0), 0), any = t.some(e=>e[1].length); if(/^fender(_l)?$/.test(id)) return n>=(veh.id==='black-car' ? 30 : 400) && ['toyota-innova','honda-civic','audi-a3-sedan','black-car'].includes(veh.id);   // gli altri modelli hanno il parafango fuso con il resto della scocca
          if(/^rear(_l)?$/.test(id)) return n>=(veh.id==='black-car' ? 30 : 400) && ['toyota-innova','black-car'].includes(veh.id);
          return any; }catch(_){ return true; } },
      partStat(id){ const T = partTris(id), out = {n:T.length}; if(!T.length) return out; const zs = [], ys = [], xs = []; T.forEach(t=>{ const c = V((t[0]+t[3]+t[6])/3,(t[1]+t[4]+t[7])/3,(t[2]+t[5]+t[8])/3), r = toRef(c); zs.push(r.z); ys.push(r.y); xs.push(r.x); });
          const q = (a,f)=>{ a.sort((x,y)=>x-y); return +a[Math.min(a.length-1, Math.floor(f*a.length))].toFixed(2); }; return {n:T.length, z:[q(zs,.02),q(zs,.5),q(zs,.98)], y:[q(ys,.02),q(ys,.5),q(ys,.98)], x:[q(xs,.02),q(xs,.5),q(xs,.98)]}; },
      wzDebug(){ wrapBuildAttr(); const vis = []; scene.traverse(o=>{ if(o.isMesh && o.geometry.attributes.aWZ){ const a = o.geometry.attributes.aWZ, h = {}; for(let i=0;i<a.count;i++){ const v = a.getX(i); h[v] = (h[v]||0)+1; } vis.push([o.name||o.parent&&o.parent.name, o.visible, o.material&&o.material.name, !!(o.material&&o.material.userData.wrapped), h]); } }); if(window.__vis) return vis; const T = triangles(), out = {}; Object.keys(T).forEach(id=>{ const h = {}; T[id].forEach(([mesh,ids])=>{ const a = mesh.geometry.attributes.aWZ; if(!a||mesh.userData.kind!=='body') return; ids.forEach(i=>{ const v = a.getX(i); h[v] = (h[v]||0)+1; }); }); if(Object.keys(h).length) out[id] = h; }); return out; },
      zoneStats(id){ const t = triangles()[id]||[], o = {}; t.forEach(([m,ids])=>{ const k = m.userData.kind+'|'+(m.material.name||'')+'|'+(m.name||''); o[k] = (o[k]||0)+ids.length/3; }); return o; },
      hiInfo(){ const b = hi && new THREE.Box3().setFromObject(hi); return {parts:!!parts, hiId, has:!!hi, hero, box: b&&!b.isEmpty()?[b.min.toArray().map(x=>+x.toFixed(2)), b.max.toArray().map(x=>+x.toFixed(2))]:null, cam:camera.position.toArray().map(x=>+x.toFixed(2))}; },
      flash(z){ highlight(z); clearTimeout(flashTimer); flashTimer = setTimeout(()=>highlight(null), 450); },
      dispose(){
        gone = true; cancelAnimationFrame(req); cancelAnimationFrame(moveReq); clearTimeout(flashTimer); size.disconnect(); controls.dispose();
        drop(hi); drop(stucco); drop(coatMesh); Object.values(covers).forEach(drop);
        owned.forEach(x=>x.dispose()); env.dispose(); if(floor){ floor.geometry.dispose(); floor.material.dispose(); } sun.dispose();
        renderer.dispose(); renderer.forceContextLoss();
      }
    };
  }

  LAB.viewer3d = { mount, classify, classifyByKind, nameOf, heroPart, heroName, heroList,disposeAll(){ Array.from(live).forEach(h=>h.unmount()); } };
})();
