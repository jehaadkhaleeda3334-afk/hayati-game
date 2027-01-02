// أي صورة يقطع عليها النت تنعاد لحالها (كانت خامة الأسفلت إذا ما وصلت يصير الشارع محروق)
{ const L = THREE.ImageLoader.prototype, f = L.load; L.load = function (u, ok, pg, no) { let t = 0; const go = () => f.call(this, t && !/^(data|blob):/.test(u) ? u + (u.includes('?') ? '&' : '?') + 'r=' + t : u, ok, pg, e => { if (t++ < 6) setTimeout(go, 500 * 2 ** t); else { no?.(e); if (window.Doctor) Doctor.add('صورة ما وصلت', u); } }); return go(); }; }
// الصورة: سماء مصوّرة للانعكاس، خامات مصوّرة على المباني، ظلال الزوايا، التوهج، والألوان.
const GFX = (() => {
  // النقاط البيضا: ١) الخشونة تزيد مكان ما يتغيّر النورمال أسرع من البكسل، ٢) سقف ناعم للمعة قبل دمج الحواف (٤٫٥ إلى ٦٫٥)، ٣) النورمال ينقرا من داخل المثلث (centroid) فما يطلع رقم غلط على الحافة
  { const C = THREE.ShaderChunk, r = (k, a, b) => { if (!C[k].includes(a)) return console.warn('GFX', 'shader ' + k); C[k] = C[k].replace(a, b); };
    C.lights_physical_fragment += `\n{vec3 sx=dFdx(nonPerturbedNormal),sy=dFdy(nonPerturbedNormal);float kv=min(.5*(dot(sx,sx)+dot(sy,sy)),.3),a=material.roughness*material.roughness;material.roughness=sqrt(sqrt(min(1.,a*a+kv)));
#ifdef USE_CLEARCOAT
a=material.clearcoatRoughness*material.clearcoatRoughness;material.clearcoatRoughness=sqrt(sqrt(min(1.,a*a+kv)));
#endif
}`;
    C.opaque_fragment = `#ifdef STANDARD\n{vec3 sx=dFdx(nonPerturbedNormal),sy=dFdy(nonPerturbedNormal);float cq=mix(4.5,1.6,smoothstep(.02,.5,dot(sx,sx)+dot(sy,sy))),q=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));if(q>cq&&dot(totalEmissiveRadiance,vec3(1.))<.5)outgoingLight*=(cq+cq*.45*(1.-exp((cq-q)*.25)))/q;else if(q>6.5)outgoingLight*=6.5/q;else if(!(q>=0.))outgoingLight=vec3(0.);}\n#endif\n` + C.opaque_fragment;
    r('normal_pars_vertex', 'varying vec3 vNormal;', 'centroid varying vec3 vNormal;'); r('normal_pars_fragment', 'varying vec3 vNormal;', 'centroid varying vec3 vNormal;');
    for (const k of ['standard', 'physical']) for (const t of ['vertexShader', 'fragmentShader']) THREE.ShaderLib[k][t] = THREE.ShaderLib[k][t].replace('varying vec3 vViewPosition;', 'centroid varying vec3 vViewPosition;'); }
  const lamp = { value: new THREE.Vector3() }, T = THREE, AV = {"m_asph": [0.0472, 0.0492, 0.0495, 0.66], "m_pave": [0.1532, 0.1316, 0.1066, 0.938], "m_plas": [0.3875, 0.3486, 0.3343, 0.919], "m_stuc": [0.3276, 0.2521, 0.1793, 0.622], "m_conc": [0.0671, 0.051, 0.0368, 0.771], "m_tile": [0.414, 0.3223, 0.2394, 0.696], "m_whit": [0.5816, 0.5458, 0.4636, 0.243], "m_gran": [0.0687, 0.0696, 0.0702, 0.544], "m_terz": [0.2561, 0.1566, 0.0975, 0.283], "m_wood": [0.3271, 0.2155, 0.1228, 0.377], "m_waln": [0.3884, 0.2392, 0.1521, 0.592], "m_gras": [0.1169, 0.0866, 0.0332, 0.937]}, tl = new T.TextureLoader(), C = {}, all = []; let R, env, on = 0, q = 2, W = 0, H = 0;
  // لين توصل الصورة نحط لون محايد مكانها، مو أسود
  const flat = c => { const k = document.createElement('canvas'); k.width = k.height = 4; const x = k.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 4, 4); return k; }, s8 = v => Math.round(255 * (v < .0031 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055));
  const load = (n, srgb) => C[n] ??= (() => { const a = AV[n.replace(/_n$/, '')] || [.5, .5, .5, .8], t = tl.load(n + '.webp', t => { t.dispose(); t.needsUpdate = true; }); t.image = flat(srgb ? `rgb(${s8(a[0])},${s8(a[1])},${s8(a[2])})` : `rgb(128,128,${Math.round(a[3] * 255)})`); t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; })();
  // نفس صورة السماء بمدى إضاءة كامل، بدون قرص الشمس (الشمس لها نور لحالها)
  let ground = () => { };
  function sky(r) {
    R = r; return new Promise(ok => { const im = new Image(); let tr = 0; im.onerror = () => tr++ < 4 ? setTimeout(() => im.src = 'sky_env.webp?r=' + tr, 600 * tr) : ok(null); im.onload = () => {
      const w = im.width, h = im.height, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, w, h).data, f = new Float32Array(w * h * 4);
      for (let i = 0; i < w * h; i++) for (let k = 0; k < 4; k++) f[i * 4 + k] = k > 2 ? 1 : Math.min(7, (d[i * 4 + k] / 255) ** 3 * 16); /*ظل بدون زرقة*/ for (let i = 0; i < w * h; i++) { const l = f[i * 4] * .3 + f[i * 4 + 1] * .55 + f[i * 4 + 2] * .15; for (let k = 0; k < 3; k++) f[i * 4 + k] += (l - f[i * 4 + k]) * .55; }
      const t = new T.DataTexture(f, w, h, T.RGBAFormat, T.FloatType), s = new T.Scene(), g = new T.SphereGeometry(10, 64, 32), p = new T.PMREMGenerator(R); t.needsUpdate = true;
      s.add(new T.Mesh(g, new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { t: { value: t } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;uniform sampler2D t;void main(){vec3 n=normalize(d);vec2 u=vec2(atan(n.y,n.x)/6.28318+.884,acos(clamp(n.z,-1.,1.))/3.14159);vec3 c=textureLod(t,vec2(fract(u.x),u.y),0.).rgb;if(n.z<0.)c*=vec3(1.12,.92,.7);gl_FragColor=vec4(c*.62,1.);}' })));
      env = p.fromScene(s, 0, .1, 100).texture;
      // انعكاس السيارات: سماء، وتحتها أسفلت غامق وصف مباني، عشان يبان خط الأفق على البودي
      { const B = (c, k = 1) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }), fl = new T.Mesh(new T.CircleGeometry(9.4, 48), B(0x4a4844, .62)); fl.position.z = -.5; s.add(fl); const K = [0xb89c74, 0xc9bda6, 0x46565e, 0xa98a62, 0x8f9da3]; let q = 7; const r = () => (q = q * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + r() * .1, h = .55 + r() * r() * 2.6, w = 1.1 + r() * 1.1; if (r() < .2) continue; const m = new T.Mesh(new T.BoxGeometry(.6, w, h), B(K[r() * 5 | 0], (.55 + .5 * Math.max(0, Math.cos(a - .7))) * .9)); m.position.set(Math.cos(a) * 8, Math.sin(a) * 8, h / 2 - .5); m.rotation.z = a; s.add(m); } const A = p.fromScene(s, 0, .1, 100).texture;
        // وانعكاس البر: رمل وكثبان بدل الأسفلت والمباني، وينتقل بينهم بالتدريج
        for (const o of s.children.slice(1)) s.remove(o); const f2 = new T.Mesh(new T.CircleGeometry(9.4, 48), B(0xc49a68, .74)); f2.position.z = -.5; s.add(f2); for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, h = .5 + .28 * Math.sin(a * 2 + 1) + .2 * Math.sin(a * 5), m = new T.Mesh(new T.BoxGeometry(.6, 1.3, h), B(0xc08f58, .5 + .34 * Math.max(0, Math.cos(a - .7)))); m.position.set(Math.cos(a) * 8, Math.sin(a) * 8, h / 2 - .5); m.rotation.z = a; s.add(m); }
        const D = p.fromScene(s, 0, .1, 100).texture, O = p.fromScene(s, 0, .1, 100), mm = new T.ShaderMaterial({ vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D a,b;uniform float k;void main(){gl_FragColor=mix(texture2D(a,u),texture2D(b,u),k);}', uniforms: { a: { value: A }, b: { value: D }, k: { value: 0 } }, depthTest: false, depthWrite: false }), ms = new T.Scene(), mq = new T.Mesh(new T.PlaneGeometry(2, 2), mm), mc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); mq.frustumCulled = false; ms.add(mq); let was = -1;
        ground = k => { k = Math.round(k * 24) / 24; if (k === was) return; was = k; mm.uniforms.k.value = k; const t0 = R.getRenderTarget(), ac = R.autoClear, sh = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.autoClear = false; O.viewport.set(0, 0, O.width, O.height); O.scissorTest = false; R.setRenderTarget(O); R.render(ms, mc); R.setRenderTarget(t0); R.autoClear = ac; R.shadowMap.autoUpdate = sh; }; ground(0); GFX.carEnv = O.texture; }
      p.dispose(); t.dispose(); ok(GFX.carEnv); }; im.src = 'sky_env.webp'; });
  }
  // خامة مصوّرة تنلبس على أي سطح حسب مكانه بالعالم. s: كم متر تغطي الصورة
  function skin(m, n, o = {}) {
    const a = AV[n], f = v => (+v).toFixed(4), S = 1 / (o.s || 2), A = o.a ?? 1; if (env) { m.envMap = env; } m.envMapIntensity = o.e ?? .42; all.push([m, m.envMapIntensity]);
    m.onBeforeCompile = s => {
      s.uniforms.gD = { value: load(n, 1) }; s.uniforms.gQ = { value: load(n + '_n') }; s.uniforms.gL = lamp;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gW,gN;').replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 p=vec4(transformed,1.);vec3 n=normal;\n#ifdef USE_INSTANCING\np=instanceMatrix*p;n=mat3(instanceMatrix)*n;\n#endif\ngW=(modelMatrix*p).xyz;gN=mat3(modelMatrix)*n;}');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 gW,gN;uniform sampler2D gD,gQ;uniform vec3 gL;')
        .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 ga=abs(gN),gT=vec3(1.,0.,0.),gB=vec3(0.,0.,1.);vec2 gu=gW.xz;if(ga.z>max(ga.x,ga.y)){gu=gW.xy;gB=vec3(0.,1.,0.);}else if(ga.x>ga.y){gu=gW.yz;gT=vec3(0.,1.,0.);}
        gu=(gu${o.rot ? '.yx' : ''}+vec2(${f(o.ox || 0)},${f(o.oy || 0)}))*${f(S)};float gm=1.;${o.mask ? 'gm=smoothstep(.3,.6,texture2D(roughnessMap,vRoughnessMapUv).g);' : ''}
        vec3 gd=texture2D(gD,gu).rgb/vec3(${f(a[0])},${f(a[1])},${f(a[2])}),g2=texture2D(gD,gu*.137+.31).rgb/vec3(${f(a[0])},${f(a[1])},${f(a[2])});
        diffuseColor.rgb*=mix(vec3(1.),gd*mix(vec3(1.),g2,${f(o.big ?? .3)}),gm*${f(A)});
        ${o.dirt ? `{float z=gW.z-${f(o.dirt)};float k=dot(g2,vec3(.33));diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.62,.54,.45),vec3(1.),smoothstep(0.,.5+k*.9,z)),gm*step(-.4,z));}` : ''}
        ${o.x || ''}`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nvec3 gq=texture2D(gQ,gu).rgb;vec2 gz=fwidth(gu)*12.;float gF=1./(1.+dot(gz,gz));roughnessFactor=mix(roughnessFactor,max(clamp(gq.b*${f(o.r ?? 1)},.05,1.),.8*(1.-gF)),gm);${o.xr || ''}`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{vec2 gx=(gq.rg*2.-1.)*gm*gF*${f(o.n ?? 1)};vec3 wn=inverseTransformDirection(normal,viewMatrix);wn=normalize(wn+gT*gx.${o.rot ? 'y' : 'x'}+gB*gx.${o.rot ? 'x' : 'y'});${o.pane ? `if(gm<.5){vec2 pc=floor((ga.x>ga.y?gW.yz:gW.xz)/vec2(${f(o.pane)},3.5)+vec2(.02,.01));vec2 pr=fract(sin(vec2(dot(pc,vec2(127.1,311.7)),dot(pc,vec2(269.5,183.3))))*43758.5)-.5;wn=normalize(wn+(gT*pr.x+gB*pr.y)*${f(o.tilt || .05)});}` : ''}normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`);
      if (o.dirt) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight+=diffuseColor.rgb*gL*exp(-max(gW.z-${f(o.dirt)},0.)*.2)*gm;\n#include <opaque_fragment>`);
    }; m.customProgramCacheKey = () => 'g' + n + JSON.stringify(o); return m;
  }
  // نور أعمدة الشوارع: خريطتين (حايل وبريدة) بمكان العالم، وينضاف على أي خامة بـ lit
  const blk = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blk.needsUpdate = true; const LU = { lA: { value: blk }, lB: { value: blk }, lRA: { value: new T.Vector4(0, 0, 1, 1) }, lRB: { value: new T.Vector4(0, 0, 1, 1) }, lK: { value: new T.Vector3() }, lZ: { value: new T.Vector2() } };
  function street(i, t, r, z) { LU[i ? 'lB' : 'lA'].value = t; LU[i ? 'lRB' : 'lRA'].value.set(...r); LU.lZ.value.setComponent(i, z); }
  function lit(m) { const f = m.onBeforeCompile, k = m.customProgramCacheKey.bind(m); m.onBeforeCompile = (s, r) => { f.call(m, s, r); Object.assign(s.uniforms, LU);
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 lP;varying float lN;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 p=vec4(transformed,1.);vec3 n=objectNormal;\n#ifdef USE_INSTANCING\np=instanceMatrix*p;n=mat3(instanceMatrix)*n;\n#endif\nlP=(modelMatrix*p).xyz;lN=normalize(mat3(modelMatrix)*n).z;}');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 lP;varying float lN;uniform sampler2D lA,lB;uniform vec4 lRA,lRB;uniform vec3 lK;uniform vec2 lZ;\nvoid main() {').replace('#include <opaque_fragment>', `if(lK.r>0.){bool b=lP.y<-4200.;vec4 r=b?lRB:lRA;vec2 q=(lP.xy-r.xy)/r.zw;if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.){float l=b?texture2D(lB,q).r:texture2D(lA,q).r,h=lP.z-(b?lZ.y:lZ.x);outgoingLight+=diffuseColor.rgb*lK*(l*mix(.35,1.,clamp(lN,0.,1.))*smoothstep(9.,4.,h));}}\n#include <opaque_fragment>`); };
    m.customProgramCacheKey = () => k() + 'lit'; return m; }
  const night = k => LU.lK.value.set(1, .8, .56).multiplyScalar(k > .05 ? k * 4.5 : 0);
  const std = (o, n, k) => { const m = new T.MeshStandardMaterial({ roughness: .85, metalness: 0, ...o }); return n ? skin(m, n, k) : plain(m, k); };
  function plain(m, k = {}) { if (env) m.envMap = env; m.envMapIntensity = k.e ?? .42; all.push([m, m.envMapIntensity]); return m; }
  // انعكاس غرفة دافية بدل السماء للأشياء اللي داخل المباني
  function indoor(L) { if (!R) return; const s = new T.Scene(), M = (c, k) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.BackSide }), w = M(0xe9e0d2, .62), r = new T.Mesh(new T.BoxGeometry(12, 10, 3.4), [w, w, w, new T.MeshBasicMaterial({ color: new T.Color(0xf2f4f6).multiplyScalar(1.3), side: T.BackSide }), M(0xf5f0e6, .85), M(0xa89a86, .4)]); s.add(r); for (const x of [-3.5, 0, 3.5]) for (const y of [-2, 2]) { const q = new T.Mesh(new T.BoxGeometry(1.5, .4, .05), new T.MeshBasicMaterial({ color: new T.Color(0xfff2dc).multiplyScalar(9) })); q.position.set(x, y, 1.62); s.add(q); } const p = new T.PMREMGenerator(R), t = p.fromScene(s, .02, .1, 40).texture; p.dispose(); for (const m of L) if (m.envMap) { m.envMap = t; m.userData.ind = 1; } }
  function day(k) { for (const [m, e] of all) m.envMapIntensity = e * (m.userData.ind ? Math.max(k, .5) : k); }
  // خريطة بروز من رسمة ارتفاع
  function relief(c, k = 2) { const w = c.width, h = c.height, x = c.getContext('2d'), d = x.getImageData(0, 0, w, h), a = d.data, z = new Float32Array(w * h); for (let i = 0; i < w * h; i++) z[i] = a[i * 4] / 255; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const l = z[j * w + (i + w - 1) % w], r = z[j * w + (i + 1) % w], u = z[(j + h - 1) % h * w + i], b = z[(j + 1) % h * w + i], X = (l - r) * k, Y = (b - u) * k, L = Math.hypot(X, Y, 1), o = (j * w + i) * 4; a[o] = (X / L * .5 + .5) * 255; a[o + 1] = (Y / L * .5 + .5) * 255; a[o + 2] = (1 / L * .5 + .5) * 255; } x.putImageData(d, 0, 0); return c; }

  // ---- بعد الرسم
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; qs.add(quad); let main, ao, ao2, B = [], M = {}, tested = 0;
  const V = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', sm = (f, un) => new T.ShaderMaterial({ vertexShader: V, fragmentShader: 'varying vec2 u;' + f, uniforms: Object.fromEntries(Object.entries(un).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false });
  function pass(m, t) { quad.material = m; R.setRenderTarget(t); R.render(qs, qc); }
  function setup(r) {
    R = r; try {
      if (!R.capabilities.isWebGL2 || !R.extensions.has('EXT_color_buffer_half_float') && !R.extensions.has('EXT_color_buffer_float')) return;
      M.ao = sm(`uniform sampler2D d;uniform vec2 px,pr;uniform vec4 nf;
        vec2 S(vec2 q){return(floor(q/px+.25)+.5)*px;}
        float L(vec2 q){float z=texture2D(d,q).x;return nf.x*nf.y/(nf.y-z*(nf.y-nf.x));}
        vec3 P(vec2 q){q=S(q);float z=L(q);return vec3((q*2.-1.)*pr*z,-z);}
        void main(){vec3 p=P(u);float z=-p.z;if(z>160.){gl_FragColor=vec4(1.,z,0.,1.);return;}
          vec3 a=P(u+vec2(px.x,0.))-p,b=p-P(u-vec2(px.x,0.)),c=P(u+vec2(0.,px.y))-p,e=p-P(u-vec2(0.,px.y));
          vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
          vec2 g=mod(gl_FragCoord.xy,4.);float r0=fract((g.x+g.y*4.)*.618034+g.x*.27)*6.2832,o=0.,rad=mix(.55,2.2,smoothstep(4.,60.,z));vec2 sc=rad/(z*pr*2.);sc*=min(1.,.16/max(sc.x,sc.y));
          for(int i=0;i<10;i++){float f=(float(i)+.5)/10.,t=r0+f*15.1;vec2 q=u+vec2(cos(t),sin(t))*sc*f;vec3 v=P(q)-p;float l=length(v)+1e-4;o+=max(0.,dot(v/l,n)-.09-.0016*z)*smoothstep(rad*1.3,rad*.3,l);}
          gl_FragColor=vec4(clamp(1.-o*.26,0.,1.),z,0.,1.);}`, { d: null, px: new T.Vector2(), pr: new T.Vector2(), nf: new T.Vector4() });
      M.blur = sm(`uniform sampler2D t;uniform vec2 px;void main(){vec2 c=texture2D(t,u).xy;float s=0.,w=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 q=texture2D(t,u+vec2(i,j)*px).xy;float k=1./(.02+abs(q.y-c.y)/max(c.y*.04,.05));s+=q.x*k;w+=k;}gl_FragColor=vec4(s/w,c.y,0.,1.);}`, { t: null, px: new T.Vector2() });
      M.down = sm(`uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);float w=0.;for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.)*px;vec3 q=min(texture2D(t,u+o).rgb,vec3(8.));q=max(q,vec3(0.));float l=max(q.r,max(q.g,q.b)),k=1.;if(th>0.){k=1./(1.+l);q*=smoothstep(th,th*2.4,l);}c+=q*k;w+=k;}gl_FragColor=vec4(c/w,1.);}`, { t: null, px: new T.Vector2(), th: 0 });
      M.up = sm(`uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=texture2D(t,u).rgb*4.;for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.)*px;c+=texture2D(t,u+o).rgb*2.;c+=texture2D(t,u+(i==0?vec2(px.x,0.):i==1?vec2(-px.x,0.):i==2?vec2(0.,px.y):vec2(0.,-px.y))*1.5).rgb;}gl_FragColor=vec4(c/16.*.9+texture2D(b,u).rgb,1.);}`, { t: null, b: null, px: new T.Vector2() });
      M.out = sm(`uniform sampler2D t,b,a;uniform float ka,kb,nt,wm,sp,as;uniform vec2 px;vec3 k(vec2 q){vec3 c=clamp(texture2D(t,q).rgb,0.,12.);return c/(1.+max(c.r,max(c.g,c.b)));}
        void main(){vec3 c=k(u),n=k(u+vec2(0.,px.y)),s0=k(u-vec2(0.,px.y)),e=k(u+vec2(px.x,0.)),w=k(u-vec2(px.x,0.));const vec3 LU=vec3(.3,.59,.11);float lm=dot(c,LU),ln=dot(n,LU),ls=dot(s0,LU),le=dot(e,LU),lw=dot(w,LU),m4=max(max(ln,ls),max(le,lw)),mx=max(lm,m4),mn=min(lm,min(min(ln,ls),min(le,lw)));
          if(mx-mn>max(.045,mx*.13)){float a=dot(k(u+vec2(-px.x,px.y)),LU),b1=dot(k(u+px),LU),d=dot(k(u-px),LU),f=dot(k(u+vec2(px.x,-px.y)),LU);vec2 r=vec2(a+b1-d-f,a+d-b1-f);r=clamp(r/(min(abs(r.x),abs(r.y))+max((a+b1+d+f)*.03125,.0078)),-6.,6.)*px;
            vec3 A=.5*(k(u-r/6.)+k(u+r/6.)),Z=A*.5+.25*(k(u-r*.5)+k(u+r*.5));float lz=dot(Z,LU);mn=min(mn,min(min(a,b1),min(d,f)));mx=max(mx,max(max(a,b1),max(d,f)));c=lz<mn||lz>mx?A:Z;lm=dot(c,LU);float t=max(m4,max(max(a,b1),max(d,f)))+.07;if(lm>t)c*=t/lm;}
          else c=clamp(c+(c*4.-n-s0-e-w)*sp,min(c,min(min(n,s0),min(e,w))),max(c,max(max(n,s0),max(e,w))));c/=max(1.-max(c.r,max(c.g,c.b)),.016);float l0=dot(c,vec3(.3,.6,.1));
          if(ka>0.){float o=texture2D(a,u).x;c*=mix(vec3(1.),mix(vec3(.12,.1,.1),vec3(1.),o),ka*(1.-smoothstep(1.2,4.,l0)*.7));}
          c+=texture2D(b,u).rgb*kb;gl_FragColor=vec4(c,1.);
          #include <tonemapping_fragment>
          vec3 g=clamp(gl_FragColor.rgb,0.,1.);float l=dot(g,vec3(.2126,.7152,.0722));g=mix(vec3(l),g,.97-.04*nt);
          g*=mix(vec3(.99,.995,1.01),vec3(1.015,1.,.975),smoothstep(.02,.5,l));g=mix(g,g*vec3(1.05,.98,.92),wm*.6);
          vec2 v=u-.5;v.x*=mix(1.,as,.35);g*=1.-smoothstep(.32,.95,length(v))*.24;gl_FragColor=vec4(g,1.);
          #include <colorspace_fragment>
          vec3 s=gl_FragColor.rgb;s=mix(s,s*s*(3.-2.*s),.05);s+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*.004;gl_FragColor=vec4(s,1.);}`, { t: null, b: null, a: null, ka: .9, kb: .16, nt: 0, wm: 0, sp: .12, px: new T.Vector2(), as: 1 });
      on = 1;
    } catch (e) { console.warn(e); on = 0; }
  }
  function free() { for (const t of [main, ao, ao2, ...B]) t?.dispose(); main = ao = ao2 = null; B = []; }
  // الدقة الداخلية لحالها: المشهد بس يتغيّر، والنص والأزرار حادة
  let sc = 1, sb = 1, sd = 1; function size() {
    if (!on) return; const v = R.getDrawingBufferSize(new T.Vector2()); if (v.x === W && v.y === H && main) { if (sc * sb !== sd) { sd = sc * sb; const w = Math.round(W * sd), h = Math.round(H * sd); main.setSize(w, h); ao.setSize(w >> 1, h >> 1); ao2.setSize(w >> 1, h >> 1); } return; } sd = sc * sb; free(); W = v.x; H = v.y; const o = { type: T.HalfFloatType, depthBuffer: false }, h = [W >> 1, H >> 1];
    const mw = Math.round(W * sd), mh = Math.round(H * sd); main = new T.WebGLRenderTarget(mw, mh, { type: T.HalfFloatType, samples: 4 }); main.depthTexture = new T.DepthTexture(mw, mh, T.UnsignedIntType); const h0 = [mw >> 1, mh >> 1]; ao = new T.WebGLRenderTarget(...h0, { ...o, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); ao2 = new T.WebGLRenderTarget(...h0, o);
    let [w, k] = h; for (let i = 0; i < 6 && k > 6 && w > 6; i++) { B.push(new T.WebGLRenderTarget(w, k, o)); w >>= 1; k >>= 1; }
  }
  function render(s, c) {
    if (!on) { R.setRenderTarget(null); return R.render(s, c); } size(); R.setRenderTarget(main); R.clear(); R.render(s, c); const m = M;
    if (q > 0) { const u = m.ao.uniforms, t = Math.tan(c.fov * Math.PI / 360) / c.zoom; u.d.value = main.depthTexture; u.px.value.set(1 / main.width, 1 / main.height); u.pr.value.set(t * c.aspect, t); u.nf.value.set(c.near, c.far, 0, 0); pass(m.ao, ao); m.blur.uniforms.t.value = ao.texture; m.blur.uniforms.px.value.set(2 / main.width, 2 / main.height); pass(m.blur, ao2); }
    let src = main; for (let i = 0; i < B.length; i++) { const u = m.down.uniforms; u.t.value = src.texture; u.px.value.set(.5 / src.width, .5 / src.height); u.th.value = i ? 0 : 1.15; pass(m.down, B[i]); src = B[i]; }
    // نجمع التوهج من الصغير للكبير
    let gl = B[B.length - 1]; for (let i = B.length - 1; i > 0; i--) { const u = m.up.uniforms, d = up(i - 1); u.t.value = gl.texture; u.b.value = B[i - 1].texture; u.px.value.set(1 / gl.width, 1 / gl.height); pass(m.up, d); gl = d; }
    const u = m.out.uniforms; u.t.value = main.texture; u.b.value = gl.texture; u.a.value = ao2.texture; u.ka.value = q > 0 ? .8 : 0; u.px.value.set(1 / main.width, 1 / main.height); u.as.value = W / H; pass(m.out, null); if (!tested) test(s, c);
  }
  const X = []; function up(i) { const b = B[i]; if (!X[i] || X[i].width !== b.width || X[i].height !== b.height) { X[i]?.dispose(); X[i] = new T.WebGLRenderTarget(b.width, b.height, { type: T.HalfFloatType, depthBuffer: false }); } return X[i]; }
  // إذا الجوال ما قدر عليها (طلعت سودا) نرجع للرسم العادي
  function test(s, c) { tested = 1; const g = R.getContext(), w = g.drawingBufferWidth, h = g.drawingBufferHeight, p = new Uint8Array(4); let k = 0; for (const [x, y] of [[.5, .9], [.2, .75], [.8, .75], [.5, .5], [.3, .3], [.7, .3], [.5, .15]]) { g.readPixels(w * x | 0, h * y | 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, p); k = Math.max(k, p[0] + p[1] + p[2]); } GFX.ok = k; if (k < 14) { on = 0; free(); dispatchEvent(new Event('resize')); R.setRenderTarget(null); R.render(s, c); } }
  return { street, lit, night, ground: k => ground(k), set scale(v) { sc = v; }, get scale() { return sc; }, set base(v) { sb = v; }, get px() { return main ? [main.width, main.height] : null; }, get base() { return sb; }, indoor, lamp, sky, skin, std, plain, day, relief, load, setup, render, get env() { return env; }, get on() { return on; }, set on(v) { if (!v) { on = 0; free(); } else if (M.out) on = 1; W = 0; }, get tex() { return Object.values(C); }, retest() { tested = 0; }, set q(v) { q = v; }, get q() { return q; }, mood(n, w) { if (M.out) { M.out.uniforms.nt.value = n; M.out.uniforms.wm.value = w; } }, ok: -1 };
})();
