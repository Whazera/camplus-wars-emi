// ---- the sky: noon on the Adriatic
const SKY = `
vec3 sky(vec3 d){
  const vec3 SM=vec3(.4397,.7395,.5097); float y=max(d.y,0.), s=max(dot(d,SM),0.);
  vec3 c=mix(vec3(.74,.88,.93),vec3(.30,.62,.88),smoothstep(0.,.26,y)); c=mix(c,vec3(.05,.27,.62),smoothstep(.15,.95,y));
  vec2 q=d.xz/(y+.13); float a=fbm(q*.9+uT*.008), b=fbm(q*3.1+uT*.012), k=smoothstep(.56,.74,a*.72+b*.36)*smoothstep(.015,.12,y); c=mix(c,mix(vec3(.78,.87,.94),vec3(1.12,1.1,1.05),smoothstep(.3,.75,b+.2*s)),k*.9);
  c+=vec3(6.,5.6,4.6)*smoothstep(.9991,.9997,s)+vec3(.8,.72,.5)*pow(s,40.)*.5; return mix(c,vec3(.72,.86,.91),1.-smoothstep(-.02,.02,d.y)); }`;
