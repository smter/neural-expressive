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
  // Clockwise from the first point on the top straight. Parameterize the
  // straights and the four quarter circles by length, including short sides.
  function voicePoint(w,h,r,turn) {
    const a = w/2-r, b = h/2-r, arc = Math.PI*r/2;
    const half = 2*(a+b+arc);
    const lap = turn-Math.floor(turn), sign = lap < .5 ? 1 : -1;
    let d = (lap*2 % 1)*half;
    if (d < 2*a) return [sign*(d-a),-sign*h/2];
    d -= 2*a;
    if (d < arc) return [sign*(a+r*Math.sin(d/r)),-sign*(b+r*Math.cos(d/r))];
    d -= arc;
    if (d < 2*b) return [sign*w/2,sign*(d-b)];
    d -= 2*b;
    return [sign*(a+r*Math.cos(d/r)),sign*(b+r*Math.sin(d/r))];
  }
  function voiceRim(c,w,h,r,turn) {
    const angle = t => {
      const [x,y] = voicePoint(w,h,r,t);
      return Math.atan2(y,x);
    };
    const start = angle(turn-.32), tau = 2*Math.PI;
    const g = c.createConicGradient(start,0,0);
    const stops = [[-.32,'#4285ff00'],[-.21,'#6493ff66'],[-.11,'#ff5056bb'],
      [-.035,'#ff7446cd'],[0,'#ffd527da'],[.04,'#31ce7edd'],[.105,'#2489ffde'],[.18,'#4489ff00']];
    for (const [offset,color] of stops) g.addColorStop((angle(turn+offset)-start+tau)%tau/tau,color);
    c.save(); c.strokeStyle = g; c.beginPath(); c.roundRect(-w/2,-h/2,w,h,r);
    const scale = c.getTransform().a;
    for (const [width,blur,opacity] of [[.053,.04,.52],[.014,.006,.95]]) {
      c.lineWidth = Math.max(1.6,h*width); c.filter = `blur(${blur*h*scale}px)`;
      c.globalAlpha = opacity; c.stroke();
    }
    c.restore();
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
  // The cursor travels anticlockwise, ending short of the starting point.
  // Coordinates are relative to the photograph, independent of the camera crop.
  const path = [
    [1878,.55,.61],[1880,.71,.546],[1882,.787,.439],[1884,.797,.34],
    [1886,.731,.209],[1888,.631,.134],[1890,.50,.086],[1891,.359,.072],
    [1893,.231,.091],[1895,.133,.138],[1897,.094,.244],[1899,.121,.307],
    [1902,.202,.394],[1906,.285,.446],[1910,.377,.48],[1914,.448,.492]
  ];
  function lasso(f,w,h) {
    const points=[];
    for (let i=1;i<path.length;i++) {
      const a=path[i-1], b=path[i], prev=path[i-2]||a, next=path[i+1]||b;
      if (f<a[0]) break;
      const t=unit(f,a[0],b[0]);
      const curve=(k,u) => {
        const m = (b[k]-prev[k])*(b[0]-a[0])/(b[0]-prev[0]);
        const n = (next[k]-a[k])*(b[0]-a[0])/(next[0]-a[0]);
        return mix(a[k],b[k],u*u*(3-2*u)) + u*(1-u)*((1-u)*m-u*n);
      };
      const count = Math.max(1,Math.ceil(8*t));
      for (let j=i===1?0:1;j<=count;j++) {
        points.push({x:w*curve(1,t*j/count),y:h*curve(2,t*j/count)});
      }
    }
    return points;
  }
  function trail(c,points,w) {
    if (points.length<2) return;
    const tip=points.at(-1);
    c.save(); c.lineCap='round'; c.lineJoin='round';
    c.beginPath(); c.moveTo(points[0].x,points[0].y);
    for(let i=1;i<points.length-1;i++) {
      const a=points[i], b=points[i+1];
      c.quadraticCurveTo(a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2);
    }
    c.lineTo(tip.x,tip.y);
    c.strokeStyle='#4795ffae'; c.shadowColor='#4786ff'; c.shadowBlur=w*.013;
    c.lineWidth=w*.019; c.stroke(); c.shadowBlur=0;
    // Deposit light by distance, so slow gestures do not make a brighter tail.
    let distance=0, next=0, angle=0;
    for(let i=points.length-1;i>0 && distance<w*.44;i--) {
      const a=points[i],b=points[i-1];
      const length=Math.hypot(b.y-a.y,b.x-a.x);
      if (!length) continue;
      if (distance<w*.018) angle=Math.atan2(a.y-b.y,a.x-b.x);
      while(next<distance+length && next<w*.44) {
        const u=(next-distance)/length, intensity=1-next/(w*.44);
        const x=mix(a.x,b.x,u),y=mix(a.y,b.y,u),r=w*(.018+.085*intensity**2);
        const glow=c.createRadialGradient(x,y,0,x,y,r);
        glow.addColorStop(0,'#e3d4ff'); glow.addColorStop(.42,'#c3afff9c'); glow.addColorStop(1,'#a59cff00');
        c.fillStyle=glow; c.globalAlpha=.42*intensity; c.fillRect(x-r,y-r,r*2,r*2);
        next+=w*.009;
      }
      distance+=length;
    }
    c.globalAlpha=1; c.translate(tip.x,tip.y); c.rotate(angle);
    c.shadowColor='#fff9'; c.shadowBlur=w*.015; c.fillStyle='#fdfbff';
    c.beginPath(); c.roundRect(-w*.072,-w*.058,w*.144,w*.116,w*.058); c.fill();
    c.restore();
  }
  // A local map of aurora.webp. Vote inside the actual lasso so empty
  // corners of a diagonal or concave selection cannot determine its subject.
  function photoSelection(points,w,h) {
    let l=1, t=1, r=0, b=0;
    const polygon = points.map(p => {
      const x = Energy.clamp(p.x/w), y = Energy.clamp(p.y/h);
      l = Math.min(l,x); t = Math.min(t,y); r = Math.max(r,x); b = Math.max(b,y);
      return {x,y};
    });
    function detail(x,y) {
      if (y>.765 && Math.abs(x-.486)<(y<.815 ? .032 : .066)) return 'hiker';
      if ((y>.11 && x>.97-.13*y) || (y>.18 && x>.82-.22*(y-.18) && x<.85+.16*y)) return 'trees';
      if (y>.61) return 'lake';
      return x < .54 + y*.17 ? 'aurora' : 'sky';
    }
    const votes = new Map();
    for (let row=0;row<18;row++) {
      const y=mix(t,b,(row+.5)/18), xs=[];
      let a=polygon.at(-1);
      for (const p of polygon) {
        if ((a.y>y)!==(p.y>y)) xs.push(mix(a.x,p.x,(y-a.y)/(p.y-a.y)));
        a=p;
      }
      xs.sort((a,b)=>a-b);
      for (let k=0;k<xs.length;k+=2) {
        for (let i=0;i<18;i++) {
          const x=mix(l,r,(i+.5)/18);
          if (x<xs[k] || x>=xs[k+1]) continue;
          const key=detail(x,y);
          votes.set(key,(votes.get(key)||0)+(key==='hiker'?3:1));
        }
      }
    }
    const subject = [...votes].sort((a,b)=>b[1]-a[1])[0]?.[0] || detail((l+r)/2,(t+b)/2);
    const width=Math.min(.96,Math.max(.12,r-l)), height=Math.min(.96,Math.max(.12,b-t));
    return {subject,width,height,left:Math.max(.02,Math.min(.98-width,(l+r-width)/2)),
      top:Math.max(.02,Math.min(.98-height,(t+b-height)/2))};
  }
  return {photoSelection,wave,voiceRim,voicePoint,amplitude,lasso,trail};
})();
