// السيارة: هيكل من شبكة نقاط تتعفّص، وفيزياء بأربع كفرات على الأرض الحقيقية. x يمين، y قدام، z فوق.
const CARS = [
  { name: 'لاندكروزر', hp: [.72, 2.3, .22], grip: 0.84, x4: 1, cd: .62, model: 'lc300', z0: -.695, color: 0xe4e2d8, mass: 2550, power: 200000, fmax: 12800, wb: [1.55, -1.29], track: .815, R: .412, w: .98, L: [2.46, -2.46], floor: -.34, hood: .55, belt: .5, deck: .55, bed: null, cab: [1.0, -1.9, .3, -1.8, 1.18], stripes: 1, vmax: 56, bumpCut: [[1.98, .05], [-1.9, .05]], pillar: -.1, tz: .64, plates: [[2.525, -.15, .5, 0], [-2.39, .28, .5, 0]] },
  { name: 'كامري', hp: [.66, 2.15, .05], grip: 0.9, fwd: 1, cd: .37, model: 'camry', gap: 1, z0: -.617, color: 0xe9e8e3, mass: 1590, power: 100000, fmax: 6300, wb: [1.47, -1.36], track: .78, R: .331, w: .92, L: [2.42, -2.42], floor: -.4, hood: .38, belt: .42, deck: .5, bed: null, cab: [1.0, -1.9, .3, -.9, .83], stripes: 0, vmax: 60, bumpCut: [[1.88, .06], [-1.76, 0]], pillar: -.2, plates: [[2.455, -.14, .46, 0], [-2.385, .205, .46, .1]] },
  { name: 'لكزس', hp: [.68, 2.1, -.04], grip: 1.03, cd: .42, model: 'lexus', z0: -.656, color: 0x8f1420, mass: 1930, power: 262000, fmax: 12600, wb: [1.45, -1.42], track: .805, R: .366, w: .94, L: [2.38, -2.42], floor: -.42, hood: .3, belt: .33, deck: .38, bed: null, cab: [.9, -1.75, .1, -.9, .69], stripes: 0, vmax: 70, bumpCut: [[1.9, -.06], [-1.95, 0]], pillar: -.4, tz: .4, plates: [[2.43, -.34, .46, 0], [-2.455, -.1, .44, 0]] },
  { name: 'هايلكس', hp: [.74, 2.3, .28], grip: 0.8, x4: 1, cd: .58, model: 'hilux', gap: 1, z0: -.648, color: 0xeceae4, mass: 2080, power: 86000, fmax: 11200, wb: [1.637, -1.434], track: .8, R: .36, w: .93, L: [2.6, -2.66], floor: -.36, hood: .53, belt: .55, deck: .6, bed: null, cab: [1.25, -.95, .45, -.8, 1.1], stripes: 0, vmax: 48, bumpCut: [[2.15, .131], [-2.42, .111]], pillar: .1, tz: .72, plates: [[2.632, -.062, .44, 0], [-2.515, -.06, .44, 0]] },
  { name: 'صني', hp: [.6, 1.98, .15], grip: 0.84, fwd: 1, cd: .36, model: 'sunny', z0: -.589, color: 0x8a8f94, mass: 1070, power: 45000, fmax: 4500, wb: [1.372, -1.205], track: .733, R: .299, w: .85, L: [2.2, -2.2], floor: -.36, hood: .42, belt: .38, deck: .53, bed: null, cab: [1.2, -1.6, .45, -1.05, .9], stripes: 0, vmax: 48, bumpCut: [[1.68, .091], [-1.72, .131]], pillar: -.18, tz: .42, plates: [[2.21, -.18, .46, 0], [-2.17, .17, .44, 0]] },
  { name: 'ألميرا', hp: [.62, 1.98, .14], grip: 0.85, fwd: 1, cd: .36, model: 'almera', gap: 1, z0: -.604, color: 0x8a5226, mass: 1200, power: 49000, fmax: 4900, wb: [1.35, -1.348], track: .751, R: .314, w: .88, L: [2.24, -2.34], floor: -.36, hood: .42, belt: .42, deck: .56, bed: null, cab: [1.2, -1.65, .45, -1.05, .92], stripes: 0, vmax: 49, bumpCut: [[1.8, .096], [-1.95, .116]], pillar: -.1, tz: .5, plates: [[2.275, -.07, .46, 0], [-2.315, .2, .46, 0]] }
];
// عين السواق [يسار، قدام، فوق]
CARS.forEach(c => c.eye = { lc300: [.424, -.141, .853], camry: [.364, -.135, .561], lexus: [.331, -.227, .42], hilux: [.3725, .157, .844], sunny: [.341, -.03, .64], almera: [.386, -.163, .57] }[c.model]);
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => v < a ? a : v > b ? b : v, smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

// موديل حقيقي (camry.json وأمثاله): نفس اللي ترجعه السيارة المبنية بالكود
const MODELS = {}, NAMES = CARS.map(c => c.model), waitM = {};
const needCar = i => MODELS[NAMES[i]] ? Promise.resolve() : waitM[i] ??= loadModel(NAMES[i]).catch(e => { delete waitM[i]; throw e; });
// ملف مضغوط: عنوان JSON وبعده البيانات. يعيد المحاولة ٤ مرات إذا انقطع النت
const LOAD = { got: {}, all: {}, on: () => { } };
async function loadBin(name) {
  for (let t = 0; ; t++) try {
    const r = await fetch(name + '_z.json'); if (!r.ok) throw new Error(name + ' ' + r.status); const all = +r.headers.get('content-length') || 0, ch = []; LOAD.all[name] ??= all; let n = 0;
    if (r.body?.getReader) { const rd = r.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; ch.push(value); n += value.length; LOAD.got[name] = n; LOAD.on(); } } else { const b = new Uint8Array(await r.arrayBuffer()); ch.push(b); n = b.length; }
    let z = new Uint8Array(n), o = 0; for (const c of ch) { z.set(c, o); o += c.length; } LOAD.got[name] = n; LOAD.on(); z = JSON.parse(new TextDecoder().decode(z)).z; z = Uint8Array.from(atob(z), c => c.charCodeAt(0)); const u = z[0] === 31 && z[1] === 139 ? fflate.gunzipSync(z) : z, h = new DataView(u.buffer, u.byteOffset).getUint32(0, true), B = u.byteOffset + 4 + h;
    return JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + h)), (k, v) => v && v['@'] ? new Uint8Array(u.buffer, B + v['@'][0], v['@'][1]) : v);
  } catch (e) { if (t > 3) throw e; await new Promise(q => setTimeout(q, 700 * (t + 1))); }
}
const unGeo = p => { const un = b => b.slice().buffer, q = new Uint16Array(un(p.p)), n8 = new Int8Array(un(p.nn)), P = new Float32Array(p.n * 3), N = new Float32Array(p.n * 3); for (let i = 0; i < P.length; i++) { P[i] = q[i] * p.sc[i % 3] + p.lo[i % 3]; N[i] = n8[i] / 127; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(p.uf ? new Float32Array(un(p.uf)) : new Float32Array(p.n * 2), 2));
  if (p.oc) g.setAttribute('oc', new THREE.BufferAttribute(new Uint8Array(un(p.oc)), 1, true)); // ظل مخبوز: صفر مكشوف، واحد مسدود
  if (p.co) { const c = new Uint8Array(un(p.co)), L = new Float32Array(c.length); for (let i = 0; i < c.length; i++) L[i] = Math.pow(c[i] / 255, 2.2); g.setAttribute('color', new THREE.BufferAttribute(L, 3)); }
  g.setIndex(new THREE.BufferAttribute(new (p.big ? Uint32Array : Uint16Array)(un(p.i)), 1)); return { m: p.m, g }; };
const LITE = new Set(['lc300', 'lexus', 'camry', 'hilux', 'almera']); // الجوال ياخذ نسخة أخف من البودي
async function loadModel(name) {
  const J = await loadBin(LITE.has(name) && !Dev.pc ? name + '_m' : name), tl = new THREE.TextureLoader();
  const tx = (f, srgb) => !f ? Promise.resolve(null) : new Promise((ok, no) => tl.load(f, t => { t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; ok(t); }, 0, no));
  const mats = {}; await Promise.all(Object.entries(J.mats).map(async ([k, m]) => { const [t, o, e] = await Promise.all([tx(m.t, 1), tx(m.o), tx(m.e, 1)]); mats[k] = { ...m, t, o, e }; }));
  const geo = unGeo;
  const body = J.body.map(geo); if (name === 'camry' || name === 'hilux') for (const p of body) if (p.m === 'cabin') { // أصلهم مقود يمين: المقصورة اللي تبان من برا نعكسها
    const a = p.g.attributes, P = a.position.array, N = a.normal.array, I = p.g.index.array; for (let i = 0; i < P.length; i += 3) { P[i] = -P[i]; N[i] = -N[i]; } for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } } if (!CARS.find(c => c.model === name)?.gap) for (const p of body) if (/paint/i.test(p.m)) lips(p.g); // الباقي فواصلها محفورة بالموديل نفسه
  const M = { mats, body, wheels: J.wheels.map(w => ({ c: w.c, R: w.R, parts: w.parts.map(geo) })), credit: J.credit }; Tyre.fit(M, name); if (name === 'hilux') Tyre.arch(M, CARS[3]); return MODELS[name] = M;
}
// يقص من الشكل المثلثات حسب مكانها: كل مجموعة شكل لحاله
function splitGeo(g, key) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, U = g.attributes.uv.array, I = g.index.array, S = {};
  for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, k = key((P[a] + P[b] + P[c]) / 3, (P[a + 1] + P[b + 1] + P[c + 1]) / 3, (P[a + 2] + P[b + 2] + P[c + 2]) / 3); (S[k] ??= []).push(I[t], I[t + 1], I[t + 2]); }
  for (const k in S) { const map = new Map(), p = [], n = [], u = [], X = ['oc', 'color', 'lp'].filter(a => g.attributes[a]).map(a => [a, g.attributes[a], []]), ix = S[k].map(i => { let j = map.get(i); if (j === undefined) { j = map.size; map.set(i, j); p.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); n.push(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); u.push(U[i * 2], U[i * 2 + 1]); for (const [, q, o] of X) for (let c = 0; c < q.itemSize; c++) o.push(q.array[i * q.itemSize + c]); } return j; });
    const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); e.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); e.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); for (const [a, q, o] of X) e.setAttribute(a, new THREE.BufferAttribute(new q.array.constructor(o), q.itemSize, q.normalized)); e.setIndex(ix); S[k] = e; }
  return S;
}
// وش المواد اللي هي قزاز شبابيك بكل موديل
const GLASSY = { lc300: /^glass$/, camry: /^glass$/, lexus: /^glass$/, hilux: /^glass$/, sunny: /^glass$/, almera: /^glass$/ };
// خامات السيارة: صبغ بطبقة لمّاعة ورشة معدن، قزاز يبان داخله ويعكس، وغبار وصابون، وتعتيم تحت السيارة وداخلها
const CARGLSL = `uniform vec3 bS;uniform float dU,fU,fT,uF,uG;uniform vec4 uC,uD,cB;uniform vec3 cT;uniform float dI;float cI=0.;varying vec3 vDp;varying vec3 vDn;float dN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
#define DH(o) fract(sin(dot(i+o,vec3(12.99,78.23,37.72)))*43758.5)
return mix(mix(mix(DH(vec3(0,0,0)),DH(vec3(1,0,0)),f.x),mix(DH(vec3(0,1,0)),DH(vec3(1,1,0)),f.x),f.y),mix(mix(DH(vec3(0,0,1)),DH(vec3(1,0,1)),f.x),mix(DH(vec3(0,1,1)),DH(vec3(1,1,1)),f.x),f.y),f.z);}
// داخل المقصورة صفر، وبرا واحد
float outK(vec3 p){float t=p.y>uC.z?mix(uD.x,uC.w,clamp((uC.x-p.y)/(uC.x-uC.z),0.,1.)):p.y<uD.w?mix(uD.x,uC.w,clamp((p.y-uC.y)/(uD.w-uC.y),0.,1.)):uC.w;return clamp(max(max(abs(p.x)-uD.y+.17,p.z-t+.075),max(p.y-uC.x+.05,uC.y-.1-p.y))*40.,0.,1.);}`;
const FIN = { solid: [0, .45, 1, .035, 0], metal: [.62, .34, 1, .03, .55], pearl: [.06, .38, 1, .03, .1], satin: [.45, .4, .35, .3, .3], matte: [.2, .66, 0, .5, 0], chrome: [1, .05, .2, .02, 0] };
const finOf = c => { const q = new THREE.Color(c), h = {}; q.getHSL(h); return h.l > .8 ? 'pearl' : 'metal'; };
function carFX(C) {
  const T = THREE, CK = Cabin.SPEC[C.model] || {}, U = { bS: BNC, dI: { value: 0 }, cB: { value: new T.Vector4(C.w + .05, CK.cow ?? 1, CK.up ?? .8, C.cab[1] - .3) }, cT: { value: new T.Vector3(...(CK.tint || [.045, .043, .041])) }, dU: { value: 0 }, fU: { value: 0 }, fT: { value: 0 }, uC: { value: new T.Vector4(C.cab[0], C.cab[1], C.cab[2], C.cab[4]) }, uD: { value: new T.Vector4(C.belt, C.w, 0, C.cab[3]) } };
  // k: paint صبغ، glass قزاز، '' غيره. o.f رشة المعدن، o.g قوة التظليل
  const fx = (m, k = '', o = {}) => { const F = o.f || { value: 0 }, G = o.g || { value: .3 }; m.userData.g = G; m.userData.f = F; m.onBeforeCompile = s => { Object.assign(s.uniforms, U, { uF: F, uG: G });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float oc;varying float vOc;varying vec3 vDp;varying vec3 vDn;' + (k === 'paint' ? 'attribute vec3 lp;' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvOc=oc;vDp=position;vDn=normal;' + (k === 'paint' ? 'if(dot(lp,lp)>.5)vOc=mix(oc,min(oc,.4),lk);' : '')).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>' + (k === 'paint' ? '\nfloat lk=smoothstep(5.,16.,length((modelViewMatrix*vec4(position,1.)).xyz));if(dot(lp,lp)>.5)objectNormal=normalize(mix(objectNormal,lp,lk));' : ''));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vOc;' + CARGLSL).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
float nI=${k === 'glass' || o.wheel ? '1.' : 'outK(vDp)'};${k === 'paint' ? 'diffuseColor.rgb*=mix(.74,1.03,abs(dot(normalize(vNormal),normalize(vViewPosition))));' : ''}
float dA=0.;${o.wheel ? '' : `cI=dI>.5&&vDp.y<cB.y&&vDp.y>cB.w&&abs(vDp.x)<cB.x?1.:0.;${k === 'glass' ? '' : `if(cI>.5){if(diffuseColor.a>=.95){float l=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));${k === 'paint' ? 'l=1.;diffuseColor.rgb=cT;' : ''}if(vDp.z>cB.z)diffuseColor.rgb=mix(vec3(.3,.28,.25),vec3(.36,.34,.3),dN(vDp*240.));else diffuseColor.rgb=l<.02?cT:max(diffuseColor.rgb,cT*.55);diffuseColor.rgb*=mix(.32,1.,smoothstep(-.42,cB.z*.55,vDp.z))*(.84+.32*dN(vDp*330.));roughnessFactor=max(roughnessFactor,.62);}else diffuseColor.a*=.22;}`}`}
if(dU>.01&&nI>0.${k === 'glass' ? '' : '&&cI<.5'}){vec3 p=vDp;float ax=abs(p.x),g=dN(p*31.)*.42+dN(p*83.)*.33+dN(p*7.)*.25;
float low=exp(-max(p.z+.62,0.)*2.1),pl=0.;for(int i=0;i<2;i++){vec2 q=vec2(p.y-(i==0?1.05:-1.8),p.z+.22);q.y*=1.25;pl+=exp(-dot(q,q)*2.6);}pl*=smoothstep(.55,.85,ax);
float rr=smoothstep(-1.75,-2.35,p.y)*(.5-.3*clamp(p.z,0.,1.)),fr=smoothstep(2.,2.45,p.y)*(.25+.5*low),up=smoothstep(.55,.97,vDn.z)*.16;
float am=dU*(.05+.62*low+.38*pl+.42*rr+.45*fr+up+.55*vOc*(.35+low))${o.wheel ? '*.5' : ''};am*=.62+.76*g;
if(vDn.y>.25&&p.z>.32&&p.y>.2){float w=0.;for(int i=0;i<2;i++){vec2 q=p.xz-vec2(i==0?-.62:.05,.3);float r=length(q);w=max(w,smoothstep(.1,.14,r)*smoothstep(.66,.63,r)*step(0.,q.y));}am*=1.-.82*w;}
if(cI>.5)am*=.3;dA=min(.62,1.-exp(-am*1.25));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.43,.35,.265),vec3(.56,.47,.37),g)*mix(1.,.6,vOc),dA);diffuseColor.a=mix(diffuseColor.a,1.,dA*.8);roughnessFactor=mix(roughnessFactor,.96,dA);}
if(fU>.01){float n=dN(vDp*4.-vec3(0.,0.,-fT*.12))*.5+dN(vDp*13.-vec3(0.,0.,-fT*.3))*.3+dN(vDp*60.)*.2;float a=smoothstep(.62-fU*.5,.8-fU*.45,n);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.94)*(.8+n*.3),a*.96);diffuseColor.a=mix(diffuseColor.a,1.,a*.9);roughnessFactor=mix(roughnessFactor,.45,a);dA=max(dA,a);}
{float zd=smoothstep(5.,45.,length(vViewPosition));roughnessFactor=max(roughnessFactor,mix(.06,${k === 'glass' ? '.16' : '.42'},zd));}`).replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=(1.-dA)*(1.-cI*.75);').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=(1.-dA)*(1.-cI);material.clearcoatRoughness=max(material.clearcoatRoughness,mix(.04,.26,smoothstep(5.,45.,length(vViewPosition))));\n#endif')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>' + (k === 'paint' ? '\nif(uF>.01){float q=fwidth(vDp.x)+fwidth(vDp.y)+fwidth(vDp.z),a=uF*.2*smoothstep(.006,.0012,q);if(a>.002){vec3 c=floor(vDp*720.);normal=normalize(normal+a*(vec3(fract(sin(dot(c,vec3(12.9,78.2,37.7)))*43758.5),fract(sin(dot(c,vec3(39.3,11.1,83.1)))*43758.5),fract(sin(dot(c,vec3(73.1,52.2,9.7)))*43758.5))-.5));}}' : ''))
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
{float q=1.-vOc*.9;reflectedLight.indirectDiffuse*=q;reflectedLight.indirectSpecular*=q*q;
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect*=q;
#endif
}
${o.wheel ? '' : `if(cI>.5){reflectedLight.indirectSpecular*=.3;reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*.75+diffuseColor.rgb*.035;}else{float lo=mix(.34,1.,smoothstep(-.68,.28,vDp.z)),dn=mix(.55,1.,smoothstep(-.75,.15,vDn.z));float q=lo*dn*mix(.5,1.,nI)*${k === 'paint' ? '.7' : '.8'};reflectedLight.indirectDiffuse*=q;reflectedLight.indirectDiffuse+=diffuseColor.rgb*bS*(1.-vOc*.9)*smoothstep(.55,-.7,vDn.z)*(1.-.45*smoothstep(-.1,1.1,vDp.z))*nI;float r=mix(lo,1.,.45)*mix(.35,1.,nI);reflectedLight.indirectSpecular*=r;
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect*=r*${k === 'paint' ? '1.7' : '1.'};
#endif
}`}`)
      .replace('#include <opaque_fragment>', (k === 'glass' ? `{float f=pow(1.-abs(dot(normal,normalize(vViewPosition))),5.);vec3 sp=reflectedLight.directSpecular+reflectedLight.indirectSpecular;float op=mix(uG*(1.-cI*.6),.92,dA*.85),a=clamp(op+(1.-op)*f*.4*(1.-cI*.7)+max(sp.r,max(sp.g,sp.b))*.85,0.,1.);outgoingLight=(totalDiffuse*op+sp)/max(a,.03);diffuseColor.a=a;}\n` : '') + '#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'car7' + k + (o.wheel ? 'w' : ''); return m; };
  return { U, fx };
}
// صبغ البودي: اللون والنوع
function setPaint(m, color, fin) { const f = FIN[fin] || FIN[finOf(color)]; m.color.set(color); m.metalness = f[0]; m.roughness = f[1]; m.clearcoat = f[2] || .0001; m.clearcoatRoughness = f[3]; m.userData.f.value = f[4]; if (f[0] > .9) m.color.lerp(new THREE.Color(1, 1, 1), .25); return m; }
const mkPaint = (fx, env, color, fin) => setPaint(fx(new THREE.MeshPhysicalMaterial({ envMap: env, side: THREE.DoubleSide, clearcoat: 1 }), 'paint'), color, fin);
const mkGlass = (fx, env, g) => { const m = fx(new THREE.MeshStandardMaterial({ color: 0x0a0e0d, roughness: .03, metalness: 0, envMap: env, envMapIntensity: 1, transparent: true, depthWrite: false, side: THREE.DoubleSide }), 'glass'); m.userData.g.value = g; m.userData.gl = 1; return m; };
// باقي القطع: من مواد الموديل نفسها
function partMat(q, k, fx, env, wheel, U) {
  if (q.ty) return Tyre.mat(fx, q.ty, q.pt, U);
  const T = THREE, o = { envMap: env, color: new T.Color(...q.c.slice(0, 3)), map: q.t, roughness: q.ro, metalness: q.me, roughnessMap: q.o, metalnessMap: q.o, side: T.DoubleSide };
  if (k === 'refl' || k === 'chrome') Object.assign(o, { color: new T.Color(.58, .59, .61), roughness: .12 }); if (k === 'lens') Object.assign(o, { color: new T.Color(.1, .11, .12), roughness: .02 });
  if (k === 'cabin') o.vertexColors = true; if (q.bl) Object.assign(o, { transparent: true, depthWrite: false, opacity: q.op ?? (q.c[3] < .5 ? .62 : 1) });
  return fx(new T.MeshStandardMaterial(o), '', { wheel });
}
// حافة الألواح: فراغ ٤ مم بين اللوح واللي جنبه، وحافته ملفوفة للداخل ١٥ مم. الغمق من الظل (oc) مو من خط مرسوم
function lips(g) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, I = g.index.array, n = P.length / 3, id = new Int32Array(n), mp = new Map(), E = new Map(), V3 = (i, A = P) => [A[i * 3], A[i * 3 + 1], A[i * 3 + 2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nor = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  for (let i = 0; i < n; i++) { const k = Math.round(P[i * 3] * 2500) + ',' + Math.round(P[i * 3 + 1] * 2500) + ',' + Math.round(P[i * 3 + 2] * 2500); let j = mp.get(k); if (j === undefined) mp.set(k, j = i); id[i] = j; }
  const par = new Int32Array(n).map((_, i) => i), fd = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; };
  for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) { const a = id[I[t + e]], b = id[I[t + (e + 1) % 3]]; if (a === b) continue; const p = fd(a), q = fd(b); if (p !== q) par[p] = q; const k = a < b ? a * 1e6 + b : b * 1e6 + a, v = E.get(k); if (v) v[0]++; else E.set(k, [1, a, b, id[I[t + (e + 2) % 3]], I[t + e], I[t + (e + 1) % 3]]); }
  // الحواف المفتوحة الطويلة بس: البراغي والشعارات لا
  const lp = new Map(), f2 = x => { while (lp.has(x) && lp.get(x) !== x) x = lp.get(x); return x; }, len = new Map(); let L = [...E.values()].filter(v => v[0] === 1); for (const [, a, b] of L) { const x = f2(a), y = f2(b); if (x !== y) lp.set(x, y); } for (const [, a, b] of L) { const r = f2(a); len.set(r, (len.get(r) || 0) + Math.hypot(...sub(V3(a), V3(b)))); } L = L.filter(v => len.get(f2(v[1])) > .5); if (!L.length) return;
  const O = new Map(), cell = new Map(), ck = p => Math.floor(p[0] / .012) + ',' + Math.floor(p[1] / .012) + ',' + Math.floor(p[2] / .012);
  for (const [, a, b, c, ia, ib] of L) { const A = V3(a), B = V3(b), C = V3(c), u = nor(sub(B, A)), m = sub([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2], C), d = dot(m, u), l = Math.hypot(...sub(B, A)); let o = [m[0] - u[0] * d, m[1] - u[1] * d, m[2] - u[2] * d]; o = nor(o); for (const [v, i] of [[a, ia], [b, ib]]) { const q = O.get(v) || O.set(v, { o: [0, 0, 0], n: [0, 0, 0], i }).get(v), nn = V3(i, N); for (let k = 0; k < 3; k++) { q.o[k] += o[k] * l; q.n[k] += nn[k]; } }
    const s = Math.max(1, Math.ceil(l / .006)), r = fd(a); for (let k = 0; k <= s; k++) { const p = [A[0] + (B[0] - A[0]) * k / s, A[1] + (B[1] - A[1]) * k / s, A[2] + (B[2] - A[2]) * k / s, r], q = ck(p); (cell.get(q) || cell.set(q, []).get(q)).push(p); } }
  const mv = new Map(); for (const [v, q] of O) { q.n = nor(q.n); const d = dot(q.o, q.n); q.o = nor([q.o[0] - q.n[0] * d, q.o[1] - q.n[1] * d, q.o[2] - q.n[2] * d]); const p = V3(v), r = fd(v); let g0 = 9; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (const c of cell.get(ck([p[0] + x * .012, p[1] + y * .012, p[2] + z * .012])) || []) if (c[3] !== r) g0 = Math.min(g0, Math.hypot(c[0] - p[0], c[1] - p[1], c[2] - p[2])); q.g = g0; const s = g0 < .008 ? Math.max(0, .0042 - g0) / 2 : 0; if (s) mv.set(v, [q.o[0] * -s, q.o[1] * -s, q.o[2] * -s]); q.p = p.map((c, k) => c - q.o[k] * s); }
  for (let i = 0; i < n; i++) { const m = mv.get(id[i]); if (m) for (let k = 0; k < 3; k++) P[i * 3 + k] += m[k]; }
  // لو اللفّة بتطلع من لوح ثاني قريب (زاوية الكشاف مثلًا) نقصّرها
  const G = .06, tc = new Map(), kk = (x, y, z) => (x + 500) * 1e6 + (y + 500) * 1e3 + z + 500; for (let t = 0; t < I.length; t += 3) { const q = [V3(I[t]), V3(I[t + 1]), V3(I[t + 2])], lo = [0, 1, 2].map(k => Math.floor((Math.min(q[0][k], q[1][k], q[2][k]) - .016) / G)), hi = [0, 1, 2].map(k => Math.floor((Math.max(q[0][k], q[1][k], q[2][k]) + .016) / G)); for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) { const k = kk(x, y, z), l = tc.get(k); if (l) l.push(q); else tc.set(k, [q]); } }
  const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], hit = (A, B, q) => { const d = sub(B, A), e1 = sub(q[1], q[0]), e2 = sub(q[2], q[0]), h = cr(d, e2), a = dot(e1, h); if (Math.abs(a) < 1e-14) return 0; const s = sub(A, q[0]), u = dot(s, h) / a; if (u < -.02 || u > 1.02) return 0; const c = cr(s, e1), v = dot(d, c) / a; if (v < -.02 || u + v > 1.02) return 0; const t = dot(e2, c) / a; return t > 0 && t < 1; };
  for (const [v, q] of O) { const T = tc.get(kk(...q.p.map(c => Math.floor(c / G)))) || [], at = (o, d) => q.p.map((c, k) => c + q.o[k] * o - q.n[k] * d), a = at(0, -.0004), b = at(.0014, .009), c = at(.0055, .0155); q.k = T.some(t => hit(a, b, t) || hit(b, c, t) || hit(a, c, t)) ? 0 : 1; }
  for (let z = 0; z < 2; z++) { const bad = []; for (const [, a, b] of L) { const x = O.get(a), y = O.get(b); if (x.k !== y.k) bad.push(x, y); } for (const q of bad) q.k = 0; }
  const ring = Dev.pc ? [[0, 0, .75, .1], [.0011, .0026, .1, .5], [.0012, .009, 0, 1], [.0052, .015, 0, 1]] : [[0, 0, .6, .25], [.0035, .012, 0, 1]], R = ring.length, p2 = [...P], n2 = [...N], u2 = [...g.attributes.uv.array], oc = g.attributes.oc ? [...g.attributes.oc.array] : new Array(n).fill(0), bn = new Array(n * 3).fill(0), ix = [...I], at = new Map(); let c = n;
  for (const [v, q] of O) { at.set(v, c); for (const [o, d, w, a] of ring) { for (let k = 0; k < 3; k++) { p2.push(q.p[k] + (q.o[k] * o - q.n[k] * d) * q.k); } n2.push(...nor([0, 1, 2].map(k => q.n[k] * w + q.o[k] * (1 - w)))); u2.push(g.attributes.uv.array[q.i * 2], g.attributes.uv.array[q.i * 2 + 1]); oc.push(Math.max(oc[q.i], a * 255 | 0)); bn.push(...q.n.map(v => Math.round(v * 127))); c++; } }
  for (const [, a, b] of L) { const x = at.get(a), y = at.get(b); for (let r = 0; r < R - 1; r++) ix.push(x + r, x + r + 1, y + r, y + r, x + r + 1, y + r + 1); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p2, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n2, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u2, 2)); g.setAttribute('oc', new THREE.BufferAttribute(new Uint8Array(oc), 1, true)); g.setAttribute('lp', new THREE.BufferAttribute(new Int8Array(bn), 3, true)); g.setIndex(ix);
}
// نور الأرض المنعكس على تحت السيارة: رمل دافي بالبر، ورمادي بالشارع
const BNC = { value: new THREE.Vector3(.05, .05, .048) };
function buildModel(C, env) {
  const T = THREE, M = MODELS[C.model], CB = Cabin.prep(M, C), CK = CB.K || {}, g = new T.Group(), soft = [], glasses = [], bump = [], lamps = [], tails = [], made = {}, lampM = {}, cabin = [], { U, fx } = carFX(C), { dU, fU, fT, dI } = U;
  const paint = mkPaint(fx, env, C.color, C.fin), tint = C.tint ?? .3, gW = mkGlass(fx, env, C.tintF ?? .14), gS = mkGlass(fx, env, tint), gB = mkGlass(fx, env, Math.max(tint, C.tint ?? .42));
  const mat = k => made[k] ??= /paint/i.test(k) ? paint : partMat(M.mats[k], k, fx, env), dusty = m => fx(m);
  const put = (e, m) => { const o = new T.Mesh(e, m); o.castShadow = !m.transparent; g.add(o); soft.push(o); return o; };
  let glass = gS, tail = new T.MeshStandardMaterial(); const [yf, yr] = C.L, [bf, br] = C.bumpCut, sets = [[], []];
  const bk = (x, y, z) => y > bf[0] && z < bf[1] ? 'F' : y < br[0] && z < br[1] ? 'R' : 'B';
  // القزاز: قدام، ورا، وكل باب لحاله، واللمبات ما تنكسر معه
  const gk = (x, y, z) => { const b = bk(x, y, z); if (b === 'F' && Math.abs(x) < .3) return 'f'; if (b !== 'B') return b; if (y > C.cab[0] + .45) return Math.abs(x) > .35 ? 'h' : 'x'; if (y < C.cab[1] - .1 && z < (C.tz ?? C.belt + .02)) return CK.real && Math.abs(x) < .12 ? 'x' : 't'; if (z < C.belt - .1) return 'x';
    const zt = C.cab[4], side = Math.abs(x) > lerp(C.w - .16, C.w - .4, (z - C.belt) / (zt - C.belt)); return side ? (x > 0 ? 'r' : 'l') + (y > C.pillar ? 1 : 2) : y > 0 ? 'w' : 'k'; };
  for (const p of M.body) { const e = p.g.clone(); e.translate(0, 0, C.z0); const m = mat(p.m), S = splitGeo(e, m.transparent ? gk : bk);
    for (let k in S) { let q = m; const sk = k; if (k === 't' && CK.real && p.m === 'glass') k = 'k'; if (k === 't') { q = tail = dusty(m.clone(), 0); tail.emissive = new T.Color(0xff0a03); tail.emissiveMap = m.map; } if (k === 'h' || k === 'F' && m.transparent) { q = lampM[p.m] ??= (() => { const n = dusty(m.clone(), 0); n.emissive = new T.Color(0xfff0d6); n.emissiveMap = m.map; n.emissiveIntensity = 0; lamps.push(Turn.head(n, C.model, C.hp[2] - .2)); return n; })(); } if (m.transparent && /^(w|k|[lr]\d)$/.test(k) && GLASSY[C.model].test(p.m)) q = k === 'w' ? gW : k === 'k' ? gB : gS; const o = put(S[sk], q); if (p.m === 'cabin') cabin.push(o); if (k === 'F' || k === 'f') sets[0].push(o); else if (k === 'R') sets[1].push(o); else if (m.transparent && k !== 'x' && k !== 't' && k !== 'h') { o.userData.k = k; glasses.push(o); } } }
  const turn = (M.turn ??= Turn.geo(M.body, C.model, C.z0)).map(e => { const o = new T.Mesh(e ? e.clone() : new T.BufferGeometry(), Turn.mat); o.visible = false; g.add(o); if (e) soft.push(o); return o; });
  let steerW = null, dash = null; if (CK.dash) { const q = Cabin.dash(C, CK, env); dash = q.g; steerW = q.H; g.add(dash); } else if (steerW = Cabin.wheelOf(CB, C, mat)) g.add(steerW);
  // ورا الصدام: جسر حديد وسواد، يبانون إذا طاح
  const blk = new T.MeshStandardMaterial({ color: 0x141414, roughness: .8 }), stl = new T.MeshStandardMaterial({ color: 0x8d9093, roughness: .4, metalness: .8, envMap: env });
  const bars = [[], []];
  for (const [s, y, zc] of [[1, yf, bf[1]], [-1, yr, br[1]]]) { const L = bars[s > 0 ? 0 : 1]; L.push(put(new T.BoxGeometry(C.w * 1.36, .1, .3, 8, 1, 2).translate(0, y - s * .56, zc - .2), blk), put(new T.BoxGeometry(C.w * 1.24, .05, .09, 8, 1, 1).translate(0, y - s * .48, zc - .2), stl)); for (const o of L) { o.userData.bar = 1; o.visible = false; } }
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const x = cv.getContext('2d'); x.fillStyle = '#f7f6f0'; x.fillRect(0, 0, 256, 64); x.strokeStyle = '#222'; x.lineWidth = 5; x.strokeRect(3, 3, 250, 58); x.fillStyle = '#111'; x.font = '700 38px "IBM Plex Sans Arabic",sans-serif'; x.textAlign = 'center'; x.fillText('ح ي ل  ٢٠٢٦', 128, 45);
  const pm = new T.MeshStandardMaterial({ map: new T.CanvasTexture(cv), roughness: .5, side: T.DoubleSide }); pm.map.colorSpace = T.SRGBColorSpace;
  C.plates.forEach(([y, z, w, tilt], i) => { const q = new T.PlaneGeometry(w, w / 4.2, 4, 2); q.rotateX(Math.PI / 2 + tilt); if (!i) q.rotateZ(Math.PI); q.translate(0, y, z); const o = put(q, pm); o.userData.plate = 1; if (!i) sets[0].push(o); });
  for (const q of sets) { q[0].userData.mates = q; bump.push(q[0]); }
  const own = C.rim, wc = C.rim ? C : { ...C, rim: { style: 'steel', size: 17.5 }, tyre: 'at', tw: .24, wm: made.wm ??= {} }, wheels = M.wheels.map((w, i) => { const h = new T.Group(), q = new T.Group(), ty = { sq: { value: .012 }, gn: { value: new T.Vector3(0, 0, 1) } }; h.add(q); g.add(h); if (own) Wheels.build(wc, fx, env, h, q, i % 2, i, ty); for (const p of w.parts) { if (own) continue; const o = new T.Mesh(p.g, M.mats[p.m].ty ? partMat(M.mats[p.m], p.m, fx, env, 1, ty) : made['w' + p.m] ??= partMat(M.mats[p.m], p.m, fx, env, 1)); o.castShadow = true; o.receiveShadow = true; q.add(o); } Tyre.strut(h, i % 2 ? -1 : 1, fx); return { h, q, spin: 0, ty }; });
  for (const o of soft) { o.userData.o = o.geometry.attributes.position.array.slice(); if (!o.isLine) o.userData.n = o.geometry.attributes.normal.array.slice(); }
  return { g, soft, wheels, glasses, bump, lamps, tails, glass, tail, dU, fU, fT, paint, gW, gS, gB, bars, dI, steerW, dash, cabin, turn };
}
// الشنطة: نقص غطاها من نفس البودي ونلفه على مفصلته، وتحته حوض فيه الأغراض. [مفصلة ص، مفصلة ع، حد ص، ع من، ع إلى، نص العرض، الزاوية]
const LID = { lc300: [-2.0, 1.16, -2.06, .1, 1.14, .76, -1.55], camry: [-1.93, .47, -1.74, -.07, .6, .66, -1.1, { b: [.69, -2.44, -1.86, 0, .52, .6, .25], t: [.56, -2.3, -1.6, -.12, .44] }], lexus: [-1.7, .4, -1.8, -.05, .5, .62, -1, { b: [.71, -2.5, -1.66, .17, .47], t: [.5, -2.36, -1.72, -.1, .37] }], hilux: [-2.6, .06, -2.44, .1, .66, .74, 1.5, { b: [.71, -2.7, -2.44, .03, .66] }], sunny: [-1.62, .5, -1.64, .15, .58, .6, -1.15], almera: [-1.68, .52, -1.7, .16, .62, .6, -1.15] };
function openTrunk(car, C, k, L, item) {
  const H = car.lidG, T = THREE; if (!k) { if (H) { for (const [o, ix] of H.back) o.geometry.setIndex(ix); for (const r of [H.g, H.rest]) r.children.forEach(m => m.geometry.dispose()); car.g.remove(H.g, H.bed, H.rest); car.lidG = null; } return; } const q = LID[C.model]; if (!q) return;
  if (!H) {
    // القص على خط مستقيم: المثلث اللي يقطعه الخط ينقسم نصين، نص مع الباب ونص مع البودي
    const g = new T.Group(), rest = new T.Group(), back = [], PL = [[1, -1, q[2]], [2, 1, -q[3]], [2, -1, q[4]], [0, 1, q[5]], [0, -1, q[5]]], ds = (v, p) => v[p[0]] * p[1] + p[2]; g.position.set(0, q[0], q[1]);
    for (const o of car.soft) {
      if (!o.visible) continue; const e = o.geometry, I = e.index?.array; if (!I) continue; if (q[7]) { const [A, B] = lidTris(o, q[7].b); if (!B.length) continue; const n = e.clone(); n.setIndex(B); const m = new T.Mesh(n, o.material); m.position.set(0, -q[0], -q[1]); m.castShadow = o.castShadow; m.renderOrder = o.renderOrder; g.add(m); back.push([o, e.index]); e.setIndex(A); continue; } const P = e.attributes.position.array, ats = Object.entries(e.attributes).map(([n, a]) => [n, a, a.itemSize]).sort((a, b) => (b[0] === 'position') - (a[0] === 'position')), A = [], V = [[], []];
      const vert = i => { const r = []; for (const [, a, z] of ats) for (let c = 0; c < z; c++) r.push(a.getComponent(i, c)); return r; }, put = (w, poly) => { for (let m = 1; m < poly.length - 1; m++) V[w].push(poly[0], poly[m], poly[m + 1]); };
      for (let t = 0; t < I.length; t += 3) {
        const ix = [I[t], I[t + 1], I[t + 2]]; let cut = 1; for (const p of PL) if (ix.every(a => P[a * 3 + p[0]] * p[1] + p[2] <= 0)) { cut = 0; break; } if (!cut) { A.push(...ix); continue; }
        let poly = ix.map(vert); for (const p of PL) { const a = [], b = []; for (let m = 0; m < poly.length; m++) { const u = poly[m], v = poly[(m + 1) % poly.length], du = ds(u, p), dv = ds(v, p); (du > 0 ? a : b).push(u); if (du > 0 !== dv > 0) { const k = du / (du - dv), x = u.map((c, n) => c + (v[n] - c) * k); a.push(x); b.push(x); } } if (b.length > 2) put(1, b); poly = a; if (poly.length < 3) break; } if (poly.length > 2) put(0, poly);
      }
      if (!V[0].length) continue;
      [g, rest].forEach((par, w) => { if (!V[w].length) return; const n = new T.BufferGeometry(); let off = 0; for (const [name, , z] of ats) { const F = new Float32Array(V[w].length * z); V[w].forEach((v, m) => { for (let c = 0; c < z; c++) F[m * z + c] = v[off + c]; }); n.setAttribute(name, new T.BufferAttribute(F, z)); off += z; } const m = new T.Mesh(n, o.material); if (!w) m.position.set(0, -q[0], -q[1]); m.castShadow = o.castShadow; m.renderOrder = o.renderOrder; par.add(m); });
      back.push([o, e.index]); e.setIndex(A);
    }
    const bed = new T.Group(), suv = C.model === 'lc300', dk = new T.MeshStandardMaterial({ color: 0x1a1917, roughness: .95, side: T.BackSide }), B = q[7]?.t, b = new T.Mesh(B ? new T.BoxGeometry(B[0] * 2, B[2] - B[1], B[4] - B[3]) : new T.BoxGeometry(q[5] * 1.8, .95, .5), dk); b.visible = !!B || !q[7]; B ? b.position.set(0, (B[1] + B[2]) / 2, (B[3] + B[4]) / 2) : b.position.set(0, q[2] + .44, q[3] + .2); bed.add(b); car.g.add(g, bed, rest); car.lidG = { g, bed, rest, back, key: '', fl: suv ? .3 : q[3] + .06, y: q[2] + .36 }; }
  const G = car.lidG; G.g.rotation.x = q[6] * k; const key = (L || []).join(); if (key !== G.key) { G.key = key; while (G.bed.children.length > 1) G.bed.remove(G.bed.children[1]); (L || []).forEach((n, i) => { const o = item(n, 1); o.scale.setScalar(.82); o.position.set((i % 2 ? .22 : -.2), G.y + (i >> 1) * -.26 + .1, G.fl + (i > 1 ? .12 : 0)); G.bed.add(o); }); }
}
// غطا الشنطة بالموديل الأصلي قطعة لحاله: نطلّع القطع اللي كلها داخل صندوق الغطا بدل ما نقص
const lidTris = (o, b) => { const P = o.geometry.attributes.position, I = o.geometry.index.array, n = P.count, H = new Map(), R = new Int32Array(n), f = i => { while (R[i] !== i) i = R[i] = R[R[i]]; return i; };
  for (let i = 0; i < n; i++) { const k = Math.round(P.getX(i) * 4e3) + '_' + Math.round(P.getY(i) * 4e3) + '_' + Math.round(P.getZ(i) * 4e3), h = H.get(k); R[i] = h === undefined ? (H.set(k, i), i) : h; }
  for (let t = 0; t < I.length; t += 3) { const a = f(I[t]); R[f(I[t + 1])] = a; R[f(I[t + 2])] = a; } const bad = new Uint8Array(n); for (let i = 0; i < n; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (Math.abs(x) > b[0] || y < b[1] || y > b[2] || z < b[3] || z > b[4] || b[5] && z < b[6] && Math.abs(x) > b[5]) bad[f(i)] = 1; }
  const A = [], L = []; for (let t = 0; t < I.length; t += 3) (bad[f(I[t])] ? A : L).push(I[t], I[t + 1], I[t + 2]); return [A, L]; };
// بعد التعفيص: النورمال ينحسب من جديد للي تحرّك بس
function reNormal(o) {
  if (o.isLine) return; const n0 = o.userData.n, e = o.geometry, ix = e.index, full = o.userData.ix; if (full) e.index = full; /* لوح مفصول: نقاطه باقية هنا، فبدون المؤشر الكامل تصير نورمالها صفر وتتوهج */ e.computeVertexNormals(); e.index = ix; if (!n0) return;
  const n = e.attributes.normal.array, v = e.attributes.position.array, b = o.userData.o;
  for (let i = 0; i < v.length; i += 3) { const d = Math.abs(v[i] - b[i]) + Math.abs(v[i + 1] - b[i + 1]) + Math.abs(v[i + 2] - b[i + 2]); if (d < .004) { n[i] = n0[i]; n[i + 1] = n0[i + 1]; n[i + 2] = n0[i + 2]; } else if (n[i] * n0[i] + n[i + 1] * n0[i + 1] + n[i + 2] * n0[i + 2] < 0) { n[i] *= -1; n[i + 1] *= -1; n[i + 2] *= -1; } }
}

function buildCar(C, env) {
  if (C.model && MODELS[C.model]) { const c = buildModel(C, env); if (C.mod) Garage.dress(c, C, env); return c; }
  const T = THREE, g = new T.Group(), soft = [], [yf, yr] = C.L, W = C.w, wz = -.3;
  const std = o => new T.MeshStandardMaterial({ envMap: env, envMapIntensity: .9, ...o });
  const paint = std({ color: C.color, roughness: .34, metalness: .25, side: T.DoubleSide }), black = std({ color: 0x17181a, roughness: .65 }),
    glass = std({ color: 0x141c22, roughness: .06, metalness: .3, envMapIntensity: 1.5, side: T.DoubleSide }), chrome = std({ color: 0xc9cdd0, roughness: .22, metalness: .9 }),
    lamp = std({ color: 0xffffff, emissive: 0xfff2d8, emissiveIntensity: .55, roughness: .15 }), tail = std({ color: 0x9c1010, emissive: 0xff1a08, emissiveIntensity: .35, roughness: .25 });
  const dark = new T.MeshBasicMaterial({ color: 0x0c0a09, side: T.DoubleSide });
  const add = (geo, m, x = 0, y = 0, z = 0, par = g) => { geo.translate(x, y, z); const o = new T.Mesh(geo, m); o.castShadow = true; par.add(o); soft.push(o); return o; };
  const box = (sx, sy, sz, n = 1) => new T.BoxGeometry(sx, sy, sz, Math.max(1, Math.round(sx * 5 * n)), Math.max(1, Math.round(sy * 5 * n)), Math.max(1, Math.round(sz * 5 * n)));

  // البدن السفلي: مقاطع متتالية على طول السيارة، وفتحات الرفارف داخلة فيها
  const ys = []; for (let y = yf; y > yr; y -= .055) ys.push(y); ys.push(yr);
  const ar = C.R + .1, cabF = C.cab[0], cabR = C.cab[1], P = [], I = [], ring = 17;
  for (const y of ys) {
    const nf = smooth((yf - y) / .4), nr = smooth((y - yr) / .3), w = W * (.86 + .14 * nf) * (.93 + .07 * nr);
    let top = y > cabF ? lerp(C.hood - .1, C.belt - .03, smooth((yf - y) / (yf - cabF))) : y > cabR ? C.belt : C.deck;
    top -= .1 * (1 - smooth((yf - y) / .22)) + .05 * (1 - smooth((y - yr) / .12));
    let zb = C.floor; for (const a of C.wb) { const d = Math.abs(y - a); if (d < ar) zb = Math.max(zb, wz + Math.sqrt(ar * ar - d * d)); }
    zb = Math.min(zb, top - .12);
    const fl = zb > C.floor + .02 ? .035 : 0, inner = C.bed !== null && y < cabR - .06 && y > yr + .08 ? C.bed : null, mid = lerp(zb, top, .55);
    const half = [[0, C.floor + .02], [W * .62, C.floor + .02], [w - .05 + fl, zb], [w + fl, zb + .05], [w + .015 + fl * .5, mid], [w, top - .09], [w - .055, top], [w - .13, inner ?? top + .012], [0, inner ?? top + (y > cabF ? .05 : .03)]];
    for (let k = 0; k < 9; k++) P.push(half[k][0], y, half[k][1]);
    for (let k = 7; k > 0; k--) P.push(-half[k][0], y, half[k][1]);
    P.push(0, y, half[0][1]);
  }
  for (let i = 0; i < ys.length - 1; i++) for (let k = 0; k < ring - 1; k++) { const a = i * ring + k; I.push(a, a + 1, a + ring + 1, a, a + ring + 1, a + ring); }
  for (const [s, i] of [[1, 0], [-1, ys.length - 1]]) for (let k = 1; k < 8; k++) { const a = i * ring + k, b = a + 1, c = i * ring + 16 - k, d = c - 1; s > 0 ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c); }
  const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); bg.setIndex(I); bg.computeVertexNormals(); add(bg, paint);
  // أرضية سوداء ورفارف داخلية
  add(box(W * 1.5, yf - yr - .3, .1), black, 0, (yf + yr) / 2, C.floor + .03);
  for (const a of C.wb) add(box(W * 1.72, ar * 1.9, .06), black, 0, a, wz + ar - .09);

  // القمرة
  const [f0, r0, f1, r1, zt] = C.cab, z0 = C.belt - .02, wb = W - .07, wt = W - .21;
  const quad = (a, b, c, d, m, n = 6, off = 0) => { // a b تحت، c d فوق
    const p = [], ix = [], v = (q, s, t) => lerp(lerp(a[q], b[q], s), lerp(d[q], c[q], s), t);
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) p.push(v(0, i / n, j / n), v(1, i / n, j / n), v(2, i / n, j / n));
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i; ix.push(k, k + 1, k + n + 2, k, k + n + 2, k + n + 1); }
    const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(p, 3)); e.setIndex(ix); e.computeVertexNormals(); return add(e, m);
  };
  const A = s => [s * wb, f0, z0], B = s => [s * wb, r0, z0], D = s => [s * wt, f1, zt], E = s => [s * wt, r1, zt], mix = (p, q, t) => p.map((v, i) => lerp(v, q[i], t));
  // ورا كل قزازة سواد المقصورة، يبان إذا انكسرت
  const pane = (a, b, c, d, u0, u1, v0, v1, n) => {
    const f = k => (u, v) => mix(mix(a, b, u), mix(d, c, u), v).map((x, i) => x + n[i] * k);
    const go = (e, m) => quad(e(u0, v0), e(u1, v0), e(u1, v1), e(u0, v1), m, 5);
    go(f(.007), dark); return go(f(.017), glass);
  };
  quad(A(-1), A(1), D(1), D(-1), paint); quad(B(1), B(-1), E(-1), E(1), paint);
  const glasses = [pane(A(-1), A(1), D(1), D(-1), .06, .94, .06, .92, [0, .8, .6]), pane(B(1), B(-1), E(-1), E(1), .09, .91, .1, .88, [0, -.8, .6])];
  for (const s of [1, -1]) {
    s > 0 ? quad(A(1), B(1), E(1), D(1), paint) : quad(B(-1), A(-1), D(-1), E(-1), paint);
    const split = C.bed !== null ? [[.13, .84]] : [[.12, .5], [.54, .84]];
    for (const [u, v] of split) glasses.push(pane(A(s), B(s), E(s), D(s), u, v, .1, .88, [s, 0, .25]));
  }
  // السقف مقوّس شوي
  const rp = [], ri = [], n = 8; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, v = j / n; rp.push(u * wt, lerp(f1, r1, v), zt + .045 * (1 - u ** 4) * (1 - (2 * v - 1) ** 4)); if (i < n && j < n) { const k = j * (n + 1) + i; ri.push(k, k + n + 2, k + 1, k, k + n + 1, k + n + 2); } }
  const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(rp, 3)); rg.setIndex(ri); rg.computeVertexNormals(); add(rg, paint);

  // الصدام والشبك واللمبات والتفاصيل
  const hz = C.hood, bump = [];
  bump.push(add(box(W * 1.92, .16, .2), C.stripes ? chrome : paint, 0, yf + .03, C.floor + .13)); bump.push(add(box(W * 1.92, .14, .2), C.stripes ? chrome : paint, 0, yr - .03, C.floor + .15));
  bump.forEach((o, i) => { const v = o.geometry.attributes.position; for (let k = 0; k < v.count; k++) v.setY(k, v.getY(k) - (i ? -1 : 1) * .2 * (Math.abs(v.getX(k)) / W) ** 5); o.geometry.computeVertexNormals(); });
  add(box(W * 1.0, .05, .17), black, 0, yf + .005, hz - .27); for (let i = 0; i < 3; i++) add(box(W * .96, .03, .015), chrome, 0, yf + .03, hz - .33 + i * .055);
  const lamps = [], tails = [];
  for (const s of [1, -1]) {
    if (C.stripes) { const q = new T.CylinderGeometry(.095, .095, .06, 18); lamps.push(add(q, lamp, s * W * .69, yf + .01, hz - .27)); const r = new T.TorusGeometry(.1, .014, 6, 20); r.rotateX(Math.PI / 2); add(r, chrome, s * W * .69, yf + .04, hz - .27); }
    else lamps.push(add(box(.36, .07, .12), lamp, s * W * .66, yf - .005, hz - .25));
    tails.push(add(box(C.stripes ? .13 : .34, .05, C.stripes ? .26 : .13), tail, s * W * (C.stripes ? .87 : .68), yr - .012, C.deck - .24));
    add(box(.2, .1, .14), black, s * (W + .03), f0 - .2, C.belt + .1); // مراية
    const door = C.bed !== null ? [f0 - .1, r0 + .06] : [f0 - .08, -.32, r0 + .42];
    for (const y of door) add(box(.008, .012, C.belt - C.floor - .16), black, s * (W + .012), y, (C.belt + C.floor) / 2 + .02);
    for (const y of C.bed !== null ? [r0 + .2] : [-.2, r0 + .55]) add(box(.02, .16, .028), C.stripes ? chrome : black, s * (W + .018), y, C.belt - .17);
    if (C.stripes) [[.24, 0xb5521f, .075], [.33, 0x7a3014, .045]].forEach(([dz, c, h]) => { for (const [a, b] of [[yf - .45, r0], [r0 - .02, yr + .3]]) add(box(.006, a - b, h), std({ color: c, roughness: .5 }), s * (W + .017), (a + b) / 2, C.belt - dz); });
  }
  // اللوحة
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const x = cv.getContext('2d'); x.fillStyle = '#f7f6f0'; x.fillRect(0, 0, 256, 64); x.strokeStyle = '#222'; x.lineWidth = 5; x.strokeRect(3, 3, 250, 58); x.fillStyle = '#111'; x.font = '700 38px "IBM Plex Sans Arabic",sans-serif'; x.textAlign = 'center'; x.fillText('ح ي ل  ٢٠٢٦', 128, 45);
  const pm = new T.MeshLambertMaterial({ map: new T.CanvasTexture(cv), side: T.DoubleSide }); pm.map.colorSpace = T.SRGBColorSpace;
  for (const s of [1, -1]) { const q = new T.PlaneGeometry(.5, .125); q.rotateX(Math.PI / 2); if (s > 0) q.rotateZ(Math.PI); add(q, pm, 0, s > 0 ? yf + .115 : yr - .11, C.floor + .16); }

  // الكفرات
  const wheels = [], tyre = new T.MeshLambertMaterial({ color: 0x1c1b1a }), rim = std({ color: C.stripes ? 0xd8d5cc : 0xb9bdc2, roughness: .35, metalness: .7 });
  for (let i = 0; i < 4; i++) {
    const h = new T.Group(), q = new T.Group(), sd = i % 2 ? -1 : 1, tw = C.stripes ? .25 : .22;
    const prof = [[C.R * .62, -tw / 2], [C.R * .93, -tw / 2], [C.R, -tw * .32], [C.R, tw * .32], [C.R * .93, tw / 2], [C.R * .62, tw / 2]].map(p => new T.Vector2(...p));
    const t = new T.LatheGeometry(prof, 28); t.rotateZ(Math.PI / 2); const a = new T.Mesh(t, tyre); a.castShadow = true; q.add(a);
    const d = new T.CylinderGeometry(C.R * .63, C.R * .63, tw * .7, 24); d.rotateZ(Math.PI / 2); q.add(new T.Mesh(d, rim));
    for (let k = 0; k < 6; k++) { const o = new T.Mesh(new T.CylinderGeometry(C.R * .1, C.R * .1, tw * .74, 10), black); o.geometry.rotateZ(Math.PI / 2); const an = k / 6 * 6.283; o.position.set(0, Math.cos(an) * C.R * .4, Math.sin(an) * C.R * .4); q.add(o); }
    const hub = new T.Mesh(new T.CylinderGeometry(C.R * .13, C.R * .16, tw * .95, 12), chrome); hub.geometry.rotateZ(Math.PI / 2); q.add(hub);
    h.add(q); g.add(h); wheels.push({ h, q, spin: 0 });
  }
  for (const o of soft) o.userData.o = o.geometry.attributes.position.array.slice();
  return { g, soft, wheels, glasses, bump, lamps, tails, glass, tail };
}

// ضغطة في الهيكل: p مكان الضربة، d اتجاهها لداخل، a قوتها بالمتر
function dent(car, p, d, a, R = 1.05, MX = .75) {
  for (const o of car.soft) {
    const at = o.geometry.attributes.position, v = at.array, b = o.userData.o; let hit = 0;
    for (let i = 0; i < v.length; i += 3) {
      const dx = v[i] - p.x, dy = v[i + 1] - p.y, dz = (v[i + 2] - p.z) * .75, r = Math.sqrt(dx * dx + dy * dy + dz * dz); if (r > R) continue;
      const n = Math.sin(b[i] * 17.3 + b[i + 1] * 23.7) * Math.sin(b[i + 2] * 19.1 + b[i + 1] * 7.7), w = (1 - r / R) ** 1.4 * a * (1 + n * .55);
      let x = v[i] + d.x * w + n * a * .09 * (1 - r / R), y = v[i + 1] + d.y * w, z = v[i + 2] + d.z * w + Math.abs(n) * a * .1 * (1 - r / R);
      const ex = x - b[i], ey = y - b[i + 1], ez = z - b[i + 2], l = Math.hypot(ex, ey, ez), m = MX; if (l > m) { x = b[i] + ex * m / l; y = b[i + 1] + ey * m / l; z = b[i + 2] + ez * m / l; }
      v[i] = x; v[i + 1] = y; v[i + 2] = z; hit = 1;
    }
    if (hit) { at.needsUpdate = true; reNormal(o); }
  }
}
function repair(car) { Sadma.mend(car); for (const o of car.soft) { o.geometry.attributes.position.array.set(o.userData.o); o.geometry.attributes.position.needsUpdate = true; if (o.userData.n) { o.geometry.attributes.normal.array.set(o.userData.n); o.geometry.attributes.normal.needsUpdate = true; } else if (!o.isLine) o.geometry.computeVertexNormals(); o.visible = !o.userData.bar; } }

// ذاكرة الرمل: كل ما مرّت كفرة على مكان ينرص، والمشي على الجرّة أسهل من الرمل الجديد
const TRK = new Map();
// الأسفلت مو زجاج: تموّج بسيط، وفواصل ورقع هنا وهناك تحس فيها
const rough = (x, y) => { const c = Math.sin(Math.floor(x / 3.4) * 127.1 + Math.floor(y / 11) * 311.7) * 43758.5, h = c - Math.floor(c); let z = Math.sin(x * .71 + y * .33) * Math.sin(y * .57 - x * .21) * .005; if (h > .8) { const u = y - Math.floor(y / 11) * 11 - 5.5, v = x - Math.floor(x / 3.4) * 3.4 - 1.7, d = Math.abs(u) + Math.abs(v) * .35; if (d < .9) z += (h > .9 ? -.016 : .013) * (1 - d / .9); } return z; };
// الجسم الفيزيائي
// مساعدات كل سيارة: [ليونة قدام، ليونة ورا، تخميد، ثقل الدركسون، استجابة المكينة]. الجيب رخو وثقيل، والرياضية مشدودة
// شخصية الكفر على الأسفلت: تماسك القدام والورا، وكم يتأثر بالوزن. الدفع الأمامي يوسع قدامه قبل ما تفلت مؤخرته، والهايلكس الفاضي أخف من ورا
const GRP = { camry: [1.06, 1.18], sunny: [1.1, 1.22], almera: [1.1, 1.22], lc300: [1.13, 1.24], hilux: [1.15, 1.187], lexus: [1.0, 1.045] };
// عمود التوازن (قدام، ورا) يقلل الميلان، وهندسة الأذرعة تقلل نزول المقدمة. الأرقام مضبوطة على الميلان الحقيقي بـtools/bot/physics.js
const BAR = { lc300: [.62, .48, .42], camry: [.72, .62, .42], lexus: [.45, .38, .35], hilux: [.5, .3, .25], sunny: [.75, .68, .42], almera: [.75, .68, .42] };
const SUS = { lc300: [.68, .72, .82, .78, 2.1], camry: [.84, .86, 1, 1, 2.9], lexus: [1.25, 1.2, 1.15, 1.18, 4.2], hilux: [.74, 1.02, .78, .8, 2.2], sunny: [.8, .84, .86, 1.12, 2.7], almera: [.78, .82, .9, 1.06, 2.7] };
class Body {
  constructor(C) {
    const V = () => new THREE.Vector3(); Object.assign(this, { C, p: V(), v: V(), w: V(), q: new THREE.Quaternion(), F: V(), M: V(), steer: 0, thr: 0, brk: 0, hb: 0, air: 0, grounded: 0, slip: 0, dmg: 0, comp: [0, 0, 0, 0], lastPen: [0, 0, 0, 0], sl: [0, 0, 0, 0], hot: [0, 0, 0, 0], wf: [0, 0, 0, 0], jolt: 0, sq: 0, kick: 0, sv: 0, omega: [0, 0, 0, 0], surf: 1, sink: 0, dr: 0, psi: 35, m: {}, board: 0, pull: 0, tow: null, dirt: 0, tc: [0, 0, 0, 0], pk: [0, 0, 0, 0], tt: 0, sg: [0, 0, 0, 0], fy: [0, 0, 0, 0], eb: [0, 0, 0, 0], ec: 1, esp: 0, abs: 0, eoff: 0 });
    const l = C.L[0] - C.L[1], w = C.w * 2, h = 1.35, k = C.mass / 12; this.I = [k * (l * l + h * h), k * (w * w + h * h) * 1.25, k * (l * l + w * w)];
    this.rest = .34; this.k = C.mass * 9.81 / 4 / .15; this.c = C.mass * 1.7; this.gear = 1; this.rpm = .2; this.sh = 0; this.pts = [];
    for (const y of [C.L[0], 1, -1, C.L[1]]) for (const s of [1, -1]) { this.pts.push(new THREE.Vector3(s * C.w * .95, y, C.floor)); this.pts.push(new THREE.Vector3(s * (Math.abs(y) > 2 ? C.w : C.w - .2) * .95, clamp(y, C.cab[3], C.cab[2]), Math.abs(y) > 2 ? C.hood : C.cab[4])); }
    this.cor = [1, -1].flatMap(s => [new THREE.Vector3(s * C.w, C.L[0], C.hood - .2), new THREE.Vector3(s * C.w, C.L[1], C.deck - .2)]); this.pts.push(...this.cor);
    this.a = V(); this.b = V(); this.n = V(); this.u = V(); this.f = V(); this.s = V(); this.t = V(); this.r = V(); this.iq = new THREE.Quaternion(); this.dq = new THREE.Quaternion(); this.setMods({});
  }
  setMods(m) {
    this.m = m || {}; const C = this.C, S = this.S = SUS[C.model] || [1, 1, 1, 1, 3], mk = k => C.mass * 9.81 / 4 / .15 * (C.stiff || 1) * k, L = C.wb[0] - C.wb[1]; this.ts = C.sand || 0; this.ks = [mk(S[0]), mk(S[1])]; this.k = mk(1); this.c = C.mass * 1.7 * (C.damp || 1) * S[2];
    // اللينة تنزل أكثر بوزنها، فنعوّضها بطول المساعد عشان ارتفاعها يبقى نفسه
    const st = [-C.wb[1] / L, C.wb[0] / L].map((q, n) => C.mass * 9.81 * q / 2 / this.ks[n]); this.sag = st; this.rs = st.map(q => .34 + (C.ride || 0) + q - .15 / (C.stiff || 1)); this.rest = .34 + (C.ride || 0);
  }
  invI(v) { this.iq.copy(this.q).conjugate(); v.applyQuaternion(this.iq); v.x /= this.I[0]; v.y /= this.I[1]; v.z /= this.I[2]; return v.applyQuaternion(this.q); }
  force(F, r) { this.F.add(F); this.M.add(this.t.crossVectors(r, F)); }
  // قير أوتوماتيك: عزم حسب الدوران، ونتعة خفيفة مع كل نقلة
  box(dt) {
    const f = this.f.set(0, 1, 0).applyQuaternion(this.q), v = Math.max(0, this.v.dot(f)), G = [0, .17, .29, .43, .6, .8, 1.06], C = this.C, V = C.vmax * (this.dr === 2 ? .27 : 1), top = G[this.gear] * V, r = v / top; this.sh = Math.max(0, this.sh - dt);
    if (this.man) { } else if (!this.sh && this.grounded) { if (r > (this.thr > .7 ? .97 : .72) && this.gear < 6) { this.gear++; this.sh = .26; this.kick = 1; } else if (this.gear > 1 && v / (G[this.gear - 1] * V) < (this.thr > .8 ? .78 : .5)) { this.gear--; this.sh = .14; this.kick = -1; } }
    const want = clamp(.17 + .83 * v / (G[this.gear] * V), .17, 1.02) + (this.grounded ? 0 : this.thr * .3) + (v < 4 ? this.thr * .22 : 0); this.rpm += (want - this.rpm) * Math.min(1, dt * 11); const x = clamp(this.rpm, .17, 1); this.gm = [0, 1.16, .93, .78, .68, .6, .54][this.gear]; this.tq = (this.sh ? .18 : 1) * (.72 + .56 * Math.sin(Math.min(1, x * 1.12) * 2.6)) * clamp(1.0 + (1 - G[this.gear]) * .12, 1, 1.12); if (this.man) this.tq *= r > 1.02 ? .02 : clamp(.35 + r * 1.6, .35, 1) * Math.min(1, .5 / G[this.gear]);
  }
  // مانع الانزلاق ESP: يقارن لفة السيارة بلفة الدركسون. المؤخرة بدت تطلع = فرامل الكفر القدامي البراني، والقدام موسع = الوراني الجواني، ويخفف الدعسة قبل
  assist(dt, vf, road) {
    const E = this.eb, sp = this.v.length(); this.abs = Math.max(0, this.abs - dt); this.esp = Math.max(0, this.esp - dt); let o = 0, u = 0, cut = 1, d = 0;
    if (road && !this.eoff && !this.hb && vf > 5 && !this.air) { const C = this.C, L = C.wb[0] - C.wb[1], mu = 9.81 * (C.grip || .85), lim = mu * .92 / vf, r0 = vf * this.steer / (L * (1 + vf * vf / 620)), ref = clamp(r0, -lim, lim), r = this.w.z, x = this.t.set(1, 0, 0).applyQuaternion(this.q), be = Math.atan2(-this.v.dot(x), vf), bd = (be - (this.be || 0)) / dt; this.be = be; this.bd = (this.bd || 0) + (clamp(bd, -3, 3) - (this.bd || 0)) * Math.min(1, dt * 14); d = Math.sign(r) || 1;
      // be سالب واللفة يسار = المؤخرة برا
      const tail = -be * d; o = clamp((r - ref) * d * 1.9 - .12, 0, 1) + clamp((tail + clamp(-this.bd * d, 0, 2) * .1 - .075) * 7, 0, 1); u = clamp((Math.abs(r0) - Math.abs(r) - .1) * 1.1, 0, .5) * (r0 * r > 0 ? 1 : 0) * (Math.abs(r0) > lim * .8 ? 1 : 0); cut = 1 - clamp(o * 1.7 + u * 1.1, 0, .92); } else this.be = undefined;
    o = Math.min(1, o); const out = d > 0 ? 0 : 1, F = [0, 0, 0, 0]; if (o > .03) { F[out] = o * .85; F[2 + out] = o * .2; } else if (u > .05) F[3 - out] = u * .35; for (let i = 0; i < 4; i++) E[i] += (F[i] - E[i]) * Math.min(1, dt * 22); this.ec += (cut - this.ec) * Math.min(1, dt * (cut < this.ec ? 16 : 4)); if (o > .12 || u > .2) this.esp = .35;
  }
  velAt(r, o) { return o.crossVectors(this.w, r).add(this.v); }
  impulse(J, r) { this.v.addScaledVector(J, 1 / this.C.mass); this.w.add(this.invI(this.t.crossVectors(r, J))); }
  // صدمة بنقطة: n لبرا من العائق
  hit(r, n, e, mu, onHit) {
    const vr = this.velAt(r, new THREE.Vector3()), vn = vr.dot(n); if (vn >= 0) return 0;
    const im = nn => 1 / this.C.mass + new THREE.Vector3().crossVectors(this.invI(new THREE.Vector3().crossVectors(r, nn)), r).dot(nn);
    const j = -(1 + e) * vn / im(n); this.impulse(n.clone().multiplyScalar(j), r);
    const vt = vr.addScaledVector(n, -vn), l = vt.length(); if (l > .05) { vt.multiplyScalar(1 / l); this.impulse(vt.multiplyScalar(-Math.min(mu * j, l / im(vt))), r); }
    if (-vn > 2.2 && onHit) onHit(r, n, -vn); return -vn;
  }
  step(dt, W, onHit) {
    if (this.hold) { const h = this.hold; h.z ??= this.p.z; this.v.set(0, 0, 0); this.w.set(0, 0, 0); this.p.z += (h.z + h.up - this.p.z) * Math.min(1, dt * 1.6); this.grounded = 1; for (let i = 0; i < 4; i++) this.omega[i] *= .9; this.rpm = .17; return; }
    const C = this.C, { a, b, n, u, f, s, r } = this; this.F.set(0, 0, -9.81 * C.mass); this.M.set(0, 0, 0); if (this.load) { const L = this.load[0] * 9.81; r.set(0, this.load[1], .1).applyQuaternion(this.q); this.F.z -= L; this.M.x -= r.y * L; this.M.y += r.x * L; } // حمولة ورا
    u.set(0, 0, 1).applyQuaternion(this.q); let ground = 0, slip = 0, spun = 0, snd = 0, sq_ = 0, jolt = 0; const burn = this.burn = this.thr > .55 && this.sf0 === 0 && this.v.length() < 4 && (this.brk > .3 || this.hb) ? 1 : 0; const sp = this.v.length(), low = this.dr === 2, soft = (35 - this.psi) / 20;
    this.F.addScaledVector(this.v, -sp * (C.cd || .5)); if (C.down && sp > 8) this.F.addScaledVector(u, -C.down * sp * sp); this.box(dt);
    const fw = f.set(0, 1, 0).applyQuaternion(this.q).clone(), vf0 = this.v.dot(fw);
    const road = this.wf[0] === 0 && this.wf[1] === 0 && this.wf[2] === 0 && this.wf[3] === 0, GP = GRP[C.model] || [.96, 1.08], N0 = C.mass * 9.81 / 4; this.assist(dt, vf0, road); this.lt = (this.lt || 0) + (this.thr - (this.lt || 0)) * dt * 3; { const k = road && vf0 > 21 ? clamp(this.lt - this.thr - .25, 0, .5) * clamp(Math.abs(this.w.z) * sp / 9.81 - .45, 0, .4) * clamp((vf0 - 21) / 9, 0, 1) * (C.fwd ? 3.4 : 1.9) : 0; this.lo = Math.max((this.lo || 0) - dt * .28, Math.min(C.fwd ? .45 : .3, k)); }
    // بالعرض على وجه فوق ٣٤ درجة: الكفر النازل يحفر شوي شوي والسيارة تميل، وإذا لف مع النزلة ترجع
    { const a = Math.abs(this.ax || 0), w = this.wf[0] === 2 ? clamp((a - .565) / .045, 0, 1) * .5 : 0; this.dg = (this.dg || 0) + clamp(w - (this.dg || 0), -dt * .9, dt * .24); } let axs = 0; const BR = BAR[C.model] || [.6, .5, .4], sf0 = road ? 0 : 1; this.al = (this.al || 0) + (clamp(((vf0 - (this.vl0 ?? vf0)) / dt), -12, 12) - (this.al || 0)) * Math.min(1, dt * 14); this.vl0 = vf0;
    for (let i = 0; i < 4; i++) {
      const front = i < 2, sd = i % 2 ? -1 : 1; r.set(sd * C.track, C.wb[front ? 0 : 1], -.08).applyQuaternion(this.q); a.copy(this.p).add(r);
      const rest = this.rs ? this.rs[front ? 0 : 1] : this.rest; const WR = this.lost === i ? C.R * .62 : this.flat?.[i] ? C.R * .84 : C.R; b.copy(a).addScaledVector(u, -(rest + WR)); const sq = W.surface(b.x, b.y), h = W.height(b.x, b.y) - (sq === 2 ? .035 + this.sink * .17 + (this.dg > 0 && sd * this.ax < 0 ? this.dg : 0) : 0) + (sq === 1 || sq === 2 ? Math.sin(b.x * 1.7 + b.y * .9) * Math.sin(b.y * 1.3 - b.x * .6) * .024 + Math.sin(b.x * 5.1 + b.y) * Math.sin(b.y * 4.7) * .009 : sq === 0 ? rough(b.x, b.y) : 0); W.normal(b.x, b.y, n);
      const cos = Math.max(.35, u.dot(n)); let pen = (h - b.z) * n.z / cos; if (u.z < .1) pen = 0;
      this.comp[i] = clamp(pen, 0, rest); this.wf[i] = sq; this.sl[i] = 0; if (pen <= 0) { this.hot[i] = Math.max(0, this.hot[i] - dt * 2); this.lastPen[i] = 0; this.omega[i] += (front === !!C.fwd ? this.thr * 60 * dt : 0) - this.omega[i] * dt * .6; continue; }
      ground++; const vp = (pen - this.lastPen[i]) / dt; this.lastPen[i] = pen;
      const K = this.ks ? this.ks[front ? 0 : 1] : this.k, LM = this.sag ? this.sag[front ? 0 : 1] + .17 : .32; if (sp > 2) jolt = Math.max(jolt, Math.abs(vp)); let N = K * Math.min(pen, LM) + clamp(this.c * vp, -K * pen, this.k * .5); { const ot = this.lastPen[i ^ 1], rb = (BR[front ? 0 : 1]) * (C.stiff || 1) * (sf0 ? .6 : 1); N += K * rb * clamp(pen - ot, -.14, .14); if (!sf0) N += (front ? 1 : -1) * BR[2] * -this.al * C.mass * .3 / (C.wb[0] - C.wb[1]); } if (pen > LM) N += (pen - LM) * this.k * 9; N = Math.max(0, Math.min(N, C.mass * 60));
      const sf = sq; if (!front) this.surf = sf; let pk = 0; if (sf === 2) { snd++; const ky = Math.floor(b.x * 2.2) * 262144 + Math.floor(b.y * 2.2); if (ky !== this.tc[i]) { this.tc[i] = ky; this.pk[i] = TRK.get(ky) || 0; if (TRK.size > 50000) TRK.clear(); TRK.set(ky, Math.min(8, this.pk[i] + 1)); } pk = Math.min(1, this.pk[i] / 6); }
      const rc = C.x4 ? [.85, .55, .5][this.dr] : 1.25, plow = sf === 2 ? .4 * clamp(sp / 20, 0, 1.1) * rc * (1 - .38 * soft) * (1 - .55 * pk) : 0;
      const mu = sf === 2 ? .5 + .2 * soft + (low ? .04 : 0) + .07 * (this.ts || 0) + (this.board > 0 ? .35 : 0) + .1 * pk - .24 * this.sink : [1.05 - .12 * soft, .74 + .05 * soft, .55, .82, .82, .66][sf] * (C.grip || 1) * (this.brk > 0 ? C.brake || 1 : 1) * (sf === 0 ? GP[front ? 0 : 1] * clamp(1.1 - .1 * N / N0, .86, 1.06) * (1 - .2 * this.sg[i]) * (front ? 1 : 1 - this.lo) : 1), roll = sf === 2 ? (.1 * (1.22 - .62 * soft) + (this.board > 0 ? .1 : .5) * this.sink * (1 - .38 * soft)) * (1 - .12 * (this.ts || 0)) * (1 - .4 * pk) + plow + (this.sink > .8 && !(this.board > 0) ? (this.sink - .8) * 3.2 : 0) : [(.012 + .014 * soft) * (C.rr || 1), .05, .11, .035, .03, .06][sf];
      const st = (front ? this.steer : 0) + (this.bent ? this.bent[i] * .55 : 0); f.set(-Math.sin(st), Math.cos(st), 0).applyQuaternion(this.q).addScaledVector(n, -f.dot(n)).normalize(); s.crossVectors(f, n).normalize();
      const c = r.clone().addScaledVector(u, -(rest + WR - pen)), v = this.velAt(c, new THREE.Vector3()), cr = sf === 2 ? clamp((.915 - n.z) / .08, 0, 1) * .75 / (Math.hypot(n.x, n.y) || 1) : 0; if (cr) { v.x -= n.x * cr; v.y -= n.y * cr; } const vl = v.dot(f), vs = v.dot(s); // الوجه الحاد ينهار من تحت الكفر وينزل معه
      const all = this.dr > 0, drv = all || (C.fwd ? front : !front) ? 1 / (all ? 4 : 2) : 0, FM = C.fmax * (low ? 2.2 : 1), VM = C.vmax * (low ? .27 : 1); let Fl = 0;
      if (this.thr > 0) Fl += drv * this.thr * this.ec * this.tq * Math.min(FM * (low ? 1 : this.gm), C.power / Math.max(3, Math.abs(vf0))) * (vf0 > VM ? 0 : 1);
      if (this.lost === i) Fl -= clamp(vl, -1, 1) * N * .55; if (this.flat?.[i]) Fl -= clamp(vl, -1, 1) * N * .13;
      const push = Fl; if (this.brk > 0 && this.norev) Fl -= clamp(vl * C.mass / 4 / dt * .3, -1, 1) * Math.min(1, Math.abs(vl) * C.mass / 4 / dt * .3 / (this.brk * C.mass * 1.75)) * this.brk * C.mass * (front ? sf ? 2.75 : 3.7 : sf ? 1.75 : 2); else if (this.brk > 0) { if (vf0 > 1.2) Fl -= this.brk * C.mass * (front ? 2.75 : 1.75); else Fl -= vf0 > (low ? -5 : -10) ? drv * this.brk * FM * .62 : 0; }
      Fl -= clamp(vl * C.mass / 4 / dt * .2, -1, 1) * roll * N + (this.thr || this.brk ? 0 : clamp(vl, -1, 1) * C.mass * .11);
      if (sf === 2 && Fl > 0) Fl *= C.snk || 1; let g = mu * N * (this.flat?.[i] ? .72 : 1); if (this.hb && !front) { Fl = -Math.sign(vl) * g * .75 * Math.min(1, Math.abs(vl)); g *= sf === 0 ? .5 : .62; }
      // مانع الانغلاق: الفرملة ما تاكل تماسك اللفة كله. وبدون جلنط الكفر ما يقفل
      const aid = sf === 0 && !burn && !(this.hb && !front) && Math.abs(vl) > 1.5; if (aid && this.eb[i] > 0) Fl -= Math.sign(vl) * this.eb[i] * g;
      if (burn) Fl = -clamp(vl * C.mass / 4 / dt * .3, -1, 1) * mu * N * .8; const al = Math.atan2(vs, Math.abs(vl) + 1.2), BT = sf === 0 ? front ? 13.2 : 15 : 9, across = s.z, av = Math.abs(vs); axs += across / 4;
      // الرمل بالعرض: تماسك ٠٫٤٥ إلى ٠٫٦ وبعدها تسبح. يزيد شوي شوي مع الغوص، وعلى الوجه الحاد يتكوّم تحت الكفر النازل، والحافة توقف الكفر فجأة
      let gs = 0; if (sf === 2) { const down = -across * vs; gs = Math.min(N, N0 * 2.1) * (clamp(.58 - .1 * clamp((av - 1.5) / 4, 0, 1) + .05 * soft, .45, .62) + .12 * this.sink * clamp(av / 3, 0, 1) + (sd * across < 0 ? clamp((Math.abs(across) - .56) / .07, 0, 1) * .75 * clamp(down * 4, 0, 1) : 0) + clamp((vp - 1.5) * .45, 0, .7) * clamp((av - 2.5) / 2, 0, 1)); } let Fs = sf === 2 ? -gs * Math.sin(1.25 * Math.atan(16 * al)) : -g * Math.sin(1.45 * Math.atan(BT * al)); const lim = Math.abs(vs) * C.mass / 4 / dt * .35; Fs = clamp(Fs, -lim, lim);
      // الكفر يبني قوته بالتدريج (طول استرخاء)، وإذا زحلق يرجع يمسك شوي شوي
      if (sf === 0 && sp > 3) { Fs = this.fy[i] += (Fs - this.fy[i]) * Math.min(1, dt * Math.max(4, Math.abs(vl)) / .32); const q = Math.max(clamp((Math.abs(al) - .2) / .2, 0, 1), this.hb && !front ? 1 : 0, drv && this.thr > .6 && !C.fwd && !all ? clamp(Math.hypot(Fl, Fs) / g - 1.05, 0, 1) : 0); this.sg[i] += (q - this.sg[i]) * Math.min(1, dt * (q > this.sg[i] ? 9 : 1.7)); } else { this.fy[i] = Fs; this.sg[i] = 0; }
      if (aid && Fl * vl < 0) { const cap = Math.sqrt(Math.max(.04, 1 - Math.min(.72, Math.abs(Fs) / (g + 1)) ** 2)) * g * 1.07; if (Math.abs(Fl) > cap) { Fl = Math.sign(Fl) * cap; if (sp > 3 && this.brk > .3) this.abs = .25; } }
      const m = Math.hypot(Fl, sf === 2 ? Fs * g / (gs + 1) : Fs), over = m / (mu * N * (aid && Fl * vl < 0 ? 1.07 : 1) + 1); if (over > 1) { if (drv && sf === 2 && (this.thr > .3 || this.brk > .3)) spun = Math.max(spun, Math.min(1, over - .9)); Fl /= over; Fs /= over; }
      if (sf === 2) { if (drv && Math.abs(vs) > .5) Fl *= .78; Fl -= Math.sign(vl) * Math.min(1, Math.abs(vl)) * N * .16 * clamp(av / 5, 0, 1); }
      // الزحلقة الحقيقية: زاوية الكفر كبيرة، أو مقفل مع الفرامل، أو يلف وهو بمكانه
      const sa = Math.abs(Math.atan2(vs, Math.abs(vl) + 1.2)), lock = this.hb && !front && Math.abs(vl) > 2 || !aid && this.brk > .9 && vf0 > 1.2 && over > 1.06 && sp > 7, spin = burn && drv ? 1 : this.thr > .5 && drv && sp < 16 ? clamp((push / (mu * C.mass * 2.45) - 2.05) * 1.6, 0, 1) : 0;
      if (N > 200 && sf === 0) { const q = Math.max(clamp((sa - .3) / .3, 0, 1) * clamp((Math.abs(vs) - 2.5) / 3.5, 0, 1), lock ? clamp((Math.abs(vl) - 4) / 11, 0, 1) : 0, spin); this.sl[i] = q; sq_ = Math.max(sq_, q, clamp((sa - .085) / .2, 0, .45) * clamp((Math.abs(vs) - .9) / 1.4, 0, 1)); } this.hot[i] = clamp(this.hot[i] + dt * (this.sl[i] > .06 ? this.sl[i] * 1.5 : -1.3), 0, 1);
      if (N > 200) slip = Math.max(slip, clamp((Math.abs(vs) - 1.5) / 5, 0, 1), over > 1.15 && Math.abs(Fl) > 500 ? clamp(over - 1, 0, 1) : 0);
      const spinT = burn && drv ? 62 : lock ? vl / C.R * (this.hb ? 0 : .12) : vl / C.R + (over > 1 && this.thr && drv ? (over - 1) * 22 : 0); this.omega[i] += (spinT - this.omega[i]) * Math.min(1, dt * 25);
      this.force(b.copy(n).multiplyScalar(N).addScaledVector(f, Fl).addScaledVector(s, Fs), c.addScaledVector(u, .07 - (C.lean || 0)));
    }
    this.ax = ground ? axs : 0; this.grounded = ground; this.slip = slip; this.sq = sq_; this.sf0 = this.wf[2]; if (jolt > this.jolt) this.jolt = jolt; if (jolt > .6 && jolt > (this.jolt0 || 0)) this.jolt0 = jolt; this.spun = spun; this.sand = snd;
    // التغريز: الكفر يحفر إذا لف وهي واقفة، ويطلع إذا مشت
    if (snd > 1) { const dig = spun * clamp(1 - sp / 6, 0, 1) * [.95, .36, .1][this.dr] * (1 - .55 * soft) * (this.m.lock ? .6 : 1) * (this.board > 0 ? 0 : 1); this.sink = clamp(this.sink + dt * (dig - clamp((sp - 1.1) / 6, 0, 1) * (C.x4 ? .42 : .03) + (C.x4 || this.board > 0 || this.bog ? 0 : .36 * clamp(1 - sp / 18, 0, 1) * (sp > .6 ? 1 : .2) * (1 - .5 * Math.min(1, this.pk[2] / 6)))), 0, 1); this.tt += dt; if (sp > 4) this.w.z += Math.sin(this.tt * 3.3) * Math.sin(this.tt * 1.9 + 1) * dt * .55 * clamp(sp / 18, 0, 1) * (C.x4 ? .6 : 1); } else this.sink = Math.max(0, this.sink - dt * .9); this.air = ground ? 0 : this.air + dt;
    if (this.tow) { const w = this.tow; r.set(0, C.L[0], C.floor + .05).applyQuaternion(this.q); a.copy(this.p).add(r); const dx = w.x - a.x, dy = w.y - a.y, dz = w.z - a.z, d = Math.hypot(dx, dy, dz), e = d - w.L; if (e > 0) { this.velAt(r, b); const rv = ((w.vx - b.x) * dx + (w.vy - b.y) * dy) / d, k = clamp(e * 42000 + rv * 5200, 0, 36000) / d; this.force(b.set(dx * k, dy * k, dz * k * .5), r); } }
    const was = this.bog; if (this.sink > .6 && sp < 1.8 && snd > 1 && !(this.board > 0) && !(this.pull > 0) && !this.tow) { if (!this.bog) this.rk = { d: 0, t: 0, a: 0, saw: 0, ls: this.steer, ph: 0, tip: '', s: 0, f: .45, b: .45, fe: .45, be: .45, dir: 0 }; this.bog = 1; } else if (this.sink < .45 || this.board > 0 || this.pull > 0 || this.tow || snd < 2) this.bog = 0; if (was && !this.bog) this.rk.a = 0;
    // التغريز: السيارة بحفرة رمل قصيرة (الجرّة). ترجع وتقدّم فتطول الجرّة شوي شوي، ولما تطول وتجي لآخرها بسرعة تطلع. والدعس وهي واقفة يغوّصها
    if (this.bog) { const k = this.rk, d = this.thr > .12 ? 1 : this.brk > .12 && !this.norev ? -1 : 0, vf = this.v.dot(fw), S = clamp(soft, 0, 1), g = d > 0 ? this.thr : d < 0 ? this.brk : 0; k.saw = clamp(k.saw * Math.exp(-dt * .8) + Math.abs(this.steer - k.ls) * .9, 0, 1); k.ls = this.steer; k.ph += dt * 1.3 + Math.abs(vf) * dt * 2.2;
      const A = [1.95, 2.4, 2.9][this.dr] * (1 + .4 * S) * (1 + .15 * (this.ts || 0)) * (this.m.lock ? 1.15 : 1) * (1 + .12 * k.saw) * (1 - .28 * clamp((this.sink - .6) / .4, 0, 1)) * g, m = d && Math.abs(vf) < .3 ? d : vf, over = m > 0 ? k.s - k.fe : -k.be - k.s, need = [2.9, 2.5, 2.2][this.dr];
      if (over > 0 && Math.abs(vf) > need) { this.bog = 0; this.sink = .22; this.board = 2.4; this.free = 1; }
      else { let q = vf + (d * A - fw.z * 3.4) * dt; const fr = (d ? .22 : 1.5) + (over > 0 ? 2.6 + A * .6 : 0) + (d && d * vf < -.05 ? 3 : 0), dv = Math.min(Math.abs(q), fr * dt); q -= Math.sign(q) * dv; k.s += q * dt; if (k.s > k.f) k.f = k.s; if (-k.s > k.b) k.b = -k.s; const sg = Math.abs(q) > .05 ? Math.sign(q) : 0; if (sg && sg !== k.dir) { k.dir = sg; k.fe = k.f; k.be = k.b; }
        const spin = g > .45 && Math.abs(q) < .25; k.t = spin ? k.t + dt : 0; if (k.t > .5) this.sink += dt * .075 * g; else this.sink -= Math.abs(q) * dt * .07; this.sink = clamp(this.sink, .62, 1); k.tip = k.t > 1.2 ? 'long' : k.f + k.b < 1.3 ? 'rock' : 'go';
        k.a = clamp((k.f + k.b) * 2 * Math.max(.6, A / (g || 1)) / (need * need), 0, 1); this.F.x = this.F.y = 0; const ox = this.v.x - fw.x * vf, oy = this.v.y - fw.y * vf, e = Math.exp(-dt * 7); this.v.x = ox * e + fw.x * q; this.v.y = oy * e + fw.y * q;
        this.w.z += (this.steer * vf * .2 + (d ? Math.sin(k.ph * 1.7) * .06 : 0) - this.w.z) * Math.min(1, dt * 5); if (d) { this.spun = Math.max(this.spun, .3 + .5 * g); this.w.addScaledVector(fw, Math.sin(k.ph * 7) * dt * 1.2); } } }
    if (this.tow) { const w = this.tow, V = Math.hypot(w.vx, w.vy), ux = w.vx / (V || 1), uy = w.vy / (V || 1), o = this.v.x * ux + this.v.y * uy - V; if (o > .2) { const k = Math.exp(-dt * 5), q = o * (1 - k); this.v.x -= ux * q; this.v.y -= uy * q; } }
    if (this.board > 0) { this.board -= dt; if (sp > 2.5) this.sink = Math.max(0, this.sink - dt); } if (this.pull > 0) { this.pull -= dt; if (sp < 1.6) this.F.addScaledVector(fw, C.mass * 7.5); this.sink = Math.max(0, this.sink - dt * .3); }
    this.v.addScaledVector(this.F, dt / C.mass);
    this.iq.copy(this.q).conjugate(); const wl = this.w.clone().applyQuaternion(this.iq), ml = this.M.clone().applyQuaternion(this.iq), I = this.I;
    wl.x += dt * (ml.x - (I[2] - I[1]) * wl.y * wl.z) / I[0]; wl.y += dt * (ml.y - (I[0] - I[2]) * wl.z * wl.x) / I[1]; wl.z += dt * (ml.z - (I[1] - I[0]) * wl.x * wl.y) / I[2];
    this.w.copy(wl.applyQuaternion(this.q)).multiplyScalar(1 - dt * (ground ? .5 : .18)); if (this.w.length() > 12) this.w.setLength(12);
    // البدن مع الأرض
    for (const q of this.pts) { r.copy(q).applyQuaternion(this.q); a.copy(this.p).add(r); const d = W.height(a.x, a.y) - a.z; if (d > 0) { W.normal(a.x, a.y, n); this.hit(r.clone(), n.clone(), .08, .5, onHit); this.p.addScaledVector(n, Math.min(d, .3) * n.z * .25); } }
    // البدن مع العوائق
    const z = this.p.z, X = s.set(1, 0, 0).applyQuaternion(this.q).clone(), Y = f.set(0, 1, 0).applyQuaternion(this.q).clone(), len = [C.L[1], C.L[0]];
    if (u.z > .3) for (const o of W.near(this.p.x, this.p.y)) {
      if (o.top < z + C.floor) continue; const dx = o.x - this.p.x, dy = o.y - this.p.y;
      if (!o.box) { const lx = dx * X.x + dy * X.y, ly = dx * Y.x + dy * Y.y, cx = clamp(lx, -C.w, C.w), cy = clamp(ly, len[0], len[1]); let ex = cx - lx, ey = cy - ly, d = Math.hypot(ex, ey); if (d >= o.r) continue;
        if (d < 1e-4) { const m = [C.w - Math.abs(lx), Math.min(len[1] - ly, ly - len[0])]; m[0] < m[1] ? (ex = -Math.sign(lx) * 1, ey = 0) : (ex = 0, ey = len[1] - ly < ly - len[0] ? -1 : 1); d = 1; } else { ex /= d; ey /= d; }
        n.set(ex * X.x + ey * Y.x, ex * X.y + ey * Y.y, 0).normalize(); r.set(cx, cy, Math.min(C.hood - .15, o.top - z)).applyQuaternion(this.q); this.p.addScaledVector(n, Math.max(0, o.r - Math.hypot(cx - lx, cy - ly)) * .5); this.hit(r.clone(), n.clone(), .12, .3, onHit);
      } else {
        for (const q of [...this.cor, this.a.set(0, len[1], .1).clone(), this.a.set(0, len[0], .1).clone(), this.a.set(C.w, 0, .1).clone(), this.a.set(-C.w, 0, .1).clone()]) {
          r.copy(q).applyQuaternion(this.q); const px = this.p.x + r.x - o.x, py = this.p.y + r.y - o.y, lx = px * o.c + py * o.s, ly = -px * o.s + py * o.c, ex = o.hx - Math.abs(lx), ey = o.hy - Math.abs(ly); if (ex <= 0 || ey <= 0) continue;
          // الجدار النحيف: اطلع من الجهة اللي السيارة فيها
          const cx = -dx * o.c - dy * o.s, cy = dx * o.s - dy * o.c; let nx = 0, ny = 0, dep; if (o.hy < .5 ? Math.abs(cx) < o.hx + 1.5 : ey < ex) { ny = Math.sign(cy) || 1; dep = o.hy - ly * ny; } else { nx = Math.sign(cx) || 1; dep = o.hx - lx * nx; }
          n.set(nx * o.c - ny * o.s, nx * o.s + ny * o.c, 0); if (o.dyn && this.onCar) { const v = -(this.v.x * n.x + this.v.y * n.y); this.onCar(o, v, n); } this.p.addScaledVector(n, Math.min(dep, .5) * .4); this.hit(r.clone(), n.clone(), .1, .35, onHit);
        }
      }
    }
    this.p.addScaledVector(this.v, dt); const w = this.w, dq = this.dq.set(w.x * dt / 2, w.y * dt / 2, w.z * dt / 2, 0).multiply(this.q); this.q.set(this.q.x + dq.x, this.q.y + dq.y, this.q.z + dq.z, this.q.w + dq.w).normalize();
    { const [bx, by] = W.bound(this.p); if (bx !== this.p.x) { this.v.x *= -.3; this.p.x = bx; } if (by !== this.p.y) { this.v.y *= -.3; this.p.y = by; } }
  }
}
