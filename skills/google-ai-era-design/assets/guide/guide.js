const el = id => document.getElementById(id);
// Only the single-file edition carries the boards and both players inline.
const data = el('guide-data');
const bundle = data && JSON.parse(data.textContent);
const playerURLs = {};
function playerURL(name) {
  if (!bundle) return `../${name}/index.html`;
  // Reuse one URL per player for the document lifetime. Both read #F from the URL.
  return playerURLs[name] ??= URL.createObjectURL(new Blob([bundle.players[name]], {type:'text/html;charset=utf-8'}));
}
let zh = bundle ? true : navigator.language.startsWith('zh'), active = 0;
const tr = (en,cn) => zh ? cn : en;
function button(label,action) {
  const b = document.createElement('button');
  b.type='button'; b.textContent=label; b.onclick=action; return b;
}
function view(frame) {
  const opening=boards[active][0]==='11-opening';
  const stage=el('study');
  stage.replaceChildren(); stage.hidden=!frame; el('board').hidden=!!frame;
  for(const b of el('options').children) b.setAttribute('aria-pressed', String(+b.dataset.frame===frame));
  if(!frame) return;
  const player=document.createElement('iframe');
  player.title=el('subject').textContent;
  player.src=playerURL(opening?'opening':'studies')+'#F'+frame;
  stage.append(player);
}
function jump(i) {
  const row=boards[i];
  location.hash=row[0];
}
function centerTopic() {
  const nav=el('topics'), current=nav.children[active];
  if (nav.scrollWidth>nav.clientWidth) nav.scrollLeft=current.offsetLeft-nav.offsetLeft-16;
}
function render() {
  const keepFocus=el('topics').contains(document.activeElement);
  active=Math.max(0,boards.findIndex(b=>b[0]===location.hash.slice(1)));
  const [id,en,cn,h,z,note,explanation,cues]=boards[active];
  document.documentElement.lang=zh?'zh-Hans':'en';
  document.title=tr(h,z)+' · Neural Expressive';
  el('language').textContent=tr('中文','English');
  el('previous').setAttribute('aria-label',tr('Previous study','上一组'));
  el('next').setAttribute('aria-label',tr('Next study','下一组'));
  el('title').textContent=tr('Visual studies','动效图谱');
  el('number').textContent=String(active+1).padStart(2,'0')+' / '+boards.length+'　'+tr(en,cn);
  el('topics').replaceChildren(...boards.map((b,i)=>{
    const btn=button(tr(b[1],b[2]),()=>jump(i)); const num=document.createElement('span');
    num.textContent=String(i+1).padStart(2,'0'); btn.prepend(num); btn.setAttribute('aria-current',String(i===active));return btn;
  }));
  centerTopic();
  if (keepFocus) el('topics').children[active].focus({preventScroll:true});
  showField(id==='18-soundscape');
  el('cueEdit').classList.remove('arriving');
  el('revision').hidden=id!=='19-revision';
  if(id==='19-revision') CaptionStudy.show(el, tr);
  el('anatomy').hidden=id!=='20-icon-anatomy';
  if(id==='20-icon-anatomy') IconStudy.show(el,tr);
  el('subject').textContent=tr(h,z); el('note').textContent=tr(note,explanation);
  el('board').src=bundle ? bundle.images[id] : '../'+id+'.png';
  el('board').alt=tr(h,z);
  el('options').replaceChildren(...[0,...cues].map(f=>{
    const b=button(f?'F'+f:tr('Overview','状态对照'),()=>view(f));b.dataset.frame=f;return b;
  }));
  el('options').hidden=!cues.length;
  el('source').textContent=(cues.length ? (id==='11-opening'?'Limitless v42 · 30 fps':'Sizzle v32 · 60 fps') : tr('Product experiment','产品设计实验'))+'　'+tr('Independent code studies and prototype captures. No original footage is included.','图中为代码绘制和原型截图，未包含原片。');
  view(0);
}
// A running sample for the sound mixer. Keep its clock independent of film seeks.
const showField = (() => {
  const box=el('ambient'), canvas=el('folds'), ctx=canvas.getContext('2d');
  const paint=AmbientField.create(), motion=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=motion.matches, visible=true, raf=0, seconds=0, last=null;
  function draw() {
    const w=canvas.clientWidth, h=canvas.clientHeight, ratio=Math.min(2,devicePixelRatio || 1);
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)) {
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    }
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
    // Crop a desktop landscape around its moving folds, even in a narrow guide.
    ctx.translate(0,-.35*h);
    paint(ctx,w,h*1.42,seconds,false);
  }
  function tick(t) {
    if(last===null)last=t;
    if(t-last>=32){seconds+=Math.min(t-last,80)/1000;last=t;draw()}
    raf=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(raf);last=null;
    if(box.hidden||document.hidden||!visible)return;
    el('toggle').textContent=paused?tr('Play','播放'):tr('Pause','暂停');
    draw();if(!paused)raf=requestAnimationFrame(tick);
  }
  el('toggle').onclick=()=>{paused=!paused;sync()};
  motion.addEventListener('change',()=>{paused=motion.matches;sync()});
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('resize',sync);
  if(window.IntersectionObserver)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(box);
  return enabled=>{
    box.hidden=!enabled||!ctx||typeof Path2D==='undefined';
    el('caption').textContent=tr('Ambient folds · 36 s','菱形光场 · 36 秒');
    sync();
  };
})();
el('language').onclick=()=>{zh=!zh;render();};
el('previous').onclick=()=>jump((active+boards.length-1)%boards.length);
el('next').onclick=()=>jump((active+1)%boards.length);
window.addEventListener('resize',centerTopic);
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);});
render();
