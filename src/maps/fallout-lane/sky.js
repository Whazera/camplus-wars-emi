// ---- the sky: golden hour in the desert, with a mushroom cloud that never comes down
const SKY = `
uniform float uBoom;
float puff(vec2 q, vec2 c, vec2 r){ return 1.-length((q-c)/r); }
vec3 sky(vec3 d){
  float y=max(d.y,0.), s=max(dot(d,SUND),0.);
  vec3 c=mix(mix(vec3(.93,.7,.47),vec3(1.2,.8,.42),pow(s,3.)),vec3(.5,.72,.74),smoothstep(0.,.3,y)); c=mix(c,vec3(.13,.38,.56),smoothstep(.16,.85,y));
  float ci=fbm(vec2(d.x*1.2+d.z*.4,d.z*3.2-d.x)/(y+.22)*1.3+uT*.004); c=mix(c,vec3(1.12,.86,.68)+pow(s,3.)*.3,smoothstep(.5,.8,ci)*smoothstep(.05,.25,y)*.6);
  vec3 sx=normalize(cross(vec3(0.,1.,0.),SUND)), sy=cross(SUND,sx); float l=length(vec2(dot(d,sx),dot(d,sy))); float fr=step(0.,dot(d,SUND));
  c+=fr*(vec3(5.,3.6,2.)*smoothstep(.046,.036,l)+vec3(.95,.55,.22)*exp(-l*5.)*.75);
  const vec3 MD=vec3(.6,0.,-.8); float mf=dot(d,MD); if(mf>.3){ vec2 q=vec2(dot(d,normalize(cross(vec3(0.,1.,0.),MD))),d.y)/mf; vec2 w=vec2(fbm(q*11.+vec2(0.,-uT*.02)),fbm(q*11.+vec2(7.,-uT*.03)))-.47; vec2 p=q+w*.075; float g=1.+uBoom*.22;
    float cap=max(puff(p,vec2(0.,.5),vec2(.27,.125)*g),max(puff(p,vec2(-.12,.46),vec2(.15,.09)*g),puff(p,vec2(.13,.47),vec2(.16,.095)*g))); float skirt=puff(p,vec2(0.,.375),vec2(.2,.035)*g); float stem=1.-abs(p.x)/(.034+.05*pow(abs(p.y-.2)*2.4,2.)); stem=min(stem,smoothstep(.47,.4,p.y)*2.); float dust=puff(p,vec2(0.,.0),vec2(.34,.065));
    float a=smoothstep(0.,.13,max(max(cap,skirt),max(stem,dust))); float n=fbm(q*16.+w*2.); float side=clamp(.5-p.x*2.1+w.y*1.7,0.,1.); vec3 m=mix(vec3(.42,.27,.3),vec3(1.12,.84,.62),side*.75+n*.35); m*=mix(.62,1.08,smoothstep(.36,.56,p.y+w.x*.1)*step(.3,p.y)+step(p.y,.3)*.7);
    float hotc=exp(-pow(length((p-vec2(0.,.43))/vec2(.17,.05)),2.))+.5*max(0.,stem)*smoothstep(.1,.42,p.y); m+=vec3(1.5,.42,.08)*hotc*(.3+n*.9)*(.75+uBoom*3.); c=mix(c,m,a*(.93-.25*smoothstep(.12,.0,q.y))); }
  c+=vec3(1.4,1.1,.7)*uBoom*(.4+.6*smoothstep(.2,1.,mf)); return mix(c,vec3(.85,.66,.47),1.-smoothstep(-.02,.05,d.y)); }`;
const flash = { value: 0 };   // the bomb lighting up the sky
// mesas all round
function dressSky(sky) {
  const mesa = canvasTex(2048, 256, (g, w, h) => { g.clearRect(0, 0, w, h); let seed = 9; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647; for (const [col, lit, base, amp] of [['#c79576', '#dcab84', 96, 66], ['#a8694f', '#c4845f', 52, 58]]) { let x = -40; while (x < w) { const bw = 90 + r() * 260, bh = base * .5 + r() * amp, t = h - bh - base * .3, sl = 14 + r() * 26; g.fillStyle = col; g.beginPath(); g.moveTo(x - sl, h); g.lineTo(x + 6, t + bh * .45); g.lineTo(x + 12, t); g.lineTo(x + bw * .4, t + 3); g.lineTo(x + bw * .45, t - 5); g.lineTo(x + bw - 10, t); g.lineTo(x + bw, t + bh * .4); g.lineTo(x + bw + sl, h); g.fill(); g.fillStyle = lit; for (let k = 0; k < bw / 18; k++) g.fillRect(x + 14 + r() * (bw - 30), t + 6 + r() * 6, 4 + r() * 8, bh * (.3 + r() * .4)); x += bw + r() * 150; } g.fillStyle = col; g.fillRect(0, h - base * .3, w, base * .3); } });
  mesa.wrapT = THREE.ClampToEdgeWrapping; mesa.repeat.set(2, 1); const ms = new THREE.Mesh(new THREE.CylinderGeometry(100, 100, 22, 48, 1, true), new THREE.MeshBasicMaterial({ map: mesa, transparent: true, side: THREE.BackSide, fog: false, depthWrite: false })); ms.position.y = 9.5; ms.renderOrder = -1; sky.add(ms);
}
