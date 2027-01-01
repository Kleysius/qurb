{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],view=$('#view'),app=$('#app'),racine=document.documentElement;
const S={tab:'jour',done:11,today:12,pr:[1,0,0,0,0],step:0,qi:0,pick:null,pose:0,mode:'lire',hide:0,playing:-1,voile:0};
const sombre=()=>racine.dataset.look==='dark';

/* ---------- Ornements tracés par calcul ---------- */
const star=(x,y,R)=>{let p='';for(let k=0;k<16;k++){const a=k*Math.PI/8,r=k%2?R*.7654:R;p+=(k?'L':'M')+(x+r*Math.cos(a)).toFixed(1)+' '+(y+r*Math.sin(a)).toFixed(1)}return p+'Z'};
const etoile=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${star(12,12,11)}"/></svg>`;
/* polygone étoilé {n/k} */
const poly=(n,k,R,x=0,y=0,rot=0)=>{let d='';const vu=new Set;for(let s=0;s<n;s++){if(vu.has(s))continue;let i=s,f=1;do{vu.add(i);const a=(i/n)*2*Math.PI-Math.PI/2+rot;d+=(f?'M':'L')+(x+R*Math.cos(a)).toFixed(2)+' '+(y+R*Math.sin(a)).toFixed(2);f=0;i=(i+k)%n}while(i!==s);d+='Z'}return d};
const rosace=n=>`<svg class="ros" viewBox="-100 -100 200 200" aria-hidden="true">${[[n,5,97],[n,4,97],[n,3,97],[n,5,58],[n,4,36]].map(([a,k,r],i)=>`<path class="tr" pathLength="1" style="animation-delay:${i*.18}s" opacity="${[.95,.6,.4,.9,.9][i]}" d="${poly(a,k,r)}"/>`).join('')}<circle r="97.500" opacity=".7"/><circle r="58.500" opacity=".5"/></svg>`;

/* Arche commune à toute l'application : 5 colonnes, 6 rangées, une clef */
const arc=(x,y,w,h,f=1.18)=>{const r=w/2,s=y+r*f;return `M${x} ${y+h}V${s}C${x} ${s-r*.72} ${x+r*.52} ${y+r*.22} ${x+r} ${y}C${x+w-r*.52} ${y+r*.22} ${x+w} ${s-r*.72} ${x+w} ${s}V${y+h}Z`};
const petite=(k,lit,cur)=>{const n=sombre(),P=n?['#0f2a21','#06110d','#173d30','#0a1a14']:['#b39a69','#0a3b2e','#15604b','#06281f'];let on='',off='';
  for(let i=0;i<30;i++){const s=star(18+(i%5)*12,101-Math.floor(i/5)*12,5.9);i<lit?on+=s:off+=s}
  const clef=star(42,29,7)+star(42,29,3.4);lit>30?on+=clef:off+=clef;
  return `<svg viewBox="0 0 84 118" aria-hidden="true"><path d="${arc(1,2,82,114)}" fill="${P[0]}" stroke="${cur?'#ffd98a':n?'#1d4536':'#8f7747'}" stroke-width="${cur?1.8:1}"/><path d="${arc(8,11,68,101)}" fill="${P[1]}"/>${cur?`<path d="${arc(8,11,68,101)}" fill="url(#lg)"/>`:''}<path d="${off}" fill="${P[3]}" stroke="${P[2]}" stroke-width=".8"/><path d="${on}" fill="#ffd27a" stroke="#fff0c6" stroke-width=".6"/></svg>`};
const degrades=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="lg" x2="0" y2="1"><stop offset=".45" stop-color="#ffce6e" stop-opacity="0"/><stop offset="1" stop-color="#ffce6e" stop-opacity=".55"/></linearGradient>
<linearGradient id="or" x2="0" y2="1"><stop stop-color="#ffe9b4"/><stop offset=".5" stop-color="#dca640"/><stop offset="1" stop-color="#9a6a1c"/></linearGradient>
<linearGradient id="pierre" x2="1" y2="1"><stop stop-color="#ead9b4"/><stop offset=".5" stop-color="#cbb283"/><stop offset="1" stop-color="#a98d5b"/></linearGradient>
<linearGradient id="nuit" x2="1" y2="1"><stop stop-color="#1b4638"/><stop offset=".5" stop-color="#0e2a21"/><stop offset="1" stop-color="#071611"/></linearGradient>
<radialGradient id="aube" cx=".5" cy="1" r=".95"><stop stop-color="#fff2cc"/><stop offset=".35" stop-color="#ffc55c"/><stop offset=".75" stop-color="#b9781c" stop-opacity=".7"/><stop offset="1" stop-color="#b9781c" stop-opacity="0"/></radialGradient>
<linearGradient id="bas" x2="0" y2="1"><stop offset=".42" stop-color="#021410" stop-opacity="0"/><stop offset=".72" stop-color="#021410" stop-opacity=".86"/></linearGradient></defs></svg>`;

/* ---------- Scènes ---------- */
let hall=QurbScene.salle($('#salle')),pri=null,enchaine=0;
if(!hall){const c=$('#salle'),d=document.createElement('div');d.id='salle';d.style.cssText='background:#0a4636;display:grid;place-items:start center;padding:8% 6%';d.innerHTML=petite(0,S.done,1).replace('<svg','<svg style="width:84%"');c.replaceWith(d)}
const reglerHall=()=>hall?.regler({faits:S.done,jour:S.done>=S.today?-1:S.today-1,nuit:sombre()?1:0});

/* ---------- Aujourd'hui ---------- */
const PR=['Fajr','Dhuhr','Asr','Maghrib','Isha'],CIEL=[['#31406b','#f0b488'],['#5aa6b8','#f7e7b6'],['#4f8f8d','#f3c86f'],['#5b2f4e','#f08a4b'],['#0a1430','#3c5a78']];
const heure=(i)=>{const y=[62,30,42,66,24][i];return `<svg viewBox="0 0 64 84" aria-hidden="true"><defs><linearGradient id="c${i}" x2="0" y2="1"><stop stop-color="${CIEL[i][0]}"/><stop offset="1" stop-color="${CIEL[i][1]}"/></linearGradient><clipPath id="k${i}"><path d="${arc(7,8,50,70)}"/></clipPath></defs><path d="${arc(1,1,62,82)}" fill="url(#${sombre()?'nuit':'pierre'})"/><path d="${arc(7,8,50,70)}" fill="#08261e"/><g class="lum" clip-path="url(#k${i})"><path d="M0 0h64v84H0z" fill="url(#c${i})"/>${i===4?`<circle cx="32" cy="${y+12}" r="8" fill="#fff3d2"/><path d="${star(20,58,2.5)+star(45,52,2)+star(40,66,1.6)}" fill="#fff"/>`:`<circle cx="32" cy="${y}" r="9" fill="#fff3cf"/>`}</g><path d="${arc(7,8,50,70)}" fill="none" stroke="url(#or)" stroke-width="1.6"/></svg>`};
const fini=()=>S.done>=S.today;
const jour=()=>`<section class="hero"><h2>${fini()?'À demain, si tu veux':'Il est tout proche'}</h2><p class="meta">${fini()?'La séance du jour 12 est terminée.':'Jour 12. Une leçon, un verset, un peu de pratique.'}</p><button class="btn or" data-go="seance">${fini()?'Revoir la séance':'Commencer, 10 minutes'}</button></section>
<div class="nappe"><section class="block"><h3>Tes prières aujourd'hui</h3><div class="pray5">${PR.map((p,i)=>`<button data-pr="${i}" aria-pressed="${!!S.pr[i]}">${heure(i)}${p}</button>`).join('')}</div></section>
<section class="block"><h3>Si tu as encore un moment</h3>
<button class="row" data-go="coran"><span><b>Réviser Al-Fatiha</b><small>Apprise il y a 3 jours</small></span><span class="go">2 min</span></button>
<button class="row" data-go="priere"><span><b>Revoir les gestes d'une raka'a</b><small>Sept positions, en mouvement</small></span><span class="go">3 min</span></button></section><div class="end"></div></div>`;

/* ---------- Séance ---------- */
const Q=[
 {q:'Dans ce verset, comment Allah Se décrit-Il ?',o:['Tout proche','Juge','Créateur'],a:0,w:'Le mot arabe est qarîb, « proche ». Il a la même racine que qurb, la proximité.'},
 {q:"Selon l'explication abrégée, que faut-il pour L'invoquer ?",o:['Une voix forte','Un intermédiaire','Ni l’un ni l’autre'],a:2,w:"Le Mokhtasar précise qu'il n'y a nul besoin d'intermédiaires ni d'élever la voix."}];
const mots=(t,c='')=>t.split(' ').map((w,i)=>`<span class="w ${typeof c==='function'?c(i):c}" style="--i:${i}">${w}</span>`).join(' ');
const ETAPES=[
 ()=>`<div class="dome">${rosace(16)}</div>|lecon|<h2>Il est tout proche</h2><p>Quand on revient vers la foi, on imagine souvent une longue distance à parcourir. Le verset d'aujourd'hui dit l'inverse.</p><p>Des gens s'interrogent sur Allah. La réponse tient en un mot : proche. En arabe, <i>qarîb</i>, de la même racine que <i>qurb</i>, la proximité, qui donne son nom à cette application.</p><p>Le verset relie ensuite deux choses. Allah répond à celui qui L'invoque. En retour, il est demandé de répondre à Son appel et de croire en Lui.</p><p>L'explication abrégée ajoute qu'il n'y a besoin ni d'intermédiaire, ni d'élever la voix.</p><p class="note">Commentaire de Qurb, rédigé avec une IA à partir du verset 2:186 et de son explication abrégée. Le texte source vient juste après.</p>`,
 ()=>`|sombre|<div class="enlu"><p class="ar mots" lang="ar">${mots('وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌۖ أُجِيبُ دَعۡوَةَ ٱلدَّاعِ إِذَا دَعَانِۖ فَلۡيَسۡتَجِيبُواْ لِي وَلۡيُؤۡمِنُواْ بِي لَعَلَّهُمۡ يَرۡشُدُونَ')}</p></div><p>Que ceux de Mes serviteurs qui t’interrogent sur Moi sachent que Je suis tout proche et que J’exauce quiconque M’invoque sincèrement. Qu’ils suivent donc la voie du salut en se soumettant à Mes commandements et en croyant en Moi.</p><p class="cite" style="text-align:left">Coran, Al-Baqara, 2:186. Traduction de Rachid Maach, QuranEnc.com, v1.0.6.</p>`,
 ()=>`|sombre|<h2>À retenir par cœur</h2><p>Al-Ikhlas, premier verset sur quatre. Lis-le à voix haute trois fois, puis cache-le et récite.</p><div class="enlu" style="margin-top:22px"><p class="ar ${S.voile?'':'mots'}" lang="ar" style="font-size:42px;line-height:1.9">${mots('قُلۡ هُوَ ٱللَّهُ أَحَدٌ',S.voile?'hid':'')}</p><p class="ph">${S.voile?'Touche un mot pour le vérifier':'Qoul houwa Llâhou ahad'}</p><p class="fr">Dis : « Allah est la seule et unique divinité.</p></div><p class="cite">Coran, Al-Ikhlas, 112:1. Traduction de Rachid Maach, QuranEnc.com, v1.0.6.</p><button class="btn line" data-veil style="margin-top:18px">${S.voile?'Montrer le verset':'Cacher et réciter'}</button>`,
 ()=>{const q=Q[S.qi],p=S.pick;return `|sombre|<h2>${q.q}</h2><div class="opts">${q.o.map((o,i)=>`<button data-o="${i}" class="${p===null?'':i===q.a?'ok':'no'}" ${p===null?'':'disabled'}>${o}</button>`).join('')}</div>${p===null?'':`<p class="why" role="status"><b>${p===q.a?'Exact.':'Pas tout à fait.'}</b> ${q.w}</p>`}`}];
const sess=()=>{const t=S.step,[deco,cl,b]=ETAPES[t]().split('|');
return `<div class="sess ${cl==='sombre'?'sombre':''}" role="dialog" aria-label="Séance du jour 12">${deco}<div class="bar"><button class="x" data-close aria-label="Fermer la séance"><svg viewBox="0 0 22 22"><path d="M4 4l14 14M18 4L4 18"/></svg></button><div class="steps" aria-hidden="true">${[0,1,2,3].map(i=>etoile.replace('<svg',`<svg class="${i<=t?'on':''}" fill="none"`)).join('')}</div><span class="n">${['Leçon','Verset','Pratique','Question'][t]}</span></div><div class="body ${cl}">${b}</div><div class="foot"><button class="btn ${cl==='sombre'?'or':''}" data-next ${t===3&&S.pick===null?'disabled':''}>${t<3?'Continuer':S.qi<1?'Question suivante':'Terminer'}</button></div></div>`};
const fin=()=>{over(`<div class="fin" role="dialog" aria-label="Séance terminée"><h2>Une lumière de plus</h2><p>Ta douzième journée est terminée.</p><p class="act"><b>À vivre aujourd'hui</b>Prends une minute au calme. Parle à Allah avec tes mots : une chose dont tu Le remercies, une chose que tu Lui demandes.</p><button class="btn or" data-end>Revenir à l'accueil</button></div>`);
 app.classList.add('hall','cine');S.done=Math.max(S.done,12);reglerHall();hall?.fin(11);hall?.jouer();pri?.arreter()};

/* ---------- Prière ---------- */
const B='HadeethEnc.com',P=[
 {n:'Le takbîr',f:'takbir',d:'Debout, lève les mains à hauteur des épaules.',a:'اللَّهُ أَكْبَرُ',p:'Allâhou akbar',t:'Allah est le plus grand',r:`Al-Bukhârî et Muslim, ${B} 3095`},
 {n:'La récitation',f:'debout',d:'Debout, récite Al-Fatiha.',a:'ٱلۡحَمۡدُ لِلَّهِ رَبِّ ٱلۡعَٰلَمِينَ',p:"Al-hamdou lillâhi rabbi l-'âlamîn…",t:'Louange à Allah, Seigneur de la Création',r:'Coran 1:2. La position des mains varie selon les écoles.'},
 {n:"L'inclinaison",f:'ruku',d:'Dos droit, mains sur les genoux.',a:'سُبْحَانَ رَبِّيَ الْعَظِيمِ',p:"Soubhâna rabbiya l-'adhîm",t:"Gloire à mon Seigneur, l'Immense",r:`Muslim, ${B} 3727`},
 {n:'Le redressement',f:'droit',d:'Relève-toi, bien droit.',a:'رَبَّنَا وَلَكَ الْحَمْدُ',p:'Rabbanâ wa laka l-hamd',t:'Notre Seigneur, à Toi la louange',r:`Al-Bukhârî et Muslim, ${B} 3105`},
 {n:'La prosternation',f:'sujud',d:'Front, nez, mains, genoux et pieds au sol.',a:'سُبْحَانَ رَبِّيَ الأَعْلَى',p:"Soubhâna rabbiya l-a'lâ",t:'Gloire à mon Seigneur, le Très-Haut',r:`Muslim, ${B} 3727`},
 {n:"L'assise",f:'assis',d:'Assieds-toi un instant, calmement.',a:'رَبِّ اغْفِرْ لِي',p:'Rabbi ghfir lî',t:'Seigneur, pardonne-moi',r:`Abû Dâwud, An-Nassâ’î, ${B} 65104`},
 {n:'Seconde prosternation',f:'sujud',d:'Comme la première. La raka’a est complète.',a:'سُبْحَانَ رَبِّيَ الأَعْلَى',p:"Soubhâna rabbiya l-a'lâ",t:'Gloire à mon Seigneur, le Très-Haut',r:`Muslim, ${B} 3727`}];
const texte=()=>{const p=P[S.pose];return `<h3>${p.n}</h3><p class="do">${p.d}</p><p class="ar say" lang="ar">${p.a}</p><p class="ph">${p.p}</p><p>${p.t}</p><p class="ref">Paroles : ${p.r}</p>`};
const fil=()=>P.map((p,i)=>`<button data-vers="${i}" class="${i<S.pose?'vu':''}" ${i===S.pose?'aria-current="step"':''} aria-label="${p.n}">${etoile}</button>`).join('');
const priere=()=>`<section class="scene"><canvas id="figure" role="img" aria-label="Figure sans visage montrant la position"></canvas><div class="t"><h2>Une raka'a, pas à pas</h2></div><span class="aide">Glisse pour tourner autour</span></section>
<div class="fil" id="fil">${fil()}</div><section class="pz" id="pz" aria-live="polite">${texte()}</section>
<div class="nav2"><button class="btn line" data-auto>${enchaine?'Pause':'Enchaîner'}</button><button class="btn" data-suite>Suivant</button></div>`;
const versPose=i=>{S.pose=(i+7)%7;pri?.pose(P[S.pose].f);$('#pz').innerHTML=texte();$('#fil').innerHTML=fil()};
const pause=()=>{clearInterval(enchaine);enchaine=0;const b=$('[data-auto]');if(b)b.textContent='Enchaîner'};

/* ---------- Coran ---------- */
const F=[
['بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ','Bismi Llâhi r-rahmâni r-rahîm','Au nom d’Allah, le Tout Miséricordieux, le Très Miséricordieux.'],
['ٱلۡحَمۡدُ لِلَّهِ رَبِّ ٱلۡعَٰلَمِينَ',"Al-hamdou lillâhi rabbi l-'âlamîn",'Louange à Allah, Seigneur de la Création,'],
['ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ','Ar-rahmâni r-rahîm','le Tout Miséricordieux, le Très Miséricordieux,'],
['مَٰلِكِ يَوۡمِ ٱلدِّينِ','Mâliki yawmi d-dîn','Maître souverain du Jour de la rétribution.'],
['إِيَّاكَ نَعۡبُدُ وَإِيَّاكَ نَسۡتَعِينُ',"Iyyâka na'boudou wa iyyâka nasta'în",'C’est Toi seul que nous adorons et de Toi seul que nous implorons aide.'],
['ٱهۡدِنَا ٱلصِّرَٰطَ ٱلۡمُسۡتَقِيمَ','Ihdina s-sirâta l-moustaqîm','Guide-nous dans le droit chemin,'],
['صِرَٰطَ ٱلَّذِينَ أَنۡعَمۡتَ عَلَيۡهِمۡ غَيۡرِ ٱلۡمَغۡضُوبِ عَلَيۡهِمۡ وَلَا ٱلضَّآلِّينَ',"Sirâta l-ladhîna an'amta 'alayhim, ghayri l-maghdoûbi 'alayhim wa la d-dâllîn",'chemin de ceux que Tu as comblés de Tes grâces, non celui des réprouvés, ni celui des égarés.']];
let timer=0;
const coran=()=>{const m=S.mode==='mem';return `<header class="unwan"><div class="cart"><p class="nom" lang="ar">الفاتحة</p><h2>Al-Fatiha</h2><p>L'ouverture, 7 versets</p></div></header>
<div class="seg"><button data-mode="lire" aria-pressed="${!m}">Lire</button><button data-mode="mem" aria-pressed="${m}">Mémoriser</button></div>
${m?`<div class="seg">${['Tout voir','Un sur deux','Tout cacher'].map((t,i)=>`<button data-hide="${i}" aria-pressed="${S.hide===i}">${t}</button>`).join('')}</div><p class="note" style="padding:10px 22px 0">Récite, puis touche un mot caché pour vérifier.</p>`:''}
<div class="${S.playing>=0?'lit':''}">${F.map((v,i)=>`<article class="verse ${S.playing===i?'on':''}"><div class="tete"><span class="rosn">${etoile}${'٠١٢٣٤٥٦٧'[i+1]}</span><p class="ar" lang="ar">${mots(v[0],k=>m&&(S.hide===2||S.hide===1&&k%2)?'hid':'')}</p></div>${m&&S.hide?'':`<p class="ph">${v[1]}</p>`}<p class="fr">${v[2]}</p></article>`).join('')}</div>
<p class="note" style="padding:16px 22px 22px">Traduction de Rachid Maach, QuranEnc.com, v1.0.6. La phonétique est une aide approximative : l'audio fait foi.</p>`};
const player=()=>`<div class="play" id="player"><button data-play aria-label="${S.playing<0?'Écouter':'Arrêter'}"><svg viewBox="0 0 20 20">${S.playing<0?'<path d="M5 2l13 8-13 8z"/>':'<path d="M4 3h4v14H4zM12 3h4v14h-4z"/>'}</svg></button><span>Mahmoud Al-Husary<small>${S.playing<0?'Verset par verset':'Verset '+(S.playing+1)+' sur 7'}</small></span></div>`;
const stop=()=>{clearInterval(timer);S.playing=-1};

/* ---------- Explorer ---------- */
/* Lune réelle : phase calculée depuis la nouvelle lune du 6 janvier 2000 */
const phase=()=>{const j=(Date.now()-Date.UTC(2000,0,6,18,14))/864e5/29.530588853;return j-Math.floor(j)};
const lune=c=>{const n=312,x=c.getContext('2d'),im=x.createImageData(n,n);c.width=c.height=n;const f=phase()*2*Math.PI,lx=Math.sin(f),lz=-Math.cos(f);
 const h=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)},vn=(a,b)=>{const i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,U=u*u*(3-2*u),V=v*v*(3-2*v);return (h(i,j)*(1-U)+h(i+1,j)*U)*(1-V)+(h(i,j+1)*(1-U)+h(i+1,j+1)*U)*V},fb=(a,b)=>vn(a,b)*.5+vn(a*2.1+5,b*2.1)*.27+vn(a*4.3,b*4.3+9)*.15+vn(a*9,b*9)*.08;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=(i+.5)/n*2-1,v=(j+.5)/n*2-1,r=u*u+v*v,k=(j*n+i)*4;if(r>1)continue;const z=Math.sqrt(1-r),sx=u/(1+z*.5),sy=v/(1+z*.5);
  const mer=Math.min(1,Math.max(0,(fb(sx*3+7,sy*3+2)-.42)*5)),gr=fb(sx*16,sy*16),d=Math.max(0,Math.min(1,(u*lx+z*lz)*2.2+(gr-.5)*.25)),a=(.055+d*(.98-mer*.34))*(.78+gr*.42),bord=Math.min(1,(1-Math.sqrt(r))*n/3);
  im.data[k]=255*a;im.data[k+1]=244*a;im.data[k+2]=216*a;im.data[k+3]=255*bord}x.putImageData(im,0,0)};
/* Chaque porte a sa propre géométrie */
const PORTES=[['Invocations','Triste, en voyage, avant de dormir',8,3,'#0c5b45','#04261d'],['Le Prophète ﷺ','Sa vie, son caractère, ses habitudes',16,7,'#8a611c','#2c1b04'],['Se purifier','Woudou, ghusl, règles de pureté',10,3,'#17737a','#04282d'],['Les prophètes','D’Adam à Muhammad ﷺ',12,5,'#15604b','#052018'],['Le cœur','Patience, gratitude, pardon',6,2,'#7a3b2a','#260d07'],['Jeûner','Lundi, jeudi, jours blancs',14,5,'#2d4468','#0a1324']];
const porte=([n,s,a,k,c1,c2],i)=>{const q=Math.PI*0;let m='';for(let y=0;y<5;y++)for(let x=0;x<3;x++)m+=poly(a,k,39,65+x*78,92+y*78,q)+poly(a,Math.max(2,k-1),22,65+x*78,92+y*78,Math.PI/a)+poly(4,1,15,104+x*78,131+y*78);
 return `<button class="porte" data-nop><svg viewBox="0 0 286 420" aria-hidden="true"><defs><clipPath id="p${i}"><path d="${arc(38,40,210,362)}"/></clipPath><radialGradient id="g${i}" cx=".5" cy=".36" r=".75"><stop stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>
 <path d="M4 4h278v412H4z" fill="url(#${sombre()?'nuit':'pierre'})"/><path d="M12 12h262v404H12z" fill="none" stroke="url(#or)" stroke-width="1.6"/>
 <path d="${[0,1,2,3,4,5,6,7,8,9,10,11].map(v=>star(28+v*21,27,8)).join('')+star(28,48,8)+star(259,48,8)+star(28,69,8)+star(259,69,8)+star(49,48,8)+star(238,48,8)}" fill="${sombre()?'#0f4a39':'#0c5b45'}" stroke="url(#or)" stroke-width=".8"/>
 <path d="${arc(24,26,238,390)}" fill="url(#${sombre()?'nuit':'pierre'})" stroke="url(#or)" stroke-width="2"/><path d="${arc(38,40,210,376)}" fill="url(#g${i})"/>
 <g clip-path="url(#p${i})"><path d="M38 40h210v376H38z" fill="url(#aube)" opacity=".5" transform="translate(0 -40)"/><path d="${m}" fill="none" stroke="#000" stroke-opacity=".45" stroke-width="2.6" transform="translate(1 2)"/><path d="${m}" fill="none" stroke="url(#or)" stroke-width="1.15"/><path d="M38 40h210v376H38z" fill="url(#bas)"/></g>
 <path d="${arc(38,40,210,376)}" fill="none" stroke="#ffe3a3" stroke-width="1.4"/></svg><span><b>${n}</b><small>${s}</small></span></button>`};
const nuits=()=>Math.round((Date.UTC(2027,1,8)-Date.now())/864e5);
const hegire=()=>{try{return new Intl.DateTimeFormat('fr-FR-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'}).format(new Date).replace(/\s*(AH|ère.*)$/,'')}catch{return ''}};
const explorer=()=>{const n=nuits();return `<section class="lune"><canvas id="lune" role="img" aria-label="La lune de ce soir"></canvas><h2>${n>0?`Ramadan dans ${n} nuits`:'Ramadan'}</h2><p>Vers le 8 février, selon les annonces. La lune est celle de ce soir, ${hegire()}.</p><button data-nop>Préparer Ramadan</button></section>
<section class="block" style="padding-bottom:10px"><h3>Pousse une porte</h3></section><div class="portes" id="portes" tabindex="0" aria-label="Rubriques, à faire défiler">${PORTES.map(porte).join('')}</div>
<section class="block" style="padding-top:0"><h3>À venir</h3>${['Lire l’arabe','Examens et certificats symboliques'].map(r=>`<div class="row"><span class="note" style="font-size:16px">${r}</span></div>`).join('')}</section><div class="end"></div>`};
const pivoter=()=>{const c=$('#portes');if(!c)return;const m=c.scrollLeft+c.clientWidth/2;for(const p of c.children){const d=Math.max(-1,Math.min(1,(p.offsetLeft+p.offsetWidth/2-m)/300));p.style.transform=`rotateY(${-d*34}deg) scale(${1-Math.abs(d)*.09})`}};

/* ---------- Moi ---------- */
const ET=['Revenir','Prier','Coran','Prophète','Exemple','Prophètes','Le cœur','Caractère','Jeûne','Invoquer','Quotidien','Continuer'];
const moi=()=>`<section class="facade"><h2>${S.done} lumières</h2><p>365 journées, douze arches. Aucune date limite.</p>${[0,4,8].map(e=>`<div class="etage">${ET.slice(e,e+4).map((n,k)=>`<figure>${petite(e+k,e+k?0:S.done,e+k===0)}${n}</figure>`).join('')}</div>`).join('')}</section>
<section class="block"><h3>Ce que tu as appris</h3><div class="row"><span>Sourates par cœur</span><b>2</b></div><div class="row"><span>Versets mémorisés</span><b>11</b></div><div class="row"><span>Hadiths étudiés</span><b>5</b></div></section>
<section class="block"><h3>À toi seul</h3><button class="row" data-nop><span><b>Journal</b><small>Reste sur ton téléphone</small></span></button><button class="row" data-nop><span><b>Sauvegarder ma progression</b><small>Un fichier, protégé par mot de passe</small></span></button><button class="row" data-look><span><b>Apparence</b></span><span class="go">${sombre()?'Sombre':'Clair'}</span></button></section><div class="end"></div>`;

/* ---------- Navigation ---------- */
const T=[['jour',"Aujourd'hui",`<path d="${star(12,12,10.5)}"/>`],['priere','Prière','<path d="M4 21V11c0-4 5-5.500 8-9 3 3.500 8 5 8 9v10zM9 21v-6c0-1.500 1.800-2 3-3.500 1.200 1.500 3 2 3 3.500v6"/>'],['coran','Coran','<path d="M12 6C9.500 4 6 3.500 2.500 4v14c3.500-.5 7 0 9.500 2 2.500-2 6-2.500 9.500-2V4C18 3.500 14.500 4 12 6zM12 6v14"/>'],['explorer','Explorer','<circle cx="12" cy="12" r="9.500"/><path d="M15.800 8.200l-2.300 5.300-5.300 2.300 2.300-5.300z"/>'],['moi','Moi','<circle cx="12" cy="8" r="4.500"/><path d="M3.500 21c.8-4.500 4.200-6.500 8.500-6.500s7.700 2 8.500 6.500z"/>']];
const V={jour,priere,coran,explorer,moi};
const scenes=()=>{const cine=app.classList.contains('cine'),j=S.tab==='jour'&&!$('.sess');app.classList.toggle('hall',j||cine);
 if(hall)(j&&view.scrollTop<view.clientHeight||cine)?hall.jouer():hall.arreter();
 if(S.tab==='priere'){if(!pri){const c=$('#figure');pri=QurbScene.priere(c);if(!pri)c.replaceWith(document.createElement('div'));else{pri.etat.nuit=sombre()?1:0;pri.pose(P[S.pose].f)}}pri?.jouer()}else{pri?.arreter();pri=null}};
const draw=top=>{const y=view.scrollTop;pri?.arreter();pri=null;view.innerHTML=V[S.tab]();view.scrollTop=top?0:y;$('#player')?.remove();if(S.tab==='coran')view.insertAdjacentHTML('afterend',player());
 $('#tabs').innerHTML=T.map(t=>`<button data-go="${t[0]}" ${t[0]===S.tab?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${t[2]}</svg>${t[1]}</button>`).join('');
 if(S.tab==='explorer'){lune($('#lune'));$('#portes').addEventListener('scroll',pivoter,{passive:true});pivoter()}
 reglerHall();scenes()};
const over=h=>{$$('.sess,.fin').forEach(e=>e.remove());app.classList.remove('cine');if(h)app.insertAdjacentHTML('beforeend',h)};
const seance=anime=>{over(sess());if(!anime)$('.sess').classList.add('fix');setTimeout(scenes,anime?800:0)};
const go=t=>{if(t!=='coran')stop();pause();if(t==='seance'){Object.assign(S,{step:0,qi:0,pick:null,voile:0});seance(true);return}over();const m=S.tab!==t;S.tab=t;draw(true);if(t==='jour'&&m)hall?.entree()};

$('#tour').innerHTML=[['jour','La salle, qui se remplit de lumière'],['seance','La séance du jour, jusqu’à la fin'],['priere','La prière, en mouvement'],['coran','Al-Fatiha, lire et mémoriser'],['explorer','Les portes et la lune de ce soir'],['moi','L’année en douze arches'],['look','Passer du jour à la nuit']].map(r=>`<li><button ${r[0]==='look'?'data-look':`data-go="${r[0]}"`}>${r[1]}</button></li>`).join('');
document.body.insertAdjacentHTML('afterbegin',degrades);

view.addEventListener('scroll',()=>{if(S.tab!=='jour')return;const c=$('#salle');if(c)c.style.transform=`translateY(${-view.scrollTop*.45}px)`;scenes()},{passive:true});
document.addEventListener('click',e=>{const b=e.target.closest('button,.w');if(!b)return;const d=b.dataset;
 if(d.go)go(d.go);
 else if('look' in d){racine.dataset.look=sombre()?'light':'dark';const o=$('.sess,.fin');if(o)reglerHall();else draw()}
 else if(d.pr){S.pr[d.pr]^=1;b.setAttribute('aria-pressed',!!S.pr[d.pr])}
 else if('close' in d){over();scenes()}
 else if(d.o){S.pick=+d.o;seance()}
 else if('veil' in d){S.voile^=1;seance()}
 else if('next' in d){if(S.step<3){S.step++;S.voile=0;seance()}else if(S.qi<1){S.qi++;S.pick=null;seance()}else fin()}
 else if('end' in d){over();hall?.regler({mode:'repos'});S.tab='jour';draw(true)}
 else if(d.vers){pause();versPose(+d.vers)}
 else if('suite' in d){pause();versPose(S.pose+1)}
 else if('auto' in d){if(enchaine)pause();else{b.textContent='Pause';versPose(S.pose+1);enchaine=setInterval(()=>versPose(S.pose+1),3600)}}
 else if(d.mode){stop();S.mode=d.mode;S.hide=d.mode==='mem'?1:0;draw()}
 else if(d.hide){S.hide=+d.hide;draw()}
 else if(b.classList.contains('hid'))b.classList.remove('hid');
 else if('nop' in d){$('.toast')?.remove();app.insertAdjacentHTML('beforeend','<p class="toast" role="status">Cet écran n’est pas encore dessiné dans la maquette.</p>');const t=$('.toast');setTimeout(()=>t.remove(),2200)}
 else if('play' in d){if(S.playing>=0){stop();draw()}else{const suivant=()=>{if(++S.playing>6)stop();draw();$('.verse.on')?.scrollIntoView({block:'center',behavior:'smooth'})};suivant();timer=setInterval(suivant,3400)}}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){over();draw()}});
draw(true);hall?.entree();
}
