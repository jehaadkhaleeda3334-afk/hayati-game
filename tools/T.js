(()=>{ // يلعب مثل اللاعب: فريمات حقيقية، وضغط على نفس الأزرار
const rAF=window.requestAnimationFrame;window.RR=__g.R.render;let t=performance.now();
window.run=(s,f)=>{const k=__g.R.render;__g.R.render=()=>{};window.requestAnimationFrame=()=>0;const n=Math.round(s*30);for(let i=0;i<n;i++){t+=1000/30;__g.frame(t);{const q=document.querySelector('#sheet.on p');if(q&&q.textContent.startsWith('الزبون')){(window.CH??=[]).push(q.textContent);document.querySelector('#sheet button').click()}}if(f&&f(i)===true)break}__g.R.render=k;window.requestAnimationFrame=rAF};
const u=()=>document.getElementById('use');
window.face=a=>{const P=Life.P;const d=[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>[a.x+x*.8,a.y+y*.8]);for(const [x,y] of [[P.x,P.y],...d]){P.x=x;P.y=y;P.yaw=Math.atan2(a.y-y,a.x-x);P.pitch=0;run(.1);const b=u();if(!b.hidden&&b.textContent===a.label())return true}return false};
window.press=re=>{const L=Life.acts.filter(a=>(!a.when||a.when())&&re.test(a.label()));for(const a of L){const lb=a.label();if(face(a)){u().click();return lb}}return 'NO '+re+' btn='+u().textContent+' n='+L.length};
window.tap=re=>{const b=[...document.querySelectorAll('#sheet.on button')].find(b=>re.test(b.textContent)&&!b.disabled);if(!b)return 'NOBTN '+re;const x=b.textContent;b.click();return x};
window.open_=()=>document.getElementById('sheet').classList.contains('on')})()
