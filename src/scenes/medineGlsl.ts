import { COMMUN } from './glsl.ts'

/* Évocation de la mosquée du Prophète, vue du sud, à l'échelle : 1 unité = 1 mètre.
   +x : est. +z : sud, côté de la place. Proportions estimées d'après des photos. Ni tombe, ni personnage, ni écriture. */
export const MEDINE = COMMUN + `
uniform vec3 CO,CT;uniform float FO;
const vec3 DO=vec3(0,0,-18),MI=vec3(16.5,0,-4.5);
const float S=25.5,AX=7.,G=21.5,Z0=27.;
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float cy(float r,float y,float w,float a,float b){vec2 d=vec2(r-w,abs(y-(a+b)*.5)-(b-a)*.5);return min(max(d.x,d.y),0.)+length(max(d,0.));}
/* console évasée : rayon w en bas, v en haut */
float ev(float r,float y,float w,float v,float a,float b){return max((r-mix(w,v,smoothstep(a,b,y)))*.72,abs(y-(a+b)*.5)-(b-a)*.5);}
float oc(vec2 p){p=abs(p);return max(max(p.x,p.y),(p.x+p.y)*.7071);}
vec2 mini(vec2 a,vec2 b){return a.x<b.x?a:b;}
/* arcade de la façade : négatif dans l'ouverture */
float arcade(vec2 p){p.x=abs(fract(p.x/5.3)-.5)*5.3;float y=p.y-5.1;return y>0.?length(vec2(p.x+.5,y))-2.3:p.x-1.8;}
/* place dans la corolle la plus proche */
vec2 corolle(vec3 p){vec2 q=vec2(abs(p.x-AX)-G,p.z-Z0);return q-clamp(floor(q/S+.5),vec2(0),vec2(3,2))*S;}
vec2 carte(vec3 p){
  vec2 r;
  /* façade à arcades, mur haut, toit */
  float f=bx(p-vec3(-31,4.7,-3),vec3(53,4.7,3));
  if(f<3.)f=max(f,-max(arcade(p.xy),max(-p.z-1.5,.7-p.y)));r=vec2(f,1.);
  float m=bx(p-vec3(-31,7.4,-6.6),vec3(53,7.4,.6));m=min(m,bx(p-vec3(21.4,7.4,-44),vec3(.6,7.4,38)));
  if(m<2.){vec3 c=p-vec3(0,15.1,-6.6);c.x-=1.15*clamp(floor(c.x/1.15+.5),-73.,18.);m=min(m,max(oc(c.xy*vec2(1.,.8))-.36,abs(c.z)-.22));}
  r=mini(r,vec2(m,1.));
  r=mini(r,vec2(min(bx(p-vec3(-31,6.2,-45),vec3(52.4,6.2,38)),bx(p-vec3(-10,6.8,-165),vec3(105,6.8,80))),9.));
  /* petites coupoles du toit */
  {vec3 c=p-vec3(-20,12.2,-13);c.x-=7.*clamp(floor(c.x/7.+.5),-8.,0.);c.z+=7.5*clamp(floor(-c.z/7.5+.5),0.,3.);r=mini(r,vec2(min(length(c-vec3(0,.5,0))-2.1,cy(length(c.xz),c.y,2.25,0.,.8)),4.));}
  /* coupole argentée voisine */
  {vec3 c=p-vec3(-13.6,0,-12.6);float l=length(c.xz);r=mini(r,vec2(max(length(c-vec3(0,15.6,0))-3.7,15.6-c.y),4.));r=mini(r,vec2(cy(l,c.y,3.8,12.,15.7),2.));r=mini(r,vec2(cy(l,c.y,.09,19.,20.6),5.));}
  /* Dôme vert */
  {vec3 c=p-DO;float l=length(c.xz),b=length(vec2(max(l-8.6,0.),max(c.y-34.,0.)));
    if(b>3.)r=mini(r,vec2(b-1.,2.));
    else{float o=oc(c.xz);r=mini(r,vec2(max((o-8.9+max(c.y-15.6,0.)*.42)*.85,abs(c.y-15.)-3.),2.));
      float d=cy(l,c.y,7.35,17.7,21.3);d=min(d,cy(l,c.y,7.85,17.6,18.25)-.08);d=min(d,cy(l,c.y,7.5,20.9,21.25)-.07);
      float y=c.y-21.2;float g=max(length(vec2(l+2.1,y*.985))-9.3,-y);g=min(g,max((l-.9*exp(-(y-8.2)*1.5))*.6,max(8.2-y,y-10.2)));r=mini(r,vec2(min(d,g)*.94,3.));
      float h=cy(l,c.y,.10,30.,33.7);h=min(h,length(c-vec3(0,30.9,0))-.42);h=min(h,length(c-vec3(0,31.8,0))-.30);h=min(h,length(c-vec3(0,32.5,0))-.20);r=mini(r,vec2(h,5.));}}
  /* minaret voisin : carré, puis rond, trois balcons */
  {vec3 c=p-MI;float b=length(vec2(max(length(c.xz)-4.2,0.),max(c.y-51.,0.)));
    if(b>2.)r=mini(r,vec2(b-.6,6.));
    else{float y=c.y,l=length(c.xz),q=max(abs(c.x),abs(c.z)),o=oc(c.xz);
      float d=max(q-2.75,y-26.4);d=max(d,-max(max(abs(min(abs(c.x),abs(c.z)))-.62,abs(y-21.)-2.6),2.35-q));
      d=min(d,ev(q,y,2.75,3.55,25.6,27.6));d=min(d,max(abs(q-3.42)-.10,abs(y-28.15)-.6));
      d=min(d,cy(o,y,2.05,27.,34.6));d=min(d,ev(o,y,2.05,2.75,34.2,36.));d=min(d,max(abs(o-2.66)-.06,abs(y-36.4)-.45));
      d=min(d,cy(o,y,1.62,36.,39.8));d=min(d,ev(o,y,1.62,2.25,39.4,41.));d=min(d,max(abs(o-2.18)-.05,abs(y-41.4)-.42));
      d=min(d,cy(l,y,1.18,41.,43.6));d=min(d,ev(l,y,1.18,1.55,43.1,44.));d=min(d,max((l-1.25*sqrt(sat(1.-max(y-44.8,0.)/2.7)))*.7,abs(y-45.7)-1.75));
      r=mini(r,vec2(d*.92,6.));
      float h=cy(l,y,.08,47.,50.8);h=min(h,length(c-vec3(0,48.1,0))-.36);h=min(h,length(c-vec3(0,49.,0))-.24);r=mini(r,vec2(h,5.));}}
  /* parasols en corolle */
  {float b=max(max(p.y-15.2,12.-p.z),0.);if(b>1.5)r=mini(r,vec2(b,7.));
    else{vec2 q=corolle(p);float l=length(q),e=exp(-l*.27),h=9.1+5.3*(1.-e),a=max(abs(q.x),abs(q.y)),w=min(abs(q.x),abs(q.y));
      float s=.5-.5*cos(w*1.0134);float bo=max((a-12.5+.8*(1.-s))*.86,(abs(q.x)+abs(q.y))*.7071-15.4);
      r=mini(r,vec2(max((abs(p.y-h)-.06)/sqrt(1.+2.05*e*e),bo)*.9,7.));
      float c=cy(l,p.y,.48,0.,9.6);c=min(c,cy(l,p.y,.78,0.,1.3)-.05);c=min(c,ev(l,p.y,.55,1.05,6.1,7.9));r=mini(r,vec2(c,8.));}}
  return r;}
vec3 soleil(){return normalize(mix(vec3(-.66,.46,.62),vec3(-.35,.70,.62),N));}
vec3 brume(){return mix(vec3(.52,.28,.19),vec3(.040,.075,.085),N);}
vec3 ciel(vec3 d){
  float y=max(d.y,0.),o=sat(.5-d.x*.75);
  vec3 j=mix(mix(vec3(.62,.27,.20),vec3(1.35,.50,.12),o),mix(vec3(.19,.20,.28),vec3(.42,.27,.23),o),smoothstep(0.,.20,y));j=mix(j,vec3(.045,.145,.200),smoothstep(.12,.55,y));
  float nu=fbm(vec2(d.x*2.2,d.y*9.)/(d.y+.55)*2.+T*.006);j=mix(j,mix(vec3(.82,.42,.34),vec3(1.15,.60,.28),o),smoothstep(.46,.80,nu)*.60*sat(y*7.)*smoothstep(.62,.25,y));
  vec3 n=mix(vec3(.035,.085,.095),vec3(.004,.014,.024),pow(sat(y*1.9),.5));
  vec2 g=vec2(atan(d.x,-d.z)*34.,d.y*48.);vec2 i=floor(g);float e=h1(i);vec2 p=fract(g)-.5-(vec2(h1(i+3.),h1(i+8.))-.5)*.6;
  n+=vec3(.9,.95,1.)*step(.86,e)*smoothstep(.075,.0,length(p))*(.35+.65*sin(T*(.5+e)+e*50.)*sin(T*.3+e*9.))*sat(y*5.-.7);
  return mix(j,n,N);}
/* minaret lointain, dressé face à l'œil : rayon selon la hauteur */
void tour(inout vec3 c,vec3 ro,vec3 rd,vec2 o,float H,float vert){
  vec2 v=o-ro.xz;float di=length(v);v/=di;float t=di/dot(rd.xz,v);if(t<0.)return;vec3 p=ro+rd*t;float u=dot(p.xz-o,vec2(-v.y,v.x)),y=p.y/H;if(y>1.||abs(u)>7.)return;
  float w=y<.27?.042:y<.50?.032:y<.70?.024:y<.82?.018:y<.86?.021:.021*sqrt(sat((.93-y)/.07));
  vec4 bq=vec4(.27,.50,.70,.82)-y;vec4 bz=smoothstep(vec4(.040),vec4(.004),bq)*step(vec4(-.012),bq);w+=dot(bz,vec4(.012,.011,.009,.005));
  if(vert>.5)w=y>.66?.030*(1.-(y-.66)/.28):w;w=max(w,.0022);w*=H;
  float m=smoothstep(.22,-.22,abs(u)-w);float om=.52+.48*sat(.5-u/max(w,.3)*.55);
  float ch=step(.30,y)*step(y,.46)*smoothstep(.2,.5,abs(fract(y*H*.55+abs(fract(u*.5)-.5)*1.2)-.5));
  vec3 k=mix(vec3(.92,.63,.43)*om,vec3(.16,.20,.18)*om+vec3(1.,.80,.50)*(.55*exp(-abs(y-.30)*26.)+.50*exp(-abs(y-.53)*28.)+.45*exp(-abs(y-.73)*30.))+vec3(.16,.22,.17)*exp(-y*3.),N);k*=1.-.22*ch;
  if(vert>.5&&y>.66)k=mix(vec3(.05,.17,.10)*om*1.3,vec3(.02,.10,.06),N);if(y>.94)k=mix(vec3(.9,.6,.25),vec3(.5,.36,.15),N);
  c=mix(c,mix(k,brume(),sat(di/620.)*mix(.55,.50,N)),m);}
vec3 lointain(vec3 c,vec3 ro,vec3 rd){
  if(rd.y<0.)c=brume();
  /* montagnes de Médine, en deux plans */
  float a=atan(rd.x,-rd.z),e=rd.y/length(rd.xz);
  float h2=.026+.075*fbm(vec2(a*3.1+2.,1.))+.012*fbm(vec2(a*17.,4.));c=mix(c,mix(vec3(.44,.27,.25),vec3(.020,.045,.055),N),smoothstep(.0025,-.0025,e-h2)*.80);
  float h1_=.006+.050*fbm(vec2(a*4.7+9.,7.))+.010*fbm(vec2(a*23.,2.));c=mix(c,mix(vec3(.36,.205,.17),vec3(.013,.030,.036),N)*(.8+.4*fbm(vec2(a*60.,e*90.))),smoothstep(.0025,-.0025,e-h1_)*.88);
  c=mix(c,brume(),smoothstep(.045,.0,abs(e))*.55);
  for(int i=ZERO;i<5;i++){vec3 o=i<1?vec3(-40,-225,104):i<2?vec3(52,-225,104):i<3?vec3(-52,-92,72):i<4?vec3(36,-96,72):vec3(-80,-5,47);tour(c,ro,rd,o.xy,o.z,i<4?0.:1.);}
  return c;}
/* la mosquée, telle que le marbre poli la renvoie */
vec3 reflet(vec3 c,vec3 p,vec3 v){
  if(v.z>-.01)return c;vec3 lampe=vec3(1.,.66,.30);vec3 o=mix(vec3(1.,.62,.36),vec3(.20,.24,.20),N);
  {float t=(DO.z-p.z)/v.z;vec3 q=p+v*t-DO;float d=q.y>21.2?length(vec2(abs(q.x)+2.1,q.y-21.2))-9.3:abs(q.x)-7.5;c=mix(c,mix(vec3(.10,.16,.07),vec3(.012,.13,.07),N)*(.7-.05*q.x),smoothstep(.4,-.4,d));}
  {float t=-7./v.z+(-p.z)/v.z;vec3 q=p+v*t;if(q.y<15.&&q.x<22.&&q.x>-84.)c=vec3(.46,.33,.23)*o;}
  {float t=(MI.z-p.z)/v.z;vec3 q=p+v*t;float y=q.y,w=y<26.?2.75:y<28.7?3.5:y<34.6?2.05:y<36.8?2.7:y<39.6?1.62:y<41.8?2.2:1.25*sat((49.-y)/3.);c=mix(c,vec3(.72,.60,.44)*mix(o,vec3(.42,.46,.34),N)*(.85-.12*(q.x-MI.x)),smoothstep(.2,-.2,abs(q.x-MI.x)-w));}
  {float t=-p.z/v.z;vec3 q=p+v*t;if(q.y<9.4&&q.x<22.&&q.x>-84.){float a=arcade(q.xy);vec2 k=vec2((fract(q.x/5.3)-.5)*5.3,q.y-5.2);c=mix(vec3(.56,.42,.30)*o*(1.-.3*step(a,.72)),vec3(.05,.035,.022)+lampe*exp(-dot(k,k)*.16)*mix(.50,2.1,N),smoothstep(.1,-.1,a));}}
  return c;}
struct Mat{vec3 al;float po,me;vec3 n,li;};
Mat matiere(vec3 p,vec3 n,float id,float px){
  Mat m;m.n=n;m.al=vec3(.7);m.po=.2;m.me=0.;m.li=vec3(0);vec3 orr=vec3(1.,.68,.27);vec3 lampe=vec3(1.,.66,.30);
  if(id<1.5){vec2 u=abs(n.z)>.5?p.xy:vec2(p.z,p.y);if(n.y>.5)u=p.xz;
    vec2 b=vec2(u.x/1.5+.5*floor(mod(u.y/.62,2.)),u.y/.62);vec2 k=abs(fract(b)-.5);float jo=max(smoothstep(.5-.02-px*.6,.5,k.x),smoothstep(.5-.04-px*1.2,.5,k.y))*smoothstep(.5,.05,px);
    m.al=mix(vec3(.62,.475,.355),vec3(.50,.375,.285),fbm(u*.35))*(.90+.20*h1(floor(b)));m.al*=1.-.28*jo;
    if(abs(n.z)>.5&&p.y<9.5&&p.z>-2.){float a=arcade(p.xy);float an=atan(p.y-5.1,abs(fract(p.x/5.3)-.5)*5.3+.5);
      if(a>-.02&&a<.72&&p.z>-.1){float v=p.y>5.1?step(.5,fract(an*5.1)):step(.5,fract(p.y/1.24));m.al=mix(vec3(.74,.66,.54),vec3(.40,.245,.18),v);}
      m.al=mix(m.al,vec3(.80,.72,.60),smoothstep(.05+px,.0,abs(a-.78))*.8);m.al=mix(m.al,vec3(.76,.67,.55),step(abs(p.y-8.9),.22)*.8);
      if(p.z<-1.2){vec2 c=vec2((fract(p.x/5.3)-.5)*5.3,p.y-5.4);float gr=step(.86,abs(fract(c.x*1.3)-.5)*2.)+step(.90,abs(fract(c.y*1.1)-.5)*2.);m.al=mix(vec3(.07,.05,.035),vec3(.30,.19,.09),sat(gr));m.li=lampe*exp(-dot(c,c)*.30)*mix(.35,1.5,N)*(1.-.5*sat(gr));}}
    m.li+=lampe*N*m.al*exp(-p.y*.16)*.55;return m;}
  if(id<2.5){m.al=vec3(.78,.74,.67)*(.9+.14*fbm(p.xy*.8));vec3 c=p-DO;m.al*=1.-.18*smoothstep(.06+px,.0,abs(c.y-15.6));m.li=m.al*vec3(.70,.80,.62)*N*.16;return m;}
  if(id<3.5){vec3 c=p-DO;float a=atan(c.x,c.z),y=c.y-21.2;
    /* feuilles de plomb peintes : côtes fines, lignes de pose */
    float f=a*12.732;float k=abs(fract(f)-.5);float co=smoothstep(.34,.5,k)*smoothstep(.45,.08,px);vec3 tg=vec3(cos(a),0,-sin(a));
    m.al=mix(vec3(.004,.062,.038),vec3(.007,.096,.060),fbm(vec2(a*7.,c.y*.7)))*(.92+.16*h1(vec2(floor(f),floor(y/1.5))));
    if(y>0.){m.n=normalize(n+tg*sign(fract(f)-.5)*co*.42);m.al*=1.+.35*co;m.al*=1.-.28*smoothstep(.06+px,.0,abs(fract(y/1.5+h1(vec2(floor(f),2.))*.5)-.5)*1.5)*smoothstep(.3,.05,px);}
    else{float g=a*3.8197;vec2 q=vec2((fract(g)-.5)*1.93,c.y-19.35);float w=q.y>.25?length(q-vec2(0,.25))-.42:max(abs(q.x)-.42,-q.y-.75);m.al*=1.-.60*smoothstep(.04,-.04,w);m.al*=1.+.7*smoothstep(.07+px,.0,abs(w-.12));m.li=lampe*smoothstep(0.,-.12,w)*N*.55;}
    m.po=.62;m.li+=vec3(.020,.25,.125)*N*(.05+.34*exp(-max(y+2.,0.)*.26)*(.55+.45*n.z))*(.7+.6*co*step(0.,y));return m;}
  if(id<4.5){vec3 c=p-vec3(-13.6,0,-12.6);float a=atan(c.x,c.z);m.al=vec3(.66,.70,.72)*(.86+.2*fbm(p.xz*.9));if(length(c.xz)<4.2)m.al*=1.-.22*smoothstep(.40,.5,abs(fract(a*5.093)-.5));m.me=.72;m.po=.55;return m;}
  if(id<5.5){m.al=orr;m.me=1.;m.po=.85;m.li=orr*N*.22;return m;}
  if(id<6.5){vec3 c=p-MI;float l=length(c.xz),y=c.y,a=atan(c.x,c.z);
    m.al=mix(vec3(.80,.685,.52),vec3(.70,.585,.43),fbm(vec2(a*3.,y*.6)))*(.93+.13*h1(vec2(floor(a*6.+.5*floor(y/.7)),floor(y/.7))));
    /* chevrons du fût, deux tons de pierre */
    if(y>29.2&&y<34.3&&l<2.4){float z=abs(fract(a*2.5465)-.5)*1.5;float v=fract((y+z)/.82)-.5;m.al=mix(m.al*1.08,vec3(.40,.235,.15),smoothstep(.06+px*.5,.0,abs(v)-.19)*.85);}
    /* stalactites sous les balcons */
    float mu=step(25.6,y)*step(y,27.5)+step(34.2,y)*step(y,35.9)+step(39.4,y)*step(y,40.9);if(mu>.5){vec2 k=vec2(a*(y>30.?4.4563:5.093),y*1.55);k.x+=.5*floor(mod(k.y,2.));vec2 q=fract(k)-.5;m.al*=.58+.62*smoothstep(.50,.15,length(q*vec2(1.,.8)));m.n=normalize(n+vec3(q.x*.5,-.3*q.y,q.x*-.3));}
    /* niches, moulures */
    if(y<25.4){vec2 k=vec2(abs(c.x)>abs(c.z)?c.z:c.x,y-21.);float w=max(abs(k.x)-.62,abs(k.y)-2.6);m.al*=1.+.18*smoothstep(.05+px,.0,abs(w-.22));float w2=k.y>1.?length(k-vec2(0,1.))-.42:max(abs(k.x)-.42,-k.y-1.2);if(w<.02)m.al*=1.-.55*smoothstep(.04,-.04,w2);m.al*=1.-.25*smoothstep(.05+px,.0,abs(y-16.6))-.25*smoothstep(.05+px,.0,abs(y-24.6));}
    if((y>37.1&&y<39.2)||(y>41.9&&y<43.)){float w=max(abs(fract(a*1.2732+.5)-.5)*1.2*l-.27,abs(y-(y<40.?38.2:42.5))-(y<40.?.62:.5));m.al*=1.-.75*smoothstep(.05,-.04,w);m.li+=lampe*smoothstep(0.,-.1,w)*N*.5;}
    /* garde-corps ajourés */
    if((y>27.7&&max(abs(c.x),abs(c.z))>3.25)||(y>36.05&&y<36.9&&l>2.4)||(y>41.05&&y<41.9&&l>1.9)){m.al*=1.-.45*step(.30,abs(fract(a*12.)-.5))*step(.2,abs(fract(y*2.)-.5));}
    m.po=.16;vec3 pr=vec3(.86,.92,.70);m.li+=m.al*pr*N*(.36*exp(-max(y-15.,0.)*.085)+.50*exp(-max(y-28.,0.)*.30)*step(28.,y)+.42*exp(-max(y-36.3,0.)*.42)*step(36.3,y)+.40*exp(-max(y-41.2,0.)*.5)*step(41.2,y));return m;}
  if(id<7.5){vec2 q=corolle(p);float l=length(q),a=atan(q.y,q.x);float f=a*3.8197;float k=abs(fract(f)-.5);
    /* toile plissée, losanges bleus, bord souligné */
    vec2 tg=vec2(-sin(a),cos(a));m.n=normalize(n+sign(n.y)*vec3(tg.x,0,tg.y)*sign(fract(f)-.5)*(.5-k)*.34*smoothstep(.5,3.,l));
    m.al=vec3(.80,.745,.645)*(.95+.08*fbm(q*.6));vec3 bl=vec3(.055,.135,.215);float ar=(.5-k)*6.28318/24.*l,lg=l*.2618;
    float pe=max(abs(l-6.4)*.42+ar*1.25-.62,-9.);pe=min(pe,abs(l-9.6)*.5+abs(lg*.5-ar)*1.1-.46);float tr=smoothstep(.05+px,.0,pe);
    m.al=mix(m.al,bl,tr*.82);m.al*=1.-.30*smoothstep(.05+px,.0,k*lg)*smoothstep(1.5,4.,l);m.al=mix(m.al,vec3(.62,.44,.20),smoothstep(1.75,1.55,l));
    float e=max(abs(q.x),abs(q.y));m.al=mix(m.al,bl*1.3,smoothstep(.30,.12,abs(e-11.75))*.35);
    /* la nuit, la lanterne éclaire la toile par-dessous */m.li=m.al*lampe*(N*(1.55*exp(-l*.24)+.055)+(1.-N)*.06);m.po=.10;return m;}
  if(id<8.5){m.al=vec3(.74,.69,.60);m.po=.35;if(p.y>6.&&p.y<8.){m.al=orr*.8;m.me=.8;m.li=lampe*mix(.5,2.6,N)*step(.25,abs(fract(p.y*1.1)-.5));}else m.li=m.al*lampe*N*.35;return m;}
  /* toits clairs */
  m.al=vec3(.66,.60,.52)*(.85+.25*fbm(p.xz*.25));if(p.z<-86.){vec2 k=fract(p.xz/18.)-.5;float c=length(k*18.)-5.2;m.al=mix(m.al,vec3(.70,.58,.38),smoothstep(.3,-.3,c));m.al*=1.-.3*smoothstep(.5,.0,abs(c));}
  m.li=m.al*lampe*N*.07;
  /* murs de l'extension : grandes arcades aveugles, corniche, baies éclairées la nuit */
  if(n.y<.5){vec2 u=vec2(abs(n.z)>.5?p.x:p.z,p.y)*.72;float a=arcade(u),f=smoothstep(.9,.1,px);m.al*=.8;m.al*=1.-.55*f*smoothstep(.06+px,-.06-px,a);m.al*=1.+.28*f*smoothstep(.10+px,.0,abs(a-.30));m.al*=1.-.30*f*smoothstep(.10+px,.0,abs(p.y-11.6))+.18*step(11.7,p.y);
    m.li=m.al*lampe*N*.10+lampe*N*.34*smoothstep(.0,-1.2,a)*exp(-abs(p.y-4.)*.22);}
  return m;}
float ombre(vec3 p,vec3 l){float r=1.,t=.25;for(int i=ZERO;i<22;i++){float h=carte(p+l*t).x;r=min(r,12.*h/t);t+=clamp(h,.2,7.);if(r<.01||t>75.||p.y+l.y*t>50.)break;}return sat(r);}
vec3 normale(vec3 p,float e){vec3 n=vec3(0);for(int i=ZERO;i<4;i++){vec3 k=.5773*(2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.);n+=k*carte(p+k*e).x;}return normalize(n);}
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-R)/R.y;vec3 f=normalize(CT-CO),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);vec3 ro=CO,rd=normalize(f*FO+uv.x*r+uv.y*u);
  vec3 l=soleil(),col;float tp=rd.y<0.?-ro.y/rd.y:1e4,t=8.,id=0.;
  /* rien ne dépasse 51 mètres */
  if(ro.y+rd.y*60.>51.&&rd.y>0.)t=1e4;
  float mt=min(tp,360.);for(int i=ZERO;i<110&&t<mt;i++){vec2 h=carte(ro+rd*t);if(h.x<.0006*t){id=h.y;break;}t+=h.x;if(rd.y>0.&&ro.y+rd.y*t>52.){t=1e4;}}
  float px=2.2*min(t,tp)/(R.y*FO);bool touche=id>.5&&t<mt,sol=!touche&&tp<360.;
  vec3 p=ro,n=vec3(0,1,0),vr=rd;Mat m;m.n=n;m.al=m.li=vec3(0);m.po=m.me=0.;
    if(touche){p=ro+rd*t;n=normale(p,max(.01,.0006*t));m=matiere(p,n,id,px);}
    else{t=tp;p=ro+rd*t;
      /* marbre de la place : carreaux, bandes, étoiles sous les parasols */
      vec2 q=p.xz;float v=fbm(q*.35+fbm(q*.8)*1.5);m.al=mix(vec3(.70,.63,.54),vec3(.52,.455,.38),v);vec2 k=abs(fract(q/2.1)-.5);m.al*=1.-.22*smoothstep(.5-.02-px*.5,.5,max(k.x,k.y))*smoothstep(1.2,.1,px);
      vec2 c=corolle(p);float s=star(c,7.2);m.al=mix(m.al,vec3(.33,.205,.145),smoothstep(.16+px,.10,abs(s))*.8);m.al=mix(m.al,vec3(.10,.20,.15),smoothstep(.1,-.1,star(c,3.))*.7);
      float al=abs(p.x-AX);m.n=normalize(vec3((vn(q*.9)-.5)*.012,1.,(vn(q.yx*.9+7.)-.5)*.012));m.al=mix(m.al,vec3(.33,.205,.145),smoothstep(.20+px,.10,abs(al-7.2))*.8);m.po=.55;m.me=0.;m.li=m.al*vec3(1.,.72,.38)*N*(.08+1.3*exp(-length(c)*.22))*.55;}
  /* un seul calcul du ciel et du lointain par pixel : vu en face, ou dans le reflet */
  if(touche||sol){vr=reflect(rd,m.n);vr.y=abs(vr.y);}
  vec3 fond=ciel(vr);if(!touche)fond=lointain(fond,p,vr);
  if(touche||sol){
    vec3 so=mix(vec3(1.,.53,.24)*3.5,vec3(.75,.88,.92)*.50,N);
    float nl=dot(m.n,l);float om=nl>0.||id>6.5&&id<7.5?ombre(p+n*(id>6.5&&id<7.5?.35:.10),l):0.;float ao=sat(.40+carte(p+n*1.1).x*.55);
    if(sol)om=mix(.20,1.,om);float df=sat(nl)*om;if(id>6.5&&id<7.5)df+=.28*sat(-nl)*om;
    vec3 am=mix(mix(vec3(.17,.105,.085),vec3(.135,.175,.235),.5+.5*m.n.y),mix(vec3(.05,.07,.065),vec3(.055,.105,.12),.5+.5*m.n.y),N);
    col=m.al*(1.-m.me*.7)*(so*df+am*ao)+m.li*mix(.7,1.,ao);
    vec3 h=normalize(l-rd);float ex=mix(10.,120.,m.po*m.po);float fr=mix(.04,.7,m.me)+(1.-mix(.04,.7,m.me))*pow(1.-sat(dot(m.n,-rd)),5.);vec3 te=mix(vec3(1.),m.al,m.me);
    if(sol){float fo=.16+.80*pow(1.-sat(-rd.y),3.5);col=mix(col,min(reflet(fond,p,vr),vec3(2.4)),fo*sat(.25+ao));}
    else col+=te*so*pow(sat(dot(m.n,h)),ex)*ex*.05*om*mix(.05,.5,m.me)*m.po+te*fond*fr*m.po*ao*mix(.75,1.1,m.me);
    /* liseré de contre-jour */col+=so*.045*pow(1.-sat(dot(n,-rd)),3.)*sat(dot(n,l)+.45)*(touche?1.:0.);
    col=mix(col,brume(),smoothstep(60.,420.,t)*mix(.50,.38,N));
  }else col=fond;
  col+=mix(vec3(.16,.065,.018),vec3(.020,.040,.032),N)*exp(-dot(uv-vec2(-.45,.18),uv-vec2(-.45,.18))*1.6)*.42;
  col=aces(col*mix(.86,1.05,N));col=pow(col,vec3(1./2.2));vec2 w=uv*vec2(R.y/R.x,1.)*.62;col*=1.-.20*dot(w,w);col+=(h1(gl_FragCoord.xy*1.1+T)-.5)/120.;O=vec4(col,1);}
`
