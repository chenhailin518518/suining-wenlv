// Travel prints for the atlas and the nine postcard designs.
function illustrate(name){
 t=2.3;seed=887;night=false;
 if(name==='p1'){place(-335,-284,1.5);frame(2,4.2);c.restore();return}
 if(name==='p2'){place(-699,-154,1.49);frame(1,3.5);c.restore();return}
 if(name==='lotus'){place(-877,-214,1.72);frame(3,6);c.restore();return}
 if(name==='city'){frame(4,2.4);return}
 if(name==='p3'){
  rect(0,0,1600,900,grad(0,0,0,910,'#112932','#28453d','#0c2222'));glow(682,460,563,'#ccba7e77','#4d8b7300');
  dot(854,788,369,'#00101470',31);place(800,441,1);
  const clay=grad(-250,0,250,0,'#204639','#68a285','#c9d89b','#88b78c','#497c64','#264633');
  ink('-155-166C-190-58-321-75-200 158L-129 330H129L200 158C321-75 190-58 155-166Z',clay);
  dot(0,323,136,clay,14);dot(0,318,136,'#193b3669',5);dot(0,-149,181,'#194134',43);
  ink('-253-144 Q-231-226-122-231Q-38-245-12-290 Q-2-348-28-373 Q9-373 15-355 L17-291 Q45-248 125-241Q223-235 256-173L205-116Q159-180 99-128Q26-85-30-129Q-83-166-166-126Q-218-92-253-144Z',clay);
  for(let j=-5;j<=5;j++)ink('3-284 Q'+(j*9)+'-240 '+(j*45)+' '+(-152-20*cos(j)),'#e6ecb867',2.7);
  dot(-118,47,24,'#ffffd23b',114,-.23);c.restore();return;
 }
 if(name==='p4'){
  rect(0,0,1600,900,grad(0,0,1450,860,'#84331c','#c4622a','#653426'));
  for(let i=0;i<1600;i++)dot(rand()*1600,rand()*900,120*rand(),'#48231f27',rand()*2+.4);
  place(842,475,1,-.17);dot(24,48,571,'#3a1b1e83',300);dot(0,0,525,'#edc486',319);dot(0,0,499,'#246365',297);dot(0,0,489,'#f7eaca',291);dot(0,0,421,'#d4ae6f',239);dot(0,0,388,'#9c3015',207);
  for(let j=0;j<660;j++){let a=rand()*tau,r=Math.sqrt(rand());place(cos(a)*r*322,sin(a)*r*177,.5+rand()*.71,a+rand()*3);const k=col(['#b33d12','#e28917','#ebd06a','#f8e8a3','#edac57','#90a441','#2f6127','#275140']);ink('-81 3 Q-33-8 0 2T75-3',k,8);ink('-81 0Q-33-12 0-1T75-6','#fffec455',2);c.restore()}
  for(let j=0;j<100;j++)dot(rand()*543-274,rand()*222-111,7,col(['#ffd47d','#fff2b2','#bf3313']),4,rand()*PI);
  c.restore();ink('1090 345L1740-30L1753-4L1091 354ZM1114 369L1780 74L1788 96L1115 375Z','#321c1a');return;
 }
 sky(name==='p5'?2:1);ridge(464,170,7,3,'#98af94');ridge(547,108,4,6,'#618e77');ridge(632,114,7,12,'#347667');
 if(name==='hill'||name==='p5'){
  const rock=name==='p5';if(rock){ink('646 612L675 340L792 223L871 246L1065 155L1262 183L1409 114L1635 103V771Z','#976a4b');for(let j=0;j<80;j++)dot(830+rand()*880,314+rand()*348,rand()*223,'#fdd19a35',rand()*8,-.13)}
  grove(0,1650,707,132,235,jade,-.07);if(!rock)pagoda(1069,499,.49,6);hall(772,626,1.23);grove(120,1420,780,100,134,dark,-.09);
  ink('0 784L700 631H862L1720 766V962H0Z','#265948');for(let j=0;j<21;j++)rect(710-j*11,630+j*14,146+j*21,11,col(['#cab984','#d3ad74','#a69d75']));
  for(let i=0;i<76;i++){let n=i%2?1:-1;tree(783+n*(205+rand()*667),943,rand()*479+99,col(dark),n*-.13)}birds(441,296,.75);return;
 }
 if(name==='museum'){
  rect(0,690,1600,220,'#4a8a81');glow(620,495,600,'#fff2bf7d','#fff2bf00');for(let i=0;i<6;i++)dot(809,746-i*9,574-i*8,'#ecdcaf',93);
  place(800,489,1);for(let j=0;j<3;j++){place(0,55-j*18,1-j*.045);dot(0,65,494,'#39625e',99);dot(0,42,500,'#cfe0bf',91);c.restore()}
  ink('-469-84Q0 99 469-84L416 114Q0 209-416 114Z',grad(-402,0,410,0,'#316565','#7fa998','#e3edcc','#85af9c','#3b695c'));
  for(let j=-30;j<31;j++)ink((j*15)+' '+(2-j*j*.091)+'L'+(j*13.4)+' '+(152-j*j*.05),'#ffffff87',4);dot(0,-85,475,'#fbf7d1',79);dot(0,-91,401,'#619486',60);dot(0,-94,360,'#d6dfbe',49);c.restore();birds(741,286,1.2);return;
 }
 horizon(575);grove(0,1650,583,100,94,jade);water(594,1012);boat(671,759,.8);birds(734,348,.8);
 if(name==='p0'){
  dot(850,608,589,'#32554a',48);grove(327,1389,611,180,96,jade);hall(840,582,.44);for(let j=0;j<13;j++){leaf(j*146,815+rand()*118,1.1,rand()-.5,col(jade))}flower(1228,748,1.1,0);flower(409,782,.73,1);
 }else{
  pagoda(1256,518,.55,5);grove(1110,1714,571,61,105,dark);bridge(569);for(let j=0;j<230;j++){let x=rand()*490;place(x,924,rand()+.33,rand()-.5);ink('0 0Q-1-128 33-229Q-20-115 0 0','#174947');c.restore()}
 }
}
