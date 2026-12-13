/* Yla.gym – "أغنيتي": pick songs from the phone, save them, play them. Load AFTER nemo.js */
(function(){
const ar=()=>!(typeof S!='undefined'&&S.lang=='en'),T=(a,e)=>ar()?a:e;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DB=new Promise((res,rej)=>{const r=indexedDB.open('yla-songs',1);r.onupgradeneeded=()=>r.result.createObjectStore('s',{keyPath:'id',autoIncrement:true});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const tx=(m,f)=>DB.then(db=>new Promise((res,rej)=>{const t=db.transaction('s',m),q=f(t.objectStore('s'));t.oncomplete=()=>res(q.result);t.onerror=()=>rej(t.error)}));
const all=()=>tx('readonly',s=>s.getAll()),add=o=>tx('readwrite',s=>s.add(o)),del=id=>tx('readwrite',s=>s.delete(id));

const au=new Audio();au.preload='auto';
let list=[],cur=-1,url=null,bar=null,sheet=null;
const op=HTMLMediaElement.prototype.play,others=new Set();
HTMLMediaElement.prototype.play=function(){
 if(this===au)others.forEach(a=>{try{a.pause()}catch(e){}});
 else{others.add(this);if(!au.paused)au.pause()}
 return op.apply(this,arguments)};

const css=document.createElement('style');
css.textContent='#ysb{position:fixed;left:12px;right:12px;top:calc(8px + env(safe-area-inset-top,0px));z-index:140;background:#0d0d11f5;border:1px solid var(--g,#39ff14);border-radius:16px;padding:8px 12px;color:#fff;display:flex;align-items:center;gap:8px;box-shadow:0 6px 24px #000a}#ysb span{flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}#ysb button,#yss button{background:#15151a;border:1px solid #2a2a35;color:#fff;border-radius:12px;padding:8px 12px;font-size:15px}#ysm{position:fixed;inset:0;z-index:160;background:#000a;display:flex;align-items:flex-end}#yss{width:100%;max-height:70vh;overflow:auto;background:#0d0d11;border-top:1px solid var(--g,#39ff14);border-radius:20px 20px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));color:#fff}#yss .r{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #2a2a35}#yss .r span{flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}#yss .a{width:100%;background:var(--g,#39ff14);color:#000;font-weight:700;border:0;margin-top:12px;padding:13px}';
document.head.appendChild(css);

const inp=document.createElement('input');inp.type='file';inp.accept='audio/*';inp.multiple=true;inp.style.display='none';document.body.appendChild(inp);
inp.onchange=async()=>{
 const fs=[...inp.files];inp.value='';if(!fs.length)return;
 for(const f of fs)await add({name:f.name.replace(/\.[^.]+$/,''),blob:f});
 const n=list.length;list=await all();
 if(au.paused)play(n<list.length?n:0);
 if(sheet)draw()};

function play(i){
 if(i<0||i>=list.length)return;cur=i;
 if(url)URL.revokeObjectURL(url);
 url=URL.createObjectURL(list[i].blob);au.src=url;
 au.play().catch(()=>{});showBar()}
au.onended=()=>play((cur+1)%list.length);
au.onplay=au.onpause=()=>showBar();

function showBar(){
 if(cur<0||!list[cur])return;
 if(!bar){bar=document.createElement('div');bar.id='ysb';document.body.appendChild(bar)}
 bar.innerHTML='<span>🎵 '+esc(list[cur].name)+'</span><button id="ys1">'+(au.paused?'▶':'⏸')+'</button><button id="ys2">⏭</button><button id="ys3">✕</button>';
 bar.querySelector('#ys1').onclick=()=>au.paused?au.play():au.pause();
 bar.querySelector('#ys2').onclick=()=>play((cur+1)%list.length);
 bar.querySelector('#ys3').onclick=()=>{au.pause();au.removeAttribute('src');cur=-1;bar.remove();bar=null}}

function draw(){
 const s=sheet.firstChild;
 s.innerHTML='<h3 style="margin:0 0 8px">📁 '+T('أغنيتي','My songs')+'</h3>'+
  (list.map((x,k)=>'<div class="r"><span>'+esc(x.name)+'</span><button data-p="'+k+'">▶</button><button data-d="'+x.id+'">✕</button></div>').join('')||'<p style="color:#9a9aa6">'+T('لسه مفيش أغاني. ضيف أول أغنية من موبايلك.','No songs yet. Add your first one from your phone.')+'</p>')+
  '<button class="a" id="ysa">➕ '+T('إضافة أغنية','Add a song')+'</button>';
 s.querySelector('#ysa').onclick=()=>inp.click();
 s.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{play(+b.dataset.p);close()});
 s.querySelectorAll('[data-d]').forEach(b=>b.onclick=async()=>{const id=+b.dataset.d,was=cur>=0&&list[cur]&&list[cur].id==id;await del(id);list=await all();if(was){au.pause();cur=-1;if(bar){bar.remove();bar=null}}draw()})}
function close(){if(sheet){sheet.remove();sheet=null}}
async function open(){
 if(sheet)return;
 list=await all();
 sheet=document.createElement('div');sheet.id='ysm';sheet.appendChild(document.createElement('div')).id='yss';
 sheet.onclick=e=>{if(e.target===sheet)close()};
 document.body.appendChild(sheet);draw();
 if(!list.length)inp.click()}

document.addEventListener('click',e=>{
 const p=e.composedPath?e.composedPath():[e.target];
 const hit=p.find(n=>n&&n.nodeType==1&&n.id!='ysa'&&!n.closest?.('#ysm,#ysb')&&n.textContent&&n.textContent.length<30&&/أغنيتي|my song/i.test(n.textContent));
 if(hit){e.preventDefault();e.stopImmediatePropagation();open()}
},true);
})();
