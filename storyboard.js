// Sizzle v32, zero-based at 60 fps. The six acts group observations by
// interaction. The shot index follows the edit order in FilmScore instead.
const Storyboard = [
  {
    id: "act-hero", initial: 178,
    frames: [
      [18, "底边光雾", "宽光从右下方进入，黑色仍占据大部分画面。"],
      [54, "蓝光起笔", "底部靠右出现很短的蓝线，左端向左移动，右端仍留在原处附近。"],
      [87, "左侧折返", "沿左端圆弧向上。观察蓝色前端和下沿的暖色尾迹，光晕主要向框外扩散。"],
      [106, "加号显现", "左端亮起后，加号先变得可辨。框内文字仍有明显的失焦。"],
      [130, "局部合焦", "Ask 先变清晰，后半句仍然模糊。用户输入的文字始终保持清楚。"],
      [178, "首屏构图", "上沿蓝光向前，下沿暖光收短。右侧留着开口，加号与提示语已经清晰。"],
      [261, "右端转弯", "光头转过右端，下沿空出一段。下一帧切到白底。"],
      [938, "输入纹理", "镜头切到输入纹理。观察点阵的弯曲行列，以及输入内容周围的暗区。"],
      [985, "色相变化", "上方由暖红转向紫色，输入内容仍是视觉中心。"],
    ],
  },
  {
    id: "act-borealis", initial: 1825,
    frames: [
      [1764, "浅色亮边", "和第一幕比对同一条路径。浅色输入框保留灰色底，亮边的位置依然沿圆角变化。"],
      [1785, "停止键", "先让用户能停止聆听，再让话筒退出。"],
      [1794, "声波接手", "波形从右边长出来，边缘光开始减弱。"],
      [1825, "聆听", "声波移到中间，接替边缘光，表示正在聆听。"],
      [1540, "任务进度", "用统一的青色保持任务身份。旋转和形变留给图形，进度文字保持可读。"],
      [2063, "面板展开", "Gmail 的输入区域向下展开，顶部位置稳定。"],
      [2220, "问候", "问候语处于画面中心，周围控制收敛。"],
      [2344, "处理中", "用清楚的动作词说明当前步骤，低亮度光晕只衬托状态。"],
      [2462, "结果", "回答接手视觉中心，为引用和后续操作留出空间。"],
    ],
  },
  {
    id: "act-products", initial: 1240,
    frames: [
      [583, "控件网格", "相邻控件沿一条带依次变化，观察形状如何从圆变成圆角方形。"],
      [783, "生成中", "重点从周围按钮移到生成控件。"],
      [809, "下沿留光", "填充色收走后，下沿的光继续提示操作仍在执行。"],
      [1030, "图片显现", "先让下一幅图的主色出现，再显出画面细节。"],
      [1171, "小尺寸", "表盘下沿的光贴合局部弧度。"],
      [1240, "跨尺寸", "观察手表、列表和大卡片的下边界，按各自曲率重算光的位置。"],
      [1698, "搜索入口", "浅色页面只强调触发 AI 的局部区域。"],
      [1895, "手势圈选", "让轨迹跟随手势，保留被选内容。"],
      [1939, "选区与结果", "临时笔触转成稳定的边界，结果从下方进入。"],
    ],
  },
  {
    id: "act-colors", initial: 430,
    frames: [
      [323, "完整轮廓", "保持光学中心，先从局部弧线恢复可辨的字形。"],
      [389, "开口", "横杠和缺口仍然可辨。下一帧，缺口消失。"],
      [390, "闭合", "切到闭合的色环，颜色顺序也发生变化。"],
      [407, "第一颗点", "第一颗蓝点在闭合后第 17 帧出现。"],
      [430, "环与彩点", "彩点从不同位置依次生成，观察主色环和新元素之间的距离。"],
      [1317, "边缘对照", "比较青色形状的两端，之后一侧会明显散焦。"],
      [1349, "单侧散焦", "保留一边的轮廓，只让另一端失焦。形变和清晰度分开控制。"],
    ],
  },
  {
    id: "act-icons", initial: 2565,
    frames: [
      [2525, "笔尖", "放大白色曲线，先看末端如何移动。"],
      [2541, "特写收尾", "白线端点减速，局部画面即将切换。"],
      [2542, "尺度切换", "切回全图时笔画进度退回一截，让观众在新尺度下再认一次。"],
      [2565, "微笑完成", "观察曲线与气泡尾部的关系。"],
      [2588, "图标接力", "通过一致的光学中心切换到其他工具。"],
      [2700, "加速", "片中的切换越来越快。网页中要给用户充分时间辨认和选择。"],
    ],
  },
  {
    id: "act-wordmark", initial: 2850,
    frames: [
      [2780, "落位", "字形从较大尺度进入，留意外轮廓的收缩。"],
      [2790, "过渡", "横杠附近的色彩继续变化。"],
      [2800, "颜色归位", "颜色逐步回到稳定位置，控制缩放幅度。"],
      [2820, "收束", "变化变小，重心保持稳定。"],
      [2850, "静止", "保留足够长的停留。网页可以在这里结束，再给出按需回放入口。"],
    ],
  },
];

const ShotIndex = [
  [178, "输入框走光"],
  [323, "局部弧线与 G"],
  [430, "色环与彩点"],
  [583, "彩点与控件阵列"],
  [783, "激活与生成"],
  [938, "星形与输入纹理"],
  [1030, "图像与色场"],
  [1240, "跨尺寸边缘光"],
  [1349, "形变与单侧失焦"],
  [1540, "任务与进度"],
  [1785, "搜索、亮边与声波"],
  [1895, "圈选与实时画面"],
  [2344, "Gmail 对话"],
  [2542, "微笑与笔画"],
  [2700, "图标接力"],
  [2850, "收色与静止"],
];

function mountStoryboard() {
  const pad = n => String(n).padStart(2, "0");
  const targets = new Map();
  for (const [i, {id, initial, frames}] of Storyboard.entries()) {
    const view = document.querySelector(`#${id} .act-view`);
    const heading = view.querySelector(".act-notes");
    const name = document.querySelector(`.chap-pill[href="#${id}"]`).textContent;
    const input = view.querySelector(".hero-stage");
    view.insertAdjacentHTML("afterbegin", `
      <div class="act-meta">
        <span><b>${pad(i + 1)} / ${pad(Storyboard.length)}</b> ${name}</span>
        <span>代码演示　<span class="timecode">SIZZLE v32　·　60 FPS</span></span>
      </div>
      <div class="frame-stage">
        <canvas width="1600" height="900" role="img"></canvas>
        ${input ? '<button class="return-prompt" type="button">返回输入框 ↩</button>' : ''}
      </div>`);
    heading.insertAdjacentHTML("beforebegin", `
      <div class="frame-caption" aria-live="polite" aria-atomic="true">
        <span><b class="timecode"></b><strong></strong></span><small></small>
      </div>
      <div class="frame-track" role="group" aria-label="${name} 关键帧"></div>`);
    const stage = view.querySelector(".frame-stage");
    const canvas = stage.querySelector("canvas");
    const caption = view.querySelector(".frame-caption");
    const track = view.querySelector(".frame-track");
    track.style.setProperty("--count", frames.length);
    if (input) {
      stage.append(input);
      stage.querySelector("button").addEventListener("click", () => {
        targets.get(initial).select();
        input.querySelector("input").focus({preventScroll: true});
      });
    }

    function select(index) {
      const [frame, label, tip] = frames[index];
      // F178 is the working form. Other poses never replace or edit a draft.
      const live = input && frame === initial;
      if (input) {
        input.hidden = !live;
        stage.querySelector("button").hidden = live;
      }
      canvas.hidden = Boolean(live);
      if (!live) {
        Studies.draw(canvas.getContext("2d"), frame);
        canvas.setAttribute("aria-label", `${label}。${tip}`);
      }
      const chapter = FilmScore.findIndex(shot => frame <= shot.end);
      view.classList.toggle("dark", [0, 4, 5, 7, 8, 9].includes(chapter));
      caption.querySelector("b").textContent = `F${String(frame).padStart(3, "0")} / ${(frame / 60).toFixed(3)} s`;
      caption.querySelector("strong").textContent = label;
      caption.querySelector("small").textContent = tip;
      Array.from(track.children).forEach((button, n) => {
        button.setAttribute("aria-pressed", String(n === index));
      });
    }
    frames.forEach(([frame, label], index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.innerHTML = `<span class="timecode">F${frame}</span>${label}`;
      button.addEventListener("click", () => select(index));
      button.addEventListener("keydown", event => {
        const step = {ArrowLeft: -1, ArrowRight: 1}[event.key];
        if (!step) return;
        event.preventDefault();
        const next = (index + step + frames.length) % frames.length;
        track.children[next].focus();
        select(next);
      });
      track.append(button);
      targets.set(frame, {id, name, button, select: () => select(index)});
    });
    targets.get(initial).select();
  }

  const links = document.querySelector(".shot-links");
  ShotIndex.forEach(([frame, title], i) => {
    const {id, name, button, select} = targets.get(frame);
    const {start, end} = FilmScore[i];
    const link = document.createElement("a");
    link.href = `#${id}`;
    link.innerHTML = `
      <canvas aria-hidden="true" width="192" height="108"></canvas>
      <span><span class="timecode">${pad(i + 1)}　F${pad(start)}–${end}</span>${title}</span>
      <small>${name}　↗</small>`;
    Studies.draw(link.querySelector("canvas").getContext("2d"), frame);
    link.addEventListener("click", () => {
      select();
      button.focus({preventScroll: true});
    });
    links.append(link);
  });
  const showPrompt = targets.get(Storyboard[0].initial).select;
  document.querySelector(".brand-lockup").addEventListener("click", showPrompt);
  return showPrompt;
}
