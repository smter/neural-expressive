// One geometry for the large drawing, the clipped light and all three badge sizes.
const IconStudy = (() => {
  const clamp = (v, limit) => Math.max(-limit, Math.min(limit, Math.round(v)));
  function pose(x, y) {
    x = clamp(x, 48);
    y = clamp(y, 40);
    // Each sheet moves half the distance. The optical box stays centered.
    const size = Math.max(36 + Math.abs(x), 28 + Math.abs(y)) + 4;
    const gapX = Math.abs(x) - 36, gapY = Math.abs(y) - 28;
    // The rounded rectangles are 20 × 12 cores expanded by an 8-unit radius.
    const distance = Math.hypot(Math.max(0, gapX + 16), Math.max(0, gapY + 16)) - 16;
    return { x, y, distance, size, left:(x-size)/2, top:(y-size)/2 };
  }

  function mount(el, tr) {
    const panel = el('anatomy'), proof = panel.querySelector('.proof');
    const stage = el('sheets'), rear = el('rear'), blur = el('softCopy').firstElementChild;
    const modes = [...el('tones').children];
    const horizontal = el('offsetX'), vertical = el('offsetY'), feather = el('soft');
    const outline = () => { el('seam').style.display = el('guideLine').checked ? '' : 'none'; };
    let drag = null, previous = null;
    function paint() {
      const p = pose(+horizontal.value, +vertical.value);
      const sigma = +feather.value;
      rear.setAttribute('x', p.x);
      rear.setAttribute('y', p.y);
      el('pair').setAttribute('transform', `translate(${-p.x/2} ${-p.y/2})`);
      blur.setAttribute('stdDeviation', sigma);
      el('waveInk').style.display = el('symbol').checked ? '' : 'none';
      outline();
      for (const svg of panel.querySelectorAll('.badge-row svg')) {
        svg.setAttribute('viewBox', `${p.left} ${p.top} ${p.size} ${p.size}`);
      }
      for (const slider of [horizontal, vertical, feather]) {
        const output = slider.previousElementSibling;
        const value = slider === feather ? sigma.toFixed(1) : slider.value;
        if (output.value !== value) output.value = value;
      }
      for (const b of modes) b.setAttribute('aria-pressed', String(b.dataset.tone === proof.dataset.tone));
      el('paper').textContent = proof.classList.contains('light') ? tr('Dark paper','切换深底') : tr('Light paper','切换浅底');
      el('part').textContent = previous || p.distance >= 4 * sigma
        ? tr('Restore overlap','恢复叠放') : tr('Separate the sheets','完全分开');
      const note = proof.dataset.tone === 'ink'
        ? tr('The printed waveform merges with the face. Only transparent gaps reveal the background. Turn off the outline to judge the silhouette.', '印在表面的声波融入了前片，只有真正的镂空才会透出底色。关掉轮廓线，看看外形还剩下什么。')
        : p.distance >= sigma * 4
        ? tr('The sheets are clear of each other. The contact color has disappeared. Compare the two base tones.', '两片已经分开，交界色随之消失。现在可以单独比较两张卡片的底色。')
        : p.distance >= 0
        ? tr('The outlines have parted. Widen the gap to clear the soft fringe as well.', '轮廓已经分开。继续拉远，看看交界处柔化的余光何时消失。')
        : sigma === 0
        ? tr('Without softness the contact follows the exact shape of the rear sheet. Its outer edges stay sharp.', '柔化归零时，交界色严格沿着后片边缘转弯。两张卡片的外轮廓始终清晰。')
        : tr('The soft edge belongs to the rear sheet. Watch it turn inside the crisp front edge. The small proofs fit the entire pair into each square.', '柔化只作用于后片的透色副本。观察它如何在清晰的前片里转弯。下方三个小样把整组图形缩放到各自的尺寸。');
      if (el('sheetNote').textContent !== note) el('sheetNote').textContent = note;
    }
    function move(x, y) {
      horizontal.value = x;
      vertical.value = y;
      paint();
    }
    for (const b of modes) b.onclick = () => { proof.dataset.tone = b.dataset.tone; paint(); };
    el('paper').onclick = () => { proof.classList.toggle('light'); paint(); };
    el('guideLine').oninput = outline;
    for (const input of [horizontal, vertical, feather, el('symbol')]) input.oninput = () => {
      if (input === horizontal || input === vertical) previous = null;
      paint();
    };
    el('part').onclick = () => {
      const p = pose(+horizontal.value, +vertical.value);
      if (previous || p.distance >= 4 * +feather.value) {
        const saved = previous || [horizontal.defaultValue, vertical.defaultValue];
        previous = null;
        move(...saved);
      } else {
        previous = [+horizontal.value, +vertical.value];
        move(+horizontal.value > 0 ? 48 : -48, +vertical.value);
      }
    };
    el('sheetTools').onreset = () => {
      previous = null;
      proof.dataset.tone = 'color';
      proof.classList.remove('light');
      // The native form restores its defaults after dispatching reset.
      requestAnimationFrame(paint);
    };
    const point = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(stage.getScreenCTM().inverse());
    stage.onpointerdown = e => {
      if (drag || e.button !== 0) return;
      const origin = point(e), x = +horizontal.value, y = +vertical.value;
      const front = el('sheet').isPointInFill(new DOMPoint(origin.x + x/2, origin.y + y/2));
      drag = { id:e.pointerId, origin, x, y, factor:front ? -2 : 2 };
      stage.setPointerCapture(e.pointerId);
    };
    stage.onpointermove = e => {
      if (e.pointerId !== drag?.id) return;
      const now = point(e);
      previous = null;
      move(drag.x + drag.factor * (now.x - drag.origin.x), drag.y + drag.factor * (now.y - drag.origin.y));
    };
    stage.onlostpointercapture = stage.onpointercancel = stage.onpointerup = e => {
      if (e.pointerId === drag?.id) drag = null;
    };
    return () => {
      el('sheetTitle').textContent = tr('Two audio clips. Adjust their spacing with the sliders.', '两张音频卡片，可用下方滑块调整距离。');
      el('tones').setAttribute('aria-label', tr('Appearance','显示方式'));
      modes[0].textContent = tr('Original','原色');
      modes[1].textContent = tr('Grayscale','灰度');
      modes[2].textContent = tr('Silhouette','剪影');
      el('sheetHeading').textContent = tr('Layers','图层');
      el('sheetReset').textContent = tr('Reset','重置');
      el('offsetXLabel').textContent = tr('Horizontal offset','水平错位');
      el('offsetYLabel').textContent = tr('Vertical offset','垂直错位');
      el('softLabel').textContent = tr('Softness (σ)','柔化程度 (σ)');
      el('guideLabel').textContent = tr('Rear outline','后片轮廓');
      el('symbolLabel').textContent = tr('Waveform','声波符号');
      paint();
    };
  }
  let refresh;
  function show(el,tr) {
    refresh ??= mount(el,tr);
    refresh();
  }
  return {show, pose};
})();
