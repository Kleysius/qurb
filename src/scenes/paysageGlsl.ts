import { COMMUN } from './glsl.ts'

/* Un seul paysage, réglé autrement à chaque fois : dunes, montagne, mer, et l'heure du ciel. */
export const PAYSAGE = COMMUN + `
/* H : hauteur des dunes, de la montagne, niveau de la mer, étoiles  S : direction et force de l'astre, ou de la lune  D : décalage du terrain
   C : zénith, horizon, astre, sable */
uniform vec4 H,S;uniform vec2 D;uniform vec3 C[4];
float crete(vec2 p){float a=.5,s=0.,w=1.;for(int i=ZERO;i<4;i++){float n=1.-abs(vn(p)*2.-1.);n*=n;s+=a*n*w;w=sat(n*1.6);p=mat2(1.6,1.2,-1.2,1.6)*p+9.;a*=.48;}return s;}
/* une dune : pente douce au vent, versant raide sous le vent */
float dune(float x){x=fract(x);return x<.72?smoothstep(0.,.72,x):1.-smoothstep(.72,1.,x);}
float sol(vec2 p){vec2 q=p+D;
  float w=vn(q*.085)*2.3,d=dune(q.y*.075+q.x*.030+w)*.76+dune(q.y*.17-q.x*.05+w*1.4+.4)*.24;
  float h=d*H.x*smoothstep(-4.,10.,p.y)*smoothstep(95.,60.,p.y)+(vn(q*.33)-.5)*.10*H.x;
  float m=smoothstep(16.,46.,p.y+abs(p.x)*.35)*smoothstep(94.,62.,p.y);if(H.y>.01&&m>0.)h+=m*H.y*crete(q*.042)*(1.-.35*smoothstep(0.,40.,abs(p.x-4.)));
  return h;}
vec3 ciel(vec3 r,vec3 l){
  float y=max(r.y,0.);vec3 c=mix(C[1],C[0],1.-exp(-y*5.2));float s=max(dot(r,l),0.);
  c+=C[2]*(pow(s,7.)*.30+pow(s,48.)*.35)*S.w*(1.-.6*H.w);
  /* voiles de nuages, éclairés par dessous */
  vec2 n=r.xz/(y+.16);float v=smoothstep(.48,.95,fbm(n*vec2(.55,1.5)+vec2(T*.006,3.)))*smoothstep(.02,.2,y)*smoothstep(.95,.3,y);c=mix(c,mix(C[1],C[2],.35)*1.08,v*.34*(1.-.7*H.w));
  /* étoiles */
  if(H.w>.01){vec2 g=r.xy/max(r.z,.2)*46.,i=floor(g),f=fract(g)-.5;float k=h1(i);vec2 o=(vec2(h1(i+3.),h1(i+8.))-.5)*.7;
    c+=vec3(1.,.95,.84)*smoothstep(.10,.0,length(f-o))*step(.80,k)*(.35+.65*k*k)*(.72+.28*sin(T*1.3+k*90.))*H.w*smoothstep(.04,.26,y);}
  return c;}
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-R)/min(R.x,R.y);
  float yo=2.3+H.y*.02;vec3 ro=vec3(W.x*.5+sin(T*.05)*.9,yo+W.y*.14,-4.);
  vec3 rd=normalize(vec3(uv.x*.56+W.x*.02,uv.y*.56+.045,1.)),l=normalize(S.xyz);
  /* la mer */float tm=rd.y<0.&&H.z>-5.?(H.z-ro.y)/rd.y:1e4;
  float t=.6,h=0.;bool pris=false;
  for(int i=ZERO;i<84;i++){vec3 p=ro+rd*t;h=p.y-sol(p.xz);if(h<.001*t){pris=true;break;}if(t>tm||t>96.||(rd.y>0.&&p.y>H.y+H.x+1.))break;t+=max(h*.48,.008*t);}
  /* le bord exact du relief : sans cela, les crêtes lointaines sont en dents de scie */
  if(pris)for(int i=ZERO;i<4;i++){vec3 p=ro+rd*t;t+=(p.y-sol(p.xz))*.6;}
  vec3 c,brume=mix(C[1],C[2],.12*S.w);
  if(pris&&t<tm){vec3 p=ro+rd*t;vec2 e=vec2(.012*t+.02,0.);float a=sol(p.xz);
    vec3 n=normalize(vec3(a-sol(p.xz+e.xy),e.x,a-sol(p.xz+e.yx)));
    /* rides du vent, près de soi seulement */
    float ri=sin((p.z+D.y)*7.+vn((p.xz+D)*.8)*9.+p.x*1.3)*.5+.5;n=normalize(n+vec3(.04,0.,.14)*(ri-.5)*exp(-t*.10)*step(.01,H.x));
    float df=sat(dot(n,l)),om=1.;for(int i=ZERO;i<7;i++){float k=.5+float(i)*1.1;vec3 q=p+l*k;om=min(om,sat((q.y-sol(q.xz))*2.2/k+.55));}
    float roc=smoothstep(.0,3.5,p.y-H.x*.9)*step(.01,H.y);
    vec3 al=C[3]*(.86+.28*vn((p.xz+D)*3.));al=mix(al,C[3]*vec3(.50,.47,.46)*(.7+.6*vn(p.xy*1.7)),roc);
    c=al*(C[2]*df*om*S.w*1.55+mix(C[1],C[0],.55)*(.42+.34*n.y)+C[2]*pow(sat(1.-dot(-rd,n)),4.)*.18*S.w);
    c=mix(c,brume,1.-exp(-pow(t*.0195,1.9)));
  }else if(tm<96.){/* eau : le ciel, brisé par les vagues, et la traînée de l'astre */
    vec3 p=ro+rd*tm;float f=exp(-tm*.045);vec2 q=p.xz*vec2(.9,2.2);
    vec2 v=(vec2(vn(q+T*.35),vn(q+31.-T*.28))-.5)*.34+(vec2(vn(q*3.1-T*.6),vn(q*2.7+T*.5))-.5)*.20;
    vec3 n=normalize(vec3(v.x*(f+.10),1.,v.y*(f+.10)));vec3 r=reflect(rd,n);r.y=abs(r.y);float fr=.10+.90*pow(1.-sat(dot(-rd,n)),3.);
    c=mix(C[0]*vec3(.20,.42,.40),ciel(normalize(r),l),fr)+C[2]*pow(sat(dot(r,l)),90.)*2.2*S.w;
    /* frange d'écume au bord du sable */float b=H.z-sol(p.xz);c=mix(c,C[3]*.9+.12,smoothstep(.22,.0,b+.07*sin(T*.7+p.x))*.7);
    c=mix(c,brume,1.-exp(-pow(tm*.016,1.8)));
  }else{c=mix(brume,ciel(rd,l),smoothstep(-.012,.03,rd.y));
    /* la lune, un disque net et son halo, rond où qu'il soit dans l'image */
    if(S.w<.75){float d=length(rd.xy/rd.z-l.xy/l.z);c=mix(c,vec3(.93,.90,.80)*(.84+.2*vn(rd.xy*60.)),smoothstep(.052,.048,d)*(1.-S.w));c+=C[2]*exp(-d*9.)*.20;}}
  c*=mix(1.06,.90,N);c*=1.-.22*dot(uv*.55,uv*.55);
  c=aces(c*.92);c=pow(c,vec3(1./2.2));c+=(h1(gl_FragCoord.xy+fract(T)*9.)-.5)/110.;O=vec4(c,1);}
`
