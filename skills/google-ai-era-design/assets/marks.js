/* Hand-built studies of the supplied marks. Work in a 100-unit optical box.
   Paint structural shapes first, then clip the moving light to each material. */
const Marks = (() => {
  'use strict';
  const {stops} = Energy;
  const notes = {
    Cloud: 'The blue curl tucks under the arch.',
    Gmail: 'Two upright stems hold a single folded ribbon.',
    Maps: 'An open circle gives the pin its center.',
    Drive: 'Three bands leave a triangle of empty space.',
    Gemini: 'Four concave arcs meet in a spark.',
    Docs: 'The folded corner catches a lighter blue.',
    Home: 'The roofline repeats in the opening below it.',
    Calendar: 'A second sheet peeks out behind the date.',
    Sheets: 'A white rule travels across a field of green.',
    Meet: 'Light gathers where the lens meets the body.',
    Slides: 'Two pages tilt around a white rectangle.',
    Chat: 'The smile follows the curve of the bubble.',
    Play: 'Three translucent layers lead to the play symbol.',
    Fit: 'A narrow gap separates two sweeping strokes.',
    Photos: 'Four half circles turn around a shared center.',
    Keep: 'A warm light shines through the base of the bulb.',
    Wallet: 'Three slips of color sit inside a blue pocket.'
  };
  function draw(c,name,x,y,size,reveal=1) {
    const blue='#3886fa', green='#12d46a', red='#eb263b', yellow='#ffdb09', white='#fff';
    const t=1-reveal;
    c.save(); c.translate(x,y); c.scale(size/100,size/100); c.translate(-50,-50);
    function gradient(x1,y1,x2,y2,...colors) { return stops(c.createLinearGradient(x1,y1,x2,y2),colors); }
    function path(d,color) {
      const p=typeof d==='string' ? new Path2D(d) : d;
      c.fillStyle=color; c.fill(p,'evenodd'); return p;
    }
    function box(left,top,w,h,r,color) {
      const p=new Path2D();p.roundRect(left,top,w,h,r);return path(p,color);
    }
    function line(d,width,color=white) {
      c.strokeStyle=color; c.lineWidth=width; c.lineCap=c.lineJoin='round'; c.stroke(new Path2D(d));
    }
    function light(p,x,y,r,color) {
      c.save(); c.clip(p,'evenodd');
      const glow=c.createRadialGradient(x,y,0,x,y,r);
      glow.addColorStop(0,color);glow.addColorStop(1,color.slice(0,7)+'00');
      c.fillStyle=glow; c.fillRect(0,0,100,100);c.restore();
    }
    function spectrum(x,y,offset=0) {
      return stops(c.createConicGradient(-Math.PI*.66+offset+t*1.8,x,y),
        [red,'#9868f4',blue,'#13c798',green,'#29d377',yellow,red]);
    }
    function defocus(radius) {
      const {a,b}=c.getTransform();
      c.filter=radius>0 ? `blur(${Math.hypot(a,b)*radius}px)` : 'none';
    }
    if (name==='Cloud') {
      const arch=path('M13 49C13 6 68 -6 85 33C111 51 98 89 71 89H29V71H69C84 71 82 51 70 49C66 24 36 27 31 49Z',
        gradient(32,33,64,87,red,'#f53232','#ffb410',yellow));
      light(arch,47-t*18,88,31,green);
      path('M29 89C-9 89 -6 34 29 35Q41 35 50 43L37 56C26 46 14 62 25 70L30 71H50V89Z',gradient(34,61,53,64,blue,'#5889fa','#76d4de'));
    } else if (name==='Gmail') {
      path('M4 22H24V84Q24 87 20 87H11Q4 87 4 79Z','#df293f');
      defocus(t*3.7);
      path('M76 22H96V79Q96 87 89 87H80Q76 87 76 84Z',gradient(80,36,80,87,green,'#06ca8c','#498bff'));
      const fold=path('M8 31C-2 23 8 8 18 15L50 41L82 15C93 8 102 23 92 31L54 63Q50 67 46 63Z',
        gradient(6,26,94,26,'#f44a9b',red,'#f32b3b',yellow));
      light(fold,89-60*t,22,23,'#fff209ba');
    } else if (name==='Maps') {
      path('M50 1C22 1 3 29 15 54C22 69 39 80 46 96Q50 102 54 96C61 80 78 69 85 54C97 29 78 1 50 1ZM50 19A20.5 20.5 0 1 1 49.99 19Z',spectrum(50,40,-.19));
    } else if (name==='Drive') {
      path('M31 17Q37 7 50 7Q63 7 69 17L76 30L65 48H13Z',gradient(18,45,45,30,'#8ccaff',green,'#0fd174'));
      path('M13 48H34L61 93H24C7 93 -2 77 7 59Z',gradient(30,69,57,82,blue,'#578bff','#b3affc'));
      const band=path('M76 30L94 61C102 76 92 93 76 93H61L50 74Z',gradient(55,69,92,82,'#ffcf00','#ffed38'));
      light(band,89,75-35*t,24,'#fff7a68a');
    } else if (name==='Gemini') {
      path('M48 3Q50 -1 52 3Q62 38 97 48Q101 50 97 52Q62 62 52 97Q50 101 48 97Q38 62 3 52Q-1 50 3 48Q38 38 48 3Z',
        gradient(16,72,70,22,green,'#ade338',blue,blue,'#f23047'));
      const p=new Path2D('M48 3Q50 -1 52 3Q62 38 97 48Q101 50 97 52Q62 62 52 97Q50 101 48 97Q38 62 3 52Q-1 50 3 48Q38 38 48 3Z');
      light(p,12,50,36,'#ffdb09');light(p,50,93,35,green);light(p,47,5+t*30,40,red);
    } else if (name==='Docs') {
      const sheet=path('M26 2H52L85 35V88Q85 98 75 98H26Q15 98 15 87V13Q15 2 26 2Z',blue);
      light(sheet,43+28*t,94,40,'#c7abff');defocus(t*2.5);
      path('M52 2V25Q52 31 58 31H80Z','#87c3fe');
      line('M36 62H64M36 77H54',6.5);
    } else if (name==='Home') {
      path('M42 9Q50 1 58 9L88 39Q91 42 91 47V78Q91 88 81 88H19Q9 88 9 78V47Q9 42 12 39ZM50 28L28 50V69H72V50Z',spectrum(50,52,.07));
    } else if (name==='Calendar') {
      box(15,3,70,40,13,'#bce7ff');
      const face=path('M21 11H79Q93 11 91 27L89 52L92 81Q93 94 79 94H21Q7 94 8 81L11 52L9 27Q7 11 21 11Z',gradient(50,8,50,94,'#999aff','#60a0ff',blue));
      light(face,51+t*32,8,44,'#d5adffaa');
      c.textBaseline='middle';c.textAlign='center';c.fillStyle=white;c.font='500 57px Arial, sans-serif';c.fillText('31',50,56,57);
    } else if (name==='Sheets') {
      box(1,21,80,57,10,'#0eaf54');
      const face=box(10,14,89,71,11,green);light(face,18+40*t,55,52,'#88baff');
      line('M44 64H88 M79 41V74',7.6);
    } else if (name==='Meet') {
      path('M71 32L91 19Q99 14 99 24V77Q99 86 91 81L71 68Z','#ffb600');
      const cam=box(1,7,74,86,13,yellow);light(cam,73-27*t,50,43,'#ffa7e2');light(cam,17,77,23,'#fffef4');box(10,69,17,17,9,white);
    } else if (name==='Slides') {
      c.save(); c.translate(50,50);c.rotate(-.16);box(-42,-44,84,88,13,gradient(-30,0,0,46,'#ffe21a','#ff9eb7'));c.restore();
      const face=box(1,11,98,76,11,'#ffcb05');light(face,48-t*16,87,56,'#fff96a');line('M55 30H80V69H19V30H45',8,'#fffef6');
    } else if (name==='Chat') {
      box(5,12,90,47,24,'#06c456');
      path('M30 23H70A29 29 0 0 1 70 81H50L28 95Q23 98 23 92V80A29 29 0 0 1 30 23Z',gradient(50,22,50,56,'#9acfff','#48da97',green));
      line(`M31 50 C38 ${63-9*t} 62 ${63-9*t} 69 50`,6.6);
    } else if (name==='Play') {
      box(4+9*t,26,38,48,14,'#d6ddff');box(14+6*t,13,53,74,16,'#b3beff');
      const face=box(26,4,65,92,20,'#7866f7');light(face,26,52,48,'#79c2ff');
      path('M48 42Q48 35 54 38L69 46Q74 50 69 54L54 62Q48 65 48 58Z',white);
    } else if (name==='Fit') {
      path('M42 9Q47 11 43 16L29 40L52 15C72 -4 97 8 99 26Q69 29 38 80Q36 84 32 80L9 56C-13 30 9 -5 42 9Z',gradient(32,49,94,9,blue,'#368fff',green,'#ffef16'));
      path('M99 24Q104 40 91 54L55 91Q48 97 41 91Q39 89 42 84Q71 29 99 24Z',gradient(45,89,97,36,'#f84590',red,'#ffdc0a'));
    } else if (name==='Photos') {
      c.translate(50,50);c.rotate(t*.45);
      for (const [a,b] of [[red,'#ff57b3'],[blue,'#c1b4ff'],['#00c361','#91d7fa'],['#ffcf00','#ffec33']]) {
        path('M0 0V-46Q0 -50 4 -49A24.6 24.6 0 0 1 0 0Z',gradient(14,-34,4,0,a,b));c.rotate(Math.PI/2);
      }
    } else if (name==='Keep') {
      const bulb=box(12,2,76,77,38,gradient(50,2,50,74,'#ffc700','#fff647'));
      light(bulb,50,66-t*18,28,'#f97fda');box(40,60,20,15,8,white);
      path('M32 74H68V80A18 18 0 0 1 32 80Z','#f0a800');
    } else if (name==='Wallet') {
      [green,yellow,red].forEach((color,i)=>box(9,14+i*(10+3*t),82,47,15,color));
      const front=path('M9 44L60 56Q72 59 80 52L91 44V70Q91 86 75 86H25Q9 86 9 70Z',blue);light(front,73,46,37,'#be91ff');
    }
    c.restore();
  }
  return {notes,draw};
})();
