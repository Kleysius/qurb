/* Programmes de la carte graphique, sans bibliothèque. Formes par distances signées. */
export const COMMUN = `#version 300 es
precision highp float;
out vec4 O;
uniform vec2 R;uniform float T,N;uniform vec2 W;
#define sat(x) clamp(x,0.,1.)
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
/* zéro connu seulement à l'exécution : empêche de dérouler les boucles, ce qui raccourcit la préparation */
#define ZERO min(0,int(T))
float fbm(vec2 p){float a=.5,s=0.;for(int i=ZERO;i<4;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}
/* étoile à huit branches : union de deux carrés */
float star(vec2 p,float s){p=abs(p);return min(max(p.x,p.y),max(p.x+p.y,abs(p.x-p.y))*.7071)-s;}
/* relief étoile et croix, hauteur et filet */
vec2 zellige(vec2 p){vec2 q=fract(p)-.5;float d=star(q,.335);float e=abs(d);return vec2(smoothstep(.0,.055,e),d);}
vec3 aces(vec3 x){return sat((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14));}
`

export const SALLE = COMMUN + `
/* L : les ouvertures  J : celle qui palpite  D : combien d’étoiles du cadre sont allumées */
uniform float L[31];uniform float J,D;uniform vec3 CO,CT;uniform float EX,FO;
const float B=1.15,HW=2.74,SP=6.75;
const vec2 CR=vec2(0.,SP+1.72);
/* arc brisé : négatif à l'intérieur */
float arche(vec2 p,float g){float w=HW+g,c=.62,r=w+c,y=p.y-SP;p.x=abs(p.x);
  float a=y>0.?length(vec2(p.x+c,y))-r:p.x-w;return max(a,B-g-p.y);}
/* rosace de la clef : dernière ouverture */
float rosace(vec2 p,float g){p=(p-CR)/max(g,.01);float l=length(p),a=atan(p.y,p.x),k=6.28318/12.;a=mod(a+k*.5,k)-k*.5;vec2 q=l*vec2(cos(a),sin(a));
  float pet=max(abs(q.y)*1.9+abs(q.x-.86)*.72-.3,-(l-.5));return min(star(p,.27),pet)*g;}
/* une ouverture grandit en s’allumant ; éteinte, elle n’est pas dessinée */
float ouvre(float li){return sat(li*2.5);}
/* ouverture : distance et intensité */
vec2 ouv(vec2 p){
  vec2 c=vec2(floor(p.x+.5),floor(p.y-B-.28));float li=0.,d=9.;
  if(abs(c.x)<2.5&&c.y>-.5&&c.y<5.5){int i=int(c.y)*5+int(c.x)+2;li=L[i];if(li>.001)d=star(p-vec2(c.x,c.y+B+.78),.345*ouvre(li));}
  float r=L[30]>.001?rosace(p,ouvre(L[30])):9.;if(r<d){d=r;li=L[30];}
  return vec2(d,li);}
vec3 sol_dir(){return normalize(vec3(.20+W.x*.22+.03*sin(T*.11),-.60,1.));}
float passe(vec3 p,vec3 s,float flou){vec2 q=p.xy-s.xy/s.z*p.z;if(abs(q.x)>2.9||q.y<B-.2||q.y>SP+3.4)return 0.;vec2 o=ouv(q);return o.y*smoothstep(flou,-flou,o.x+flou*.25);}
/* étoile du cadre, de bas en haut et des bords vers la clef : même ordre que dans salle.ts */
float cadre(vec2 c){int i=int(c.x),j=int(c.y)-14;if(j<0||j>4||abs(i)>5)return 0.;int b[6]=int[6](0,2,6,12,23,34),k=b[j]+(5-abs(i))*2+(i>0?1:0);return k<b[j+1]?sat(D-float(k)):0.;}
vec3 pierre(vec2 p,out vec3 n,out float poli){
  /* appareil de pierre, cadre, arc, écoinçons sculptés */
  float a=arche(p,0.),a2=arche(p,.34),a3=arche(p,.62);
  vec3 jour=vec3(.66,.52,.345),nuit=vec3(.045,.105,.082);
  vec3 col=mix(jour,nuit,N);float g=fbm(p*3.+4.)*.5+fbm(p*vec2(11.,15.))*.28;col*=.72+g*.55;
  n=vec3(0,0,1);poli=.12;vec2 e=vec2(.012,0);
  float cadre=max(abs(p.x)-3.62,abs(p.y-5.9)-5.6);
  if(a3>0.&&cadre<0.){vec2 q=p*1.62+vec2(.5,.1);float h=zellige(q).x,hx=zellige(q+e.xy).x,hy=zellige(q+e.yx).x;
    n=normalize(vec3((h-hx)*3.2,(h-hy)*3.2,1.));float in_=zellige(q).y;
    vec3 em=mix(vec3(.018,.20,.145),vec3(.01,.10,.075),N);em*=.75+.6*vn(floor(q)*7.3);
    col=mix(col,em,smoothstep(.0,-.05,in_)*.92);poli=mix(.12,.75,smoothstep(0.,-.05,in_));}
  float or_=0.;
  or_=max(or_,smoothstep(.045,.02,abs(a3-.0)));or_=max(or_,smoothstep(.03,.012,abs(a-.05)));or_=max(or_,smoothstep(.05,.02,abs(cadre)));
  if(a2<.28&&a>.06&&a3<0.){/* voussoirs */float an=atan(p.y-SP,p.x);float v=p.y>SP?an*9.5:p.y*2.2;float j=abs(fract(v)-.5);col*=.86+.3*step(.5,fract(v*.5));n.xy+=vec2(.18*sign(p.x),0.)*smoothstep(.46,.5,j);}
  vec3 dor=vec3(.86,.58,.20)*(.75+.5*fbm(p*9.));col=mix(col,dor,or_);poli=mix(poli,.9,or_);
  if(or_>.3)n=normalize(n+vec3(.3*sin(p.x*40.),.2,0.)*.3);
  return col;}
vec3 mur(vec2 p,vec3 rd,float net){
  float a=arche(p,0.);vec3 n;float po;vec3 chaud=vec3(1.,.70,.33);
  /* lumière diffuse venue des ouvertures allumées */
  float gl=0.;for(int i=ZERO;i<30;i++){vec2 c=vec2(float(i%5)-2.,float(i/5)+B+.78);vec2 q=p-c;gl+=L[i]/(1.+5.5*dot(q,q));}{vec2 q=p-CR;gl+=2.2*L[30]/(1.+3.*dot(q,q));}
  float amb=mix(.62,.34,N);
  if(a>0.){vec3 c=pierre(p,n,po);vec3 ld=normalize(vec3(-.55,.75,.62));float df=sat(dot(n,ld));
    float vig=mix(1.,.45,sat((p.y-7.5)/5.))*mix(.62,1.,sat(p.y/2.5));
    vec3 r=c*(amb*(.35+df)*vig)*mix(vec3(1.02,.97,.9),vec3(.7,.95,1.),N)+c*chaud*gl*mix(.16,.30,N);
    float sp=pow(sat(dot(reflect(rd,n),ld)),22.)*po;r+=sp*mix(vec3(1.,.9,.7),vec3(.45,.6,.6),N)*.5;
    /* retour d'ombre de l'arc */r*=mix(1.,.55,smoothstep(.16,0.,a));
    vec2 q=p*1.62+vec2(.5,.1);float k=D>0.?cadre(floor(q)):0.;if(k>0.){float d=star(fract(q)-.5,.335*k);r=mix(r,mix(vec3(.50,.20,.035),vec3(1.05,.60,.19),smoothstep(.36,.0,length(fract(q)-.5)))*mix(1.,.8,N),k*smoothstep(.015,-.015,d));r+=k*vec3(.55,.35,.12)*smoothstep(.035,.0,abs(d));}
    return r;}
  /* panneau ajouré, épaisseur vue en biais */
  vec2 o=ouv(p);vec2 prof=rd.xy/max(-rd.z,.2)*-.20;vec2 o2=ouv(p-prof);
  vec2 q=fract(vec2(p.x+.5,p.y-B-.28))-.5;float rel=star(q,.345);
  vec3 bois=mix(vec3(.05,.135,.10),vec3(.022,.05,.04),N);bois*=.8+.5*fbm(p*vec2(5.,22.));
  float bi=mix(1.,smoothstep(.0,.07,abs(rel)),sat(o.y));vec3 nn=normalize(vec3((star(q+vec2(.01,0),.345)-rel)*60.*(1.-bi),(star(q+vec2(0,.01),.345)-rel)*60.*(1.-bi),1.));
  float df=sat(dot(nn,normalize(vec3(-.5,.8,.55))));
  /* l'entrelacs entre quatre étoiles n'apparaît qu'une fois les quatre allumées : seul, il ferait des croix isolées */
  float li=0.;vec2 co=vec2(floor(p.x),floor(p.y-B-.78));if(abs(co.x+.5)<2.&&co.y>-.5&&co.y<4.5){int i=int(co.y)*5+int(co.x)+2;li=sat(min(min(L[i],L[i+1]),min(L[i+5],L[i+6])));}
  vec2 k=fract(vec2(p.x,p.y-B-.78))-.5;float cx=min(max(abs(k.x)-.05,abs(k.y)-.17),max(abs(k.y)-.05,abs(k.x)-.17));if(p.y>SP+.35||p.y<B+.5||abs(p.x)>2.3)cx=1.;
  vec3 c=bois*(amb*(.5+df*1.1))+bois*chaud*gl*.95;
  c=mix(c,vec3(.80,.53,.18)*(amb*.55+gl*.35),smoothstep(.018,.0,abs(cx))*.85*li);
  float fil=smoothstep(.03,.012,abs(o.x-.022));c=mix(c,vec3(.95,.66,.26)*(amb*.7+gl*.42+o.y*.8),fil);
  /* ombre portée de l'arc sur le panneau */c*=mix(.35,1.,smoothstep(0.,-.42,a+max(0.,(p.y-SP)*.03)));
  /* l'ouverture */
  float in1=smoothstep(net,-net,o.x),in2=smoothstep(net,-net,o2.x);
  vec3 tranche=mix(vec3(.02,.05,.04),vec3(.60,.27,.06),o.y)*(.55+.45*o.y);
  float cc=sat(1.-length(p-prof-vec2(floor(p.x+.5),floor(p.y-B-.28)+B+.78))*1.9);
  vec3 ciel=mix(mix(vec3(.014,.04,.034),vec3(.01,.022,.02),N),mix(vec3(.80,.32,.05),vec3(1.55,.92,.30),cc),o.y);
  if(J>-.5&&J<30.5){int j=int(J+.5);vec2 jc=j==30?CR:vec2(float(j%5)-2.,float(j/5)+B+.78);float dj=star(p-jc,.345);float pu=.5+.5*sin(T*1.5);
    c+=vec3(1.,.66,.24)*(smoothstep(.035,.0,abs(dj-.02))*(1.1+pu)+.20*exp(-5.*max(dj,0.))*(.5+pu)+vec3(.20,.115,.035)*(.6+.8*pu)*step(dj,0.))*(1.-L[j]);ciel+=vec3(.20,.115,.035)*(.6+.8*pu)*step(dj,0.)*(1.-L[j]);}
  return mix(c,mix(tranche,ciel,in2),in1);}
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-R)/R.x;
  vec3 ro=CO,f=normalize(CT-ro),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);vec3 rd=normalize(f*FO+uv.x*r+uv.y*u);
  vec3 s=sol_dir();vec3 col;float t;vec3 chaud=vec3(1.,.66,.30);
  float tz=-ro.z/rd.z,ty=rd.y<0.?-ro.y/rd.y:1e4;if(tz<0.)tz=1e4;
  float px=1.4*min(tz,40.)/(R.x*FO)*2.;
  if(tz<ty){t=tz;vec3 p=ro+rd*t;col=mur(p.xy,rd,px+.008);}
  else{t=ty;vec3 p=ro+rd*t;
    /* marbre : dalles, filets dorés, veines */
    vec2 m=p.xz*.8;vec2 z=zellige(m+vec2(.5,.2));float ve=fbm(p.xz*1.4+fbm(p.xz*2.7)*1.6);
    vec3 b=mix(vec3(.60,.50,.365),vec3(.032,.062,.052),N)*(.66+.55*ve);
    b=mix(b,mix(vec3(.05,.20,.15),vec3(.014,.085,.064),N)*(.8+.5*ve),smoothstep(0.,-.03,z.y));
    float fi=smoothstep(.028,.010,abs(z.y))*smoothstep(26.,6.,t);b=mix(b,vec3(.78,.53,.20),fi*.9);
    float amb=mix(.40,.20,N);float oc=mix(.35,1.,sat(p.z/1.6));
    float li=passe(p,s,.018+p.z*.013);
    col=b*amb*oc+b*chaud*li*mix(5.6,6.4,N)+chaud*li*.16;
    /* reflet poli */
    vec3 nr=normalize(vec3((fbm(p.xz*3.)-.5)*.012,1.,(fbm(p.zx*3.+9.)-.5)*.012));vec3 rr=reflect(rd,nr);float tr=-p.z/rr.z;
    if(rr.z<0.){vec3 q=p+rr*tr;float fr=.10+.75*pow(1.-sat(-rd.y),4.);col=mix(col,min(mur(q.xy,rr,.03+p.z*.012),vec3(2.2)),fr*mix(.8,.9,N));}
  }
  /* faisceaux dans l'air */
  float j=h1(gl_FragCoord.xy+fract(T)*61.7),v=0.,mt=min(t,ro.z/max(-rd.z,.05)*.999);const int K=22;float t0=max(0.,mt-11.5);
  for(int i=ZERO;i<K;i++){vec3 p=ro+rd*mix(t0,mt,(float(i)+j)/float(K));if(p.y>0.&&p.z>0.)v+=passe(p,s,.05+p.z*.02)*exp(-p.z*.13);}
  v*=(mt-t0)/float(K);float pou=.7+.6*vn(vec2(gl_FragCoord.x/R.x*7.+T*.05,gl_FragCoord.y/R.x*7.-T*.07));
  col+=chaud*v*mix(.23,.18,N)*pou;
  /* poussière */
  for(int k=0;k<2;k++){vec2 g=uv*(5.+3.*float(k))+vec2(T*.05,-T*.035*(1.+float(k)))+W*.3;vec2 id=floor(g);vec2 o=fract(g)-.5-(vec2(h1(id),h1(id+7.))-.5)*.7;float tw=.5+.5*sin(T*1.2+h1(id+3.)*40.);col+=chaud*smoothstep(.035,.0,length(o))*tw*sat(v*1.4)*.55*step(.45,h1(id+11.));}
  col*=EX;col=aces(col);col=pow(col,vec3(1./2.2));col+=(h1(gl_FragCoord.xy*1.3+T)-.5)/110.;O=vec4(col,1);}
`

/* La même figure sert à la prière et aux ablutions. Avec EAU : manches et bas de tunique relevés, bassin, eau, zone lavée. */
const ACTEUR = `
uniform vec3 P[14];uniform vec4 G;uniform float A;
#ifdef EAU
/* C : point regardé et focale  Z : zone lavée, deux bouts et leurs rayons  V : elle vaut des deux côtés  E : d'où l'eau tombe  B : où elle s'arrête, et sa force */
uniform vec4 C,Z[2];uniform vec3 E;uniform float V;uniform vec2 B;
#endif
/* P : 0 tête 1 cou 2 bassin 3,4 genoux 5,6 chevilles 7,8 épaules 9,10 coudes 11,12 mains 13 pointes  G : largeurs de tunique */
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 ba=b-a;float l2=max(dot(ba,ba),1e-5),rr=r1-r2,a2=l2-rr*rr,il=1./l2;vec3 pa=p-a;float y=dot(pa,ba),z=y-l2;vec3 c=pa*l2-ba*y;float x2=dot(c,c),y2=y*y*l2,z2=z*z*l2,k=sign(rr)*rr*rr*x2;
  if(sign(z)*a2*z2>k)return sqrt(x2+z2)*il-r2;if(sign(y)*a2*y2<k)return sqrt(x2+y2)*il-r1;return (sqrt(x2*a2*il)+y*rr)*il-r1;}
#ifdef EAU
const vec3 BA=vec3(.60,.62,0.);
/* 2 laiton, 3 eau, 4 marbre */
vec2 meuble(vec3 p){
  vec3 q=p-BA;float e=length(q*vec3(1.,1.45,1.))-.215;float an=atan(q.z,q.x);
  float bol=max(abs(e+.004*sin(an*16.)*smoothstep(-.14,0.,q.y))-.009,q.y);bol=min(bol,length(vec2(length(q.xz)-.215,q.y))-.013);
  vec2 d=vec2(bol*.8,2.);float ea=max(e+.01,q.y+.035);if(ea<d.x)d=vec2(ea,3.);
  float h=p.y/.48;float fu=max(star(q.xz,mix(.105,.052,smoothstep(0.,.55,h))+.045*smoothstep(.72,1.,h)),p.y-.48);
  float ta=max(star(p.xz-vec2(-.19,0.),.165+.012*smoothstep(.30,.36,p.y)),abs(p.y-.19)-.19);fu=min(fu,ta)-.006;
  return fu*.9<d.x?vec2(fu*.9,4.):d;}
float caps(vec3 p,vec4 a,vec4 b){vec3 ba=b.xyz-a.xyz,pa=p-a.xyz;float h=sat(dot(pa,ba)/max(dot(ba,ba),1e-5));return length(pa-ba*h)-mix(a.w,b.w,h);}
#endif
vec2 corps(vec3 p){
  vec3 g=(P[3]+P[4])*.5,c=(P[5]+P[6])*.5;vec3 q=p;
  float jb=min(cone(q,P[2]+vec3(0,0,-.07),P[3],.105,.082),cone(q,P[2]+vec3(0,0,.07),P[4],.105,.082));
  float ti=min(cone(q,P[3],P[5],.082,.06),cone(q,P[4],P[6],.082,.06));
#ifdef EAU
  ti=min(cone(q,P[3],P[5],.066,.043),cone(q,P[4],P[6],.066,.043));c=mix(g,c,.42);
#else
  jb=smin(jb,ti,.05);
#endif
  float an=atan(p.z,p.x-g.x);float pli=sin(an*9.+p.y*2.)*.006*G.w*sat((.95-p.y)*2.);
  float ro=cone(q,P[2],g,G.x,G.y);ro=smin(ro,cone(q,g,c+vec3(0,.03,0),G.y,G.z),.09)-pli;
  vec3 ep=(P[7]+P[8])*.5;
  float to=cone(q,P[2],ep-vec3(0,.02,0)+normalize(P[2]-ep)*.06,.150,.135);to=smin(to,cone(q,P[7]*.82+ep*.18,P[8]*.82+ep*.18,.088,.088),.11);
  float d=smin(smin(jb,ro,.10),to,.12);
  float br=min(cone(q,P[7],P[9],.072,.062),cone(q,P[8],P[10],.072,.062));float av=min(cone(q,P[9],P[11],.064,.060),cone(q,P[10],P[12],.064,.060));
#ifdef EAU
  av=min(cone(q,P[9],P[11],.047,.034),cone(q,P[10],P[12],.047,.034));
#else
  br=smin(br,av,.03);
#endif
  d=smin(d,br,.045);
  float pe=cone(q,P[1],P[0],.052,.055);pe=smin(pe,length((q-P[0])*vec3(1.02,.90,1.10))-.108,.05);
  vec3 dl=normalize(P[11]-P[9]),dr=normalize(P[12]-P[10]);pe=min(pe,min(cone(q,P[11]+dl*.03,P[11]+dl*.12,.036,.024),cone(q,P[12]+dr*.03,P[12]+dr*.12,.036,.024)));
  pe=min(pe,min(cone(q,P[5],P[5]+P[13],.045,.032),cone(q,P[6],P[6]+P[13],.045,.032)));
#ifdef EAU
  pe=min(pe,min(av,ti));vec2 m=meuble(p);if(m.x<min(pe,d))return m;
#endif
  return pe<d?vec2(pe,1.):vec2(d,0.);}
float ld(vec3 p){return corps(p).x;}
vec3 ls(){return normalize(vec3(-.52,.78,-.62));}
float motif(vec3 p,float flou){vec3 l=ls();vec2 q=(p.xy-l.xy/l.z*(p.z+1.7));q=q*2.9+vec2(.5,.1);vec2 f=fract(q)-.5;float fen=smoothstep(2.7,2.3,abs(q.x-.6))*smoothstep(8.6,8.2,q.y)*smoothstep(1.8,2.1,q.y);return smoothstep(flou,-flou,star(f,.33))*fen;}
float ombre(vec3 p,vec3 l){float r=1.,t=.03;for(int i=ZERO;i<18;i++){float h=ld(p+l*t);r=min(r,9.*h/t);t+=clamp(h,.02,.13);if(r<.01||t>2.2)break;}return sat(r);}
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-R)/R.y;float a=A+W.x*.5+.05*sin(T*.3);
  vec3 ct=vec3(.05,1.01,0);float fo=3.05;
#ifdef EAU
  ct=C.xyz;fo=C.w;
#endif
  vec3 ro=ct+vec3(sin(a)*3.9,.62+W.y*.25,cos(a)*3.9);vec3 f=normalize(ct-ro),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);vec3 rd=normalize(f*fo+uv.x*r+uv.y*u);
  vec3 l=ls(),chaud=vec3(1.,.72,.38);vec3 col;
  float g=exp(-dot(uv-vec2(-.42,.5),uv-vec2(-.42,.5))*1.1);vec2 w=uv*2.7+vec2(.5+a*1.2,.2);vec2 z0=zellige(w);float gr=.75+.5*fbm(w*3.);vec3 fond=mix(vec3(.43,.335,.215),vec3(.012,.034,.026),N)*gr;fond=mix(fond,mix(vec3(.012,.135,.10),vec3(.006,.05,.038),N)*(.8+.4*vn(floor(w)*5.1)),smoothstep(0.,-.03,z0.y));fond=mix(fond,vec3(.66,.44,.16),smoothstep(.028,.010,abs(z0.y))*.75);fond*=.55+.75*g;fond+=vec3(.30,.19,.07)*g*.45;
#ifdef EAU
  fond*=mix(.40,.85,N)*(1.-.35*sat(dot(uv,uv)*.5));
#endif
  /* corps */
  float t=2.3;bool hit=false;vec2 m;for(int i=ZERO;i<64;i++){m=corps(ro+rd*t);if(m.x<.0015){hit=true;break;}t+=m.x*.9;if(t>6.2)break;}
  float ty=rd.y<0.?-ro.y/rd.y:1e4;
  /* normale, ombre et creux calculés une fois pour le corps et le sol : chaque appel à corps() rallonge la préparation */
  bool co=hit&&t<ty,sol=!co&&ty<7.5;vec3 p=ro+rd*(co?t:ty),n=vec3(0,1,0);
  if(co){n=vec3(0);for(int i=ZERO;i<4;i++){vec3 k=.5773*(2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.);n+=k*ld(p+k*.003);}n=normalize(n);}
  float sh=0.,av=0.;if(co||sol){if(sol||dot(n,l)>0.)sh=ombre(p+(co?n*.01:vec3(0,.004,0)),l);av=ld(p+(co?n*.10:vec3(0,.05,0)));}
  if(co){
    vec3 al=m.y<.5?mix(vec3(.80,.76,.67),vec3(.66,.66,.60),N):vec3(.60,.42,.24);
    float ti=m.y<.5?.94+.1*vn(p.xy*90.)*vn(p.zy*90.):1.;al*=ti;
    float df=sat(dot(n,l));float mo=.30+.95*motif(p,.05);
    float ao=sat(.45+av*5.5);float ci=.5+.5*n.y;float con=sat(dot(n,normalize(vec3(.5,.35,.9))));
    float ri=pow(1.-sat(dot(-rd,n)),3.);
    col=al*(chaud*df*sh*mo*2.7+mix(vec3(.30,.34,.30),vec3(.12,.20,.18),N)*ci*ao+vec3(.42,.36,.28)*con*ao*mix(.75,.5,N)+vec3(.10,.30,.22)*sat(-n.y)*.5*ao);
    col+=chaud*ri*sat(dot(n,vec3(-.4,.5,-.75))+.5)*.75*ao;
#ifdef EAU
    vec3 re=reflect(rd,n);float br=pow(sat(dot(re,l)),24.);
    if(m.y>3.5){float ve=fbm(p.xy*7.+fbm(p.zy*9.)*1.5);col*=mix(vec3(1.25,1.45,1.55),vec3(.55,.95,.95),N)*(.7+.6*ve);}
    else if(m.y>2.5){vec2 w=p.xz-E.xz;float on=sin(length(w)*95.-T*7.)*exp(-length(w)*7.)*B.y+.5*(vn(w*26.+vec2(T*.5,-T*.35))-.5);
      vec3 nn=normalize(n+vec3(w.x,0.,w.y)*on*2.2);float f0=.12+.7*pow(1.-sat(dot(-rd,nn)),3.);
      col=mix(vec3(.01,.16,.155),vec3(.45,.82,.78)*(.35+.65*sat(reflect(rd,nn).y)),f0)*(.55+.6*sh)+chaud*pow(sat(dot(reflect(rd,nn),l)),40.)*2.+vec3(.10,.30,.30)*sat(on)*.5;}
    else if(m.y>1.5){float ma=.85+.3*vn(p.xy*70.)*vn(p.zy*70.);col=vec3(.86,.56,.19)*ma*(.16+.75*df*sh+.35*sat(re.y)*ao+.3*con)+vec3(1.,.84,.5)*(br*1.5*sh+ri*.5*ao);}
    else{vec3 pz=p;if(V>.5)pz.z=abs(pz.z);float zo=smoothstep(.012,-.022,caps(pz,Z[0],Z[1]));float on=.72+.28*sin(p.y*46.+p.x*21.-T*3.2);
      col=mix(col,col*vec3(.42,.80,.86)+vec3(.02,.40,.43)*on*(.45+.55*ci)+vec3(.55,.95,.95)*(ri*.8+pow(sat(dot(n,normalize(l-rd))),30.)*.8),zo*.92);}
#endif
  }else if(sol){t=ty;
    float ve=fbm(p.xz*3.+fbm(p.xz*5.)*1.4);vec2 z=zellige(p.xz*.95+vec2(.5));
    vec3 b=mix(vec3(.60,.50,.36),vec3(.035,.066,.055),N)*(.7+.5*ve);b=mix(b,mix(vec3(.06,.22,.165),vec3(.016,.09,.068),N),smoothstep(0.,-.03,z.y)*.9);b=mix(b,vec3(.78,.54,.22),smoothstep(.03,.012,abs(z.y))*.8);
#ifndef EAU
    /* tapis */
    vec2 q=p.xz-vec2(.08,0);vec2 dd=abs(q)-vec2(.80,.43);float ta=max(dd.x,dd.y);
    if(ta<0.){vec3 em=vec3(.012,.155,.11),go=vec3(.72,.47,.16),iv=vec3(.66,.58,.44);b=em;
      b=mix(b,go,step(abs(ta+.05),.008)+step(abs(ta+.13),.006));if(ta>-.125&&ta<-.055){vec2 k=fract(q*12.)-.5;b=mix(b,iv,step(star(k,.27),0.)*.85);}
      float x=q.x-.18;float ar=x>0.?length(vec2(x+.06,abs(q.y)+.10))-.36:max(abs(q.y)-.255,-x-.78);ar=max(ar,ta+.14);
      if(ar<0.)b=mix(vec3(.03,.24,.175),vec3(.008,.11,.08),.35+.4*vn(q*60.));b=mix(b,go,step(abs(ar),.007));
      float ro2=star(q-vec2(.20,0),.085);if(ar<0.){b=mix(b,go,step(abs(ro2),.006)+step(abs(star(q-vec2(.20,0),.045)),.005));}
      b*=.86+.26*step(.5,fract(q.x*95.))*vn(q*130.);if(ta>-.008)b=go*.8;}
    float fr=step(.0,dd.x)*step(dd.x,.045)*step(dd.y,0.)*step(.35,fract(q.y*46.));b=mix(b,vec3(.70,.60,.44),fr);
#else
    float mo=.5+.5*sin(length(p.xz-E.xz)*34.-T*5.);b*=mix(1.,.62+.25*mo*step(B.x,.1)*B.y,smoothstep(.34,.10,length((p.xz-vec2(.42,0.))*vec2(.8,1.))));
#endif
    float ao=sat(.28+av*5.);
    col=b*(chaud*sh*(0.18+1.35*motif(p,.05))*1.9+mix(vec3(.40),vec3(.17,.2,.19),N)*ao);
    col=mix(fond,col,smoothstep(7.3,4.9,t));
  }else{col=fond;t=6.2;}
  float v=0.;float j=h1(gl_FragCoord.xy+fract(T)*37.);for(int i=ZERO;i<14;i++){vec3 p=ro+rd*mix(2.,min(t,6.),(float(i)+j)/14.);if(p.y>0.)v+=motif(p,.20);}
  col+=chaud*v/14.*mix(.20,.24,N);
#ifdef EAU
  /* gouttes : trois filets verticaux, devant ce qui est plus loin qu'eux */
  for(int k=ZERO;k<3;k++){float fk=float(k);vec2 ax=E.xz+vec2(.022*(fk-1.),.030*sin(fk*2.4)),o=ro.xz-ax;float tt=-dot(o,rd.xz)/dot(rd.xz,rd.xz);vec3 q=ro+rd*tt;float dy=E.y-q.y;
    if(tt<t&&dy>0.&&q.y>B.x){float c=abs(fract(sqrt(dy)*2.6-T*1.5+fk*.37)-.5);col+=vec3(.62,1.,.98)*smoothstep(.0085,.0015,length(q.xz-ax))*(.16+1.1*smoothstep(.20,.02,c))*smoothstep(0.,.05,dy)*smoothstep(0.,.06,q.y-B.x)*B.y;}}
#endif
  col=aces(col*1.08);col=pow(col,vec3(1./2.2));col+=(h1(gl_FragCoord.xy+T)-.5)/120.;O=vec4(col,1);}
`
export const FIGURE = COMMUN + ACTEUR
export const ABLUTIONS = COMMUN + '#define EAU\n' + ACTEUR
