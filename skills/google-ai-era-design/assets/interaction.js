/* Geometry shared by the real controls and the seekable motion examples. */
const Interaction = (() => {
  'use strict';
  const {unit, mix, stops} = Energy;
  // F1786–1852. The leading edge is a run of dashes. Heights are in tenths
  // of a column pitch, indexed from the first syllable rather than the centre.
  const speech = [
    [1786, 22, []], [1790, 21, [8,14,9]], [1794, 19, [12,40,47,30,10]],
    [1798, 18, [39,32,43,36,32,28]], [1800, 17, [49,47,35,37,28,28]],
    [1807, 14, [20,24,37,29,43,42,26,20]], [1814, 12, [28,29,27,37,27,37,26,45,41,13]],
    [1822, 11, [29,27,40,31,42,38,37,39,38,24]], [1829, 9, [28,26,37,39,37,44,27,33,34,36,33,29,9]],
    [1835, 8, [28,26,38,35,42,43,29,35,28,30,39,33,20]], [1842, 6, [29,28,35,39,30,42,27,39,35,26,29,32,25,8,10]],
    [1848, 5, [30,28,40,39,40,43,27,38,32,27,28,25,19,12,15,21]], [1852, 4, [29,29,36,40,31,45,27,38,33,29,29,26,18,14,27,28,14]],
    // Finish the phrase outside the film cut so a waiting control can loop.
    [1866, 2, [12,23,26,15,19,24,14,8]], [1878, 0, []]
  ];
  function syllable([,start,values],i) {
    return values[i-start] || (values.length && i >= start-4 && i < start ? 6.6 : 4.6);
  }
  function amplitude(f,i) {
    const right = speech.findIndex(row => row[0] > f);
    if (right <= 0) return 4.6;
    const a = speech[right-1], b = speech[right];
    return mix(syllable(a,i),syllable(b,i),unit(f,a[0],b[0]));
  }
  function wave(c,f,x,y,width) {
    c.save(); c.translate(x,y); c.scale(width/260,width/260);
    const hue = stops(c.createLinearGradient(0,-21,0,22), ['#d796ef','#8495fa','#5385fc','#237df8','#778afc']);
    for (let i=0; i<26; i++) {
      const h=amplitude(f,i), active=unit(h,4.6,6.6), w=mix(4.6,9.3,active);
      c.fillStyle=hue; c.globalAlpha=mix(.44,1,active)*mix(.22,1,unit(Math.min(i,25-i),0,2));
      c.beginPath(); c.roundRect((i-12.5)*10-w/2,-h/2,w,h,Math.min(w,h)/2); c.fill();
    }
    c.restore();
  }
  return {wave,amplitude};
})();
