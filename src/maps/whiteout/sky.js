// ---- the sky: above the clouds
const SKY = `
vec3 sky(vec3 d){
  const vec3 SM=vec3(.4997,.5497,-.6696); float y=max(d.y,0.), s=max(dot(d,SM),0.); vec3 c=mix(vec3(.80,.87,.93),vec3(.42,.62,.82),smoothstep(0.,.4,y)); c=mix(c,vec3(.17,.36,.62),smoothstep(.3,1.,y));
  vec2 q=d.xz/(y+.15); float a=fbm(q*.8+uT*.012), b=fbm(q*2.7+uT*.02), k=smoothstep(.42,.75,a*.7+b*.42)*smoothstep(.0,.15,y); c=mix(c,mix(vec3(.72,.79,.86),vec3(1.1,1.1,1.08),smoothstep(.3,.75,b+.25*s)),k*.9);
  c+=vec3(5.,4.8,4.4)*smoothstep(.9990,.9997,s)+vec3(.9,.86,.75)*pow(s,24.)*.5; return mix(c,vec3(.78,.85,.91),1.-smoothstep(-.03,.03,d.y)); }`;
