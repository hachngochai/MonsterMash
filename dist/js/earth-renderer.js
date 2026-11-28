/* Native cubic Earth art. Models are articulated from bevelled blocks, not
 * image slices. Every paint function is deterministic and never owns combat. */
(function(root){'use strict';
 const MM=root.MM=root.MM||{},TAU=Math.PI*2,F=438,W=960,H=540;
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
 const palettes={KOR:{dark:'#244853',body:'#79b1a8',light:'#d9ede5',edge:'#173b47',gold:'#b2cfdd',eye:'#d5fcff',accent:'#8dd3df'},CHN:{dark:'#163b3b',body:'#539080',light:'#a4c8a4',edge:'#102c30',gold:'#d8bd73',eye:'#deffca',accent:'#72b9aa'},VNM:{dark:'#3c4d37',body:'#9a9e56',light:'#d0cb83',edge:'#1e3430',gold:'#d9ad59',eye:'#fff2bd',accent:'#83ba85'}};
 const materials={crab:['#946e46','#d9b16f','#493e2e'],fish:['#4e7e8b','#b8d0c1','#2b4f61'],koi:['#b5c0ab','#e8ddbd','#80594c'],firefly:['#4b6655','#9eae72','#253d35'],beetle:['#607955','#b4bd82','#314732'],scarab:['#8c8070','#c4c4a7','#4b554b'],moth:['#8a8973','#d7d0ae','#4c5f57'],bat:['#625c69','#a397a2','#3c3949'],snake:['#5c7d61','#b0bd7d','#314c3e'],stoneSnake:['#7f8d8b','#c0c8b8','#434f50'],mud:['#806852','#b89e72','#4b4434'],treant:['#7d6446','#b7a077','#453d2b'],tree:['#6b553c','#ab8a59','#3c3428'],wisp:['#b0c1ba','#e1e6cb','#6b8e89'],shadow:['#3c3b4f','#786c8d','#252f3d'],water:['#4d9eaa','#a7d6ce','#2c646c'],wind:['#89b0a0','#ced9bd','#567c71'],sprout:['#6a9150','#b1cc83','#3a6039'],teaSprout:['#73965c','#bfd694','#3b653c'],goat:['#8b8774','#d0c5aa','#514f43'],eagle:['#8a7862','#d4c4a1','#484a3f'],bird:['#998553','#d4c887','#52634b'],crane:['#d8dbca','#f0ecd4','#5d7b78'],phoenix:['#b17b49','#edc56f','#664a35'],golem:['#7b8681','#b9bdb0','#424d4b'],guardian:['#748b80','#bdc6ab','#40564f'],terrace:['#7d8c76','#bac3a0','#485c4e'],turtle:['#638375','#adb78c','#364f43'],riverOtter:['#866e54','#c9b99b','#4b453a'],drum:['#a78b50','#dfc589','#615c3d'],stoneBell:['#73877c','#c3bb8b','#3d554a']};
 const resolve=e=>MM.EarthConfig?.getEnemy?.(e)||MM.EarthConfig?.enemies?.[e?.archetype||e?.type]||MM.EarthConfig?.bosses?.[e?.archetype||e?.type];
 const country=g=>MM.EarthConfig?.getCountry?.(g.level?.countryId||g.level?.id)||MM.CountryRegistry?.forLevel?.(g.level?.id);
 const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 function poly(c,pts,fill,stroke,width=1){if(!pts.length)return;c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}}
 function line(c,pts,color,width=2){c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.lineWidth=width;c.strokeStyle=color;c.stroke();}
 function block(c,x,y,w,h,fill,top,side,edge='#172c2c',bevel=3){
  bevel=Math.min(Math.max(bevel,Math.min(w,h)*.11),Math.min(w,h)*.3);
  const depth=w>15&&h>12?Math.min(5,Math.min(w,h)*.16):1.5;
  poly(c,[[x,y],[x+depth,y-depth],[x+w+depth,y-depth],[x+w,y]],top||'#b4c49b',edge,.7);
  poly(c,[[x+w,y],[x+w+depth,y-depth],[x+w+depth,y+h-depth],[x+w,y+h]],side||'#233d32',edge,.7);
  rect(c,x,y,w,h,edge);rect(c,x+1,y+1,w-2,h-2,fill);
  if(w>5&&h>5){poly(c,[[x+1,y+1],[x+w-1,y+1],[x+w-bevel,y+bevel],[x+bevel,y+bevel]],top||'#ffffff48');poly(c,[[x+w-1,y+1],[x+w-1,y+h-1],[x+w-bevel,y+h-bevel],[x+w-bevel,y+bevel]],side||'#00000056');poly(c,[[x+1,y+1],[x+bevel,y+bevel],[x+bevel,y+h-bevel],[x+1,y+h-1]],'#ffffff12');rect(c,x+2,y+h-3,w-4,1,'#00000049');if(w>19&&h>18){rect(c,x+bevel+2,y+bevel+2,Math.min(9,w*.19),1,top||'#ffffff38');rect(c,x+w-bevel-5,y+h-bevel-3,3,2,side||'#00000030');}}
 }
 function glow(c,x,y,r,color){const gr=c.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,color);gr.addColorStop(1,'#00000000');c.fillStyle=gr;c.fillRect(x-r,y-r,r*2,r*2);}
 function eye(c,x,y,p,size=4){rect(c,x-1,y-1,size+2,size+2,p.edge);rect(c,x,y,size,size,p.eye);rect(c,x+size*.6,y,size*.4,size,p.dark);}
 function limb(c,x,y,w,h,angle,p,metal=false){c.save();c.translate(x,y);c.rotate(angle);block(c,-w/2,0,w,h,metal?p.light:p.body,null,null,p.edge);block(c,-w*.7,h-5,w*1.55,8,p.dark,p.light,null,p.edge,2);c.restore();}
 function wing(c,x,y,side,flap,p,size=1){c.save();c.translate(x,y);c.scale(-side*size,size);c.rotate(flap);poly(c,[[0,0],[-7,-27],[-37,-43],[-60,-25],[-50,-14],[-34,-22],[-25,-4],[-10,7]],p.dark,p.edge,2);for(let i=0;i<4;i++)poly(c,[[-10-i*10,-13-i*4],[-19-i*10,-31-i*2],[-29-i*8,-21-i*2],[-20-i*8,-4-i*2]],i%2?p.light:p.body,p.edge,1);line(c,[[-3,-3],[-15,-27],[-38,-35]],p.gold,2);c.restore();}
 function horn(c,x,y,side,p){poly(c,[[x,y],[x+side*4,y-9],[x+side*13,y-16],[x+side*21,y-33],[x+side*19,y-9],[x+side*9,y+4]],p.light,p.edge,2);line(c,[[x+side*5,y-4],[x+side*15,y-10]],p.gold,2);}
 function leaf(c,x,y,size,color,angle=0){c.save();c.translate(x,y);c.rotate(angle);poly(c,[[0,0],[size*.45,-size*.45],[size,-size*.3],[size*.7,size*.15]],color);line(c,[[0,0],[size*.85,-size*.22]],'#315d46',1);c.restore();}
 function joints(c,t,p,wide=1){for(const side of [-1,1])limb(c,side*20*wide,-27,13,24,Math.sin(t+side)*.3,p);}
 function quad(c,t,p,kind='buffalo'){
  if(kind==='riverOtter'){
   c.save();c.translate(-49,-26);c.rotate(Math.sin(t)*.11);poly(c,[[3,-13],[-25,-7],[-48,7],[-16,14],[8,7]],p.dark,p.edge,2);poly(c,[[-10,-4],[-36,7],[-15,8],[2,1]],p.body);c.restore();
   for(const [i,x]of [-27,27].entries())for(const side of [-1,1]){c.save();c.translate(x+side*4,-18);c.rotate(Math.sin(t*1.7+i*Math.PI+side)*.23);block(c,-6,0,12,12,p.dark,p.light,null,p.edge);poly(c,[[-8,10],[8,10],[15,17],[4,19],[-8,16]],p.body,p.edge,1);for(let toe=0;toe<3;toe++)rect(c,1+toe*4,14,2,3,p.light);c.restore();}
   poly(c,[[-52,-27],[-48,-53],[-29,-64],[25,-64],[41,-47],[38,-23],[-14,-17]],p.body,p.edge,2);poly(c,[[-38,-42],[-5,-46],[28,-40],[26,-22],[-10,-20]],p.light,p.dark,1);block(c,23,-66,35,34,p.body,p.light,p.dark,p.edge);block(c,47,-51,24,16,p.light,p.body,p.dark,p.edge);block(c,65,-50,7,7,p.dark,p.light,null,p.edge,1);block(c,26,-75,12,15,p.dark,p.body,null,p.edge);block(c,48,-73,10,12,p.dark,p.body,null,p.edge);eye(c,48,-60,p,5);line(c,[[53,-41],[76,-43]],p.edge,1);line(c,[[52,-39],[73,-35]],p.edge,1);for(let i=0;i<7;i++)rect(c,-39+i*10,-53+(i%3)*3,5,2,p.light);return;
  }
  if(kind==='bambooRat'){
   c.save();c.translate(-39,-21);c.rotate(Math.sin(t)*.2);line(c,[[0,0],[-20,9],[-37,5],[-46,17]],'#9f9373',5);c.restore();
   for(const [i,x]of [-27,22].entries())limb(c,x,-20,12,19,Math.sin(t*1.7+i*Math.PI)*.2,{...p,body:'#8c775b',dark:'#604e3b'});
   poly(c,[[-45,-21],[-46,-48],[-29,-70],[9,-73],[30,-62],[39,-29],[18,-14],[-22,-14]],'#8b765c',p.edge,2);block(c,-35,-58,47,31,'#a38b65','#c2b08a','#715d42',p.edge);block(c,17,-67,37,35,'#9e8966','#c6b991','#6f6149',p.edge);block(c,14,-88,18,25,'#765c49','#ad9170','#544733',p.edge);block(c,42,-84,17,24,'#765c49','#ad9170','#544733',p.edge);block(c,19,-82,8,13,'#b1a18b');block(c,47,-78,7,12,'#b1a18b');block(c,43,-46,25,18,'#bbab85','#d2c5a6','#7c7056',p.edge);block(c,59,-40,9,7,p.dark);block(c,48,-28,6,12,'#ece1bc',p.light,p.dark,p.edge,1);block(c,55,-28,6,12,'#ece1bc',p.light,p.dark,p.edge,1);eye(c,41,-57,p,5);for(let i=0;i<6;i++)line(c,[[-28+i*7,-52],[-25+i*7,-34]],'#776247',1);return;
  }
  if(kind==='cloudLion'){
   for(const [i,x]of [-28,26].entries())for(const side of [-1,1])limb(c,x+side*3,-30,14,28,Math.sin(t*1.8+i*Math.PI+side)*.2,{...p,body:'#8b9a83',dark:'#3e665c'});
   block(c,-46,-66,79,42,'#78967d','#bfd0a5','#3c6758',p.edge);poly(c,[[-37,-66],[-18,-79],[10,-76],[30,-65]],'#a8b996',p.edge,2);for(let i=0;i<11;i++){const a=i*TAU/11;const x=30+Math.cos(a)*27,y=-65+Math.sin(a)*30;c.save();c.translate(x,y);c.rotate(a+.3);block(c,-12,-10,23,19,i%2?p.gold:p.dark,p.light,p.body,p.edge);c.restore();}
   block(c,18,-87,43,40,p.body,p.light,p.dark,p.edge);block(c,39,-64,31,23,p.light,p.gold,p.dark,p.edge);block(c,62,-60,9,8,p.dark);eye(c,43,-76,p,6);poly(c,[[22,-87],[19,-105],[35,-92]],p.light,p.edge);poly(c,[[49,-87],[60,-104],[62,-82]],p.light,p.edge);for(let i=0;i<3;i++)poly(c,[[22+i*11,-47],[24+i*10,-29],[35+i*10,-46]],p.gold,p.edge,1);line(c,[[-45,-52],[-66,-64],[-72,-41]],p.dark,5);block(c,-79,-43,15,17,p.gold,p.light,p.dark,p.edge);return;
  }
  if(kind==='panda'){
   const ivory='#dddcc6',cream='#f0ead4',black='#243a3a';for(const [i,x]of [-24,21].entries())limb(c,x,-28,21,26,Math.sin(t*1.7+i*Math.PI)*.15,{...p,body:black,dark:'#172d2c',light:'#637e70'});
   poly(c,[[-43,-24],[-45,-63],[-34,-87],[10,-92],[32,-71],[32,-32],[17,-20],[-24,-18]],ivory,p.edge,2);block(c,-40,-73,24,44,black,'#607c6e','#142e2b',p.edge);block(c,13,-76,25,47,black,'#607c6e','#142e2b',p.edge);block(c,-19,-66,34,39,ivory,cream,'#a3aa92',p.edge);for(let i=0;i<3;i++)rect(c,-14+i*10,-41,5,3,'#babca4');
   block(c,-18,-118,20,25,black,'#577363','#152a28',p.edge);block(c,43,-115,19,23,black,'#577363','#152a28',p.edge);
   poly(c,[[-11,-100],[0,-109],[45,-108],[59,-95],[59,-66],[45,-52],[2,-55],[-11,-70]],ivory,p.edge,2);poly(c,[[0,-103],[44,-104],[52,-95],[9,-96]],cream);poly(c,[[3,-92],[13,-93],[22,-79],[15,-68],[1,-75]],black,p.edge,1);poly(c,[[33,-93],[46,-94],[52,-80],[43,-69],[32,-77]],black,p.edge,1);eye(c,10,-84,p,5);eye(c,40,-85,p,5);
   block(c,15,-72,34,20,cream,ivory,'#a3aa92',p.edge);block(c,27,-71,13,7,black,'#5c7868','#142b2b',p.edge);line(c,[[32,-65],[32,-58],[24,-57]],black,2);
   for(const x of [-32,15])for(let i=0;i<3;i++)rect(c,x+i*6,-4,3,3,cream);block(c,-28,-87,46,13,p.accent,p.light,p.dark,p.edge);return;
  }
  const panda=kind==='panda',otter=kind==='riverOtter',lion=kind==='cloudLion',rat=kind==='bambooRat';
  const body=panda?'#e5e0c9':rat?'#987c61':otter?'#7c8672':p.body,dark=panda?'#243e3c':p.dark;
  for(const [i,x]of [-29,21].entries())for(const side of [-1,1]){const a=Math.sin(t*1.7+i*Math.PI+side*.65)*.22;limb(c,x+side*3,-32,rat?10:14,30,a,{...p,body:side<0?dark:body},true);}
  block(c,-45,-70,77,42,body,p.light,dark,p.edge,5);block(c,19,-82,38,42,body,p.light,dark,p.edge,4);
  block(c,43,-61,21,21,dark,p.light,null,p.edge,3);eye(c,42,-70,p,5);rect(c,54,-53,4,3,p.edge);line(c,[[45,-44],[60,-44]],p.edge,2);
  // Shoulder/hip plates and split hooves make the four-legged weight and
  // joints readable even at ordinary-enemy scale.
  for(const x of [-31,20]){block(c,x-5,-60,18,23,panda?dark:body,p.light,dark,p.edge);rect(c,x-5,-2,7,2,p.light);rect(c,x+3,-2,7,2,p.light);}
  for(let i=0;i<6;i++)rect(c,-35+i*9,-55-(i%2)*5,5,2,panda?'#c7c5ae':p.light);
  if(panda){block(c,23,-91,13,15,dark,null,null,p.edge);block(c,46,-91,12,15,dark,null,null,p.edge);block(c,35,-75,15,14,dark);eye(c,40,-71,p,4);block(c,-28,-72,16,44,dark);block(c,-17,-81,33,16,p.accent,p.light,null,p.edge);for(let i=0;i<3;i++){block(c,-13+i*9,-77,7,12,p.gold,p.light,p.dark,p.edge,1);rect(c,-11+i*9,-74,2,4,p.dark);}rect(c,58,-52,3,4,'#101d20');rect(c,51,-47,10,2,'#c6b9a0');}
  else if(lion){for(let i=0;i<9;i++){const a=i*TAU/9;block(c,27+Math.cos(a)*19,-65+Math.sin(a)*22,15,15,i%2?p.gold:p.dark,null,null,p.edge);}block(c,36,-74,27,27,p.body,p.light,null,p.edge);eye(c,48,-67,p);}
  else if(rat){block(c,28,-94,10,16,p.body);block(c,46,-93,11,16,p.body);block(c,58,-55,5,12,p.light);}
  else if(!otter){horn(c,24,-79,-1,p);horn(c,50,-78,1,p);block(c,-21,-74,40,19,p.gold,p.light,p.dark,p.edge);for(let i=0;i<3;i++)block(c,-15+i*11,-68,7,7,p.dark,p.gold,null,p.edge,1);poly(c,[[25,-74],[50,-75],[54,-55],[34,-50]],p.gold,p.edge,2);line(c,[[32,-67],[43,-65],[45,-57]],p.light,2);rect(c,51,-55,4,3,p.edge);}
  if(kind==='buffalo'){poly(c,[[15,-76],[25,-91],[56,-91],[68,-75],[64,-48],[48,-39],[23,-47]],p.body,p.edge,2);poly(c,[[25,-85],[51,-86],[55,-66],[31,-62]],p.gold,p.edge,1);block(c,40,-64,37,24,p.dark,p.light,p.body,p.edge,4);block(c,44,-61,29,13,p.body,p.light,p.dark,p.edge,3);rect(c,50,-56,5,4,p.edge);rect(c,65,-56,5,4,p.edge);eye(c,52,-77,p,6);horn(c,25,-87,-1,p);horn(c,56,-85,1,p);line(c,[[47,-43],[69,-43]],p.edge,2);}
  c.save();c.translate(-43,-53);c.rotate(Math.sin(t*.8)*.2);if(otter)poly(c,[[0,-4],[-27,5],[-38,14],[-8,11]],p.dark,p.edge,2);else{line(c,[[0,0],[-12,4],[-19,21]],dark,5);block(c,-24,18,10,11,dark);}c.restore();
 }
 function snake(c,t,p,stone=false){for(let i=7;i>=0;i--){const x=-43+i*11,y=-15-Math.sin(i*.6+t)*8;block(c,x,y,17,15,stone?(i%2?p.light:p.body):p.body,p.light,p.dark,p.edge,3);if(i%2===0)poly(c,[[x+4,y],[x+8,y-8],[x+12,y]],p.gold,p.edge);}block(c,31,-35,32,25,p.dark,p.light,p.body,p.edge);eye(c,49,-28,p);line(c,[[61,-17],[72,-17],[77,-21]],'#d78d72',2);}
 function bird(c,t,p,shape){const phoenix=shape==='phoenix',crane=shape==='crane',bat=shape==='bat',kite=shape==='dragonKite';
  const flap=Math.sin(t*2.5)*.28;wing(c,-7,-50,-1,flap,p,crane?1.1:.8);wing(c,12,-50,1,-flap,p,crane?1.1:.8);
  if(kite){poly(c,[[-18,-82],[28,-95],[59,-51],[26,-20],[-16,-35]],p.body,p.edge,3);for(let i=0;i<5;i++)block(c,-29-i*7,-28+i*6,11,9,i%2?p.gold:p.accent,null,null,p.edge);eye(c,34,-66,p);return;}
  if(crane){block(c,-9,-48,30,26,p.light,p.body,null,p.edge);block(c,11,-87,13,44,p.light,p.body,null,p.edge);block(c,13,-95,27,22,p.light,p.body,null,p.edge);rect(c,21,-96,10,5,'#b56350');poly(c,[[39,-86],[58,-82],[39,-78]],p.gold,p.edge);eye(c,28,-89,p,3);line(c,[[-3,-24],[-9,0]],p.dark,3);line(c,[[12,-24],[18,0]],p.dark,3);return;}
  block(c,-15,-64,37,38,p.body,p.light,p.dark,p.edge);block(c,6,-81,31,26,bat?p.dark:p.light,p.light,p.dark,p.edge);eye(c,24,-73,p);
  if(bat){poly(c,[[8,-80],[10,-100],[20,-81]],p.body,p.edge);poly(c,[[23,-80],[34,-99],[33,-78]],p.body,p.edge);}
  else{poly(c,[[36,-71],[53,-64],[35,-61]],p.gold,p.edge);for(let i=0;i<3;i++)poly(c,[[-10+i*8,-29],[-31+i*10,-2],[-5+i*9,-10]],phoenix?p.gold:p.body,p.edge,1);}
  if(phoenix)for(let i=0;i<4;i++)poly(c,[[-8+i*7,-76],[-16+i*7,-98-(i%2)*7],[3+i*7,-79]],p.gold,p.edge);
 }
 function bug(c,t,p,shape){const fly=shape==='firefly'||shape==='moth',scarab=shape==='scarab';
  for(let i=0;i<3;i++)for(const side of [-1,1])line(c,[[side*14,-25-i*8],[side*(30+i*3),-12-i*10+Math.sin(t+i+side)*4]],p.dark,5);
  if(fly){wing(c,-5,-40,-1,Math.sin(t*7)*.22,p,.65);wing(c,5,-40,1,-Math.sin(t*7)*.22,p,.65);}
  poly(c,[[-25,-16],[-29,-43],[-16,-64],[11,-66],[29,-44],[24,-16]],scarab?p.gold:p.body,p.edge,2);line(c,[[0,-63],[0,-17]],p.dark,3);for(let i=0;i<3;i++){block(c,-21,-45+i*10,15,6,p.light);block(c,7,-45+i*10,15,6,p.dark);}
  block(c,-12,-75,26,20,p.dark,p.light,null,p.edge);eye(c,4,-70,p,4);for(const side of [-1,1])line(c,[[side*7,-73],[side*15,-91],[side*26,-94]],p.body,3);
  if(shape==='firefly'){glow(c,0,-20,27,'#e7f0a447');block(c,-12,-32,26,18,p.gold,'#fff5b7',p.body,p.edge);}
  if(shape==='beetle')poly(c,[[8,-71],[12,-99],[22,-109],[23,-88]],p.light,p.edge,2);
 }
 function golem(c,t,p,shape){const treant=['treant','tree'].includes(shape),terrace=shape==='terrace';
  joints(c,t,p,1);block(c,-30,-80,60,55,p.body,p.light,p.dark,p.edge,5);block(c,-22,-110,44,34,p.dark,p.light,p.body,p.edge);eye(c,-12,-99,p,5);eye(c,9,-99,p,5);
  for(const side of [-1,1]){limb(c,side*34,-74,18,43,Math.sin(t+side)*.2,p);block(c,side*39-12,-37,24,24,p.dark,p.light,null,p.edge);}
  if(treant){for(let i=0;i<5;i++)line(c,[[-23+i*11,-72],[-18+i*10,-42]],p.dark,2);for(const side of [-1,1]){poly(c,[[side*13,-103],[side*22,-133],[side*35,-142],[side*30,-118]],p.dark,p.edge,2);for(let i=0;i<3;i++)leaf(c,side*(17+i*7),-120-i*8,shape==='tree'?32:20,p.accent,side<0?2.5:-.5);}if(shape==='tree')for(let i=0;i<4;i++)block(c,-35+i*20,-119-(i%2)*13,28,25,p.body,p.light,p.dark,p.edge);}
  else if(terrace){for(let i=0;i<3;i++)block(c,-35-i*2,-79+i*17,70+i*4,13,i%2?p.light:p.body,p.gold,p.dark,p.edge);}
  else for(let i=0;i<3;i++)block(c,-19+i*14,-68,10,16,p.gold,p.light,null,p.edge,2);
  if(shape==='guardian'){block(c,28,-75,26,43,p.gold,p.light,p.dark,p.edge);block(c,33,-68,16,28,p.dark,p.gold,null,p.edge);block(c,-4,-127,8,20,p.gold,p.light,null,p.edge);}
 }
 function floatingShape(c,t,p,shape){const wave=Math.sin(t*1.4)*3;
  if(shape==='scroll'){block(c,-31,-85,63,65,p.light,'#f0e1ac',p.body,p.edge);for(const x of [-36,29])block(c,x,-89,10,77,p.gold,p.light,p.dark,p.edge);for(let i=0;i<4;i++)line(c,[[-18,-70+i*12],[8+(i%2)*10,-70+i*12]],p.dark,3);return;}
  if(shape==='lantern'){block(c,-8,-100,16,12,p.dark,p.light,null,p.edge);block(c,-30,-84,60,54,p.body,p.light,p.dark,p.edge);for(let i=0;i<4;i++)rect(c,-23+i*15,-80,5,46,p.gold);poly(c,[[-23,-29],[23,-29],[17,-20],[-17,-20]],p.dark,p.edge,2);line(c,[[0,-20],[0,0]],p.gold,3);eye(c,-13,-63,p);eye(c,10,-63,p);return;}
  if(shape==='drum'){poly(c,[[-31,-66],[-19,-80],[23,-80],[35,-66],[34,-28],[24,-17],[-22,-17],[-33,-28]],p.body,p.edge,2);poly(c,[[-30,-67],[-18,-75],[22,-75],[31,-65],[21,-56],[-20,-56]],p.gold,p.edge,2);poly(c,[[-18,-67],[-9,-72],[14,-72],[22,-66],[13,-60],[-10,-60]],p.dark,p.light,1);for(let i=0;i<4;i++){rect(c,-25+i*15,-51,5,25,p.gold);block(c,-26+i*15,-46,6,6,p.dark,p.gold,null,p.edge,1);}block(c,-31,-27,63,8,p.gold,p.light,p.dark,p.edge);for(const side of [-1,1]){limb(c,side*30,-44,7,30,side*(.75+Math.sin(t)*.12),p);block(c,side*40-7,-25,13,11,p.light,p.gold,p.dark,p.edge);}return;}
  if(shape==='stoneBell'){block(c,-9,-106,18,17,p.gold,p.light,p.dark,p.edge);block(c,-3,-102,6,10,p.dark);poly(c,[[-14,-87],[15,-87],[23,-72],[26,-45],[36,-27],[-37,-27],[-27,-45],[-23,-72]],p.dark,p.edge,2);poly(c,[[-13,-83],[4,-83],[11,-34],[-27,-34],[-20,-49],[-18,-70]],p.body);poly(c,[[6,-82],[14,-81],[20,-69],[22,-47],[29,-34],[15,-34]],p.light);for(let row=0;row<3;row++)for(let i=0;i<3;i++)block(c,-15+i*12,-73+row*13,5,6,p.gold,p.light,p.dark,p.edge,1);block(c,-39,-29,78,10,p.gold,p.light,p.dark,p.edge);block(c,-30,-20,61,9,p.dark,p.body,null,p.edge);line(c,[[0,-24],[0,-5]],p.gold,5);block(c,-5,-9,10,9,p.light,p.gold,p.dark,p.edge);return;}
  if(shape==='crystal'){for(let i=0;i<5;i++){const x=(i-2)*14,y=-38-Math.abs(i-2)*-3;poly(c,[[x-8,y],[x-11,y-33],[x,y-58],[x+11,y-27],[x+7,y+7]],i%2?p.light:p.accent,p.edge,2);line(c,[[x,y-51],[x+3,y]],p.gold,1);}eye(c,-7,-41,p);return;}
  if(shape==='wind'){for(let i=0;i<5;i++){const x=Math.sin(t+i*.7)*10,y=-18-i*13+wave;block(c,x-27+i*3,y,54-i*6,8,i%2?p.body:p.light,null,p.dark,p.edge,2);rect(c,x+16,y-4,14,4,p.light);}eye(c,-8,-58,p);eye(c,9,-58,p);return;}
  if(shape==='water'){poly(c,[[-26,-22],[-30,-47],[-9,-75],[4,-105],[18,-71],[31,-47],[22,-17]],p.body,p.edge,2);poly(c,[[-21,-24],[-22,-49],[-2,-78],[0,-30]],p.light);for(let i=0;i<3;i++)block(c,-27+i*19,-15+Math.sin(t+i)*3,17,9,p.dark,p.light,null,p.edge);eye(c,-6,-47,p);eye(c,10,-47,p);return;}
  if(shape==='wisp'){poly(c,[[-25,-54],[-18,-80],[0,-92],[21,-72],[27,-46],[6,-35],[16,-15],[-7,-19],[-20,-40]],p.light,p.edge,2);poly(c,[[-18,-60],[-5,-75],[13,-68],[18,-50],[0,-41]],p.body);eye(c,-5,-61,p);for(let i=0;i<3;i++)block(c,-25+i*22,-9-Math.sin(t+i)*7,5,6,p.accent);return;}
  if(shape==='shadow'){poly(c,[[-24,-5],[-20,-61],[-9,-91],[13,-98],[27,-65],[23,-7],[12,-19],[0,-3],[-9,-18]],p.dark,p.edge,2);poly(c,[[-9,-77],[3,-84],[19,-76],[19,-57],[-7,-56]],p.body);eye(c,-1,-70,{...p,eye:'#d8b4eb'});eye(c,12,-70,{...p,eye:'#d8b4eb'});for(let i=0;i<4;i++)rect(c,-19+i*12,-44+i%2*10,5,15,'#7c729552');return;}
  if(shape==='sprout'||shape==='teaSprout'){block(c,-11,-59,22,45,p.dark,p.body,null,p.edge);for(let i=0;i<3;i++){leaf(c,0,-51-i*17,32,p.accent,-.6);leaf(c,-2,-43-i*16,30,p.body,2.6);}block(c,-20,-25,40,22,p.body,p.light,p.dark,p.edge);if(shape==='teaSprout'){for(let i=0;i<4;i++)leaf(c,-8+i*5,-75,24,p.light,-2+i*.6);block(c,-24,-17,48,13,p.gold,p.light,p.dark,p.edge);}eye(c,4,-18,p);return;}
  block(c,-32,-48,64,42,p.body,p.light,p.dark,p.edge);eye(c,12,-34,p);
 }
 function model(c,t,p,shape,e){
  switch(shape){
   case 'tiger':quad(c,t,{...p,body:'#d9dfcf',light:'#f2f1df',dark:'#71828b'},'cloudLion');for(let i=0;i<5;i++)line(c,[[-30+i*10,-65],[-23+i*10,-43]],'#334657',3);break;
   case 'buffalo':case 'panda':case 'riverOtter':case 'cloudLion':case 'bambooRat':quad(c,t,p,shape);break;
   case 'snake':case 'stoneSnake':snake(c,t,p,shape==='stoneSnake');break;
   case 'bird':case 'eagle':case 'phoenix':case 'crane':case 'bat':case 'dragonKite':bird(c,t,p,shape);break;
   case 'beetle':case 'scarab':case 'firefly':case 'moth':bug(c,t,p,shape);break;
   case 'golem':case 'guardian':case 'tree':case 'treant':case 'terrace':golem(c,t,p,shape);break;
   case 'crab':{for(let i=0;i<4;i++)for(const side of [-1,1]){const yy=-18-i*5,xx=side*(37+i*5),lift=Math.sin(t+i+side)*3;line(c,[[side*23,yy],[xx,yy+4],[side*(48+i*6),-3+lift]],p.edge,6);line(c,[[side*23,yy],[xx,yy+4],[side*(48+i*6),-3+lift]],p.body,3);}poly(c,[[-33,-19],[-38,-39],[-23,-53],[21,-53],[36,-38],[32,-19]],p.dark,p.edge,2);block(c,-30,-45,60,25,p.body,p.light,p.dark,p.edge);for(let i=0;i<3;i++)block(c,-22+i*16,-43,13,16,p.light,p.gold,p.dark,p.edge,2);for(const side of [-1,1]){c.save();c.translate(side*29,-36);c.rotate(side*(.18+Math.sin(t)*.12));line(c,[[0,0],[side*10,-16],[side*23,-20]],p.edge,10);line(c,[[0,0],[side*10,-16],[side*23,-20]],p.body,6);c.translate(side*23,-20);c.scale(side,1);poly(c,[[-4,5],[-9,-7],[-7,-23],[0,-34],[6,-32],[3,-18],[10,-15],[17,-24],[24,-23],[23,-7],[11,7]],p.gold,p.edge,2);poly(c,[[0,-27],[0,-14],[9,-8],[17,-16],[17,-10],[9,0],[-2,-6],[-4,-18]],p.light);c.restore();}for(const side of [-1,1]){block(c,side*14-3,-60,6,17,p.dark,p.light,null,p.edge,1);block(c,side*14-6,-65,12,10,p.body,p.light,p.dark,p.edge,1);eye(c,side*14-2,-63,p,4);}break;}
   case 'fish':case 'koi':{c.save();c.rotate(Math.sin(t)*.07);poly(c,[[-45,-40],[-66,-61],[-61,-18],[-39,-28]],p.dark,p.edge,2);block(c,-43,-57,76,40,shape==='koi'?p.light:p.body,p.light,p.dark,p.edge);block(c,22,-50,29,26,p.dark,p.light,null,p.edge);poly(c,[[-12,-57],[-4,-77],[15,-57]],p.gold,p.edge);poly(c,[[-9,-18],[-1,-2],[16,-18]],p.body,p.edge);eye(c,32,-44,p);for(let i=0;i<4;i++)line(c,[[-31+i*11,-48],[-28+i*11,-27]],p.dark,2);c.restore();break;}
   case 'turtle':{for(const x of [-32,27])limb(c,x,-23,16,22,Math.sin(t+x)*.12,p);poly(c,[[-47,-27],[-42,-60],[-19,-79],[19,-79],[41,-56],[46,-26]],p.dark,p.edge,2);for(let row=0;row<2;row++)for(let i=0;i<3;i++)block(c,-34+i*23+row*3,-63+row*19,20,17,i%2?p.body:p.light,p.light,p.dark,p.edge);block(c,36,-43,28,25,p.body,p.light,p.dark,p.edge);eye(c,54,-37,p);break;}
   case 'goat':{quad(c,t,p,'goat');poly(c,[[46,-42],[43,-25],[56,-44]],p.light,p.edge);break;}
   case 'mud':{for(let i=0;i<5;i++)block(c,-40+i*16,-17-Math.sin(t+i)*3,19,18,p.dark,p.body,null,p.edge);block(c,-34,-48,68,34,p.body,p.light,p.dark,p.edge);block(c,-21,-66,43,22,p.body,p.light,p.dark,p.edge);eye(c,-12,-54,p);eye(c,9,-54,p);break;}
   default:floatingShape(c,t,p,shape);
  }
 }
 function variantDetails(c,t,p,d,e){
  const stage=1+Math.floor((d.variant||0)/10),shape=d.shape,spell=d.ability;
  // Variants change appendages as well as their behaviour. Forest winds carry
  // a leaf mantle; mountain winds orbit broken stone. Bronze birds have long
  // carved tail blades while storm birds carry a forked lightning crest.
  if(shape==='wind'){
   if(stage===2){for(let i=0;i<5;i++)leaf(c,-29+i*12,-40-i%2*16,22,p.accent,Math.sin(t+i)*.15-.4);}
   else if(stage>=4){for(let i=0;i<4;i++)block(c,-39+i*24,-95-Math.sin(t+i)*5,14,17,p.dark,p.light,p.body,p.edge);}
  }
  if(shape==='snake'&&stage===2){for(let i=0;i<3;i++)poly(c,[[35,-33],[23-i*12,-56-i*3],[42,-37]],p.light,p.edge,1);line(c,[[60,-24],[74,-32],[82,-31]],p.accent,2);}
  if(shape==='stoneSnake'){for(let i=0;i<5;i++)poly(c,[[-37+i*16,-17],[-31+i*16,-29],[-21+i*16,-17],[-29+i*16,-8]],p.dark,p.light,1);poly(c,[[36,-34],[40,-52],[54,-50],[63,-33]],p.light,p.edge,2);}
  if(['bird','eagle'].includes(shape)){
   if(stage>=5){poly(c,[[12,-81],[8,-104],[23,-94],[20,-116],[34,-83]],p.gold,p.edge,2);for(const side of [-1,1])poly(c,[[side*29,-52],[side*68,-62],[side*53,-37]],p.light,p.edge,1);}
   else if(stage===4){for(let i=0;i<4;i++)poly(c,[[-10+i*7,-31],[-35+i*13,3],[-15+i*8,-2]],p.gold,p.edge,1);block(c,7,-87,34,8,p.gold,p.light,p.dark,p.edge);}
   if(shape==='eagle'){poly(c,[[29,-72],[52,-67],[46,-60],[33,-63]],p.gold,p.edge,1);block(c,0,-85,15,11,p.dark,p.light,null,p.edge);}
  }
  if(shape==='golem'&&stage===5){for(const [x,y]of [[-35,-75],[25,-77],[-21,-106],[9,-107]])poly(c,[[x,y],[x+7,y-13],[x+15,y-4],[x+10,y+8]],p.accent,p.edge,2);}
  if(shape==='guardian'){
   if(stage===3){for(const x of [-18,0,18])block(c,x-5,-128-Math.abs(x)*.3,12,17,p.light,p.gold,p.dark,p.edge);}
   else if(stage>=5){poly(c,[[-25,-103],[-35,-118],[-31,-136],[-16,-112]],p.gold,p.edge,2);poly(c,[[18,-110],[34,-131],[40,-115],[25,-101]],p.gold,p.edge,2);}
  }
  if(shape==='tree'&&stage===4){for(let i=0;i<5;i++)poly(c,[[-27+i*12,-51],[-36+i*14,-66],[-20+i*12,-60]],p.gold,p.edge,1);}
  if(shape==='crystal'&&stage===5){for(let i=0;i<3;i++)block(c,-35+i*30,-86-Math.sin(t+i)*5,8,12,p.dark,p.light,null,p.edge);}
  if(shape==='phoenix'&&stage===5){for(let i=0;i<3;i++)poly(c,[[-25+i*16,-41],[-45+i*18,-65],[-32+i*17,-83],[-14+i*13,-47]],p.light,p.edge,1);}
  if(e.boss){
   if(shape==='buffalo'){for(const side of [-1,1]){block(c,side<0?-38:17,-56,20,27,p.gold,p.light,p.dark,p.edge);for(let i=0;i<3;i++)rect(c,(side<0?-35:20)+i*5,-50,3,15,p.dark);}for(let i=0;i<4;i++)poly(c,[[-26+i*13,-71],[-20+i*13,-90],[-12+i*13,-71]],p.gold,p.edge,2);}
   if(shape==='panda'){for(let i=0;i<3;i++)block(c,-18+i*15,-99-(i%2)*12,12,24,p.gold,p.light,p.dark,p.edge);for(const side of [-1,1]){block(c,side<0?-40:19,-55,19,25,p.accent,p.light,p.dark,p.edge);poly(c,[[side*32,-57],[side*51,-83],[side*41,-45]],p.light,p.edge,2);}}
  }
 }
 const naturalBounds={crab:[140,83],fish:[150,88],firefly:[145,109],snake:[128,47],mud:[88,73],treant:[113,146],beetle:[110,112],bat:[144,112],wisp:[67,97],sprout:[83,112],wind:[95,110],goat:[132,120],eagle:[154,117],scarab:[110,105],stoneSnake:[130,57],guardian:[110,143],bird:[144,105],drum:[99,91],golem:[110,115],phoenix:[144,122],water:[75,110],tree:[123,147],shadow:[63,106],crystal:[86,109],buffalo:[144,119],panda:[140,124],turtle:[144,87],crane:[162,106],moth:[145,109],lantern:[77,105],scroll:[85,94],terrace:[110,118],riverOtter:[140,89],bambooRat:[140,105],cloudLion:[145,110],dragonKite:[141,107],stoneBell:[88,108],koi:[150,88],teaSprout:[88,112]};
 function drawEnemy(c,g,e,time=0){if(!g.level?.earth)return false;const d=resolve(e);if(!d)return false;if(MM.EarthArt?.draw(c,g,e,time))return true;
  if(d.prototype&&MM.EarthPrototypeCreatureArt?.draw(c,g,e,d,time))return true;
  const moving=g.settings?.effects!==false&&!g.settings?.reducedMotion,t=moving?(Number.isFinite(e.earthClock)?e.earthClock:time):0,p0=palettes[d.countryId||g.level.countryId]||palettes.VNM;
  const p={...p0},material=materials[d.shape];if(material){[p.body,p.light,p.dark]=material;}if(d.prototype){Object.assign(p,prototypeEnemyPalette(d));}else if(e.boss){p.body=d.shape==='buffalo'?'#b5983e':'#79a489';p.light=d.shape==='buffalo'?'#f0d989':'#dbdfc1';p.gold='#eac972';}
  const tell=e.earthState==='tell',dash=e.earthState==='dash',phase=e.earthPhase||1,warning=tell?Math.sin(clamp(e.castProgress||0)*Math.PI)*.09:0;
  const stride=moving?(e.earthState==='rest'?.3:1)*(e.boss?1.3:2):0;
  const bounds=naturalBounds[d.shape]||[135,120];c.save();c.globalAlpha*=e.phase==='warning'?.5:1;c.fillStyle='#122b2838';c.beginPath();c.ellipse(e.x,e.y+2,Math.max(4,(e.w||70)*.43),Math.max(2,(e.h||80)*.045),0,0,TAU);c.fill();c.translate(e.x,e.y);c.scale((e.w||70)/bounds[0],(e.h||80)/bounds[1]);c.scale(e.dir<0?-1:1,1);
  c.globalAlpha*=e.earthState==='ambush'?.65:1;c.translate(0,-Math.abs(Math.sin(t*stride))*1.5);c.rotate(tell?-.04-warning:dash?.07:0);
  if(e.boss&&phase>1){glow(c,0,-65,78,'#9c60d22a');for(let i=0;i<7;i++){const a=i*TAU/7+(moving?t*.3:0);block(c,Math.cos(a)*68-3,-64+Math.sin(a)*45,6,8,'#a88cce',null,null,p.edge,1);}}
  model(c,t*stride,p,d.shape||'guardian',e);variantDetails(c,t*stride,p,d,e);
  if(e.earthWard>0&&d.prototype){drawPrototypeWard(c,t,p,e.earthWard);}else if(e.earthWard>0){c.strokeStyle='#e7d995';c.lineWidth=3;c.strokeRect(-56,-115,119,111);for(let i=0;i<4;i++)block(c,-58+i*38,-118,8,8,p.gold,p.light,null,p.edge,1);}
  if(e.hit>0){c.globalAlpha=.3;rect(c,-40,-83,80,55,'#fff2cc');}
  c.restore();return true;
 }
 function bamboo(c,x,base,height,index,p){const w=11+(index%3)*2;block(c,x,base-height,w,height,p.body,p.light,p.dark,p.edge);for(let y=base-height+17;y<base;y+=32){block(c,x-2,y,w+4,5,p.light,null,p.dark,p.edge,1);leaf(c,x+w*.5,y,22+(index%3)*7,p.body,index%2?.2:2.7);}}
 function mountain(c,x,y,w,h,color,lit){const steps=8,pts=[[x,y],[x,y-h*.15]];for(let i=0;i<steps;i++){const f=i/steps;pts.push([x+w*f*.5,y-h*(.15+f*.85)],[x+w*(f+.125)*.5,y-h*(.15+f*.85)]);}pts.push([x+w*.62,y-h],[x+w*.62,y-h*.82],[x+w*.75,y-h*.82],[x+w*.75,y-h*.55],[x+w*.88,y-h*.55],[x+w,y-h*.23],[x+w,y]);poly(c,pts,color);poly(c,[[x+w*.5,y-h],[x+w*.62,y-h],[x+w*.62,y-h*.82],[x+w*.75,y-h*.82],[x+w*.75,y-h*.55],[x+w*.88,y-h*.55],[x+w*.7,y]],lit);}
 function cloud(c,x,y,w,alpha){c.save();c.globalAlpha=alpha;rect(c,x,y,w,11,'#e4ebce');rect(c,x+w*.12,y-8,w*.62,8,'#e4ebce');rect(c,x+w*.3,y-14,w*.34,7,'#e4ebce');c.restore();}
 function ground(c,p,scene,t){rect(c,0,F,960,102,p.dark);block(c,0,F,960,13,p.body,p.light,p.dark,p.edge,3);for(let row=0;row<3;row++)for(let i=0;i<16;i++){const x=i*64-(row%2?27:0),y=F+17+row*29;block(c,x,y,61,26,row%2?'#38463b':'#425145','#6c70504a','#152c2a',p.edge,3);if((i+row)%3===0){rect(c,x+10,y+9,12,3,p.body);rect(c,x+34,y+17,9,2,p.body);}}if(scene==='delta'||scene==='river')for(let i=0;i<3;i++){const x=95+i*300;rect(c,x,F+3,45,8,'#76ac9b');rect(c,x+7,F+5,18,2,'#d5e2bd');}}
 const prototypeTerrain = {
  ice:     ['#243e67','#abcfe2','#7893b2','#4e6c91','#344e6a','#c9e6ed','#86a9bd','#263f58','#a4d7ee'],
  desert:  ['#62414a','#e9b47d','#b68066','#915b50','#6e4741','#c19468','#89664c','#493b37','#ffcb89'],
  volcano: ['#322b48','#cf8066','#a96566','#6b464b','#453637','#a16f57','#665047','#302c32','#f7ac75'],
  coast:   ['#23586f','#9ccdc8','#6aadb1','#417886','#244d57','#9ab09a','#6b8f81','#2b4447','#bef1d8'],
  marsh:   ['#2a5152','#b9ccb3','#83a798','#527c66','#2f5b50','#8ea67d','#657c60','#2c413d','#d4e3ad'],
  forest:  ['#263f47','#a8bda0','#75967d','#416666','#294b43','#8e9b69','#597254','#263b36','#e0e2a2'],
  ruins:   ['#38485d','#c3c4b3','#919b9a','#657784','#414e5c','#a6a38a','#787e70','#333f46','#e6d7a4'],
  grass:   ['#3c5e6c','#c8d5ae','#9ba985','#718960','#4b694e','#a6a47c','#6f7e5c','#394940','#f0dda5'],
  mountain:['#364d67','#b5c6ce','#8f9faf','#596f88','#394d64','#a59788','#727a80','#33424e','#d9e0cd'],
  cave:    ['#18263d','#6d8b94','#556b7d','#394c68','#273b53','#829786','#506d68','#253b4b','#b7e3db']
 };
 const sceneMatchers = [
  ['ice', /snow|ice|glaci|frost|frozen|tundra|subarctic|polar/],
  ['volcano', /lava|caldera|volcanic|ember|obsidian|fire-wind/],
  ['cave', /cave|cavern|grotto|cenote|underground/],
  ['desert', /desert|dune|oasis|canyon|salt flat|crater|wadi|badlands|arid/],
  ['ruins', /court|garden|temple|tower|citadel|fortress|village|terrace|mosaic|city|stone gate|ruin|harbour|harbor/],
  ['marsh', /marsh|mangrove|estuary|wetland|delta|swamp|waterfall|floodplain|reed|river|lake|pond|reservoir|lagoon/],
  ['coast', /coast|reef|shore|island|beach|fjord|gulf|ocean|tidal|islet|atoll|pearl bank|archipelago|cliff/],
  ['forest', /forest|woodland|grove|canopy|rhododendron|pine|oak|cedar|spruce|acacia|jungle|wood|fern/],
  ['mountain', /hill|ridge|upland|highland|karst|peak|alpine|plateau|mount|gorge|basalt|andes|rock|pass/],
  ['grass', /plains?|steppe|meadow|savanna|grass|field|prairie|pampas|heath|moor/]
 ];
 const continentScene = {Asia:'mountain',Africa:'desert',Europe:'forest',NorthAmerica:'grass',SouthAmerica:'marsh',Oceania:'coast'};
 const prototypeScenes = new WeakMap();
 function sceneHash(text){
  let hash=2166136261;
  for(let i=0;i<text.length;i++)hash=Math.imul(hash^text.charCodeAt(i),16777619);
  return hash>>>0;
 }
 const prototypeEnemyPalettes=new WeakMap();
 const materialHue=[
  [/ice|frost|snow|glaci|blue|azure|lapis|sapphire|turquoise|schist/,192],
  [/lava|rust|copper|red|brick|clay|terracotta|ochre/,19],
  [/basalt|slate|obsidian|iron|black/,218],
  [/wood|cedar|pine|grass|moss|jade|reed|bamboo|cork/,95],
  [/pearl|coral|salt|chalk|alabaster|porcelain|marble/,178],
  [/lime|sand|gold|bronze|silt|stone/,42]
 ];
 function prototypeEnemyPalette(design){
  const cached=prototypeEnemyPalettes.get(design);
  if(cached)return cached;
  const material=String(design.material||'').toLowerCase();
  const seed=sceneHash(design.countryId+'|'+material);
  const hue=((materialHue.find(([pattern])=>pattern.test(material))?.[1]??seed%360)+(seed%29)-14+360)%360;
  const boss=design.role==='boss', roleHue=(hue+(boss?0:sceneHash(design.id||'')%17-8)+360)%360;
  const paint=(offset,s,l)=>'hsl('+((roleHue+offset+360)%360)+' '+s+'% '+l+'%)';
  const palette={
   dark:paint(0,24,25),body:paint(0,boss?49:32,boss?51:46),
   light:paint(13,44,74),edge:paint(-15,26,15),
   gold:paint(53,58,63),eye:paint(61,79,88),accent:paint(43,51,59)
  };
  prototypeEnemyPalettes.set(design,palette);
  return palette;
 }
 function seeded(seed){
  let state=seed;
  return ()=>{
   state=(Math.imul(state,1664525)+1013904223)>>>0;
   return state/4294967296;
  };
 }
 function drawPrototypeWard(c,time,palette,duration){
  c.save();
  c.translate(0,-60);
  c.scale(1.05,1.12);
  c.globalAlpha*=Math.min(.8,duration*2);
  c.lineWidth=2;
  c.strokeStyle=palette.accent;
  c.beginPath();
  c.arc(0,0,63,0,TAU);
  c.stroke();
  c.lineWidth=3;
  c.strokeStyle=palette.eye;
  for(let i=0;i<3;i++){
   const angle=i*TAU/3+time*.56;
   c.beginPath();
   c.arc(0,0,66,angle,angle+.85);
   c.stroke();
  }
  c.restore();
 }
 function sceneTheme(level,co){
  const concept=String(level.prototypeScene||level.biome||'').toLowerCase();
  const terrain=sceneMatchers.find(([,pattern])=>pattern.test(concept))?.[0]||continentScene[co?.continent]||'grass';
  const seed=sceneHash([level.id,level.countryId,concept,level.material].join('|'));
  const sight=['coast','marsh'].includes(terrain)?'water':terrain;
  const monument=!!level.boss||/sanctuary|arch|temple|gateway|court|crown|fortress/.test(concept);
  return {terrain,sight,seed,monument,colours:prototypeTerrain[terrain],pine:/pine|fir|cedar|spruce|conifer/.test(concept)};
 }
 function ridgeLine(c,random,baseline,height,colour,highlight,style,flat){
  const ridge=[];
  for(let i=-1;i<=10;i++){
   const x=i*110+(random()-.5)*50;
   const y=baseline-height*(.24+random()*.72);
   const upper=flat?y+height*.27:y;
   if(flat){ridge.push([x-32,upper+height*.2],[x-8,upper],[x+56,upper+height*.05]);}
   else{ridge.push([x,upper],[x+32,upper+height*.30]);}
  }
  poly(c,[[-180,baseline],...ridge,[1120,baseline]],colour);
  for(let i=0;i<ridge.length-2;i+=flat?3:2){
   const [x,y]=ridge[i], [nx,ny]=ridge[i+1], [ex,ey]=ridge[i+2];
   const edge=baseline-(baseline-y)*(.06+random()*.25);
   poly(c,[[x,y],[nx,ny],[ex,ey],[nx+37,edge],[x+7,edge]],highlight);
   if(style==='ice'&&height>100){
    const snowY=y+height*.25;
    poly(c,[[x,y],[nx,ny],[nx+11,snowY],[x+11,snowY-4],[x-6,snowY+1]],'#e4f1f0a5');
   }
  }
 }
 function treeGroup(c,random,scene,back,near,light){
  const pines=scene.pine||scene.terrain==='ice'||scene.terrain==='mountain';
  const count=scene.terrain==='forest'?17:9;
  for(let i=0;i<count;i++){
   const edge=scene.terrain==='forest'?960:380;
   const x=scene.terrain==='forest'?i*58+random()*34:(i%2===0?0:960-edge)+random()*edge;
   const y=(scene.sight==='water'?369:416)+(random()-.5)*26;
   const h=(scene.terrain==='forest'?88:31)+random()*(scene.terrain==='forest'?108:55);
   const width=h*(pines?.24:.3);
   const far=i%3!==0;
   const dark=far?back:near;
   poly(c,[[x-h*.06,y],[x+3,y-h*.74],[x+h*.043,y-h*.72],[x+h*.055,y]],near);
   if(pines){
    for(let j=0;j<4;j++){
     const top=y-h+j*h*.15;
     const spread=width*(.45+j*.19);
     poly(c,[[x,top],[x-spread,top+h*.39],[x+spread,top+h*.34]],dark);
     poly(c,[[x,top],[x+spread*.7,top+h*.30],[x+spread*.08,top+h*.23]],light);
    }
   }else{
    poly(c,[[x-h*.38,y-h*.55],[x-h*.27,y-h*.84],[x-h*.02,y-h],[x+h*.26,y-h*.92],[x+h*.4,y-h*.72],[x+h*.26,y-h*.49]],dark);
    poly(c,[[x-h*.27,y-h*.84],[x-h*.02,y-h],[x+h*.26,y-h*.92],[x+h*.13,y-h*.69],[x-h*.15,y-h*.7]],light);
    line(c,[[x,y-h*.36],[x-h*.14,y-h*.68],[x-h*.22,y-h*.73]],near,1.4);
   }
  }
 }
 function waterside(c,random,colours,scene){
  const y=scene.terrain==='coast'?321:352;
  const water=c.createLinearGradient(0,y,0,F);
  water.addColorStop(0,colours[2]);
  water.addColorStop(1,colours[4]);
  rect(c,0,y,W,F-y,water);
  for(let i=0;i<27;i++){
   const x=random()*W,point=y+7+random()*(F-y-17),length=(random()*80+8)*(point-y)/(F-y);
   line(c,[[x,point],[x+length,point]],i%3?'#f3fff143':'#c9efdc7d',i%4===0?1.7:.7);
  }
  if(scene.terrain==='coast'){
   poly(c,[[-35,F],[0,364],[48,343],[112,363],[158,388],[227,398],[247,F]],colours[4]);
   poly(c,[[730,F],[764,405],[830,386],[893,368],[967,359],[1000,F]],colours[3]);
   line(c,[[145,416],[245,413],[341,420],[422,415],[523,421],[656,415],[761,421]],'#f2ffe296',1.2);
  }else{
   for(let i=0;i<3;i++){
    const x=i*390-30,y=398+(i%2)*16;
    poly(c,[[x-115,F],[x-65,y+6],[x+12,y+4],[x+58,y],[x+126,y+7],[x+139,F]],colours[4]);
    for(let j=0;j<11;j++){
     const base=x-55+random()*175;
     line(c,[[base,y+10],[base+random()*9-6,y-3-random()*16]],j%3?colours[5]:colours[8],1.8);
    }
   }
  }
 }
 function monument(c,random,scene){
  const [, , distant,middle,near,surface,stone,shade,light]=scene.colours;
  const centre=415+random()*130,base=413,w=(scene.seed%3)*17+62,h=scene.monument?104:75;
  const alt=scene.seed%3;
  if(alt===0){
   for(const side of [-1,1]){
    const x=centre+side*w;
    poly(c,[[x-16,base],[x-11,base-h+13],[x+10,base-h],[x+17,base]],stone);
    poly(c,[[x+10,base-h],[x+23,base-h+11],[x+23,base],[x+17,base]],near);
    for(let i=0;i<4;i++)line(c,[[x-12+i,base-18-i*20],[x+13,base-23-i*20]],middle,1.1);
   }
   poly(c,[[centre-w-19,base-h+14],[centre-w+17,base-h-12],[centre+w-17,base-h-12],[centre+w+22,base-h+12],[centre+w+5,base-h+18],[centre-w-6,base-h+18]],near);
   line(c,[[centre-w-14,base-h+10],[centre-w+18,base-h-10],[centre+w-18,base-h-10],[centre+w+16,base-h+10]],light,2);
  }else if(alt===1){
   const points=[[centre-w,base],[centre-w*.85,base-h*.7],[centre-w*.45,base-h],[centre+w*.25,base-h*1.1],[centre+w*.72,base-h*.64],[centre+w,base]];
   line(c,points,shade,15);
   line(c,points,stone,10);
   line(c,points,light,1.4);
   for(let i=0;i<points.length-1;i++){
    const [x,y]=points[i],[nx,ny]=points[i+1];
    line(c,[[x+(nx-x)*.45-3,y+(ny-y)*.45-5],[x+(nx-x)*.45+4,y+(ny-y)*.45+6]],middle,2);
   }
  }else{
   for(let j=0;j<6;j++){
    const stepW=w-j*8,point=base-j*h/7;
    poly(c,[[centre-stepW,point],[centre-stepW+11,point-13],[centre+stepW-8,point-13],[centre+stepW,point]],j%2?stone:near);
    line(c,[[centre-stepW+11,point-13],[centre+stepW-8,point-13]],j%2?light:surface,.9);
   }
   poly(c,[[centre-14,base-h*.79],[centre-13,base-h-12],[centre,base-h-23],[centre+12,base-h-11],[centre+14,base-h*.79]],distant,shade,2);
  }
  for(const side of [-1,1]){
   const x=centre+side*(w+34+random()*22);
   poly(c,[[x-19,base],[x-8,base-22],[x+2,base-29],[x+13,base-19],[x+19,base]],near);
   line(c,[[x-8,base-22],[x+2,base-29],[x+13,base-19]],surface,1.2);
  }
 }
 function prototypeFloor(c,random,colours){
  const [, , , , ,surface,stone,shade,light]=colours;
  rect(c,0,F-8,W,8,stone);
  line(c,[[0,F-5],[960,F-5]],surface,3);
  const base=c.createLinearGradient(0,F,0,H);
  base.addColorStop(0,stone);
  base.addColorStop(1,shade);
  rect(c,0,F,W,H-F,base);
  for(let i=-1;i<18;i++){
   const x=i*58+random()*8;
   const root=x+14+random()*17;
   const top=F+9+random()*9;
   poly(c,[[x,F+1],[x+50,F+1],[root+36,top],[root+9,H],[root-15,H]],i%2?stone:shade);
   line(c,[[x,F+2],[root,top],[root-5,F+39],[root-15,H]],shade,1.2);
   line(c,[[x+2,F+2],[x+46,F+2]],light,.95);
   line(c,[[x+4,F+13],[x+17,F+10],[x+28,F+16]],surface,1.1);
   if(i%3===0)poly(c,[[root+1,top+9],[root+15,top+5],[root+19,top+23],[root-1,top+29]],'#151c262f');
  }
  const fade=c.createLinearGradient(0,F+24,0,H);
  fade.addColorStop(0,'#111a2400');
  fade.addColorStop(1,'#121e2f64');
  rect(c,0,F+24,W,H-F-24,fade);
 }
 function paintPrototypeScene(c,scene){
  const random=seeded(scene.seed),colours=scene.colours;
  const [zenith,horizon,far,back,near,,,shade,light]=colours;
  const sky=c.createLinearGradient(0,0,0,F);
  sky.addColorStop(0,zenith);
  sky.addColorStop(.84,horizon);
  sky.addColorStop(1,far);
  rect(c,0,0,W,H,sky);
  const cave=scene.terrain==='cave';
  const desert=scene.terrain==='desert';
  const low=['grass','marsh','coast'].includes(scene.terrain);
  const land=scene.sight==='water'?351:426;
  if(!cave){
   const sunX=170+random()*560,sunY=62+random()*66;
   const sunGlow=c.createRadialGradient(sunX,sunY,7,sunX,sunY,105);
   sunGlow.addColorStop(0,light+'a0');
   sunGlow.addColorStop(1,light+'00');
   rect(c,sunX-105,sunY-105,210,210,sunGlow);
   c.fillStyle=light;
   c.beginPath();
   c.arc(sunX,sunY,21+random()*20,0,TAU);
   c.fill();
   for(let i=0;i<7;i++){
    const x=random()*W,y=50+random()*245,w=84+random()*170;
    poly(c,[[x-w,y+11],[x-w*.5,y+3],[x-w*.27,y-3],[x+w*.23,y],[x+w,y+11],[x+w*.6,y+15],[x-w*.4,y+15]],'#e9efdd27');
   }
  }
  const plains=scene.terrain==='grass';
  ridgeLine(c,random,land-51,plains?77:low?114:203,far,'#e7ebd633',scene.terrain,desert||plains);
  ridgeLine(c,random,land-18,plains?53:low?116:185,back,'#dae7d41f',scene.terrain,desert||plains);
  ridgeLine(c,random,land+15,plains?32:low?75:136,near,'#f1e6cd17',scene.terrain,desert||plains);
  if(scene.sight==='water')waterside(c,random,colours,scene);
  if(['forest','marsh','grass'].includes(scene.terrain)||scene.pine)treeGroup(c,random,scene,back,near,'#f4f6cb27');
  if(scene.monument||scene.terrain==='ruins')monument(c,random,scene);
  if(cave){
   for(let i=-1;i<14;i++){
    const x=i*75,depth=36+random()*120;
    poly(c,[[x-34,0],[x+78,0],[x+51,depth*.5],[x+23,depth],[x+3,depth*.35]],shade);
    poly(c,[[x+22,depth],[x+78,0],[x+51,depth*.5]],near);
   }
   for(let i=0;i<9;i++){
    const x=40+i*105+(random()-.5)*45,y=390+(random()-.5)*60,h=9+random()*27;
    const glowAt=c.createRadialGradient(x,y-h*.7,2,x,y-h*.7,h*1.54);
    glowAt.addColorStop(0,light+'55');
    glowAt.addColorStop(1,light+'00');
    rect(c,x-2*h,y-2.5*h,4*h,4*h,glowAt);
    poly(c,[[x-h*.35,y],[x-h*.37,y-h*.72],[x+h*.12,y-h],[x+h*.38,y-h*.54],[x+h*.2,y]],far);
    poly(c,[[x+h*.1,y-h],[x+h*.35,y-h*.55],[x+h*.11,y-h*.12]],light);
   }
  }
  const haze=c.createLinearGradient(0,285,0,432);
  haze.addColorStop(0,'#cfdcd200');
  haze.addColorStop(.65,'#dfe8ce31');
  haze.addColorStop(1,'#dfe8ce00');
  rect(c,0,285,W,147,haze);
  for(let i=0;i<29;i++){
   const x=i*36+random()*20,h=5+random()*19;
   if(i%3===0){
    poly(c,[[x-14,F],[x-10,F-h*.5],[x+4,F-h],[x+19,F-h*.52],[x+24,F]],shade);
    poly(c,[[x-10,F-h*.5],[x+4,F-h],[x+19,F-h*.52],[x+5,F-h*.36]],back);
   }else if(!['cave','ice','volcano','desert'].includes(scene.terrain)){
    for(let j=0;j<3;j++)line(c,[[x+j*3,F],[x+j*2+h*(j-1)*.29,F-h+j*3]],near,1.6);
   }
  }
  prototypeFloor(c,random,colours);
 }
 function drawPrototypeBackground(c,g,time){
  const level=g.level;
  let entry=prototypeScenes.get(level);
  if(!entry){
   const scene=sceneTheme(level,country(g));
   const canvas=root.document?.createElement?.('canvas');
   if(canvas){
    canvas.width=W;
    canvas.height=H;
    const context=canvas.getContext('2d');
    if(context)paintPrototypeScene(context,scene);
    entry={scene,canvas:context?canvas:null};
   }else entry={scene,canvas:null};
   prototypeScenes.set(level,entry);
  }
  const {scene,canvas}=entry;
  c.save();
  if(canvas)c.drawImage(canvas,0,0);
  else paintPrototypeScene(c,scene);
  const t=g.settings?.effects!==false&&!g.settings?.reducedMotion&&Number.isFinite(time)?time:0;
  c.fillStyle=scene.colours[8];
  for(let i=0;i<13;i++){
   const x=((scene.seed%421+i*107+t*(2+i%3))%(W+25))-12;
   const y=101+(scene.seed%127+i*37)%255+Math.sin(t*.56+i)*8;
   c.globalAlpha=.11+(Math.sin(t*.8+i)+1)*.07;
   c.beginPath();
   c.arc(x,y,i%4===0?1.45:.73,0,TAU);
   c.fill();
  }
  c.restore();
  return true;
 }

 function drawBackground(c,g,time=0){if(!g.level?.earth)return false;if(MM.EarthScenery?.draw(c,g,time))return true;
  if(g.level.prototype===true){
   if(MM.EarthScenography?.draw(c,g,time))return true;
   return drawPrototypeBackground(c,g,time);
  }const co=country(g),id=co?.countryId||g.level.countryId||'VNM',p=palettes[id]||palettes.VNM,stage=((g.level.id-(co?.firstMap||g.level.id))%5+5)%5;
  const scene=g.level.earthScene||g.level.biome||(['river','bamboo','karst','courtyard','sanctuary'][stage]),sceneIndex=['delta','river'].includes(scene)?0:scene==='bamboo'?1:scene==='karst'?2:3,moving=g.settings?.effects!==false&&!g.settings?.reducedMotion,t=moving&&Number.isFinite(time)?time:0;
  c.save();const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,stage>2?'#1b4446':'#65958e');sky.addColorStop(.65,stage>2?'#759780':'#b3c5a0');sky.addColorStop(1,'#d6d0a0');rect(c,0,0,W,H,sky);
  // Far landscape is assembled from stair-stepped geological silhouettes.
  rect(c,720,52,62,62,'#e2ce9357');rect(c,730,42,42,10,'#e2ce9357');
  for(let i=0;i<6;i++){const x=i*210-90;mountain(c,x,365,255,175+(i*41%80),'#638c83','#81a293');}
  for(let i=0;i<5;i++)cloud(c,(i*241+Math.sin(t*.04+i)*12)%1100-80,70+i%3*37,170,.13);
  if(scene==='terraces'){
   for(let layer=0;layer<5;layer++){const yy=246+layer*39;poly(c,[[0,yy+8],[180,yy-12],[520,yy-18],[780,yy+5],[960,yy-5],[960,yy+23],[0,yy+35]],layer%2?'#66845e':'#8ba06b');line(c,[[0,yy+34],[180,yy+14],[520,yy+8],[780,yy+30],[960,yy+20]],'#d0c48d',5);for(let i=0;i<16;i++)rect(c,i*67+layer*11,yy+17-Math.sin(i*.4)*7,28,2,'#b3c792');}
  }else if(sceneIndex===0){
   rect(c,0,338,W,100,'#4e8c8a');for(let row=0;row<4;row++)for(let i=0;i<8;i++){const x=i*145+row*21;rect(c,x,350+row*20,75+(i%2)*20,2,'#b8d5b171');}
   for(let row=0;row<3;row++){poly(c,[[0,365+row*25],[600,350+row*25],[960,375+row*18],[960,397+row*14],[0,386+row*22]],row%2?'#78874a':'#93a75d');for(let i=0;i<60;i++){const x=i*17+(row%2)*7,y=365+row*25+Math.sin(i*.12)*8;rect(c,x,y,2,7,'#d5c578');rect(c,x-2,y+3,5,2,'#9aae63');}}
   if(id==='CHN'){for(let i=0;i<4;i++)bamboo(c,25+i*20,428,150+i%2*35,i,p);}
  }else if(sceneIndex===1){
   for(let layer=0;layer<2;layer++)for(let i=0;i<13;i++){const x=i*87+layer*32,height=210+(i*47%120);c.save();c.globalAlpha=layer?.85:.3;bamboo(c,x,438-layer*5,height,i,p);c.restore();}
   for(let i=0;i<6;i++)poly(c,[[130+i*170,0],[180+i*170,0],[470+i*170,438],[430+i*170,438]],'#e0deb012');
  }else if(sceneIndex===2){
   for(let i=0;i<5;i++)mountain(c,i*223-55,435,185,220+i*23%120,'#42685e','#709182');
   for(let i=0;i<5;i++)cloud(c,i*235-90+Math.sin(t*.06+i)*7,235+i%2*48,260,.25);
   line(c,[[50,368],[230,389],[440,376],[650,394],[880,359]],'#483f33',8);for(let i=0;i<22;i++){const x=40+i*42;block(c,x,378+Math.sin(i*.3)*8,34,8,'#8d8260','#b6b28a',p.dark,p.edge);line(c,[[x+10,379],[x+10,338]],'#68624c',3);}
  }else{
   for(let i=0;i<9;i++){const x=30+i*117,h=140+(i%3)*38;block(c,x,438-h,43,h,'#66765a','#aeb48a','#3c5446',p.edge,5);block(c,x-6,426-h,56,16,p.gold,p.light,p.dark,p.edge);for(let j=0;j<3;j++)block(c,x+13,448-h+j*35,16,13,p.dark,p.gold,null,p.edge,2);}
   const roofColor=id==='CHN'?'#415b4b':'#6f6942';poly(c,[[225,223],[298,181],[670,181],[741,223],[696,220],[643,202],[327,202],[274,220]],roofColor,p.edge,3);rect(c,313,202,334,14,p.gold);block(c,430,255,102,145,p.dark,p.light,p.body,p.edge);for(let i=0;i<4;i++){block(c,448+i*20,266,12,12,p.gold,p.light,null,p.edge,2);rect(c,451+i*20,284,6,55,'#8c9a69');}
   if(stage===4){glow(c,480,310,160,'#af7ad52e');for(let i=0;i<8;i++){const x=120+i*104;rect(c,x,414,24,5,'#9fa882');rect(c,x+8,407,8,20,'#9fa882');}}
  }
  for(let i=0;i<4;i++){const x=i<2?i*35:875+(i-2)*38;bamboo(c,x,438,110+(i%2)*28,i,p);}
  ground(c,p,scene,t);c.restore();return true;
 }

 function moonEffect(c,z,t,front){const x=z.x||0,y=z.y||F,w=Math.max(1,z.w||100),h=Math.max(1,z.h||100),warn=z.warning>0,age=z.elapsed||0;
  if(warn){if(front)return;c.save();const progress=clamp(1-z.warning/Math.max(.001,z.initialWarning||1));c.globalAlpha=.35+.4*progress;c.strokeStyle='#b4eaff';c.lineWidth=1.5;c.beginPath();c.ellipse(x,y-2,w*.5,8,0,0,TAU);c.stroke();for(let i=0;i<7;i++){const xx=x-w*.45+i*w*.15;c.beginPath();c.moveTo(xx-4,y-5);c.lineTo(xx,y-13);c.lineTo(xx+4,y-5);c.stroke();}c.restore();return;}
  if(!front){if(z.type==='moon-seal'){c.save();c.strokeStyle='#a3d8e799';c.lineWidth=1.4;c.beginPath();c.ellipse(x,y-2,w*.5,9,0,0,TAU);c.stroke();c.restore();}return;}
  c.save();const fade=clamp(z.life/(z.type==='moon-seal'?.5:.24));c.globalAlpha=fade;
  if(z.type==='porcelain-rake'){c.translate(x,y-h*.52);c.scale(z.dir||1,1);c.rotate(-.2);const sweep=clamp(age/.25);for(let trail=3;trail>=0;trail--){c.globalAlpha=fade*(1-trail*.2)*.72;for(let claw=0;claw<3;claw++){const yy=-h*.28+claw*h*.22+trail*3;c.lineWidth=claw===1?4.3:3;c.strokeStyle=trail?'#75bacc':'#f3fff5';c.beginPath();c.moveTo(-w*.44+trail*3,yy+h*.35);c.quadraticCurveTo(w*(sweep*.4-.1),yy-h*.55,w*.46,yy-h*.1);c.stroke();}}for(let i=0;i<5;i++){c.globalAlpha=fade*.65;c.fillStyle='#c8edff';const xx=-w*.2+i*w*.14+age*38,yy=-h*.4+Math.sin(i*2.7)*h*.22;c.beginPath();c.arc(xx,yy,1.3,0,TAU);c.fill();}}
  else{c.translate(x,y);c.globalCompositeOperation='screen';const glow=c.createLinearGradient(0,-h,0,0);glow.addColorStop(0,'#b9eaff00');glow.addColorStop(.3,'#8ec9ec33');glow.addColorStop(.86,'#d9ffffa8');glow.addColorStop(1,'#6bb4d700');c.fillStyle=glow;c.beginPath();c.moveTo(-w*.48,0);c.quadraticCurveTo(-w*.18,-h*.45,-w*.22,-h);c.lineTo(w*.22,-h);c.quadraticCurveTo(w*.18,-h*.45,w*.48,0);c.fill();for(let i=0;i<3;i++){c.strokeStyle=i?'#94dbe58c':'#efffff';c.lineWidth=i?1.5:2.7;c.beginPath();c.ellipse(0,-h*(.1+i*.26)-age*18,w*(.42-i*.08),7+i*3,Math.sin(age*3+i)*.15,0,TAU);c.stroke();}c.strokeStyle='#effff4';c.lineWidth=3;c.beginPath();c.arc(0,-h*.74,18,-1.15,1.8);c.stroke();for(let i=0;i<8;i++){c.globalAlpha=fade*(.2+i%3*.2);c.fillStyle='#b8eaff';c.beginPath();c.arc(Math.sin(i*2.3+age)*w*.38,-((i*31+age*90)%h),1.5+i%2,0,TAU);c.fill();}}
  c.restore();
 }
 function drawHazard(c,z,t,front){if(['porcelain-rake','moon-seal'].includes(z.type))return moonEffect(c,z,t,front);const warn=z.warning>0,x=z.x||0,y=z.y||F,w=Math.max(1,z.w||60),h=Math.max(1,z.h||35),p=clamp((z.initialWarning-(z.warning||0))/Math.max(.001,z.initialWarning||1));
  if(warn){if(front)return;c.save();c.globalAlpha=.16+.1*p;rect(c,x-w/2,y-h,w,h,'#f4cf7a');c.globalAlpha=.8;line(c,[[x-w/2,y],[x+w/2,y]],'#eed28d',2);for(let i=0;i<Math.min(15,Math.ceil(w/32));i++)poly(c,[[x-w/2+i*32,y-4],[x-w/2+i*32+7,y-11],[x-w/2+i*32+14,y-4]],'#eed28d');c.restore();return;}
  if(!front&&['wall','rice-rise','jade-stomp','shockwave'].includes(z.type)){for(let i=0;i<Math.min(16,Math.ceil(w/22));i++){const xx=x-w/2+i*22,hh=Math.min(h,12+Math.sin((z.elapsed||0)*9+i*.9)*7+15);block(c,xx,y-hh,19,hh,z.type==='rice-rise'?'#8d9d50':'#7a9b81','#d5cea0','#42665e','#254a43');}return;}
  if(!front)return;c.save();const age=z.elapsed||0,fade=clamp((z.life||.5)*2);c.globalAlpha=.65*fade;
  if(['fire','blast','void-tempest','void-rage'].includes(z.type)){for(let i=0;i<Math.min(22,Math.ceil(w/16));i++){const xx=x-w/2+i*16,hh=Math.min(h,25+(Math.sin(i*2.2+age*13)+1)*h*.38);poly(c,[[xx,y],[xx+4,y-hh],[xx+12,y-hh*.55],[xx+18,y]],z.type.startsWith('void')?'#b589dd':'#e7b35d');}}
  else if(z.type==='mist'||z.type==='slow'||z.type==='wind'){for(let i=0;i<5;i++){const yy=y-h+i*h/5,xx=x-w/2+Math.sin(t*2+i)*7;rect(c,xx,yy,w*(.7+i*.03),5,z.type==='mist'?'#d4e0ca':'#b1d6c2');}}
  else if(z.type==='blade'){c.lineWidth=4;c.strokeStyle='#e8da9c';c.beginPath();c.arc(x,y-h*.5,w*.4,-1.3,1.2);c.stroke();}
  else{c.strokeStyle='#bdc9a3';c.lineWidth=3;c.strokeRect(x-w/2,y-h,w,h);for(let i=0;i<4;i++)rect(c,x-w/2+i*w/4,y-h+i*h/4,9,9,'#c6b1e0');}
  c.restore();
 }
 function projectile(c,q,friendly=false){const type=q.type||'',a=Math.atan2(q.vy||0,q.vx||1);c.save();c.translate(q.x,q.y);c.rotate(a);
  if(type==='moon-disc'){c.save();c.globalCompositeOperation='screen';c.rotate((1.8-(q.life||0))*7);for(let i=0;i<3;i++){c.strokeStyle=['#f1fff5','#b2e7f1','#68a6c3'][i];c.lineWidth=4-i;c.beginPath();c.arc(0,0,15-i*3,-1.25+i*.15,1.35+i*.15);c.stroke();}c.fillStyle='#d4f9ff';c.beginPath();c.arc(-2,0,3,0,TAU);c.fill();c.restore();}
  else if(type==='wind-blade'){c.save();c.globalCompositeOperation='screen';for(let i=0;i<3;i++){c.strokeStyle=['#effffc','#92e8d1','#5baab8'][i];c.lineWidth=4-i;c.beginPath();c.moveTo(-20,-17+i*4);c.quadraticCurveTo(28,-10+i*3,16,20-i*3);c.stroke();}c.restore();}
  else if(type==='bamboo'||type==='bamboo-lance'){block(c,-15,-3,29,6,'#95b074','#d0d99c','#496c4e','#28483d',1);poly(c,[[12,-5],[26,0],[12,5]],'#e6deb0','#476b59');rect(c,-11,-5,3,10,'#4b7653');}
  else if(type==='feather'||type==='jade-arrow'){poly(c,[[-17,-5],[7,-3],[19,0],[7,4],[-17,7],[-8,0]],friendly?'#c7e7ba':'#c4c9a2','#2c6654',1);line(c,[[-15,1],[16,0]],'#f0e2ad',1);}
  else{block(c,-7,-7,14,14,type==='burst'?'#dfb45e':'#89ada0','#e5ddab','#4c715f','#2c4940',2);}
  c.restore();
 }
 function drawEffects(c,g,front=false){if(!g.level?.earth)return false;if(!front)for(const e of g.enemies||[]){if(e.dead||MM.EarthConfig.getEnemy(e)?.countryId!=='KOR'||!e.boss||e.earthState!=='tell'||e.earthSkill!=='moon-pounce')continue;c.save();c.globalAlpha=.45+(e.castProgress||0)*.35;c.strokeStyle='#c4f0ff';c.lineWidth=2;c.beginPath();c.ellipse(e.targetX,F-2,60,9,0,0,TAU);c.stroke();for(const dx of [-30,0,30])line(c,[[e.targetX+dx-5,F-9],[e.targetX+dx,F-18],[e.targetX+dx+5,F-9]],'#dbf8ff',1.5);c.restore();}const t=g.settings?.reducedMotion?0:g.time||0;for(const z of g.earth?.hazards||[])drawHazard(c,z,t,front);if(front){for(const q of g.earth?.projectiles||[])projectile(c,q);for(const q of g.earthHero?.projectiles||[])projectile(c,q,true);for(const f of g.earthHero?.flashes||[]){c.save();c.globalAlpha=clamp(f.remaining||0);const r=15+(1-clamp(f.remaining||0))*50;c.strokeStyle='#e5d59c';c.lineWidth=3;c.strokeRect(f.x-r,f.y-r*1.4,r*2,r*2.3);c.restore();}}return true;}
 function drawHero(c,g,time=0){const h=g.earthHero;if(MM.EarthArt?.drawHero?.(c,g,time))return true;if(!g.level?.earth||!(h?.remaining>0)||!g.player)return false;const p=g.player,t=g.settings?.reducedMotion?0:time,dir=p.dir<0?-1:1,vnm=h.countryId==='VNM',pal=palettes[h.countryId]||palettes.CHN;
  c.save();c.translate(p.x,p.y);c.scale(dir,1);const stride=Math.sin(t*11)*clamp(Math.abs(p.vx||0)/150),metal={...pal,body:'#aebdb9',light:'#e2e6d3',dark:'#445e5a'};
  if(vnm){const dash=!!h.dash,pace=dash?16:Math.abs(p.vx||0)>5?11:2.2;c.save();c.translate(-8,2);c.scale(.65,.58);if(dash){c.rotate(.035);for(let i=0;i<5;i++){c.globalAlpha=(1-i/5)*.3;block(c,-68-i*17,-30+i%2*16,16,5,pal.gold,pal.light,null,pal.edge,1);}c.globalAlpha=1;}for(const [i,x]of [-35,30].entries())for(const side of [-1,1])limb(c,x+side*3,-32,10,36,Math.sin(t*pace+i*Math.PI+side*.7)*(dash?.6:.3),metal);block(c,-46,-73,85,42,metal.body,metal.light,metal.dark,metal.edge);for(let i=0;i<4;i++)block(c,-37+i*18,-63,16,24,i%2?metal.body:metal.dark,metal.light,metal.dark,metal.edge);block(c,27,-104,25,56,metal.dark,metal.light,null,metal.edge);block(c,36,-114,29,29,metal.body,metal.light,metal.dark,metal.edge);poly(c,[[41,-112],[42,-129],[52,-113]],metal.light,metal.edge);eye(c,54,-106,{...metal,eye:'#ead27d'},4);for(let i=0;i<5;i++)block(c,20,-103+i*10,12,6,pal.gold);line(c,[[-45,-65],[-60,-52],[-62,-32]],metal.dark,5);c.restore();}
  const yy=vnm?-28:0;c.translate(0,yy);poly(c,[[-12,-44],[-26,-39],[-30-Math.sin(t*4)*3,-7],[-11,-17]],pal.dark,pal.edge,1);for(const side of [-1,1])limb(c,side*9,-17,9,17,side*stride*.3,metal);block(c,-15,-43,30,27,vnm?metal.body:pal.body,metal.light,metal.dark,metal.edge,3);block(c,-19,-42,10,13,pal.gold,metal.light,metal.dark,metal.edge);block(c,10,-43,11,14,pal.gold,metal.light,metal.dark,metal.edge);block(c,-13,-38,26,6,pal.gold,pal.light,null,pal.edge,1);for(let i=0;i<3;i++){block(c,-11+i*8,-29,6,9,metal.body,metal.light,metal.dark,metal.edge,1);rect(c,-9+i*8,-26,2,2,pal.gold);}
  block(c,-14,-66,28,25,metal.dark,metal.light,metal.body,metal.edge);rect(c,-8,-59,18,9,'#d2ad75');rect(c,2,-57,5,3,'#243e38');block(c,-18,-69,36,7,pal.gold,metal.light,null,metal.edge);block(c,-3,-78,7,11,pal.gold,metal.light,null,pal.edge,1);
  c.save();c.translate(15,-36);c.rotate(-.13+Math.sin(t*3)*.03);block(c,0,0,15,8,metal.body,metal.light,metal.dark,metal.edge);if(vnm){block(c,13,-55,6,88,'#768b58','#b7c57b','#375740',pal.edge,1);for(let i=0;i<4;i++)block(c,11,-47+i*21,10,4,pal.gold);}else{line(c,[[17,13],[23,-5],[17,-23]],pal.gold,4);line(c,[[17,13],[17,-23]],'#e5d9b8',1);poly(c,[[8,-11],[36,-9],[8,-7]],'#b9e4be',pal.edge,1);}c.restore();
  if(h.guard>0){c.strokeStyle='#e5cd8c';c.lineWidth=2;c.strokeRect(-33,-91,68,96);for(let i=0;i<4;i++)block(c,-36+i*22,-94,7,7,pal.gold,pal.light,null,pal.edge,1);}c.restore();return true;
 }
 MM.EarthRenderer={drawBackground,drawEnemy,drawEffects,drawHero,model,block,palettes,shapes:['tiger','fox','tanuki','deer','snowMonkey','windBell','woodPuppet','maskGuardian','gull','driftwoodGolem','crab','fish','firefly','snake','mud','treant','beetle','bat','wisp','sprout','wind','goat','eagle','scarab','stoneSnake','guardian','bird','drum','golem','phoenix','water','tree','shadow','crystal','buffalo','panda','turtle','crane','moth','lantern','scroll','terrace','riverOtter','bambooRat','cloudLion','dragonKite','stoneBell','koi','teaSprout']};
})(typeof window!=='undefined'?window:globalThis);
