// الأداء: قياس المعالج والكرت، اسم الكرت، دقة تتغيّر لحالها، وما نرسم اللي ورا المباني
const Perf = (() => {
  const T = THREE, C = THREE.ShaderChunk; let R, gl, ext, Q = [], run = null, name = '', box, showing = 0, G;
  const s = { fps: 0, cpu: 0, gpu: 0, calls: 0, tri: 0, scale: 1, hid: 0, rend: 0 };
  // ---- الإضاءة: اللمبة الطافية أو البعيدة ما تنحسب، والظل طبقتين: حادة قريب وخفيفة بعيد
  { const a = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );', b = 'if( max( directLight.color.r, max( directLight.color.g, directLight.color.b ) ) > .0006 ) { ' + a + ' }';
    let f = C.lights_fragment_begin.split(a).join(b); const i = f.indexOf('#if ( NUM_DIR_LIGHTS > 0 )'), j = f.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )');
    if (i > 0 && j > i) f = f.slice(0, i) + `#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct ) && defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS == 2
	getDirectionalLightInfo( directionalLights[ 0 ], directLight );
	if( receiveShadow ) directLight.color *= sunShadow();
	${b}
#else
` + f.slice(i, j).replace(/(#pragma unroll_loop_start)/, '$1') + '#endif\n' + f.slice(j); C.lights_fragment_begin = f;
    const k = C.shadowmap_pars_fragment, e = k.lastIndexOf('#endif'); C.shadowmap_pars_fragment = k.slice(0, e) + `
	#if NUM_DIR_LIGHT_SHADOWS == 2
	float farShadow() { vec3 c = vDirectionalShadowCoord[ 1 ].xyz; vec2 e = min( c.xy, 1. - c.xy ); float k = smoothstep( 0., .08, min( e.x, e.y ) ); if( k <= 0. || c.z > 1. ) return 1.;
		c.z += directionalLightShadows[ 1 ].shadowBias; vec2 m = directionalLightShadows[ 1 ].shadowMapSize, p = c.xy * m - .5, f = fract( p ), a = ( floor( p ) + .5 ) / m, d = 1. / m;
		float s = mix( mix( texture2DCompare( directionalShadowMap[ 1 ], a, c.z ), texture2DCompare( directionalShadowMap[ 1 ], a + vec2( d.x, 0. ), c.z ), f.x ), mix( texture2DCompare( directionalShadowMap[ 1 ], a + vec2( 0., d.y ), c.z ), texture2DCompare( directionalShadowMap[ 1 ], a + d, c.z ), f.x ), f.y ); return mix( 1., s, k ); }
	float sunShadow() { vec3 c = vDirectionalShadowCoord[ 0 ].xyz; vec2 e = min( c.xy, 1. - c.xy ); float k = smoothstep( 0., .07, min( e.x, e.y ) ), n = 1.;
		if( k > 0. ) n = getShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, directionalLightShadows[ 0 ].shadowBias, directionalLightShadows[ 0 ].shadowRadius, vDirectionalShadowCoord[ 0 ] );
		return k < 1. ? mix( farShadow(), n, k ) : n; }
	#endif
` + k.slice(e); }
  // الشمس: طبقة قريبة حول اللاعب وطبقة بعيدة ما تنرسم إلا كل كم فريم. والمكان يمشي على حبة حبة عشان طرف الظل ما يرجف
  let sun, far, HN = 22, HF = 100, every = 4, fn = 0; const X = new T.Vector3(), Y = new T.Vector3();
  function lights(S, scene) { sun = S; far = new T.DirectionalLight(0xffffff, 0); far.castShadow = true; far.shadow.mapSize.set(2048, 2048); far.shadow.autoUpdate = false; far.shadow.needsUpdate = true; far.shadow.bias = -.0012; far.shadow.normalBias = .22; for (const [l, h] of [[sun, HN], [far, HF]]) { const c = l.shadow.camera; c.left = c.bottom = -h; c.right = c.top = h; c.near = 10; c.far = 290; } scene.add(far, far.target); }
  function follow(me, dir) { X.set(-dir.y, dir.x, 0).normalize(); Y.crossVectors(dir, X); for (const [l, h] of [[sun, HN], [far, HF]]) { if (l === far && !far.shadow.needsUpdate) continue; const t = 2 * h / l.shadow.mapSize.x, p = l.target.position, a = X.x * me.x + X.y * me.y, b = Y.x * me.x + Y.y * me.y + Y.z * me.z, da = Math.round(a / t) * t - a, db = Math.round(b / t) * t - b; p.set(me.x, me.y, me.z).addScaledVector(X, da).addScaledVector(Y, db); l.position.copy(p).addScaledVector(dir, 150); l.up.copy(Y); l.shadow.camera.up.copy(Y); l.updateMatrixWorld(); l.target.updateMatrixWorld(); } }
  let noS = 0; function noShadow(v) { if (!!v === !!noS) return; noS = v; HN = v ? .01 : 22; HF = v ? .01 : 100; for (const [l, h] of [[sun, HN], [far, HF]]) { const c = l.shadow.camera; c.left = c.bottom = -h; c.right = c.top = h; c.updateProjectionMatrix(); } far.shadow.needsUpdate = true; }
  function shadows(size, fs, ev) { every = ev; for (const [l, z] of [[sun, size], [far, fs]]) if (l.shadow.mapSize.x !== z) { l.shadow.mapSize.set(z, z); l.shadow.map?.dispose(); l.shadow.map = null; } far.shadow.needsUpdate = true; }
  const beat = () => { if (++fn % every === 0) far.shadow.needsUpdate = true; };
  // ---- القياس
  function init(r) { R = r; gl = R.getContext(); R.info.autoReset = false; try { const d = gl.getExtension('WEBGL_debug_renderer_info'); name = String(gl.getParameter(d ? d.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); } catch { } try { ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'); } catch { } }
  // اسم نظيف من: ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Laptop GPU Direct3D11 vs_5_0 ps_5_0, D3D11)
  const card = () => { const m = /^ANGLE \(([^,]*), (.*?)(?: Direct3D.*| \(0x.*|, .*)?\)$/.exec(name), n = (m ? m[2] : name).replace(/ANGLE Metal Renderer: |\(0x\w+\)/g, '').trim(); const soft = /swiftshader|llvmpipe|basic render|software/i.test(name), strong = /nvidia|geforce|rtx|gtx|quadro|radeon (rx|pro)|arc\b.*a\d|apple m\d/i.test(name), weak = !strong && /intel|uhd|iris|hd graphics|radeon(\(tm\))? (graphics|vega)|vega \d|mali|adreno [1-5]/i.test(name); return { n: n || 'غير معروف', weak: weak || soft, soft, strong }; };
  let t0 = 0, tr = 0; const start = () => { t0 = performance.now(); R.info.reset(); };
  const before = () => { tr = performance.now(); if (!ext || run || !(showing || s.want)) return; if (Q.length > 4) return; run = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, run); };
  function after(dt) {
    if (run) { gl.endQuery(ext.TIME_ELAPSED_EXT); Q.push(run); run = null; } const n = performance.now(), e = (k, v) => s[k] += (v - s[k]) * .08; e('cpu', n - t0); e('rend', n - tr); if (dt > 0) e('ft', dt * 1000); s.fps = 1000 / s.ft; s.calls = R.info.render.calls; s.tri = R.info.render.triangles;
    while (Q.length && gl.getQueryParameter(Q[0], gl.QUERY_RESULT_AVAILABLE)) { const q = Q.shift(); if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) e('gpu', gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q); }
    if (showing && n - lt > 400) { lt = n; paint(); }
  }
  s.ft = 16.7; let lt = 0;
  function paint() { if (!box) { box = document.createElement('div'); box.id = 'fps'; document.getElementById('hud').append(box); } const f = Math.round(s.fps); box.className = f > 54 ? 'g' : f > 28 ? 'm' : 'b'; box.innerHTML = `<b>${f}</b> فريم` + (showing > 1 ? `<br>معالج ${s.cpu.toFixed(1)} م.ث${ext ? `<br>كرت ${s.gpu.toFixed(1)} م.ث` : ''}<br>أوامر ${s.calls}<br>مثلثات ${(s.tri / 1e6).toFixed(2)} م<br>مخفي ${s.hid}<br>دقة ${Math.round(s.scale * 100)}٪` : ''); }
  function show(v) { showing = v; if (!v && box) { box.remove(); box = null; } }
  // ---- دقة تتغيّر شوي: تنزل إذا الكرت هو اللي يلحّق، وترجع لما يفضى
  let dyn = 1, lowS = .7, hot = 0, cool = 0, ban = 0, from = 0, dud = 0, stuck = 0;
  function scale(f, now, goal = 60) {
    if (!dyn || !GFX.on) { if (s.scale !== 1) { s.scale = 1; GFX.scale = 1; } return; } const slow = f < goal * .93, cpuB = ext && s.gpu > 0 && s.gpu < 900 / goal; s.want = 1;
    // نزّلنا الدقة وما زادت الفريمات؟ الثقل من المعالج مو من الكرت: نرجّع الدقة ونخلي المؤثرات هي اللي تنزل
    if (from) { const g = f / from; from = 0; if (!ext && slow && g < 1.04 && ++dud > 1) { dud = 0; stuck = now + 60000; s.scale = 1; GFX.scale = 1; return; } if (g >= 1.04) dud = 0; }
    if (slow && !cpuB) { cool = 0; if (now > stuck && s.scale > lowS) { from = f; const k = s.gpu > 0 ? Math.sqrt(Math.min(1, 940 / goal / s.gpu)) : .92; s.scale = Math.max(lowS, Math.round(s.scale * Math.min(.95, Math.max(.84, k)) * 50) / 50); GFX.scale = s.scale; if (now - hot < 9000) ban = now + 25000; hot = now; } return; }
    if (!slow && s.scale < 1 && now > ban && (!s.gpu || s.gpu < 760 / goal) && ++cool > 3) { cool = 0; hot = now; s.scale = Math.min(1, s.scale + .06); GFX.scale = s.scale; }
  }
  // ---- اللي ورا المباني: إذا كل أطراف الشي مغطيها مبنى واحد ما نرسمه. بس البعيد عن ٤٠ متر، عشان ظل القريب يبقى
  // ترتيب الرسم: الواجهات أول، بعدها الأرض، بعدها دواخل المحلات. المغطى يتخطاه الكرت وما يحسب خامته
  function order(o) { const u = o.userData; u.ro = 1; const m = o.material; if (!o.isMesh || Array.isArray(m) || m.transparent || o.renderOrder) return; if (m.userData.ind) { o.renderOrder = 1.6; return; } if (!m.isMeshLambertMaterial || o.isInstancedMesh) return; const g = o.geometry; g.boundingSphere || g.computeBoundingSphere(); if (g.boundingSphere.radius > 40) o.renderOrder = 1.4; }
  let L = [], LT = -1e9, off = [], occ = [], ob = null; const S = new T.Sphere(), HID = 30;
  function cover(cam, world, scene, on) {
    for (const o of off) o.layers.enable(0); off.length = 0; s.hid = 0; const p = cam.position, now = performance.now();
    if (now - LT > 700) { LT = now; L.length = 0; scene.traverseVisible(o => { if (o.isMesh && !o.userData.ro) order(o); if ((o.isMesh || o.isLineSegments) && o.frustumCulled && o.geometry && !o.userData.noc) L.push(o); }); }
    if (!on) return; ob ??= world.big(); occ.length = 0; for (const b of ob) { const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy); if (d < 170 && d > b.r + 1) { b.d = d; occ.push(b); } } occ.sort((a, b) => a.d - b.d); if (occ.length > 26) occ.length = 26; if (!occ.length) return;
    for (const o of L) { if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); S.copy(o.boundingSphere); } else { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); S.copy(o.geometry.boundingSphere); } S.applyMatrix4(o.matrixWorld); const r = S.radius, c = S.center, dx = c.x - p.x, dy = c.y - p.y, d = Math.hypot(dx, dy); if (r > 42 || d - r < 40) continue;
      const nx = -dy / d, ny = dx / d, zt = c.z + r; for (const b of occ) { if (b.d > d) break; if (ray(p, c.x + nx * r - dx / d * r, c.y + ny * r - dy / d * r, zt, b) && ray(p, c.x - nx * r - dx / d * r, c.y - ny * r - dy / d * r, zt, b) && ray(p, c.x + nx * r + dx / d * r, c.y + ny * r + dy / d * r, zt, b) && ray(p, c.x - nx * r + dx / d * r, c.y - ny * r + dy / d * r, zt, b)) { o.layers.disable(0); off.push(o); break; } } }
    s.hid = off.length;
  }
  // الخط من العين للنقطة يقطع المبنى (مصغّر شوي)، وتحت سطحه
  function ray(p, x, y, z, b) { const ox = p.x - b.x, oy = p.y - b.y, ex = x - p.x, ey = y - p.y, ax = ox * b.c + oy * b.s, ay = -ox * b.s + oy * b.c, dx = ex * b.c + ey * b.s, dy = -ex * b.s + ey * b.c, hx = b.hx - .3, hy = b.hy - .3; let a = 0, e = 1; if (Math.abs(dx) < 1e-6) { if (Math.abs(ax) > hx) return 0; } else { const u = (-hx - ax) / dx, v = (hx - ax) / dx; a = Math.max(a, Math.min(u, v)); e = Math.min(e, Math.max(u, v)); } if (Math.abs(dy) < 1e-6) { if (Math.abs(ay) > hy) return 0; } else { const u = (-hy - ay) / dy, v = (hy - ay) / dy; a = Math.max(a, Math.min(u, v)); e = Math.min(e, Math.max(u, v)); } return a < e && e < 1 && p.z + (z - p.z) * (z > p.z ? e : a) < b.top - .4; }
  return { bench: 0, s, init, noShadow, card, lights, follow, shadows, beat, start, before, after, show, scale, cover, get ext() { return !!ext; }, get showing() { return showing; }, set dyn(v) { dyn = v; if (!v) { s.scale = 1; GFX.scale = 1; } }, get dyn() { return dyn; }, get stuck() { return performance.now() < stuck; }, get low() { return lowS; }, set low(v) { lowS = v; if (s.scale < v) { s.scale = v; GFX.scale = v; } } };
})();
