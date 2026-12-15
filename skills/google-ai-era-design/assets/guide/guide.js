const el = id => document.getElementById(id);
let zh = navigator.language.startsWith('zh'), active = 0;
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
  player.src=`../${opening?'opening':'studies'}/index.html#F${frame}`;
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
  el('subject').textContent=tr(h,z); el('note').textContent=tr(note,explanation);
  el('board').src='../'+id+'.png';el('board').alt=tr(h,z);
  el('options').replaceChildren(...[0,...cues].map(f=>{
    const b=button(f?'F'+f:tr('Overview','状态对照'),()=>view(f));b.dataset.frame=f;return b;
  }));
  el('options').hidden=!cues.length;
  el('source').textContent=(cues.length ? (id==='11-opening'?'Limitless v42 · 30 fps':'Sizzle v32 · 60 fps') : tr('Product experiment','产品设计实验'))+'　'+tr('Independent code studies and prototype captures. No original footage is included.','图中为代码绘制和原型截图，未包含原片。');
  view(0);
}
el('language').onclick=()=>{zh=!zh;render();};
el('previous').onclick=()=>jump((active+boards.length-1)%boards.length);
el('next').onclick=()=>jump((active+1)%boards.length);
window.addEventListener('resize',centerTopic);
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);});
render();
