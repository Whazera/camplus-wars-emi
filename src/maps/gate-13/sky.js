// ---- the sky: a clear, cold morning over the airport
const SKY = `
vec3 sky(vec3 d){
  const vec3 SM=vec3(.521,.501,.691); float y=max(d.y,0.), s=max(dot(d,SM),0.);
  vec3 c=mix(mix(vec3(.80,.87,.90),vec3(1.12,.94,.72),pow(max(dot(normalize(vec3(d.x,0.,d.z)+1e-4),normalize(vec3(SM.x,0.,SM.z))),0.),3.)),vec3(.36,.62,.82),smoothstep(0.,.34,y)); c=mix(c,vec3(.12,.34,.62),smoothstep(.2,.95,y));
  vec2 q=d.xz/(y+.16); float a=fbm(q*1.1+uT*.006), b=fbm(q*3.4-uT*.008), k=smoothstep(.5,.82,a*.75+b*.35)*smoothstep(.03,.2,y); c=mix(c,mix(vec3(.82,.88,.93),vec3(1.18,1.1,1.),.4+.6*b)+pow(s,4.)*.3,k*.8);
  float tr=smoothstep(.012,.0,abs(d.x*.62-d.z*.3-d.y*.55+.1+.012*fbm(q*9.)))*smoothstep(.25,.5,y); c+=vec3(.22,.24,.26)*tr*(.5+.5*b);   // a vapour trail
  c+=vec3(5.,4.2,3.)*smoothstep(.9994,.9998,s)+vec3(.9,.66,.36)*pow(s,26.)*.6+vec3(.5,.4,.26)*pow(s,5.)*.35; return mix(c,vec3(.72,.79,.80),1.-smoothstep(-.02,.03,d.y)); }`;
