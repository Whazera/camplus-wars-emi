// ---- the sky: sunset in the hills
const SKY = `
vec3 sky(vec3 d){
  const vec3 SM=vec3(-.5791,.4193,.6989); vec3 G=normalize(vec3(SM.x,.075,SM.z)); float y=max(d.y,0.), s=max(dot(d,G),0.), f=max(dot(normalize(vec3(d.x,0.,d.z)+1e-4),normalize(vec3(SM.x,0.,SM.z))),0.);
  vec3 c=mix(mix(vec3(.70,.50,.56),vec3(.98,.60,.38),pow(f,2.5)),vec3(.60,.48,.66),smoothstep(0.,.3,y)); c=mix(c,vec3(.22,.32,.56),smoothstep(.16,.85,y));
  vec2 q=d.xz/(y+.14); float a=fbm(q*vec2(.7,1.5)+uT*.005), b=fbm(q*vec2(2.2,4.6)-uT*.007), k=smoothstep(.46,.72,a*.75+b*.36)*smoothstep(.01,.12,y)*(1.-smoothstep(.6,1.,y)*.6);
  c=mix(c,mix(vec3(.52,.36,.50),vec3(.98,.60,.50),smoothstep(.35,.8,b+.35*f)),k*.85);
  c+=vec3(1.6,1.1,.6)*smoothstep(.9986,.9992,s)+vec3(.6,.3,.14)*pow(s,18.)*.35; return mix(c,vec3(.82,.56,.54),1.-smoothstep(-.02,.02,d.y)); }`;
