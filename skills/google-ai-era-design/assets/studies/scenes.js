/* Schematic drawings for studying timing. All frames use a 1920 × 1080 artboard. */
const Studies = (() => {
  'use strict';
  const {unit, mix, sample, stops, spark, orbit, trace, capsule, field} = Energy;
  const blue = '#3284fa', green = '#00b65e', red = '#fc394b', yellow = '#ffca00';
  const white = '#fff', ink = '#101319', teal = '#00ceb6', turn = Math.PI * 2;
  function draw(c, frame, hueOffset = 0) {
    const f = Math.round(Math.max(0, Math.min(3000, frame)));
    const chapter = FilmScore.findIndex(s => s.end >= f);
    const ratio = c.canvas.width / 1920;
    c.save();
    c.setTransform(ratio, 0, 0, c.canvas.height / 1080, 0, 0);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const background = color => { c.fillStyle = color; c.fillRect(0, 0, 1920, 1080); };
    const gradient = (x, y, dx, dy, ...colors) => stops(c.createLinearGradient(x, y, dx, dy), colors);
    const vertical = (...colors) => gradient(0, 0, 0, 1080, ...colors);
    function box(x, y, w, h, r, color) {
      c.fillStyle = color;
      c.beginPath(); c.roundRect(x-w/2, y-h/2, w, h, r); c.fill();
    }
    const dot = (x, y, r, color) => box(x, y, r*2, r*2, r, color);
    function halo(x, y, r, color) {
      c.fillStyle = stops(c.createRadialGradient(x,y,0,x,y,r), [color, color+'00']);
      c.fillRect(x-r, y-r, 2*r, 2*r);
    }
    function text(str, x, y, size, color = ink, weight = 500) {
      c.fillStyle = color; c.font = `${weight} ${size}px system-ui, sans-serif`;
      c.fillText(str, x, y);
    }
    function line(points, width, color) {
      c.strokeStyle = color; c.lineWidth = width; c.beginPath();
      for (const [x,y] of points) c.lineTo(x,y);
      c.stroke();
    }
    function arc(x, y, r, a, b, width, color, reverse = false) {
      c.beginPath(); c.arc(x,y,r,a,b,reverse); c.strokeStyle = color; c.lineWidth = width; c.stroke();
    }
    function star(x, y, size, color) {
      c.beginPath(); spark(c,x,y,size); c.fillStyle = color; c.fill();
    }
    function mic(x, y, color) {
      box(x,y-8,20,37,10,color); arc(x,y,18,0,Math.PI,5,color); line([[x,y+18],[x,y+29]],4,color);
    }
    function logo(d, angle = 0) {
      const r = d/2;
      const g = stops(c.createConicGradient(angle,960,540),[blue,blue,'#17a997',green,'#a9ca1b',yellow,'#fc8d07',red,red,red,'#b579fa',blue,blue]);
      c.save(); c.lineCap = 'butt';
      arc(960,540,r*0.81,-0.2,turn-0.76,r*0.38,g);
      if (f >= 384 && f < 390) c.filter = `blur(${(f-383)*ratio*1.7}px)`;
      const length = r * (1 - 0.34 * unit(f,383,390) * Number(f<390));
      box(960+r-length/2-2,540,length,r*0.37,2,g);
      c.restore();
    }
    function opening() {
      if (f < 54) {
        if (f < 5) return;
        c.save(); c.globalAlpha = Math.sin(unit(f,5,54) * Math.PI) * 0.8;
        [blue,green,yellow,red,blue].forEach((color,i) => halo(2050-70*(f-5)+350*i,1210,560,color));
        c.restore(); return;
      }
      trace(c,960,540,990,180,f);
      c.save(); c.textAlign = 'left';
      let x = 543;
      for (const [i, ch] of [...'+  Ask anything'].entries()) {
        const start = i === 0 ? 92 : 102 + 3.2*i;
        const focus = unit(f,start,start+20);
        c.filter = `blur(${(1-focus)*18*ratio}px)`; c.globalAlpha = focus;
        text(ch,x,540,i===0?55:39,white); x += c.measureText(ch).width;
      }
      c.restore();
    }
    function fragments() {
      if (f < 292) {
        arc(1470,1360,1030,Math.PI,turn,475,gradient(350,0,1900,0,green,yellow,red,'#f869bc'));
        c.save(); c.globalAlpha = unit(f,262,291); arc(1470,1360,1030,Math.PI,turn,475,gradient(220,0,1800,0,yellow,red,'#f869bc')); c.restore();
      } else if (f < 323) {
        const dx = unit(f,292,320)*1400;
        const fill = gradient(980-1.5*dx,450,2570-1.5*dx,650,red,'#ff5492','#a37aff',blue,blue);
        c.save(); c.lineCap = 'butt';
        arc(455,465,820,-0.22,1.4,450,fill);
        box(923,456,1100,464,12,fill);
        c.filter = `blur(${66*ratio}px)`;
        box(395,456,183,462,16,fill); c.restore();
      } else if (f < 390) logo(sample(f,[[323,149],[352,218],[380,233],[384,255],[389,353]]));
      else orbit(c,960,540,f);
    }
    function controls() {
      if (f < 577) {
        const n = [488,517,548,577].findIndex(t => t>f);
        const palette = [green,red,blue,yellow], dir = n%2 ? -1 : 1;
        const u = unit(f,[455,488,517,548][n],[488,517,548,577][n]);
        dot(960,1610,915,gradient(360,0,1570,0,palette[(n+3)%4],palette[n],palette[(n+1)%4]));
        for (let j=0; j<3; j++) dot(960+dir*(j*220-280*u),462+75*j-76*u,104-j*31,palette[n]);
        return;
      }
      const dark = f >= 643;
      const shift = sample(f,[[699,0],[714,1],[750,1],[775,2]]);
      const pitch = dark ? 245 : 218;
      for (let j=-4;j<=4;j++) for (let i=-7;i<=6;i++) {
        const x = 960 + pitch*(i+shift), y = 540 + pitch*(j-shift);
        if (dark && j===2 && (i===-3 || i===-1)) continue;
        const hero = dark && j===-i && j>=0 && j<=2;
        const r = hero ? 116 : dark ? 53 : 103;
        const wave = Math.exp(-Math.pow((f-593-i*2-j*3)/10,2));
        const selected = hero && Math.abs(shift-j)<0.5;
        const fill = dark ? (selected ? blue : '#13244c') : `hsl(${169+24*i+19*j} 80% 68%)`;
        if (hero && j===2) {
          c.save(); c.globalAlpha = selected ? 1 : 0.32;
          box(x,y,518,150,75,gradient(x-250,y,x+250,y,blue,'#83d6fc'));
          box(x,y,508,140,70,`rgb(12 17 25 / ${unit(f,775,794)})`);
          text('Generating  •••',x,y,41,white);
          trace(c,x,y,518,150,54+207*unit(f,787,835)); c.restore();
        } else {
          box(x,y,r*2,r*2,r*(1-0.57*wave),fill);
          if (hero && j===1) mic(x,y,white);
          else if (hero) star(x,y,60,white);
          else text(['+','↗','◌','Ⅱ','≡','✓'][Math.abs(i+j*7)%6],x,y,r*0.72,white);
        }
      }
      if (dark) background(`rgb(62 119 255 / ${0.6 * (1-unit(f,643,655))})`);
    }
    function typing() {
      if (f < 891) {
        const y = f<862 ? 195+940*((862-f)/26)**2 : 195+855*((f-862)/28)**2.5;
        c.save(); c.translate(960,y); c.rotate((f-836)*0.066);
        star(0,0,87,gradient(-62,43,62,-43,green,yellow,red,blue)); c.restore(); return;
      }
      const phone = f<930;
      c.save(); c.globalAlpha = phone ? 0.48 : 1;
      field(c,1920,1080,(f-938)*0.012,unit(f,938,985)); c.restore();
      c.save(); c.translate(960,540);
      if (phone) {
        const s = 1.28-0.39*unit(f,891,929); c.scale(s,s);
        box(0,0,502,1030,76,'#151219'); box(0,0,490,1018,74,'#050405');
        text('Hi, Jordan',0,-159,30,white); text('What can I help with?',0,-110,28,white);
        for (let i=0;i<30;i++) box((i%10-4.5)*45,215+Math.floor(i/10)*57,39,48,10,'#312a34');
        box(0,408,217,48,10,'#312a34'); c.translate(0,75); c.scale(0.49,0.49);
      }
      const width = 941-74*unit(f,930,990);
      box(0,0,width,213,108,gradient(-width/2,0,width/2,0,'#050305','#050305','#928787','#050305','#050305'));
      box(0,0,width-2,211,106,'#050305');
      const plusX=117-width/2;
      line([[plusX-27,0],[plusX+27,0]],4,white);
      line([[plusX,-27],[plusX,27]],4,white);
      mic(width/2-260,0,white);
      [21,48,27].forEach((h,i) => box(width/2-142+19*i,0,4,h,2,white));
      const copy = 'Help me imagine Alaska'.slice(0, Math.round(sample(f,[[891,0],[930,11],[938,14],[972,22]])));
      c.textAlign = 'left';
      // Fit the complete phrase between the two tools. Tint only the trailing letters.
      c.font = '400 44px system-ui, sans-serif';
      const start = 207-width/2;
      const scale = Math.min(1,(width-560)/c.measureText('Help me imagine Alaska').width);
      const length = c.measureText(copy).width;
      c.translate(start,0); c.scale(scale,1);
      const accent = f<960 ? '#e14b71' : '#b693e8';
      c.fillStyle = gradient(length-130,0,length,0,'#a39ca3',accent);
      c.fillText(copy,0,0);
      line([[length+4,-23],[length+4,23]],2,'#ccc2ca');
      c.restore();
    }
    function reveal() {
      const n = f<1026 ? 0 : f<1059 ? 1 : 2;
      background(['#b7eaff','#ed3f48','#dbb4f5'][n]);
      if (f===1026 || f===1027 || f===1059 || f===1060) return;
      const strength = unit(f,[995,1028,1061][n],[1025,1058,1091][n]);
      c.save(); c.globalAlpha = 0.28 + 0.72*strength;
      const w = [815,457,563][n]+strength*60;
      box(960,540,w,606,64,[gradient(0,220,0,850,'#8fc9ef','#fce4cd','#26404c'),'#230e16',gradient(0,225,0,850,'#97bac2','#395d43')][n]); c.clip();
      if (n===0) for (let i=0;i<5;i++) {
        c.beginPath(); c.moveTo(430,880);
        for (let j=0;j<60;j++) {
          const x=430+j*19;
          const y=485+77*i+85*Math.sin(j*0.17+i)+22*Math.sin(j*0.48+i*1.6)+13*Math.sin(j*1.8);
          c.lineTo(x,y);
        }
        c.lineTo(1550,880); c.fillStyle=`hsl(203 24% ${76-i*13}%)`; c.fill();
      }
      if (n===1) {
        const rim = gradient(841,560,1120,560,'#370515','#ae0819','#fd4539');
        dot(978,491,127,rim); box(975,648,124,208,53,rim);
        dot(976,901,252,gradient(720,640,1160,852,'#53071b','#c40017','#f84026'));
        dot(903,461,133,'#280710'); dot(978,398,100,'#2b0713');
        line([[1097,479],[1115,522],[1090,528]],14,'#f24d41');
      }
      if (n===2) for (let i=0;i<14;i++) {
        const x=960+220*Math.sin(i*4), y=350+i*33;
        line([[970,867],[x,y]],5,'#8eaf65');
        for (let j=0;j<5;j++) dot(x+32*Math.cos(j*1.26),y+32*Math.sin(j*1.26),24,'#ca93ee');
        dot(x,y,14,'#ffe172');
      }
      c.restore();
    }
    function scales() {
      const stack = f>=1216;
      const items = stack ? [0,1,2,3,4] : [f<1154 ? 0 : f<1187 ? 1 : 3];
      for (const i of items) {
        const w = stack ? 310 : [397,455,480,550][i];
        const h = stack ? (i === 1 ? w : 110+i*171) : [204,455,430,748][i];
        const x = stack ? 280+i*339 : 960, y = stack ? 994-h/2 : 540;
        const r = i<2 ? 255 : 66;
        c.save();
        c.globalAlpha = stack ? unit(f,1215+(4-i)*3,1227+(4-i)*3) : 1;
        box(x,y,w,h,r,gradient(0,y,0,y+h/2,'#15161d','#25293b','#75abff'));
        box(x,y-5,w-8,h-13,r,gradient(0,y,0,y+h/2,'#15161d','#191e2c','#355da0'));
        if (i===1) line([[x-70,y-42],[x,y],[x+58,y-59]],6,white);
        else text(['Create','','Fairbanks','Packing list','Explore'][i],x,y-h*0.22,32,white);
        if (i>1) for(let j=0;j<5;j++) box(x,y+j*42,w*0.63,10,5,'#5a606e');
        c.restore();
      }
    }
    function task() {
      if (f<1350) { capsule(c,960,540,f); return; }
      if (f<1415) {
        const base = 26+138*unit(f,1350,1414)**2;
        for(let i=-13;i<=13;i++) {
          const r=base*(1-i*0.043);
          const u=unit(f+i*3,1362,1402);
          box(960,540+i*base*2.85*(1-0.021*i),2*r*(1+u),2*r,r,u>0.5?'#00daf2':teal);
        }
        return;
      }
      halo(960,560,612,'#114c43');
      if (f < 1471) {
        const glow = unit(f,1415,1441) * (1-unit(f,1450,1471));
        c.save(); c.shadowBlur=ratio*glow*110; c.shadowColor=teal;
        box(960,135,896,1050,105,'#45e1bc'); box(960,129,883,1040,100,'#092623'); c.restore();
        for (let j=0;j<4;j++) { dot(680+184*j,266,67,'#15564a'); text(['↗','＋','✓','☆'][j],680+184*j,264,45,white); }
        box(960,482,651,126,65,'#0a1718'); text('Ask Gemini',925,481,38,'#b0d7d5'); mic(1192,483,teal); return;
      }
      if (f<1537) {
        const watch = f>=1504;
        box(960,540,watch?564:914,watch?564:408,watch?300:74,'#144e48');
        box(960,540,watch?546:898,watch?546:390,watch?300:68,'#0a2625');
        text(watch?'Packing list':'Plan a trip to Alaska',960,494,43,white);
        box(960,643,340,71,40,'#12544c'); text(watch?'View list':'Continue',960,643,26,'#acfff1'); return;
      }
      const progress = Math.round(sample(f,[[1540,15],[1590,28],[1650,54]]));
      if (f>=1615) for (const x of [369,1551]) {
        box(x,540,504,945,65,'#0a322f');
        for (let i=0;i<5;i++) box(x,310+i*115,383,83,40,'#14564d');
      }
      text('Planning your itinerary',960,244,39,white); text(`${progress}% complete`,960,312,29,'#a5ddda');
      c.save(); c.translate(960,601); c.rotate((f-1537)*0.02); c.beginPath();
      for (let i=0;i<=180;i++) {
        const a=i*turn/180;
        const r=151+19*Math.cos(8*a)*(1-unit(f,1537,1555))+Math.cos(4*a)*mix(-13,26,unit(f,1580,1632));
        c.lineTo(Math.cos(a)*r,Math.sin(a)*r);
      }
      c.fillStyle=gradient(0,-166,0,166,'#51fadd','#00af9f'); c.fill(); c.restore();
    }
    function voice() {
      if (f<1727) {
        const zoom = 1 + 1.45*unit(f,1693,1726);
        c.save(); c.translate(960,540); c.scale(zoom,zoom); c.translate(-352*unit(f,1693,1726),0);
        text('Google',0,-145,104,blue,600); box(0,0,979,107,54,'#f1f4f8');
        box(352,0,247,85,44,white); text('✧  AI Mode',352,0,33); c.restore(); return;
      }
      if (f>=1853) c.filter = `blur(${(f-1852)*8*ratio}px)`;
      if (f<1757) {
        box(960,540,901,1178,102,'#f8f9fc'); text('Hi, Jordan',960,413,48,blue);
        c.translate(960,849); c.scale(0.72,0.72); c.translate(-960,-849);
      }
      const y = f<1757 ? 849 : 540;
      box(960,y,1130,260,88,'#eef1f5');
      if (f>=1757 && f<1803) {
        const position = sample(f, [[1757,56],[1760,81],[1764,102],[1789,246],[1803,261]]);
        trace(c,960,y,1130,260,position,1-unit(f,1789,1803));
      }
      if (f<1768 && f>=1757) return;
      if (f<1785) text('+',499,y+39,58);
      else box(499,y+39,40,40,7,ink);
      if (f<1789) mic(1280,y+39,ink);
      dot(1411,y+39,54,blue); text('↑',1411,y+37,65,white);
      for(let i=0;f>=1789 && i<39;i++) {
        const u = unit(f-(38-i)*0.29,1789,1794);
        const h=8+u*110*Math.exp(-(((i-mix(34,20,unit(f,1790,1810)))/9)**2))*(0.65+0.35*Math.cos(i*2-f*0.42));
        box(583+i*19,y+39,10,h,5,blue);
      }
    }
    function selection() {
      const live = f>=1977, post=f>=1874 && !live;
      const w = live ? 1010 : post ? 468 : 635;
      const h = live ? 1030 : post ? 623 : 856;
      c.save(); c.translate(960,540);
      if (!post && !live) c.transform(1,-0.17*(1-unit(f,1855,1874)),0,1,0,0);
      if (post) box(0,0,w+25,1056,65,'#e6edf3');
      box(0,0,w,h,post?5:75,gradient(-w/2,-h/2,w/2,h/2,'#065480','#18db97','#07465e','#0b1627'));
      c.clip();
      for(let i=0;i<27;i++) {
        const x=-w/2+i*w/26, top=130+91*Math.sin(i*3.2)-Math.abs(i-12)*15;
        line([[x-48,h/2],[x,top],[x+48,h/2]],19,'#0a2028');
      }
      if (live) {
        if (f<2003) {
          c.fillStyle = gradient(0,-h/2,0,h/2,'#eefaff','#edf3ff','#d6a4fd');
          c.fillRect(-w/2,-h/2,w,h);
        }
        halo(0,520,650,'#e53651');
        ['Mute','Video','Transcript'].forEach((s,i)=>{box(-204+i*204,300,182,101,51,white);text(s,-204+i*204,300,28);});
      }
      c.restore();
      if (post && f>=1884 && f<1915) {
        const end=-unit(f,1884,1915)*turn;
        arc(960,540,165,0,end,6,'#ffffffbc',true); dot(960+165*Math.cos(end),540+165*Math.sin(end),13,white);
      } else if (post && f>=1915) {
        for (const a of [-1,1]) for (const b of [-1,1]) line([[960+122*a,540+165*b],[960+165*a,540+165*b],[960+165*a,540+122*b]],9,white);
        box(960,886,474,300,40,white); text('Northern lights',960,843,39); text('Search results',960,917,26);
      }
    }
    function conversation() {
      background('#edf4fc');
      if (f>=2100 && f<2153) {
        const turnAmount = 1-unit(f,2100,2153);
        c.translate(960,540); c.transform(1-0.63*turnAmount,0.07*turnAmount,0,1,0,0); c.translate(-960,-540);
      }
      const w=900-252*unit(f,2100,2153);
      box(960,540,w,1052,85,white);
      if (f<2069) {
        for(let i=0;i<7;i++) box(960,288+i*96,728,32,16,'#edf1f7');
        const h=106+897*unit(f,2060,2068);
        box(960,52+h/2,842,h,54,'#dae9ff'); text('Search mail',960,106,37); return;
      }
      c.save(); c.clip(); c.globalAlpha = 1-0.75*unit(f,2462,2524);
      halo(1100,1190,690,'#938cff'); halo(716,1078,532,'#85bfff'); c.restore();
      text('✧ Live',960,103,28);
      if (f<2153) return;
      if (f<2232) {
        c.save(); c.filter=`blur(${(1-unit(f,2148,2170))*ratio*16}px)`;
        text('Hi, Jordan',960,441,43,blue); text('Start talking to Gmail',960,503,44);
        c.restore(); if(f>=2170) text('•••   Listening',960,649,31,blue);
      } else if (f<2332) {
        const q='What date is my flight to Fairbanks?';
        const part=q.slice(0,Math.ceil(unit(f,2232,2286)*q.length));
        c.textAlign='right'; text(part,1238,534,28); c.textAlign='center';
      } else if (f<2399) {
        box(960,540,484,106,54,'#f1f6ff'); text(f<2365?'✧  Reviewing your request':'✧  Scanning your inbox',960,540,31);
      } else {
        const y=478-137*unit(f,2462,2487);
        c.textAlign='left'; text('Your flight to Fairbanks',719,y,38); text('is March 15–22.',719,y+63,39,blue); c.textAlign='center';
        if(f>=2466) {box(960,629,522,192,38,'#eef4fa'); text('Sources',960,587,26);text('Booking confirmation',960,656,32);}
      }
      for (const x of [887,1033]) {dot(x,923,54,'#f2f6fc'); text(x<960?'Ⅱ':'×',x,922,36);}
    }
    function smile() {
      const macro=f<2542;
      const span=macro ? sample(f,[[2525,165],[2527,551],[2529,751],[2531,873],[2535,1037],[2541,1126]]) : sample(f,[[2542,145],[2547,198],[2565,225]]);
      const total=macro?1160:225, thickness=macro?158:31;
      if (macro) background(vertical('#83c4fa','#48cea1','#06c261'));
      else {
        const u=unit(f,2542,2565);
        box(960,466,424,224,113,green);
        box(960,536,497,300,132,gradient(0,383,0,630+170*(1-u),'#71c9fc',green,green));
        line([[855,628],[855,731],[974,637]],37,green);
        c.beginPath(); c.moveTo(841,623); c.lineTo(852,737); c.lineTo(1018,613); c.fillStyle=green; c.fill();
      }
      const start=960-(total-thickness)/2;
      const path=[];
      for(let x=0;x<=span-thickness;x++) {
        const u=x/(total-thickness);
        path.push([start+x,(macro?451:523)+total*0.25*(1-(2*u-1)**2)]);
      }
      const tip = path[path.length-1];
      if (f<2554) halo(...tip,thickness*1.34,'#9ffffa');
      line(path,thickness,white);
    }
    function relay() {
      const [start, name] = FilmScore[14].cues.filter(([at])=>at<=f).pop();
      const size = 1-0.41*unit(start,2715,2780);
      c.save(); c.translate(960,540); c.scale(size,size);
      const g = gradient(-181,137,158,-180,green,yellow,red,blue);
      if(name==='Chat') { c.translate(-960,-540); smile(); }
      else if(name==='Gemini') star(0,0,257,g);
      else if(name==='Drive') {
        line([[-187,113],[0,-209]],108,green);line([[0,-209],[187,113]],108,yellow);line([[-187,113],[187,113]],108,blue);
      } else if(name==='Gmail') {
        line([[-194,146],[-194,-142],[0,2]],94,red);
        c.save(); c.filter=`blur(${(1-unit(f,2588,2615))*19*ratio}px)`;
        line([[0,2],[194,-142],[194,146]],94,gradient(5,0,204,7,red,yellow,green,blue)); c.restore();
      } else if(name==='Cloud') {
        line([[-130,114],[130,114]],104,blue);arc(0,0,152,Math.PI,turn,101,g);
        arc(-130,27,87,Math.PI/2,Math.PI*1.5,104,blue); arc(130,27,87,-Math.PI/2,Math.PI/2,104,green);
      } else if(name==='Maps') {
        dot(0,-64,192,g); line([[-102,53],[0,211],[102,53]],55,green); dot(0,-64,71,white);
      } else if(name==='Home') {
        line([[-173,-27],[0,-183],[173,-27],[173,147],[-173,147],[-173,-27]],87,g);
      } else if(name==='Fit') {
        line([[-155,-116],[0,146],[155,-116]],100,g); dot(-84,-78,115,g);dot(84,-78,115,g);
      } else if(name==='Photos') {
        for (const color of [blue,green,yellow,red]) {
          c.rotate(Math.PI/2); c.beginPath(); c.arc(108,0,108,Math.PI,turn); c.fillStyle=color; c.fill();
        }
      } else if (name==='Keep') {
        dot(0,-51,172,yellow); halo(0,28,109,'#ff75ba');
        line([[-61,-45],[0,41],[61,-45]],23,white); line([[0,41],[0,86]],23,white);
        box(0,145,168,66,32,'#ffae00'); box(0,205,107,30,15,yellow);
      } else if (name==='Meet') {
        box(-48,0,347,337,67,yellow); line([[178,-108],[69,0],[178,108],[178,-108]],67,'#ffb702');
        halo(75,0,110,'#ff88c8'); dot(-130,82,36,white);
      } else if (name==='Wallet') {
        for (let i=0;i<3;i++) box(0,-89+i*45,386,225,54,[red,yellow,green][i]);
        box(0,73,386,244,54,blue);
      } else if (name==='Docs') {
        box(0,0,346,428,56,blue);
        c.beginPath(); c.moveTo(42,-214); c.lineTo(173,-83); c.lineTo(173,-214); c.fillStyle=white; c.fill();
        c.beginPath(); c.moveTo(42,-214); c.lineTo(173,-83); c.lineTo(42,-83); c.fillStyle='#92cafe'; c.fill();
        box(0,29,211,23,12,white); box(-29,104,153,23,12,white);
      } else {
        const color=({Sheets:green,Slides:yellow,Play:'#885afa',Calendar:blue})[name];
        const symbol=({Calendar:'31',Sheets:'▦',Slides:'▭',Play:'▶'})[name];
        box(-38,-42,358,353,74,color);
        box(32,41,352,355,84,gradient(-130,-210,167,190,color,name==='Calendar'?'#8483ff':color));
        halo(0,-47,180,name==='Sheets'?'#24e9cb':name==='Slides'?'#ffa5c2':'#9990ff');
        text(symbol,22,42,167,white,700);
      }
      c.restore();
    }
    function finale() {
      if(f>=2940) {background('#000');return;}
      logo(264-30*unit(f,2780,2820),hueOffset+sample(f,[[2780,3.55],[2790,1.84],[2800,1.07],[2820,0]]));
    }
    const scenes=[opening,fragments,fragments,controls,controls,typing,reveal,scales,task,task,voice,selection,conversation,smile,relay,finale];
    const surface=['#000',white,white,white,'#04060b','#000',white,'#000','#000d11','#041317',white,white,white,white,white,white];
    background(surface[chapter]); scenes[chapter](); c.restore();
  }
  return {draw};
})();
