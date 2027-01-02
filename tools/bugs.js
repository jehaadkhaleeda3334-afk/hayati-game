// كل خطأ بلّغ عنه صاحب اللعبة له فحص هنا عشان ما يرجع. [الاسم، كود داخل الصفحة يرجع '' إذا سليم أو وصف المشكلة]
// المتوفر: Bot.step(فريمات)، at(x,y,زاوية) يحط السيارة، walk(x,y,نظر)، home(x,y) داخل البيت
module.exports = [
  ['خطوط قلم سودا على السيارات', `let n=0;__g.car.g.traverse(o=>{if(o.isLine||o.isLineSegments)n++});return n?n+' خط مرسوم':''`],
  ['كفر أسطوانة ناعمة أو جنط غاطس', `const w=__g.car.wheels.filter(w=>!w.ty);return w.length?w.length+' كفر بدون نقشة':''`],
  ['السيارة كأنها طايرة بدون ظل تحتها', `at(150,-1900,.6);Bot.step(40);const p=__g.body.p,h=__g.World.height(p.x,p.y);return p.z-h>1.3?'مرتفعة '+(p.z-h).toFixed(2):''`],
  ['القراج: تطلع منه بدون ما تعلق', `at(...Life.HOME.car,Math.PI);Bot.step(40);const a=__g.body.p.clone();dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));Bot.step(75);dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));const d=Math.hypot(__g.body.p.x-a.x,__g.body.p.y-a.y);return d<6?'مشت '+d.toFixed(1)+' م بس':''`],
  ['زحلقة من ورا على الأسفلت', `return GRP&&BAR?'':'أرقام التماسك ناقصة'`],
  ['مانع الانزلاق طافي من البداية', `return __g.body.eoff?'ESP طافي':''`],
  ['شي واقف بمدخل بيت', `const L=[];for(const w of City.DW){for(let x=w.x0+.6;x<w.x1-.5;x+=.6){const y=w.y-w.d*1.2;for(const o of __g.World.near(x,y))if(!o.dyn&&o.top>__g.World.height(x,y)+.4&&(o.box?Bot.hit(o,x,y):Math.hypot(o.x-x,o.y-y)<o.r)){L.push(Math.round(x)+','+Math.round(y));break}}}return L.length?'عند '+L.slice(0,4).join(' '):''`],
  ['الذكاء طايح: الناس يردون من عندهم', `Brain.down=performance.now()+1e6;walk(...Life.place(Life.SHOP,0,0),0);Bot.step(20);const p=Talk._.all.find(p=>p.k==='shop');const r=Talk._.local('وش اخبارك',p);return r?'':'ما رد البقال'`],
  ['قصة أبو ظل: يدق الباب الليلة السادسة', `Life.start(0);const s=Life.S;s.day=6;s.h=1.2;Jobs.shut();walk(...home(3.3,2.2),0);Bot.step(20);const a=Zil.ph;Zil._.refuse();for(let i=0;i<30;i++)Bot.step(60);return a!=='knock'?'ما دق':Zil.ph?'ما راح':''`],
  ['قصة أبو ظل: الإعدادات تطفيها', `Cfg.V.story=0;Life.start(0);const s=Life.S;s.day=6;s.h=1.2;Jobs.shut();walk(...home(3.3,2.2),0);Bot.step(20);const a=Zil.ph;Cfg.V.story=1;return a?'اشتغلت وهي مطفية':''`],
  ['الحفظ القديم ما تضيع فلوسه وسياراته', `const k='aja-life',o=localStorage.getItem(k);localStorage.setItem(k,JSON.stringify({...Life.S,money:4321,cars:[1,3],car:1}));Life.start(1);const r=Life.S.money===4321&&Life.S.cars.length>=2;if(o)localStorage.setItem(k,o);return r?'':'ضاع شي من الحفظ'`],
  ['حياة جديدة: ألميرا بس', `Life.start(0);return Life.S.cars.join()==='5'?'':'سياراته '+Life.S.cars`],
  ['أسماء أصحاب الموديلات بالقائمة', `const t=document.body.textContent;return /Ddiaz/i.test(t)&&/CC BY/i.test(t)?'':'ناقصة'`]
];
