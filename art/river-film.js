// Fujiang in five scenes. Original canvas animation, coordinates are illustrative. Time is in seconds.
const canvas=document.createElement('canvas'),c=canvas.getContext('2d',{alpha:false});canvas.width=1600;canvas.height=900;document.body.append(canvas);
const {sin,cos,PI}=Math,tau=PI*2;
let seed=10,t=0,night=false;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function col(a){return a[Math.floor(rand()*a.length)]}
function grad(x,y,X,Y,...colors){const g=c.createLinearGradient(x,y,X,Y);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function dot(x,y,r,color,h=r,a=0){c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,h,a,0,tau);c.fill()}
function ink(path,color,width=0){const p=new Path2D('M'+path);if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke(p)}else{c.fillStyle=color;c.fill(p)}}
function place(x,y,s,r=0){c.save();c.translate(x,y);c.scale(s,s);c.rotate(r)}
function glow(x,y,r,a,b){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);dot(x,y,r,g)}
function sky(i){
 const pal=[['#284d67','#a6b9b8','#f4ad80','#fff2bf'],['#478584','#9ec3ad','#eee6b7','#fff6d6'],['#6f6873','#db9872','#f9cb83','#fff3cc'],['#458790','#aac3b2','#f0d9b6','#fff5cd'],['#071931','#173653','#564465','#e29776']][i];
 rect(0,0,1600,900,grad(0,0,0,571,...pal));
 let x=[997,765,720,1040,1025][i],y=[371-t*7,273,288+t*1.7,290,239-t*3][i];
 glow(x,y,410,night?'#ffdc9d4a':'#ffe4abcf','#ffe49900');glow(x,y,147,night?'#fff1c738':'#fff6b7ae','#ffe9bc00');dot(x,y,night?41:63,'#fff7d7');
 for(let j=0;j<260;j++){
  const a=rand()*1880-165+t*(1+rand()*4),b=rand()*460+48,w=rand()*245;
  if(night&&j<160)dot(a-t*2,b,.3+rand()*.86,'#fff5ccab');
  else dot(a,b,w,rand()>.6?'#fff4e013':'#fff4de24',rand()*5+.4,-.016);
 }
}
function ridge(y,h,amp,salt,shade,shift=0,tilt=0){
 let path='-10 950';const q=salt*11;
 for(let x=-10;x<1614;x+=2){let u=x+shift;
  const a=y+tilt*(x-800)+h*(sin(u/173+q)*.62+cos(u/75+q)*.25+.14*sin(u/38+q)+sin(u/18)*.044+sin(u/7)*.03)+amp*rand();path+='L'+x+' '+a.toFixed(2)}
 ink(path+'L1614 950Z',shade);
}
function tree(x,y,h,color,lean=0){
 place(x,y,h/100,lean);ink('-2 0L0-108 3 0Z',color);
 for(let i=0;i<9;i++){const w=3+i*1.99;place(0,-96+9*i,1);ink('0-12Q'+(-w*.62)+' 4 '+(-w)+' 8L-3 6L-5 9L'+w+' 7Q'+(w*.53)+' 1 0-12Z',color);c.restore()}c.restore();
}
function grove(a,b,y,n,s,colors,slope=0){for(let j=0;j<n;j++){const x=a+rand()*(b-a),h=s*(.3+rand()*.85);tree(x,y+sin(x/67)*16+(x-a)*slope+rand()*25,h,col(colors),rand()*.12-.06)}}
function hall(x,y,s,roof='#193b3e',body='#ab4028'){
 place(x,y,s);rect(-134,-91,268,91,body);rect(-129,-75,258,69,night?'#2e1b26':'#482720');
 for(let j=-120;j<=120;j+=30){rect(j-5,-77,10,77,body);rect(j+1,-61,2,61,'#ffbc70');if(j<119){rect(j+7,-58,16,34,night?'#ffb955':'#ae7149');for(let l=1;l<4;l++)rect(j+7+l*4,-58,1,34,'#6f3825');rect(j+7,-45,16,2,'#743a26')}}
 rect(-148,-88,296,10,'#713627');rect(-155,-98,310,7,'#c1783a');rect(-143,-5,286,7,'#d6b875');rect(-155,1,310,6,roof);
 ink('-202-132Q-172-111-144-126L-94-164 Q0-157 94-164 L144-126 Q172-111 202-132 Q176-88 115-89H-115Q-176-88-202-132Z',roof);
 for(let j=-33;j<=33;j++){const u=j/33,v=Math.abs(u);ink((u*90)+' -160L'+(u*158)+' '+(-97-8*v**4),'#f6ce864d',1.6)}
 ink('-203-135Q-179-95-116-95H116Q180-95 203-135','#ffc66a',3);ink('-109-179Q-103-155-81-161Q0-156 81-161Q103-155 109-179','#753925',6);
 ink('-107-178 Q-96-165-79-164Q0-159 79-164Q98-166 107-178','#ffd883',2);
 for(let sign of [-1,1]){place(175*sign,-109,1);rect(-.9,0,1.8,28,'#643628');dot(0,29,6,'#c17035',8);rect(-1,36,2,7,'#913b27');c.restore()}
 for(let j=-5;j<=5;j++){rect(j*25-8,-81,16,6,'#e3a24c');rect(j*25-5,-75,10,5,'#b44d26')}
 rect(-32,-82,64,25,'#e6ba6c');rect(-30,-80,60,21,roof);for(let j=-1;j<=1;j++)dot(j*16,-69,4,'#d6af66',6);
 c.restore();
}
function pagoda(x,y,s,n=6){place(x,y,s);const dark=night?'#121d31':'#173239';
 for(let j=0;j<n;j++){const k=1-j*.085;hall(0,-j*73,k,dark,night?'#66322c':'#993d29');rect(-142*k,-j*73-8,284*k,4,'#e8b673')}
 const tip=-(n-1)*73-153*(1-(n-1)*.085);place(0,tip,1);ink('-48 0Q-9-10 0-64Q9-10 48 0Z',dark);rect(-1,-98,2,67,dark);for(let j=0;j<7;j++)dot(0,-42-j*6,13-j*1.5,'#b87842',2);dot(0,-87,4,'#fed783');c.restore();c.restore()}
function city(y){for(let x=-5;x<1610;){let w=rand()*29+8,h=rand()*64+27+22*sin(x/70);if(rand()<.096)h+=64;
 const side=night?'#172943':'#4e6a70';rect(x,y-h,w,h,side);rect(x+2,y-h+2,w*.7,h-2,night?'#253951':'#698184');rect(x+w*.34,y-h-5,w*.35,5,side);
 for(let yy=y-h+6;yy<y;yy+=7)for(let xx=x+4;xx<x+w-1;xx+=5){if(rand()<.3)rect(xx,yy,2.7,3,night?col(['#ffcb6a','#ffc681','#fbdbc4','#ffaa60']):'#dcb99385')}x+=w-1}
 rect(0,y-6,1600,10,night?'#101e2d':'#294953');for(let j=0;j<160;j++)dot(j*10,y-2,night?2:1,'#ffe3a9');
}
function bridge(y){place(0,y,1);const steel=night?'#11213a':'#325660';
 for(let x of [367,690]){ink((x-11)+' 6l9-137h4l9 137Z',steel);for(let j=1;j<16;j++)for(let d of [-1,1])ink(x+' '+(-96-j*2)+'L'+(x+d*10*j)+' 0',night?'#febd7090':'#415e60ac',1.35)}
 rect(0,0,1047,9,steel);rect(0,0,1047,2,'#ffcf74');for(let j=0;j<12;j++)rect(33+j*83,7,8,52,steel);for(let j=0;j<26;j++)rect((j*41+19*t)%1047,-4,3,3,'#fff6c6');c.restore()}
function boat(x,y,k){place(x,y,k,sin(t*2)*.012);dot(2,4,94,'#172e3f59',3);ink('-91-10Q-11 1 94-12L68 4H-60Z','#172d36');ink('-52-5Q-49-34-33-34H13Q34-34 34-5Z','#c28748');ink('-47-5Q-42-31-31-31H-20Q-31-28-30-5M13-31Q28-26 27-5H16Z','#754830');dot(49,-36,5,'#21333a');ink('44-32H53L59-12H41Z','#23454c');ink('48-9V-26L65-18','#0e2b32',4);ink('34-38L48-46L65-38Z','#c48d51');place(59,-18,1,.18*sin(t*2.8));ink('-22-12L45 27','#352c28',2.5);c.restore();for(let j=1;j<6;j++)dot(-97-j*14,4+j*1.5,33+12*sin(j+t*3),'#fff3cb77',1);c.restore()}
function water(y,x){
 rect(0,y,1600,900-y,grad(0,y,0,900,...(night?['#674f61','#224261','#0b2033']:['#edd898','#82a99d','#26636b'])));
 c.globalAlpha=.48;for(let j=0;j<900-y;j+=2){const dx=(sin(j*.24+t*2)*2+sin(j*.74-t*3)*3+sin(j*.036-t*1.6)*7)*(j/290+.12);c.drawImage(canvas,0,y-j*1.1-3,1600,3,dx,y+j,1600,2.1)}c.globalAlpha=1;
 for(let j=0;j<1350;j++){const v=rand(),u=rand(),w=rand(),a=rand();const bright=j%3===0,px=bright?x+(u+w-1)*(88+v*176):u*1600;
  dot(px+(7+v*24)*sin(7*a+t*1.2),y+v*(900-y),(.6+a*19+v*8)*(1+.49*sin(v*159+t*3+a*27)),bright?night?'#ffbf7687':'#fff2b894':a>.52?'#ffedb838':'#052d482d',.35+v*1.1)}
}
function birds(x,y,scale){for(let i=0;i<8;i++){place(x+i*39-t*32,y+sin(i*.6)*40-i*7+4*sin(t+i),scale*(1+.4*sin(i)));let a=-6+9*cos(t*4+i*.8);ink('-18 '+a+'Q-7 '+(a-5)+' 0 0Q8 '+(a-8)+' 19 '+(a-3)+'Q9 '+(a-5)+' 1 3H-2Q-9 '+(a-1)+'-18 '+a,night?'#ffefc7':'#264049');c.restore()}}
function flower(x,y,s,phase){
 place(x,y,s,.053*sin(t*1.57+phase));ink('0 5Q-21 206 41 350','#42613c',4);
 for(let j=-6;j<=6;j++){let n=j%2?1:.8;place(0,0,n,j*(.21+.014*sin(t+phase)));ink('0 0Q-52-40 0-108Q51-45 0 0',grad(0,0,0,-105,'#f7c572','#fff6da',j%2?'#ed8c8d':'#ce4865'));ink('0 0Q-6-25 0-91','#ffeede7a',1.8);c.restore()}
 dot(0,-11,21,'#e3a640',9);for(let j=-4;j<=4;j++){place(0,0,1,j*.36);dot(0,-22,2.4,'#ffe390',7);c.restore()}c.restore()
}
function leaf(x,y,s,a,hue){place(x,y,s,a+.06*sin(t*1.46+x));ink('1 0Q5 136-35 235','#214d42',4);ink('0 3L-21-63C-119-75-153 21-72 44Q8 98 98 29C157-37 65-69-9-63Z',grad(0,-65,0,60,hue,'#13504e'));for(let j=0;j<14;j++){let a=j*.445;ink('0 0Q'+(32*cos(a)+11)+' '+(32*sin(a))+' '+104*cos(a)+' '+56*sin(a),'#d0ca824f',1.8)}dot(0,0,6,'#e9cc79');c.restore()}
const dark=['#0f3335','#123d3a','#18453a'],jade=['#437866','#496c4d','#326455','#346656','#6d824f'];
function frontHill(y,k){ridge(y,48,5,12,'#184239',t*8,k);grove(-50-t*8,1760-t*8,y-800*k+17,140,116,dark,k)}
function frame(i,time){t=time;seed=371;night=i===4;sky(i);
 const green=i===1||i===3;
 const hillColors=night?['#584d64','#3c425a','#263955']:green?['#a0b59c','#659b8b','#387874']:['#e8ae85','#bc8880','#836972'];
 hillColors.forEach((color,n)=>{ridge(414+48*n-(green?57:0),104-9*n,4,n*2+1,grad(0,300,0,610,color,night?'#353952':'#f7e7bd'),(n+1)*t*1.5,green?-.075:0)});
 if(i===0||i===4){
  city(571);if(!night)glow(996,472,350,'#ffca84d2','#ffefb800');bridge(543);
  place(-5*t,0,1);ridge(792,30,6,4,night?'#171e35':'#264e47',0,-.42);grove(1070,1780,659,124,120,night?['#121a2a','#1c2134']:jade,-.32);
  pagoda(1314,536,.67,5);hall(1482,515,.46);grove(1100,1720,622,90,136,night?['#101627','#121d2c']:dark,-.19);c.restore();
  water(581,1006);boat(664+24*t,679,.49);boat(215+13*t,625,.26);if(!night)birds(648,314,.75);
  for(let j=0;j<70;j++){place(1410+rand()*330-t*10,944,.4+rand(),-.35+rand()*.66+.065*sin(t*2+j));ink('0 0Q-8-99-89-184Q6-111 0 0',night?'#051628':'#123b3c');c.restore()}
 }else if(i===1){
  horizon(657);place(36-t*8,0,1);ridge(698,80,6,11,'#517c60',0,-.27);grove(0,1700,931,208,139,jade,-.29);
  hall(1282,472,.64);hall(735,626,.59);pagoda(1020,557,.67,6);grove(370,1700,750,140,144,jade,-.22);
  hall(891,682,.75);hall(1178,612,.64);c.restore();frontHill(748,-.21);birds(588,316,.76);
  for(let j=0;j<16;j++)tree(1528+rand()*240-14*t,997,460+rand()*255,col(['#092b31','#163631']),.1*sin(j));
 }else if(i===2){
  ridge(512,68,10,9,'#986b4c');grove(-30,1710,575,161,181,['#965132','#bc6535','#a77a39','#794f36']);
  place(48-10*t,3*t,1);hall(760,465,1.04);hall(342,600,.96);hall(1237,603,.94);grove(190,1490,665,86,144,jade);hall(761,630,1.8,'#233639','#b23c21');
  rect(-88,619,1810,301,'#81311f');rect(-88,610,1810,16,'#182f30');hall(761,748,1.14);ink('629 753H895L1043 928H471Z','#b99a78');for(let j=0;j<17;j++)rect(625-j*8,757+j*10,272+j*16,4,'#725038');c.restore();
  for(const side of [-1,1]){grove(737+side*674-t*17,777+side*403-t*16,834,42,388,dark);tree(772+side*564-t*19,947,730,'#112e2d',side*.14)}
  for(let j=0;j<95;j++){const q=rand()*7+t;dot((rand()*1700+q*41)%1700,((q*76+rand()*1080)%1040)-50,3+4*rand(),col(['#c95620','#ec9936','#ffcb5c']),1.6+1.5*sin(3*q),q*1.3)}birds(815,273,.6);
 }else{
  horizon(506);pagoda(1241,463,.33,5);grove(889,1620,514,105,98,jade);water(515,1026);boat(360+t*31,568,.39);
  for(let j=0;j<102;j++){let v=rand();dot(rand()*1600,604+v*255,18+v*43,col(['#246658','#40755c','#5d885e','#7f9459']),7+v*6,.04*sin(t+j))}
  for(let j=0;j<28;j++){let x=rand()*1710-60-t*4;leaf(x,691+rand()*141,.56+rand()*.6,rand()-.5,col(jade))}
  flower(468-t*6,604,.74,1.2);flower(1231-t*8,630,.9,1.7);leaf(791-t*9,562,1.32,-.3,'#90a84c');flower(1022-t*9,534,1.85,0);
  for(let j=0;j<10;j++)leaf(j*206-t*12,775+rand()*124,1.44,rand()-.5,col(jade));birds(828,320,.66);
 }
}
function horizon(y){rect(0,y-13,1600,930-y,'#578570');grove(-20,1630,y,134,76,jade)}
function jpg(){return canvas.toDataURL('image/jpeg',.937).split(',')[1]}
