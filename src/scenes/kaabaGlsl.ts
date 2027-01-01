import { COMMUN } from './glsl.ts'

/* Évocation de la Kaaba, à l'échelle : 1 unité = 1 mètre.
   +z : façade de la porte. -x,+z : angle de la Pierre noire. +x : côté du Hijr et de la gouttière.
   Le bandeau porte un entrelacs géométrique : on n'imite jamais une écriture sacrée. */
export const KAABA = COMMUN + `
uniform vec3 CO,CT;uniform float FO;
const float HX=5.85,HZ=5.05,H=13.1;
const vec3 CN=vec3(-HX,1.5,HZ);
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
/* repère de l'angle : t le long de l'angle, y, n vers l'extérieur */
vec3 angle(vec3 p){p-=CN;const float k=.70711;return vec3((p.x+p.z)*k,p.y,(p.z-p.x)*k);}
vec2 mini(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 carte(vec3 p){
  vec2 r=vec2(bx(p-vec3(0,H*.5,0),vec3(HX,H*.5,HZ)),1.);
  /* socle de marbre incliné */
  float s=bx(p-vec3(0,.2,0),vec3(HX+.5-p.y*.55,.3,HZ+.5-p.y*.55));r=mini(r,vec2(s*.85,2.));
  /* porte */
  r=mini(r,vec2(bx(p-vec3(-2.55,3.72,HZ+.02),vec3(1.02,1.62,.10))-.02,4.));
  /* Hijr : muret en demi-cercle */
  vec2 q=p.xz-vec2(HX+1.9,0);float h=max(abs(length(q)-5.3)-.62,-q.x);h=max(h,p.y-1.3);r=mini(r,vec2(h-.03,3.));
  /* gouttière dorée */
  r=mini(r,vec2(bx(p-vec3(HX+.75,H-.35,0),vec3(.95,.13,.17))-.02,5.));
  /* la Pierre noire et son cadre d'argent */
  vec3 a=angle(p);if(dot(a,a)<4.){float e=length(a.xy*vec2(1.32,1.));
    float cad=length(vec2(e-.42,(a.z-.03)*.9))-.125;cad=min(cad,max(e-.50,abs(a.z+.30)-.31));
    r=mini(r,vec2(cad*.72,6.));
    float pn=length((a-vec3(0,0,-.02))*vec3(1.30,1.,2.6))-.315+.007*sin(a.x*23.)*sin(a.y*19.+a.x*7.);r=mini(r,vec2(pn*.38,7.));}
  /* station d'Ibrahim : petit pavillon doré */
  vec3 m=p-vec3(-.9,0,HZ+11.5);float md=length(m.xz);if(md<4.){
    float c=max(md-.95,abs(m.y-.35)-.35);c=min(c,max(md-.66,abs(m.y-1.7)-1.1));c=min(c,length((m-vec3(0,2.75,0))*vec3(1.,.9,1.))-.70);c=min(c,max(md-.05,abs(m.y-3.7)-.5));r=mini(r,vec2(c*.9,8.));}
  return r;}
vec3 soleil(){return normalize(mix(vec3(-.80,.40,.36),vec3(-.30,.72,.62),N));}
vec3 ciel(vec3 d){
  float y=max(d.y,0.);vec3 l=soleil();
  vec3 j=mix(vec3(.86,.38,.12),vec3(.22,.25,.24),pow(sat(y*4.6),.8));j=mix(j,vec3(.022,.105,.135),smoothstep(.10,.52,y));
  float b=pow(sat(dot(normalize(vec3(d.x,d.y*.6,d.z)),normalize(vec3(.75,.10,-.65)))),5.);j+=vec3(.95,.38,.07)*b*exp(-y*3.5);
  float nu=fbm(d.xz/(d.y+.28)*1.5+T*.006);j=mix(j,vec3(1.,.55,.26),smoothstep(.44,.80,nu)*.55*sat(y*5.));
  vec3 n=mix(vec3(.045,.085,.082),vec3(.004,.012,.018),pow(sat(y*1.9),.5));
  vec2 g=vec2(atan(d.x,d.z)*34.,d.y*48.);vec2 i=floor(g);float e=h1(i);vec2 o=fract(g)-.5-(vec2(h1(i+3.),h1(i+8.))-.5)*.6;
  n+=vec3(.9,.95,1.)*step(.86,e)*smoothstep(.075,.0,length(o))*(.35+.65*sin(T*(.5+e)+e*50.)*sin(T*.3+e*9.))*sat(y*5.-.5);
  return mix(j,n,N);}
vec3 brume(){return mix(vec3(.52,.27,.12),vec3(.045,.065,.055),N);}
/* galerie et minarets, sur un cylindre lointain */
vec3 lointain(vec3 ro,vec3 rd){
  vec3 c=rd.y<0.?brume():ciel(rd);float a=dot(rd.xz,rd.xz);
  {/* minarets */float R2=92.,b=dot(ro.xz,rd.xz),q=ro.x*ro.x+ro.z*ro.z-R2*R2,t=(-b+sqrt(max(b*b-a*q,0.)))/a;vec3 p=ro+rd*t;float an=atan(p.x,p.z);
    float k=6.28318/7.,id=floor(an/k+.5),u=(an-id*k)*R2;u=abs(u)-4.6;float y=p.y;
    float w=2.1-.35*step(24.,y)-.35*step(40.,y)-.35*step(52.,y);w+=1.1*(smoothstep(1.3,0.,abs(y-24.))+smoothstep(1.1,0.,abs(y-40.))+.7*smoothstep(1.,0.,abs(y-52.)));
    w=y>58.?max(0.,1.05*(1.-(y-58.)/9.)):w;w=y>65.?.12:w;float m=smoothstep(.16,-.16,abs(u)-w)*step(y,70.);
    float om=.55+.45*sat(.5-u/max(w,.2)*.5);float li=smoothstep(1.4,0.,abs(y-22.))+smoothstep(1.4,0.,abs(y-38.))+smoothstep(1.2,0.,abs(y-50.));
    vec3 pi=mix(vec3(.78,.60,.43)*om,vec3(.13,.15,.13)*om+vec3(1.,.72,.36)*li*.75+vec3(.10,.16,.12)*exp(-y*.03),N);
    c=mix(c,mix(pi,brume(),mix(.38,.14,N)),m);}
  {/* galerie à deux niveaux */float R1=66.,b=dot(ro.xz,rd.xz),q=ro.x*ro.x+ro.z*ro.z-R1*R1,t=(-b+sqrt(max(b*b-a*q,0.)))/a;vec3 p=ro+rd*t;float y=p.y;
    if(y<19.6&&y>-1.){float u=atan(p.x,p.z)*R1/5.184;vec2 f=vec2((fract(u)-.5)*5.184,0.);float et=step(9.2,y);float yy=y-et*9.2;
      float ht=mix(5.6,5.2,et),w=1.78;f.y=yy-ht;float ar=f.y>0.?length(vec2(abs(f.x)+.55,f.y))-(w+.55):abs(f.x)-w;ar=max(ar,.25-yy);
      vec3 mur=mix(vec3(.50,.345,.215),vec3(.20,.20,.165),N)*(.82+.3*fbm(vec2(u*3.,y*.5)));
      float vo=step(ar,.55)*step(0.,f.y)*step(.5,fract(atan(f.y,f.x)*3.2));mur*=1.-.28*vo;
      mur=mix(mur,mix(vec3(.85,.58,.24),vec3(.62,.42,.18),N),smoothstep(.10,.04,abs(ar-.58))*.7);
      mur*=.72+.28*smoothstep(0.,.5,abs(y-9.)-.15);mur*=1.-.4*smoothstep(.35,.0,abs(y-8.75));
      float lam=exp(-dot(vec2(f.x,f.y+.6),vec2(f.x,f.y+.6))*.32);vec3 ins=mix(vec3(.19,.115,.06),vec3(.14,.09,.045),N)+vec3(1.,.64,.27)*lam*mix(.75,1.55,N);
      ins*=.65+.35*step(.28,abs(fract(u*2.)-.5));
      vec3 g=mix(mur,ins,smoothstep(.06,-.06,ar));
      float cr=abs(fract(u*4.)-.5);
      if(y<=18.3+.9*step(cr,.25))c=mix(g,brume(),mix(.20,.06,N));}
  }
  return c;}
/* entrelacs brodé : étoiles et croix, filets fins */
float entrelacs(vec2 p){vec2 z=zellige(p);float d=smoothstep(.055,.02,abs(z.y))+smoothstep(.045,.015,abs(z.y+.11));vec2 k=fract(p+.5)-.5;return sat(d+smoothstep(.03,.0,abs(star(k,.10)))+step(star(k,.05),0.));}
struct Mat{vec3 al;float po,me;vec3 n;};
Mat matiere(vec3 p,vec3 n,float id,float px){
  Mat m;m.n=n;m.al=vec3(.7);m.po=.3;m.me=0.;vec3 orr=vec3(1.,.68,.27);
  if(id<1.5){bool toit=n.y>.6;vec2 u=abs(n.z)>abs(n.x)?vec2(p.x*sign(n.z),p.y):vec2(-p.z*sign(n.x),p.y);
    /* soie noire : chevrons tissés, plis verticaux */
    float ch=abs(fract(u.x*1.6)-.5)*1.1+u.y*1.25;float ti=smoothstep(.42,.5,abs(fract(ch)-.5))*.6+smoothstep(.44,.5,abs(fract(ch*3.)-.5))*.25;
    float pl=sin(u.x*5.2+sin(u.y*.55)*.7)+.55*sin(u.x*11.7+u.y*.4+2.);float fo=.05+.06*smoothstep(8.,1.,p.y);
    vec3 tg=abs(n.z)>abs(n.x)?vec3(1,0,0):vec3(0,0,1);m.n=normalize(n+tg*pl*fo+vec3(0,1,0)*(fbm(u*1.3)-.5)*.035);
    m.al=vec3(.0060,.0066,.0068)*(1.+ti*1.5*smoothstep(.25,.02,px));m.po=.52+.20*ti;if(toit){m.al=vec3(.03);m.po=.05;m.n=n;return m;}
    /* coutures des pans */m.al*=1.-.5*smoothstep(.03+px,.0,abs(fract(u.x/.98)-.5)*.98)*.6;
    float o=0.;
    /* hizam */float b=abs(p.y-9.25);if(b<.62){o=smoothstep(.03+px,.0,abs(b-.56))+smoothstep(.02+px,.0,abs(b-.47));if(b<.44)o+=entrelacs(vec2(u.x*1.15,(p.y-9.25)*1.15+.5))*.95;o=max(o,.16);}
    /* médaillons sous le bandeau */vec2 k=vec2((fract(u.x/2.9+.5)-.5)*2.9,p.y-7.95);float md=star(k,.34);if(md<.1)o=max(o,smoothstep(.03+px,.0,abs(md))+smoothstep(.025+px,0.,abs(md+.12))+step(star(k,.10),0.));
    /* rideau brodé autour de la porte */if(n.z>.5){vec2 c=vec2(p.x+2.55,p.y-4.05);float cd=max(abs(c.x)-1.62,abs(c.y)-2.35);if(cd<0.){o=max(o,smoothstep(.04+px,0.,abs(cd+.06))+smoothstep(.03+px,0.,abs(cd+.17)));if(cd<-.2)o=max(o,entrelacs(c*1.7+.5)*.85);o=max(o,.10);}}
    o=sat(o);m.al=mix(m.al,orr*.62*(.8+.4*vn(u*40.)),o);m.me=o*.9;m.po=mix(m.po,.62,o);return m;}
  if(id<3.5){float v=fbm(p.xz*.9+fbm(p.zy*1.6)*2.);m.al=mix(vec3(.62,.56,.47),vec3(.45,.41,.34),v);m.po=.55;if(id>2.5&&n.y>.5)m.al*=.9;return m;}
  if(id<4.5){vec2 c=vec2(p.x+2.55,p.y-3.72);vec2 k=vec2(abs(c.x)-.49,(fract(c.y/.62)-.5)*.62);float pa=max(abs(k.x)-.36,abs(k.y)-.22);float jo=smoothstep(.02+px,.0,abs(c.x));
    m.al=orr*(.82+.25*vn(c*22.))*(1.-.45*jo);m.al*=.72+.4*smoothstep(.03,.0,abs(pa))+.18*entrelacs(c*3.4)*step(pa,-.04);m.n=normalize(n+vec3(.16*sin(c.x*26.),.16*sin(c.y*22.),0)*step(pa,0.)*.6);m.me=1.;m.po=.85;return m;}
  if(id<5.5){m.al=orr;m.me=1.;m.po=.85;return m;}
  if(id<6.5){vec3 a=angle(p);float an=atan(a.y,a.x*1.3);float cl=length(vec2((fract(an*3.1831)-.5)*.13,length(a.xy*vec2(1.3,1.))-.43));m.al=vec3(.76,.77,.76)*(.88+.16*fbm(a.xy*9.));m.al*=1.-.55*smoothstep(.006,.002,abs(cl-.017));m.al*=1.+.35*smoothstep(.014,.0,cl);m.me=1.;m.po=.9;return m;}
  if(id<7.5){vec3 a=angle(p);float f=vn(a.xy*13.);m.al=mix(vec3(.007,.005,.005),vec3(.022,.011,.008),f*f);m.n=normalize(n+.22*(vec3(vn(a.xy*15.),vn(a.yx*13.+4.),vn(a.xy*17.+9.))-.5));m.po=.42;return m;}
  {vec3 q=p-vec3(-.9,0,HZ+11.5);float an=atan(q.x,q.z);m.al=orr*.9;m.me=1.;m.po=.85;if(q.y<.7){m.al=vec3(.72,.67,.58);m.me=0.;m.po=.5;}else if(q.y<2.6){float gr=step(.80,abs(fract(an*1.91)-.5)*2.)+step(.86,abs(fract(q.y*1.05)-.5)*2.);m.al=mix(vec3(.10,.13,.10),orr*.9,sat(gr));m.me=sat(gr);}return m;}}
float ombre(vec3 p,vec3 l){float r=1.,t=.15;for(int i=ZERO;i<20;i++){float h=carte(p+l*t).x;r=min(r,11.*h/t);t+=clamp(h,.12,2.6);if(r<.01||t>32.)break;}return sat(r);}
vec3 eclat(vec3 p,vec3 rd,vec3 n,Mat m,float om,float ao,vec3 refl){
  vec3 l=soleil();vec3 so=mix(vec3(1.,.64,.33)*3.9,vec3(.92,.94,.86)*.85,N);
  float df=sat(dot(m.n,l))*om;vec3 am=mix(mix(vec3(.22,.16,.11),vec3(.20,.27,.28),.5+.5*m.n.y),mix(vec3(.17,.14,.09),vec3(.05,.08,.08),.5+.5*m.n.y),N);
  /* projecteurs de la galerie, la nuit */vec3 l2=normalize(vec3(.8,.35,.4)),l3=normalize(vec3(-.9,.3,-.2));vec3 pr=N*vec3(1.,.86,.62)*(sat(dot(m.n,l2))+.8*sat(dot(m.n,l3)))*.55;
  vec3 c=m.al*(1.-m.me*.75)*(so*df+(am+pr)*ao);
  vec3 h=normalize(l-rd);float e=mix(14.,150.,m.po*m.po);float sp=pow(sat(dot(m.n,h)),e)*(e*.055)*om;
  float fr=mix(.045,.75,m.me)+(1.-mix(.045,.75,m.me))*pow(1.-sat(dot(m.n,-rd)),5.);
  vec3 te=mix(vec3(1.),m.al,m.me);c+=te*so*sp*mix(.055,.50,m.me);c+=te*refl*fr*m.po*ao*mix(.50,1.15,m.me);
  /* lustre de la soie */c+=vec3(.55,.50,.42)*mix(1.,.65,N)*pow(1.-sat(dot(n,-rd)),2.5)*mix(.045,.075,N)*(1.-m.me)*ao;
  return c;}
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-R)/R.y;vec3 f=normalize(CT-CO),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);vec3 ro=CO,rd=normalize(f*FO+uv.x*r+uv.y*u);
  vec3 l=soleil(),col;float t=.4,tp=rd.y<0.?-ro.y/rd.y:1e4,id=0.;
  /* on saute directement au volume utile */
  {vec3 c=vec3(1.5,6.,3.);float b=dot(ro-c,rd),q=dot(ro-c,ro-c)-17.5*17.5,d=b*b-q;if(d<0.)t=1e5;else t=max(t,-b-sqrt(d));}
  float mt=min(tp,75.);for(int i=ZERO;i<84&&t<mt;i++){vec2 h=carte(ro+rd*t);if(h.x<.0009*t){id=h.y;break;}t+=h.x;}
  float px=2.4*min(t,tp)/(R.y*FO);bool touche=id>.5&&t<mt,sol=!touche&&tp<68.;
  vec3 p=ro,n=vec3(0,1,0),vers=rd;Mat m;m.al=vec3(0);m.po=0.;m.me=0.;m.n=n;
  if(touche){p=ro+rd*t;float e=max(.003,.0009*t);n=vec3(0);for(int i=ZERO;i<4;i++){vec3 k=.5773*(2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.);n+=k*carte(p+k*e).x;}n=normalize(n);
    m=matiere(p,n,id,px);vers=reflect(rd,m.n);vers.y=abs(vers.y)*.9+.02;}
  else if(sol){t=tp;p=ro+rd*t;
    /* marbre blanc en anneaux autour de la Kaaba */
    float ra=length(p.xz),an=atan(p.x,p.z),an0=floor(ra/1.35);float nb=floor(6.28318*(an0+.5)*1.35/1.9);float k=an/6.28318*nb+h1(vec2(an0,3.))*7.;
    float jo=min(.5-abs(fract(ra/1.35)-.5),(.5-abs(fract(k)-.5))*1.4)*1.35;float jn=smoothstep(.022+px,.0,jo)*smoothstep(50.,12.,t);
    float v=fbm(p.xz*.42+fbm(p.xz*.9)*1.6);m.al=mix(vec3(.66,.60,.51),vec3(.47,.43,.36),v)*(.92+.14*h1(vec2(floor(k),an0)));m.al*=1.-.30*jn;
    /* liseré sombre et or à intervalles réguliers */float an1=abs(mod(ra,13.5)-6.75);m.al=mix(m.al,vec3(.30,.21,.12),smoothstep(.24+px,.16,an1)*.75);m.al=mix(m.al,vec3(.80,.56,.24),smoothstep(.06+px,.02,abs(an1-.30))*.8);
    m.po=.9;m.n=normalize(vec3((vn(p.xz*1.6)-.5)*.010,1.,(vn(p.zx*1.6+7.)-.5)*.010));vers=reflect(rd,m.n);}
  vec3 fond=lointain(p,vers);if(id>5.5&&id<7.5)fond=mix(fond,mix(vec3(.50,.36,.25),vec3(.24,.24,.20),N)*(.45+.8*smoothstep(-.3,.7,vers.y)),.72);
  if(sol){/* reflet de la Kaaba dans le marbre */vec3 iv=1./vers,a1=(vec3(-HX,0,-HZ)-p)*iv,a2=(vec3(HX,H,HZ)-p)*iv,mi=min(a1,a2),ma=max(a1,a2);float n1=max(mi.x,max(mi.y,mi.z)),n2=min(ma.x,min(ma.y,ma.z));
    if(n1<n2&&n1>0.){vec3 q=p+vers*n1;float ba=smoothstep(.62,.5,abs(q.y-9.25));bool face=mi.z>mi.x&&vers.z<0.;float po=face?step(max(abs(q.x+2.55)-1.02,abs(q.y-3.72)-1.62),0.):0.;
      fond=mix(vec3(.035,.032,.028),vec3(1.,.66,.26)*mix(.85,.42,N),max(ba*.75,po));}}
  if(touche||sol){float om=dot(n,l)>0.?ombre(p+n*.04,l):0.;float ao=touche?sat(.35+carte(p+n*.5).x*1.3)*mix(.6,1.,sat(p.y/2.2)):sat(.42+carte(p+vec3(0,.7,0)).x*.75);
    col=eclat(p,rd,n,m,om,ao,touche?fond:vec3(0));
    if(sol){float fr=.13+.72*pow(1.-sat(-rd.y),3.);col=mix(col,min(fond,vec3(2.)),fr*.9);col=mix(col,brume(),smoothstep(38.,68.,t)*.5);}
  }else col=fond;
  /* halo doux et poussière de lumière */
  float ha=exp(-dot(uv-vec2(.0,.10),uv-vec2(.0,.10))*1.3);col+=mix(vec3(.10,.045,.012),vec3(.050,.045,.028),N)*ha*(touche?.10:.34);
  col*=mix(.98,.95,N);col=aces(col);col=pow(col,vec3(1./2.2));col*=1.-.20*dot(uv*vec2(R.y/R.x,1.)*.62,uv*vec2(R.y/R.x,1.)*.62);col+=(h1(gl_FragCoord.xy*1.1+T)-.5)/120.;O=vec4(col,1);}
`
