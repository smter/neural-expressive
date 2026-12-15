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
          c.translate(x,y); Surfaces.generating(c,f); c.restore();
        } else {
          box(x,y,r*2,r*2,r*(1-0.57*wave),fill);
          if (hero && j===1) mic(x,y,white);
          else if (hero) star(x,y,60,white);
          else MaterialGlyphs.draw(c,['edit','arrow_upward','photo_camera','call','forum','keyboard'][Math.abs(i+j*7)%6],x,y,r*.88,white);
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
      if (f < 930) {
        c.save(); c.translate(960,540); Surfaces.phone(c,f); c.restore(); return;
      }
      field(c,1920,1080,(f-938)*0.012,unit(f,938,985));
      c.save(); c.translate(960,540);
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
      if (!stack) {
        const paint = f < 1154 ? Surfaces.create : f < 1187 ? Surfaces.clock : Surfaces.packing;
        c.save(); c.translate(960,540); paint(c,f); c.restore(); return;
      }
      for (let i = 0; i < 5; i++) {
        const w = 310, h = i === 1 ? w : 110+i*171;
        const x = 280+i*339, y = 994-h/2;
        const r = i<2 ? 255 : 66;
        c.save();
        c.globalAlpha = unit(f,1215+(4-i)*3,1227+(4-i)*3);
        if (i === 0 || i === 1 || i === 3) {
          const [paint, frame, scale] = i === 0 ? [Surfaces.create,1139,0.64] :
            i === 1 ? [Surfaces.clock,1169,0.61] : [Surfaces.packing,1209,0.54];
          c.translate(x,994-[76,151,0,215][i]); c.scale(scale,scale);
          paint(c,frame); c.restore(); continue;
        }
        box(x,y,w,h,r,gradient(0,y,0,y+h/2,'#15161d','#25293b','#75abff'));
        box(x,y-5,w-8,h-13,r,gradient(0,y,0,y+h/2,'#15161d','#191e2c','#355da0'));
        text(i===2 ? 'Fairbanks' : 'Explore',x,y-h*0.22,32,white);
        for(let j=0;j<5;j++) box(x,y+j*42,w*0.63,10,5,'#5a606e');
        c.restore();
      }
    }
    function task() {
      if (f<1350) { capsule(c,960,540,f); return; }
      if (f<1415) {
        c.save(); c.translate(960,540); Surfaces.pulse(c,f); c.restore(); return;
      }
      if (f<1471) {
        c.save(); c.translate(960,sample(f,[[1415,465],[1419,487],[1428,517],[1441,540],[1455,553],[1470,556]])); Surfaces.dock(c,f); c.restore(); return;
      }
      if (f<1504) {
        c.save(); c.translate(960,540); Surfaces.task(c,f); c.restore(); return;
      }
      if (f<1537) {
        c.save(); c.translate(960,540); Surfaces.watch(c,f); c.restore(); return;
      }
      const pose = Surfaces.planPose(f);
      const y = sample(f, [[1537,740],[1545,726],[1555,716],[1580,711],[1601,709],[1602,477],[1616,486],[1667,487]]);
      const scale = pose.small ? 0.68 : 1;
      if (pose.small) for (const x of [393,1527]) {
        box(x,540,504,1050,65,'#0a322f');
        for (let i=0;i<5;i++) box(x,310+i*115,383,83,40,'#14564d');
      }
      box(956,540,pose.small?445:744,1080,32,'#112d25');
      text('Crafting your',956,y-506*scale,57*scale,white);
      text('itinerary…',956,y-443*scale,57*scale,white);
      text(`${pose.percent}% complete`,956,y-332*scale,40*scale,'#bbd1c9');
      c.save(); c.translate(956,y); Surfaces.plan(c,f); c.restore();
    }
    function voice() {
      if (f<1727) {
        const zoom=sample(f,[[1668,1],[1692,1],[1693,2.06],[1695,2.15],[1710,3.02],[1726,3.08]]);
        const cy=sample(f,[[1668,668],[1684,620],[1692,620],[1693,540]]);
        const cx=sample(f,[[1668,1486],[1692,1486],[1693,973],[1726,966]]);
        c.save(); c.translate(cx,cy); c.scale(zoom,zoom);
        if (f<1693) {
          c.save();c.translate(-528,-236);
          ['G','o','o','g','l','e'].forEach((ch,i)=>text(ch,[-183,-97,-15,68,123,177][i],0,151,[blue,red,yellow,blue,green,red][i],500));
          c.restore();
        }
        c.shadowColor='#10162021'; c.shadowBlur=5*ratio; c.shadowOffsetY=2*ratio;
        box(-528,0,1264,104,52,white);c.shadowColor='transparent';c.strokeStyle='#e9eaec';c.lineWidth=1;c.stroke();
        text('+',-1116,-1,48);line([[-1074,-22],[-1074,22]],3,blue);
        const lit=unit(f,1689,1695);
        if (lit) {
          const g=stops(c.createConicGradient(-Math.PI/2-1.42*unit(f,1695,1713),0,0),['#ffffff00','#ffffff00','#ffffff00','#749aff55','#f74453',yellow,green,blue,'#ffffff00']);
          c.save(); c.globalAlpha=lit*.7; c.filter=`blur(${4*ratio*zoom}px)`; box(-2,1,184,77,39,g);
          c.filter=`blur(${10*ratio*zoom}px)`;box(-6,3,185,79,40,g);c.restore();
        }
        box(0,0,178,71,36,white); c.strokeStyle='#eeeeee'; c.lineWidth=1; c.stroke();
        c.save();c.translate(-51,-1);arc(-4,-4,9.1,.06,Math.PI*1.61,3,ink);
        line([[2,3],[11,12]],3,ink); star(8,-10,8,ink);c.restore();
        text('AI Mode',16,1,26); c.restore(); return;
      }
      if (f>=1853) c.filter = `blur(${(f-1852)*8*ratio}px)`;
      if (f<1757) {
        box(960,515,901,1178,102,'#f2f4f9');box(960,511,846,1136,80,white);
        text('Hi Jordan',960,413,56,blue);
        box(960,807,795,218,61,white); c.strokeStyle='#e5e7eb'; c.stroke();
        trace(c,960,807,795,218,198+2*(f-1727),1-unit(f,1739,1757));
        text('Ask anything',727,761,33,'#787980'); text('+',640,859,45); mic(1201,849,ink);
        arc(1288,852,20,0,turn,4,ink);dot(1288,852,9,ink);return;
      }
      const y = 540;
      c.save(); c.translate(960,y);
      const zoom = sample(f,[[1757,1],[1794,1.06],[1810,.96],[1853,.875]]);
      c.scale(zoom,zoom);
      box(0,0,1130,316,84,'#eff1f4');
      if (f<1825) {
        const position = sample(f, [[1757,56],[1760,81],[1764,102],[1789,246],[1803,261]]);
        if (f<1768) trace(c,0,0,1130,316,position,.53);
        else {
          c.save(); c.globalAlpha=.85*(1-unit(f,1808,1825));
          const focus=unit(f,1772,1798);
          const rim=c.createConicGradient(-Math.PI/2-2.05*(1-focus),0,0);
          for(const [p,color] of [[0,'#fa6e7f'],[.14,'#fa5c5a'],[.20,'#ff8f62'],[.22,yellow],[.25,green],[.29,blue],[.34,'#478ffa00'],[.60,'#478ffa00'],[.82,'#478ffa00'],[.90,'#5598fe'],[1,'#fa6e7f']]) rim.addColorStop(p,color);
          c.strokeStyle=rim;
          c.lineWidth=4; c.shadowColor='#4982ff55';c.shadowBlur=12*ratio;
          c.beginPath(); c.roundRect(-565,-158,1130,316,84);c.stroke();
          c.filter=`blur(${ratio*zoom*11}px)`; c.lineWidth=14; c.globalAlpha*=.56; c.stroke(); c.restore();
        }
      }
      if (f<1768) { c.restore(); return; }
      box(-459,71,141,106,53,'#e1e3e6');
      if (f<1785) text('+',-459,71,58);
      else box(-459,71,40,40,5,ink);
      if (f<1789) {
        c.save(); c.globalAlpha*=1-unit(f,1785,1789); mic(320,71,ink); c.restore();
      }
      box(459,71,141,106,53,blue);
      MaterialGlyphs.draw(c,'arrow_upward',459,71,70,white);
      if (f>=1786) Interaction.wave(c,f,0,-4,735);
      c.restore();
    }
    function selection() {
      const live = f>=1977, post=f>=1883 && !live;
      const w = live ? 1010 : post ? 468 : 635;
      const h = live ? 1030 : post ? 623 : 856;
      c.save(); c.translate(960,540);
      if (!post && !live) c.transform(1,-0.17*(1-unit(f,1855,1874)),0,1,0,0);
      if (post) {
        box(0,0,w+25,1056,65,'#e6edf3');
        dot(0,-487,13,ink); text('9:30',-164,-487,15);
        text('Google',0,-414,26); text('Trip to Alaska',-132,-349,16);
        box(0,422,418,72,38,white); text('Add to search',0,421,18);
        box(0,497,157,6,3,ink);
      }
      if (live) c.translate(0,-76);
      box(0,0,w,h,post?5:103,gradient(-w/2,-h/2,w/2,h/2,'#065480','#18db97','#07465e','#0b1627'));
      c.clip();
      const photo = document.getElementById('cts-aurora-bg');
      if (photo?.naturalWidth) {
        if (live) c.drawImage(photo,0,120,photo.naturalWidth,photo.naturalHeight*.77,-w/2,-h/2,w,h);
        else c.drawImage(photo,-w/2,-h/2,w,h);
      }
      if (live) {
        if (f<2003) {
          c.fillStyle = gradient(0,-h/2,0,h/2,'#eefaff','#edf3ff','#d6a4fd');
          c.fillRect(-w/2,-h/2,w,h);
        }
        if (f>=2003) box(0,0,w,h,75,vertical('#270b2300','#260c1d98','#1c0d19'));
        halo(0,495,486,'#e53651');
        ['Mute','Video','Transcript'].forEach((s,i)=>{
          const x=-204+i*204;
          box(x,162,186,136,68,gradient(x,94,x,230,white,'#ffeff1'));
          if (i===0) mic(x,158,ink);
          else {
            box(x,162,39,35,4,white); c.strokeStyle=ink; c.lineWidth=4; c.stroke();
            if (i===1) line([[x+20,162],[x+31,154],[x+31,170],[x+20,162]],4,ink);
            else for(let j=-1;j<=1;j++) line([[x-10,162+j*8],[x+10,162+j*8]],3,ink);
          }
          text(s,x,277,27,white);
        });
        box(0,392,269,11,6,ink);
      }
      c.restore();
      if (post && f<1915) {
        c.save(); c.translate(960-w/2,540-h/2);
        Interaction.trail(c, Interaction.lasso(f,w,h), w); c.restore();
      } else if (post) {
        for (const a of [-1,1]) for (const b of [-1,1]) line([[960+122*a,540+165*b],[960+165*a,540+165*b],[960+165*a,540+122*b]],9,white);
        const top = 708-74*unit(f,1915,1927);
        box(960,top+222,474,444,40,white); box(960,top+65,406,54,28,'#f4f5f7');
        text('Add to search',960,top+65,16);text('AI Mode        All        Images        Videos',960,top+133,18);
        text('AI Overview',836,top+192,20);
        text('The bright green curtains in the sky',960,top+232,21);
        text('are the northern lights.',960,top+262,21);
        if (photo?.naturalWidth) c.drawImage(photo,752,top+296,416,555);
      }
    }
    function conversation() {
      if (f>=2170 && f<2232) {
        background(vertical('#feffff','#f5f8ff','#e3eaff'));
        const focus=unit(f,2170,2190);
        c.save(); c.filter=`blur(${(1-focus)*16*ratio}px)`;
        text('Hi Jordan,',960,459,67,'#183669');text('start talking to Gmail',960,546,67,'#183669');
        c.restore(); c.globalAlpha=unit(f,2186,2200);
        text('“What can Gemini do in Gmail?”',960,680,34,'#6b7282');
        text('··· Listening',960,829,32,'#6b7282');return;
      }
      if (f>=2365 && f<2399) {
        background('#eaf3fc');box(960,540,730,210,105,white);star(701,540,28,ink);
        text('Scanning your inbox.',985,540,48,'#254067');return;
      }
      if (f<2100) {
        const top=sample(f,[[2047,265],[2060,184],[2099,149]]);
        const w=sample(f,[[2047,933],[2060,1130],[2099,1230]]);
        box(960,top+726,w,1452,136,'#ebf1f6');box(960,top+736,w-50,1410,112,'#e1e9f3');
        if (f<2069) {
          text('Inbox',960-w*.4,top+320,32);
          box(960,top+534,w-110,318,44,white);dot(960-w*.365,top+466,50,'#2e6e73');
          text('Annie Bee',960-w*.16,top+450,36);text('Trip to Alaska',960-w*.14,top+506,36);
          text('Trip to Alaska.pdf',960-w*.10,top+595,29);
        }
        const t=unit(f,2060,2069);
        const h=108+t*1340;
        const start=top+127-t*96;
        box(960,start+h/2,mix(w*.58,w-52,t),h,54+t*64,vertical('#f5fcff','#dcecff','#f6faff'));
        text('9:30',960-w*.39,top+80,31);dot(960,top+83,36,ink);
        text(f<2069?'Ask Gmail':'ıIı Live',960,top+185,35);return;
      }
      if (f>=2100 && f<2153) {
        const turnAmount = 1-unit(f,2100,2153);
        c.translate(960,540); c.transform(1-0.63*turnAmount,0.07*turnAmount,0,1,0,0); c.translate(-960,-540);
      }
      if (f >= 2232) c.translate(0, -96*unit(f,2232,2264));
      const w=sample(f,[[2100,780],[2116,454],[2153,430],[2232,760],[2286,845],[2320,845],[2445,970]]);
      box(960,540,w,1052,85,white);
      c.save(); c.clip(); c.globalAlpha = 1-0.21*unit(f,2462,2524);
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
        c.save(); c.shadowColor='#a3aaf868'; c.shadowBlur=48*ratio;box(1104,530,616,100,32,white); c.restore();text(part,1104,530,28);
      } else if (f<2399) {
        box(960,540,484,106,54,'#f1f6ff'); text(f<2365?'✧  Reviewing your request':'✧  Scanning your inbox',960,540,31);
      } else {
        const y=478-35*unit(f,2462,2487);
        c.save(); c.shadowColor='#9b99ec93';c.shadowBlur=47*ratio;
        box(794,y,569,99,33,white); c.restore(); star(557,y-99,20,blue);
        const answer='Your trip is set for March 15 to 22.';
        text(answer.slice(0,Math.ceil(unit(f,2390,2445)*answer.length)),794,y,30);
        if(f>=2466) {box(960,629,600,192,38,'#eef4fa'); text('Sources',960,587,26);Marks.draw(c,'Gmail',724,655,46); text('Booking confirmation',990,656,32);}
      }
      for (const x of [887,1033]) {dot(x,923,54,'#f2f6fc'); if (x<960) mic(x,922,ink); else text('×',x,922,36,red);}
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
      const size = sample(f, [[2573,520],[2708,520],[2719,508],[2743,434],[2757,382],[2779,314]]);
      const duration = name === 'Gmail' ? 26 : f>=2715 ? 1 : 6;
      Marks.draw(c,name,960,540,size,unit(f,start,start+duration));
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
