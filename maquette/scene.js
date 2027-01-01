/* Qurb : deux scènes calculées par la carte graphique.
   Salle  : la lumière traverse les ouvertures du moucharabieh et se pose sur le marbre.
   Prière : une figure sans visage, qui passe réellement d'une position à l'autre. */
window.QurbScene=(()=>{
const COMMUN=`#version 300 es
precision highp float;
out vec4 O;
uniform vec2 R;uniform float T,N;uniform vec2 W;
#define sat(x) clamp(x,0.,1.)
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}
/* étoile à huit branches : union de deux carrés */
float star(vec2 p,float s){p=abs(p);return min(max(p.x,p.y),max(p.x+p.y,abs(p.x-p.y))*.7071)-s;}
/* relief étoile et croix, hauteur et filet */
vec2 zellige(vec2 p){vec2 q=fract(p)-.5;float d=star(q,.335);float e=abs(d);return vec2(smoothstep(.0,.055,e),d);}
vec3 aces(vec3 x){return sat((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14));}
`;
const SALLE=COMMUN+`
uniform float L[31];uniform float J;uniform vec3 CO,CT;uniform float EX,FO;
const float B=1.15,HW=2.74,SP=6.75;
const vec2 CR=vec2(0.,SP+1.72);
/* arc brisé : négatif à l'intérieur */
float arche(vec2 p,float g){float w=HW+g,c=.62,r=w+c,y=p.y-SP;p.x=abs(p.x);
  float a=y>0.?length(vec2(p.x+c,y))-r:p.x-w;return max(a,B-g-p.y);}
/* rosace de la clef : dernière ouverture */
float rosace(vec2 p){p-=CR;float l=length(p),a=atan(p.y,p.x),k=6.28318/12.;a=mod(a+k*.5,k)-k*.5;vec2 q=l*vec2(cos(a),sin(a));
  float pet=max(abs(q.y)*1.9+abs(q.x-.86)*.72-.3,-(l-.5));return min(star(p,.27),pet);}
/* ouverture : distance et intensité */
vec2 ouv(vec2 p){
  vec2 c=vec2(floor(p.x+.5),floor(p.y-B-.28));float li=0.,d=9.;
  if(abs(c.x)<2.5&&c.y>-.5&&c.y<5.5){d=star(p-vec2(c.x,c.y+B+.78),.345);int i=int(c.y)*5+int(c.x)+2;li=L[i];}
  float r=rosace(p);if(r<d){d=r;li=L[30];}
  return vec2(d,li);}
vec3 sol_dir(){return normalize(vec3(.20+W.x*.22+.03*sin(T*.11),-.60,1.));}
float passe(vec3 p,vec3 s,float flou){vec2 q=p.xy-s.xy/s.z*p.z;if(abs(q.x)>2.9||q.y<B-.2||q.y>SP+3.4)return 0.;vec2 o=ouv(q);return o.y*smoothstep(flou,-flou,o.x+flou*.25);}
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
  float gl=0.;for(int i=0;i<30;i++){vec2 c=vec2(float(i%5)-2.,float(i/5)+B+.78);vec2 q=p-c;gl+=L[i]/(1.+5.5*dot(q,q));}{vec2 q=p-CR;gl+=2.2*L[30]/(1.+3.*dot(q,q));}
  float amb=mix(.62,.34,N);
  if(a>0.){vec3 c=pierre(p,n,po);vec3 ld=normalize(vec3(-.55,.75,.62));float df=sat(dot(n,ld));
    float vig=mix(1.,.45,sat((p.y-7.5)/5.))*mix(.62,1.,sat(p.y/2.5));
    vec3 r=c*(amb*(.35+df)*vig)*mix(vec3(1.02,.97,.9),vec3(.7,.95,1.),N)+c*chaud*gl*mix(.16,.30,N);
    float sp=pow(sat(dot(reflect(rd,n),ld)),22.)*po;r+=sp*mix(vec3(1.,.9,.7),vec3(.45,.6,.6),N)*.5;
    /* retour d'ombre de l'arc */r*=mix(1.,.55,smoothstep(.16,0.,a));return r;}
  /* panneau ajouré, épaisseur vue en biais */
  vec2 o=ouv(p);vec2 prof=rd.xy/max(-rd.z,.2)*-.20;vec2 o2=ouv(p-prof);
  vec2 q=fract(vec2(p.x+.5,p.y-B-.28))-.5;float rel=star(q,.345);
  vec3 bois=mix(vec3(.05,.135,.10),vec3(.022,.05,.04),N);bois*=.8+.5*fbm(p*vec2(5.,22.));
  float bi=smoothstep(.0,.07,abs(rel));vec3 nn=normalize(vec3((star(q+vec2(.01,0),.345)-rel)*60.*(1.-bi),(star(q+vec2(0,.01),.345)-rel)*60.*(1.-bi),1.));
  float df=sat(dot(nn,normalize(vec3(-.5,.8,.55))));
  /* croix incrustées */vec2 k=fract(vec2(p.x,p.y-B-.78))-.5;float cx=min(max(abs(k.x)-.05,abs(k.y)-.17),max(abs(k.y)-.05,abs(k.x)-.17));if(p.y>SP+.35||p.y<B+.5||abs(p.x)>2.3)cx=1.;
  vec3 c=bois*(amb*(.5+df*1.1))+bois*chaud*gl*.95;
  c=mix(c,vec3(.80,.53,.18)*(amb*.55+gl*.35),smoothstep(.018,.0,abs(cx))*.85);
  float fil=smoothstep(.03,.012,abs(o.x-.022));c=mix(c,vec3(.95,.66,.26)*(amb*.7+gl*.42+o.y*.8),fil);
  /* ombre portée de l'arc sur le panneau */c*=mix(.35,1.,smoothstep(0.,-.42,a+max(0.,(p.y-SP)*.03)));
  /* l'ouverture */
  float in1=smoothstep(net,-net,o.x),in2=smoothstep(net,-net,o2.x);
  vec3 tranche=mix(vec3(.02,.05,.04),vec3(.60,.27,.06),o.y)*(.55+.45*o.y);
  float cc=sat(1.-length(p-prof-vec2(floor(p.x+.5),floor(p.y-B-.28)+B+.78))*1.9);
  vec3 ciel=mix(mix(vec3(.014,.04,.034),vec3(.01,.022,.02),N),mix(vec3(.80,.32,.05),vec3(1.55,.92,.30),cc),o.y);
  if(J>-.5&&J<30.5){int j=int(J+.5);vec2 jc=j==30?CR:vec2(float(j%5)-2.,float(j/5)+B+.78);float dj=star(p-jc,.345);float pu=.5+.5*sin(T*1.5);
    c+=vec3(1.,.66,.24)*(smoothstep(.035,.0,abs(dj-.02))*(1.1+pu)+.20*exp(-5.*max(dj,0.))*(.5+pu))*(1.-L[j]);ciel+=vec3(.20,.115,.035)*(.6+.8*pu)*step(dj,0.)*(1.-L[j]);}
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
  for(int i=0;i<K;i++){vec3 p=ro+rd*mix(t0,mt,(float(i)+j)/float(K));if(p.y>0.&&p.z>0.)v+=passe(p,s,.05+p.z*.02)*exp(-p.z*.13);}
  v*=(mt-t0)/float(K);float pou=.7+.6*vn(vec2(gl_FragCoord.x/R.x*7.+T*.05,gl_FragCoord.y/R.x*7.-T*.07));
  col+=chaud*v*mix(.23,.18,N)*pou;
  /* poussière */
  for(int k=0;k<2;k++){vec2 g=uv*(5.+3.*float(k))+vec2(T*.05,-T*.035*(1.+float(k)))+W*.3;vec2 id=floor(g);vec2 o=fract(g)-.5-(vec2(h1(id),h1(id+7.))-.5)*.7;float tw=.5+.5*sin(T*1.2+h1(id+3.)*40.);col+=chaud*smoothstep(.035,.0,length(o))*tw*sat(v*1.4)*.55*step(.45,h1(id+11.));}
  col*=EX;col=aces(col);col=pow(col,vec3(1./2.2));col+=(h1(gl_FragCoord.xy*1.3+T)-.5)/110.;O=vec4(col,1);}
`;
const FIGURE=COMMUN+`
uniform vec3 P[14];uniform vec4 G;uniform float A;
/* P : 0 tête 1 cou 2 bassin 3,4 genoux 5,6 chevilles 7,8 épaules 9,10 coudes 11,12 mains 13 pointes  G : largeurs de tunique */
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 ba=b-a;float l2=max(dot(ba,ba),1e-5),rr=r1-r2,a2=l2-rr*rr,il=1./l2;vec3 pa=p-a;float y=dot(pa,ba),z=y-l2;vec3 c=pa*l2-ba*y;float x2=dot(c,c),y2=y*y*l2,z2=z*z*l2,k=sign(rr)*rr*rr*x2;
  if(sign(z)*a2*z2>k)return sqrt(x2+z2)*il-r2;if(sign(y)*a2*y2<k)return sqrt(x2+y2)*il-r1;return (sqrt(x2*a2*il)+y*rr)*il-r1;}
vec2 corps(vec3 p){
  vec3 g=(P[3]+P[4])*.5,c=(P[5]+P[6])*.5;vec3 q=p;
  float jb=min(cone(q,P[2]+vec3(0,0,-.07),P[3],.105,.082),cone(q,P[2]+vec3(0,0,.07),P[4],.105,.082));
  jb=smin(jb,min(cone(q,P[3],P[5],.082,.06),cone(q,P[4],P[6],.082,.06)),.05);
  float an=atan(p.z,p.x-g.x);float pli=sin(an*9.+p.y*2.)*.006*G.w*sat((.95-p.y)*2.);
  float ro=cone(q,P[2],g,G.x,G.y);ro=smin(ro,cone(q,g,c+vec3(0,.03,0),G.y,G.z),.09)-pli;
  vec3 ep=(P[7]+P[8])*.5;
  float to=cone(q,P[2],ep-vec3(0,.02,0)+normalize(P[2]-ep)*.06,.150,.135);to=smin(to,cone(q,P[7]*.82+ep*.18,P[8]*.82+ep*.18,.088,.088),.11);
  float d=smin(smin(jb,ro,.10),to,.12);
  float br=min(cone(q,P[7],P[9],.072,.062),cone(q,P[8],P[10],.072,.062));br=smin(br,min(cone(q,P[9],P[11],.064,.060),cone(q,P[10],P[12],.064,.060)),.03);
  d=smin(d,br,.045);
  float pe=cone(q,P[1],P[0],.052,.055);pe=smin(pe,length((q-P[0])*vec3(1.02,.90,1.10))-.108,.05);
  vec3 dl=normalize(P[11]-P[9]),dr=normalize(P[12]-P[10]);pe=min(pe,min(cone(q,P[11]+dl*.03,P[11]+dl*.12,.036,.024),cone(q,P[12]+dr*.03,P[12]+dr*.12,.036,.024)));
  pe=min(pe,min(cone(q,P[5],P[5]+P[13],.045,.032),cone(q,P[6],P[6]+P[13],.045,.032)));
  return pe<d?vec2(pe,1.):vec2(d,0.);}
float ld(vec3 p){return corps(p).x;}
vec3 ls(){return normalize(vec3(-.52,.78,-.62));}
float motif(vec3 p,float flou){vec3 l=ls();vec2 q=(p.xy-l.xy/l.z*(p.z+1.7));q=q*2.9+vec2(.5,.1);vec2 f=fract(q)-.5;float fen=smoothstep(2.7,2.3,abs(q.x-.6))*smoothstep(8.6,8.2,q.y)*smoothstep(1.8,2.1,q.y);return smoothstep(flou,-flou,star(f,.33))*fen;}
float ombre(vec3 p,vec3 l){float r=1.,t=.03;for(int i=0;i<18;i++){float h=ld(p+l*t);r=min(r,9.*h/t);t+=clamp(h,.02,.13);if(r<.01||t>2.2)break;}return sat(r);}
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-R)/R.y;float a=A+W.x*.5+.05*sin(T*.3);
  vec3 ct=vec3(.05,1.01,0),ro=ct+vec3(sin(a)*3.9,.62+W.y*.25,cos(a)*3.9);vec3 f=normalize(ct-ro),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);vec3 rd=normalize(f*3.05+uv.x*r+uv.y*u);
  vec3 l=ls(),chaud=vec3(1.,.72,.38);vec3 col;
  float g=exp(-dot(uv-vec2(-.42,.5),uv-vec2(-.42,.5))*1.1);vec2 w=uv*2.7+vec2(.5+a*1.2,.2);vec2 z0=zellige(w);float gr=.75+.5*fbm(w*3.);vec3 fond=mix(vec3(.43,.335,.215),vec3(.012,.034,.026),N)*gr;fond=mix(fond,mix(vec3(.012,.135,.10),vec3(.006,.05,.038),N)*(.8+.4*vn(floor(w)*5.1)),smoothstep(0.,-.03,z0.y));fond=mix(fond,vec3(.66,.44,.16),smoothstep(.028,.010,abs(z0.y))*.75);fond*=.55+.75*g;fond+=vec3(.30,.19,.07)*g*.45;
  /* corps */
  float t=2.3;bool hit=false;vec2 m;for(int i=0;i<64;i++){m=corps(ro+rd*t);if(m.x<.0015){hit=true;break;}t+=m.x*.9;if(t>6.2)break;}
  float ty=rd.y<0.?-ro.y/rd.y:1e4;
  if(hit&&t<ty){vec3 p=ro+rd*t;vec2 e=vec2(.003,0);vec3 n=normalize(vec3(ld(p+e.xyy)-ld(p-e.xyy),ld(p+e.yxy)-ld(p-e.yxy),ld(p+e.yyx)-ld(p-e.yyx)));
    vec3 al=m.y<.5?mix(vec3(.80,.76,.67),vec3(.66,.66,.60),N):vec3(.60,.42,.24);
    float ti=m.y<.5?.94+.1*vn(p.xy*90.)*vn(p.zy*90.):1.;al*=ti;
    float df=sat(dot(n,l)),sh=df>0.?ombre(p+n*.01,l):0.;float mo=.30+.95*motif(p,.05);
    float ao=sat(.45+ld(p+n*.10)*5.5);float ci=.5+.5*n.y;float con=sat(dot(n,normalize(vec3(.5,.35,.9))));
    float ri=pow(1.-sat(dot(-rd,n)),3.);
    col=al*(chaud*df*sh*mo*2.7+mix(vec3(.30,.34,.30),vec3(.12,.20,.18),N)*ci*ao+vec3(.42,.36,.28)*con*ao*mix(.75,.5,N)+vec3(.10,.30,.22)*sat(-n.y)*.5*ao);
    col+=chaud*ri*sat(dot(n,vec3(-.4,.5,-.75))+.5)*.75*ao;
  }else if(ty<7.5){vec3 p=ro+rd*ty;t=ty;
    float ve=fbm(p.xz*3.+fbm(p.xz*5.)*1.4);vec2 z=zellige(p.xz*.95+vec2(.5));
    vec3 b=mix(vec3(.60,.50,.36),vec3(.035,.066,.055),N)*(.7+.5*ve);b=mix(b,mix(vec3(.06,.22,.165),vec3(.016,.09,.068),N),smoothstep(0.,-.03,z.y)*.9);b=mix(b,vec3(.78,.54,.22),smoothstep(.03,.012,abs(z.y))*.8);
    /* tapis */
    vec2 q=p.xz-vec2(.08,0);vec2 dd=abs(q)-vec2(.80,.43);float ta=max(dd.x,dd.y);
    if(ta<0.){vec3 em=vec3(.012,.155,.11),go=vec3(.72,.47,.16),iv=vec3(.66,.58,.44);b=em;
      b=mix(b,go,step(abs(ta+.05),.008)+step(abs(ta+.13),.006));if(ta>-.125&&ta<-.055){vec2 k=fract(q*12.)-.5;b=mix(b,iv,step(star(k,.27),0.)*.85);}
      float x=q.x-.18;float ar=x>0.?length(vec2(x+.06,abs(q.y)+.10))-.36:max(abs(q.y)-.255,-x-.78);ar=max(ar,ta+.14);
      if(ar<0.)b=mix(vec3(.03,.24,.175),vec3(.008,.11,.08),.35+.4*vn(q*60.));b=mix(b,go,step(abs(ar),.007));
      float ro2=star(q-vec2(.20,0),.085);if(ar<0.){b=mix(b,go,step(abs(ro2),.006)+step(abs(star(q-vec2(.20,0),.045)),.005));}
      b*=.86+.26*step(.5,fract(q.x*95.))*vn(q*130.);if(ta>-.008)b=go*.8;}
    float fr=step(.0,dd.x)*step(dd.x,.045)*step(dd.y,0.)*step(.35,fract(q.y*46.));b=mix(b,vec3(.70,.60,.44),fr);
    float sh=ombre(p+vec3(0,.004,0),l);float ao=sat(.28+ld(p+vec3(0,.05,0))*5.);
    col=b*(chaud*sh*(0.18+1.35*motif(p,.05))*1.9+mix(vec3(.40),vec3(.17,.2,.19),N)*ao);
    col=mix(fond,col,smoothstep(7.3,4.9,t));
  }else{col=fond;t=6.2;}
  float v=0.;float j=h1(gl_FragCoord.xy+fract(T)*37.);for(int i=0;i<14;i++){vec3 p=ro+rd*mix(2.,min(t,6.),(float(i)+j)/14.);if(p.y>0.)v+=motif(p,.20);}
  col+=chaud*v/14.*mix(.20,.24,N);
  col=aces(col*1.08);col=pow(col,vec3(1./2.2));col+=(h1(gl_FragCoord.xy+T)-.5)/120.;O=vec4(col,1);}
`;
const VS=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
function vue(canvas,src,echelle,regler){
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return null;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
  const pr=gl.createProgram(),fs=sh(gl.FRAGMENT_SHADER,src);gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,fs);gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.error(gl.getShaderInfoLog(fs)||gl.getProgramInfoLog(pr));return null}
  gl.useProgram(pr);const U={},u=n=>U[n]??=gl.getUniformLocation(pr,n);
  let q=echelle,id=0,der=0,lent=0,n=0,t0=performance.now();
  const taille=()=>{const w=Math.max(2,Math.round(canvas.clientWidth*q)),h=Math.max(2,Math.round(canvas.clientHeight*q));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}};
  const dessin=now=>{taille();gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(u('R'),canvas.width,canvas.height);gl.uniform1f(u('T'),(now-t0)/1000);regler(gl,u,now);gl.drawArrays(gl.TRIANGLES,0,3)};
  const tour=now=>{id=requestAnimationFrame(tour);if(document.hidden||now-der<30)return;const dt=now-der;der=now;
    /* si l'appareil peine, on réduit la finesse plutôt que la fluidité */
    if(++n>12&&dt<400){lent=lent*.9+dt*.1;if(n%24===0&&lent>46&&q>.55){q*=.84}}
    dessin(now)};
  return{jouer(){if(!id){der=performance.now();n=0;lent=33;id=requestAnimationFrame(tour)}},arreter(){cancelAnimationFrame(id);id=0},une(){dessin(performance.now())},get finesse(){return q},calme};
}
const amorti=(a,b,k)=>a+(b-a)*k;
/* inclinaison : doigt ou souris */
const W=[0,0],WC=[0,0];addEventListener('pointermove',e=>{WC[0]=e.clientX/innerWidth*2-1;WC[1]=1-e.clientY/innerHeight*2},{passive:true});
const suivre=()=>{W[0]=amorti(W[0],WC[0],.05);W[1]=amorti(W[1],WC[1],.05)};
const ease=t=>t<0?0:t>1?1:1-Math.pow(1-t,4),dbl=t=>t<0?0:t>1?1:t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function salle(canvas){
  const S={faits:0,jour:-1,nuit:0,nu:0,debut:0,mode:'repos',t:0,cible:0};const L=new Float32Array(31);
  const centre=i=>i===30?[0,8.47]:[i%5-2,Math.floor(i/5)+1.93];
  const v=vue(canvas,SALLE,Math.min(devicePixelRatio||1,1.5)*.78,(gl,u,now)=>{suivre();
    const e=(now-S.t)/1000;S.nu=amorti(S.nu,S.nuit,.1);
    for(let i=0;i<31;i++){let b=i<S.faits?1:0;if(S.mode==='entree'&&b)b=ease((e-.25-i*.055)/1.1);if(S.mode==='fin'&&i===S.cible)b=ease((e-.55)/1.5)*(1+.9*Math.exp(-Math.pow((e-1.15)*1.9,2)));L[i]=b}
    gl.uniform1fv(u('L'),L);gl.uniform1f(u('J'),S.jour);gl.uniform1f(u('N'),S.nu);gl.uniform2f(u('W'),W[0],W[1]);
    const as=canvas.width/canvas.height;/* cadrage : l'arche entière, puis le sol */
    const ht=Math.max(1/as,2.17),zo=ht*as,fo=2.15,D=10.3*zo;let o=[W[0]*.5,4.5+W[1]*.25,D],c=[W[0]*.1,3.95-(ht-1.55)*1.9,0],ex=1.05;
    if(S.mode==='entree'){const k=ease(e/2.4);o[2]+=2.2*(1-k);o[1]-=.6*(1-k);ex*=.35+.65*k}
    if(S.mode==='fin'){const k=calme?1:dbl((e-1.1)/3.1),[x,y]=centre(S.cible);o[2]=11.6*zo;c[1]-=.75;const o0=[x+.25,y-.1,2.5],c0=[x,y,0];o=o.map((n,i)=>o0[i]+(n-o0[i])*k);c=c.map((n,i)=>c0[i]+(n-c0[i])*k);ex*=1+.7*Math.exp(-Math.pow((e-1.3)*1.6,2))}
    gl.uniform3f(u('CO'),...o);gl.uniform3f(u('CT'),...c);gl.uniform1f(u('EX'),ex);gl.uniform1f(u('FO'),fo)});
  return v&&{...v,etat:S,regler(o){Object.assign(S,o)},entree(){S.mode=calme?'repos':'entree';S.t=performance.now()},fin(i){S.mode='fin';S.cible=i;S.t=performance.now()-(calme?9e3:0)}};
}
/* Positions : côté droit de la figure = +z. Elle regarde vers +x. */
const sy=(x,y,z)=>[[x,y,-z],[x,y,z]];
const pose=(t,c,b,g,ch,e,co,m,po,G)=>[t,c,b,...g,...ch,...e,...co,...m,po].flat().concat(G);
const D_=[[.02,1.60,0],[0,1.45,0],[0,.92,0],sy(.02,.49,.09),sy(0,.08,.09),sy(0,1.37,.175)];
const PO={
 takbir:pose(...D_,sy(.07,1.13,.33),sy(.17,1.36,.27),[.13,-.03,0],[.16,.165,.205,1]),
 debout:pose(...D_,sy(.045,1.09,.255),[[.15,1.135,-.075],[.168,1.10,.075]],[.13,-.03,0],[.16,.165,.205,1]),
 ruku:pose([.69,1.0,0],[.52,.985,0],[-.13,.855,0],sy(-.05,.48,.10),sy(0,.08,.10),sy(.40,.965,.165),sy(.20,.71,.205),sy(-.005,.54,.12),[.13,-.03,0],[.155,.15,.17,.7]),
 droit:pose(...D_,sy(-.02,1.08,.245),sy(.05,.83,.225),[.13,-.03,0],[.16,.165,.205,1]),
 sujud:pose([.545,.125,0],[.43,.225,0],[-.10,.50,0],sy(.04,.09,.12),sy(-.37,.075,.10),sy(.335,.295,.155),sy(.29,.13,.34),sy(.49,.045,.235),[-.09,-.03,0],[.165,.115,.075,0]),
 assis:pose([.02,.965,0],[-.02,.81,0],[-.12,.25,0],sy(.29,.10,.13),sy(-.16,.07,.10),sy(-.05,.735,.165),sy(.05,.475,.225),sy(.25,.27,.13),[-.10,-.02,0],[.17,.12,.085,0])};
function priere(canvas){
  let de=PO.takbir.slice(),a=de.slice(),vers=de,t=0,nu=0,ang=.42,angC=.42;const S={nuit:0};
  const v=vue(canvas,FIGURE,Math.min(devicePixelRatio||1,1.7)*.86,(gl,u,now)=>{suivre();nu=amorti(nu,S.nuit,.1);ang=amorti(ang,angC,.12);
    const k=calme?1:dbl((now-t)/1150);for(let i=0;i<a.length;i++)a[i]=de[i]+(vers[i]-de[i])*k;
    gl.uniform3fv(u('P'),new Float32Array(a.slice(0,42)));gl.uniform4f(u('G'),...a.slice(42));gl.uniform1f(u('A'),ang);gl.uniform1f(u('N'),nu);gl.uniform2f(u('W'),W[0]*.3,W[1])});
  if(!v)return null;let x0=null;
  canvas.addEventListener('pointerdown',e=>{x0=e.clientX;canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(x0!==null){angC-=(e.clientX-x0)*.011;x0=e.clientX}});
  for(const n of['pointerup','pointercancel'])canvas.addEventListener(n,()=>x0=null);
  return{...v,etat:S,pose(n){de=a.slice();vers=PO[n];t=performance.now()},tourner(d){angC+=d}};
}
return{salle,priere};
})();
