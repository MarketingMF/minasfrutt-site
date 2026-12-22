/* Fazendinha Carinho da Terra · jogo de fazenda em pixel art, sem dependências */
(function(){
'use strict';
/* fonte única do jogo nos desenhos do canvas: qualquer família vira FzPixel, sem negrito */
(function(){try{var P=CanvasRenderingContext2D.prototype,d=Object.getOwnPropertyDescriptor(P,'font');if(!d||!d.set||P._fzFont)return;P._fzFont=1;Object.defineProperty(P,'font',{configurable:true,get:function(){return d.get.call(this)},set:function(v){var m=String(v).match(/(\d+(?:\.\d+)?)px/);d.set.call(this,(m?m[1]:'16')+'px FzPixel,monospace')}});if(document.fonts&&document.fonts.load)document.fonts.load('16px FzPixel')}catch(e){}})();
var TS=16,MW=FZ_MAP.W,MH=FZ_MAP.H,WW=MW*TS,WH=MH*TS;
var root=document.getElementById('fzRoot'),cv=document.getElementById('fz'),X=cv.getContext('2d');
var $=function(id){return document.getElementById(id)};
var rnd=function(a,b){return a+Math.floor(Math.random()*(b-a+1))},clamp=function(v,a,b){return v<a?a:v>b?b:v};
var now=function(){return Date.now()};

/* ================= PALETA ================= */
var C={o:'#2b2a22',g1:'#78bb45',g2:'#6aad3c',g3:'#8fcc57',g4:'#4f8f30',g5:'#a6dc6a',soil:'#a8703f',soilL:'#bd8450',soilD:'#7d4f2a',wet:'#6e4628',wetL:'#80542f',wetD:'#4f311a',
 path:'#e6c993',pathL:'#f3dcae',pathD:'#c9a46a',water:'#4aa3d9',waterL:'#8fd0f2',waterD:'#2f7fb5',wood:'#93602d',woodL:'#b9813f',woodD:'#5e3b1a',
 roof:'#c4482a',roofL:'#e6653f',roofD:'#8f2f1b',wall:'#f3e3bf',wallD:'#d9c08f',win:'#8fd0f2',
 bG:'#5c7a36',bGL:'#7ea24a',bO:'#f2712b',bOD:'#c9541a',bY:'#f9c719',bL:'#a8cd38',white:'#ffffff',stone:'#9a9a92',stoneL:'#c2c2b8',stoneD:'#6e6e66'};

/* ================= HELPERS DE PIXEL ART ================= */
function mk(w,h,f){var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');x.imageSmoothingEnabled=false;f(x,w,h);return c}
function px(x,a,b,c){x.fillStyle=c;x.fillRect(a,b,1,1)}
function rc(x,a,b,w,h,c){x.fillStyle=c;x.fillRect(a,b,w,h)}
/* blob sombreado com contorno: a forma clássica da pixel art */
function blob(x,cx,cy,rx,ry,base,light,dark,out,hl){
 var m={},k;
 for(var j=-ry;j<=ry;j++)for(var i=-rx;i<=rx;i++){if((i*i)/(rx*rx+.6)+(j*j)/(ry*ry+.6)<=1)m[i+','+j]=1}
 for(k in m){var p=k.split(','),i=+p[0],j=+p[1],edge=!m[(i+1)+','+j]||!m[(i-1)+','+j]||!m[i+','+(j+1)]||!m[i+','+(j-1)];
  var s=(-i/rx-j/ry)*.5,col=edge&&out?out:s>.35?light:s<-.3?dark:base;px(x,cx+i,cy+j,col)}
 if(hl){px(x,cx-Math.round(rx*.4),cy-Math.round(ry*.45),hl);if(rx>2)px(x,cx-Math.round(rx*.4)+1,cy-Math.round(ry*.45),hl)}
}
function hash(a,b){var h=a*374761393+b*668265263;h=(h^(h>>13))*1274126177;return((h^(h>>16))>>>0)/4294967295}

/* ================= SPRITES ================= */
var SP={};
function grassTile(v){return mk(16,16,function(x){rc(x,0,0,16,16,C.g1);
 for(var i=0;i<16;i++)for(var j=0;j<16;j++){var h=hash(i+v*31,j+v*17);if(h<.07)px(x,i,j,C.g2);else if(h>.95)px(x,i,j,C.g3)}
 var t=hash(v,3);if(t<.5){px(x,4+v%6,10,C.g4);px(x,5+v%6,9,C.g4);px(x,6+v%6,10,C.g4)}
 if(t>.8){px(x,10,4,C.g5);px(x,11,5,C.g5)}})}
for(var gv=0;gv<6;gv++)SP['grass'+gv]=grassTile(gv);
SP.flowerY=mk(16,16,function(x){[[3,4],[11,9],[6,12]].forEach(function(p,i){px(x,p[0],p[1]+1,C.g4);px(x,p[0],p[1],i%2?C.white:C.bY);px(x,p[0]-1,p[1],i%2?'#ffe3ef':'#fff3a0')})});
SP.flowerP=mk(16,16,function(x){[[5,6],[12,3],[9,12]].forEach(function(p,i){px(x,p[0],p[1]+1,C.g4);px(x,p[0],p[1],i%2?'#ec5f8a':C.bO);px(x,p[0]+1,p[1],'#ffd0dd')})});
SP.path=mk(16,16,function(x){rc(x,0,0,16,16,C.path);for(var i=0;i<14;i++){var a=Math.floor(hash(i,9)*15),b=Math.floor(hash(9,i)*15);px(x,a,b,hash(i,i)>.5?C.pathD:C.pathL)}});
function soilTile(wet){return mk(16,16,function(x){var b=wet?C.wet:C.soil,l=wet?C.wetL:C.soilL,d=wet?C.wetD:C.soilD;
 rc(x,1,1,14,14,b);rc(x,1,1,14,1,l);rc(x,1,14,14,1,d);rc(x,0,2,1,12,d);rc(x,15,2,1,12,d);
 for(var r=4;r<14;r+=4){rc(x,2,r,12,1,d);rc(x,2,r+1,12,1,l)}})}
SP.soil=soilTile(false);SP.soilW=soilTile(true);
SP.lock=mk(16,16,function(x){rc(x,0,0,16,16,'rgba(30,50,20,.22)')});
SP.free=mk(16,16,function(x){x.fillStyle='rgba(255,255,255,.35)';for(var i=1;i<15;i+=3){x.fillRect(i,1,2,1);x.fillRect(i,14,2,1);x.fillRect(1,i,1,2);x.fillRect(14,i,1,2)}});

/* --- plantas --- */
var CROPS={
 cenoura:{n:'Cenoura',seed:2,t:60,p:6,xp:3,lv:1},morango:{n:'Morango',seed:3,t:180,p:10,xp:4,lv:1},
 batata:{n:'Batata',seed:5,t:300,p:16,xp:5,lv:2},trigo:{n:'Trigo',seed:6,t:480,p:20,xp:6,lv:2},
 cebola:{n:'Cebola',seed:8,t:720,p:28,xp:7,lv:3},tomate:{n:'Tomate',seed:9,t:900,p:32,xp:8,lv:3},
 repolho:{n:'Repolho',seed:12,t:1200,p:42,xp:10,lv:4},milho:{n:'Milho',seed:14,t:1800,p:55,xp:12,lv:4},
 pimentao:{n:'Pimentão',seed:16,t:2400,p:66,xp:14,lv:5},beterraba:{n:'Beterraba',seed:18,t:3000,p:78,xp:16,lv:5},
 couveflor:{n:'Couve-flor',seed:22,t:3600,p:95,xp:18,lv:6},pepino:{n:'Pepino',seed:24,t:4800,p:115,xp:20,lv:6},
 brocolis:{n:'Brócolis',seed:28,t:6000,p:135,xp:23,lv:7},berinjela:{n:'Berinjela',seed:30,t:7200,p:155,xp:26,lv:7},
 abobora:{n:'Abóbora',seed:36,t:10800,p:210,xp:32,lv:8},girassol:{n:'Girassol',seed:38,t:12600,p:235,xp:35,lv:8},
 mirtilo:{n:'Mirtilo',seed:42,t:14400,p:270,xp:40,lv:9},uva:{n:'Uva',seed:46,t:18000,p:320,xp:46,lv:10},
 melancia:{n:'Melancia',seed:55,t:21600,p:390,xp:54,lv:11},abacaxi:{n:'Abacaxi',seed:65,t:28800,p:520,xp:68,lv:12},
 mandioquinha:{n:'Mandioquinha',seed:85,t:43200,p:900,xp:100,lv:13}
};
for(var _c in CROPS)CROPS[_c].leaf='#5fa83a';
function sprout(leaf,big){return mk(16,16,function(x){var d='#2f6a20';
 if(!big){rc(x,7,9,1,4,d);blob(x,5,9,2,1,leaf,'#9ad860',d,d);blob(x,10,8,2,1,leaf,'#9ad860',d,d)}
 else{rc(x,7,6,2,7,d);blob(x,4,9,3,2,leaf,'#9ad860',d,d);blob(x,11,8,3,2,leaf,'#9ad860',d,d);blob(x,8,5,2,2,leaf,'#9ad860',d,d)}})}
SP.seeds=mk(16,16,function(x){[[5,9],[9,10],[7,7],[11,8]].forEach(function(p){px(x,p[0],p[1],'#5a3a1e');px(x,p[0]+1,p[1],'#7a5432')})});
Object.keys(CROPS).forEach(function(k){SP['s1'+k]=sprout(CROPS[k].leaf,false);SP['s2'+k]=sprout(CROPS[k].leaf,true)});
SP.r_cenoura=mk(16,16,function(x){var g='#5fa83a',d='#2f6a20';[[5,3],[8,2],[11,3]].forEach(function(p){rc(x,p[0],p[1]+2,1,6,d);blob(x,p[0],p[1]+1,1,2,g,'#9ad860',d,d)});blob(x,8,12,4,2,'#f2712b','#ffa25c','#c9541a',C.o,'#ffd0a0');rc(x,6,11,1,1,'#c9541a');rc(x,10,12,1,1,'#c9541a')});
SP.r_alface=mk(16,16,function(x){blob(x,8,9,6,5,'#5fae38','#9fe066','#3f7f25',C.o);blob(x,8,9,4,3,'#8fd657','#c4f08f','#5fae38','#4f9a2e');px(x,7,7,'#e6ffc8');px(x,8,7,'#e6ffc8')});
SP.r_morango=mk(16,16,function(x){blob(x,8,8,6,4,'#3f8a2c','#6fbf3f','#2a6420',C.o);[[4,11],[9,12],[12,9],[6,7]].forEach(function(p){blob(x,p[0],p[1],2,2,'#e8343a','#ff7a7a','#a8161c',C.o);px(x,p[0],p[1],'#ffe08a');px(x,p[0]-1,p[1]-2,'#3f8a2c')})});
SP.r_tomate=mk(16,16,function(x){rc(x,12,1,2,14,'#b9813f');rc(x,12,1,1,14,'#d9a05c');blob(x,7,6,5,4,'#3f8a2c','#6fbf3f','#2a6420',C.o);[[5,10],[9,12],[8,5],[4,6]].forEach(function(p){blob(x,p[0],p[1],2,2,'#e94a2a','#ff8a6a','#a8261a',C.o);px(x,p[0],p[1]-2,'#2f6a20')})});
SP.r_abobora=mk(16,16,function(x){blob(x,4,6,3,2,'#5a8a32','#8fc057','#3f6a22',C.o);blob(x,8,10,7,5,'#f29a1f','#ffc25a','#c76f0a',C.o,'#ffe0a0');rc(x,6,6,1,9,'#c76f0a');rc(x,10,6,1,9,'#c76f0a');rc(x,8,4,2,3,'#5a3a1e');px(x,8,4,'#7a5432')});
SP.r_melancia=mk(16,16,function(x){blob(x,8,10,7,5,'#2f8a3a','#5fbf5a','#1e5e28',C.o,'#a6e89a');for(var i=3;i<14;i+=3){rc(x,i,6,1,9,'#1e5e28')}blob(x,3,5,2,2,'#4f8f30','#7cc142','#2f6a20',C.o)});
SP.r_abacaxi=mk(16,16,function(x){var g='#7aa83a',d='#3f6a22';[[5,4],[8,2],[11,4],[6,1],[10,1]].forEach(function(p){rc(x,p[0],p[1],1,4,d);px(x,p[0],p[1],g)});blob(x,8,10,4,5,'#e0a52a','#ffd36a','#a8741a',C.o);for(var j=7;j<15;j+=2)for(var i=5;i<12;i+=2)px(x,i+(j%4?1:0),j,'#a8741a')});
SP.pest=mk(16,16,function(x){[[4,11],[6,10],[8,10],[10,11]].forEach(function(p,i){blob(x,p[0],p[1],1,1,i===3?'#8fd657':'#6fbf3f','#b8f07a','#3f8a2c',C.o)});px(x,11,10,C.o);px(x,12,9,C.o)});
SP.drop=mk(10,12,function(x){rc(x,1,0,8,9,'#fff');rc(x,0,1,10,7,'#fff');px(x,4,9,'#fff');px(x,5,10,'#fff');rc(x,4,2,2,1,C.water);rc(x,3,3,4,3,C.water);rc(x,4,6,2,1,C.waterD);px(x,4,3,C.waterL)});
SP.spark=mk(7,7,function(x){rc(x,3,0,1,7,'#fff7b0');rc(x,0,3,7,1,'#fff7b0');px(x,3,3,'#fff')});

/* --- animais --- */
function chicken(f){return mk(14,13,function(x){rc(x,4,10,1,2+f,'#e0901f');rc(x,8,10,1,3-f,'#e0901f');blob(x,7,7,5,4,'#ffffff','#ffffff','#d9d9d0',C.o);blob(x,10,4,2,2,'#ffffff','#fff','#e0e0d6',C.o);px(x,11,3,C.o);rc(x,12,4,2,1,C.bO);rc(x,10,1,2,1,'#e8343a');px(x,11,0,'#e8343a');rc(x,3,6,2,2,'#e9e9e0')})}
SP.ch0=chicken(0);SP.ch1=chicken(1);
function cow(f){return mk(22,16,function(x){rc(x,4,11,2,4+f,C.o);rc(x,8,11,2,5-f,C.o);rc(x,14,11,2,4+f,C.o);rc(x,17,11,2,5-f,C.o);
 blob(x,11,8,9,4,'#ffffff','#ffffff','#dcdcd2',C.o);blob(x,8,7,2,2,'#2b2a22','#3a3930','#2b2a22');blob(x,14,9,2,1,'#2b2a22','#3a3930','#2b2a22');blob(x,17,6,1,1,'#2b2a22','#2b2a22','#2b2a22');
 blob(x,3,6,3,3,'#ffffff','#fff','#e0e0d6',C.o);rc(x,0,7,3,2,'#f2a7a7');px(x,1,7,C.o);px(x,2,4,C.o);rc(x,1,2,1,2,'#e9d3a8');rc(x,5,2,1,2,'#e9d3a8');rc(x,20,6,1,5,C.o)})}
SP.cw0=cow(0);SP.cw1=cow(1);

/* --- árvores --- */
function fruitTree(){return mk(32,40,function(x){rc(x,14,24,5,14,C.woodD);rc(x,15,24,2,14,C.wood);rc(x,12,37,9,2,C.woodD);
 blob(x,16,15,14,12,'#4f9a32','#7cc84a','#2f6a20',C.o);blob(x,11,11,6,5,'#5fae3a','#8fd657','#4f9a32');blob(x,21,17,6,5,'#4f9a32','#6fbf3f','#3f7f25')})}
SP.ftree=fruitTree();
SP.oak=mk(32,36,function(x){rc(x,14,22,4,12,C.woodD);rc(x,15,22,2,12,C.wood);blob(x,16,13,13,11,'#3f8a2c','#6fbf3f','#2a6420',C.o);blob(x,11,9,5,4,'#4f9a32','#7cc84a','#3f8a2c');blob(x,20,15,5,4,'#3f8a2c','#4f9a32','#2a6420')});
SP.pine=mk(24,36,function(x){rc(x,11,28,3,7,C.woodD);for(var i=0;i<4;i++){var w=10-i*2,y=26-i*7;for(var j=0;j<8;j++){var ww=Math.round(w*(j/8))+1;rc(x,12-ww,y-8+j,ww*2,1,j===7?'#1f5a28':j<2?'#4fa04a':'#2f7a36')}px(x,12,y-8,C.o)}});
SP.bush=mk(16,12,function(x){blob(x,8,7,7,4,'#4f9a32','#7cc84a','#2f6a20',C.o);px(x,5,5,'#e8343a');px(x,10,6,'#e8343a')});
SP.rock=mk(14,10,function(x){blob(x,7,6,6,3,C.stone,C.stoneL,C.stoneD,C.o)});
function fruitIcon(base,light,dark){return mk(9,9,function(x){blob(x,4,5,3,3,base,light,dark,C.o);px(x,4,1,'#5a3a1e');px(x,5,1,'#5fa83a')})}
var FRUITS={laranja:fruitIcon('#f2911f','#ffc25a','#c76f0a'),maca:fruitIcon('#e8343a','#ff7a7a','#a8161c'),banana:mk(9,9,function(x){for(var i=0;i<6;i++){px(x,1+i,6-Math.round(Math.sin(i/2)),C.o);px(x,1+i,5-Math.round(Math.sin(i/2)),'#f9d71c');px(x,1+i,4-Math.round(Math.sin(i/2)),'#ffe86a')}px(x,7,2,'#5a3a1e')})};

/* --- construções --- */
SP.house=mk(72,64,function(x){rc(x,6,26,60,36,C.wall);for(var r=30;r<62;r+=6)rc(x,6,r,60,1,C.wallD);rc(x,6,26,1,36,C.o);rc(x,65,26,1,36,C.o);rc(x,6,61,60,1,C.o);
 for(var i=0;i<14;i++){var y=4+i*2,w=4+i*2.6|0;rc(x,36-w,y,w*2,2,i%2?C.roof:C.roofL);px(x,36-w,y,C.o);px(x,35+w,y,C.o)}rc(x,0,30,72,2,C.roofD);rc(x,0,32,72,1,C.o);rc(x,52,4,6,12,'#9a9a92');rc(x,52,4,6,1,C.o);
 rc(x,30,40,12,22,C.woodD);rc(x,31,41,10,21,C.wood);px(x,39,51,C.bY);rc(x,30,40,12,1,C.o);
 [[12,40],[48,40]].forEach(function(p){rc(x,p[0],p[1],12,10,C.o);rc(x,p[0]+1,p[1]+1,10,8,C.win);rc(x,p[0]+6,p[1]+1,1,8,'#fff');rc(x,p[0]+1,p[1]+5,10,1,'#fff');rc(x,p[0]-3,p[1],3,10,C.bG);rc(x,p[0]+12,p[1],3,10,C.bG);rc(x,p[0],p[1]+10,12,3,C.woodL);px(x,p[0]+2,p[1]+9,'#ec5f8a');px(x,p[0]+8,p[1]+9,C.bY)})});
SP.stand=mk(96,58,function(x){rc(x,4,30,88,24,C.wood);for(var r=34;r<54;r+=5)rc(x,4,r,88,1,C.woodD);rc(x,4,30,88,2,C.woodL);rc(x,3,30,1,24,C.o);rc(x,92,30,1,24,C.o);rc(x,4,54,88,1,C.o);
 rc(x,6,16,3,38,C.woodD);rc(x,87,16,3,38,C.woodD);
 for(var i=0;i<12;i++){var c=i%2?C.bO:C.bG;rc(x,i*8,14,8,9,c);rc(x,i*8,23,8,2,i%2?C.bOD:'#46622a');px(x,i*8+3,25,c);px(x,i*8+4,25,c);px(x,i*8+4,26,c)}rc(x,0,13,96,1,C.o);
 var crates=[['#e8343a','#ff7a7a'],['#f2911f','#ffc25a'],['#7cc142','#b8f07a'],['#f9d71c','#fff3a0'],['#2f8a3a','#5fbf5a'],['#e94a2a','#ff8a6a']];
 crates.forEach(function(cr,i){var cx=10+i*13;rc(x,cx,32,11,8,C.woodL);rc(x,cx,32,11,1,C.o);for(var k=0;k<4;k++)blob(x,cx+2+k*2.4|0,31,1,1,cr[0],cr[1],cr[0],C.o)});
 rc(x,22,0,52,13,'#fff');rc(x,22,0,52,1,C.o);rc(x,22,12,52,1,C.o);rc(x,21,0,1,13,C.o);rc(x,74,0,1,13,C.o)});
SP.coop=mk(48,40,function(x){rc(x,4,16,40,22,C.woodL);for(var c=8;c<44;c+=6)rc(x,c,16,1,22,C.wood);rc(x,4,37,40,1,C.o);
 for(var i=0;i<9;i++){var w=6+i*2.4|0;rc(x,24-w,2+i*1.6|0,w*2,2,i%2?C.roof:C.roofL)}rc(x,0,16,48,2,C.roofD);rc(x,18,24,12,14,'#3a2412');rc(x,20,30,8,1,C.woodL);rc(x,18,24,12,1,C.o)});
SP.barn=mk(64,52,function(x){rc(x,4,18,56,32,'#c4482a');for(var c=8;c<60;c+=6)rc(x,c,18,1,32,C.roofD);rc(x,4,49,56,1,C.o);
 for(var i=0;i<10;i++){var w=8+i*2.6|0;rc(x,32-w,2+i*1.7|0,w*2,2,i%2?'#6e6e66':'#8a8a82')}rc(x,0,18,64,2,'#4a4a44');
 rc(x,22,28,20,22,C.wall);rc(x,22,28,20,1,C.o);rc(x,22,28,2,22,C.wall);x.strokeStyle=C.wallD;rc(x,23,29,18,1,C.wallD);for(var k=0;k<20;k++){px(x,23+k*18/20|0,29+k,C.wallD);px(x,41-k*18/20|0,29+k,C.wallD)}
 rc(x,28,8,8,6,C.wall);rc(x,28,8,8,1,C.o)});
SP.press=mk(26,30,function(x){rc(x,3,14,20,14,C.woodL);rc(x,3,14,20,1,C.o);rc(x,3,27,20,1,C.o);rc(x,3,18,20,1,C.woodD);rc(x,3,23,20,1,C.woodD);rc(x,11,2,4,12,'#8a8a82');rc(x,5,2,16,3,'#6e6e66');rc(x,5,2,16,1,C.o);blob(x,22,24,2,2,'#f2911f','#ffc25a','#c76f0a',C.o)});
SP.pot=mk(26,28,function(x){rc(x,7,22,12,4,'#e8343a');rc(x,9,20,8,2,C.bY);blob(x,13,14,10,7,'#4a4a44','#6e6e66','#2b2a22',C.o);rc(x,4,8,18,3,'#6e6e66');rc(x,4,8,18,1,C.o);rc(x,6,9,14,1,'#f29a1f')});
SP.oven=mk(28,30,function(x){blob(x,14,16,12,12,'#d07a4a','#e89a6a','#a85a32',C.o);rc(x,8,18,12,10,'#2b2a22');rc(x,9,19,10,8,'#5a2a12');rc(x,11,24,6,2,'#f2911f');rc(x,10,2,4,8,'#8a8a82');rc(x,10,2,4,1,C.o)});
SP.flag=mk(20,34,function(x){rc(x,3,2,2,32,C.woodD);rc(x,3,2,1,32,C.woodL);rc(x,5,3,14,10,C.bG);rc(x,5,8,14,5,C.bO);blob(x,11,7,3,2,'#7cc142','#b8f07a','#3f8a2c',C.o);rc(x,5,3,14,1,C.o);rc(x,18,3,1,10,C.o)});
SP.sign=mk(24,22,function(x){rc(x,4,12,2,10,C.woodD);rc(x,18,12,2,10,C.woodD);rc(x,1,1,22,12,C.white);rc(x,1,1,22,1,C.o);rc(x,1,12,22,1,C.o);rc(x,3,3,18,8,C.bO);rc(x,5,4,14,6,C.bL);blob(x,6,4,2,2,'#5fa83a','#9ad860','#3f8a2c')});
SP.totem=mk(16,30,function(x){[['#24a724',0],['#f89301',9],['#ec2468',18]].forEach(function(b){rc(x,2,b[1]+2,12,9,b[0]);rc(x,2,b[1]+2,12,1,'#fff');rc(x,2,b[1]+10,12,1,C.o)});rc(x,6,4,4,5,'#fff');rc(x,6,13,4,5,'#fff');rc(x,6,22,4,5,'#fff')});
SP.bed=mk(32,16,function(x){rc(x,0,6,32,10,C.woodL);rc(x,0,6,32,1,C.o);rc(x,1,7,30,8,C.soilD);for(var i=0;i<9;i++){var c=['#ec5f8a',C.bY,C.white,C.bO][i%4];blob(x,3+i*3.3|0,8+(i%2)*3,1,1,c,'#fff',c,C.o)}});
SP.bench=mk(28,16,function(x){rc(x,2,6,24,3,C.woodL);rc(x,2,6,24,1,C.o);rc(x,2,1,24,3,C.woodL);rc(x,2,1,24,1,C.o);rc(x,4,9,2,6,C.woodD);rc(x,22,9,2,6,C.woodD)});
SP.scare=mk(20,30,function(x){rc(x,9,8,2,22,C.woodD);rc(x,2,12,16,2,C.woodD);rc(x,5,10,10,10,C.bG);rc(x,5,10,10,1,C.o);blob(x,10,6,3,3,'#e9d3a8','#f6e6c4','#c9ae7a',C.o);rc(x,4,2,12,2,C.bO);rc(x,7,0,6,3,C.bO);px(x,9,6,C.o);px(x,11,6,C.o)});
SP.dog=mk(16,12,function(x){blob(x,8,7,5,3,'#c98a4a','#e0a868','#9a6232',C.o);blob(x,13,4,2,2,'#c98a4a','#e0a868','#9a6232',C.o);px(x,14,3,C.o);rc(x,4,9,1,3,C.o);rc(x,11,9,1,3,C.o);px(x,2,5,'#9a6232')});

/* --- fazendeiro --- */
function farmer(dir,f){return mk(16,22,function(x){var skin='#f0c8a0',sh=C.bG,pa='#3b5a8a';
 rc(x,5,16,2,5+(f?1:0),pa);rc(x,9,16,2,5+(f?0:1),pa);rc(x,5,20+(f?1:0),2,1,C.woodD);rc(x,9,20+(f?0:1),2,1,C.woodD);
 rc(x,4,10,8,7,sh);rc(x,4,10,8,1,C.bGL);rc(x,4,16,8,1,'#46622a');rc(x,3,11,1,4+(f?1:0),skin);rc(x,12,11,1,4+(f?0:1),skin);
 if(dir!=='up'){px(x,6,12,C.bL);px(x,7,11,C.bL)}
 blob(x,8,6,3,3,skin,'#f8dcbc','#d8a880',C.o);
 if(dir==='down'){px(x,7,6,C.o);px(x,9,6,C.o);px(x,8,8,'#c47a5a')}else if(dir==='side'){px(x,10,6,C.o)}
 rc(x,4,2,8,2,C.bO);rc(x,5,1,6,1,C.bO);rc(x,4,1,8,1,C.o);if(dir==='down')rc(x,3,4,10,1,C.bOD);else if(dir==='side')rc(x,9,4,4,1,C.bOD);rc(x,6,2,3,1,C.bY)})}
['down','up','side'].forEach(function(d){SP['f_'+d+0]=farmer(d,0);SP['f_'+d+1]=farmer(d,1)});

/* ícones de itens (para os painéis) */
var ITEMS={
 ovo:{n:'Ovo',p:9,ic:'i_ovo'},leite:{n:'Leite',p:22,ic:'i_leite'},ovopata:{n:'Ovo de pata',p:16,ic:'i_ovopata'},la:{n:'Lã',p:30,ic:'i_la'},leitecabra:{n:'Leite de cabra',p:34,ic:'i_leitecabra'},trufa:{n:'Trufa',p:60,ic:'i_trufa'},
 laranja:{n:'Laranja',p:6,ic:'i_laranja'},maca:{n:'Maçã',p:9,ic:'i_maca'},banana:{n:'Banana',p:8,ic:'i_banana'},
 suco:{n:'Suco de laranja',p:30,ic:'i_suco'},vitamina:{n:'Vitamina',p:48,ic:'i_vitamina'},doce:{n:'Sopa de legumes',p:60,ic:'i_doce'},geleia:{n:'Geleia de morango',p:50,ic:'i_geleia'},bolo:{n:'Bolo de cenoura',p:72,ic:'i_bolo'},torta:{n:'Torta de maçã',p:66,ic:'i_torta'},
 p_carpa:{n:'Carpa',p:12,ic:'i_p_carpa'},p_perca:{n:'Perca',p:14,ic:'i_p_perca'},p_bagre:{n:'Bagre',p:18,ic:'i_p_bagre'},p_truta:{n:'Truta',p:24,ic:'i_p_truta'},p_robalo:{n:'Robalo',p:28,ic:'i_p_robalo'},p_lucio:{n:'Lúcio',p:36,ic:'i_p_lucio'},p_dourado:{n:'Dourado',p:55,ic:'i_p_dourado'},p_esturjao:{n:'Esturjão',p:80,ic:'i_p_esturjao'},p_peixeouro:{n:'Peixe-dourado',p:150,ic:'i_p_peixeouro'}
};
for(var _c in CROPS)ITEMS[_c]={n:CROPS[_c].n,p:CROPS[_c].p,ic:'r_'+_c};
var FISH=[['p_carpa',30,1],['p_perca',26,1],['p_bagre',18,2],['p_truta',12,3],['p_robalo',8,4],['p_lucio',5,5],['p_dourado',3,6],['p_esturjao',1.5,8],['p_peixeouro',.6,10]];
SP.i_ovo=mk(16,16,function(x){blob(x,8,9,4,5,'#fff6e8','#ffffff','#e6d6bc',C.o,'#fff')});
SP.i_leite=mk(16,16,function(x){rc(x,5,5,6,10,'#ffffff');rc(x,5,5,6,1,C.o);rc(x,5,14,6,1,C.o);rc(x,4,6,1,8,C.o);rc(x,11,6,1,8,C.o);rc(x,6,2,4,3,'#7fb9d6');rc(x,6,1,4,1,C.o);rc(x,5,9,6,3,C.bG)});
['laranja','maca','banana'].forEach(function(k){SP['i_'+k]=mk(16,16,function(x){x.drawImage(FRUITS[k],0,0,9,9,1,1,14,14)})});
function jar(c,l){return mk(16,16,function(x){rc(x,4,5,8,10,c);rc(x,4,5,8,1,C.o);rc(x,4,14,8,1,C.o);rc(x,3,6,1,8,C.o);rc(x,12,6,1,8,C.o);rc(x,5,6,2,6,l);rc(x,4,2,8,3,'#e0e0d6');rc(x,4,2,8,1,C.o);rc(x,5,9,6,3,'#fff')})}
SP.i_suco=mk(16,16,function(x){rc(x,4,4,8,11,'#f2911f');rc(x,4,4,8,1,'#ffc25a');rc(x,3,3,1,12,C.o);rc(x,12,3,1,12,C.o);rc(x,4,15,8,1,C.o);rc(x,9,1,1,6,'#e8343a');blob(x,12,4,2,2,'#f2911f','#ffc25a','#c76f0a',C.o)});
SP.i_vitamina=mk(16,16,function(x){rc(x,4,4,8,11,'#f6e08a');rc(x,4,4,8,2,'#fff6c8');rc(x,3,3,1,12,C.o);rc(x,12,3,1,12,C.o);rc(x,4,15,8,1,C.o);rc(x,9,1,1,6,C.bO)});
SP.i_doce=jar('#f29a1f','#ffc25a');SP.i_geleia=jar('#c8202a','#ff6a6a');
SP.i_bolo=mk(16,16,function(x){rc(x,2,7,12,7,'#e89a3a');rc(x,2,7,12,2,'#7a4a24');rc(x,2,7,12,1,C.o);rc(x,2,13,12,1,C.o);rc(x,1,8,1,6,C.o);rc(x,14,8,1,6,C.o);px(x,5,10,'#f2712b');px(x,10,11,'#f2712b')});
SP.i_torta=mk(16,16,function(x){blob(x,8,10,6,3,'#e0a868','#f6cc8a','#a8743a',C.o);for(var i=3;i<14;i+=3)rc(x,i,8,1,5,'#c8202a')});
function iconURL(k){var nm=ITEMS[k]?ITEMS[k].ic:k,s=(typeof A==='object'&&A[nm])||SP[nm];if(!s)return '';if(s.width>18||s.height>18){var cx_=s.getContext('2d'),dd=cx_.getImageData(0,0,s.width,s.height).data,x0=s.width,y0=s.height,x1=0,y1=0;for(var yy=0;yy<s.height;yy++)for(var xx=0;xx<s.width;xx++)if(dd[(yy*s.width+xx)*4+3]>0){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(yy<y0)y0=yy;if(yy>y1)y1=yy}if(x1>=x0){var cw=x1-x0+1,ch=y1-y0+1,src=s;s=mk(cw,ch,function(x){x.drawImage(src,x0,y0,cw,ch,0,0,cw,ch)})}}if(s.width>18||s.height>18){var sc=Math.min(32/s.width,32/s.height),dw=Math.round(s.width*sc),dh=Math.round(s.height*sc);return mk(32,32,function(x){x.imageSmoothingEnabled=false;x.drawImage(s,0,0,s.width,s.height,(32-dw)>>1,(32-dh)>>1,dw,dh)}).toDataURL()}var c=mk(32,32,function(x){x.drawImage(s,0,0,s.width,s.height,0,0,32,32)});return c.toDataURL()}
var ICON={};function ic(k){return ICON[k]||(ICON[k]=iconURL(k))}

/* ================= DADOS DO JOGO ================= */
var ANIMALS={galinha:{n:'Galinha',c:120,lv:2,feed:3,t:120,out:'ovo',max:8,xp:2,sp:'chki0'},pato:{n:'Pato',c:200,lv:3,feed:3,t:150,out:'ovopata',max:6,xp:3,sp:'duckw0',agua:1},ovelha:{n:'Ovelha',c:420,lv:5,feed:6,t:260,out:'la',max:5,xp:5,sp:'sheep0'},vaca:{n:'Vaca',c:600,lv:6,feed:8,t:240,out:'leite',max:4,xp:6,sp:'cow0'},cabra:{n:'Cabra',c:700,lv:7,feed:8,t:280,out:'leitecabra',max:4,xp:7,sp:'goat0'},porco:{n:'Porco',c:950,lv:9,feed:10,t:400,out:'trufa',max:3,xp:9,sp:'pig0'}};
function rcpDesc(R){var L=[];R.forEach(function(r){var n=ITEMS[r.out].n.toLowerCase();if(L.indexOf(n)<0)L.push(n)});if(L.length<=2)return'Faz '+L.join(' e ');if(L.length===3)return'Faz '+L[0]+', '+L[1]+' e '+L[2];return'Faz '+L[0]+', '+L[1]+' e mais '+(L.length-2)+' receitas'}
var TREES={laranjeira:{n:'Laranjeira',c:260,lv:3,t:5400,out:'laranja',q:6,fr:'laranja'},macieira:{n:'Macieira',c:420,lv:6,t:10800,out:'maca',q:6,fr:'maca'},bananeira:{n:'Bananeira',c:560,lv:8,t:18000,out:'banana',q:8,fr:'banana'}};
var MACH={prensa:{n:'Prensa de sucos',c:120,lv:4,sp:'press',r:[{out:'suco',in:{laranja:3},t:60},{out:'vitamina',in:{banana:2,leite:1},t:90}]},
 tacho:{n:'Tacho de doces',c:180,lv:5,sp:'pot',r:[{out:'geleia',in:{morango:4},t:90},{out:'doce',in:{batata:2,cebola:1},t:120}]},
 forno:{n:'Forno a lenha',c:260,lv:7,sp:'oven',r:[{out:'bolo',in:{cenoura:4,ovo:2},t:120},{out:'torta',in:{maca:3,ovo:1},t:150}]}};
var DECO={bandeira:{n:'Bandeira Carinho da Terra',c:30,lv:1,sp:'flag'},placa:{n:'Placa Minas Frutt',c:40,lv:2,sp:'sign'},totem:{n:'Totem ABC San Marino',c:50,lv:3,sp:'totem'},canteiro:{n:'Canteiro de flores',c:25,lv:1,sp:'flower0'},banco:{n:'Fardo de feno',c:20,lv:1,sp:'hay1'},espantalho:{n:'Espantalho',c:60,lv:2,sp:'scare',fx:'Afasta os passarinhos: a horta fica protegida'},cachorro:{n:'Gata Pipoca',c:90,lv:4,sp:'cat0',fx:'Espanta metade dos passarinhos'}};
var STORES=['Minas Frutt · Centro','Minas Frutt · Sagrado Coração','Carinho da Terra · Arcos','Carinho da Terra · Betânia','Carinho da Terra · Grajaú','Carinho da Terra · Barreiro','ABC San Marino · Neves'];
var FIELD=FZ_MAP.field,SIZES=[[4,3],[6,4],[8,5],[10,6],[12,7],[14,8],[16,10]],EXP=[{c:0,lv:1},{c:250,lv:2},{c:700,lv:4},{c:1500,lv:6},{c:3000,lv:9},{c:5500,lv:12},{c:9000,lv:15}];
var TREE_SLOTS=FZ_MAP.trees,MACH_SLOTS=FZ_MAP.mach,POND=FZ_MAP.pond;
function xpNeed(l){return l<=2?Math.round((10*l*l+15*l)*1.3):22*l*l+30*l}

/* ================= ESTADO ================= */
var S;
var FZ_ERA=2;
var FZPC=(function(){try{return matchMedia('(hover:hover) and (pointer:fine)').matches}catch(e){return false}})();
function fresh(){return{v:4,era:FZ_ERA,place:[],dinv:{},pets:[],house:{lv:1},pens:{},cut:{},casa:{place:[],fl:0,wl:0},coins:40,xp:0,lv:1,size:0,crops:{},animals:[],trees:[],mach:[],deco:[],inv:{},seeds:{cenoura:6,morango:3},orders:[],best:0,tut:0,last:now(),sound:true,rain:0,pestT:now()+30000,ordT:0}}
function fieldSize(){return SIZES[S.size]}
function inField(tx,ty){var s=fieldSize();return tx>=FIELD.x&&ty>=FIELD.y&&tx<FIELD.x+s[0]&&ty<FIELD.y+s[1]}
function inFieldAll(tx,ty){return tx>=FIELD.x&&ty>=FIELD.y&&tx<FIELD.x+FIELD.w&&ty<FIELD.y+FIELD.h}
function key(x,y){return x+','+y}
function add(k,q){S.inv[k]=(S.inv[k]||0)+q}

/* ================= SOM (WebAudio leve) ================= */
var AC=null;function beep(f,d,type,vol){if(!S.sound)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();var o=AC.createOscillator(),g=AC.createGain();o.type=type||'square';o.frequency.value=f;g.gain.value=vol||.04;o.connect(g);g.connect(AC.destination);var t=AC.currentTime;g.gain.setValueAtTime(vol||.04,t);g.gain.exponentialRampToValueAtTime(.0001,t+(d||.1));o.start(t);o.stop(t+(d||.1))}catch(e){}}
var SFX={hoe:function(){var j=.93+Math.random()*.14;beep(140*j,.07,'triangle',.06);beep(95*j,.05,'square',.03)},plant:function(){var j=.93+Math.random()*.14;beep(520*j,.06);beep(780*j,.06)},water:function(){var j=.93+Math.random()*.14;beep(900*j,.05,'sine',.05);setTimeout(function(){beep(1200*j,.05,'sine',.04)},50)},
 harvest:function(){var j=.94+Math.random()*.12;beep(660*j,.06);setTimeout(function(){beep(990*j,.08)},60)},coin:function(){beep(1320,.05);setTimeout(function(){beep(1760,.07)},50)},up:function(){[523,659,784,1046].forEach(function(f,i){setTimeout(function(){beep(f,.12,'square',.05)},i*90)})},bad:function(){beep(180,.12,'sawtooth',.04)}};

/* ================= FUNDO ESTÁTICO ================= */
var bg=document.createElement('canvas');bg.width=WW;bg.height=WH;var B=bg.getContext('2d');B.imageSmoothingEnabled=false;
/* ===== arte: Farm RPG Tiny Asset Pack (EmanuelleDev) ===== */
var A={},AOK=false,ASEA='primavera',BGI={};
function season(){var m=new Date().getMonth();return m===11||m<=1?'verao':m<=4?'outono':m<=7?'outono':'primavera'}
ASEA=season();
function aget(n){return A[n.replace('{s}',ASEA)]}
(function(){
 var img=new Image();img.onload=function(){
  for(var k in FZ_POS){(function(k){var p=FZ_POS[k];A[k]=mk(p[2],p[3],function(x){x.drawImage(img,p[0],p[1],p[2],p[3],0,0,p[2],p[3])})})(k)}A.floor_0=fxPiso();
  for(var c in CROPS){SP['r_'+c]=A['r_'+c]}
  ['ovo','leite','laranja','maca','banana','suco','vitamina','doce','geleia','bolo','torta'].forEach(function(k){var a=A['i_'+k];if(a)SP['i_'+k]=mk(16,16,function(x){x.drawImage(a,(16-a.width)>>1,(16-a.height)>>1)})});
  /* quartos do solo arado: seco (bloco 0) e molhado (bloco 12) */
  var ss=A.soilsheet;A.soilQ={};['d','w'].forEach(function(t,bi){var bx=bi*192;var Q={full:[[144,32],[152,32],[144,40],[152,40]],oTL:[0,48],oTR:[8,48],oBL:[0,56],oBR:[8,56],eT1:[32,48],eT2:[40,48],eB1:[32,56],eB2:[40,56],eL1:[0,16],eL2:[0,24],eR1:[8,16],eR2:[8,24],iTL:[32,16],iTR:[24,16],iBL:[32,8],iBR:[24,8]},o={};
   for(var q in Q){var v=Q[q];if(q==='full')o.full=v.map(function(p){return mk(8,8,function(x){x.drawImage(ss,bx+p[0],p[1],8,8,0,0,8,8)})});else(function(q,v){o[q]=mk(8,8,function(x){x.drawImage(ss,bx+v[0],v[1],8,8,0,0,8,8)})})(q,v)}
   A.soilQ[t]=o});
  for(var q in ICON)delete ICON[q];
  AOK=true;ambInit();hud();if($('fzSeedBar').classList.contains('on'))renderSeeds()};
 img.src=FZ_ATLAS;
 for(var s in FZ_BG){(function(s){var b=new Image();b.onload=function(){BGI[s]=b;if(s===ASEA)drawBG()};b.src=asrc(FZ_BG[s])})(s)}
})();
var PATHS=[];
/* manchas de terra marrom do mapa original pareciam sombra de árvore à noite: viram grama */
var MUDC={};
function limpaManchas(){try{var ck=ASEA,L=MUDC[ck];if(!L){L=[];var W=WW,d=B.getImageData(0,0,WW,WH),D=d.data;
 for(var ty=0;ty<MH;ty++)for(var tx=0;tx<MW;tx++){if(terr(tx,ty)!=='g')continue;var pw=false;for(var oy=-1;oy<=1&&!pw;oy++)for(var ox=-1;ox<=1;ox++){var tw=terr(tx+ox,ty+oy);if(tw&&tw!=='g'&&tw!=='d'){pw=true;break}}if(pw)continue;var n=0,bc=-1,i0;
  for(var y=0;y<16&&n<4;y++){i0=((ty*16+y)*W+tx*16)*4;for(var x=0;x<16;x++){var i=i0+x*4,r=D[i],g=D[i+1],b=D[i+2];if(r>g&&r>95&&g<120&&b<80)n++}}
  if(n<4)continue;var cnt={},best=0;for(y=0;y<16;y+=3)for(x=0;x<16;x+=3){i=((ty*16+y)*W+tx*16+x)*4;if(D[i+1]>D[i]){var c=(D[i]<<16)|(D[i+1]<<8)|D[i+2];cnt[c]=(cnt[c]||0)+1;if(cnt[c]>best){best=cnt[c];bc=c}}}
  if(bc>=0)L.push([tx,ty,'#'+('00000'+bc.toString(16)).slice(-6)])}MUDC[ck]=L}
 for(var k=0;k<L.length;k++){B.fillStyle=L[k][2];B.fillRect(L[k][0]*TS,L[k][1]*TS,TS,TS)}}catch(e){}}
/* terra molhada: quando chove a terra escurece e vai secando devagar depois da chuva */
var WETBG=null;
function molhado(t){if(!S)return 0;if(S.rain>t){var ini=S.rainIni||(S.rain-300000);return Math.max(0,Math.min(1,(t-ini)/40000))}if(!S.rain)return 0;return Math.max(0,1-(t-S.rain)/600000)}
function terraMolhadaMask(){try{var d=B.getImageData(0,0,WW,WH),D=d.data,n=0;for(var i=0;i<D.length;i+=4){var r=D[i],g=D[i+1],b=D[i+2];if(D[i+3]>200&&r>150&&r>g+30&&g>b+25){D[i]=r*.56|0;D[i+1]=g*.5|0;D[i+2]=b*.52|0;D[i+3]=255;n++}else D[i+3]=0}
 if(!n){WETBG=null;return}if(!WETBG)WETBG=document.createElement('canvas');WETBG.width=WW;WETBG.height=WH;WETBG.getContext('2d').putImageData(d,0,0)}catch(e){WETBG=null}}
var BGQ=0;function drawBG(){if(BGQ)return;BGQ=1;setTimeout(function(){BGQ=0;drawBGNow()},0)}
function drawBGNow(){B.clearRect(0,0,WW,WH);var b=BGI[ASEA];if(b){B.drawImage(b,0,0)}else{B.fillStyle='#79bf56';B.fillRect(0,0,WW,WH)}if(typeof YARD!=='undefined')yardPaint(b);if(b)limpaManchas();if(typeof gramaDetalhe!=='undefined')gramaDetalhe();terraMolhadaMask()}
var SMALLPL={rose:1,flower0:1,flower1:1,flower2:1,flower3:1,bluefl:1,mush_r:1,mush_g:1,fern:1,tallgrass:1,g_tall:1,g_tall2:1,g_fern:1,g_fern2:1,g_reed:1};
var STATIC=FZ_MAP.obj.filter(function(o){return!o.bg&&o.n!=='beehive2'}),BGOBJ=FZ_MAP.obj.filter(function(o){return o.bg});
/* ================= CASA PERTO DA HORTA: a casa, o correio, a caixa de entrega e o baú ficam ao lado da horta; as máquinas ficam logo ao lado ================= */
(function(){var MV={house:[448,192],mailbox:[410,270],shipbox:[402,300],chest:[553,290]};
 FZ_MAP.obj.forEach(function(o){var p=MV[o.n];if(p){o.x=p[0];o.y=p[1]}});
 FZ_MAP.home=[30,20];
 /* onde a casa ficava vira chão livre (lá monta a barraca das festas) */
 for(var y=5;y<=7;y++){var r=FZ_MAP.walk[y];FZ_MAP.walk[y]=r.slice(0,52)+'.......'+r.slice(59)}
 /* vagas das máquinas: ao lado da casa, em três fileiras */
 var M=[[36,17],[39,17],[42,17],[45,17],[36,15],[39,15],[42,15],[45,15],[39,13],[42,13]];FZ_MAP.mach.length=0;M.forEach(function(s){FZ_MAP.mach.push(s)});
 /* tira o capim que ficaria por baixo da casa */
 var N=FZ_MAP.nat;if(N)for(var i=N.length-1;i>=0;i--){var n=N[i];if(n[2]>=25&&n[2]<=46&&n[3]>=12&&n[3]<=19)N.splice(i,1)}})();

/* ================= CHÃO DO QUINTAL + ITENS NOVOS DE DECORAÇÃO (quem decora é o jogador) ================= */
var YARD={x:26,y:14,w:20,h:6},STONES=[],SCENB={};
(function(){
 /* sem a ponte velha no rio (não levava a lugar nenhum) */
 for(var i=STATIC.length-1;i>=0;i--)if(STATIC[i].n==='pier')STATIC.splice(i,1);
 for(i=FZ_MAP.obj.length-1;i>=0;i--)if(FZ_MAP.obj[i].n==='pier')FZ_MAP.obj.splice(i,1);
 /* o chão de terra do quintal vira grama: o jogador monta o quintal do jeito dele */
 var T=FZ_MAP.terrain;for(var y=YARD.y;y<YARD.y+YARD.h;y++){var r=T[y];T[y]=r.slice(0,YARD.x)+new Array(YARD.w+1).join('g')+r.slice(YARD.x+YARD.w)}
 var N=FZ_MAP.nat||[];for(var j=N.length-1;j>=0;j--){var q=N[j];if(q[0]!=='t'&&q[2]>=YARD.x&&q[2]<YARD.x+YARD.w&&q[3]>=13&&q[3]<=19)N.splice(j,1)}
 /* caminhos: pisos desenhados aqui, colocados pelo jogador */
 function stones(x,base,dark,light,hi,moss){var h=0;[[1,1,7,6],[9,1,6,5],[1,8,6,7],[8,7,7,8]].forEach(function(r,k){var X0=r[0],Y0=r[1],w=r[2],hh=r[3];rc(x,X0+1,Y0,w-2,hh,dark);rc(x,X0,Y0+1,w,hh-2,dark);rc(x,X0+1,Y0+1,w-2,hh-2,base);rc(x,X0+1,Y0+1,w-3,1,hi);rc(x,X0+1,Y0+hh-2,w-2,1,light);if(moss){rc(x,X0+1,Y0+hh-2,3,1,'#5f9a35');px(x,X0+w-2,Y0+1,'#7fbf48');px(x,X0,Y0+hh-3,'#5f9a35')}})}
 SP.pv_pedra=mk(16,16,function(x){stones(x,'#b9b6a8','#5c5a52','#8f8c80','#dcd9cc',0)});
 SP.pv_musgo=mk(16,16,function(x){stones(x,'#9fa395','#4c5444','#7d8572','#c4c9b8',1)});
 SP.pv_madeira=mk(16,16,function(x){for(var k=0;k<3;k++){var y0=k*5+1;rc(x,0,y0,16,5,'#4a2c14');rc(x,0,y0,16,4,k%2?'#9a6a3a':'#a8763f');rc(x,0,y0,16,1,'#c8955a');px(x,(k*7+3)%14,y0+2,'#6b4220');px(x,(k*5+11)%15,y0+1,'#6b4220')}});
 SP.pv_tijolo=mk(16,16,function(x){rc(x,0,0,16,16,'#7a3a22');for(var k=0;k<4;k++){var y0=k*4,o=k%2?4:0;for(var m=-1;m<3;m++){var x0=m*8+o;rc(x,x0+1,y0+1,7,3,'#c0603a');rc(x,x0+1,y0+1,7,1,'#e08458')}}});
 SP.pv_cascalho=mk(16,16,function(x){rc(x,0,0,16,16,'#cbb48a');var c=['#9c8a68','#e6d6b0','#857456','#b8a27a'];for(var k=0;k<34;k++){var h=(k*2654435761)>>>0;px(x,h%16,(h>>5)%16,c[k%4])}});
 SP.pv_flor=mk(16,16,function(x){stones(x,'#c9c2b0','#6a6458','#9a9284','#e6e0d0',0);px(x,8,7,'#f27aa8');px(x,7,8,'#f27aa8');px(x,8,8,'#ffd23a');px(x,14,14,'#fff');px(x,15,15,'#ffd23a')});
 /* fogueira animada (acende de noite e esquenta o lugar) */
 for(var f=0;f<4;f++)(function(f){SP['fogo'+f]=mk(16,18,function(x){rc(x,2,14,12,3,'#3b2412');[[1,13],[4,15],[9,15],[12,13]].forEach(function(p){rc(x,p[0],p[1],3,3,'#8a8a82');px(x,p[0],p[1],'#b8b8ae')});rc(x,4,12,8,2,'#6b4220');rc(x,5,11,6,1,'#93602d');var fl=[[6,10,4,'#e04a1a'],[7,7,2,'#f2712b'],[5,8,1,'#f9a019'],[10,9,1,'#f9a019'],[7,9,2,'#ffd23a']];fl.forEach(function(q,i){var dy=((f+i)%3)-1;rc(x,q[0],q[1]+dy,q[2],10-q[1]-dy,q[3])});px(x,8,4+(f%2),'#ffd23a');px(x,6+(f%3),5,'#f2712b')})})(f);
 var NOVOS=[
  {k:'pv_pedra',n:'Caminho de pedra',g:'caminhos',c:6,lv:1,flat:1},{k:'pv_cascalho',n:'Caminho de cascalho',g:'caminhos',c:4,lv:1,flat:1},
  {k:'pv_madeira',n:'Caminho de tábuas velhas',g:'caminhos',c:8,lv:2,flat:1},{k:'pv_musgo',n:'Pedra musgosa',g:'caminhos',c:10,lv:3,flat:1},
  {k:'pv_tijolo',n:'Caminho de tijolinho',g:'caminhos',c:12,lv:4,flat:1},{k:'pv_flor',n:'Pedras com florzinhas',g:'caminhos',c:14,lv:5,flat:1},
  {k:'fH',n:'Cerca de madeira',g:'cercas',c:20,lv:1},{k:'fP',n:'Mourão de madeira',g:'cercas',c:10,lv:1},
  {k:'bushT',n:'Arbusto',g:'jardim',c:20,lv:1},{k:'bush_f',n:'Arbusto florido',g:'jardim',c:25,lv:2},
  {k:'flower5',n:'Canteiro branco',g:'jardim',c:30,lv:3},{k:'bluefl',n:'Flor azul grande',g:'jardim',c:20,lv:2},{k:'orfl',n:'Flor laranja grande',g:'jardim',c:20,lv:2},
  {k:'well',n:'Poço com telhado',g:'fazenda',c:380,lv:5,fw:2},
  {k:'fogo',n:'Fogueira',g:'luz',c:150,lv:3,spr:'fogo',anim:4,light:48}];
 NOVOS.forEach(function(c){if(!FZ_CAT.cat.some(function(o){return o.k===c.k}))FZ_CAT.cat.push(c)});
})();
/* grama do quintal copiada de um pedaço de grama lisa do próprio mapa (muda junto com a estação) */
function yardPaint(b){var Y=YARD,sx=50*TS,sy=41*TS;if(!b)return;for(var y=0;y<Y.h;y+=4)for(var x=0;x<Y.w;x+=4){var w=Math.min(4,Y.w-x),h=Math.min(4,Y.h-y);B.drawImage(b,sx,sy,w*TS,h*TS,(Y.x+x)*TS,(Y.y+y)*TS,w*TS,h*TS)}}

drawBG();
function setSeason(s){ASEA=s;drawBG();toast({primavera:'Primavera na fazenda!',verao:'Verão na fazenda!',outono:'Outono na fazenda!'}[s])}

/* ================= CÂMERA ================= */
var cam={x:0,y:0,z:3},DPR=1,VW=0,VH=0;
function resize(){DPR=Math.min(typeof QDPR==='number'?QDPR:2,window.devicePixelRatio||1);var r=cv.getBoundingClientRect();VW=r.width;VH=r.height;cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR);
 var minZ=SCENE==='casa'?Math.min(VW/WW,(VH-110)/WH)*.92:Math.max(VW/WW,VH/WH);cam.minZ=minZ;cam.z=clamp(cam.z,minZ,6);clampCam()}
function clampCam(){var vw=VW/cam.z,vh=VH/cam.z,pb=(SCENE==='casa'?0:150)/cam.z,pt=(SCENE==='casa'?0:40)/cam.z;cam.x=vw>WW?(WW-vw)/2:clamp(cam.x,0,WW-vw);cam.y=vh>WH+pb+pt?(WH-vh)/2:clamp(cam.y,-pt,WH-vh+pb)}
function centerOn(wx,wy){cam.x=wx-VW/cam.z/2;cam.y=wy-VH/cam.z/2;clampCam()}
function toWorld(cx,cy){var r=cv.getBoundingClientRect();return{x:cam.x+(cx-r.left)/cam.z,y:cam.y+(cy-r.top)/cam.z}}
function zoomAt(f,cx,cy){var w=toWorld(cx,cy);cam.z=clamp(cam.z*f,cam.minZ||1,6);var r=cv.getBoundingClientRect();cam.x=w.x-(cx-r.left)/cam.z;cam.y=w.y-(cy-r.top)/cam.z;clampCam()}

/* ================= FAZENDEIRO E FILA DE AÇÕES ================= */
var F={x:FZ_MAP.home[0]*TS+8,y:FZ_MAP.home[1]*TS+12,dir:'down',flip:false,moving:false,q:[],t:null,act:0};
function enqueue(tx,ty,fn,ox,oy){if(F.q.length>40)return;F.q.push({x:tx*TS+(ox||0),y:ty*TS+(oy===undefined?10:oy),fn:fn})}
function stepFarmer(dt){
 if(F.hold>0){F.hold-=dt;if(F.anim)F.anim.t+=dt*1000;F.moving=false;return}
 if(!F.t&&F.q.length)F.t=F.q.shift();
 if(F.t){var dx=F.t.x-F.x,dy=F.t.y-F.y,d=Math.hypot(dx,dy),sp=(F.q.length>8?150:F.q.length>3?115:88)*dt*(buffOn('sp')?1.35:1)*montMul()*SPD()*(F.swim?.55:1);F.moving=d>2;F.run=F.moving&&F.q.length>3&&!MONT&&!F.swim;
  var adx=Math.abs(dx),ady=Math.abs(dy);if(adx>ady*1.25||(F.dir==='side'&&adx>ady*.8)){F.dir='side';if(adx>1)F.flip=dx<0}else if(ady>1)F.dir=dy<0?'up':'down';
  if(d<=sp){F.x=F.t.x;F.y=F.t.y;var fn=F.t.fn;F.t=null;F.moving=false;if(fn){F.act=.18;fn()}}else{F.x+=dx/d*sp;F.y+=dy/d*sp}}
 if(F.act>0)F.act-=dt;if(F.anim)F.anim.t+=dt*1000;
}

/* ================= REGRAS ================= */
var tool='enxada',seed='cenoura',FISHING=null;
/* ================= HORTA VIVA: estrelas, mato, adubo, combo, colheita dourada e maestria ================= */
var MLV=[10,40,120,300],MNOME=['Aprendiz','Bronze','Prata','Ouro','Diamante'],MCOR=['#d9c7a0','#d08a45','#c9d2da','#f6c445','#8fe6ff'],CMB={n:0,t:0};
function mLv(k){var n=(S.mast&&S.mast[k])||0,l=0;while(l<MLV.length&&n>=MLV[l])l++;return l}
function wStops(cr){return cr.t<=120?[0]:cr.t<=900?[0,.5]:[0,.35,.7]}
function nextW(c){var s=wStops(CROPS[c.c]),f=c.g/(CROPS[c.c].t*1000);for(var i=0;i<s.length;i++)if(s[i]>f+1e-4)return s[i];return 1}
function lateWin(cr){return Math.max(180000,cr.t*100)}
function stars(c){return 1+(c.l?0:1)+(c.f?1:0)}
function goldP(c){return .03+(stars(c)-1)*.02+mLv(c.c)*.015}
function weedSp(){return SP.weed||(SP.weed=mk(16,16,function(x){var d='#2f5a1a',g='#6a9a2a',l='#b6d24e';rc(x,3,10,1,5,d);rc(x,2,8,1,3,g);rc(x,4,7,1,3,g);rc(x,1,7,1,1,l);rc(x,5,6,1,1,l);rc(x,12,11,1,4,d);rc(x,11,9,1,3,g);rc(x,13,8,1,3,g);rc(x,10,8,1,1,l);rc(x,14,7,1,1,l);rc(x,7,12,1,3,d);rc(x,6,11,1,2,g);rc(x,8,10,1,2,g);rc(x,8,9,1,1,'#e9d44a')}))}
function adSp(){return SP.adubo||(SP.adubo=mk(16,16,function(x){rc(x,4,4,8,11,'#8a5a2b');rc(x,4,4,8,1,C.o);rc(x,4,14,8,1,C.o);rc(x,3,5,1,9,C.o);rc(x,12,5,1,9,C.o);rc(x,5,2,6,2,'#b07a44');rc(x,6,1,4,1,C.o);rc(x,6,3,4,1,'#6b4220');rc(x,6,8,4,4,'#5fa83a');rc(x,7,7,2,1,'#9ad860');rc(x,7,9,2,2,'#9ad860')}))}
function adHud(){aspHud();var e=$('fzAdN');if(e){var n=S.adubo||0;e.textContent=n;e.style.display=n?'':'none'}var m=$('fzCadN');if(m){var r=cadReady();m.textContent=r?'!':'';m.style.display=r?'':'none'}}
function cadReady(){return false}
function comboHit(wx,wy){var t=Date.now();CMB.n=t-CMB.t<3200?CMB.n+1:1;CMB.t=t;var el=$('fzCombo');
 if(CMB.n>=2){beep(520+Math.min(CMB.n,18)*60,.07,'square',.045);if(el){el.innerHTML='Combo <b>x'+CMB.n+'</b>';el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(function(){el.classList.remove('on')},1600)}}
 if(CMB.n%5===0){var b=CMB.n*2;S.coins+=b;setTimeout(function(){SFX.coin()},120);float(wx,wy-26,null,'+'+b+' moedas de combo!');if(CMB.n>(S.cmbBest||0))S.cmbBest=CMB.n}}
function harvest(k,c,wx,wy){var cr=CROPS[c.c],s=stars(c),lv0=mLv(c.c),gold=!!c.au,q=s+(Math.random()<lv0*.1?1:0)+(gold?3:0),xp=cr.xp*(gold?2:1)+(s-1);
 cxAdd(c.c,q);delete S.crops[k];S.till[k]=1;S.mast=S.mast||{};S.mast[c.c]=(S.mast[c.c]||0)+1;
 SFX.harvest();shake(gold?.55:.1);popItem(ITEMS[c.c].ic,wx,wy);particles(wx,wy+6,'#7fc04a',6);if(gold)evLog('dourada');gain(xp,gold?cr.p*2:0,wx,wy,ITEMS[c.c].ic);float(wx,wy-8,null,'+'+q+' '+cr.n+' '+'★★★'.slice(0,s));
 if(gold){S.gold=S.gold||{};S.gold[c.c]=(S.gold[c.c]||0)+1;for(var i=0;i<14;i++)parts.push({x:wx,y:wy-6,vx:(Math.random()-.5)*90,vy:-Math.random()*90-20,c:i%2?'#ffd23a':'#fff6b0',a:1.1});[1046,1318,1568,2093].forEach(function(f,i){setTimeout(function(){beep(f,.1,'square',.045)},i*70)});toast('COLHEITA DOURADA! '+cr.n+' de ouro: +'+q+' e '+cr.p*2+' moedas.',3800)}
 if(Math.random()<.12+lv0*.04){S.seeds[c.c]=(S.seeds[c.c]||0)+1;float(wx,wy-18,null,'+1 semente');renderSeeds()}
 comboHit(wx,wy);
 var lv1=mLv(c.c);if(lv1>lv0){var rw=Math.round(cr.p*4*lv1),ad=lv1*2;S.coins+=rw;S.adubo=(S.adubo||0)+ad;SFX.up();confetti();toast('Maestria '+MNOME[lv1]+' em '+cr.n+'! +'+rw+' moedas e +'+ad+' adubos. Agora cresce '+lv1*5+'% mais rápido e rende mais.',5200)}
 if(s<3)tip('estrela','Cada ★ é 1 produto a mais. Ganhe ★ regando na hora e usando Adubo. Às vezes sai colheita DOURADA!',{el:'#fzCad'});
 adHud();tutDone('colher');mprog('colher');save()}
function renderCad(){var T=$('fzPTitle');T.textContent='Caderno da Horta';var gd=S.gold||{},tg=0,th=0;for(var g in gd)tg+=gd[g];for(var m in (S.mast||{}))th+=S.mast[m];
 var h='<p class="fz-p">Cada colheita conta. Quanto mais você planta uma cultura, mais ela rende: sobe de medalha, cresce mais rápido, dá colheita extra e tem mais chance de sair <b>dourada</b>.</p><div class="fz-qrow"><span><b>★</b> base</span><span><b>★</b> regou na hora</span><span><b>★</b> adubou</span><span class="au"><b>✦</b> dourada: +3 e moedas</span></div><p class="fz-p small">Colheitas: <b>'+th+'</b> · Douradas: <b>'+tg+'</b> · Maior combo: <b>'+(S.cmbBest||0)+'</b> · Adubo: <b>'+(S.adubo||0)+'</b></p><ul class="fz-list">';
 Object.keys(CROPS).forEach(function(k){var cr=CROPS[k];if(cr.lv>S.lv)return;var n=(S.mast&&S.mast[k])||0,l=mLv(k),nx=MLV[l],a=MLV[l-1]||0,pr=nx?Math.min(100,(n-a)/(nx-a)*100):100;
  h+=line(ic('r_'+k),cr.n+' <i class="fz-med" style="background:'+MCOR[l]+'">'+MNOME[l]+'</i>',n+' colhidas'+(gd[k]?' · '+gd[k]+' douradas':'')+(nx?' · faltam '+(nx-n)+' para '+MNOME[l+1]:' · maestria máxima')+'<span class="fz-mbar"><i style="width:'+pr+'%"></i></span>','<em>'+(l?'+'+l*5+'% vel.<br>'+l*10+'% extra':'')+'</em>')});
 h+='</ul>';$('fzBody').innerHTML=h;$('fzPCoins').textContent=S.coins}
function cropAt(tx,ty){return S.crops[key(tx,ty)]}
function cropState(c){var cr=CROPS[c.c],dur=cr.t*1000,f=c.g/dur;return{f:f,ready:f>=1,thirsty:!c.p&&f<1&&f>=c.w-0.0001}}
function gain(xp,coins,wx,wy,icon){if(xp){S.xp+=xp;while(S.xp>=xpNeed(S.lv)){S.xp-=xpNeed(S.lv);S.lv++;levelUp()}}if(coins){S.coins+=coins}if(wx!==undefined)float(wx,wy,icon,(coins?'+'+coins:'')+(xp?'  +'+xp+'xp':''));hud()}
function act(tx,ty,free){
 var k=key(tx,ty),c=S.crops[k],wx=tx*TS+8,wy=ty*TS;var oS_=OCC[k];if(oS_&&!oS_.flat&&SCENE==='fora'&&!c){if(!free)toast('Aqui tem um espantalho. Para mudar de lugar, use o botão Decorar.');return}if(tool==='aspersor'){sprTool(tx,ty);return}if(S.spr&&S.spr[k]){toast('Aspersor: rega sozinho as 8 casas em volta. Para tirar, use a ferramenta Aspersor nele.',3200);return}
 if(c){var st=cropState(c);
  if(c.p){c.p=0;c.pt=0;SHOO.push({x:wx,y:wy,vx:(Math.random()<.5?-1:1)*70,vy:-60,t:2});SFX.harvest();gain(2,1,wx,wy);float(wx,wy-10,null,'Xô!');tutDone('praga');save();return}
  if(c.e){c.e=0;SFX.hoe();shake(.08);sq(c,1.4);particles(wx,wy+6,'#4f8f2b',9);gain(1,0);if(Math.random()<.35){S.adubo=(S.adubo||0)+1;float(wx,wy-12,null,'Mato virou +1 adubo!');adHud()}else float(wx,wy-10,null,'Arrancou o mato!');save();return}
  if(st.ready){harvest(k,c,wx,wy);return}
  if(tool==='adubo'){if(c.f){toast(CROPS[c.c].n+' já foi adubada. Cada planta aceita um adubo.');return}if(!(S.adubo>0)){toast('Sem adubo. Arranque o mato da horta (às vezes vira adubo) ou compre no Hortifruti da vila.',3600);return}S.adubo--;c.f=1;SFX.plant();sq(c);particles(wx,wy+6,'#6b4220',10);float(wx,wy-10,null,'Adubada! +1 ★');adHud();save();return}
  if(tool==='regador'||st.thirsty){if(st.thirsty){if(!free&&!useEn(ECOST.regar,'regar'))return;sq(c,.8);var late=c.l;c.w=nextW(c);c.d=0;c.wet=1;if(!late)float(wx,wy-12,null,'Na hora! ★');gain(1,0);F.anim={k:'fa',t:0,d:560};SFX.water();particles(wx,wy+2,C.waterL,9);particles(wx,wy+6,'#ffffff',3);tutDone('regar');mprog('regar');save()}else if(tool==='regador'){toast(CROPS[c.c].n+' já foi regada. Pronta em '+fmt((1-st.f)*CROPS[c.c].t)+'.')}return}
  var left=Math.ceil((1-st.f)*CROPS[c.c].t),sc=stars(c);toast(CROPS[c.c].n+': pronto em '+fmt(left)+' · '+'★★★'.slice(0,sc)+'☆☆☆'.slice(0,3-sc)+(c.f?'':' (falta adubo)')+(c.l?' (regou tarde)':''),3000);return}
 if(!S.till[k]){if(tool==='enxada'){if(!free&&!useEn(ECOST.arar,'arar'))return;S.till[k]=1;F.anim={k:'fh',t:0,d:420};SFX.hoe();shake(.1);particles(wx,wy+10,C.soilD,9);particles(wx,wy+8,'#a0784a',4);tutDone('arar');save()}else toast('Use a enxada primeiro.');return}
 if(tool==='semente'||tool==='enxada'&&false){
  if(!(S.seeds[seed]>0)){semSemente(seed);return}
  S.seeds[seed]--;S.crops[k]={c:seed,g:0,w:S.rain>now()?nextW({c:seed,g:0}):0,p:0};sq(S.crops[k],1.6);particles(wx,wy+10,C.soilD,4);gain(1,0);SFX.plant();tutDone('plantar');mprog('plantar');renderSeeds();save();return}
 if(tool==='enxada')toast('Terra pronta. Escolha Sementes para plantar.');else if(tool==='regador')toast('Plante algo antes de regar.');
}
function fmt(s){s=Math.max(0,Math.round(s));if(s>=3600){var hh=Math.floor(s/3600),mm=Math.floor(s%3600/60);return hh+'h'+(mm?' '+mm+'min':'')}return s>=60?Math.floor(s/60)+'min '+(s%60?s%60+'s':''):s+'s'}
function tickWorld(dt){
 var ms=dt*1000,t=now();
 var SPC=sprCover();for(var k in S.crops){var c=S.crops[k],cr0=CROPS[c.c],dur=cr0.t*1000;if(c.p)continue;if((S.rain>t||SPC[k])&&c.w<1&&c.g/dur>=c.w-1e-4){c.w=nextW(c);c.d=0;if(SPC[k]&&!(S.rain>t))SPRT[SPC[k]]=t}
  if(c.g<dur&&c.g/dur<c.w)c.g=Math.min(dur,c.g+ms*(c.e?.5:1)*(c.f?1.15:1)*(1+mLv(c.c)*.05)*(estacaoBonus(c.c)?1.2:1)*(buffOn('cresce')?1.2:1),c.w*dur);
  if(c.g<dur&&c.g/dur>=c.w-1e-4){c.d=(c.d||0)+ms;if(c.d>lateWin(cr0))c.l=1}
  if(c.g>=dur&&c.au===undefined)c.au=Math.random()<goldP(c)?1:0}
 if(!VISIT){if(!S.weedT)S.weedT=t+rnd(40,80)*1000;if(t>S.weedT&&S.cercaH){S.weedT=t+rnd(45,95)*1000}if(t>S.weedT){S.weedT=t+rnd(45,95)*1000;var kw=Object.keys(S.crops).filter(function(k){var c=S.crops[k];return!c.p&&!c.e&&c.g<CROPS[c.c].t*1000}),nw=Object.keys(S.crops).filter(function(k){return S.crops[k].e}).length;
  if(kw.length&&nw<Math.max(1,Math.ceil(Object.keys(S.crops).length/5))){var kk2=kw[rnd(0,kw.length-1)];S.crops[kk2].e=1;tip('mato','Mato na horta! Ele atrasa a planta. Toque para arrancar.',{crop:kk2,until:function(){return!S.crops[kk2]||!S.crops[kk2].e}})}}}
 for(var kb in S.crops){var cb=S.crops[kb];if(cb.p&&cb.pt&&t-cb.pt>35000){var nm=CROPS[cb.c].n;delete S.crops[kb];S.till[kb]=1;if(VISIT)continue;toast('O passarinho comeu sua plantação de '+nm.toLowerCase()+'!',3000);SFX.bad();tip('espantalho','O passarinho comeu sua planta! Cada Espantalho (Loja, Decoração) protege 5×5 canteiros em volta dele. Horta grande precisa de vários.',{el:'#fzShop'},['Ver espantalhos',function(){CATF='espantalho';openPanel('loja','deco')}])}}
 if(!VISIT){autoTick(t);festaAviso()}
 if(t>S.pestT){S.pestT=t+rnd(45,90)*1000;var scare=false,cat=Math.random()<petScares();
  var ks=Object.keys(S.crops).filter(function(k){return!S.crops[k].p&&!scareProt(k)});
  if(VISIT)return;if(cat&&ks.length&&!scare&&S.lv>=2&&S.pets&&S.pets[0]){toast(S.pets[0].n+' espantou um passarinho!',2200)}if(ks.length&&!scare&&!cat&&S.lv>=2){var kk=ks[rnd(0,ks.length-1)];S.crops[kk].p=1;S.crops[kk].pt=t;toast('Um passarinho está bicando sua horta!',3000);SFX.bad();tip('passaro','Passarinho na horta! Toque nele rápido para espantar.',{crop:kk,until:function(){return!S.crops[kk]||!S.crops[kk].p}})}}
 var wq_=climaHoje(),molh_=wq_==='chuva'||wq_==='tempestade';if(!S.rainNext)S.rainNext=t+rnd(240,420)*1000;if(molh_&&!(S.rain>t)&&S.rainNext-t>150000)S.rainNext=t+20000;if(!molh_&&S.rainNext-t<300000&&!(S.rain>t)&&wq_!=='sol')S.rainNext=t+rnd(600,1200)*1000;
 if(t>S.rainNext){S.rainIni=t;S.rain=t+(molh_?rnd(240,420):rnd(60,120))*1000;S.rainNext=t+(molh_?rnd(60,150):rnd(600,1200))*1000;toast(wq_==='tempestade'?'Tempestade! Ela rega a horta, mas segura lá dentro.':'Chuva! A horta está sendo regada.',3500);tip('chuva','Chuva! Ela rega a horta para você.')}
}
function offline(){var el=Math.min(now()-S.last,1000*60*60*24);if(el>2000){var lf_=el/1000;while(lf_>0){var st_=Math.min(lf_,300);tickWorld(st_);lf_-=st_}var m=Math.round(el/60000);if(m>=1)toast('Bem-vindo de volta! Sua fazenda cresceu por '+fmt(el/1000)+'.',4000)}}

/* animais */
function animalTap(a){var D=ANIMALS[a.k],t=now(),wx=a.x,wy=a.y-8;
 if(a.r&&t>=a.r){a.r=0;add(D.out,1);mprog('recolher');SFX.harvest();gain(D.xp,0,wx,wy,ITEMS[D.out].ic);tutDone('animal');save();return}
 if(a.r){toast(D.n+': '+ITEMS[D.out].n.toLowerCase()+' em '+fmt((a.r-t)/1000));return}
 if(S.coins<D.feed){toast('Sem moedas para a ração ('+D.feed+').');return}
 S.coins-=D.feed;a.r=t+D.t*1000;mprog('alimentar');SFX.plant();float(wx,wy,null,'-'+D.feed+' ração');hud();save()}
/* árvores */
function treeTap(tr){var D=TREES[tr.k],t=now();if(t>=tr.r){add(D.out,D.q);tr.r=t+D.t*1000;SFX.harvest();sq(tr,1.2);shake(.2);var s=TREE_SLOTS[tr.s];for(var lf=0;lf<8;lf++)parts.push({x:s[0]*TS+8+(Math.random()-.5)*20,y:s[1]*TS-14,vx:(Math.random()-.5)*50,vy:-Math.random()*50,c:lf%2?'#5fa83a':'#8fd14f',a:.9});popItem(ITEMS[D.out].ic,s[0]*TS+8,s[1]*TS-12);gain(3,0,s[0]*TS+16,s[1]*TS-10,ITEMS[D.out].ic);float(s[0]*TS+16,s[1]*TS-18,null,'+'+D.q+' '+ITEMS[D.out].n);save()}else{sq(tr,.5);toast(D.n+': frutas em '+fmt((tr.r-t)/1000))}}
/* máquinas */
function machTap(m){var t=now();if(m.up){toast(MACH[m.k].n+' em obra: fica pronta em '+fmt((m.up.e-t)/1000)+'.');return}if(m.j&&t>=m.j.e){add(m.j.out,m.j.q||1);mprog('produzir');var s=MACH_SLOTS[m.s];gain(8,0,s[0]*TS+12,s[1]*TS,ITEMS[m.j.out].ic);m.j=null;SFX.harvest();save();return}
 if(m.j){toast(ITEMS[m.j.out].n+' fica pronto em '+fmt((m.j.e-t)/1000));return}openMachine(m)}

/* pedidos */
function availItems(){var a=[];Object.keys(CROPS).forEach(function(k){if(CROPS[k].lv<=S.lv)a.push(k)});
 if(S.animals.some(function(x){return x.k==='galinha'}))a.push('ovo');if(S.animals.some(function(x){return x.k==='vaca'}))a.push('leite');
 S.animals.forEach(function(x){var o=ANIMALS[x.k]&&ANIMALS[x.k].out;if(o&&a.indexOf(o)<0)a.push(o)});var nv=Math.max(1,Math.floor((S.lv||1)/2));FISH.forEach(function(f){if(f[2]<=nv&&ITEMS[f[0]]&&a.indexOf(f[0])<0)a.push(f[0])});
 S.trees.forEach(function(tr){var o=TREES[tr.k].out;if(a.indexOf(o)<0)a.push(o)});
 S.mach.forEach(function(m){MACH[m.k].r.forEach(function(r){if(a.indexOf(r.out)<0)a.push(r.out)})});return a}
function newOrder(){var a=availItems(),n=Math.min(a.length,rnd(1,S.lv>=4?3:2)),items={},val=0;
 for(var i=0;i<n;i++){var k=a[rnd(0,a.length-1)];if(items[k])continue;var q=ITEMS[k].p>=40?1:rnd(2,3+Math.floor(S.lv/2));items[k]=q;val+=q*ITEMS[k].p}
 return{st:STORES[rnd(0,STORES.length-1)],it:items,c:Math.round(val*1.5+5),xp:Math.round(val/2.2)+6}}
function ordMax(){return Math.min(8,4+Math.floor((S.lv||1)/3))}
function fillOrders(){while(S.orders.length<ordMax())S.orders.push(newOrder())}

/* ================= DESENHO ================= */
var floats=[],parts=[],drops=[],SHOO=[];
function float(wx,wy,icon,txt){floats.push({x:wx,y:wy,ic:icon,t:txt,a:1.2})}
function particles(wx,wy,col,n){for(var i=0;i<n;i++)parts.push({x:wx,y:wy,vx:(Math.random()-.5)*50,vy:-Math.random()*50-10,c:col,a:.6})}
var SPARK=[];(function(){var P=FZ_MAP.pond;for(var i=0;i<26;i++){var x,y,k=0;do{x=Math.floor(Math.random()*MW);y=Math.floor(Math.random()*8);k++}while(k<50&&!(y>=3&&y<=6&&x<21));SPARK.push({x:x*TS+Math.random()*16,y:y*TS+Math.random()*16,p:Math.random()*6})}for(i=0;i<6;i++)SPARK.push({x:(P.x+Math.random()*P.w)*TS,y:(P.y+Math.random()*3)*TS,p:Math.random()*6})})();
function soilDraw(set,tx,ty,wet){var Q=A.soilQ[wet?'w':'d'],n=function(dx,dy){return!!set[key(tx+dx,ty+dy)]};
 var N=n(0,-1),S_=n(0,1),W=n(-1,0),E=n(1,0),f=Q.full,x0=tx*TS,y0=ty*TS;
 X.drawImage(!N&&!W?Q.oTL:!N?Q.eT1:!W?Q.eL1:!n(-1,-1)?Q.iTL:f[0],x0,y0);
 X.drawImage(!N&&!E?Q.oTR:!N?Q.eT2:!E?Q.eR1:!n(1,-1)?Q.iTR:f[1],x0+8,y0);
 X.drawImage(!S_&&!W?Q.oBL:!S_?Q.eB1:!W?Q.eL2:!n(-1,1)?Q.iBL:f[2],x0,y0+8);
 X.drawImage(!S_&&!E?Q.oBR:!S_?Q.eB2:!E?Q.eR2:!n(1,1)?Q.iBR:f[3],x0+8,y0+8)}
var CLICK=[];
/* ================= DETALHES DE PERTO: com zoom, a grama balança, aparecem florzinhas, pedrinhas, joaninhas e folhas caindo ================= */
function hsh(x,y){var h=(x*374761393+y*668265263)|0;h=(h^(h>>>13))*1274126177|0;return(h^(h>>>16))>>>0}
var ZFL=['#ffffff','#ffd23a','#f27aa8','#b48cff','#ff7a5a','#7ec8ff'],ZLEAF=[];
var TUFO={};function tufo(v,sw){var k=v+'_'+sw;if(TUFO[k])return TUFO[k];var h=hsh(v*7+3,v*13+5);return TUFO[k]=mk(16,16,function(c){var n=2+h%3;for(var i=0;i<n;i++){var gx=3+((h>>>(i*3))%10),gy=6+((h>>>(i*4+2))%8),gh=3+((h>>>(i+5))%3);c.fillStyle=i%2?'#3d7f2e':'#7fd45a';for(var q=0;q<gh;q++){var ox=Math.round(sw*(q/gh)*(q/gh));c.fillRect(gx+ox,gy-q,1,1)}}})}
function zoomDetail(t){var a=Math.max(0,Math.min(1,(cam.z-2.7)/.9));if(a<=0||!AOK)return;
 var vw=cv.width/(cam.z*DPR),vh=cv.height/(cam.z*DPR),x0=Math.max(0,Math.floor(cam.x/TS)-1),y0=Math.max(0,Math.floor(cam.y/TS)-1),x1=Math.min(MW-1,Math.ceil((cam.x+vw)/TS)+1),y1=Math.min(MH-1,Math.ceil((cam.y+vh)/TS)+1),night=isNight(),wind=Math.sin(t/2300)*.6;
 X.globalAlpha=a;
 for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){if(terr(x,y)!=='g'||inFieldAll(x,y)||inPast(x,y))continue;var h=hsh(x,y),bx=x*TS,by=y*TS;
  if(h%4===0){var sp_=Math.round(Math.sin(t/650+x*.9+y*.6)*1.1+wind);X.drawImage(tufo(h&15,sp_<-1?-1:sp_>1?1:sp_),bx,by)}
  if(h%19===0){var fx=bx+4+(h>>>5)%8,fy=by+5+(h>>>9)%8,fs=Math.sin(t/800+x)*.6;X.fillStyle='#3f8a33';X.fillRect(fx,fy,.6,3);X.fillStyle=ZFL[(h>>>3)%ZFL.length];X.fillRect(fx-1+fs,fy-1,1,1);X.fillRect(fx+1+fs,fy-1,1,1);X.fillRect(fx+fs,fy-2,1,1);X.fillRect(fx+fs,fy,1,1);X.fillStyle='#ffd23a';X.fillRect(fx+fs,fy-1,1,1)}
  if(h%53===0){X.fillStyle='rgba(120,110,100,.9)';X.fillRect(bx+(h>>>4)%12+2,by+(h>>>8)%10+4,2,1);X.fillStyle='rgba(170,160,150,.9)';X.fillRect(bx+(h>>>4)%12+2,by+(h>>>8)%10+3,1,1)}
  if(!night&&h%97===0){var lt=(t/1000+(h%50))%24,lx=bx+2+(lt/24)*12,ly=by+8+Math.sin(lt)*2;X.fillStyle='#e8343a';X.fillRect(lx,ly,2,1.5);X.fillStyle='#1d140c';X.fillRect(lx+.5,ly,.6,.6);X.fillRect(lx+1.6,ly,.5,1.5)}
  if(night&&h%41===0){var gl=.5+.5*Math.sin(t/400+h);X.fillStyle='rgba(200,255,160,'+(gl*.8)+')';X.fillRect(bx+(h>>>3)%14,by+(h>>>7)%14-Math.sin(t/900+h)*3,1,1)}}
 if(!night&&Math.random()<.04*a){var tr=STATIC.filter(function(o){return(o.n.indexOf('tree_')===0||o.n.indexOf('cherry_')===0)&&o.x+o.w>cam.x&&o.x<cam.x+vw&&o.y+o.h>cam.y&&o.y<cam.y+vh});if(tr.length){var o=tr[Math.floor(Math.random()*tr.length)];ZLEAF.push({x:o.x+Math.random()*o.w,y:o.y+10+Math.random()*12,vy:6+Math.random()*5,p:Math.random()*7,l:4+Math.random()*2,c:o.n.indexOf('cherry_')===0?'#f7a8c8':'#8fd14f'})}}
 ZLEAF=ZLEAF.filter(function(f){f.l-=1/60;f.y+=f.vy/60;f.x+=Math.sin(t/300+f.p)*.25+wind*.1;X.fillStyle=f.c;X.fillRect(f.x,f.y,1.5,1);return f.l>0});
 X.globalAlpha=1}
var MTC={},MTN=0;function mtw(t){var k=X.font+'|'+t,v=MTC[k];if(v===undefined){if(++MTN>3000){MTC={};MTN=0}v=MTC[k]=X.measureText(t).width}return v}
var PONTE={x:43,y0:4,y1:8},PONTEC=null,PONTE_T=0;
function ponteSp(){if(PONTEC)return PONTEC;return PONTEC=mk(32,5*16+8,function(x){var W='#a0703c',L='#c89058',D='#5a3416',E='#3b2412';
 /* escada de madeira na barranca (2 tiles de altura) */
 for(var i=0;i<4;i++){var yy=i*8;x.fillStyle=E;x.fillRect(1,yy,30,8);x.fillStyle=i%2?W:L;x.fillRect(2,yy+1,28,5);x.fillStyle=D;x.fillRect(2,yy+6,28,1)}
 x.fillStyle=E;x.fillRect(0,0,2,32);x.fillRect(30,0,2,32);
 /* ponte sobre o rio */
 for(var yy=32;yy<5*16+8;yy+=4){x.fillStyle=E;x.fillRect(2,yy,28,4);x.fillStyle=(yy/4)%2?W:L;x.fillRect(3,yy,26,3);x.fillStyle='rgba(0,0,0,.12)';x.fillRect(3+(yy*7)%20,yy+1,4,1)}
 x.fillStyle=D;x.fillRect(0,30,3,58);x.fillRect(29,30,3,58);x.fillStyle=L;x.fillRect(0,30,3,1);x.fillRect(29,30,3,1);
 for(var py=34;py<5*16+8;py+=16){x.fillStyle=E;x.fillRect(0,py,3,5);x.fillRect(29,py,3,5)}})}
function ponteDraw(){var im=ponteSp(),px=PONTE.x*TS,py=PONTE.y0*TS+4;if(px>cam.x+VW/cam.z+40||px+32<cam.x-40)return;X.fillStyle='rgba(0,0,0,.18)';X.fillRect(px+2,py+34,30,im.height-30);X.drawImage(im,px,py)}
function ponteCheck(){if(SCENE!=='fora'||VISIT||F.swim||MODE)return;var tx=Math.floor(F.x/TS),ty=Math.floor((F.y-4)/TS);if(tx>=PONTE.x&&tx<PONTE.x+2&&ty<=PONTE.y0){var n=Date.now();if(n-PONTE_T<1500)return;PONTE_T=n;F.q=[];F.t=null;QEND=null;xEnter('mina',1);if(XOUT){XOUT.fx=PONTE.x*TS+8;XOUT.fy=(PONTE.y1+1)*TS+2}}}
function byB(a,b){return a.b-b.b}
var SOILCV=null,SPKQ=[[2,-2],[13,1],[4,9],[12,-5]],OBJS=[],CRE={},SOILC=null,FKEY={};function fkey(x,y){var r=FKEY[x]||(FKEY[x]={});return r[y]||(r[y]=x+','+y)}
function soilSig(){var n=0,m=0,k;for(k in S.till)if(S.till[k])n++;for(k in S.crops)m++;return n*7919+m*31+S.size*3+FIELD.x*101+FIELD.y}
function draw(dt){if(XSC[SCENE]){xDraw(dt);return}if(SCENE==='casa'){drawInside(dt);return}
 X.setTransform(1,0,0,1,0,0);X.imageSmoothingEnabled=false;X.fillStyle='#79bf56';X.fillRect(0,0,cv.width,cv.height);
 var z=cam.z*DPR,btx_=-Math.round(cam.x*z),bty_=-Math.round(cam.y*z);X.setTransform(z,0,0,z,btx_,bty_);
 var vx0_=Math.max(0,Math.floor(cam.x)),vy0_=Math.max(0,Math.floor(cam.y)),vw_=Math.min(bg.width-vx0_,Math.ceil(VW/cam.z)+2),vh_=Math.min(bg.height-vy0_,Math.ceil(VH/cam.z)+2);if(vw_>0&&vh_>0){X.drawImage(bg,vx0_,vy0_,vw_,vh_,vx0_,vy0_,vw_,vh_);var mw_=WETBG&&!VISIT?molhado(now()):0;if(mw_>.01){X.globalAlpha=mw_*.8;X.drawImage(WETBG,vx0_,vy0_,vw_,vh_,vx0_,vy0_,vw_,vh_);X.globalAlpha=1}}CLICK=[];
 var t=now(),bob=Math.sin(t/250)*1.5,i,j;
 if(AOK){BGOBJ.forEach(function(o){var f=Math.floor(t/110)%(o.anim||1),im=aget(o.n+(o.anim?f:''));if(im)X.drawImage(im,o.x,o.y)});
  /* brilhos na água */
  AMB.ducks.forEach(function(k){var im=A[k.c+(k.w>0?0:Math.floor(t/240+k.p)%4)];if(im){X.fillStyle='rgba(255,255,255,.35)';X.fillRect(Math.round(k.x-6),Math.round(k.y+1),12,1);if(k.fl){X.save();X.translate(Math.round(k.x),0);X.scale(-1,1);X.drawImage(im,-8,Math.round(k.y-12));X.restore()}else X.drawImage(im,Math.round(k.x-8),Math.round(k.y-12))}});
  SPARK.forEach(function(s){var ph=(t/700+s.p)%6;if(ph<1.2){var r=ph<.6?1:2;X.fillStyle='#fff';X.fillRect(Math.round(s.x)-r,Math.round(s.y),r*2+1,1);X.fillRect(Math.round(s.x),Math.round(s.y)-r,1,r*2+1)}})}
 ponteDraw();
 /* horta: canteiros arados (autotile do pack) */
 var k,set,wetset,sg_=soilSig();if(!SOILC||SOILC.sg!==sg_||t-SOILC.t>500){set={};for(k in S.till)if(S.till[k]){var p_=k.split(',');if(inField(+p_[0],+p_[1]))set[k]=1}for(k in S.crops)set[k]=1;
 wetset={};var mo_=molhado(t)>.3;for(k in S.crops){var c0=S.crops[k];if(c0.w>c0.g/(CROPS[c0.c].t*1000)||S.rain>t)wetset[k]=1}if(mo_)for(k in set)wetset[k]=1;SOILC={sg:sg_,t:t,set:set,wet:wetset}}else{set=SOILC.set;wetset=SOILC.wet}
 var sk_=Object.keys(set).join(';')+'|'+Object.keys(wetset).join(';')+'|'+FIELD.x+','+FIELD.y+','+FIELD.w+','+FIELD.h+'|'+S.size+'|'+AOK;
 if(!SOILCV||SOILCV._k!==sk_){if(!SOILCV)SOILCV=document.createElement('canvas');SOILCV.width=FIELD.w*TS;SOILCV.height=FIELD.h*TS;SOILCV._k=sk_;var X0_=X;X=SOILCV.getContext('2d');X.imageSmoothingEnabled=false;X.setTransform(1,0,0,1,-FIELD.x*TS,-FIELD.y*TS);
  try{for(j=0;j<FIELD.h;j++)for(i=0;i<FIELD.w;i++){var tx=FIELD.x+i,ty=FIELD.y+j;k=fkey(tx,ty);
  if(!inField(tx,ty))continue;
  if(set[k]&&AOK){soilDraw(set,tx,ty,false);if(wetset[k])soilDraw(wetset,tx,ty,true)}
  else{X.fillStyle='rgba(255,255,255,.18)';X.fillRect(tx*TS+2,ty*TS+2,1,1);X.fillRect(tx*TS+13,ty*TS+2,1,1);X.fillRect(tx*TS+2,ty*TS+13,1,1);X.fillRect(tx*TS+13,ty*TS+13,1,1)}}}finally{X=X0_}}
 X.drawImage(SOILCV,FIELD.x*TS,FIELD.y*TS);
 var fz_=fieldSize(),pu=.35+.3*Math.sin(t/350);X.setLineDash([3,2]);X.strokeStyle='rgba(255,250,220,'+pu+')';X.lineWidth=1;X.strokeRect(FIELD.x*TS-1.5,FIELD.y*TS-1.5,fz_[0]*TS+3,fz_[1]*TS+3);X.setLineDash([]);
 var nx=EXP[S.size+1];if(nx&&!VISIT){var cs=SIZES[S.size+1],lx=(FIELD.x+cs[0]-.5)*TS,ly=(FIELD.y+cs[1]-.5)*TS;X.font='bold 6px Montserrat,sans-serif';var lt=nx.c+' moedas · nív. '+nx.lv,lw=mtw(lt)+6;X.fillStyle='rgba(59,36,18,.85)';X.fillRect(lx-lw/2,ly-4,lw,9);X.fillStyle='#fbeccc';X.textAlign='center';X.fillText(lt,lx,ly+3)}
 penLabels();tgtDraw(t);
 zoomDetail(t);
 /* objetos ordenados pela base */
 var objs=OBJS;objs.length=0;
 var cl0=cam.x-40,cl1=cam.x+VW/cam.z+40,ct0=cam.y-24,ct1=cam.y+VH/cam.z+72;function inV(x0,y0,x1,y1){return x1>=cl0&&x0<=cl1&&y1>=ct0&&y0<=ct1}
 if(AOK){for(var si_=0;si_<STATIC.length;si_++){var o_=STATIC[si_];if(o_._sp===undefined)o_._sp=(SMALLPL[o_.n]||(!o_.c&&o_.w<=18&&o_.h<=24&&o_.n!=='house'))?Math.floor((o_.x+o_.w/2)/TS)+','+Math.floor((o_.y+o_.h-1)/TS):'';if(o_._sp&&OCC[o_._sp])continue;if(o_.n==='house'||inV(o_.x,o_.y,o_.x+o_.w,o_.y+o_.h))objs.push(o_._e||(o_._e={b:o_.y+o_.h-(o_.f?6:0),st:o_}))}for(si_=0;si_<PENOBJ.length;si_++){o_=PENOBJ[si_];if(inV(o_.x,o_.y,o_.x+(o_.w||32),o_.y+(o_.h||32))){var e_=o_._e;if(!e_||e_.st!==o_)e_=o_._e={st:o_};e_.b=o_.y+o_.h-(o_.f?6:0);objs.push(e_)}}for(si_=0;si_<NAT.length;si_++){var n_=NAT[si_],nx_=n_[2]*TS,ny_=n_[3]*TS;if(inV(nx_-24,ny_-48,nx_+40,ny_+16)&&!natCut(n_)&&(n_[0]!=='g'||!gramaBloq(n_)))objs.push(n_._e||(n_._e={b:(n_[3]+1)*TS-(n_[0]==='t'?1:3),nat:n_}))}}
 for(k in S.crops){var ce_=CRE[k];if(!ce_){var p=kxy(k);ce_=CRE[k]={b:p[1]*TS+14,cr:null,tx:p[0],ty:p[1]}}var cx=ce_.tx,cy=ce_.ty;if(inField(cx,cy)&&inV(cx*TS,cy*TS-32,cx*TS+16,cy*TS+16)){ce_.cr=S.crops[k];objs.push(ce_)}}
 S.trees.forEach(function(tr){var sl=TREE_SLOTS[tr.s];if(!sl)return;objs.push({b:sl[1]*TS+16,tr:tr,wx:sl[0]*TS+8,wy:sl[1]*TS+16})});
 S.mach.forEach(function(m){var sl=MACH_SLOTS[m.s];if(!sl)return;objs.push({b:sl[1]*TS+16,m:m,wx:sl[0]*TS+8,wy:sl[1]*TS+16})});
 var night_=isNight();(S.place||[]).forEach(function(p,i){var fo=foot(p);if(!(MODE&&SEL===i)&&!inV(p.x*TS-40,p.y*TS-72,(p.x+fo.w)*TS+40,(p.y+1)*TS+16))return;objs.push({b:fo.flat?-1e5+p.y:(p.y+1)*TS-1,pl:p,pi:i,wx:(p.x+fo.w/2)*TS,wy:(p.y+1)*TS})});(S.pets||[]).forEach(function(p){objs.push({b:p.y+6,pet:p})});if(!VISIT){PEST.forEach(function(p){objs.push({b:p.y+6,pest:p})});for(var nk_ in NPCV)if(NPCV[nk_].on)objs.push({b:NPCV[nk_].y+6,npc:NPCV[nk_]});}for(var sk_ in (S.spr||{})){var sp_k=sk_.split(',');objs.push({b:(+sp_k[1])*TS+13,spr:sk_})}if(VISIT)objs.push({b:FZ_MAP.home[1]*TS+14,owner:1});if(MODE==='place'&&GHOST)objs.push({b:1e9,ghost:1});
 S.animals.forEach(function(a){objs.push({b:a.y,an:a})});
 AMB.rabs.forEach(function(r){objs.push({b:r.y,rb:r})});
 objs.push({b:F.y,farmer:1});vidaObjs(objs);
 objs.sort(byB);
 pathDraw(t);vidaGround(t);
 function at(im,wx,wy,flip){if(!im)return{x:wx,y:wy,w:0,h:0};var x0=Math.round(wx-im.width/2),y0=Math.round(wy-im.height);if(flip){X.save();X.translate(Math.round(wx),0);X.scale(-1,1);X.drawImage(im,-Math.round(im.width/2),y0);X.restore()}else X.drawImage(im,x0,y0);return{x:x0,y:y0,w:im.width,h:im.height}}
 objs.forEach(function(o){
  if(o.vida){o.vida(t,at);return}
  if(o.rb){var rb=o.rb,ri=A[rb.c+(rb.mv?Math.floor(t/110)%4:0)];if(ri)at(ri,rb.x,rb.y+2,rb.fl);return}
  if(o.nat){var nn=o.nat,ni=aget(nn[1]);if(!ni)return;if(nn[0]==='t'){at(ni,nn[2]*TS+8,(nn[3]+1)*TS);return}var gx=nn[2]*TS+8+nn[4],gy=(nn[3]+1)*TS+nn[5],gs=Math.sin(t/900+gx*.13+gy*.07)*.12+Math.sin(t/430+gx)*.04;if(Math.abs(gx-F.x)<9&&Math.abs(gy-F.y)<7)gs+=(gx<F.x?-.45:.45)*(F.moving?1:.5);X.setTransform(z,0,gs*z,z,Math.round((gx-cam.x)*z),Math.round((gy-cam.y)*z));X.drawImage(ni,-ni.width/2,-ni.height);X.setTransform(z,0,0,z,btx_,bty_);return}
  if(o.st&&o.st.n==='house'){var hr_=houseRect();if(hr_&&MODE==='place'&&GHOST&&GHOST.k==='__casa'){X.globalAlpha=.3;X.drawImage(hr_.im,hr_.x,hr_.y);X.globalAlpha=1;return}if(hr_){X.drawImage(hr_.im,hr_.x,hr_.y);CLICK.push({r:{x:hr_.x,y:hr_.y,w:hr_.w,h:hr_.h},o:{st:'house'}});if(S.house&&S.house.up&&A.obra){var ob=A.obra;X.drawImage(ob,Math.round(hr_.x+hr_.w/2-ob.width/2),hr_.y+hr_.h-ob.height+4);var pr=1-houseUpLeft()/HL[S.house.up.lv-1].t;X.fillStyle='#3b2412';X.fillRect(hr_.x+hr_.w/2-20,hr_.y+hr_.h+6,40,4);X.fillStyle='#f6c445';X.fillRect(hr_.x+hr_.w/2-19,hr_.y+hr_.h+7,38*Math.max(0,Math.min(1,pr)),2)}}return}
  if(o.st){var s=o.st,im=aget(s.nn&&night_?s.nn:s.n);if(im&&s.sw){var bx_=s.x+im.width/2,by_=s.y+im.height,sh=Math.sin(t/900+s.x*.13+s.y*.07)*.12+Math.sin(t/430+s.x)*.04;X.setTransform(z,0,sh*z,z,Math.round((bx_-cam.x)*z),Math.round((by_-cam.y)*z));X.drawImage(im,-im.width/2,-im.height);X.setTransform(z,0,0,z,btx_,bty_);return}if(im){X.drawImage(im,s.x,s.y);if(s.c)CLICK.push({r:{x:s.x,y:s.y,w:s.w,h:s.h},o:{st:s.c}})}return}
  if(o.cr){var c=o.cr,st=cropState(c),wx=o.tx*TS+8,wy=o.ty*TS+16,stg=st.ready?5:st.f<.08?0:st.f<.25?1:st.f<.5?2:st.f<.75?3:4,im2=A['c_'+c.c+stg];
   if(st.ready&&c.au){X.save();X.globalAlpha=.28+.18*Math.sin(t/180);X.fillStyle='#ffe066';X.fillRect(o.tx*TS+1,o.ty*TS-4,14,18);X.fillRect(o.tx*TS-1,o.ty*TS-1,18,12);X.restore()}
   if(st.ready&&c.gi){gigDraw(c,o.tx,o.ty,t)}else if(im2){var q_=sqScale(c);if(q_){X.save();X.translate(o.tx*TS+8,o.ty*TS+13);X.scale(q_[0],q_[1]);X.drawImage(im2,-8,-im2.height);X.restore()}else X.drawImage(im2,o.tx*TS,o.ty*TS+13-im2.height)}
   if(st.ready&&c.au){X.save();X.globalCompositeOperation='lighter';X.globalAlpha=.22+.14*Math.sin(t/180);X.drawImage(im2||SP.spark,o.tx*TS,o.ty*TS+13-(im2||SP.spark).height);X.restore();var sp_=(t/260|0)%4;X.fillStyle='#fff6b0';for(var qi_=0;qi_<4;qi_++){if(qi_!==sp_){var q=SPKQ[qi_];X.fillRect(o.tx*TS+q[0],o.ty*TS+q[1],1,3);X.fillRect(o.tx*TS+q[0]-1,o.ty*TS+q[1]+1,3,1)}}}
   if(c.f&&!st.ready){X.fillStyle='#4a2c12';X.fillRect(o.tx*TS+3,o.ty*TS+13,1,1);X.fillRect(o.tx*TS+11,o.ty*TS+12,1,1);X.fillRect(o.tx*TS+7,o.ty*TS+14,1,1);X.fillStyle='#9ad860';X.fillRect(o.tx*TS+12,o.ty*TS+13,1,1)}
   if(c.e){var ws=Math.sin(t/300+o.tx)*.08;X.setTransform(z,0,ws*z,z,Math.round((o.tx*TS+8-cam.x)*z),Math.round((o.ty*TS+16-cam.y)*z));X.drawImage(weedSp(),-8,-16);X.setTransform(z,0,0,z,btx_,bty_);if(!c.p)alertBubble(wx,wy-12+Math.round(bob),'mato',t)}
   if(st.ready&&!c.p){var ns=stars(c);for(var si=0;si<ns;si++){var sx=wx-ns*2.5+si*5+.5,sy=wy-3;X.fillStyle='#3b2412';X.fillRect(sx-1,sy-1,5,4);X.fillStyle=c.au?'#fff6b0':'#ffd23a';X.fillRect(sx,sy,3,2);X.fillRect(sx+1,sy-1,1,4)}}
   if(c.p){var pk=Math.floor(t/180)%3===0?2:0,ci=A.crow;if(ci){X.drawImage(ci,Math.round(wx-16),Math.round(wy-30+pk))}var left=Math.max(0,35000-(t-(c.pt||t)))/35000;X.fillStyle='#3b2412';X.fillRect(wx-7,wy+1,14,3);X.fillStyle='#e04a2a';X.fillRect(wx-6,wy+2,12*left,1);alertBubble(wx,wy-25+Math.round(bob),'passaro',t);return}
   if(c.e){}else if(st.thirsty)gotinha(wx,wy-10+Math.round(bob));else if(st.ready&&(t/400|0)%2)X.drawImage(SP.spark,wx+3,wy-18);
   else if(!st.ready){X.fillStyle='rgba(59,36,18,.75)';X.fillRect(wx-6,wy+1,12,2);X.fillStyle='#8fd14f';X.fillRect(wx-6,wy+1,Math.max(1,12*st.f),2);
    if(hover&&hover.x===o.tx&&hover.y===o.ty){var lb=fmt((1-st.f)*CROPS[c.c].t);X.font='bold 6px Montserrat,sans-serif';var lw2=mtw(lb)+6;X.fillStyle='rgba(59,36,18,.9)';X.fillRect(wx-lw2/2,wy-24,lw2,9);X.fillStyle='#fff';X.textAlign='center';X.fillText(lb,wx,wy-17)}}
   return}
  if(o.tr){if(arvFade(o))X.globalAlpha=.5;var tr=o.tr,D2=TREES[tr.k],rd=t>=tr.r,im3=A[tr.k+(rd?'_r':'_g')]||A.sapling,q3=sqScale(tr),r3;if(q3&&im3){X.save();X.translate(o.wx,o.wy);X.scale(q3[0],q3[1]);r3=at(im3,0,0);X.restore();r3={x:r3.x+o.wx,y:r3.y+o.wy,w:r3.w,h:r3.h}}else r3=at(im3,o.wx,o.wy);X.globalAlpha=1;CLICK.push({r:r3,o:{tr:tr}});if(rd)bubble(o.wx,r3.y+4+Math.round(bob),ITEMS[D2.out].ic);return}
  if(o.m){var m=o.m,base=MACH[m.k].sp,work=m.j&&t<m.j.e,im4=A[base+(work?1+Math.floor(t/150)%3:0)]||A[base+'0'],r4=at(im4,o.wx,o.wy);CLICK.push({r:r4,o:{m:m}});if(m.up&&A.obra){X.drawImage(A.obra,Math.round(o.wx-A.obra.width/2),r4.y-A.obra.height+6);var mp=1-(m.up.e-t)/(MUPT[m.up.lv-1]*1000);X.fillStyle='#3b2412';X.fillRect(o.wx-12,r4.y-5,24,4);X.fillStyle='#f6c445';X.fillRect(o.wx-11,r4.y-4,22*Math.max(0,Math.min(1,mp)),2);return}
   if(m.j){if(t>=m.j.e)bubble(o.wx,r4.y,ITEMS[m.j.out].ic);else{var pr=1-(m.j.e-t)/(m.j.t*1000);X.fillStyle='#3b2412';X.fillRect(o.wx-12,r4.y-5,24,4);X.fillStyle='#8fd14f';X.fillRect(o.wx-11,r4.y-4,22*pr,2)}}
   else if(MACH[m.k].r.some(function(r){for(var kk in r.in)if((S.inv[kk]||0)<r.in[kk])return false;return true}))bubble(o.wx,r4.y,'idle');return}
  if(o.pl){var im5=decoSprite(o.pl,t,night_);if(im5){var r5=at(im5,o.wx,o.wy,o.pl.fl);o.pl._r=r5;if(o.pl.t)signText(o.pl.t,o.wx,r5.y-2);if(MODE==='edit'&&SEL===o.pi){X.strokeStyle='#ffd23a';X.lineWidth=1;X.strokeRect(r5.x-.5,r5.y-.5,r5.w+1,r5.h+1)}}return}
  if(o.pet){var r7=petDraw(o.pet,t,at);if(r7)o.pet._r=r7;return}if(o.pest){pestDraw(o.pest,t,at);return}if(o.npc){npcDraw(o.npc,t,at);return}if(o.spr){sprDraw(o.spr,t);return}
  if(o.owner){var ow=A['vv_fi_s'+(Math.floor(t/250)%4)];if(ow){at(ow,FZ_MAP.home[0]*TS+24,FZ_MAP.home[1]*TS+14);X.font='bold 5px Montserrat,sans-serif';X.textAlign='center';X.fillStyle='rgba(59,36,18,.8)';var on=VISIT.u,ow2=mtw(on)+4;X.fillRect(FZ_MAP.home[0]*TS+24-ow2/2,FZ_MAP.home[1]*TS-16,ow2,7);X.fillStyle='#fff';X.fillText(on,FZ_MAP.home[0]*TS+24,FZ_MAP.home[1]*TS-11)}return}
  if(o.ghost){var gc=CATK[GHOST.k],gi=decoSprite({k:GHOST.k,r:GHOST.r,tk:GHOST.tk},t,false),gfo=foot({k:GHOST.k,r:GHOST.r}),gw=gfo.w,gh=gfo.h,ok=canPlace(GHOST.k,GHOST.x,GHOST.y,GHOST.mv?GHOST.mv.i:-1);X.fillStyle=ok?'rgba(120,230,120,.35)':'rgba(240,80,60,.4)';X.fillRect(GHOST.x*TS,(GHOST.y-gh+1)*TS,gw*TS,gh*TS);if(gi){X.globalAlpha=.75;at(gi,(GHOST.x+gw/2)*TS,(GHOST.y+1)*TS,GHOST.fl);X.globalAlpha=1}return}
  if(o.an){var a=o.an,D=ANIMALS[a.k],ready=!a.bb&&a.r&&t>=a.r,hungry=!a.bb&&!a.r,fr=Math.floor(t/(a.mv?150:420)+a.ph*3)%4,im6=animIm(a,a.k==='pato'?Math.floor(t/220+a.ph*3)%4:fr,a.mv);
   if(!im6)return;var small=a.k==='galinha'||a.k==='pato',r6=at(im6,a.x,a.y+(small?1:4),a.fl);CLICK.push({r:r6,o:{an:a}});
   if(ready&&small){if(a._ex==null){a._ex=a.x+(a.fl?5:-5);a._ey=a.y+3}var ei=aget(ITEMS[D.out].ic);if(ei){X.fillStyle='rgba(0,0,0,.25)';X.beginPath();X.ellipse(a._ex,a._ey,4,1.5,0,0,7);X.fill();X.drawImage(ei,Math.round(a._ex-5),Math.round(a._ey-10+Math.sin(t/300+a.ph)*.6),10,10)}CLICK.push({r:{x:a._ex-8,y:a._ey-13,w:16,h:16},o:{an:a,ovo:1}})}else if(ready)bubble(a.x,r6.y+(small?2:8),ITEMS[D.out].ic);else if(hungry)bubble(a.x,r6.y+(small?2:8),anComidaIc(a.k));if(!ready)a._ex=null;if(a.ra>0)anRarDraw(a,r6,t);return}
  if(o.farmer&&FISHING){var FG=FISHING,fd=FG.dir,fk=FG.st==='cast'?'fc_'+fd+Math.min(14,Math.floor(FG.t/80)):FG.st==='wait'?'fwt_'+fd+(Math.floor(t/200)%4):(FG.st==='bite'||FG.st==='reel')?'fk_'+fd+(Math.floor(t/90)%8):'fg_'+fd+Math.min(3,Math.floor(FG.t/220)),ff=A[SKP+fk],fo=FZ_FOFF[SKP+fk.replace(/\d+$/,'')]||[0,0];X.fillStyle='rgba(30,50,20,.18)';X.beginPath();X.ellipse(F.x,F.y,5,2,0,0,7);X.fill();
   if(ff){if(FG.flip){X.save();X.translate(Math.round(F.x),0);X.scale(-1,1);X.drawImage(ff,-32+fo[0],Math.round(F.y-41+fo[1]));X.restore()}else X.drawImage(ff,Math.round(F.x-32+fo[0]),Math.round(F.y-41+fo[1]))}
   if(FG.st==='bite'){var ex=F.x,ey=F.y-30+Math.round(bob);X.fillStyle='#3b2412';X.fillRect(ex-4,ey-12,9,13);X.fillStyle='#ffd23a';X.fillRect(ex-3,ey-11,7,11);X.fillStyle='#c0261c';X.fillRect(ex-1,ey-9,3,5);X.fillRect(ex-1,ey-3,3,2)}return}
  if(o.farmer){var dd=F.dir==='down'?'s':F.dir==='up'?'n':'e',fs;
   if(F.anim&&F.anim.t<F.anim.d){var nfr=F.anim.k==='fa'?8:F.anim.k==='fsw'?10:(F.anim.k==='fsu'||F.anim.k==='fso')?3:6;fs=A[SKP+F.anim.k+'_'+dd+Math.min(nfr-1,Math.floor(F.anim.t/F.anim.d*nfr))]}
   if(!fs)fs=fzBase(dd,t,true);
   if(fs){if(F.swim){if(fs._sw){at(fs,F.x,F.y+9,F.flip)}else{X.save();X.beginPath();X.rect(F.x-20,F.y-40,40,36);X.clip();at(fs,F.x,F.y+12,F.flip);X.restore()}X.strokeStyle='rgba(255,255,255,.7)';X.lineWidth=1;var rp=(t/400)%1;X.beginPath();X.ellipse(F.x,F.y-3,6+rp*5,2+rp*1.5,0,0,7);X.stroke()}else{X.fillStyle='rgba(30,50,20,.18)';X.beginPath();X.ellipse(F.x,F.y,MONT?9:5,2,0,0,7);X.fill();var moy=montDraw(at,t,F.x,F.y,F.dir,F.flip,F.moving);montRider(at,fs,moy);espadaFx(at)}}}
 });
 if(AOK&&AMB.ready&&!isNight()){AMB.birds.forEach(function(b){var bi=b.st==='sit'?A.crow:A['crowf'+Math.floor(t/90)%5];if(bi)at(bi,b.x,b.y+(b.st==='sit'?4:10),b.fl)});
  AMB.bf.forEach(function(b){var im=A['bf'+b.c+'_'+(Math.floor(t/70+b.p)%7)];if(im)X.drawImage(im,Math.round(b.x-8),Math.round(b.y-8))})}
 SHOO=SHOO.filter(function(b){b.t-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;var fi=A['crowf'+Math.floor(t/80)%5];if(fi)at(fi,b.x,b.y,b.vx>0);return b.t>0});
 /* partículas e textos */festaDraw(t);juiceDraw();
 parts=parts.filter(function(p){p.a-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=120*dt;X.globalAlpha=Math.max(0,p.a/.6);X.fillStyle=p.c;X.fillRect(p.x,p.y,1.5,1.5);return p.a>0});X.globalAlpha=1;
 floats=floats.filter(function(f){f.a-=dt;f.y-=14*dt;X.globalAlpha=Math.min(1,f.a*1.5);if(f.ic&&SP[f.ic])X.drawImage(SP[f.ic],Math.round(f.x)-8,Math.round(f.y)-16);if(f.t){X.font='bold 7px Montserrat,sans-serif';X.textAlign='center';X.lineWidth=2.4;X.strokeStyle='#3b2412';X.strokeText(f.t,Math.round(f.x),Math.round(f.y)+2);X.fillStyle='#fff';X.fillText(f.t,Math.round(f.x),Math.round(f.y)+2)}return f.a>0});X.globalAlpha=1;
 X.setTransform(DPR,0,0,DPR,0,0);
 var CI=chuvaI(t),fdt=Math.min(.1,(t-(drops._t||t))/1000);drops._t=t;if(CI>0){var alvo=Math.round(95*CI);while(drops.length<alvo)drops.push({x:Math.random()*(VW+60),y:Math.random()*-VH});if(drops.length>alvo)drops.length=alvo;X.fillStyle='rgba(200,225,255,'+(.25+.4*CI)+')';drops.forEach(function(d){d.y+=540*fdt;d.x-=120*fdt;if(d.y>VH){d.y=-10-Math.random()*40;d.x=Math.random()*(VW+60)}fxGota(d.x,d.y)});X.fillStyle='rgba(40,60,90,'+(.16*Math.max(CI,chuvaNuvem(t)))+')';X.fillRect(0,0,VW,VH)}else{drops.length=0;var nv_=chuvaNuvem(t);if(nv_>0){X.fillStyle='rgba(40,60,90,'+(.16*nv_)+')';X.fillRect(0,0,VW,VH)}}climaOverlay(t);
 nightLayer(t);
 vidaGlow(t);
 alertEdges(t);
}
/* aviso de mato e passarinho: balão com borda vermelha que pulsa em cima da planta */
function alertBubble(wx,wy,kind,t){wx=Math.round(wx);wy=Math.round(wy);var x0=wx-7,y0=wy-17,pul=(t/220|0)%2,bd=kind==='passaro'||kind==='gaf'?'#c0261c':'#d9651a';
 if(pul){X.fillStyle=kind==='passaro'||kind==='gaf'?'rgba(255,80,60,.45)':'rgba(255,170,60,.45)';X.fillRect(x0-3,y0-2,20,18);X.fillRect(x0-2,y0-3,18,20)}
 X.fillStyle=bd;X.fillRect(x0-1,y0,16,14);X.fillRect(x0,y0-1,14,16);X.fillStyle='#fffaf0';X.fillRect(x0+1,y0+1,12,12);
 X.fillStyle=bd;X.fillRect(wx-1,y0+15,3,1);X.fillRect(wx,y0+16,1,1);
 if(kind==='passaro'){X.fillStyle='#c0261c';X.fillRect(wx-1,y0+2,3,7);X.fillRect(wx-1,y0+10,3,2)}
 else if(kind==='gaf'){var gi=xa('gaf0');if(gi)X.drawImage(gi,x0-1,y0-1,16,16)}else{var w=weedSp();X.drawImage(w,2,5,13,11,x0+1,y0+2,12,10)}}
/* aviso na beirada da tela quando o mato ou o passarinho está fora da vista */
function alertEdges(t){if(VISIT||SCENE!=='fora')return;X.setTransform(DPR,0,0,DPR,0,0);var L=[];for(var k in S.crops){var c=S.crops[k];if(!c.e&&!c.p)continue;var p=kxy(k);L.push({x:p[0]*TS+8,y:p[1]*TS+8,b:!!c.p})}if(VISITA&&!VISITA.leave)L.push({x:VISITA.x,y:VISITA.y-8,v:1});if(typeof GAFA!=='undefined')GAFA.forEach(function(g){if(g.st==='eat'||g.st==='go')L.push({x:g.x,y:g.y-8,b:true,g:1})});if(!L.length)return;
 var top=70,bot=VH-100,lf=26,rt=VW-26,cx=VW/2,cy=(top+bot)/2,seen={};
 L.forEach(function(a){var sx=(a.x-cam.x)*cam.z,sy=(a.y-cam.y)*cam.z;if(sx>0&&sx<VW&&sy>40&&sy<VH-80)return;
  var dx=sx-cx,dy=sy-cy,k_=Math.min(Math.abs((dx>0?rt-cx:lf-cx)/(dx||1e-6)),Math.abs((dy>0?bot-cy:top-cy)/(dy||1e-6))),ex=cx+dx*k_,ey=cy+dy*k_,key=Math.round(ex/40)+','+Math.round(ey/40)+a.b+(a.g||'');if(seen[key])return;seen[key]=1;var vert=ex<=lf+1||ex>=rt-1;(seen._p=seen._p||[]).forEach(function(q){if(Math.hypot(q[0]-ex,q[1]-ey)<34){if(vert)ey+=36;else ex+=36}});seen._p.push([ex,ey]);
  var ang=Math.atan2(dy,dx),pul=1+.12*Math.sin(t/160),col=a.v?'#2f86d6':a.b?'#c0261c':'#d9651a';
  X.save();X.translate(ex,ey);X.scale(pul,pul);X.rotate(ang);X.fillStyle=col;X.beginPath();X.moveTo(24,0);X.lineTo(12,-8);X.lineTo(12,8);X.closePath();X.fill();X.restore();
  X.save();X.translate(ex,ey);X.scale(pul,pul);X.fillStyle='#3b2412';X.beginPath();X.arc(0,0,15,0,7);X.fill();X.fillStyle=col;X.beginPath();X.arc(0,0,13,0,7);X.fill();X.fillStyle='#fffaf0';X.beginPath();X.arc(0,0,10,0,7);X.fill();
  X.imageSmoothingEnabled=false;if(a.v){visitaIcone(0,1,VISITA.req)}else if(a.g&&xa('gaf0')){X.drawImage(xa('gaf0'),-12,-13,24,24)}else if(a.b){var ci=A.crow;if(ci)X.drawImage(ci,-12,-15,24,24);else{X.fillStyle=col;X.fillRect(-2,-7,4,9);X.fillRect(-2,4,4,3)}}else X.drawImage(weedSp(),-8,-9,16,16);X.restore()})}
function gotinha(x,y){x=Math.round(x);y=Math.round(y);X.fillStyle='#173250';X.fillRect(x-2,y-1,5,5);X.fillRect(x-1,y-3,3,2);X.fillRect(x-1,y+4,3,1);X.fillStyle='#4aa3e8';X.fillRect(x-1,y,3,4);X.fillRect(x,y-2,1,2);X.fillStyle='#d6f0ff';X.fillRect(x-1,y,1,1)}
var BUBIC={};function bubble(wx,wy,what){wx=Math.round(wx);wy=Math.round(wy);var x0=wx-7,y0=wy-17;
 X.fillStyle='#3b2412';X.fillRect(x0-1,y0,16,14);X.fillRect(x0,y0-1,14,16);X.fillStyle='#fffaf0';X.fillRect(x0,y0,14,14);X.fillStyle='#e8dcc4';X.fillRect(x0,y0+12,14,2);
 X.fillStyle='#3b2412';X.fillRect(wx-1,y0+15,3,1);X.fillRect(wx,y0+16,1,1);
 if(what==='feed'){X.fillStyle='#e0b23a';X.fillRect(wx-4,y0+5,8,5);X.fillStyle='#c78f1a';X.fillRect(wx-4,y0+9,8,1);X.fillStyle='#f6d66a';X.fillRect(wx-2,y0+3,4,2)}
 else if(what==='idle'){X.fillStyle='#4f8f2b';X.fillRect(wx-1,y0+2,2,7);X.fillRect(wx-1,y0+10,2,2)}
 else if(what==='drop'){X.fillStyle='#2f86d6';X.fillRect(wx-3,y0+5,6,6);X.fillRect(wx-2,y0+3,4,2);X.fillRect(wx-1,y0+2,2,1);X.fillStyle='#9fd4ff';X.fillRect(wx-2,y0+6,1,2)}
 else if(SP[what])X.drawImage(SP[what],x0-1,y0-1);else if(what){var im_=BUBIC[what];if(!im_){var u_=ic(what);im_=BUBIC[what]=new Image();if(u_)im_.src=u_}if(im_.complete&&im_.width){var k_=Math.min(12/im_.width,12/im_.height),w_=Math.round(im_.width*k_),h_=Math.round(im_.height*k_);X.drawImage(im_,wx-Math.floor(w_/2),y0+1+Math.floor((12-h_)/2),w_,h_)}}}

/* ================= VIDA NO MAPA: borboletas, passarinhos, patos e coelhos ================= */
var TER=FZ_MAP.terrain;function terr(x,y){if(y<0||y>=TER.length||x<0||x>=TER[0].length)return'g';return TER[y][x]}
function isWater(x,y){return terr(x,y)==='w'}
var PASTURE={x:3,y:33,w:63,h:7};function inPast(x,y){return x>=PASTURE.x-1&&x<=PASTURE.x+PASTURE.w&&y>=PASTURE.y-1&&y<=PASTURE.y+PASTURE.h}
function randGrass(){for(var k=0;k<300;k++){var x=Math.floor(Math.random()*MW),y=Math.floor(Math.random()*MH);if(terr(x,y)==='g'&&terr(x,y+1)==='g'&&!inFieldAll(x,y)&&!inPast(x,y))return{x:x*TS+8,y:y*TS+12}}return{x:WW/2,y:WH/2}}
var AMB={bf:[],birds:[],ducks:[],rabs:[],ready:false};
function ambInit(){AMB.ready=true;var i;
 for(i=0;i<14;i++)AMB.bf.push({x:Math.random()*WW,y:(4+Math.random()*(MH-5))*TS,c:i%10,p:Math.random()*7});
 var trees=STATIC.filter(function(o){return o.n.indexOf('tree_')===0||o.n.indexOf('cherry_')===0}).sort(function(){return Math.random()-.5}).slice(0,8);
 trees.forEach(function(o){AMB.birds.push({home:o,x:o.x+o.w/2,y:o.y+7,st:'sit',t:3+Math.random()*12,fl:Math.random()<.5})});
 var R=FZ_MAP.river;for(i=0;i<6;i++)AMB.ducks.push({x:(R.x+1+Math.random()*(R.w-2))*TS,y:(R.y+.6+Math.random()*(R.h-1.2))*TS,c:i%3===0?'duckb':'duckw',p:Math.random()*4,w:Math.random()*3});
 for(i=0;i<5;i++){var sp=randGrass();AMB.rabs.push({x:sp.x,y:sp.y,tx:sp.x,ty:sp.y,c:i%2?'rabw':'rab',w:Math.random()*3,p:Math.random()*4})}}
function ambStep(dt,t){if(!AMB.ready)return;
 AMB.bf.forEach(function(b){if(b.tx===undefined||Math.hypot(b.tx-b.x,b.ty-b.y)<4){b.tx=clamp(b.x+(Math.random()-.5)*170,8,WW-8);b.ty=clamp(b.y+(Math.random()-.5)*110,60,WH-8)}var dx=b.tx-b.x,dy=b.ty-b.y,d=Math.hypot(dx,dy)||1;b.x+=dx/d*16*dt;b.y+=dy/d*16*dt+Math.sin(t/170+b.p)*.35});
 AMB.birds.forEach(function(b){b.t-=dt;
  if(b.st==='sit'){if(b.t<0){b.st='fly';b.vx=(Math.random()<.5?-1:1)*(55+Math.random()*30);b.vy=-18-Math.random()*16;b.t=3+Math.random()*3;b.fl=b.vx>0}}
  else if(b.st==='fly'){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=5*dt;if(b.t<0)b.st='back'}
  else{var hx=b.home.x+b.home.w/2,hy=b.home.y+7,dx=hx-b.x,dy=hy-b.y,d=Math.hypot(dx,dy);if(d<2){b.x=hx;b.y=hy;b.st='sit';b.t=6+Math.random()*14}else{b.x+=dx/d*75*dt;b.y+=dy/d*75*dt;b.fl=dx>0}}});
 if(!AMB.obsR){var R0=FZ_MAP.river;AMB.obsR=STATIC.concat(BGOBJ).filter(function(o){var cx=o.x+(o.w||16)/2,cy=o.y+(o.h||16)/2;return cx>=R0.x*TS-8&&cx<=(R0.x+R0.w)*TS+8&&cy>=R0.y*TS-8&&cy<=(R0.y+R0.h)*TS+8}).map(function(o){return[o.x+(o.w||16)/2,o.y+(o.h||16)/2,Math.max(o.w||16,o.h||16)/2+8]});if(typeof PONTE!=='undefined')for(var py_=PONTE.y0;py_<=PONTE.y1;py_++)AMB.obsR.push([(PONTE.x+1)*TS,py_*TS+8,20])}
 var livreP=function(x,y,eu){for(var i=0;i<AMB.obsR.length;i++){var o=AMB.obsR[i];if(Math.hypot(x-o[0],y-o[1])<o[2])return false}for(i=0;i<AMB.ducks.length;i++){var q=AMB.ducks[i];if(q===eu)continue;if(Math.hypot(x-q.x,y-q.y)<16||(q.tx!==undefined&&Math.hypot(x-q.tx,y-q.ty)<16))return false}return true};
 AMB.ducks.forEach(function(k){var R=FZ_MAP.river;if(k.w>0){k.w-=dt;return}if(k.tx===undefined||Math.hypot(k.tx-k.x,k.ty-k.y)<2){var ok_=false;for(var tr=0;tr<10&&!ok_;tr++){k.tx=(R.x+1+Math.random()*(R.w-2))*TS;k.ty=(R.y+.6+Math.random()*(R.h-1.2))*TS;ok_=livreP(k.tx,k.ty,k)}if(!ok_){k.tx=k.x;k.ty=k.y}k.w=1+Math.random()*3;return}var dx=k.tx-k.x,dy=k.ty-k.y,d=Math.hypot(dx,dy)||1,nx=k.x+dx/d*8*dt,ny=k.y+dy/d*8*dt;if(!livreP(nx,ny,k)&&livreP(k.x,k.y,k)){k.tx=undefined;k.w=.5;return}k.x=nx;k.y=ny;k.fl=dx>0});
 AMB.rabs.forEach(function(r){var fd=Math.hypot(F.x-r.x,F.y-r.y);if(fd<30&&!r.fuga){r.fuga=1;var ang=Math.atan2(r.y-F.y,r.x-F.x);r.tx=clamp(r.x+Math.cos(ang)*70,10,WW-10);r.ty=clamp(r.y+Math.sin(ang)*50,70,WH-10);r.w=0}if(r.w>0){r.w-=dt;r.mv=false;return}var dx=r.tx-r.x,dy=r.ty-r.y,d=Math.hypot(dx,dy);
  if(d<2){r.fuga=0;var nx2=r.x+(Math.random()-.5)*90,ny2=r.y+(Math.random()-.5)*60,tx=Math.floor(nx2/16),ty=Math.floor(ny2/16);if(terr(tx,ty)==='g'&&!inFieldAll(tx,ty)&&!inPast(tx,ty)){r.tx=nx2;r.ty=ny2}r.w=1+Math.random()*4;return}
  r.mv=true;var sp_=r.fuga?70:24;r.x+=dx/d*Math.min(d,sp_*dt);r.y+=dy/d*Math.min(d,sp_*dt);r.fl=dx>0;if(r.fuga&&d<3)r.fuga=0});}
/* ================= PESCARIA ================= */
function standFor(tx,ty){var best=null,bd=1e9;for(var dy=-3;dy<=3;dy++)for(var dx=-3;dx<=3;dx++){var x=tx+dx,y=ty+dy,c=terr(x,y);if(c!=='g'&&c!=='d')continue;
  [[0,-1,'n'],[0,1,'s'],[1,0,'e'],[-1,0,'w']].forEach(function(n){if(isWater(x+n[0],y+n[1])){var d=Math.abs(dx)+Math.abs(dy)+Math.hypot(x*16-F.x,y*16-F.y)/500;if(d<bd){bd=d;best={x:x,y:y,d:n[2]}}}})}
 return best}
function startFish(d){if(!useEn(ECOST.pescar,'pescar'))return;F.q=[];F.t=null;F.moving=false;FISHING={st:'cast',t:0,dir:d==='w'?'e':d,flip:d==='w'};F.dir=d==='n'?'up':d==='s'?'down':'side';F.flip=d==='w';beep(400,.06,'triangle',.05)}
function fishStep(dt){var G=FISHING;G.t+=dt*1000;
 if(G.st==='reel'){reelStep(dt);return}
 if(G.st==='cast'&&G.t>750){G.st='wait';G.t=0;if(!G.isca&&(S.isca>0||(S.inv.minhoca||0)>0)){if(S.isca>0)S.isca--;else S.inv.minhoca--;G.isca=1;float(F.x,F.y-30,null,'Isca no anzol!')}var wq2_=climaHoje();G.d=(2200+Math.random()*4200)*({chuva:.7,tempestade:.6,neblina:.8}[wq2_]||1)*(G.isca?.5:1)*(buffOn('pesca')?.5:1);beep(900,.04,'sine',.04)}
 else if(G.st==='wait'&&G.t>G.d){G.st='bite';G.t=0;SFX.bad();toastJa('Fisgou! Toque na tela!',2200);try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}}
 else if(G.st==='bite'&&G.t>2200){FISHING=null;toast('Ih, o peixe escapou. Tente de novo!')}
 else if(G.st==='got'&&G.t>1100){FISHING=null}}
/* ================= MINIGAME DA PESCA: segure para subir a rede e mantenha o peixe dentro ================= */
var REEL=null,REELC=null;
function reelEl(){var o=$('fzReel');if(o)return o;o=document.createElement('div');o.id='fzReel';o.className='fz-ov fz-reel';o.innerHTML='<div class="fz-card mini center fz-reelc"><b>Puxe o peixe!</b><canvas id="fzReelC" width="56" height="200"></canvas><p class="fz-small">Segure o dedo na tela: a rede verde sobe. Solte: ela desce. Deixe o peixe dentro da rede até a barra encher.</p></div>';root.appendChild(o);
 var dn=function(e){if(REEL){REEL.hold=true;e.preventDefault()}},upf=function(){if(REEL)REEL.hold=false};
 o.addEventListener('pointerdown',dn);o.addEventListener('pointerup',upf);o.addEventListener('pointercancel',upf);o.addEventListener('pointerleave',upf);o.addEventListener('contextmenu',function(e){e.preventDefault()});
 addEventListener('keydown',function(e){if(REEL&&(e.key===' '||e.key==='ArrowUp')){REEL.hold=true;e.preventDefault()}});addEventListener('keyup',function(e){if(REEL&&(e.key===' '||e.key==='ArrowUp'))REEL.hold=false});
 REELC=$('fzReelC').getContext('2d');return o}
function reelStart(k){var idx=0;FISH.forEach(function(f,i){if(f[0]===k)idx=i});var dif=Math.min(1,idx/8);
 REEL={k:k,dif:dif,fy:.5,ft:.5,tt:.9,ny:.32,nv:0,nh:.44-dif*.12+(FISHING&&FISHING.isca?.06:0),prog:.4,hold:false,perf:true};reelEl().classList.add('on');reelDraw(false)}
function reelStep(dt){var R=REEL;if(!R)return;dt=Math.min(dt,.05);
 R.tt-=dt;if(R.tt<=0){R.ft=Math.random()*.8+.1;R.tt=(1.2-.5*R.dif)+Math.random()*.9;if(Math.random()<R.dif*.2)R.tt*=.5}
 R.fy+=(R.ft-R.fy)*Math.min(1,dt*(1+R.dif*2.4));
 R.nv+=(R.hold?2.1:-1.7)*dt;R.nv=Math.max(-1.05,Math.min(1.05,R.nv));R.ny+=R.nv*dt;
 if(R.ny<0){R.ny=0;if(R.nv<0)R.nv=-R.nv*.25}if(R.ny>1-R.nh){R.ny=1-R.nh;if(R.nv>0)R.nv=-R.nv*.25}
 var inn=R.fy>=R.ny&&R.fy<=R.ny+R.nh;if(!inn)R.perf=false;
 R.prog+=(inn?.36-R.dif*.08:-(.14+R.dif*.1))*dt;
 if(inn&&Math.random()<dt*5)beep(600+R.prog*600,.03,'square',.02);
 reelDraw(inn);
 if(R.prog>=1)reelEnd(true);else if(R.prog<=0)reelEnd(false)}
function reelDraw(inn){var x=REELC,R=REEL;if(!x||!R)return;x.imageSmoothingEnabled=false;x.fillStyle='#3b2412';x.fillRect(0,0,56,200);
 var g=x.createLinearGradient(0,4,0,196);g.addColorStop(0,'#4aa3d9');g.addColorStop(1,'#1d4f86');x.fillStyle=g;x.fillRect(4,4,36,192);
 var H=192,top=4,ny0=top+H-(R.ny+R.nh)*H,nh=R.nh*H;x.fillStyle=inn?'rgba(143,209,79,.8)':'rgba(143,209,79,.45)';x.fillRect(5,ny0,34,nh);x.fillStyle='#e9ffd0';x.fillRect(5,ny0,34,2);x.fillRect(5,ny0+nh-2,34,2);
 var nm=ITEMS[R.k].ic,s=(typeof A==='object'&&A[nm])||SP[nm],fy=top+H-R.fy*H,wg=Math.round(Math.sin(Date.now()/(inn?60:110))*2);
 if(s)x.drawImage(s,0,0,s.width,s.height,14+wg,Math.round(fy-8),16,16);else{x.fillStyle='#ffd23a';x.fillRect(16+wg,fy-4,12,8)}
 x.fillStyle='#1d140c';x.fillRect(44,4,8,192);var ph=Math.max(0,R.prog)*188;x.fillStyle=R.prog<.35?'#e04a2a':R.prog<.7?'#f6c445':'#8fd14f';x.fillRect(45,194-ph,6,ph)}
function reelEnd(win){var R=REEL;REEL=null;var o=$('fzReel');if(o)o.classList.remove('on');if(!FISHING)return;
 if(win)fishCatch(R.k,R.perf);else{FISHING=null;SFX.bad();toast('O peixe escapou! Segure para subir a rede e não deixe ele sair dela.',3200)}}
function fishCatch(k,perf){var G=FISHING,q=perf?2:1;add(k,q);evLog('peixe');if(perf)evLog('pesca_perfeita');shake(perf?.3:.15);popItem(ITEMS[k].ic,F.x,F.y-20);mprog('pescar');G.st='got';G.t=0;SFX.harvest();gain(2+Math.round(ITEMS[k].p/15),0,F.x,F.y-24,ITEMS[k].ic);if(perf)float(F.x,F.y-36,null,'Pesca perfeita! +1');toast('Você pescou: '+ITEMS[k].n+(perf?'! Pesca perfeita: vieram 2.':'!'),3000);save();tip('pesca3','Peixe no Armazém! Ele vale moedas e aparece nos pedidos.',{el:'#fzInv'})}function fishTap(){var G=FISHING;if(!G)return;
 if(G.st==='bite'){var rw_=['chuva','neblina','tempestade'].indexOf(climaHoje())>=0,pool=FISH.filter(function(f){return f[2]<=S.lv+2}).map(function(f){return[f[0],f[1]*(rw_&&FISH.indexOf(f)>=4?2:1),f[2]]}),tot=pool.reduce(function(a,f){return a+f[1]},0),r=Math.random()*tot,k=pool[0][0];for(var i=0;i<pool.length;i++){r-=pool[i][1];if(r<=0){k=pool[i][0];break}}
  G.st='reel';G.t=0;G.k=k;reelStart(k);return}
 if(G.st==='got')return;
 if(G.st==='wait'||G.st==='cast'){toast('Calma... espere o peixe morder.');return}}

/* ================= MÚSICA PIXEL (gerada no navegador): dia, noite e chuva ================= */
var hudT=0;var MUS={on:false,mode:'',next:0,step:0,g:null,rainSrc:null};
function musMode(){if(SCENE==='mina')return'mina';if(SCENE==='cidade')return'cidade';if(SCENE==='praia')return'praia';if(SCENE==='casa')return'casa';if(SCENE==='floresta')return'floresta';if(SCENE==='serra')return'serra';if(S.rain>now())return'chuva';var h=gHr();return h>=19||h<5.5?'noite':'dia'}
var SONGS={
 dia:{bpm:92,lead:'square',lv:.022,bass:'triangle',bv:.055,hat:true,prog:[[60,64,67,72],[55,59,62,67],[57,60,64,69],[53,57,60,65]],mel:[0,2,1,3,2,1,0,1,2,3,2,1,3,2,1,0]},
 noite:{bpm:66,lead:'sine',lv:.03,bass:'triangle',bv:.045,hat:false,prog:[[57,60,64,69],[53,57,60,65],[48,52,55,60],[55,59,62,67]],mel:[0,1,2,1,3,2,1,0,2,1,0,1,3,2,1,2]},
 mina:{bpm:54,lead:'sine',lv:.03,bass:'sine',bv:.06,hat:false,prog:[[45,48,52,57],[44,47,50,56],[41,45,48,53],[40,44,47,52]],mel:[0,2,1,3,0,1,2,1,3,2,0,1,2,3,1,0]},
 cidade:{bpm:112,lead:'square',lv:.02,bass:'square',bv:.03,hat:true,prog:[[62,66,69,74],[59,62,66,71],[55,59,62,67],[57,61,64,69]],mel:[0,1,2,3,2,1,2,0,3,2,1,2,0,2,3,1]},
 praia:{bpm:98,lead:'triangle',lv:.03,bass:'triangle',bv:.05,hat:true,prog:[[64,68,71,76],[61,64,68,73],[57,61,64,69],[59,63,66,71]],mel:[0,2,3,2,1,2,0,1,3,1,2,0,2,3,1,2]},
 casa:{bpm:70,lead:'sine',lv:.026,bass:'triangle',bv:.04,hat:false,prog:[[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,65]],mel:[0,1,2,3,2,1,0,2,1,3,2,0,1,2,3,2]},
 /* floresta: modo dórico, flauta suave, cordas dedilhadas e passarinhos */
 floresta:{bpm:76,lead:'sine',lv:.03,bass:'triangle',bv:.045,hat:false,noPad:true,prog:[[50,57,62,65],[48,55,60,64],[53,57,60,65],[55,59,62,67]],mel:[0,1,2,3,2,1,2,0,1,3,2,1,0,2,1,3],
  fx:function(t,i,ch,sp,st){if(i%2===0)musNote(t,hz(ch[(i/2)%4]),sp*2.4,'triangle',.016);if(i===6&&Math.random()<.6)musBird(t);if(i===13&&Math.random()<.35)musBird(t+sp*.5)}},
 /* serra: caixinha de música gelada, sininhos e vento */
 serra:{bpm:60,lead:'triangle',lv:.024,bass:'sine',bv:.04,hat:false,noPad:true,prog:[[57,64,69,72],[53,60,65,69],[55,62,67,71],[52,59,64,67]],mel:[3,2,1,2,0,2,1,3,2,1,0,1,2,3,2,1],
  fx:function(t,i,ch,sp,st){if(i%4===2)musNote(t,hz(ch[3]+24),sp*6,'sine',.012);if(i%8===0)musNote(t,hz(ch[1]+12),sp*7,'sine',.014);if(i===0&&st%32===0)musVento(t)}},
 chuva:{bpm:58,lead:'triangle',lv:.028,bass:'sine',bv:.05,hat:false,prog:[[50,53,57,60],[45,48,52,55],[46,50,53,57],[48,52,55,59]],mel:[3,2,1,0,1,2,1,0,2,3,2,1,0,1,0,1]}};
function hz(n){return 440*Math.pow(2,(n-69)/12)}
function musNote(t,f,d,type,v){var o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(MUS.g);o.start(t);o.stop(t+d+.05)}
var HATB=null,RAINB=null;function musBird(t){try{var o=AC.createOscillator(),g=AC.createGain(),f0=2200+Math.random()*900,n=2+(Math.random()*3|0);o.type='sine';g.gain.setValueAtTime(0,t);for(var k=0;k<n;k++){var tk=t+k*.09;o.frequency.setValueAtTime(f0,tk);o.frequency.exponentialRampToValueAtTime(f0*1.35,tk+.05);g.gain.setValueAtTime(.012,tk);g.gain.exponentialRampToValueAtTime(.0005,tk+.07)}o.connect(g);g.connect(MUS.g);o.start(t);o.stop(t+n*.09+.1)}catch(e){}}
function musVento(t){try{var b=RAINB;if(!b){var n=AC.sampleRate*2;b=RAINB=AC.createBuffer(1,n,AC.sampleRate);var d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1}var s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;s.loop=true;f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(380,t);f.frequency.linearRampToValueAtTime(900,t+3);f.frequency.linearRampToValueAtTime(420,t+7);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.03,t+2.5);g.gain.linearRampToValueAtTime(0,t+7.5);s.connect(f);f.connect(g);g.connect(MUS.g);s.start(t);s.stop(t+8)}catch(e){}}
function musHat(t){var b=HATB;if(!b){var n=Math.floor(AC.sampleRate*.04);b=HATB=AC.createBuffer(1,n,AC.sampleRate);var d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)}var s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();f.type='highpass';f.frequency.value=6000;g.gain.value=.012;s.buffer=b;s.connect(f);f.connect(g);g.connect(MUS.g);s.start(t)}
function musRain(on){if(on&&!MUS.rainSrc){var b=RAINB;if(!b){var n=AC.sampleRate*2;b=RAINB=AC.createBuffer(1,n,AC.sampleRate);var d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1}var s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=1400;g.gain.value=.035;s.connect(f);f.connect(g);g.connect(AC.destination);s.start();MUS.rainSrc=s;MUS.rainG=g}
 else if(!on&&MUS.rainSrc){MUS.rainSrc.stop();MUS.rainSrc=null}}
function musTick(){if(!MUS.on||!AC)return;var m=musMode();
 if(m!==MUS.mode){MUS.mode=m;MUS.step=0;musRain(m==='chuva'&&S.sound)}
 var sg=SONGS[MUS.mode],sp=60/sg.bpm/2;
 while(MUS.next<AC.currentTime+.25){var t=MUS.next,st=MUS.step,bar=Math.floor(st/16)%4,ch=sg.prog[bar],i=st%16;
  musNote(t,hz(ch[sg.mel[i]]+12),sp*1.6,sg.lead,sg.lv);
  if(i%4===0)musNote(t,hz(ch[0]-12),sp*3.6,sg.bass,sg.bv);
  if(!sg.noPad&&MUS.mode!=='dia'&&MUS.mode!=='cidade'&&MUS.mode!=='praia'&&i%8===0)musNote(t,hz(ch[2]),sp*7,'triangle',.012);
  if(MUS.mode==='mina'&&i%16===0)musNote(t,hz(ch[0]-24),sp*15,'sine',.05);
  if(sg.hat&&i%2===1)musHat(t);
  if(sg.fx)sg.fx(t,i,ch,sp,st);
  MUS.next+=sp;MUS.step++}}
function musStart(){if(MUS.on||S.music===false||!S.sound)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();MUS.g=AC.createGain();MUS.g.gain.value=.9;MUS.g.connect(AC.destination);MUS.on=true;MUS.mode='';MUS.next=AC.currentTime+.1;setInterval(musTick,90)}catch(e){}}
function musStop(){if(!MUS.on)return;MUS.on=false;try{MUS.g.disconnect()}catch(e){}musRain(false)}
addEventListener('pointerdown',function f(){musStart();removeEventListener('pointerdown',f)},{once:true});

/* ================= DATAS ================= */
var TODAYC='',TODAYT=0;function today(){var n=Date.now();if(n-TODAYT<5000&&TODAYC)return TODAYC;TODAYT=n;var d=new Date();return TODAYC=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function dayDiff(a,b){var pa=a.split('-'),pb=b.split('-');return Math.round((new Date(pb[0],pb[1]-1,pb[2])-new Date(pa[0],pa[1]-1,pa[2]))/864e5)}
function weekId(){var d=new Date(),j=new Date(d.getFullYear(),0,1);return d.getFullYear()+'-'+Math.ceil(((d-j)/864e5+j.getDay()+1)/7)}

/* ================= VISUAIS (SKINS) ================= */
var SKINS=[{p:'',n:'Josh',c:0},{p:'k1_',n:'Alex',c:300},{p:'k2_',n:'Manu',c:450},{p:'k3_',n:'Tori',c:600},{p:'k4_',n:'Lyria',c:800}];
var SKP='';function skinApply(){SKP=S.skin||'';if(!S.skins)S.skins=[''];}

/* ================= LOGIN DIÁRIO ================= */
var DAILY=[{c:30,t:'30 moedas',ic:'i_coin'},{s:{tomate:3},t:'3 sementes de tomate',ic:'r_tomate'},{c:60,t:'60 moedas',ic:'i_coin'},{s:{milho:4},t:'4 sementes de milho',ic:'r_milho'},{c:100,t:'100 moedas',ic:'i_coin'},{i:{trufa:1},t:'1 trufa',ic:'i_trufa'},{skin:1,c:150,t:'Chapéu novo + cupom',ic:'i_cupom'}];
function dailyCheck(){var td=today(),L=S.login||(S.login={day:'',streak:0,claimed:true});if(L.day===td)return;var gap=L.day?dayDiff(L.day,td):99;L.streak=gap===1?(L.streak%7)+1:1;L.day=td;L.claimed=false;save()}
function dailyClaim(){var L=S.login;if(!L||L.claimed)return;var R=DAILY[L.streak-1];L.claimed=true;
 if(R.c)S.coins+=R.c;if(R.s)for(var k in R.s)S.seeds[k]=(S.seeds[k]||0)+R.s[k];if(R.i)for(k in R.i)add(k,R.i[k]);
 if(R.skin){var nx=HATS.filter(function(s){return S.skins.indexOf(s.p)<0})[0];if(nx){S.skins.push(nx.p);toast(nx.n+' liberado!',3000)}couponEarn('7 dias seguidos jogando')}
 SFX.up();toast('Prêmio do dia: '+R.t,3000);save();hud();renderSeeds();openPanel('diario')}

/* ================= MISSÕES ================= */
var MTPL=[{k:'colher',t:'Colha {n} plantas',a:8,b:15,c:30},{k:'plantar',t:'Plante {n} sementes',a:8,b:14,c:20},{k:'regar',t:'Regue {n} vezes',a:8,b:12,c:20},{k:'pescar',t:'Pesque {n} peixes',a:2,b:4,c:40},{k:'pedido',t:'Entregue {n} pedidos das lojas',a:2,b:3,c:45},{k:'alimentar',t:'Dê ração aos animais {n} vezes',a:3,b:6,c:30},{k:'produzir',t:'Produza {n} itens nas máquinas',a:1,b:2,c:40}];
function msCheck(){var td=today(),M=S.ms||(S.ms={});
 if(M.day!==td){var pool=MTPL.filter(function(m){if(m.k==='alimentar'&&!S.animals.length)return false;if(m.k==='produzir'&&!S.mach.length)return false;if(m.k==='pedido'&&S.lv<2)return false;return true}).sort(function(){return Math.random()-.5}).slice(0,3);
  M.day=td;M.list=pool.map(function(m){var n=m.a+Math.floor(Math.random()*(m.b-m.a+1));return{k:m.k,t:m.t.replace('{n}',n),n:n,p:0,c:m.c+n*3,xp:5+n,ok:false}});M.bonus=false}
 var wk=weekId();if(!M.wk||M.wk.id!==wk)M.wk={id:wk,p:0,n:12,ok:false};if(!M.wx||M.wxId!==wk){M.wxId=wk;M.wx=wkGerar()}save()}
function mprog(k,q){var M=S.ms;if(!M||!M.list)return;var ch=false;M.list.forEach(function(m){if(m.k===k&&m.p<m.n){m.p=Math.min(m.n,m.p+(q||1));ch=true;if(m.p>=m.n){m.ok=true;S.coins+=m.c;setTimeout(function(){gain(m.xp,0)},10);SFX.up();toast('Missão cumprida: '+m.t+'! +'+m.c+' moedas e '+m.xp+' xp',3500);if(M.list.every(function(x){return x.ok})&&!M.bonus){M.bonus=true;S.coins+=50}}}});
 (M.wx||[]).forEach(function(m){if(m.k===k&&!m.ok){m.p=Math.min(m.n,m.p+(q||1));ch=true;if(m.p>=m.n){m.ok=true;S.coins+=m.c;setTimeout(function(){gain(m.xp,0)},10);SFX.up();toast('Missão da semana cumprida: '+m.t+'! +'+m.c+' moedas e '+m.xp+' xp',4000)}}});
  if(k==='pedido'&&M.wk&&M.wk.p<M.wk.n){M.wk.p++;ch=true;if(M.wk.p>=M.wk.n){M.wk.ok=true;S.coins+=300;toast('Missão da semana cumprida! +300 moedas e um cupom de desconto.',4000);setTimeout(function(){couponEarn('Missão da semana')},50)}}if(ch){hud();save()}}
function msBadge(){var M=S.ms;if(!M||!M.list)return 0;var n=M.list.filter(function(m){return m.p>=m.n&&!m.ok}).length;if(M.wk&&M.wk.p>=M.wk.n&&!M.wk.ok)n++;if(S.login&&!S.login.claimed)n++;return n}

/* ================= CUPONS E PRÊMIOS (servidor: planilha Google) ================= */
var API=(window.FZ_CONFIG&&FZ_CONFIG.api)||'';
function device(){var d;try{d=localStorage.getItem('fz-dev');if(!d){d='d'+Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.setItem('fz-dev',d)}}catch(e){d='anon'}return d}
function api(body){return fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)}).then(function(r){return r.json()})}
function couponEarn(motivo){if(!S.cupons)S.cupons=[];
 if(!API){S.cupons.push({code:'',motivo:motivo,st:'pendente',d:today()});save();toast('Você ganhou um cupom! Ele será ativado em breve.',3500);return}
 api({act:'emitir',usuario:AUTH&&AUTH.u,token:AUTH&&AUTH.tok,device:device(),motivo:motivo}).then(function(j){if(j.ok){S.cupons.push({code:j.code,desc:j.desc,val:j.validade,motivo:motivo,st:'ativo',d:today()});save();toast('Cupom de desconto: '+j.desc+'!',4000);openPanel('cupons')}else toast(j.erro||'Não foi possível gerar o cupom agora.',3500)}).catch(function(){S.cupons.push({code:'',motivo:motivo,st:'pendente',d:today()});save();toast('Sem conexão. O cupom será gerado depois.',3500)})}
function couponRetry(){if(!API||!S.cupons)return;S.cupons.filter(function(c){return c.st==='pendente'}).forEach(function(c){api({act:'emitir',usuario:AUTH&&AUTH.u,token:AUTH&&AUTH.tok,device:device(),motivo:c.motivo}).then(function(j){if(j.ok){c.code=j.code;c.desc=j.desc;c.val=j.validade;c.st='ativo';save()}else if(j.final){c.st='negado';save()}})})}
var PREMIOS={moedas100:function(){S.coins+=100;return'100 moedas'},moedas300:function(){S.coins+=300;return'300 moedas'},sementes:function(){S.seeds.morango=(S.seeds.morango||0)+5;S.seeds.tomate=(S.seeds.tomate||0)+5;return'5 sementes de morango e 5 de tomate'},raras:function(){S.seeds.melancia=(S.seeds.melancia||0)+3;S.seeds.abacaxi=(S.seeds.abacaxi||0)+2;return'sementes raras de melancia e abacaxi'},visual:function(){var nx=HATS.filter(function(s){return S.skins.indexOf(s.p)<0})[0];if(nx){S.skins.push(nx.p);return'o chapéu '+nx.n}S.coins+=300;return'300 moedas'},trufa:function(){add('trufa',2);return'2 trufas'}};
function redeemFromURL(){var m=location.search.match(/[?&]premio=([\w-]+)/);if(!m)return;var tok=m[1];try{history.replaceState(null,'',location.pathname)}catch(e){}
 if(!API){toast('Prêmios por QR ainda não estão ativos.',3500);return}
 if(S.resg&&S.resg.indexOf(tok)>=0){toast('Este prêmio já foi resgatado.',3000);return}
 api({act:'resgatar',token:tok,usuario:AUTH&&AUTH.u,sessao:AUTH&&AUTH.tok,device:device()}).then(function(j){if(j.ok&&PREMIOS[j.premio]){var txt=PREMIOS[j.premio]();S.resg=(S.resg||[]).concat([tok]);SFX.up();save();hud();renderSeeds();showPrize('Obrigado por comprar com a gente!','Você ganhou '+txt+'.')}else toast(j.erro||'QR inválido ou já usado.',3500)}).catch(function(){toast('Sem conexão para resgatar o prêmio.',3500)})}
function showPrize(t,p){$('fzBody').innerHTML='<p class="fz-p" style="text-align:center;font-size:16px"><b>'+t+'</b></p><p class="fz-p" style="text-align:center">'+p+'</p><button class="fz-btn wide" data-a="close">Oba!</button>';$('fzPTitle').textContent='Prêmio da loja';$('fzPanel').classList.add('on')}
function qrLib(cb){if(window.qrcode)return cb();var s=document.createElement('script');s.src='/assets/qrcode.js';s.onload=cb;document.head.appendChild(s)}
function qrSVG(text){var q=qrcode(0,'M');q.addData(text);q.make();return q.createSvgTag({cellSize:5,margin:2})}

/* ================= TUTORIAL GUIADO ================= */
var COACH=[
 {t:'Esta é a sua horta. É aqui que você planta!',w:'field',next:1},
 {t:'Pegue a Enxada.',el:'.fz-tool[data-t=enxada]',until:function(){return tool==='enxada'}},
 {t:'Toque na terra para arar.',w:'free',until:function(){return Object.keys(S.till||{}).length>0}},
 {t:'Escolha a semente de cenoura.',el:'.fz-sd[data-k=cenoura]',until:function(){return tool==='semente'}},
 {t:'Toque na terra arada para plantar.',w:'tilled',until:function(){return Object.keys(S.crops).length>0}},
 {t:'Gotinha é sede! Pegue o Regador e toque na planta.',el:'.fz-tool[data-t=regador]',until:function(){for(var k in S.crops)if(S.crops[k].w>0)return true;return false}},
 {t:'Ela cresce sozinha, até com o jogo fechado. Madura? Toque para colher.',w:'crop',next:1},
 {t:'Aqui ficam os pedidos das lojas. Eles pagam bem!',el:'#fzOrders',next:1},
 {t:'Missões e prêmios do dia ficam aqui.',el:'#fzMis',next:1}];
function coachEl(){var c=$('fzCoach');if(!c){c=document.createElement('div');c.id='fzCoach';c.className='fz-coach';c.innerHTML='<div class="fz-cb"><p></p><div><button class="fz-btn sm" data-c="next">Entendi</button></div></div><i class="fz-arrow"></i>';root.appendChild(c);
  c.addEventListener('click',function(e){var b=e.target.closest('[data-c]');if(!b||b.disabled)return;{var st=COACH[S.coach||0];if(st&&st.next)S.coach=(S.coach||0)+1}coachUI(true)})}return c}
function coachTarget(st){var r=rootR();
 if(st.el){var n_=Date.now();if(TGEC&&TGEC.el===st.el&&n_-TGEC.t<300)return TGEC.v;var e=moreTarget(document.querySelector(st.el)),v=null;if(e){var b=e.getBoundingClientRect();v={x:b.left-r.left+b.width/2,y:b.top-r.top,dom:true}}TGEC={el:st.el,t:n_,v:v};return v}
 var wx,wy,s=fieldSize();
 if(st.w==='field'){wx=(FIELD.x+s[0]/2)*TS;wy=(FIELD.y+s[1]/2)*TS}
 else{var found=null;for(var j=0;j<s[1]&&!found;j++)for(var i=0;i<s[0]&&!found;i++){var k=key(FIELD.x+i,FIELD.y+j),tl=S.till&&S.till[k],c=S.crops[k];if(st.w==='free'&&!tl&&!c)found=[i,j];if(st.w==='tilled'&&tl&&!c)found=[i,j];if(st.w==='crop'&&c)found=[i,j]}
  if(!found)found=[0,0];wx=(FIELD.x+found[0]+.5)*TS;wy=(FIELD.y+found[1])*TS}
 return{x:(wx-cam.x)*cam.z,y:(wy-cam.y)*cam.z,wx:wx,wy:wy}}
var coachPan=-1;
function readLock(c,k,txt,hold){var now=Date.now();if(c._k!==k){c._k=k;c._t0=now}var ms=500,left=ms-(now-c._t0),lk=left>0,bs=c.querySelectorAll('.fz-cb button');for(var i=0;i<bs.length;i++){bs[i].disabled=lk;bs[i].classList.toggle('wait',lk)}var ok=c.querySelector('[data-c=next],[data-c=ok]');if(ok)txw(ok,lk?'Entendi ('+Math.ceil(left/1000)+')':'Entendi');var lc_=lk||!!hold;if(c.classList.contains('lock')!==lc_)c.classList.toggle('lock',lc_)}
function ovOn(){return!!root.querySelector('.fz-ov.on')||!!REEL}
function coachUI(force){if(!AOK)return;var c=coachEl(),i=S.coach||0,st=COACH[i];
 if(!st||!AUTH||VISIT||SCENE!=='fora'||ovOn()||$('fzIntro').classList.contains('on')||$('fzAuth').classList.contains('on')||$('fzPanel').classList.contains('on')){c.style.display='none';c._k=null;return}
 if(st.until&&st.until()){S.coach=i+1;save();return coachUI(true)}
 stw(c,'display','block');if(!c._q)c._q={p:c.querySelector('p'),nx:c.querySelector('[data-c=next]'),a:c.querySelector('.fz-arrow'),b:c.querySelector('.fz-cb')};txw(c._q.p,st.t);stw(c._q.nx,'display',st.next?'':'none');readLock(c,'c'+i,st.t,!!st.next);
 var tg=coachTarget(st);if(!tg){c.style.display='none';return}
 if(!tg.dom&&coachPan!==i){coachPan=i;centerOn(tg.wx,tg.wy+20)}
 var a=c._q.a,b=c._q.b,R=rootR(),bw=Math.min(280,R.width-24);
 stw(a,'left',Math.round(tg.x-12)+'px');stw(a,'top',Math.round(tg.y-34)+'px');
 var bx=Math.max(12,Math.min(R.width-bw-12,tg.x-bw/2)),by=tg.y-140;if(by<70)by=tg.y+30;if(tg.dom)by=Math.max(70,tg.y-150);stw(b,'left',Math.round(bx)+'px');stw(b,'top',Math.round(by)+'px');stw(b,'width',bw+'px')}
document.addEventListener('click',function(){OVQT=0},true);addEventListener('resize',function(){ROOTR=null});

/* ================= ENTRADA (toque, arrastar, zoom) ================= */
var hover=null,ptrs={},drag=null,pinch=null;
function hit(w){var tx=Math.floor(w.x/TS),ty=Math.floor(w.y/TS);
 for(var i=CLICK.length-1;i>=0;i--){var c=CLICK[i],r=c.r;if(w.x>=r.x&&w.x<r.x+r.w&&w.y>=r.y+r.h*.15&&w.y<r.y+r.h){var o=c.o;if(o.an)return{an:o.an,ovo:o.ovo};if(o.tr)return{tr:o.tr};if(o.m)return{m:o.m};if(o.st)return{st:o.st}}}
 if(inFieldAll(tx,ty))return{tile:{x:tx,y:ty}};
 return{walk:{x:tx,y:ty}}}
var TAPFX=null;
function pathDraw(t){var tn=Date.now();
 if(TAPFX&&tn-TAPFX.t<450){var k=(tn-TAPFX.t)/450;X.save();X.globalAlpha=1-k;X.strokeStyle='#fff';X.lineWidth=1;X.beginPath();X.ellipse(TAPFX.x,TAPFX.y,2+k*7,1+k*3.5,0,0,7);X.stroke();X.restore()}
 if(!F.t||FISHING)return;var pts=[[F.x,F.y],[F.t.x,F.t.y]];F.q.forEach(function(q){pts.push([q.x,q.y])});var L=pts[pts.length-1];
 X.save();X.lineWidth=1.2;X.setLineDash([2,3]);X.lineDashOffset=-(tn/60%5);X.strokeStyle='rgba(255,255,255,.85)';X.beginPath();X.moveTo(pts[0][0],pts[0][1]);for(var i=1;i<pts.length;i++)X.lineTo(pts[i][0],pts[i][1]);X.stroke();X.setLineDash([]);
 var pu=Math.sin(tn/160);X.fillStyle='rgba(255,210,58,.35)';X.beginPath();X.ellipse(L[0],L[1],5+pu,2.5+pu*.5,0,0,7);X.fill();X.strokeStyle='#ffd23a';X.lineWidth=1;X.beginPath();X.ellipse(L[0],L[1],5+pu,2.5+pu*.5,0,0,7);X.stroke();
 var ay=L[1]-9+Math.abs(Math.sin(tn/200))*-3;X.fillStyle='#3b2412';X.beginPath();X.moveTo(L[0]-3.5,ay-1);X.lineTo(L[0]+3.5,ay-1);X.lineTo(L[0],ay+4);X.closePath();X.fill();X.fillStyle='#ffd23a';X.beginPath();X.moveTo(L[0]-2.2,ay-.3);X.lineTo(L[0]+2.2,ay-.3);X.lineTo(L[0],ay+2.6);X.closePath();X.fill();X.restore()}
/* ================= PRAGAS: ratos no Armazém (gato resolve) e ladrões da horta (cachorro resolve) ================= */
var PEST=[],PESTT={rat:0,thief:0},THIEFOK=false;
function hasPet(t){return(S.pets||[]).filter(function(p){return p.t===t})[0]||null}
function invTot(){var n=0;for(var k in S.inv)n+=S.inv[k]||0;return n}
function ripeKeys(){return Object.keys(S.crops).filter(function(k){var c=S.crops[k];return c.g>=CROPS[c.c].t*1000&&!c.p})}
function chestPos(){var o=FZ_MAP.obj.filter(function(o){return o.n==='chest'})[0]||{x:FZ_MAP.home[0]*TS,y:FZ_MAP.home[1]*TS,w:16,h:16};return{x:o.x+o.w/2,y:o.y+o.h+6}}
function pestStep(dt){if(VISIT||SCENE!=='fora'||!AUTH)return;var t=now();
 if(!PESTT.rat)PESTT.rat=t+rnd(150,300)*1000;if(!PESTT.thief)PESTT.thief=t+rnd(240,420)*1000;
 if(t>PESTT.rat){PESTT.rat=t+rnd(240,480)*1000;if(S.lv>=3&&invTot()>=5&&!PEST.some(function(p){return p.k==='rat'})){var c=chestPos();PEST.push({k:'rat',x:c.x+(Math.random()<.5?-60:60),y:c.y+rnd(-6,10),hx:c.x,hy:c.y,t0:t,tx:c.x,ty:c.y,st:'go'});tip('rato','Um rato quer roubar o Armazém! Toque nele para espantar. Um gato caça os ratos sozinho.',{w:[c.x,c.y-10]},hasPet('cat')?null:['Ver gatos',function(){openPanel('loja','pets')}])}}
 var night=isNight();if(t>PESTT.thief){PESTT.thief=t+(night?rnd(300,540):rnd(600,1000))*1000;var rk=ripeKeys();if(S.lv>=4&&rk.length&&climaHoje()!=='tempestade'&&!PEST.some(function(p){return p.k==='thief'})){var k=rk[rnd(0,rk.length-1)],pp=k.split(','),cx=(+pp[0]+.5)*TS,cy=(+pp[1]+.8)*TS;thiefSprites();PEST.push({k:'thief',x:FIELD.x*TS-70,y:cy,ck:k,tx:cx,ty:cy,st:'go',t0:t});toast('Tem alguém mexendo na sua horta!',2600);tip('ladrao','Um ladrão de horta! Toque nele para espantar. Um cachorro vigia a horta para você.',{w:[cx,cy-14]},hasPet('dog')?null:['Ver cachorros',function(){openPanel('loja','pets')}])}}
 PEST=PEST.filter(function(p){
  if(p.st==='run'){p.tx=p.k==='rat'?p.x+(p.x<p.hx?-200:200):FIELD.x*TS-120;p.ty=p.y}
  var guard=p.k==='rat'?hasPet('cat'):hasPet('dog');
  if(guard&&p.st!=='run'){var dg=Math.hypot(guard.x-p.x,guard.y-p.y);guard.tx=p.x;guard.ty=p.y;guard.w=0;guard._hunt=t+600;if(dg<14){p.st='run';beep(p.k==='rat'?1300:300,.06,'square',.05);toast(guard.n+(p.k==='rat'?' espantou um rato do Armazém!':' espantou um ladrão da horta!'),2600);guard.heart=t+1500}}
  if(p.k==='rat'&&p.st!=='run'){if(Math.hypot(p.tx-p.x,p.ty-p.y)<2){p.tx=p.hx+rnd(-22,22);p.ty=p.hy+rnd(-4,10)}if(t-p.t0>40000){var ks=Object.keys(S.inv).filter(function(k){return S.inv[k]>0});if(ks.length){var kk=ks[rnd(0,ks.length-1)],q=Math.min(S.inv[kk],rnd(1,3));S.inv[kk]-=q;evLog('rato');toast('Um rato roubou '+q+' '+ITEMS[kk].n.toLowerCase()+' do Armazém! Um gato acaba com isso.',4000);SFX.bad();save();hud()}p.st='run'}}
  if(p.k==='thief'&&p.st==='go'&&Math.hypot(p.tx-p.x,p.ty-p.y)<2){p.st='steal';p.ts=t}
  if(p.k==='thief'&&p.st==='steal'&&t-p.ts>10000){var c=S.crops[p.ck];if(c){var nm=CROPS[c.c].n;delete S.crops[p.ck];S.till[p.ck]=1;evLog('ladrao');toast('O ladrão levou sua '+nm.toLowerCase()+'! Um cachorro vigia a horta.',4000);SFX.bad();save()}p.st='run';p.bag=1}
  var dx=p.tx-p.x,dy=p.ty-p.y,d=Math.hypot(dx,dy),sp=(p.k==='rat'?(p.st==='run'?90:38):(p.st==='run'?70:26))*dt;p.mv=d>1&&p.st!=='steal';if(d>0){p.x+=dx/d*Math.min(sp,d);p.y+=dy/d*Math.min(sp,d);if(Math.abs(dx)>.5)p.fl=dx<0}
  return!(p.st==='run'&&(p.x<-40||p.x>WW+40||Math.hypot(p.tx-p.x,p.ty-p.y)<3))})}
function thiefSprites(){if(THIEFOK)return;THIEFOK=true;var av=avDefault();av.hc='Preto';av.beard=1;avBuild(av,'Pirate','th_',function(){})}
function pestDraw(p,t,at){X.fillStyle='rgba(0,0,0,.18)';X.beginPath();X.ellipse(p.x,p.y+1,p.k==='rat'?4:6,1.6,0,0,7);X.fill();
 if(p.k==='rat'){var f=p.fl?-1:1,lg=p.mv?Math.floor(t/70)%2:0,x0=Math.round(p.x),y0=Math.round(p.y);X.fillStyle='#6d6470';X.fillRect(x0-3,y0-3,6,3);X.fillRect(x0+f*2,y0-4,2,2);X.fillStyle='#8c8290';X.fillRect(x0-2,y0-3,4,1);X.fillStyle='#e7a0a8';X.fillRect(x0+f*4-(f<0?1:0),y0-2,1,1);X.fillRect(x0+f*1,y0-5,1,1);X.fillStyle='#1d140c';X.fillRect(x0+f*3-(f<0?1:0),y0-3,1,1);X.strokeStyle='#e7a0a8';X.lineWidth=.6;X.beginPath();X.moveTo(x0-f*3,y0-1.5);X.quadraticCurveTo(x0-f*6,y0-3-lg,x0-f*8,y0-1);X.stroke();X.fillStyle='#4a434d';X.fillRect(x0-2+lg,y0,1,1);X.fillRect(x0+1-lg,y0,1,1);if(p.st!=='run')alertBubble(x0,y0-8+Math.round(Math.sin(t/250)*1.5),'passaro',t);return}
 var dd=Math.abs(p.tx-p.x)>Math.abs(p.ty-p.y)?'e':(p.ty<p.y?'n':'s'),im=p.mv?A['th_fw_'+dd+(Math.floor(t/110)%6)]:A['th_fi_'+(p.st==='steal'?'n':dd)+(Math.floor(t/250)%4)];
 if(im)at(im,p.x,p.y+7,p.fl);else{X.fillStyle='#2a2a3a';X.fillRect(p.x-3,p.y-12,6,12)}
 if(p.bag||p.st==='steal'){X.fillStyle='#b98a4a';X.fillRect(Math.round(p.x+(p.fl?4:-8)),Math.round(p.y-9),5,6);X.fillStyle='#7a5428';X.fillRect(Math.round(p.x+(p.fl?4:-8)),Math.round(p.y-9),5,1)}
 if(p.st==='steal'){var pr=Math.min(1,(t-p.ts)/10000);X.fillStyle='rgba(0,0,0,.5)';X.fillRect(p.x-8,p.y-22,16,3);X.fillStyle='#e04a2a';X.fillRect(p.x-8,p.y-22,16*pr,3)}}
function pestTap(w){for(var i=0;i<PEST.length;i++){var p=PEST[i],hy=p.k==='rat'?p.y-2:p.y-8;if(p.st!=='run'&&Math.abs(w.x-p.x)<(p.k==='rat'?9:9)&&Math.abs(w.y-hy)<(p.k==='rat'?7:12)){p.st='run';SFX.harvest();gain(p.k==='rat'?2:5,1,p.x,p.y-14);float(p.x,p.y-20,null,p.k==='rat'?'Xô, rato!':'Pega ladrão!');mprog&&mprog('pragas');return true}}return false}
function tap(cx,cy){popClose();var w0_=toWorld(cx,cy);TAPFX={x:w0_.x,y:w0_.y,t:Date.now()};if(FISHING){if(FISHING._pd){FISHING._pd=0;return}fishTap();return}var w=toWorld(cx,cy);if(MODE&&placeAtTile(Math.floor(w.x/TS),Math.floor(w.y/TS)))return;if(VIAG)return;if(DORME){DORME=null;delete S.dorme;save();toast('Levantou! Bom dia.');return}if(XSC[SCENE]){xTap(w);return}if(SCENE==='casa'){tapInside(w);return}if(!VISIT&&nadoTap(Math.floor(w.x/TS),Math.floor(w.y/TS)))return;if(F.swim)return;
 if(!VISIT&&vidaTap(w))return;if(!VISIT&&pestTap(w))return;if(!VISIT&&festaHit(w)){enqueue(55,9,function(){festaAbrir()},8,8);return}if(!VISIT){var nh_=npcHit(w);if(nh_){npcAbrir(nh_);return}}
 var pi=placedHit(w),pt=petHit(w);if(VISIT){if(pt){toast(pt.n?pt.n+', o pet de '+VISIT.u+'.':'Um pet da fazenda.');return}if(pi>=0){toast(CATK[S.place[pi].k].n);return}var hv=hit(w);if(hv.an){toast(ANIMALS[hv.an.k].n+' de '+VISIT.u);return}enqueue(Math.floor(w.x/TS),Math.floor(w.y/TS),null,8,12);return}
 if(pt&&!inFieldAll(Math.floor(w.x/TS),Math.floor(w.y/TS))){petMenu(pt);return}
 var ttx=Math.floor(w.x/TS),tty=Math.floor(w.y/TS),ntr=natAt(ttx,tty,'t');if(ntr&&pi<0){popMenu(ntr[2]*TS+8,ntr[3]*TS-30,'Árvore',[['Cortar · '+TREE_COST+' moedas (+3 madeiras)',function(){cutTree(ntr)}],['Deixar como está',null]]);return}
 if(pi>=0){var pp=S.place[pi],cc=CATK[pp.k];if(cc&&cc.arcade){enqueue(pp.x,pp.y+1,function(){openArcade(cc.arcade)},8,6);return}}
 var h=hit(w);if(!h.an&&!h.tr&&!h.m&&!h.st){var pk=inPen(ttx,tty);if(pk&&!(penState(pk)==='ok'&&inPen(ttx,tty)&&h.tile)){var gt=PENS[pk].gate;enqueue(gt[0],gt[1]-1,null,8,12);openPen(pk);return}}
 if(h.an){var a=h.an;if(h.ovo&&a._ex!=null){var ex=a._ex,ey=a._ey;enqueue(Math.floor(ex/TS),Math.floor(ey/TS),function(){animalTap(a)},Math.round(ex-Math.floor(ex/TS)*TS),Math.round(ey-Math.floor(ey/TS)*TS)+2);return}enqueue(Math.floor(a.x/TS),Math.floor(a.y/TS),function(){animalTap(a)},0,12);return}
 if(h.tr){var sl=TREE_SLOTS[h.tr.s],tr=h.tr;enqueue(sl[0],sl[1]+1,function(){treeTap(tr)},8,4);return}
 if(h.m){var m=h.m,ms=MACH_SLOTS[m.s];enqueue(ms[0],ms[1]+1,function(){machTap(m)},8,4);return}
 if(h.st){var stt=h.st;if(cxStTap(stt))return;
  if(stt==='board'){enqueue(FZ_MAP.stand[0],FZ_MAP.stand[1],function(){openPanel('pedidos')},8,8);return}if(stt==='coop'){openPen('galinha');return}if(stt==='house'){var hm=FZ_MAP.home;enqueue(hm[0],hm[1],function(){openPanel('casa')},8,10);return}if(stt==='mina'){enqueue(PONTE.x,PONTE.y0,null,16,12);return}if(stt==='praia'||stt==='estacao'){enqueue(66,12,estacao,8,8);return}
  if(stt==='ship'||stt==='silo'||stt==='chest'){openPanel('armazem');return}
  if(stt==='horta'){toast('Sua horta! Use a Enxada nos canteiros de terra e depois plante.');return}toast({logo_ct:'Hortifruti Carinho da Terra: a gente cuida da sua família.',logo_mf:'Hortifruti Minas Frutt: frutas fresquinhas todo dia.',logo_abc:'ABC San Marino: o seu sacolão de confiança.',house:'Lar doce lar. Aqui a família descansa depois da colheita.',coop:'O galinheiro. Compre galinhas na Loja.',well:'Água fresquinha do poço.',mail:'Nenhuma carta hoje. Que tal um pedido das lojas?'}[stt]||'');return}
 var wt={x:Math.floor(w.x/TS),y:Math.floor(w.y/TS)};
 if(isWater(wt.x,wt.y)&&!h.st){if(tool==='vara'){var sf=standFor(wt.x,wt.y);if(sf)enqueue(sf.x,sf.y,function(){startFish(sf.d)},8,10);else toast('Chegue mais perto da margem.')}else toast('Pegue a vara de pesca na barra de ferramentas para pescar aqui.');return}
 if(h.tile){var tt=h.tile;if(!inField(tt.x,tt.y)){toast('Amplie a horta na Loja para usar esta área.');return}actQ(tt.x,tt.y,8,15);return}
 enqueue(h.walk.x,h.walk.y,null,8,12)}

var painted={};
cv.addEventListener('pointerdown',function(e){if(FISHING&&FISHING.st==='bite'){e.preventDefault();fishTap();if(FISHING)FISHING._pd=1;if(REEL){REEL.hold=true;var up_=function(){if(REEL)REEL.hold=false;removeEventListener('pointerup',up_);removeEventListener('pointercancel',up_)};addEventListener('pointerup',up_);addEventListener('pointercancel',up_)}return}cv.setPointerCapture(e.pointerId);ptrs[e.pointerId]={x:e.clientX,y:e.clientY};
 var ids=Object.keys(ptrs);if(ids.length===2){var a=ptrs[ids[0]],b=ptrs[ids[1]];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),cx:(a.x+b.x)/2,cy:(a.y+b.y)/2};drag=null;return}
 var w=toWorld(e.clientX,e.clientY),tx=Math.floor(w.x/TS),ty=Math.floor(w.y/TS);
 drag={sx:e.clientX,sy:e.clientY,lx:e.clientX,ly:e.clientY,moved:false,paint:!MODE&&SCENE==='fora'&&tool!=='foice'&&tool!=='vara'&&inField(tx,ty)&&(tool!=='mao'||!!(S.crops[key(tx,ty)]&&cropState(S.crops[key(tx,ty)]).ready))};painted={}});
cv.addEventListener('pointermove',function(e){
 var w=toWorld(e.clientX,e.clientY),tx=Math.floor(w.x/TS),ty=Math.floor(w.y/TS);hover=SCENE==='fora'&&inFieldAll(tx,ty)?{x:tx,y:ty}:null;if(MODE==='place'&&GHOST&&!drag&&e.pointerType!=='touch'){var gg=ghostAt(tx,ty);if(gg[0]!==GHOST.x||gg[1]!==GHOST.y){GHOST.x=gg[0];GHOST.y=gg[1];decoBar()}}
 if(!ptrs[e.pointerId])return;ptrs[e.pointerId]={x:e.clientX,y:e.clientY};
 if(pinch){var ids=Object.keys(ptrs);if(ids.length<2)return;var a=ptrs[ids[0]],b=ptrs[ids[1]],d=Math.hypot(a.x-b.x,a.y-b.y),cx=(a.x+b.x)/2,cy=(a.y+b.y)/2;zoomAt(d/pinch.d,cx,cy);cam.x-=(cx-pinch.cx)/cam.z;cam.y-=(cy-pinch.cy)/cam.z;clampCam();pinch.d=d;pinch.cx=cx;pinch.cy=cy;return}
 if(!drag)return;if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>7)drag.moved=true;
 if(drag.moved){if(drag.paint){if(inField(tx,ty)&&!painted[key(tx,ty)]){painted[key(tx,ty)]=1;actQ(tx,ty)}}
  else{FOLLOW=false;cam.x-=(e.clientX-drag.lx)/cam.z;cam.y-=(e.clientY-drag.ly)/cam.z;clampCam()}}
 drag.lx=e.clientX;drag.ly=e.clientY});
function up(e){var wasDrag=drag;delete ptrs[e.pointerId];if(Object.keys(ptrs).length<2)pinch=null;
 if(wasDrag&&!wasDrag.moved&&!Object.keys(ptrs).length){if(wasDrag.paint){var w=toWorld(e.clientX,e.clientY);painted={}}if(!MODE)FOLLOW=true;irFecha();tap(e.clientX,e.clientY)}
 if(!Object.keys(ptrs).length)drag=null}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',function(e){delete ptrs[e.pointerId];drag=null;pinch=null});
cv.addEventListener('pointerleave',function(){hover=null});
cv.addEventListener('wheel',function(e){e.preventDefault();zoomAt(e.deltaY<0?1.12:1/1.12,e.clientX,e.clientY)},{passive:false});
$('fzZin').onclick=function(){var r=cv.getBoundingClientRect();zoomAt(1.25,r.left+r.width/2,r.top+r.height/2)};
$('fzZout').onclick=function(){var r=cv.getBoundingClientRect();zoomAt(.8,r.left+r.width/2,r.top+r.height/2)};
addEventListener('keydown',function(e){if(e.target.tagName==='INPUT')return;var m={'1':'mao','2':'enxada','3':'semente','4':'regador','5':'vara'};if(m[e.key]){setTool(m[e.key])}
 if(e.key==='Escape')closePanel();var st=40/cam.z;if(e.key==='ArrowLeft'){cam.x-=st;clampCam()}if(e.key==='ArrowRight'){cam.x+=st;clampCam()}if(e.key==='ArrowUp'){cam.y-=st;clampCam()}if(e.key==='ArrowDown'){cam.y+=st;clampCam()}});

/* ================= HUD ================= */
var HUDQ=false;function hud(){if(HUDQ)return;HUDQ=true;requestAnimationFrame(function(){HUDQ=false;try{hudNow()}catch(e){}})}
function hudNow(){if(MST.inf)S.coins=Math.max(S.coins,999999);var hrs=gHr();if($('fzClock'))$('fzClock').style.transform='rotate('+((hrs-12)/24*360)+'deg)';
 if($('fzSea')){var chuva=S.rain>now(),noite=hrs>=19||hrs<5.5,SN={primavera:'Primavera',verao:'Verão',outono:'Outono'}[ASEA];var seaH_='<img src="'+(chuva?'/assets/img/fz/w_chuva.png':noite?'/assets/img/fz/w_lua.png':{primavera:'/assets/img/fz/s_primavera.png',verao:'/assets/img/fz/s_verao.png',outono:'/assets/img/fz/s_outono.png'}[ASEA])+'" alt="">'+(chuva?(climaHoje()==='tempestade'?'Tempestade':'Chuva'):climaHoje()==='neblina'?'Neblina':noite?'Noite':(festaHoje()?festaHoje().cur:SN));if($('fzSea')._h!==seaH_){$('fzSea').innerHTML=seaH_;$('fzSea')._h=seaH_};$('fzSea').title='Hoje: '+CLN[climaHoje()]+' · '+SN+(festaHoje()?' · '+festaHoje().n:'')}
 if($('fzLvBar'))$('fzLvBar').style.width=Math.min(100,S.xp/xpNeed(S.lv)*100)+'%';if($('fzMisN')){var mb=msBadge();$('fzMisN').textContent=mb;$('fzMisN').style.display=mb?'':'none'}$('fzLv').textContent=S.lv;enHud();adHud();$('fzXp').style.height=Math.min(96,S.xp/xpNeed(S.lv)*96)+'px';$('fzXpT').textContent=S.xp+'/'+xpNeed(S.lv);$('fzCoins').textContent=MST.inf?'∞':fmtMoeda(S.coins);fzCabeTudo();acctUI();tipCheck();
 var n=Object.keys(S.inv).reduce(function(a,k){return a+S.inv[k]},0);$('fzInvN').textContent=n;$('fzInvN').style.display=n?'':'none';$('fzSnd').setAttribute('aria-pressed',S.sound);
 var ready=S.orders.filter(function(o){return canFill(o)}).length;$('fzOrdN').textContent=ready;$('fzOrdN').style.display=ready?'':'none';
 $('fzGame').disabled=S.lv<2;tutUI()}
function setTool(t){tool=t;if(t==='vara'&&AUTH)tip('pesca2','Toque na água perto da margem. Quando fisgar, segure o dedo para puxar o peixe.',{w:[(POND.x+2)*TS,(POND.y+1)*TS]});document.querySelectorAll('.fz-tool').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.t===t)});renderSeeds()}
(function(){var tb=document.querySelector('.fz-tools');if(tb&&!tb.querySelector('[data-t=adubo]')){var b=document.createElement('button');b.className='fz-tool';b.dataset.t='adubo';b.setAttribute('aria-pressed','false');b.title='Adubo: +1 estrela e cresce 15% mais rápido';b.innerHTML='<img src="'+adSp().toDataURL()+'" alt=""><span>Adubo</span><b class="fz-adn" id="fzAdN" style="display:none">0</b>';tb.insertBefore(b,tb.querySelector('[data-t=vara]'))}
 var mn=document.querySelector('.fz-menu');if(mn&&!$('fzCad')){var m=document.createElement('button');m.className='fz-mb';m.id='fzCad';m.title='Caderno da Horta: medalhas, estrelas e colheitas douradas';m.innerHTML='<img src="/assets/img/fz/seedbag.png" alt=""><span>Horta</span><em id="fzCadN" style="display:none"></em>';mn.insertBefore(m,$('fzGame'));m.onclick=function(){openPanel('caderno')}}
 if(!$('fzCombo')){var cb=document.createElement('div');cb.id='fzCombo';cb.className='fz-combo';cb.setAttribute('aria-live','polite');root.appendChild(cb)}})();
document.querySelectorAll('.fz-tool').forEach(function(b){b.onclick=function(){setTool(b.dataset.t)}});
function renderSeeds(){var h='',shown=0;Object.keys(CROPS).forEach(function(k){var cr=CROPS[k],lock=cr.lv>S.lv;if(lock&&cr.lv>S.lv+1)return;h+='<button class="fz-sd" data-k="'+k+'" aria-pressed="'+(tool==='semente'&&seed===k)+'" '+(lock?'disabled':'')+'><img src="'+ic('r_'+k)+'" alt=""><span>'+cr.n+'</span><b>'+(lock?'Nív. '+cr.lv:(S.seeds[k]||0))+'</b></button>'});
 var el=$('fzSeedBar');el.innerHTML=h;el.querySelectorAll('.fz-sd').forEach(function(b){b.onclick=function(){seed=b.dataset.k;setTool('semente');if(!(S.seeds[seed]>0)){semSemente(seed)}}})}
var tm;function toastJa(t,ms){var el=$('fzToast');TCUR={t:t,at:Date.now()};el.textContent=t;el.classList.add('on');clearTimeout(tm);tm=setTimeout(toastFim,ms||2000)}
var TQ=[],TCUR=null;var AVISO_FAZ=/^chuva|tempestade!|garoa|passarinho|mexendo na sua horta|rato roubou|prontas para colher|reforma pronta|obra pronta|ficou pronta/i;
function toast(t,ms){if(!t)return;if(SCENE!=='fora'&&AVISO_FAZ.test(t))return;if(TCUR&&TCUR.t===t)return;for(var i=0;i<TQ.length;i++)if(TQ[i].t===t)return;TQ.push({t:t,ms:ms||2600});if(TQ.length>4)TQ.splice(0,TQ.length-4);if(!TCUR)toastNext();else{var vis=Date.now()-TCUR.at;clearTimeout(tm);tm=setTimeout(toastFim,Math.max(0,1200-vis))}}
function toastFim(){var el=$('fzToast');el.classList.remove('on');TCUR=null;clearTimeout(tm);tm=setTimeout(toastNext,220)}
function toastNext(){var n=TQ.shift();if(!n){TCUR=null;return}var el=$('fzToast');TCUR={t:n.t,at:Date.now()};el.textContent=n.t;el.classList.add('on');clearTimeout(tm);tm=setTimeout(toastFim,TQ.length?Math.min(n.ms,Math.max(1800,n.t.length*35)):n.ms)}
$('fzSnd').onclick=function(){S.sound=!S.sound;if(S.sound)musStart();else musStop();hud();save()};
var SEAN={primavera:'Primavera',verao:'Verão',outono:'Outono'};$('fzSeason').onclick=function(){var o=['primavera','verao','outono'];setSeason(o[(o.indexOf(ASEA)+1)%3]);hud()};
$('fzOrders').onclick=function(){openPanel('pedidos')};$('fzShop').onclick=function(){openPanel('loja')};$('fzInv').onclick=function(){openPanel('armazem')};$('fzGame').onclick=function(){openMini()};$('fzHelp').onclick=function(){openPanel('guia')};

/* tutorial / objetivos */
var TUT=[{k:'arar',t:'Use a Enxada em 3 canteiros',n:3,r:10},{k:'plantar',t:'Plante 3 sementes',n:3,r:10},{k:'regar',t:'Regue quando aparecer a gotinha',n:3,r:10},{k:'colher',t:'Colha 3 plantas',n:3,r:15},{k:'onibus',t:'Vá até a estação, no fim da estrada de cima, e pegue o ônibus para a vila',n:1,r:10},{k:'compra',t:'Compre sementes na vila: Hortifruti (6h ao meio-dia) ou Mercadinho 24h',n:1,r:15},{k:'pedido',t:'Entregue um pedido do quadro de pedidos',n:1,r:25},{k:'animal',t:'Compre uma galinha e colete um ovo',n:1,r:30},{k:'praga',t:'Espante um passarinho da horta',n:1,r:15}];
function tutDone(k){var T=TUT[S.tut];if(!T||T.k!==k)return;S.tc=(S.tc||0)+1;if(S.tc>=T.n){S.tut++;S.tc=0;S.coins+=T.r;SFX.coin();toast('Objetivo concluído! +'+T.r+' moedas',3000)}tutUI()}
function tutUI(){if(S&&S.tutv!==2){if((S.tut||0)>=4)S.tut+=2;S.tutv=2}var T=TUT[S.tut],el=$('fzGoal');if(!T){el.style.display='none';return}el.style.display='';el.innerHTML='<b>Objetivo</b>'+T.t+' <span>'+(S.tc||0)+'/'+T.n+'</span>'}

/* ================= PAINÉIS ================= */
var panel=null,sub=null,curMach=null;
function openPanel(p,s){if(VISIT&&p!=='visitar'&&p!=='conta'){toast('Volte para a sua fazenda para usar isso.');return}panel=p;sub=s||sub;$('fzPanel').classList.add('on');renderPanel()}
function closePanel(){panel=null;$('fzPanel').classList.remove('on');hud()}
$('fzClose').onclick=closePanel;$('fzPanel').addEventListener('click',function(e){if(e.target.id==='fzPanel')closePanel()});
function canFill(o){for(var k in o.it)if((S.inv[k]||0)<o.it[k])return false;return true}
/* botão de compra claro: quantas leva e quanto paga, em duas linhas */
function buyBtn(attrs,q,price,extra){return'<button class="fz-btn sm fz-buy" '+attrs+' '+(S.coins<price?'disabled':'')+'><b>Comprar '+q+'</b><small>'+price+' moeda'+(price>1?'s':'')+(extra?' · '+extra:'')+'</small></button>'}
/* ---------- loja com ícones grandes ---------- */
function card(icon,title,small,right){return'<div class="fz-card2">'+(icon?'<img src="'+icon+'" alt="">':'')+'<b>'+title+'</b>'+(small?'<small>'+small+'</small>':'')+(right?'<div class="fz-c2b">'+right+'</div>':'')+'</div>'}
var LTIC={};function lojaTabs(){if(!LTIC.ok){var jd=CATL.filter(function(c){return c.g==='jardim'})[0],mk=Object.keys(MACH)[0],tr=A['tree_v0_'+ASEA]?'tree_v0_'+ASEA:null;
 LTIC={ok:1,vila:'/assets/img/fz/seedbag.png',deco:jd?catIcon(jd):'',animais:animIcon('vaca',0),pets:ic(PETV.dog[0]+'s0'),arvores:tr?ic(tr):ic('r_laranja'),maquinas:A[MACH[mk].sp]?ic(MACH[mk].sp):ic(MACH[mk].r[0].out),horta:xa('cx_v')?xa('cx_v').toDataURL():ic('r_batata')}}
 return[['vila','Sementes',LTIC.vila],['deco','Decoração',LTIC.deco],['animais','Animais',LTIC.animais],['pets','Pets',LTIC.pets],['arvores','Árvores',LTIC.arvores],['maquinas','Máquinas',LTIC.maquinas],['visual','Visual',avIcon(S.av||avDefault(),S.skin||'')],['horta','Horta',LTIC.horta]]}
var CGIC={};function catgIcon(g){if(CGIC[g])return CGIC[g];var c=CATL.filter(function(x){return x.g===g});c=c.filter(function(x){return!x.scare})[0]||c[0];return CGIC[g]=c?catIcon(c):''}
function tiraIcones(tabs,sel,act,key,cls){return'<div class="fz-ltabs '+cls+'s"><button class="fz-lta" data-a="ltscroll" data-w="'+cls+'" data-d="-1" aria-label="Anterior">‹</button><div class="fz-ltw w-'+cls+'">'+tabs.map(function(t){return'<button class="'+cls+'" data-a="'+act+'" data-'+key+'="'+t[0]+'" aria-selected="'+(sel===t[0])+'">'+(t[2]?'<img src="'+t[2]+'" alt="">':'')+'<span>'+t[1]+'</span></button>'}).join('')+'</div><button class="fz-lta" data-a="ltscroll" data-w="'+cls+'" data-d="1" aria-label="Próximo">›</button></div>'}
function lojaCentra(){var w=document.querySelectorAll('#fzPanel .fz-ltw');for(var i=0;i<w.length;i++){var e=w[i].querySelector('[aria-selected="true"]');if(e)w[i].scrollLeft=e.offsetLeft-(w[i].clientWidth-e.offsetWidth)/2}}
var _daLoja=doAction;doAction=function(d){if(d.a==='ltscroll'){var w=document.querySelector('#fzPanel .fz-ltw.w-'+d.w);if(w)w.scrollBy({left:(+d.d)*w.clientWidth*.7,behavior:'smooth'});return}return _daLoja.apply(this,arguments)};
function line(icon,title,small,right){return '<li><img src="'+icon+'" alt=""><span><b>'+title+'</b>'+(small?'<small>'+small+'</small>':'')+'</span>'+right+'</li>'}
function renderPanel(){if(panel==='guia'){renderGuia();return}if(panel==='cidloja'){renderCidLoja();return}if(panel==='historia'){renderHistoria();return}if(panel==='caderno'){renderCad();return}if(panel==='campo'){renderDiario();return}if(panel==='conta'||panel==='master'){renderExtra();return}if(panel==='visitar'){renderVisitPanel();return}if(panel==='decos'||panel==='petnew'||panel==='pet'||panel==='pen'||panel==='anim'||panel==='casa'||panel==='petfur'){renderMore();return}var h='',T=$('fzPTitle');
 if(panel==='pedidos'){T.textContent='Pedidos das lojas';fillOrders();
  h='<p class="fz-p">As lojas da rede estão pedindo produtos fresquinhos. Pedidos pagam bem mais que a venda comum.</p><ul class="fz-ord">';
  S.orders.forEach(function(o,i){var ok=canFill(o),its='';for(var k in o.it){var have=S.inv[k]||0;its+='<span class="fz-need'+(have>=o.it[k]?' ok':'')+'"><img src="'+ic(k)+'" alt="">'+Math.min(have,o.it[k])+'/'+o.it[k]+'</span>'}
   h+='<li><div class="fz-oh"><b>'+o.st+'</b><small>'+o.c+' moedas · '+o.xp+' xp</small></div><div class="fz-items">'+its+'</div><div class="fz-ob"><button class="fz-btn" data-a="deliver" data-i="'+i+'" '+(ok?'':'disabled')+'>Entregar</button><button class="fz-btn ghost" data-a="skip" data-i="'+i+'">Trocar</button></div></li>'});
  h+='</ul>'}
 else if(panel==='armazem'){T.textContent='Armazém';var ks=Object.keys(S.inv).filter(function(k){return S.inv[k]>0}),tot=0;var cxT_=cxList().reduce(function(a,c){return a+cxTot(c)},0);h+=espadaLinha();if(cxT_)h+='<p class="fz-p small">🧺 Nos caixotes ao lado da horta: <b>'+cxT_+' itens</b>, que valem '+cxList().reduce(function(a,c){return a+cxVal(c)},0)+' moedas na Feira da fazenda.</p>';
  if(!ks.length)h+='<p class="fz-empty">Seu armazém está vazio. Colha, colete ovos e frutas!</p>';else{h+='<ul class="fz-list">';ks.forEach(function(k){tot+=S.inv[k]*ITEMS[k].p;h+=line(ic(k),ITEMS[k].n+' ×'+S.inv[k],ITEMS[k].p+' moedas cada'+(EAT[k]?' · comer dá +'+EAT[k]+' de energia':''),'<span class="fz-bb">'+(EAT[k]?'<button class="fz-btn sm ghost" data-a="eat" data-k="'+k+'">Comer</button>':'')+'<button class="fz-btn sm" data-a="sell1" data-k="'+k+'">Vender 1</button></span>')});h+='</ul><button class="fz-btn wide" data-a="sellall">Vender tudo por '+tot+' moedas</button><p class="fz-p small">Dica: guarde produtos para os pedidos das lojas, que pagam 50% a mais.</p>'}}
 else if(panel==='loja'){T.textContent='Loja da fazenda';var tabs=lojaTabs();if(!sub||sub==='sementes'||sub==='ferramentas')sub='vila';
  h=tiraIcones(tabs,sub,'tab','t','fz-lt')+'<div class="fz-grid">';setTimeout(lojaCentra,0);
  if(sub==='vila')h+='</div><ul class="fz-list">'+lojaVila()+'</ul><div class="fz-grid">';
  if(sub==='visual'){h+=card(avIcon(S.av||avDefault(),S.skin||''),'Seu fazendeiro','Mude pele, cabelo, olhos e roupa','<button class="fz-btn sm" data-a="avedit">Editar visual</button>');HATS.forEach(function(k){if(!k.p)return;var has=S.skins.indexOf(k.p)>=0,on=(S.skin||'')===k.p,l=k.lv>S.lv;h+=card(avIcon(S.av||avDefault(),k.p),k.n,has?(on?'Usando agora':'Seu'):l?'Libera no nível '+k.lv:'Chapéu para o seu fazendeiro',on?'<em>Usando</em>':has?'<button class="fz-btn sm" data-a="useskin" data-k="'+k.p+'">Usar</button>':l?'<em>Nível '+k.lv+'</em>':'<button class="fz-btn sm" data-a="buyskin" data-k="'+k.p+'" '+(S.coins<k.c?'disabled':'')+'>'+k.c+' moedas</button>')})}
  if(sub==='animais')Object.keys(ANIMALS).forEach(function(k){var a=ANIMALS[k],n=S.animals.filter(function(x){return x.k===k}).length,l=a.lv>S.lv,ps=penState(k);h+=card(animIcon(k,0),a.n+(ps==='ok'?' ('+n+'/'+penMax(k)+')':''),l?'Libera no nível '+a.lv:ps==='ok'?'Dá '+ITEMS[a.out].n.toLowerCase()+' a cada '+fmt(a.t)+' · ração '+a.feed:ps==='obra'?PENS[k].n+' em obra':'Precisa do '+PENS[k].n.toLowerCase()+' ('+PENC[k].c+' moedas)',l?'<em>Nível '+a.lv+'</em>':ps!=='ok'?'<button class="fz-btn sm ghost" data-a="animal" data-k="'+k+'">Ver cercado</button>':n>=penMax(k)?'<em>Cheio</em>':'<button class="fz-btn sm" data-a="animal" data-k="'+k+'" '+(S.coins<a.c?'disabled':'')+'>'+a.c+' moedas</button>')});
  if(sub==='arvores')Object.keys(TREES).forEach(function(k){var a=TREES[k],l=a.lv>S.lv,full=S.trees.length>=ARVMAX;h+=card(ic(a.out),a.n,l?'Libera no nível '+a.lv:a.q+' × '+ITEMS[a.out].n.toLowerCase()+' a cada '+fmt(a.t),l?'<em>Nível '+a.lv+'</em>':full?'<em>Pomar cheio</em>':'<button class="fz-btn sm" data-a="tree" data-k="'+k+'" '+(S.coins<a.c?'disabled':'')+'>'+a.c+' moedas</button>')});
  if(sub==='maquinas')Object.keys(MACH).forEach(function(k){var a=MACH[k],l=a.lv>S.lv,has=S.mach.some(function(m){return m.k===k});h+=card(ic(a.r[0].out),a.n,l?'Libera no nível '+a.lv:rcpDesc(a.r),l?'<em>Nível '+a.lv+'</em>':has?'<em>Já tem</em>':'<button class="fz-btn sm" data-a="mach" data-k="'+k+'" '+(S.coins<a.c?'disabled':'')+'>'+a.c+' moedas</button>')});
  if(sub==='deco'){h=h.replace('<div class="fz-grid">',tiraIcones(CATG.map(function(g){return[g[0],g[1],catgIcon(g[0])]}),CATF,'catf','g','fz-lc')+'<p class="fz-p small fz-lhint">Compre e coloque onde quiser. Para mover ou guardar, use o botão Decorar.</p><div class="fz-grid">');CATL.filter(function(c){return c.g===CATF}).forEach(function(c){var l=c.lv>S.lv,inv=(S.dinv||{})[c.k]||0;h+=card(catIcon(c),c.n+(inv?' · '+inv+' guardado'+(inv>1?'s':''):''),l?'Libera no nível '+c.lv:(c.scare?'Protege 5×5 canteiros em volta dos passarinhos':c.light?'Ilumina a fazenda à noite':c.arcade?'Minijogo: '+ARC[c.arcade].n:'Tem '+decoCount(c.k)+' na fazenda'),l?'<em>Nível '+c.lv+'</em>':'<span class="fz-bb">'+(inv?'<button class="fz-btn sm" data-a="dplace" data-k="'+c.k+'">Colocar</button>':'')+'<button class="fz-btn sm'+(inv?' ghost':'')+'" data-a="dbuy" data-k="'+c.k+'" '+(S.coins<c.c?'disabled':'')+'>'+c.c+' moedas</button></span>')})}
  if(sub==='pets'){['dog','cat'].forEach(function(k){var pc=PETP[k],l=pc.lv>S.lv,n=(S.pets||[]).filter(function(p){return p.t===k}).length;h+=card(ic(PETV[k][0]+'s0'),PETS_N[k]+(n?' · tem '+n:''),l?'Libera no nível '+pc.lv:(k==='dog'?'Vigia a horta contra ladrões e espanta passarinhos.':'Caça os ratos do Armazém e entra em casa com você.'),l?'<em>Nível '+pc.lv+'</em>':(S.pets||[]).length>=HL[hLv()-1].pets?'<em>Melhore a casa para mais pets</em>':'<button class="fz-btn sm" data-a="adopt" data-k="'+k+'" '+(S.coins<pc.c?'disabled':'')+'>'+pc.c+' moedas</button>')})}
  if(sub==='horta'){h+=cercaLinha();h+=remLinha(card);h+=card(xa('cx_v')?xa('cx_v').toDataURL():'','Caixotes da colheita · '+cxN()+' de '+CXMAX,'A colheita enche os caixotes ao lado da horta (12 itens cada). Leve até a Feira da fazenda para vender com 15% a mais.',cxN()>=CXMAX?'<em>Máximo</em>':'<button class="fz-btn sm" data-a="cxbuy" '+(S.coins<cxPreco()?'disabled':'')+'>'+cxPreco()+' moedas</button>');var nx=EXP[S.size+1];if(S.expUp)h+=card(ic('r_batata'),'Ampliação em obra','Fica pronta em '+fmt((S.expUp.e-now())/1000),'');else if(!nx)h+=card(ic('r_batata'),'Horta no tamanho máximo!','','');else{var sz=SIZES[S.size+1];h+=card(ic('r_batata'),'Ampliar para '+sz[0]+'×'+sz[1]+' canteiros',S.lv<nx.lv?'Libera no nível '+nx.lv:'Mais espaço para plantar · obra de '+fmt([0,1800,3600,7200,14400,28800,43200][S.size+1]),S.lv<nx.lv?'<em>Nível '+nx.lv+'</em>':'<button class="fz-btn sm" data-a="expand" '+(S.coins<nx.c?'disabled':'')+'>'+nx.c+' moedas</button>')}}
  h+='</div>'}
 else if(panel==='diario'){T.textContent='Prêmio de todo dia';var L=S.login||{streak:1,claimed:true};h='<p class="fz-p">Entre todo dia para ganhar prêmios cada vez melhores. No 7º dia tem chapéu novo e cupom de desconto!</p><div class="fz-cal">';
  DAILY.forEach(function(R,i){var d=i+1,st=d<L.streak||(d===L.streak&&L.claimed)?'ok':d===L.streak?'hoje':'';h+='<div class="fz-day '+st+'"><b>Dia '+d+'</b><img src="'+ic(R.ic)+'" alt=""><span>'+R.t+'</span>'+(st==='ok'?'<i>✓</i>':'')+'</div>'});
  h+='</div>'+(L.claimed?'<p class="fz-p small" style="text-align:center">Volte amanhã para o próximo prêmio.</p>':'<button class="fz-btn wide" data-a="daily">Pegar prêmio de hoje</button>')}
 else if(panel==='missoes'){T.textContent='Missões';var M=S.ms||{list:[]};h='';
  if(S.login&&!S.login.claimed)h+='<button class="fz-btn wide" data-a="opendaily" style="margin-bottom:10px">Seu prêmio de hoje está esperando!</button>';
  h+='<p class="fz-p"><b>Missões de hoje</b></p><ul class="fz-list">';
  M.list.forEach(function(m,i){var pct=Math.round(m.p/m.n*100);h+='<li><span><b>'+m.t+'</b><small>'+m.p+'/'+m.n+' · prêmio: '+m.c+' moedas e '+m.xp+' xp</small><i class="fz-pb"><em style="width:'+pct+'%"></em></i></span>'+(m.ok?'<em>Feito</em>':m.p>=m.n?'<button class="fz-btn sm" data-a="msclaim" data-i="'+i+'">Pegar</button>':'')+'</li>'});
  h+='</ul>';var W2=M.wk||{p:0,n:12};h+='<p class="fz-p"><b>Missões da semana</b></p><ul class="fz-list"><li><span><b>Entregue '+W2.n+' pedidos das lojas</b><small>'+W2.p+'/'+W2.n+' · prêmio: cupom de desconto nas lojas + 300 moedas</small><i class="fz-pb"><em style="width:'+Math.round(W2.p/W2.n*100)+'%"></em></i></span>'+(W2.ok?'<em>Feito</em>':W2.p>=W2.n?'<button class="fz-btn sm" data-a="wkclaim">Pegar</button>':'')+'</li>'+(M.wx||[]).map(function(m){return'<li><img src="'+ic(m.ic)+'" alt=""><span><b>'+m.t+'</b><small>'+m.p+'/'+m.n+' · prêmio: '+m.c+' moedas e '+m.xp+' xp</small><i class="fz-pb"><em style="width:'+Math.round(m.p/m.n*100)+'%"></em></i></span>'+(m.ok?'<em>Feito</em>':'')+'</li>'}).join('')+'</ul>';
  h+='<button class="fz-btn ghost wide" data-a="opencup">Meus cupons de desconto'+((S.cupons||[]).length?' ('+S.cupons.length+')':'')+'</button>'}
 else if(panel==='cupons'){T.textContent='Meus cupons';var C=S.cupons||[];
  if(!C.length)h='<p class="fz-empty">Você ainda não tem cupons. Complete a missão da semana ou entre 7 dias seguidos para ganhar!</p>';
  else{h='<p class="fz-p">Mostre o código ou o QR no caixa da loja. Cada cupom vale uma vez.</p><ul class="fz-cups">';C.slice().reverse().forEach(function(c){h+='<li><b>'+(c.desc||'Cupom de desconto')+'</b><small>'+c.motivo+(c.val?' · válido até '+String(c.val).replace(/^(\d{4})-(\d\d)-(\d\d).*$/,'$3/$2/$1'):'')+'</small>'+(c.st==='ativo'?'<div class="fz-code">'+c.code+'</div><div class="fz-qr" data-qr="'+c.code+'"></div>':(c.st==='negado'?'<div class="fz-code pend">Não liberado</div>':'<div class="fz-code pend">Aguardando ativação</div>'))+'</li>'});h+='</ul>'}}
 else if(panel==='visual'){T.textContent='Visual do fazendeiro';h='<p class="fz-p">Escolha seu personagem. Visuais novos saem na loja, no prêmio do 7º dia e nos prêmios das lojas.</p><ul class="fz-list">';
  SKINS.forEach(function(k){var has=S.skins.indexOf(k.p)>=0,on=(S.skin||'')===k.p;h+=line(ic(k.p+'fi_s0'),k.n,has?(on?'Usando agora':'Seu'):k.c+' moedas',on?'<em>Usando</em>':has?'<button class="fz-btn sm" data-a="useskin" data-k="'+k.p+'">Usar</button>':'<button class="fz-btn sm" data-a="buyskin" data-k="'+k.p+'" '+(S.coins<k.c?'disabled':'')+'>'+k.c+' moedas</button>')});h+='</ul>'}
 else if(panel==='maquina'){var M=MACH[curMach.k],ul=machUp(curMach);T.textContent=M.n+' · nível '+ul;h=(curMach.up?'<div class="fz-mup"><span>Em obra para o nível '+curMach.up.lv+': fica pronta em '+fmt((curMach.up.e-now())/1000)+'</span></div>':'<div class="fz-mup"><span>'+(ul<3?'Melhorar para o nível '+(ul+1)+': '+(ul===1?'30% mais rápida':'metade do tempo e produz 2 de cada vez'):'Nível máximo: metade do tempo e 2 de cada vez')+'</span>'+(ul<3?'<button class="fz-btn sm" data-a="mup" '+(S.coins<upCost(curMach)?'disabled':'')+'>'+upCost(curMach)+' moedas · '+fmt(MUPT[ul])+'</button>':'')+'</div>')+'<p class="fz-p">Escolha o que produzir:</p><ul class="fz-list">';
  M.r.forEach(function(r,i){var ok=true,need=[];for(var k in r.in){need.push(r.in[k]+' '+ITEMS[k].n.toLowerCase()+' ('+(S.inv[k]||0)+')');if((S.inv[k]||0)<r.in[k])ok=false}
   h+=line(ic(r.out),ITEMS[r.out].n+(machOut(curMach)>1?' ×2':''),'Precisa: '+need.join(', ')+' · '+fmt(machTime(curMach,r)),'<button class="fz-btn sm" data-a="make" data-i="'+i+'" '+(ok&&!curMach.up?'':'disabled')+'>Produzir</button>')});h+='</ul>'}
 $('fzBody').innerHTML=h;$('fzPCoins').textContent=fmtMoeda(S.coins);
 if(panel==='cupons'&&$('fzBody').querySelector('[data-qr]'))qrLib(function(){$('fzBody').querySelectorAll('[data-qr]').forEach(function(q){q.innerHTML=qrSVG(q.dataset.qr)})});
 $('fzBody').querySelectorAll('[data-a]').forEach(function(b){b.onclick=function(){doAction(b.dataset)}})}
function freeSpot(k){if(k&&ANIMALS[k]&&ANIMALS[k].agua){var P=POND;return{x:(P.x+.8+Math.random()*(P.w-1.6))*TS,y:(P.y+.8+Math.random()*(P.h-2))*TS}}return{x:(PASTURE.x+1+Math.random()*(PASTURE.w-2))*TS,y:(PASTURE.y+1+Math.random()*(PASTURE.h-1.5))*TS}}
var ADC=20;
function doAction(d){var a=d.a;if(vidaAct(d))return;
 if(a==='adubo'){var aq=+d.q,ac=aq>=10?ADC*9:ADC*aq;if(S.coins>=ac){S.coins-=ac;S.adubo=(S.adubo||0)+aq;SFX.coin();toast('+'+aq+' adubo. Pegue a ferramenta Adubo e toque nas plantas.');save();renderPanel();hud()}return}
 if(a==='daily'){dailyClaim();return}
 if(a==='opendaily'){openPanel('diario');return}
 if(a==='opencup'){couponRetry();openPanel('cupons');return}
 if(a==='close'){closePanel();return}
 if(a==='msclaim'){var m=S.ms.list[+d.i];if(m&&m.p>=m.n&&!m.ok){m.ok=true;S.coins+=m.c;gain(m.xp,0);SFX.up();toast('+'+m.c+' moedas!');if(S.ms.list.every(function(x){return x.ok})&&!S.ms.bonus){S.ms.bonus=true;S.coins+=50;toast('Todas as missões de hoje! Bônus de 50 moedas.',3500)}save();renderPanel();hud()}return}
 if(a==='wkclaim'){var W2=S.ms.wk;if(W2&&W2.p>=W2.n&&!W2.ok){W2.ok=true;S.coins+=300;SFX.up();save();couponEarn('Missão da semana');renderPanel();hud()}return}
 if(a==='buyskin'){var K=HATS.filter(function(x){return x.p===d.k})[0];if(K&&S.coins>=K.c&&S.lv>=K.lv&&S.skins.indexOf(K.p)<0){S.coins-=K.c;S.skins.push(K.p);S.skin=K.p;skinApply();SFX.up();toast('Novo chapéu: '+K.n+'!');save();renderPanel();hud()}return}
 if(a==='useskin'){S.skin=d.k;skinApply();save();setTimeout(renderPanel,300);return}
 if(a==='tab'){sub=d.t;renderPanel();return}
 if(a==='deliver'){var o=S.orders[+d.i];if(!canFill(o))return;for(var k in o.it)S.inv[k]-=o.it[k];S.orders.splice(+d.i,1);SFX.coin();shake(.15);var oc_=Math.round(o.c*ordBonus());gain(o.xp,oc_);toast('Entregue para '+o.st+'! +'+oc_+' moedas'+(oc_>o.c?' (bônus de '+(oc_-o.c)+')':''),3000);tutDone('pedido');mprog('pedido');(function(){var np=0,na=0;for(var k in o.it){if(k.indexOf('p_')===0)np+=o.it[k];else if(ehAnimal(k))na+=o.it[k]}if(np)mprog('entpeixe',np);if(na)mprog('entanimal',na)})();S.delivered=(S.delivered||0)+1;if(S.delivered===5)setTimeout(function(){$('fzWin').classList.add('on')},500);fillOrders()}
 if(a==='skip'){S.orders.splice(+d.i,1);fillOrders()}
 if(a==='tlup'){var tk_=d.k,l_=tlv(tk_),nx_=DADOS.ferr[l_+1];if(!nx_||S.lv<nx_.lv||S.coins<nx_.c)return;S.coins-=nx_.c;S.tl=S.tl||{};S.tl[tk_]=l_+1;SFX.up();shake(.35);if(typeof confetti==='function')confetti();toast((tk_==='enxada'?'Enxada ':'Regador ')+nx_.n.toLowerCase()+'! Agora acerta '+nx_.a+' de uma vez.',4200);save();hud();renderPanel();return}
 if(a==='buyasp'){var AS_=DADOS.aspersor;if(S.coins<AS_.c||S.lv<AS_.lv)return;S.coins-=AS_.c;S.asp=(S.asp||0)+1;SFX.coin();toast('Aspersor comprado! Escolha a ferramenta Aspersor e toque num canteiro vazio.',4200);adHud();save();hud();renderPanel();return}
 if(a==='buyauto'){var AU_=DADOS.auto[d.k];if(!AU_||S.coins<AU_.c||S.lv<AU_.lv||(S.auto&&S.auto[d.k]))return;S.coins-=AU_.c;S.auto=S.auto||{};S.auto[d.k]=1;SFX.up();shake(.3);toast(AU_.n+' instalado! '+AU_.d,4500);save();hud();renderPanel();return}
 if(a==='eat'){var ek=d.k;if(S.inv[ek]>0&&EAT[ek]){var ev=enNow(),M=enMax();if(ev>=M&&!DADOS.buff[ek]){toast('Sua energia já está cheia.');return}S.inv[ek]--;S.en.v=Math.min(M,ev+EAT[ek]);beep(660,.05);beep(880,.05);toast('Delícia! +'+EAT[ek]+' de energia.');eatBuff(ek)}}
 if(a==='sell1'){var k1=d.k;if(S.inv[k1]>0){S.inv[k1]--;gain(0,Math.round(ITEMS[k1].p*(buffOn('venda')?1.2:1)));SFX.coin()}}
 if(a==='sellall'){var t=0;for(var k2 in S.inv){if(!ITEMS[k2])continue;t+=S.inv[k2]*ITEMS[k2].p;S.inv[k2]=0}if(buffOn('venda'))t=Math.round(t*1.2);gain(Math.round(t/20),t);SFX.coin()}
 if(a==='seed'){var c=CROPS[d.k],q=+d.q;if(S.coins>=c.seed*q){S.coins-=c.seed*q;S.seeds[d.k]=(S.seeds[d.k]||0)+q;seed=d.k;SFX.coin()}}
 if(a==='animal'){var A=ANIMALS[d.k];if(penState(d.k)!=='ok'){openPen(d.k);return}if(S.coins>=A.c&&S.lv>=A.lv&&S.animals.filter(function(x){return x.k===d.k}).length<penMax(d.k)){var nAn=S.animals.filter(function(x){return x.k===d.k}).length;S.coins-=A.c;var sp=freeSpot(d.k);S.animals.push({k:d.k,x:sp.x,y:sp.y,r:0,ph:Math.random()*4,v:Math.floor(Math.random()*(ANV[d.k]||1)),n:A.n+' '+(nAn+1)});SFX.up();toast(A.n+' chegou! Toque no cercado para dar nome e cuidar.');if(panel==='pen'){save();renderPanel();hud();return}closePanel();centerOn(sp.x,sp.y)}}
 if(a==='tree'){var Tr=TREES[d.k];if(S.trees.length>=ARVMAX){toast('Seu pomar já tem '+ARVMAX+' árvores.');return}if(S.coins>=Tr.c&&S.lv>=Tr.lv){if(SCENE!=='fora'){toast('Saia de casa para plantar a árvore.');return}startPlace('__arv');GHOST.tk=d.k;decoBar();toast('Escolha onde plantar a '+Tr.n.toLowerCase()+' e toque em Colocar.',3500)}return}
 if(a==='mach'){var M=MACH[d.k];if(S.mach.length>=Math.min(MACH_SLOTS.length,HL[hLv()-1].mach)){toast('Sua casa permite até '+HL[hLv()-1].mach+' máquinas. Reforme a casa para ter mais.');return}if(S.coins>=M.c&&S.mach.length<MACH_SLOTS.length){var ms=machSlotLivre();if(ms<0){toast('Sem espaço livre para a máquina perto da casa. Tire algum enfeite de perto dela (botão Decorar).',3800);return}S.coins-=M.c;S.mach.push({k:d.k,s:ms,j:null});SFX.up();toast(M.n+' instalada!');closePanel();centerOn(MACH_SLOTS[ms][0]*TS,MACH_SLOTS[ms][1]*TS)}}
 if(a==='dbuy'){var cb=CATK[d.k];if(cb&&S.coins>=cb.c&&S.lv>=cb.lv){S.coins-=cb.c;S.dinv[d.k]=(S.dinv[d.k]||0)+1;SFX.coin();gain(Math.max(1,Math.round((cb.c0||cb.c)/80)),0);toast(cb.n+' comprado! Toque em Colocar.');}save();renderPanel();hud();return}
 if(a==='dplace'){if(S.dinv[d.k]>0)startPlace(d.k);return}
 if(a==='catf'){CATF=d.g;renderPanel();return}
 if(a==='adopt'){openPanel('petnew');PNEW={t:d.k,v:0};renderPanel();return}
 if(a==='petv'){PNEW.v=+d.v;renderPanel();return}
 if(a==='petok'){var nm=($('fzPetN')&&$('fzPetN').value||'').trim().slice(0,14)||(PNEW.t==='dog'?'Thor':'Mimi'),pc=PETP[PNEW.t];if(S.coins>=pc.c&&(S.pets||[]).length<HL[hLv()-1].pets){S.coins-=pc.c;S.pets.push({t:PNEW.t,v:PNEW.v,n:nm,x:F.x+14,y:F.y+4});SFX.up();toast(nm+' agora mora na sua fazenda!',3200);tip('pet','Toque no pet para fazer carinho. Ele espanta passarinhos!');closePanel();save();hud()}return}
 if(a==='petren'){var pr=S.pets[+d.i],nn=($('fzPetN')&&$('fzPetN').value||'').trim().slice(0,14);if(pr&&nn){pr.n=nn;toast('Agora se chama '+nn+'!');save()}closePanel();return}
 if(a==='mup'){var mu=curMach,uc=upCost(mu);if(mu&&!mu.up&&!mu.j&&machUp(mu)<3&&S.coins>=uc){S.coins-=uc;mu.up={lv:machUp(mu)+1,e:now()+MUPT[machUp(mu)]*1000};SFX.up();toast('Obra começou! Fica pronta em '+fmt(MUPT[mu.up.lv-1])+'.');save();renderPanel();hud()}return}
 if(a==='penbuild'){var pc2=PENC[curPen];if(S.coins>=pc2.c&&S.lv>=pc2.lv&&penState(curPen)==='none'){S.coins-=pc2.c;S.pens[curPen]={st:'obra',e:now()+pc2.t*1000};SFX.up();toast('Obra do '+PENS[curPen].n.toLowerCase()+' começou!');save();renderPanel();hud()}return}
 if(a==='penfeed'){S.animals.forEach(function(x){if(x.k===curPen&&!x.r&&S.coins>=ANIMALS[x.k].feed){S.coins-=ANIMALS[x.k].feed;x.r=now()+ANIMALS[x.k].t*1000;mprog('alimentar')}});SFX.plant();save();renderPanel();hud();return}
 if(a==='anfeed'){var af=S.animals[+d.i];if(af&&!af.r&&S.coins>=ANIMALS[af.k].feed){S.coins-=ANIMALS[af.k].feed;af.r=now()+ANIMALS[af.k].t*1000;mprog('alimentar');SFX.plant()}save();renderPanel();hud();return}
 if(a==='anedit'){curAn=+d.i;openPanel('anim');return}
 if(a==='anv'){var av2=S.animals[curAn];if(av2){av2.v=+d.v;renderPanel()}return}
 if(a==='ansave'){var as=S.animals[curAn];if(as){var nv=($('fzAnN')&&$('fzAnN').value||'').trim().slice(0,14);if(nv)as.n=nv;toast('Salvo!');save()}openPen(as?as.k:curPen);return}
 if(a==='backpen'){openPen(curPen);return}
 if(a==='enter'){enterHouse();return}
 if(a==='hup'){var L2=hLv(),nx2=HL[L2];if(nx2&&!S.house.up&&S.coins>=nx2.c&&(S.inv.madeira||0)>=nx2.w){S.coins-=nx2.c;S.inv.madeira-=nx2.w;S.house.up={lv:L2+1,e:now()+nx2.t*1000};SFX.up();toast('Reforma começou! Fica pronta em '+fmt(nx2.t)+'.');save();renderPanel();hud()}return}
 if(a==='petfv'){var pf=S.pets[curPet];if(pf){pf.v=+d.v;save();renderPanel()}return}
 if(a==='flr'){S.casa=S.casa||{place:[]};S.casa.fl=+d.v;inBuild();save();renderPanel();return}
 if(a==='wal'){S.casa=S.casa||{place:[]};S.casa.wl=+d.v;inBuild();save();renderPanel();return}
 if(a==='avedit'){closePanel();avEditor(false);return}
 if(a==='deco'){var D=DECO[d.k];if(S.coins>=D.c&&S.deco.indexOf(d.k)<0){S.coins-=D.c;S.deco.push(d.k);SFX.up();gain(5,0);toast(D.n+' colocado!');closePanel();var dsl=DECO_SLOTS[(S.deco.length-1)%DECO_SLOTS.length];centerOn(dsl[0]*TS,dsl[1]*TS)}}
 if(a==='expand'){var nx=EXP[S.size+1];if(nx&&!S.expUp&&S.coins>=nx.c&&S.lv>=nx.lv){S.coins-=nx.c;var et=[0,1800,3600,7200,14400,28800,43200][S.size+1];S.expUp={e:now()+et*1000};SFX.up();toast('Obra da horta começou! Fica pronta em '+fmt(et)+'.');closePanel()}}
 if(a==='make'){var r=MACH[curMach.k].r[+d.i],ok=true;for(var k3 in r.in)if((S.inv[k3]||0)<r.in[k3])ok=false;if(ok){for(var k4 in r.in)S.inv[k4]-=r.in[k4];var mt=machTime(curMach,r);curMach.j={out:r.out,e:now()+mt*1000,t:mt,q:machOut(curMach)*(r.q||1)};SFX.plant();toast('Produzindo '+ITEMS[r.out].n.toLowerCase()+'…');closePanel()}}
 save();if(panel)renderPanel();hud()}
function openMachine(m){curMach=m;openPanel('maquina')}
function levelUp(){SFX.up();var un=[];Object.keys(CROPS).forEach(function(k){if(CROPS[k].lv===S.lv)un.push({ic:'r_'+k,t:CROPS[k].n})});[ANIMALS,TREES,MACH].forEach(function(G){Object.keys(G).forEach(function(k){if(G[k].lv===S.lv)un.push({ic:G===ANIMALS?G[k].sp:G===TREES?G[k].out:(G[k].r[0].out),t:G[k].n})})});var cl=CATL.filter(function(c){return c.lv===S.lv});cl.slice(0,5).forEach(function(c){un.push({ic:(c.on||c.spr&&c.spr+'0'||c.k).replace('{s}',ASEA),t:c.n})});if(cl.length>5)un.push({t:'+'+(cl.length-5)+' decorações na Loja'});if(S.lv===2){un.push('Minijogo Salada de Frutas');tip('nivel2','Nível 2! Galinha e espantalho liberados na Loja. Agora aparecem passarinhos.',{el:'#fzShop'})}EXP.forEach(function(e,i){if(i&&e.lv===S.lv)un.push('Ampliar horta')});
 var rw=[],cz=15*S.lv;S.coins+=cz;rw.push({ic:'i_coin',t:cz+' moedas'});Object.keys(CROPS).forEach(function(k){if(CROPS[k].lv===S.lv){S.seeds[k]=(S.seeds[k]||0)+5;rw.push({ic:'r_'+k,t:'5 sementes de '+CROPS[k].n.toLowerCase()})}});
 if(S.lv%3===0){var nsk=HATS.filter(function(x){return(S.skins||[]).indexOf(x.p)<0})[0];if(nsk){S.skins.push(nsk.p);rw.push({hat:nsk.p,t:nsk.n})}}if(S.lv%5===0){add('trufa',1);rw.push({ic:'i_trufa',t:'1 trufa'})}
 $('fzLvN').textContent=S.lv;$('fzLvU').innerHTML='<b>Prêmios</b><span class="fz-rws">'+rw.map(rwChip).join('')+'</span>'+(un.length?'<b>Liberado</b><span class="fz-rws">'+un.map(function(u){return rwChip(typeof u==='string'?{t:u}:u)}).join('')+'</span>':'');renderSeeds();save();$('fzLevel').classList.add('on');confetti()}
$('fzLevelOk').onclick=function(){$('fzLevel').classList.remove('on')};$('fzWinClose').onclick=function(){$('fzWin').classList.remove('on')};
function confetti(){for(var i=0;i<60;i++)parts.push({x:cam.x+VW/cam.z/2,y:cam.y+VH/cam.z/3,vx:(Math.random()-.5)*160,vy:-Math.random()*140-40,c:[C.bO,C.bY,C.bL,'#fff',C.bG][i%5],a:1.6})}

/* ================= MINIJOGO: SALADA DE FRUTAS ================= */
var MG={on:false};
function openMini(){if(S.lv<2){toast('O minijogo libera no nível 2.');return}$('fzMini').classList.add('on');$('fzMiniStart').style.display='';$('fzMiniBest').textContent=S.best||0;$('fzMiniScore').textContent='0';$('fzMiniTime').textContent='30'}
$('fzMiniClose').onclick=function(){MG.on=false;$('fzMini').classList.remove('on')};
var mc=$('fzMiniCv'),MX=mc.getContext('2d');mc.width=160;mc.height=200;MX.imageSmoothingEnabled=false;
var basket=mk(28,14,function(x){rc(x,1,3,26,10,C.woodL);for(var i=3;i<27;i+=4)rc(x,i,3,1,10,C.wood);rc(x,0,3,28,1,C.o);rc(x,1,12,26,1,C.o);rc(x,3,0,22,2,C.bO)});
var mfr=[['laranja',1],['maca',1],['banana',2],['r_morango',3],['pest',-3]];
$('fzMiniStart').onclick=function(){MG={on:true,x:66,items:[],t:30,sc:0,sp:0};$('fzMiniStart').style.display='none'};
function miniPos(e){var r=mc.getBoundingClientRect();MG.x=clamp((e.clientX-r.left)/r.width*160-14,0,132)}
mc.addEventListener('pointermove',function(e){if(MG.on)miniPos(e)});mc.addEventListener('pointerdown',function(e){if(MG.on)miniPos(e)});
addEventListener('keydown',function(e){if(!MG.on)return;if(e.key==='ArrowLeft')MG.x=Math.max(0,MG.x-12);if(e.key==='ArrowRight')MG.x=Math.min(132,MG.x+12)});
function miniStep(dt){MX.fillStyle='#bfe6f7';MX.fillRect(0,0,160,200);MX.fillStyle='#8fd0f2';MX.fillRect(0,0,160,40);var ct=Date.now()/80;MX.fillStyle='#fff';[[20,30],[90,55],[130,22]].forEach(function(c,i){var cx=(c[0]+ct*(0.2+i*.1))%200-30;MX.fillRect(cx,c[1],22,6);MX.fillRect(cx+4,c[1]-4,12,4);MX.fillRect(cx+2,c[1]+6,18,2)});
 for(var i=0;i<10;i++)MX.drawImage(SP['grass'+i%6],i*16,184);
 if(!MG.on){MX.drawImage(basket,66,170);return}
 MG.t-=dt;MG.sp-=dt;var lvl=1+(30-MG.t)/12;if(MG.sp<=0){MG.sp=Math.max(.28,.75-(30-MG.t)/60);var f=mfr[Math.random()<.18?4:rnd(0,3)];MG.items.push({x:rnd(4,140),y:-12,v:40+Math.random()*30*lvl,f:f})}
 MG.items=MG.items.filter(function(it){it.y+=it.v*dt;var s=it.f[0]==='pest'?SP.pest:it.f[0].indexOf('r_')===0?SP[it.f[0]]:SP['i_'+it.f[0]];MX.drawImage(s,it.x,it.y);
  if(it.y>158&&it.y<176&&it.x+12>MG.x&&it.x<MG.x+26){MG.sc=Math.max(0,MG.sc+it.f[1]);if(it.f[1]>0)beep(900+it.f[1]*200,.05);else SFX.bad();return false}return it.y<200});
 MX.drawImage(basket,Math.round(MG.x),170);$('fzMiniScore').textContent=MG.sc;$('fzMiniTime').textContent=Math.max(0,Math.ceil(MG.t));
 if(MG.t<=0){MG.on=false;var rw=MG.sc*2;S.coins+=rw;gain(Math.ceil(MG.sc/3),0);if(MG.sc>(S.best||0)){S.best=MG.sc;toast('Novo recorde! '+MG.sc+' pontos · +'+rw+' moedas',3500)}else toast(MG.sc+' pontos · +'+rw+' moedas',3000);$('fzMiniBest').textContent=S.best;$('fzMiniStart').style.display='';$('fzMiniStart').textContent='Jogar de novo';save();hud()}}

/* ================= LOOP ================= */
function wander(dt){var t=now();S.animals.forEach(function(a){if(!a.tx||Math.random()<dt*.15){var sp=freeSpot(a.k);a.tx=sp.x;a.ty=sp.y}var dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy),sp2=(a.k==='galinha'||a.k==='pato'?12:7)*dt;a.mv=d>1;if(d>1){a.x+=dx/d*Math.min(sp2,d);a.y+=dy/d*Math.min(sp2,d);a.fl=dx>0}})}
var last=performance.now(),saveT=0;
var LERR=0,GVIS=true,IDLE_T=0,PEMA=6,PSLOW=0,PFAST=0,QDPR=(function(){try{return matchMedia('(pointer:coarse)').matches?1:2}catch(e){return 2}})(),FCAM={x:0,y:0};
try{new IntersectionObserver(function(e){GVIS=e[0].isIntersecting}).observe(cv)}catch(e){}resize();
var OVQ=false,OVQT=0;function fpsAlvo(){if(FISHING||$('fzMini').classList.contains('on')||viagemOn())return 60;if(!GVIS)return 2;var n_=Date.now();if(n_-OVQT>250){OVQT=n_;OVQ=!!root.querySelector('.fz-ov.on')}var ov_=OVQ;if(ov_!==root.classList.contains('fz-ovon'))root.classList.toggle('fz-ovon',ov_);if(ov_)return 8;var ativo=F.q.length||F.t||F.moving||drag||pinch||Math.abs(cam.x-FCAM.x)+Math.abs(cam.y-FCAM.y)>.3;FCAM.x=cam.x;FCAM.y=cam.y;if(ativo)IDLE_T=0;return IDLE_T>2.5?30:60}
['pointerdown','touchstart','keydown','wheel'].forEach(function(ev){addEventListener(ev,function(){IDLE_T=0;FTGT=60},{capture:true,passive:true})});
var FTGT=60;function loop(t){requestAnimationFrame(loop);if(FTGT<60&&t-last<1000/FTGT-4)return;try{var dt=Math.min(.1,(t-last)/1000);last=t;IDLE_T+=dt;var p0_=performance.now();
 if(!document.hidden){tickWorld(dt);stepFarmer(dt);camFollow(dt);wander(dt);petStep(dt,now());pestStep(dt);npcStep(dt);ambStep(dt,now());vidaStep(dt,now());mataStep(dt);nadoStep(dt);dormeStep(dt);if(FISHING)fishStep(dt);ponteCheck();drawShk(dt);viagemDraw(dt);if(S.coach!==99)coachUI();tipUI();hudT+=dt;if(hudT>2){hudT=0;obrasTick();hud();montBtn();semBUpd()}if($('fzMini').classList.contains('on'))miniStep(dt);saveT+=dt;if(saveT>8){saveT=0;save()}}
 FTGT=fpsAlvo();qualidade(performance.now()-p0_,dt);
}catch(err){var nw=Date.now();if(nw-LERR>3000){LERR=nw;console.warn('Fazendinha: erro recuperado',err&&err.stack||err)}}}

/* ================= MUNDO GRANDE: caminhos, cercados, decoração livre ================= */
function asrc(p){if(p&&p.indexOf('data:,')===0&&window.IMG&&IMG[p.slice(6)])return IMG[p.slice(6)];if(p&&window.FZ_V&&p.indexOf('/assets/')===0&&p.indexOf('?')<0)return p+'?v='+encodeURIComponent(FZ_V);return p}
var WALK0=FZ_MAP.walk,PENS=FZ_MAP.pens,CATL=FZ_CAT.cat,CATK={},PETV=FZ_CAT.pets;CATL.forEach(function(c){CATK[c.k]=c});
var VISIT=null,MODE=null,GHOST=null,SEL=null;
function inPen(x,y,k){for(var p in PENS){if(k&&p!==k)continue;var P=PENS[p];if(x>=P.x-1&&x<=P.x+P.w&&y>=P.y-1&&y<=P.y+P.h)return p}return null}
var PASTURE={x:3,y:33,w:63,h:7};function inPast(x,y){return!!inPen(x,y)}
function penSpot(k){var P=PENS[k]||PENS.galinha;
 if(k==='pato'&&P.water){var Wt=P.water;if(Math.random()<.6)return{x:(Wt.x+.6+Math.random()*(Wt.w-1.2))*TS,y:(Wt.y+.8+Math.random()*(Wt.h-1.4))*TS}}
 for(var i=0;i<30;i++){var x=P.x+.6+Math.random()*(P.w-1.2),y=P.y+.9+Math.random()*(P.h-1.4);if(k==='pato'||!isWater(Math.floor(x),Math.floor(y)))if(!blocked(Math.floor(x),Math.floor(y)))return{x:x*TS,y:y*TS}}
 return{x:(P.x+P.w/2)*TS,y:(P.y+P.h/2)*TS}}
function freeSpot(k){return penSpot(k)}
/* ---- objetos colocados pelo jogador ---- */
function catOf(k){return CATK[k]}
var ROT={dc177:'vf_dc177',dc180:'vf_dc180',dc181:'vf_dc181'};
function foot(p){var c=CATK[p.k]||{};if(p.r&&ROT[p.k])return{w:1,h:c.fw||1,flat:false};return{w:c.fw||1,h:c.fh||1,flat:!!c.flat}}
var OCC={};function rebuildOcc(){OCC={};var L=PL();L.forEach(function(p,i){var f=foot(p);for(var j=0;j<f.h;j++)for(var x=0;x<f.w;x++)OCC[(p.x+x)+','+(p.y-j)]={i:i,flat:f.flat}})}
function blocked(x,y){if(x<0||y<0||x>=MW||y>=MH)return true;if(WALK0[y].charAt(x)==='#')return true;var k=x+','+y;if(SCENE==='fora'&&(PENB[k]||NATB[k]||HOUSEB[k]||SCENB[k]))return true;var o=OCC[k];return!!(o&&!o.flat)}
function slotNear(x,y){var st=VISIT?VISIT.S:S,all=[];(st.trees||[]).forEach(function(tr){if(TREE_SLOTS[tr.s])all.push(TREE_SLOTS[tr.s])});(st.mach||[]).forEach(function(m){if(MACH_SLOTS[m.s])all.push(MACH_SLOTS[m.s])});for(var i=0;i<all.length;i++){var s=all[i];if(Math.abs(s[0]-x)<=1&&y-s[1]>=-2&&y-s[1]<=0)return true}return false}
function canPlace(k,x,y,ignore){if(k==='__casa')return canHouse(x,y);var c=CATK[k];if(!c)return false;var w=c.fw||1,h=c.fh||1;
 if(SCENE==='casa'){for(var j2=0;j2<h;j2++)for(var i2=0;i2<w;i2++){var ix=x+i2,iy=y-j2;if(ix<0||iy<0||ix>=MW||iy>=MH||IN.walk[iy].charAt(ix)==='#')return false;if(IN.exit&&ix===IN.exit[0]&&iy===IN.exit[1])return false;var o2=OCC[ix+','+iy];if(o2&&o2.i!==ignore)return false}return true}
 for(var j=0;j<h;j++)for(var i=0;i<w;i++){var tx=x+i,ty=y-j;if(tx<1||ty<1||tx>=MW-1||ty>=MH-1)return false;if(WALK0[ty].charAt(tx)==='#')return false;var kk=tx+','+ty;if(PENB[kk]||NATB[kk]||HOUSEB[kk]||SCENB[kk])return false;
  if((inFieldAll(tx,ty)&&!(c.scare&&!S.crops[kk]&&!(S.spr&&S.spr[kk])&&vagaEm(tx,ty)&&vagaEm(tx,ty).t==='e'))||inPen(tx,ty)||slotNear(tx,ty))return false;var o=OCC[tx+','+ty];if(o&&o.i!==ignore)return false;
  var hm=housePos();if(!c.flat&&tx===hm[0]&&ty>=hm[1]+1&&ty<=hm[1]+2)return false}
 return true}
/* ---- caminho (A*) ---- */
function findPath(sx,sy,tx,ty){if(sx===tx&&sy===ty)return[];var W_=MW,N=W_*MH,g=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),open=[],closed=new Uint8Array(N),si=sy*W_+sx,ti=ty*W_+tx;g[si]=0;open.push([Math.abs(tx-sx)+Math.abs(ty-sy),si]);var it=0;
 while(open.length&&it++<6000){var bi=0;for(var q=1;q<open.length;q++)if(open[q][0]<open[bi][0])bi=q;var cur=open.splice(bi,1)[0][1];if(cur===ti)break;if(closed[cur])continue;closed[cur]=1;var cx=cur%W_,cy=(cur/W_)|0;
  for(var d=0;d<8;d++){var dx=[1,-1,0,0,1,1,-1,-1][d],dy=[0,0,1,-1,1,-1,1,-1][d],nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=W_||ny>=MH)continue;var ni=ny*W_+nx;if(closed[ni])continue;
   if(ni!==ti&&blocked(nx,ny))continue;if(dx&&dy&&(blocked(cx+dx,cy)||blocked(cx,cy+dy)))continue;var ng=g[cur]+(dx&&dy?1.414:1);if(ng<g[ni]){g[ni]=ng;from[ni]=cur;open.push([ng+Math.hypot(tx-nx,ty-ny),ni])}}}
 if(from[ti]<0)return null;var path=[],c2=ti;while(c2!==si){path.push([c2%W_,(c2/W_)|0]);c2=from[c2]}return path.reverse()}
function pertoAlc(rx,ry){var q_=QEND&&(F.q.length||F.t),sx=q_?QEND[0]:Math.floor(F.x/TS),sy=q_?QEND[1]:Math.floor((F.y-4)/TS),C=[[0,1],[1,0],[-1,0],[0,-1]],best=null,bl=1e9;for(var i=0;i<4;i++){var nx=rx+C[i][0],ny=ry+C[i][1];if(blocked(nx,ny))continue;var p=findPath(sx,sy,nx,ny);if(p&&p.length<bl){bl=p.length;best=[nx,ny]}}return best}
function nearFree(tx,ty){if(!blocked(tx,ty))return[tx,ty];for(var r=1;r<5;r++)for(var dy=-r;dy<=r;dy++)for(var dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;if(!blocked(tx+dx,ty+dy))return[tx+dx,ty+dy]}return[tx,ty]}
var QEND=null;
function enqueue(tx,ty,fn,ox,oy){if(F.q.length>200)return;var soAnda=(!F.t||F.t.w)&&F.q.every(function(q){return q.w});if(!fn||soAnda){F.q=[];QEND=null;if(F.t){F.t={x:Math.floor(F.x/TS)*TS+8,y:Math.floor((F.y-4)/TS)*TS+10,w:1}}}var st=QEND&&(F.q.length||F.t)?QEND:[Math.floor(F.x/TS),Math.floor((F.y-4)/TS)];
 var tg=blocked(tx,ty)?nearFree(tx,ty):[tx,ty],path=findPath(st[0],st[1],tg[0],tg[1]);
 var wk=fn?0:1;if(path)for(var i=0;i<path.length-1;i++)F.q.push({x:path[i][0]*TS+8,y:path[i][1]*TS+10,w:wk});
 var fx=tg[0]===tx&&tg[1]===ty?tx*TS+(ox===undefined?8:ox):tg[0]*TS+8,fy=tg[0]===tx&&tg[1]===ty?ty*TS+(oy===undefined?10:oy):tg[1]*TS+10;
 F.q.push({x:fx,y:fy,fn:fn,w:wk});QEND=tg}

/* ---- catálogo e modo decorar ---- */
var CATG=[['casa','Móveis da casa'],['natal','Natal'],['luz','Iluminação'],['jardim','Jardim'],['fazenda','Fazenda'],['lazer','Lazer'],['moveis','Móveis'],['pets','Cantinho pet'],['caminhos','Caminhos e pisos'],['cercas','Cercas e pedras'],['placas','Placas'],['espantalho','Espantalhos'],['marca','Nossa marca'],['fliperama','Fliperamas']];
function catIcon(c){var s=c.on||c.spr?(c.on||c.spr+'0'):c.k;return ic(s.replace('{s}',ASEA))}
function decoCount(k){return((S.dinv||{})[k]||0)+((S.place||[]).concat((S.casa&&S.casa.place)||[]).filter(function(p){return p.k===k}).length)}
function hasScare(){return(S.place||[]).some(function(p){return CATK[p.k]&&CATK[p.k].scare})}
var SCR=2;function scareCentros(){return(S.place||[]).filter(function(p){return CATK[p.k]&&CATK[p.k].scare}).map(function(p){var fo=foot(p);return[p.x+Math.floor(fo.w/2),p.y]})}
function scareProt(k){var q=k.split(','),x=+q[0],y=+q[1];if(espBanda(x,y))return true;return scareCentros().some(function(c){return Math.abs(c[0]-x)<=SCR&&Math.abs(c[1]-y)<=SCR})}
function startPlace(k,moving){var c=CATK[k];if(!moving){if(SCENE==='casa'&&!inOk(c)){toast('Esse item é para o lado de fora da casa.');return}if(SCENE!=='casa'&&c.g==='casa'){toast('Móveis da casa: entre em casa para colocar.');return}}closePanel();popClose();MODE='place';var t0=moving?{x:moving.x,y:moving.y}:{x:Math.floor((cam.x+VW/cam.z/2)/TS),y:Math.floor((cam.y+VH/cam.z/2)/TS)};GHOST={k:k,x:t0.x,y:t0.y,fl:moving?moving.fl:0,r:moving&&moving.r?1:0,mv:moving||null};decoBar();toast('Toque no lugar onde quer colocar. Depois aperte Colocar.',3500)}
function decoBar(){var b=$('fzDeco');if(!b){b=document.createElement('div');b.id='fzDeco';b.className='fz-decobar';root.appendChild(b);b.addEventListener('click',function(e){var t=e.target.closest('[data-d]');if(t)decoAct(t.dataset.d)})}
 if(MODE==='text'){b.innerHTML='<b>Nome da placa</b><input id="fzSignT" maxlength="18" value="'+esc(PL()[SELT]&&PL()[SELT].t||'')+'" placeholder="Ex.: Sítio da Maria"><button class="fz-btn sm" data-d="txtok">Salvar</button><button class="fz-btn sm ghost" data-d="txtno">Sem nome</button>';b.style.display='flex';setTimeout(function(){var i=$('fzSignT');if(i)i.focus()},50);return}
 if(MODE==='place'){var ok=canPlace(GHOST.k,GHOST.x,GHOST.y,GHOST.mv?GHOST.mv.i:-1);b.innerHTML='<b>'+CATK[GHOST.k].n+'</b><button class="fz-btn sm" data-d="ok" '+(ok?'':'disabled')+'>Colocar</button>'+(GHOST.k==='__casa'||GHOST.k==='__arv'?'':(ROT[GHOST.k]?'<button class="fz-btn sm ghost" data-d="rot">Girar 90°</button>':'')+'<button class="fz-btn sm ghost" data-d="flip">Virar</button>')+'<button class="fz-btn sm ghost" data-d="cancel">Cancelar</button>';b.style.display='flex'}
 else if(MODE==='edit'&&SEL==='house'){b.innerHTML='<b>Sua casa</b><button class="fz-btn sm" data-d="move">Mudar de lugar</button><button class="fz-btn sm ghost" data-d="roof">Cor do telhado</button><button class="fz-btn sm ghost" data-d="done">Pronto</button>';b.style.display='flex'}
 else if(MODE==='edit'){b.innerHTML=SEL!=null&&PL()[SEL]?'<b>'+CATK[PL()[SEL].k].n+'</b>'+(CATK[PL()[SEL].k].txt?'<button class="fz-btn sm" data-d="write">Escrever</button>':'')+'<button class="fz-btn sm" data-d="move">Mover</button><button class="fz-btn sm ghost" data-d="rot">Girar</button><button class="fz-btn sm ghost" data-d="store">Guardar</button><button class="fz-btn sm ghost" data-d="done">Pronto</button>':'<b>Modo decorar</b><span class="fz-small">Toque numa decoração ou na casa para mudar de lugar.</span><button class="fz-btn sm" data-d="inv">Minhas decorações</button><button class="fz-btn sm ghost" data-d="done">Pronto</button>';b.style.display='flex'}
 else b.style.display='none'}
function decoAct(d){
 if(d==='cancel'){MODE=GHOST&&(GHOST.mv||GHOST.k==='__casa')?'edit':null;GHOST=null;decoBar();return}
 if(d==='flip'){GHOST.fl=GHOST.fl?0:1;return}
 if(d==='rot'){GHOST.r=GHOST.r?0:1;decoBar();return}
 if(d==='txtok'||d==='txtno'){var sp=PL()[SELT];if(sp){var tv=d==='txtok'&&$('fzSignT')?$('fzSignT').value.trim().slice(0,18):'';if(tv)sp.t=tv;else delete sp.t}MODE=SELB||null;SELB=null;save();decoBar();return}
 if(d==='write'){SELT=SEL;SELB='edit';MODE='text';decoBar();return}
 if(d==='roof'){MODE=null;SEL=null;decoBar();openPanel('casa');return}
 if(d==='ok'&&GHOST.k==='__casa'){if(!canHouse(GHOST.x,GHOST.y)){toast('A casa não cabe aqui.');return}var hfw=CATK.__casa.fw;S.cut=S.cut||{};NAT.forEach(function(n){if(n[2]>=GHOST.x-1&&n[2]<GHOST.x+hfw+1&&n[3]>=GHOST.y-3&&n[3]<=GHOST.y+2)S.cut[n[2]+','+n[3]]=1});rebuildNat();S.housePos=[GHOST.x+Math.floor((hfw-1)/2),GHOST.y];rebuildHouse();GHOST=null;MODE='edit';SEL=null;var ft=[Math.floor(F.x/TS),Math.floor((F.y-4)/TS)];if(blocked(ft[0],ft[1])){F.x=FZ_MAP.home[0]*TS+8;F.y=FZ_MAP.home[1]*TS+12;F.q=[];F.t=null}SFX.up();shake(.25);toast('Casa de mudança feita!',2500);save();decoBar();return}
 if(d==='ok'){var mvI=GHOST.mv?GHOST.mv.i:-1;if(!canPlace(GHOST.k,GHOST.x,GHOST.y,mvI)){toast('Não dá para colocar aqui.');return}
  var gc_=CATK[GHOST.k];if(SCENE!=='casa'){S.cut=S.cut||{};for(var fj=0;fj<(gc_.fh||1);fj++)for(var fi=0;fi<(gc_.fw||1);fi++){var gk=(GHOST.x+fi)+','+(GHOST.y-fj);if(NAT.some(function(n){return n[0]==='g'&&n[2]+','+n[3]===gk}))S.cut[gk]=1}}
  if(GHOST.mv){var p=PL()[mvI];p.x=GHOST.x;p.y=GHOST.y;p.fl=GHOST.fl;if(GHOST.r)p.r=1;else delete p.r;MODE='edit';SEL=null}
  else{S.dinv[GHOST.k]--;if(!S.dinv[GHOST.k])delete S.dinv[GHOST.k];PL().push(GHOST.r?{k:GHOST.k,x:GHOST.x,y:GHOST.y,fl:GHOST.fl,r:1}:{k:GHOST.k,x:GHOST.x,y:GHOST.y,fl:GHOST.fl});MODE=null;var c=CATK[GHOST.k];if(c.txt){SELT=PL().length-1;SELB=null;MODE='text'}if(c.scare)tip('espantalho2','Com o espantalho, os passarinhos não chegam perto.');if(c.light)tip('poste','Postes e lanternas acendem sozinhos à noite.');if(c.arcade)tip('arcade','Toque no fliperama para jogar. Cada partida dá moedas!')}
  GHOST=null;rebuildOcc();SFX.plant();save();decoBar();hud();return}
 if(d==='move'&&SEL==='house'){startHouseMove();return}
 if(d==='move'){var p2=PL()[SEL];MODE='place';GHOST={k:p2.k,x:p2.x,y:p2.y,fl:p2.fl,mv:{i:SEL,x:p2.x,y:p2.y,fl:p2.fl}};decoBar();return}
 if(d==='rot'){PL()[SEL].fl=PL()[SEL].fl?0:1;save();return}
 if(d==='store'){var p3=PL().splice(SEL,1)[0];S.dinv[p3.k]=(S.dinv[p3.k]||0)+1;SEL=null;rebuildOcc();save();decoBar();toast('Guardado em Minhas decorações.');return}
 if(d==='inv'){openPanel('decos');return}
 if(d==='done'){MODE=null;SEL=null;GHOST=null;decoBar()}}
function toggleDecor(){if(VISIT)return;if(MODE){MODE=null;SEL=null;GHOST=null}else{MODE='edit';SEL=null;tip('decorar','Toque numa decoração para mover, girar ou guardar.')}decoBar()}
var SELT=null,SELB=null;function ghostAt(tx,ty){var c=CATK[GHOST.k];return[tx-Math.floor(((c.fw||1)-1)/2),ty]}
function placeAtTile(tx,ty){if(MODE==='text')return true;if(MODE==='place'){var g=ghostAt(tx,ty);if(g[0]===GHOST.x&&g[1]===GHOST.y&&canPlace(GHOST.k,GHOST.x,GHOST.y,GHOST.mv?GHOST.mv.i:-1)){decoAct('ok');return true}GHOST.x=g[0];GHOST.y=g[1];decoBar();return true}
 if(MODE==='edit'){var o=OCC[tx+','+ty]||OCC[tx+','+(ty+1)];SEL=o?o.i:(SCENE==='fora'&&(HOUSEB[tx+','+ty]||HOUSEB[tx+','+(ty+1)]||HOUSEB[tx+','+(ty+2)]||HOUSEB[tx+','+(ty+3)])?'house':null);decoBar();return true}return false}
function placedHit(w){var L=PL();for(var i=L.length-1;i>=0;i--){var r=L[i]._r;if(r&&w.x>=r.x&&w.x<r.x+r.w&&w.y>=r.y&&w.y<r.y+r.h)return i}return-1}
function decoSprite(p,t,night){if(p.k==='__casa')return houseIm();if(p.k==='__arv')return A[(p.tk||'')+'_r']||A.sapling;if(p.r&&ROT[p.k]){var vr=xa(ROT[p.k]);if(vr)return vr}var c=CATK[p.k];if(!c)return null;var n=c.on?(night?c.on:c.off):c.spr?c.spr+(Math.floor(t/140)%(c.anim||1)):c.k;var nn=n.replace('{s}',ASEA);return A[nn]||SP[nn]}
function lightsList(night){var L=[];if(!night||SCENE!=='fora')return L;var hr0=HOUSE_R;if(hr0)L.push({x:hr0.x+hr0.w/2,y:hr0.y+hr0.h*.62,r:46});((VISIT?VISIT.S:S).place||[]).forEach(function(p){var c=CATK[p.k];if(c&&c.light&&p._r)L.push({x:p._r.x+p._r.w/2,y:p._r.y+(c.k==='lamp4'?8:4),r:c.light})});
 if(HOUSE_R){L.push({x:HOUSE_R.x+HOUSE_R.w*.3,y:HOUSE_R.y+HOUSE_R.h-30,r:26});L.push({x:HOUSE_R.x+HOUSE_R.w*.7,y:HOUSE_R.y+HOUSE_R.h-30,r:26})}STATIC.forEach(function(o){if(o.n==='silo')L.push({x:o.x+20,y:o.y+o.h-20,r:16})});
 ((VISIT?VISIT.S:S).place||[]).forEach(function(p){var c=CATK[p.k];if(c&&c.arcade&&p._r)L.push({x:p._r.x+9,y:p._r.y+13,r:18})});return L}
var NC=null;
function nightLayer(t){var hr=gHr(),na=hr>=19||hr<5.5?.55:hr>=17.5?(hr-17.5)/1.5*.55:hr<7?(7-hr)/1.5*.42:0,dk=hr>=16.5&&hr<19.5?Math.max(0,.16-Math.abs(hr-18)*.1):hr>=5&&hr<7.5?Math.max(0,.1-Math.abs(hr-6)*.07):0;
 X.setTransform(1,0,0,1,0,0);if(dk>0){X.fillStyle='rgba(255,130,50,'+dk+')';X.fillRect(0,0,cv.width,cv.height)}
 if(na<=0)return;var W2=Math.ceil(cv.width/2),H2=Math.ceil(cv.height/2);if(!NC||NC.width!==W2||NC.height!==H2){NC=document.createElement('canvas');NC.width=W2;NC.height=H2}var N=NC.getContext('2d');N.imageSmoothingEnabled=false;N.globalCompositeOperation='source-over';N.clearRect(0,0,W2,H2);N.fillStyle='rgba(16,22,70,'+na+')';N.fillRect(0,0,W2,H2);
 var z=cam.z*DPR,zh=z/2,Ls=lightsList(na>.2),vis=[];N.globalCompositeOperation='destination-out';
 for(var li=0;li<Ls.length;li++){var l=Ls[li],sx=(l.x-cam.x)*z,sy=(l.y-cam.y)*z,r=l.r*z*(1+.03*Math.sin(t/180+l.x));if(sx<-r||sy<-r||sx>cv.width+r||sy>cv.height+r)continue;vis.push([sx,sy,r]);N.drawImage(LUZSP,(sx-r)/2,(sy-r)/2,r,r)}
 N.globalCompositeOperation='source-over';X.drawImage(NC,0,0,cv.width,cv.height);X.globalCompositeOperation='lighter';X.globalAlpha=.12;for(var vi=0;vi<vis.length;vi++){var q=vis[vi],gr=q[2]*.7;X.drawImage(GLOWSP,q[0]-gr,q[1]-gr,gr*2,gr*2)}X.globalAlpha=1;X.globalCompositeOperation='source-over';
 nightBugs(t,na,Ls,z)}
/* ---- bichos da noite: vagalumes, mariposas, morcegos e corujinha ---- */
var NB={ff:[],bats:[],batT:0,owl:null};
function isNight(){var h=gHr();return h>=19||h<5.5}
function nightBugs(t,na,Ls,z){if(na<.25)return;var dt=.016;
 if(!NB.ff.length)for(var i=0;i<46;i++){var sp=randGrass();NB.ff.push({x:sp.x,y:sp.y-6,p:Math.random()*9,vx:0,vy:0})}
 X.globalCompositeOperation='lighter';
 NB.ff.forEach(function(f){f.vx+=(Math.random()-.5)*6;f.vy+=(Math.random()-.5)*6;f.vx*=.96;f.vy*=.96;f.x=clamp(f.x+f.vx*dt,8,WW-8);f.y=clamp(f.y+f.vy*dt,80,WH-8);var b=.5+.5*Math.sin(t/300+f.p);if(b<.15)return;var sx=(Math.round(f.x)-cam.x)*z,sy=(Math.round(f.y)-cam.y)*z;if(sx<0||sy<0||sx>cv.width||sy>cv.height)return;X.globalAlpha=Math.ceil(b*4)/4;X.drawImage(FFSP,sx-5*z,sy-5*z,10*z,10*z);X.fillStyle='#faffbe';X.fillRect(sx-z*.5,sy-z*.5,z,z)});X.globalAlpha=1;
 X.globalCompositeOperation='source-over';
 Ls.forEach(function(l,k){if(l.r<30)return;for(var m=0;m<2;m++){var a=t/260*(m?1.3:-1)+k*2,rx=l.x+Math.cos(a)*(6+m*3),ry=l.y-2+Math.sin(a*1.7)*4;X.fillStyle='rgba(255,250,235,.9)';var sx=(rx-cam.x)*z,sy=(ry-cam.y)*z;X.fillRect(sx-z,sy-z*.5,z*2,z)}});
 NB.batT-=dt;if(NB.batT<0){NB.batT=6+Math.random()*8;var fromL=Math.random()<.5;NB.bats.push({x:fromL?cam.x-10:cam.x+VW/cam.z+10,y:cam.y+20+Math.random()*VH/cam.z*.5,v:(fromL?1:-1)*(60+Math.random()*30),p:Math.random()*6})}
 NB.bats=NB.bats.filter(function(b){b.x+=b.v*dt;b.y+=Math.sin(t/200+b.p)*.6;var sx=(b.x-cam.x)*z,sy=(b.y-cam.y)*z,w=Math.floor(t/90)%2;X.fillStyle='#1c1426';X.fillRect(sx-z,sy-z,2*z,2*z);if(w){X.fillRect(sx-4*z,sy-2*z,3*z,z);X.fillRect(sx+z,sy-2*z,3*z,z)}else{X.fillRect(sx-4*z,sy,3*z,z);X.fillRect(sx+z,sy,3*z,z)}return b.x>cam.x-40&&b.x<cam.x+VW/cam.z+40});
 if(!NB.owl){var trs=STATIC.filter(function(o){return o.n.indexOf('tree_')===0});var o=trs[Math.floor(trs.length/2)];NB.owl=o?{x:o.x+o.w/2,y:o.y+12}:{x:0,y:0}}
 var ox=(NB.owl.x-cam.x)*z,oy=(NB.owl.y-cam.y)*z;X.fillStyle='#6b4a2a';X.fillRect(ox-3*z,oy-4*z,6*z,7*z);X.fillStyle='#8a6a42';X.fillRect(ox-2*z,oy-1*z,4*z,4*z);var bl=Math.floor(t/2500)%6===0;X.fillStyle=bl?'#6b4a2a':'#ffd23a';X.fillRect(ox-2*z,oy-3*z,z,z);X.fillRect(ox+z,oy-3*z,z,z)}

/* ================= PETS ================= */
var PETS_N={dog:'Cachorro',cat:'Gato'},PETP={dog:{c:320,lv:2},cat:{c:280,lv:2}};
function petList(){return(VISIT?VISIT.S:S).pets||[]}
var IPETS=[];function ipetStep(dt){IPETS.forEach(function(o,i){if(petActStep(o,dt,false))return;var tx=F.x+(i%2?-12:12)*(1+Math.floor(i/2)),ty=F.y+4,oc=OCC[Math.floor(tx/TS)+','+Math.floor((ty+4)/TS)];if(oc&&!oc.flat){tx=o.x;ty=o.y}var dx=tx-o.x,dy=ty-o.y,d=Math.hypot(dx,dy);if(d>6){o.mv=true;var sp=(d>40?70:30)*dt;o.x+=dx/d*Math.min(sp,d);o.y+=dy/d*Math.min(sp,d);if(Math.abs(dx)>.5)o.fl=dx<0}else o.mv=false;o.x=Math.max(8,Math.min(WW-8,o.x));o.y=Math.max(3*TS,Math.min(WH-4,o.y))})}
function petStep(dt,t){if(SCENE==='casa'){ipetStep(dt);return}if(SCENE!=='fora')return;var night=isNight(),hm=FZ_MAP.home;petList().forEach(function(p,i){if(p.x===undefined){p.x=F.x+20+i*10;p.y=F.y+6}if(!VISIT&&petActStep(p,dt,night))return;
  if(p.w>0){p.w-=dt}var tx,ty;
  if(p._hunt&&now()<p._hunt){tx=p.tx;ty=p.ty}else if(night){tx=(hm[0]+2+i)*TS;ty=(hm[1]+1)*TS+8}
  else{var df=Math.hypot(F.x-p.x,F.y-p.y);if(df>70&&!VISIT){p.tx=F.x+[-20,20,-34,34][i%4];p.ty=F.y+8;p.w=0}else if(p.w<=0&&(p.tx===undefined||Math.hypot(p.tx-p.x,p.ty-p.y)<3)){var cx=VISIT?hm[0]*TS:F.x,cy=VISIT?hm[1]*TS+30:F.y;var nx=cx+(Math.random()-.5)*90,ny=cy+(Math.random()-.5)*60;if(!blocked(Math.floor(nx/TS),Math.floor(ny/TS))){p.tx=nx;p.ty=ny}p.w=1+Math.random()*3}tx=p.tx;ty=p.ty}
  if(tx!==undefined&&!VISIT&&inFieldAll(Math.floor(tx/TS),Math.floor(ty/TS))){var fe=FIELD.x*TS-12,fd=(FIELD.x+FIELD.w)*TS+12;tx=Math.abs(tx-fe)<Math.abs(tx-fd)?fe:fd;p.tx=tx}
  if(tx===undefined){p.mv=false;return}var dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);p.mv=d>2&&p.w<=0||(d>40);if(p.mv){var sp=(d>60?80:34)*dt;p.x+=dx/d*Math.min(sp,d);p.y+=dy/d*Math.min(sp,d);p.fl=dx<0}})}
function petDraw(p,t,at){var A_=petActDraw(p,t);if(A_==='oculto')return{x:p.x-6,y:p.y-8,w:12,h:12};var kk=PETV[p.t][p.v]||PETV[p.t][0],night=(isNight()||A_==='dorme')&&!p.mv,st=night?'z':p.mv?'w':'s',im=A[kk+st+(Math.floor(t/(p.mv?120:400))%4)];if(!im)return null;if(p._lx!==undefined){if(p.x>p._lx+.02)p._fr=true;else if(p.x<p._lx-.02)p._fr=false}else p._fr=!p.fl;p._lx=p.x;var r=at(im,p.x,p.y+6,!!p._fr);if(p.heart&&t<p.heart){X.fillStyle='#e8343a';var hy=r.y-2-((t%600)/60);X.fillRect(p.x-2,hy,2,2);X.fillRect(p.x+1,hy,2,2);X.fillRect(p.x-1,hy+1,3,2)}
 if(p.n){X.font='bold 5px Montserrat,sans-serif';X.textAlign='center';X.fillStyle='rgba(59,36,18,.7)';var w=mtw(p.n)+4;X.fillRect(p.x-w/2,r.y-6,w,7);X.fillStyle='#fff';X.fillText(p.n,p.x,r.y-1)}return r}
function petScares(){var n=petList().length;return n?1-Math.pow(.65,n):0}

/* ================= MÁQUINAS: mais receitas e melhorias ================= */
var MACH={
 prensa:{n:'Prensa de sucos',c:380,lv:4,sp:'press',r:[{out:'suco',in:{laranja:3},t:600},{out:'vitamina',in:{banana:2,leite:1},t:900},{out:'sucouva',in:{uva:4},t:1200},{out:'sucomelancia',in:{melancia:1},t:1500},{out:'sucoabacaxi',in:{abacaxi:1},t:1800}]},
 tacho:{n:'Tacho de doces',c:560,lv:5,sp:'pot',r:[{out:'geleia',in:{morango:4},t:900},{out:'doce',in:{batata:2,cebola:1},t:1200},{out:'geleiauva',in:{uva:3},t:1500},{out:'doceabobora',in:{abobora:1,leite:1},t:2400},{out:'goiabada',in:{maca:3,ovo:1},t:2100}]},
 forno:{n:'Forno a lenha',c:820,lv:7,sp:'oven',r:[{out:'bolo',in:{cenoura:4,ovo:2},t:120},{out:'torta',in:{maca:3,ovo:1},t:150},{out:'paodequeijo',in:{mandioquinha:1,queijo:1,ovo:1},t:220},{out:'pizza',in:{tomate:2,queijo:1,trigo:2},t:240},{out:'bolomilho',in:{milho:3,leite:1,ovo:1},t:180}]},
 queijaria:{n:'Queijaria',c:1100,lv:8,sp:'cook',r:[{out:'queijo',in:{leite:2},t:150},{out:'queijocabra',in:{leitecabra:2},t:180},{out:'manteiga',in:{leite:3},t:160},{out:'requeijao',in:{leite:2,manteiga:1},t:240}]},
 tear:{n:'Tear',c:1400,lv:9,sp:'loom',r:[{out:'tecido',in:{la:2},t:200},{out:'cachecol',in:{tecido:2},t:300},{out:'tapete',in:{tecido:3,la:2},t:420}]},
 colmeia:{n:'Colmeia',c:900,lv:6,sp:'beehive',r:[{out:'mel',in:{girassol:1},t:240},{out:'melflor',in:{girassol:2,morango:2},t:300}]},
 barril:{n:'Barril de conservas',c:1250,lv:10,sp:'barrel',r:[{out:'picles',in:{pepino:3},t:260},{out:'conserva',in:{pimentao:2,cebola:2},t:300},{out:'vinagre',in:{uva:5},t:360}]}};
function machUp(m){return m.lv||1}
function machTime(m,r){return Math.round(r.t*[1,.7,.5][machUp(m)-1])}
function machOut(m){return machUp(m)>=3?2:1}
function upCost(m){return Math.round(MACH[m.k].c*[0,1.5,3][machUp(m)])}
var NEWIT={sucouva:['Suco de uva',95,'#7a2a8a','#b04fc0'],sucomelancia:['Suco de melancia',210,'#e04a5a','#ff8a96'],sucoabacaxi:['Suco de abacaxi',300,'#e6c02a','#fff07a'],geleiauva:['Geleia de uva',120,'#6a2a7a','#a050b0'],doceabobora:['Doce de abóbora',290,'#e07a1a','#ffb04a'],goiabada:['Goiabada',90,'#b8202a','#e84a4a'],
 paodequeijo:['Pão de queijo',420,'#f0c060','#ffe8a0'],pizza:['Pizza',360,'#d84a2a','#f6d06a'],bolomilho:['Bolo de milho',260,'#f0c02a','#ffe070'],queijo:['Queijo',70,'#f6d04a','#fff0a0'],queijocabra:['Queijo de cabra',110,'#fff6e0','#ffffff'],manteiga:['Manteiga',90,'#ffe680','#fff6c0'],requeijao:['Requeijão',190,'#ffffff','#e8f0ff'],
 tecido:['Tecido',90,'#e8e0d0','#ffffff'],cachecol:['Cachecol',230,'#d8303a','#ff7070'],tapete:['Tapete',420,'#3a7ad8','#7ab0ff'],mel:['Mel',150,'#e8a018','#ffd04a'],melflor:['Mel de flores',260,'#f0b030','#ffe080'],picles:['Picles',230,'#4a8a2a','#8ad05a'],conserva:['Conserva de legumes',260,'#c8402a','#f0a040'],vinagre:['Vinagre de uva',300,'#5a1a3a','#a04070']};
for(var _n in NEWIT){(function(k,d){SP['i_'+k]=mk(16,16,function(x){rc(x,4,4,8,11,d[2]);rc(x,4,4,8,2,d[3]);rc(x,3,3,1,12,C.o);rc(x,12,3,1,12,C.o);rc(x,4,15,8,1,C.o);rc(x,4,2,8,2,'#c8b090');rc(x,4,2,8,1,C.o);rc(x,6,8,4,3,'#fff')});ITEMS[k]={n:d[0],p:d[1],ic:'i_'+k}})(_n,NEWIT[_n])}

/* ================= AVATAR PERSONALIZÁVEL ================= */
if(FZ_AV&&FZ_AV.meta){var _xm={fsl:{n:2,w:0},frn:{n:8,w:0},fci:{n:4,w:0},fcw:{n:6,w:0},fcp:{n:4,w:0},fui:{n:4,w:32},fuw:{n:6,w:32},fur:{n:8,w:32},fbk:{n:8,w:0},fbq:{n:4,w:0},fsw:{n:10,w:0},fsi:{n:4,w:0},fsn:{n:4,w:0},fso:{n:3,w:0},fsu:{n:3,w:0},fst:{n:1,w:0}};for(var _k in _xm)if(!FZ_AV.meta[_k])FZ_AV.meta[_k]=_xm[_k]}
var AVD=FZ_AV,AVIMG={},AVREADY=false,AVK=['fi','fw','fh','fa','fc','fwt','fk','fg','fx','fs','fsl','frn','fci','fcw','fcp','fui','fuw','fur','fbk','fbq','fsw','fsi','fsn','fso','fsu','fst'];
var AVSK={Clara:AVD.skins.Vanilla,Mel:AVD.skins.Honey,Caramelo:AVD.skins.Caramel,Morena:AVD.skins.Chocolate,Cacau:['#a8653e','#7d4127'],'Ébano':['#6e3d26','#4b2618']};
var AVCL={Azul:['#1a3473','#2eafc7'],Vermelho:['#c41b24','#ffffff'],Verde:['#2a6a2a','#8ad05a'],Rosa:['#d0407a','#ffd0e0'],Roxo:['#5a2a8a','#c090f0'],Amarelo:['#d89a10','#fff07a'],Laranja:['#d8601a','#ffd0a0'],Preto:['#1e1e24','#8a8a96'],Branco:['#d8d8e0','#ffffff'],Marrom:['#6a3a1a','#e0b080'],'Verde-água':['#14807a','#90f0e0'],Jeans:['#2a4a8a','#f0e0c0']};
var HATS=[{p:'',n:'Sem chapéu',c:0,lv:1},{p:'Farm',n:'Chapéu de palha',c:0,lv:1},{p:'Beret',n:'Boina',c:250,lv:2},{p:'Cook',n:'Chapéu de cozinheiro',c:400,lv:3},{p:'Frog',n:'Gorro de sapinho',c:500,lv:4},{p:'Chicken',n:'Gorro de galinha',c:600,lv:5},{p:'Cow',n:'Gorro de vaquinha',c:700,lv:6},{p:'Pirate',n:'Chapéu de pirata',c:900,lv:7},{p:'Leprechaun',n:'Cartola verde',c:1000,lv:8},{p:'Deer',n:'Chifrinhos de cervo',c:1100,lv:9},{p:'Wizard',n:'Chapéu de mago',c:1400,lv:10},{p:'Santa hat',n:'Gorro de Natal',c:1200,lv:6},{p:'Butterfly/Pink',n:'Laço de borboleta',c:450,lv:3}];
var SKINS=HATS;
function avDefault(){return{eyes:'m',skin:'Clara',hair:0,hc:'Castanho',beard:0,ec:'Castanho',cm:'Azul',cd:'Azul'}}
function hex2(c){return[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]}
function avLoad(cb){var n=0,tot=0;AVK.forEach(function(k){[k,AVD.meta[k].w?k+'_w':null].forEach(function(f){if(!f||AVIMG[f])return;tot++;var im=new Image();im.onload=function(){AVIMG[f]=im;if(++n>=tot)cb()};im.onerror=function(){if(++n>=tot)cb()};im.src=asrc({fi:'/assets/img/fz/av/fi.png',fw:'/assets/img/fz/av/fw.png',fh:'/assets/img/fz/av/fh.png',fa:'/assets/img/fz/av/fa.png',fc:'/assets/img/fz/av/fc.png',fwt:'/assets/img/fz/av/fwt.png',fk:'/assets/img/fz/av/fk.png',fg:'/assets/img/fz/av/fg.png',fh_w:'/assets/img/fz/av/fh_w.png',fa_w:'/assets/img/fz/av/fa_w.png',fc_w:'/assets/img/fz/av/fc_w.png',fwt_w:'/assets/img/fz/av/fwt_w.png',fk_w:'/assets/img/fz/av/fk_w.png',fg_w:'/assets/img/fz/av/fg_w.png',fx:'/assets/img/fz/av/fx.png',fx_w:'/assets/img/fz/av/fx_w.png',fs:'/assets/img/fz/av/fs.png',fs_w:'/assets/img/fz/av/fs_w.png',fsl:'/assets/img/fz/av/fsl.png'}[f]||'/assets/img/fz/av/'+f+'.png')})});if(!tot)cb()}
function avRow(img,row,map){var w=img.width,c=mk(w,32,function(x){x.drawImage(img,0,row*32,w,32,0,0,w,32)});if(!map)return c;var x=c.getContext('2d'),d=x.getImageData(0,0,w,32),D=d.data,M={};for(var s in map){var a=hex2(s),b=hex2(map[s]);M[(a[0]<<16)|(a[1]<<8)|a[2]]=b}
 for(var i=0;i<D.length;i+=4){if(!D[i+3])continue;var m=M[(D[i]<<16)|(D[i+1]<<8)|D[i+2]];if(m){D[i]=m[0];D[i+1]=m[1];D[i+2]=m[2]}}x.putImageData(d,0,0);return c}
function zipMap(src,dst){var m={};src.forEach(function(s,i){if(dst&&dst[i])m[s]=dst[i]});return m}
function darker(h,f){var c=hex2(h);return'#'+c.map(function(v){return('0'+Math.round(v*f).toString(16)).slice(-2)}).join('')}
function avStrip(k,av,hat){var img=AVIMG[k];if(!img)return null;var R=AVD.rows,ri=function(n){return R.indexOf(n)};var w=img.width;
 var hairMap=zipMap(AVD.hair_src,AVD.hairs[av.hc]||AVD.hairs.Castanho),cm=AVCL[av.cm]||AVCL.Azul,cd=AVCL[av.cd]||AVCL.Azul;
 var layers=[[ri('skin'),zipMap(AVD.skin_src,AVSK[av.skin]||AVSK.Clara)],[ri(av.eyes==='f'?'eyes_f':'eyes_m'),zipMap(AVD.eye_src,AVD.eyes[av.ec]||AVD.eyes.Castanho)],[ri('roupa'),zipMap(AVD.cloth_src,[cm[0],cd[1],darker(cm[0],.55)])],[ri('hair_'+AVD.hairn[av.hair||0]),hairMap]];
 if(av.beard)layers.push([ri('barba'),hairMap]);if(hat)layers.push([ri('acc_'+hat),null]);
 return mk(w,32,function(x){layers.forEach(function(L){if(L[0]>=0)x.drawImage(avRow(img,L[0],L[1]),0,0)})})}
function avBuild(av,hat,pre,cb){avLoad(function(){AVK.forEach(function(k){var st=avStrip(k,av,hat);if(!st)return;var M=AVD.meta[k],n=M.n,wi=AVIMG[k+'_w'];
  ['s','n','e'].forEach(function(d,di){for(var i=0;i<n;i++){var fi=di*n+i;if(M.w===64){A[pre+k+'_'+d+i]=mk(64,64,function(x){x.drawImage(st,fi*32,0,32,32,16,16,32,32);if(wi)x.drawImage(wi,fi*64,0,64,64,0,0,64,64)});FZ_FOFF[pre+k+'_'+d]=[0,0]}
   else A[pre+k+'_'+d+i]=mk(32,32,function(x){x.drawImage(st,fi*32,0,32,32,0,0,32,32);if(wi&&M.w===32)x.drawImage(wi,fi*32,0,32,32,0,0,32,32)})}})});cb&&cb()})}
function skinApply(){if(!S.skins)S.skins=['','Farm'];if(S.skin===undefined)S.skin='Farm';if(!S.av)S.av=avDefault();SKP='';avBuild(S.av,S.skin,'av_',function(){AVREADY=true;SKP='av_';ICON={}})}
function avIcon(av,hat){var k='avi_'+JSON.stringify(av)+hat;if(ICON[k])return ICON[k];var st=avStrip('fi',av,hat);if(!st)return'';return ICON[k]=mk(32,32,function(x){x.drawImage(st,0,0,32,32,0,0,32,32)}).toDataURL()}
/* editor */
var AVE=null;
function avEditor(first){if(VISIT){toast('Volte para a sua fazenda para mudar o visual.');return}avLoad(function(){AVE={av:JSON.parse(JSON.stringify(S.av||avDefault())),first:first,d:0};var o=$('fzAvatar');if(!o){o=document.createElement('div');o.id='fzAvatar';o.className='fz-ov';root.appendChild(o);o.addEventListener('click',avClick)}o.classList.add('on');avRender()})}
function sw(group,val,label,color,on){return'<button class="fz-sw'+(on?' on':'')+'" data-g="'+group+'" data-v="'+val+'" title="'+label+'"'+(color?' style="background:'+color+'"':'')+'>'+(color?'':label)+'</button>'}
function avRender(){var a=AVE.av,h='<div class="fz-card wide fz-ave"><h2>'+(AVE.first?'Crie seu fazendeiro':'Seu visual')+'</h2><div class="fz-avg"><div class="fz-avp"><canvas id="fzAvC" width="64" height="64"></canvas><div><button class="fz-btn sm ghost" data-g="rot">Girar</button></div></div><div class="fz-avo">';
 h+='<p>Rosto</p><div class="fz-sws">'+sw('eyes','m','Olhos 1',0,a.eyes==='m')+sw('eyes','f','Olhos 2',0,a.eyes==='f')+sw('beard',a.beard?0:1,a.beard?'Tirar barba':'Barba',0,false)+'</div>';
 h+='<p>Cor da pele</p><div class="fz-sws">'+Object.keys(AVSK).map(function(k){return sw('skin',k,k,AVSK[k][0],a.skin===k)}).join('')+'</div>';
 h+='<p>Cabelo</p><div class="fz-sws">'+AVD.hairn.map(function(n,i){return sw('hair',i,'Estilo '+(i+1),0,+a.hair===i)}).join('')+'</div>';
 h+='<p>Cor do cabelo</p><div class="fz-sws">'+Object.keys(AVD.hairs).map(function(k){return sw('hc',k,k,AVD.hairs[k][3],a.hc===k)}).join('')+'</div>';
 h+='<p>Cor dos olhos</p><div class="fz-sws">'+Object.keys(AVD.eyes).map(function(k){return sw('ec',k,k,AVD.eyes[k][1],a.ec===k)}).join('')+'</div>';
 h+='<p>Roupa</p><div class="fz-sws">'+Object.keys(AVCL).map(function(k){return sw('cm',k,k,AVCL[k][0],a.cm===k)}).join('')+'</div>';
 h+='<p>Detalhe da roupa</p><div class="fz-sws">'+Object.keys(AVCL).map(function(k){return sw('cd',k,k,AVCL[k][1],a.cd===k)}).join('')+'</div>';
 h+='<p>Chapéu</p><div class="fz-sws">'+HATS.filter(function(x){return(S.skins||[]).indexOf(x.p)>=0||x.p===''}).map(function(x){return sw('hat',x.p,x.n,0,(S.skin||'')===x.p)}).join('')+'</div><p class="fz-small">Mais chapéus na Loja, aba Visual, e como prêmio ao subir de nível.</p>';
 h+='</div></div><button class="fz-btn" data-g="save">'+(AVE.first?'Pronto, vamos plantar!':'Salvar visual')+'</button>'+(AVE.first?'':' <button class="fz-btn ghost" data-g="close">Cancelar</button>')+'</div>';
 var o_=$('fzAvatar'),sc_=[],oT=o_.scrollTop;o_.querySelectorAll('.fz-ave,.fz-avo,.fz-card').forEach(function(e,i){sc_[i]=e.scrollTop});o_.innerHTML=h;o_.scrollTop=oT;o_.querySelectorAll('.fz-ave,.fz-avo,.fz-card').forEach(function(e,i){if(sc_[i])e.scrollTop=sc_[i]});avPrev()}
var avPT=0;function avPrev(){var c=$('fzAvC');if(!c||!$('fzAvatar').classList.contains('on'))return;var hk_=AVE.hat!==undefined?AVE.hat:S.skin,kk_=JSON.stringify(AVE.av)+'|'+hk_;if(avPrev._k!==kk_){avPrev._k=kk_;avPrev._s=avStrip('fw',AVE.av,hk_)}var st=avPrev._s;var x=c.getContext('2d');x.imageSmoothingEnabled=false;x.clearRect(0,0,64,64);var dirs=[0,2,1,3],di=dirs[AVE.d%4],fi=di*6+Math.floor(Date.now()/120)%6;if(st)x.drawImage(st,fi*32,0,32,32,0,0,64,64);cancelAnimationFrame(avPT);avPT=requestAnimationFrame(avPrev)}
function avClick(e){var b=e.target.closest('[data-g]');if(!b)return;var g=b.dataset.g,v=b.dataset.v,a=AVE.av;
 if(g==='rot'){AVE.d++;return}if(g==='close'){$('fzAvatar').classList.remove('on');return}
 if(g==='save'){S.av=a;if(AVE.hat!==undefined)S.skin=AVE.hat;save();skinApply();$('fzAvatar').classList.remove('on');if(AVE.first){$('fzIntro').classList.add('on')}else toast('Visual salvo!');return}
 if(g==='hair')a.hair=+v;else if(g==='beard')a.beard=+v;else if(g==='hat')AVE.hat=v;else a[g]=v;avRender()}

/* ================= FLIPERAMAS ================= */
var ARC={pega:{n:'Pega-Fruta',d:'Mova a cesta e pegue as frutas. Fuja das frutas estragadas!'},mem:{n:'Memória da Feira',d:'Ache os pares de frutas antes do tempo acabar.'},voo:{n:'Voo do Passarinho',d:'Toque para voar e passe entre as cercas.'},cob:{n:'Minhoca da Horta',d:'Guie a minhoca até os legumes sem bater nela mesma.'}};
var AG=null,AX=null,ARCW=180,ARCH=240;
function arcEl(){var o=$('fzArc');if(o)return o;o=document.createElement('div');o.id='fzArc';o.className='fz-ov';o.innerHTML='<div class="fz-card mini center fz-arcc"><h2 id="fzArcT"></h2><p class="fz-small" id="fzArcD"></p><canvas id="fzArcC" width="180" height="240"></canvas><div class="fz-arcpad" id="fzArcPad"><button data-k="up">▲</button><button data-k="left">◀</button><button data-k="down">▼</button><button data-k="right">▶</button></div><p class="fz-arcs" id="fzArcS"></p><div><button class="btn lar" id="fzArcGo">Jogar</button> <button class="fz-btn ghost" id="fzArcX">Sair</button></div></div>';root.appendChild(o);
 AX=$('fzArcC').getContext('2d');var c=$('fzArcC');
 function pos(e){var r=c.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*ARCW,y:(e.clientY-r.top)/r.height*ARCH}}
 c.addEventListener('pointerdown',function(e){e.preventDefault();if(AG&&AG.down)AG.down(pos(e))});c.addEventListener('pointermove',function(e){if(AG&&AG.move)AG.move(pos(e))});
 $('fzArcPad').addEventListener('pointerdown',function(e){var b=e.target.closest('[data-k]');if(b&&AG&&AG.key)AG.key(b.dataset.k)});
 addEventListener('keydown',function(e){if(!AG||!o.classList.contains('on'))return;var m={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',' ':'up',w:'up',a:'left',s:'down',d:'right',W:'up',A:'left',S:'down',D:'right'}[e.key];if(m){e.preventDefault();AG.key&&AG.key(m)}});
 $('fzArcX').onclick=function(){if(AG)AG.over=true;AG=null;o.classList.remove('on')};$('fzArcGo').onclick=function(){arcStart(o.dataset.g)};return o}
function openArcade(g){var o=arcEl();o.dataset.g=g;$('fzArcT').textContent=ARC[g].n;$('fzArcD').textContent=ARC[g].d;$('fzArcPad').style.display=g==='cob'?'':'none';var best=(S.arcBest||{})[g]||0;$('fzArcS').textContent=best?'Seu recorde: '+best:'Cada ponto vale moedas!';$('fzArcGo').style.display='';o.classList.add('on');AX.fillStyle='#1d2a1a';AX.fillRect(0,0,ARCW,ARCH);AX.fillStyle='#fff';AX.font='bold 14px "Pixelify Sans",sans-serif';AX.textAlign='center';AX.fillText(ARC[g].n,ARCW/2,ARCH/2)}
function arcStart(g){$('fzArcGo').style.display='none';AG=ARCGAMES[g]();AG.g=g;AG.score=0;var last=performance.now();(function L(t){if(!AG||AG.over)return;var dt=Math.min(.05,(t-last)/1000);last=t;AG.step(dt);AG.draw(AX);$('fzArcS').textContent='Pontos: '+AG.score+(AG.time!==undefined?' · '+Math.ceil(AG.time)+'s':'');if(AG.end)return arcEnd();requestAnimationFrame(L)})(last)}
function arcEnd(){var g=AG.g,sc=AG.score;AG.over=true;S.arcBest=S.arcBest||{};var rec=sc>(S.arcBest[g]||0);if(rec)S.arcBest[g]=sc;var td=today();if(!S.arcDay||S.arcDay.d!==td)S.arcDay={d:td,c:0};var coins=Math.min(Math.max(0,250-S.arcDay.c),Math.round(sc*2));S.arcDay.c+=coins;if(coins)gain(Math.max(1,Math.round(sc/5)),coins);mprog('arcade');save();
 $('fzArcS').textContent='Fim! '+sc+' pontos'+(rec?' (recorde!)':'')+' · +'+coins+' moedas'+(S.arcDay.c>=250?' (limite de moedas de hoje atingido)':'');$('fzArcGo').style.display='';$('fzArcGo').textContent='Jogar de novo';AG=null}
function fruitIc(i){var ks=['laranja','maca','banana','morango','uva','melancia','abacaxi','cenoura','tomate','milho'];var k=ks[i%ks.length];return A['r_'+k]||SP['i_'+k]||A.r_cenoura}
var ARCGAMES={
 pega:function(){var G={x:90,items:[],t:0,time:45,lives:3};G.move=function(p){G.x=p.x};G.down=G.move;G.key=function(k){if(k==='left')G.x-=20;if(k==='right')G.x+=20};
  G.step=function(dt){G.time-=dt;G.t-=dt;if(G.t<0){G.t=Math.max(.35,.9-(45-G.time)*.012);G.items.push({x:12+Math.random()*156,y:-10,v:50+(45-G.time)*2.2+Math.random()*30,bad:Math.random()<.22,f:Math.floor(Math.random()*10)})}
   G.items=G.items.filter(function(it){it.y+=it.v*dt;if(it.y>205&&it.y<222&&Math.abs(it.x-G.x)<20){if(it.bad){G.lives--;SFX.bad()}else{G.score++;beep(880,.04)}return false}return it.y<250});if(G.time<=0||G.lives<=0)G.end=true};
  G.draw=function(x){x.fillStyle='#bfe6f7';x.fillRect(0,0,ARCW,ARCH);x.fillStyle='#79bf56';x.fillRect(0,222,ARCW,18);x.imageSmoothingEnabled=false;G.items.forEach(function(it){var im=fruitIc(it.f);if(it.bad){x.fillStyle='#5a4a2a';x.fillRect(it.x-7,it.y-7,14,14);x.fillStyle='#2a2a12';x.fillRect(it.x-3,it.y-3,3,3);x.fillRect(it.x+2,it.y+1,2,2)}else if(im)x.drawImage(im,it.x-8,it.y-8,16,16)});
   x.fillStyle='#8a5a2a';x.fillRect(G.x-20,208,40,12);x.fillStyle='#b07a3a';x.fillRect(G.x-18,210,36,3);x.fillStyle='#e8343a';for(var i=0;i<G.lives;i++)x.fillRect(6+i*10,6,7,7)};return G},
 mem:function(){var ids=[0,1,2,3,4,5,6,7];var deck=ids.concat(ids).sort(function(){return Math.random()-.5}).map(function(f){return{f:f,up:false,ok:false}});var G={c:deck,sel:[],time:60,wait:0};
  G.down=function(p){if(G.wait>0)return;var i=Math.floor(p.x/45),j=Math.floor((p.y-20)/50);if(i<0||i>3||j<0||j>3)return;var cd=G.c[j*4+i];if(cd.up||cd.ok)return;cd.up=true;G.sel.push(cd);beep(700,.03);if(G.sel.length===2){if(G.sel[0].f===G.sel[1].f){G.sel.forEach(function(c){c.ok=true});G.score+=10;G.sel=[];SFX.coin()}else G.wait=.7}};
  G.step=function(dt){G.time-=dt;if(G.wait>0){G.wait-=dt;if(G.wait<=0){G.sel.forEach(function(c){c.up=false});G.sel=[]}}if(G.c.every(function(c){return c.ok})){G.score+=Math.ceil(G.time);G.end=true}if(G.time<=0)G.end=true};
  G.draw=function(x){x.fillStyle='#2a4a2a';x.fillRect(0,0,ARCW,ARCH);x.imageSmoothingEnabled=false;G.c.forEach(function(c,k){var i=k%4,j=(k/4)|0,cx=i*45+3,cy=20+j*50;x.fillStyle=c.ok?'#8fd14f':c.up?'#fffaf0':'#d8a050';x.fillRect(cx,cy,39,44);x.fillStyle='#3b2412';x.fillRect(cx,cy+42,39,2);if(c.up||c.ok){var im=fruitIc(c.f);if(im)x.drawImage(im,cx+7,cy+10,24,24)}else{x.fillStyle='#b07a3a';x.fillRect(cx+15,cy+18,9,9)}})};return G},
 voo:function(){var G={y:110,v:0,pipes:[],t:0,started:false};G.down=function(){G.v=-140;G.started=true;beep(600,.03)};G.key=function(k){if(k==='up')G.down()};
  G.step=function(dt){if(!G.started)return;G.v+=380*dt;G.y+=G.v*dt;G.t-=dt;if(G.t<0){G.t=1.6;var gap=70,gy=40+Math.random()*(ARCH-80-gap);G.pipes.push({x:ARCW+10,g:gy,gap:gap,ok:false})}
   G.pipes.forEach(function(p){p.x-=70*dt;if(!p.ok&&p.x<40){p.ok=true;G.score++;beep(900,.04)}if(p.x<52&&p.x>18&&(G.y-6<p.g||G.y+6>p.g+p.gap))G.end=true});G.pipes=G.pipes.filter(function(p){return p.x>-30});if(G.y>ARCH-14||G.y<0)G.end=true};
  G.draw=function(x){x.fillStyle='#9fd6f2';x.fillRect(0,0,ARCW,ARCH);x.fillStyle='#79bf56';x.fillRect(0,ARCH-12,ARCW,12);G.pipes.forEach(function(p){x.fillStyle='#8a5a2a';x.fillRect(p.x,0,18,p.g);x.fillRect(p.x,p.g+p.gap,18,ARCH);x.fillStyle='#b07a3a';x.fillRect(p.x+3,0,4,p.g);x.fillRect(p.x+3,p.g+p.gap,4,ARCH)});
   var im=A['crowf'+(Math.floor(Date.now()/90)%5)]||A.crow;x.imageSmoothingEnabled=false;if(im){x.save();x.translate(40,G.y);x.scale(-1,1);x.drawImage(im,-im.width/2,-im.height/2);x.restore()}else{x.fillStyle='#333';x.fillRect(34,G.y-5,12,10)}
   if(!G.started){x.fillStyle='#fff';x.font='bold 12px "Pixelify Sans",sans-serif';x.textAlign='center';x.fillText('Toque para voar',ARCW/2,60)}};return G},
 cob:function(){var N=12,cs=15,G={s:[[6,6],[5,6],[4,6]],d:[1,0],nd:[1,0],t:0,f:null,fi:0};function food(){do{G.f=[Math.floor(Math.random()*N),Math.floor(Math.random()*N)];}while(G.s.some(function(p){return p[0]===G.f[0]&&p[1]===G.f[1]}));G.fi=Math.floor(Math.random()*10)}food();
  G.key=function(k){var m={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[k];if(m&&!(m[0]===-G.d[0]&&m[1]===-G.d[1]))G.nd=m};
  G.down=function(p){var hx=G.s[0][0]*cs+cs/2,hy=30+G.s[0][1]*cs+cs/2,dx=p.x-hx,dy=p.y-hy;if(Math.abs(dx)>Math.abs(dy))G.key(dx>0?'right':'left');else G.key(dy>0?'down':'up')};
  G.step=function(dt){G.t+=dt;var sp=Math.max(.08,.2-G.score*.006);if(G.t<sp)return;G.t=0;G.d=G.nd;var h=[G.s[0][0]+G.d[0],G.s[0][1]+G.d[1]];if(h[0]<0||h[1]<0||h[0]>=N||h[1]>=N||G.s.some(function(p){return p[0]===h[0]&&p[1]===h[1]})){G.end=true;return}G.s.unshift(h);if(h[0]===G.f[0]&&h[1]===G.f[1]){G.score++;SFX.coin();food()}else G.s.pop()};
  G.draw=function(x){x.fillStyle='#5a3a1e';x.fillRect(0,0,ARCW,ARCH);x.fillStyle='#7a4f2a';x.fillRect(0,30,N*cs,N*cs);x.imageSmoothingEnabled=false;var im=fruitIc(G.fi);if(im)x.drawImage(im,G.f[0]*cs,30+G.f[1]*cs,cs,cs);G.s.forEach(function(p,i){x.fillStyle=i?'#f0a0b0':'#e07a90';x.fillRect(p[0]*cs+1,30+p[1]*cs+1,cs-2,cs-2)});x.fillStyle='#fff';x.fillRect(G.s[0][0]*cs+4,30+G.s[0][1]*cs+4,2,2)};return G}};

/* ================= VISITAR FAZENDAS ================= */
var PUBK=['era','lv','size','crops','till','animals','trees','mach','place','pets','av','skin','v','pens','cut','house','casa','housePos','roof','tsl','spr','cx','cxN','cercaH','siloLv','cocho','vagSig','mont'];
function pubSave(st){var o={};PUBK.forEach(function(k){if(st[k]!==undefined)o[k]=JSON.parse(JSON.stringify(st[k]))});o.inv={};o.seeds={};o.orders=[];o.deco=[];return o}
function neighbors(cb){if(!API||(AUTH&&AUTH.local)){var L=[];try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k.indexOf('fz-save-')===0&&k!=='fz-save-'+(AUTH&&AUTH.u)){var s=JSON.parse(localStorage.getItem(k));L.push({u:k.slice(8),lv:s.lv||1})}}}catch(e){}cb({ok:true,lista:L});return}
 api({act:'vizinhos',usuario:AUTH.u,token:AUTH.tok}).then(cb).catch(function(){cb({ok:false,erro:'Sem conexão.'})})}
function fetchFarm(u,cb){if(!API||(AUTH&&AUTH.local)){try{var s=JSON.parse(localStorage.getItem('fz-save-'+u));cb(s?{ok:true,usuario:u,save:JSON.stringify(pubSave(s))}:{ok:false,erro:'Fazenda não encontrada.'})}catch(e){cb({ok:false,erro:'Fazenda não encontrada.'})}return}
 api({act:'visitar',usuario:AUTH.u,token:AUTH.tok,alvo:u}).then(cb).catch(function(){cb({ok:false,erro:'Sem conexão.'})})}
function startVisit(u){saveFlush();fetchFarm(u,function(j){try{if(!j.ok){toast(j.erro||'Não deu para abrir essa fazenda.');return}var st;try{st=pubSave(sanSave(JSON.parse(j.save||'{}')));st.lv=Math.max(1,Math.min(99,Math.floor(+st.lv||1)))}catch(e){toast('Fazenda indisponível.');return}if(st.era!=null&&st.era!==FZ_ERA){toast('Essa fazenda ainda não começou do zero na nova temporada. Volte quando o dono entrar de novo!',3800);return}
  st.place=st.place||[];st.pets=st.pets||[];st.animals=st.animals||[];st.trees=st.trees||[];st.mach=st.mach||[];st.crops=st.crops||{};st.till=st.till||{};st.size=st.size||0;
  if(SCENE==='casa')exitHouse();closePanel();MODE=null;GHOST=null;SEL=null;decoBar();VISIT={u:j.usuario||u,S:st,own:VISIT?VISIT.own:S};S=Object.assign(fresh(),st);S.coins=0;S.house=S.house||{lv:1};S.pens=S.pens||{};S.cut=S.cut||{};rebuildOcc();rebuildPens();rebuildNat();rebuildHouse();F.q=[];F.t=null;
  var av=st.av||avDefault();avBuild(av,st.skin||'','vv_',function(){});root.classList.add('fz-visiting');var b=$('fzVisit');if(!b){b=document.createElement('div');b.id='fzVisit';b.className='fz-visit';root.appendChild(b)}b.innerHTML='<span>Visitando a fazenda de <b>'+esc(VISIT.u)+'</b> · nível '+(st.lv||1)+'</span><button class="fz-btn sm" id="fzVisitBack">Voltar para casa</button>';b.style.display='flex';$('fzVisitBack').onclick=endVisit;
  var z=fieldSize();centerOn((FIELD.x+z[0]/2)*TS,(FIELD.y+z[1]/2)*TS);hud();if((st.lv||1)>=4&&riq(st)<4)toast('A fazenda de '+esc(VISIT.u)+' ainda não chegou completa no servidor. Quando o dono abrir o jogo, ela é enviada sozinha.',5000);else toast('Você está só olhando: nada nesta fazenda pode ser mudado.',3500)}catch(e){try{console.error(e)}catch(_){}if(VISIT){try{endVisit()}catch(e2){visSocorro()}}toast('Essa fazenda tem um progresso antigo que não abriu. Você continua na sua.',4000)}})}
function endVisit(){if(!VISIT)return;if(SCENE==='casa')exitHouse();if(XSC[SCENE])xExit(true);S=VISIT.own;VISIT=null;rebuildOcc();rebuildPens();rebuildNat();rebuildHouse();root.classList.remove('fz-visiting');$('fzVisit').style.display='none';F.q=[];F.t=null;hud();renderSeeds()}
function sanSave(o,d){d=d||0;if(d>8)return null;if(typeof o==='string')return o.replace(/[<>"'`\\]/g,'').slice(0,80);if(typeof o==='number')return isFinite(o)?o:0;if(typeof o==='boolean'||o==null)return o;if(Array.isArray(o))return o.slice(0,2000).map(function(x){return sanSave(x,d+1)});if(typeof o==='object'){var r={},n=0;for(var k in o){if(!Object.prototype.hasOwnProperty.call(o,k)||k==='__proto__'||k==='constructor'||k==='prototype')continue;if(++n>4000)break;r[sanSave(k,d+1)]=sanSave(o[k],d+1)}return r}return null}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function renderVisitPanel(){var T=$('fzPTitle');T.textContent='Visitar fazendas';$('fzBody').innerHTML='<p class="fz-p">Veja como outros jogadores decoraram suas fazendas. Na visita você só olha: nada pode ser mudado.</p><form class="fz-vsearch" id="fzVS"><input id="fzVU" placeholder="Nome de usuário" autocapitalize="none" maxlength="20"><button class="fz-btn sm">Visitar</button></form><ul class="fz-list" id="fzVL"><li><span>Carregando vizinhos...</span></li></ul>';
 $('fzVS').onsubmit=function(e){e.preventDefault();var u=normU($('fzVU').value);if(u)startVisit(u)};
 neighbors(function(j){var el=$('fzVL');if(!el)return;if(!j.ok){el.innerHTML='<li><span>'+(j.erro||'Não deu para carregar.')+'</span></li>';return}if(!j.lista.length){el.innerHTML='<li><span>Ainda não há outras fazendas por aqui.</span></li>';return}
  el.innerHTML=j.lista.map(function(v){return'<li><span><b>'+esc(v.u)+'</b><small>Nível '+(Math.floor(+v.lv)||1)+'</small></span><button class="fz-btn sm" data-v="'+esc(v.u)+'">Visitar</button></li>'}).join('');el.querySelectorAll('[data-v]').forEach(function(b){b.onclick=function(){startVisit(b.dataset.v)}})})}

/* ---- complementos ---- */
var CATF='luz',PNEW={t:'dog',v:0};
SP.i_coin=mk(16,16,function(x){blob(x,8,8,5,5,'#f6c445','#ffe58a','#c98a1a',C.o,'#fff6c0');rc(x,7,5,2,6,'#c98a1a')});
SP.i_cupom=mk(16,16,function(x){rc(x,1,4,14,9,'#e8343a');rc(x,1,4,14,1,C.o);rc(x,1,12,14,1,C.o);rc(x,0,5,1,7,C.o);rc(x,15,5,1,7,C.o);rc(x,3,6,10,5,'#fff6e8');rc(x,5,8,6,1,'#e8343a')});
function rwChip(r){var src=r.hat!==undefined?avIcon(S.av||avDefault(),r.hat):r.ic?ic(r.ic):'';return'<span class="fz-rw">'+(src?'<img src="'+src+'" alt="">':'')+r.t+'</span>'}
function petHit(w){var L=S.pets||[];for(var i=L.length-1;i>=0;i--){var r=L[i]._r;if(r&&w.x>=r.x&&w.x<r.x+r.w&&w.y>=r.y&&w.y<r.y+r.h)return L[i]}return null}
function petTap(p){p.heart=now()+1600;SFX.harvest&&beep(1046,.05);toast((p.n||'Seu pet')+' adorou o carinho!');if(!S.petDay||S.petDay!==today()+p.n){S.petDay=today()+p.n;gain(2,0,p.x,p.y-20)}curPet=S.pets.indexOf(p);setTimeout(function(){openPanel('pet')},600)}
var curPet=0;
function penLabels(){if(!AOK)return;for(var k in PENS){var P=PENS[k],lx=(P.gate[0]+1)*TS,ly=P.gate[1]*TS-2,lt=P.n,n=S.animals.filter(function(a){return a.k===k}).length;lt+=' '+n+'/'+ANIMALS[k].max;X.font='bold 6px Montserrat,sans-serif';var lw=mtw(lt)+8;X.fillStyle='rgba(59,36,18,.85)';X.fillRect(lx-lw/2,ly-5,lw,9);X.fillStyle='#fbeccc';X.textAlign='center';X.fillText(lt,lx,ly+2)}}
function migrate(){S.place=S.place||[];S.dinv=S.dinv||{};S.pets=S.pets||[];if(S.deco&&S.deco.length){S.deco.forEach(function(d){if(d==='cachorro')S.pets.push({t:'cat',v:0,n:'Pipoca'});else{var m={espantalho:'sc0',bandeira:'flag',placa:'sign',totem:'totem',canteiro:'flower0',banco:'hay1'}[d];if(m)S.dinv[m]=(S.dinv[m]||0)+1}});S.deco=[]}
 S.animals.forEach(function(a){var tx=Math.floor(a.x/TS),ty=Math.floor(a.y/TS);if(!inPen(tx,ty,a.k)){var sp=penSpot(a.k);a.x=sp.x;a.y=sp.y;a.tx=undefined}});
 S.mach=S.mach.filter(function(m){return MACH[m.k]});var usM={};S.mach.forEach(function(m){if(!(m.s>=0&&m.s<MACH_SLOTS.length)||usM[m.s])m.s=-1;else usM[m.s]=1});S.mach.forEach(function(m){if(m.s<0){var q=0;while(usM[q])q++;m.s=q;usM[q]=1}});if(!S.skins||S.skins.some(function(x){return/^k\d_$/.test(x)}))S.skins=['','Farm'];if(S.skin&&/^k\d_$/.test(S.skin))S.skin='Farm'}
function renderMore(){var h='',T=$('fzPTitle');
 if(panel==='decos'){T.textContent='Minhas decorações';var ks=Object.keys(S.dinv||{}).filter(function(k){return S.dinv[k]>0&&CATK[k]});if(!ks.length)h='<p class="fz-empty">Nenhuma decoração guardada. Compre na Loja, aba Decoração.</p>';else{h='<ul class="fz-list">';ks.forEach(function(k){h+=line(catIcon(CATK[k]),CATK[k].n+' ×'+S.dinv[k],'','<button class="fz-btn sm" data-a="dplace" data-k="'+k+'">Colocar</button>')});h+='</ul>'}}
 if(panel==='petnew'){var pc=PETP[PNEW.t];T.textContent='Adotar '+PETS_N[PNEW.t].toLowerCase();h='<p class="fz-p">Escolha a pelagem:</p><div class="fz-sws pets">'+PETV[PNEW.t].map(function(kk,i){return'<button class="fz-sw pet'+(PNEW.v===i?' on':'')+'" data-a="petv" data-v="'+i+'"><img src="'+ic(kk+'s0')+'" alt=""></button>'}).join('')+'</div><label class="fz-pn">Nome<input id="fzPetN" maxlength="14" placeholder="'+(PNEW.t==='dog'?'Ex.: Thor':'Ex.: Mimi')+'"></label><button class="fz-btn wide" data-a="petok" '+(S.coins<pc.c?'disabled':'')+'>Adotar por '+pc.c+' moedas</button>'}
 if(panel==='pen')h=renderPen();if(panel==='anim')h=renderAnim();if(panel==='casa'){h=renderCasa();if(SCENE==='casa'){h+='<p class="fz-p"><b>Piso</b></p><div class="fz-sws pets fz-cxs">'+cxLista('fl')+'</div><p class="fz-p"><b>Parede</b></p><div class="fz-sws pets fz-cxs">'+cxLista('wl')+'</div>';h=h.replace('data-a="enter">Entrar em casa','data-a="close">Continuar em casa')}}
 if(panel==='petfur'){var pq=S.pets[curPet];if(pq){$('fzPTitle').textContent='Pelagem de '+(pq.n||'');h='<div class="fz-sws pets">'+PETV[pq.t].map(function(kk,i){return'<button class="fz-sw pet'+(pq.v===i?' on':'')+'" data-a="petfv" data-v="'+i+'"><img src="'+ic(kk+'s0')+'" alt=""></button>'}).join('')+'</div>'}}
 if(panel==='pet'){var p=S.pets[curPet];if(!p){closePanel();return}T.textContent='Nome do pet';h='<p class="fz-p" style="text-align:center"><img src="'+ic(PETV[p.t][p.v]+'s0')+'" alt="" style="width:64px;image-rendering:pixelated"></p><label class="fz-pn">Mudar o nome<input id="fzPetN" maxlength="14" value="'+esc(p.n||'')+'"></label><button class="fz-btn wide" data-a="petren" data-i="'+curPet+'">Salvar nome</button>'}
 $('fzBody').innerHTML=h;$('fzPCoins').textContent=fmtMoeda(S.coins);$('fzBody').querySelectorAll('[data-a]').forEach(function(b){b.onclick=function(){doAction(b.dataset)}})}

/* ================= CERCADOS COMPRÁVEIS ================= */
var PENC={galinha:{c:300,lv:2,t:1800},pato:{c:600,lv:3,t:3600},ovelha:{c:1200,lv:5,t:7200},vaca:{c:1800,lv:6,t:10800},cabra:{c:2200,lv:7,t:14400},porco:{c:3000,lv:9,t:21600}};
var ANV=FZ_CAT.anv||{},ANVN={galinha:['Branca','Preta','Pintada','Loira','Vermelha','Rosa','Verde','Galáctica'],pato:['Selvagem','Branco','Branquinho','Amarelo','Preto','Pata'],vaca:['Malhada marrom','Malhada preta','Loira','Rosa','Peluda marrom','Peluda preta'],ovelha:['Branca','Creme','Carneiro','Carneiro creme'],cabra:['Loira','Marrom','Preta','Rosa'],porco:['Rosado','Enlameado']};
var PENB={},PENOBJ=[];
function pensOf(){return(VISIT?VISIT.S:S).pens||{}}
function penState(k){var p=pensOf()[k];if(!p)return'none';if(p.st==='obra'&&now()>=p.e)return'ok';return p.st}
function penMax(k){return ANIMALS[k].max+((S.house&&S.house.lv)||1)-1}
function rebuildPens(){PENB={};PENOBJ=[];var ps=pensOf();for(var k in PENS){var st=penState(k);if(st!=='ok')continue;var P=PENS[k],px=P.x-1,py=P.y-1,pw=P.w+1,ph=P.h+1,gx=P.gate[0];
  function fc(x,y,n){PENOBJ.push({n:n,x:x*TS,y:y*TS,w:16,h:16,f:1});PENB[x+','+y]=1}
  for(var x=px+1;x<px+pw;x++){if(x!==gx&&x!==gx+1)fc(x,py,'fH');fc(x,py+ph,'fH')}
  for(var y=py+1;y<py+ph;y++){fc(px,y,'fV');fc(px+pw,y,'fVR')}fc(px,py,'fTL');fc(px+pw,py,'fTR');fc(px,py+ph,'fL');fc(px+pw,py+ph,'fR');
  PENOBJ.push({n:'dc63',x:(P.x+1)*TS+8-16,y:(P.y+P.h)*TS-12,w:32,h:12});PENB[(P.x+1)+','+(P.y+P.h-1)]=1;PENB[(P.x+2)+','+(P.y+P.h-1)]=1;
  if(k==='galinha'){PENOBJ.push({n:'coop',x:(P.x+6)*TS+8-17,y:(P.y+2)*TS-42,w:34,h:42,c:'coop'});PENB[(P.x+6)+','+(P.y+1)]=1;PENB[(P.x+5)+','+(P.y+1)]=1;PENB[(P.x+7)+','+(P.y+1)]=1}
  if(k==='vaca'||k==='ovelha')PENOBJ.push({n:k==='vaca'?'hay':'hay1',x:(P.x+6)*TS,y:(P.y+1)*TS,w:16,h:16})}}
function penLabels(){if(!AOK)return;for(var k in PENS){var P=PENS[k],st=penState(k),lx=(P.gate[0]+1)*TS,ly=P.gate[1]*TS-2,lt;
  if(st==='ok')lt=P.n+' '+(VISIT?VISIT.S:S).animals.filter(function(a){return a.k===k}).length+'/'+penMax(k);else if(st==='obra')lt='Obra: '+fmt((pensOf()[k].e-now())/1000);else lt=VISIT?'Terreno vazio':'Construir '+P.n.toLowerCase()+' · '+PENC[k].c;
  if(st!=='ok'){X.setLineDash([3,3]);X.strokeStyle='rgba(255,250,220,.55)';X.lineWidth=1;X.strokeRect((P.x-1)*TS+.5,(P.y-1)*TS+.5,(P.w+2)*TS-1,(P.h+2)*TS-1);X.setLineDash([])}
  if(st==='obra'&&A.obra){var ob=A.obra;X.drawImage(ob,Math.round((P.x+P.w/2)*TS-ob.width/2),Math.round((P.y+P.h/2)*TS-ob.height/2));var pr=1-(pensOf()[k].e-now())/(PENC[k].t*1000);X.fillStyle='#3b2412';X.fillRect((P.x+P.w/2)*TS-20,(P.y+P.h/2)*TS+16,40,4);X.fillStyle='#f6c445';X.fillRect((P.x+P.w/2)*TS-19,(P.y+P.h/2)*TS+17,38*Math.max(0,Math.min(1,pr)),2)}
  X.font='bold 6px Montserrat,sans-serif';var lw=mtw(lt)+8;X.fillStyle=st==='ok'?'rgba(59,36,18,.85)':'rgba(120,70,20,.92)';X.fillRect(lx-lw/2,ly-5,lw,9);X.fillStyle='#fbeccc';X.textAlign='center';X.fillText(lt,lx,ly+2)}}
function animIm(a,fr,mv){var v=a.v||0,im=A['an_'+a.k+v+(mv?'w':'i')+fr];if(im)return im;var BIG={vaca:'cow',ovelha:'sheep',cabra:'goat',porco:'pig'}[a.k];return a.k==='galinha'?A[(mv?'chk':'chki')+fr]:a.k==='pato'?A['duckw'+fr]:A[BIG+(mv?fr:0)]}
function animIcon(k,v){var im=A['an_'+k+(v||0)+'i0'];return im?ic('an_'+k+(v||0)+'i0'):ic(ANIMALS[k].sp)}
var curPen='galinha',curAn=0;
function openPen(k){curPen=k;openPanel('pen')}
function animStatus(a){var t=now(),D=ANIMALS[a.k];if(a.r&&t>=a.r)return['pronto','Tem '+ITEMS[D.out].n.toLowerCase()+' para coletar'];if(a.r)return['espera',ITEMS[D.out].n+' em '+fmt((a.r-t)/1000)];return['fome','Com fome · ração '+D.feed+' moedas']}
function renderPen(){var k=curPen,P=PENS[k],D=ANIMALS[k],C2=PENC[k],st=penState(k),T=$('fzPTitle'),h='';T.textContent=P.n;
 if(st==='none'){h='<p class="fz-p">Construa o '+P.n.toLowerCase()+' para criar '+D.n.toLowerCase()+'s. Depois de pronto, você compra os bichos separados.</p><ul class="fz-list">'+line(animIcon(k,0),P.n,'Obra de '+fmt(C2.t)+(S.lv<C2.lv?' · libera no nível '+C2.lv:''),S.lv<C2.lv?'<em>Nível '+C2.lv+'</em>':'<button class="fz-btn sm" data-a="penbuild" '+(S.coins<C2.c?'disabled':'')+'>'+C2.c+' moedas</button>')+'</ul>'}
 else if(st==='obra'){var left=(S.pens[k].e-now())/1000;h='<p class="fz-p" style="text-align:center"><b>Em obra</b><br>Fica pronto em '+fmt(left)+'. Pode continuar jogando, a obra anda sozinha.</p>'}
 else{var L=S.animals.filter(function(a){return a.k===k}),hungry=L.filter(function(a){return!a.r}),ready=L.filter(function(a){return a.r&&now()>=a.r});
  h='<div class="fz-penbar"><span>'+L.length+'/'+penMax(k)+' '+D.n.toLowerCase()+'s</span><button class="fz-btn sm" data-a="penfeed" '+(!hungry.length||S.coins<hungry.length*D.feed?'disabled':'')+'>Alimentar todos'+(hungry.length?' · '+hungry.length*D.feed:'')+'</button></div>'+(ready.length?'<p class="fz-p small fz-penhint">'+ready.length+' com '+ITEMS[D.out].n.toLowerCase()+' pronto. Vá até o cercado e toque em cada bicho para pegar.</p>':'')+'<ul class="fz-list">';
  L.forEach(function(a){var i=S.animals.indexOf(a),s2=animStatus(a);h+=line(animIcon(k,a.v),esc(a.n||D.n),s2[1],'<span class="fz-bb">'+(s2[0]==='fome'?'<button class="fz-btn sm" data-a="anfeed" data-i="'+i+'" '+(S.coins<D.feed?'disabled':'')+'>Alimentar</button>':s2[0]==='pronto'?'<em>Toque nele no cercado</em>':'')+'<button class="fz-btn sm ghost" data-a="anedit" data-i="'+i+'">Nome e visual</button></span>')});
  h+='</ul>'+(L.length<penMax(k)?'<button class="fz-btn wide" data-a="animal" data-k="'+k+'" '+(S.coins<D.c||S.lv<D.lv?'disabled':'')+'>'+(S.lv<D.lv?'Bicho libera no nível '+D.lv:'Comprar '+D.n.toLowerCase()+' · '+D.c+' moedas')+'</button>':'<p class="fz-p small" style="text-align:center">Cercado cheio. Melhorar a casa aumenta o espaço dos cercados.</p>')}
 return h}
function renderAnim(){var a=S.animals[curAn],T=$('fzPTitle');if(!a){closePanel();return''}var D=ANIMALS[a.k],n=ANV[a.k]||1;T.textContent=a.n||D.n;
 var h='<label class="fz-pn">Nome<input id="fzAnN" maxlength="14" value="'+esc(a.n||'')+'"></label><p class="fz-p"><b>Aparência</b></p><div class="fz-sws pets">';
 for(var v=0;v<n;v++)h+='<button class="fz-sw pet'+((a.v||0)===v?' on':'')+'" data-a="anv" data-v="'+v+'" title="'+(ANVN[a.k][v]||'')+'"><img src="'+animIcon(a.k,v)+'" alt=""></button>';
 return h+'</div><button class="fz-btn wide" data-a="ansave">Salvar</button><button class="fz-btn ghost wide" data-a="backpen" style="margin-top:6px">Voltar ao cercado</button>'}

/* ================= ÁRVORES E CAPIM NATURAIS ================= */
var NAT=FZ_MAP.nat||[],NATB={};
function natCut(n){var c=(VISIT?VISIT.S:S).cut||{};return!!c[n[2]+','+n[3]]}
var GXK=['tallgrass','g_tall','g_tall2','g_fern','tallgrass','g_fern2'];
function gramaExtra(){return;if(NAT._gx)return;NAT._gx=1;var tem={};NAT.forEach(function(n){tem[n[2]+','+n[3]]=1});var fx0=FIELD.x-2,fx1=FIELD.x+FIELD.w+3,fy0=FIELD.y-2,fy1=FIELD.y+FIELD.h+2;
 for(var y=1;y<MH-1;y++)for(var x=1;x<MW-1;x++){if(terr(x,y)!=='g'||tem[x+','+y])continue;if(x>=fx0&&x<=fx1&&y>=fy0&&y<=fy1)continue;var ok=true;for(var dy=-1;dy<=1&&ok;dy++)for(var dx=-1;dx<=1;dx++){var tt=terr(x+dx,y+dy);if(tt!=='g'){ok=false;break}}if(!ok)continue;
  var h=((x*73856093)^(y*19349663))>>>0,r=((h*1103515245+12345)>>>0)/4294967296;if(r>.24)continue;if(STATIC.some(function(o){return x*TS+8>=o.x-2&&x*TS+8<=o.x+(o.w||16)+2&&y*TS+8>=o.y-4&&y*TS+8<=o.y+(o.h||16)+2}))continue;
  var r2=((h*22695477+1)>>>0)/4294967296;NAT.push(['g',GXK[Math.floor(r2*GXK.length)],x,y,Math.round(r2*8-4),Math.round(((h>>>8)%5)-2)])}}
function gramaBloq(n){var k=n[2]+','+n[3];return!!((typeof cxTile!=='undefined'&&cxTile(n[2],n[3]))||OCC[k]||PENB[k]||HOUSEB[k]||(typeof SCENB!=='undefined'&&SCENB[k])||(WALK0[n[3]]&&WALK0[n[3]].charAt(n[2])==='#'))}
function rebuildNat(){gramaExtra();NATB={};NAT.forEach(function(n){if(n[0]==='t'&&!natCut(n))NATB[n[2]+','+n[3]]=1})}
function natAt(tx,ty,kind){for(var i=0;i<NAT.length;i++){var n=NAT[i];if(n[0]!==kind||natCut(n))continue;if(kind==='t'){if(Math.abs(n[2]-tx)<=1&&ty<=n[3]&&ty>=n[3]-3&&(n[2]===tx||ty<n[3]))return n}else if(n[2]===tx&&n[3]===ty)return n}return null}
var TREE_COST=25;
function cutTree(n){if(S.coins<TREE_COST){toast('Cortar uma árvore custa '+TREE_COST+' moedas.');return}var st=nearFree(n[2],n[3]+1);enqueue(st[0],st[1],function(){if(natCut(n)||S.coins<TREE_COST)return;if(!useEn(ECOST.arvore,'cortar a árvore'))return;S.coins-=TREE_COST;F.dir=n[3]<st[1]?'up':'side';F.flip=n[2]<st[0];F.anim={k:'fx',t:0,d:600};beep(220,.06,'square',.05);setTimeout(function(){F.anim={k:'fx',t:0,d:600};beep(200,.06,'square',.05);shake(.12)},620);
  setTimeout(function(){S.cut=S.cut||{};S.cut[n[2]+','+n[3]]=1;rebuildNat();add('madeira',3);gain(4,0,n[2]*TS+8,n[3]*TS-6,'i_madeira');for(var i=0;i<14;i++)parts.push({x:n[2]*TS+8,y:n[3]*TS,vx:(Math.random()-.5)*80,vy:-Math.random()*90,c:i%2?'#5a8a2a':'#8a5a2a',a:1});mprog('cortar');toast('+3 madeiras! Madeira serve para as obras da casa.');save();hud()},1220)})}
function cutGrass(n){enqueue(n[2],n[3],function(){if(natCut(n))return;if(!useEn(ECOST.capim,'cortar capim'))return;F.anim={k:'fs',t:0,d:450};beep(700,.03,'triangle',.04);setTimeout(function(){S.cut=S.cut||{};S.cut[n[2]+','+n[3]]=1;gain(1,0);for(var i=0;i<8;i++)parts.push({x:n[2]*TS+8,y:n[3]*TS+10,vx:(Math.random()-.5)*60,vy:-Math.random()*60,c:'#6fbf3a',a:.8});
  if(Math.random()<.14){var ks=Object.keys(CROPS).filter(function(k){return CROPS[k].lv<=S.lv}),k=ks[Math.floor(Math.random()*ks.length)];S.seeds[k]=(S.seeds[k]||0)+1;toast('Achou 1 semente de '+CROPS[k].n.toLowerCase()+' no capim!');renderSeeds()}mprog('capim');save()},380)},8,12)}

/* ================= MENU FLUTUANTE (pet, árvore) ================= */
function popMenu(wx,wy,title,btns){var p=$('fzPop');if(!p){p=document.createElement('div');p.id='fzPop';p.className='fz-pop';root.appendChild(p);p.addEventListener('click',function(e){var b=e.target.closest('[data-p]');if(!b)return;var f=POPF[+b.dataset.p];popClose();if(f)f()})}
 POPF=btns.map(function(b){return b[1]});p.innerHTML='<b>'+title+'</b>'+btns.map(function(b,i){return'<button class="fz-btn sm'+(i?' ghost':'')+'" data-p="'+i+'">'+b[0]+'</button>'}).join('');
 var R=root.getBoundingClientRect(),sx=(wx-cam.x)*cam.z,sy=(wy-cam.y)*cam.z;p.style.display='flex';var pw=p.offsetWidth,ph=p.offsetHeight;p.style.left=Math.max(8,Math.min(R.width-pw-8,sx-pw/2))+'px';p.style.top=Math.max(60,Math.min(R.height-ph-90,sy-ph-14))+'px'}
var POPF=[];function popClose(){var p=$('fzPop');if(p)p.style.display='none'}
function petMenu(p){popMenu(p.x,p.y-18,esc(p.n||PETS_N[p.t]),[['Fazer carinho',function(){petPet(p)}],['Mudar nome',function(){curPet=S.pets.indexOf(p);openPanel('pet')}],['Mudar pelagem',function(){curPet=S.pets.indexOf(p);openPanel('petfur')}]])}
function petPet(p){enqueue(Math.floor(p.x/TS),Math.floor(p.y/TS),function(){p.heart=now()+1800;p.w=2.5;p.tx=p.x;p.ty=p.y;beep(1046,.05);beep(1318,.05);toast((p.n||'Seu pet')+' adorou o carinho!');if(S.petDay!==today()+p.n){S.petDay=today()+p.n;gain(2,0,p.x,p.y-20)}},8,12)}

/* ================= CASA: níveis, obra e interior ================= */
var HL=[{n:'Casinha',sp:'house_l1',room:[9,7],mach:3,pets:2},{n:'Casa reformada',sp:'house_l2',c:2500,w:30,t:7200,room:[12,8],mach:5,pets:3},{n:'Casa com varanda',sp:'house_l3',c:8000,w:80,t:28800,room:[15,10],mach:7,pets:4},{n:'Casarão',sp:'house_l4',c:20000,w:200,t:86400,room:[19,12],mach:7,pets:5}];
var SCENE='fora',OUT=null,HOUSEB={},HOUSE_R=null;
function hLv(){var st=VISIT?VISIT.S:S;return(st.house&&st.house.lv)||1}
function houseObj(){for(var i=0;i<STATIC.length;i++)if(STATIC[i].n==='house')return STATIC[i]}
var HOUSE_DEF=[30,18];function housePos(){var st=VISIT?VISIT.S:S;return(st&&st.housePos)||HOUSE_DEF}
function houseIm(){var st=VISIT?VISIT.S:S;return roofIm(A[HL[hLv()-1].sp]||A.house,(st&&st.roof)||0)}
function houseRect(){var o=houseObj(),im=houseIm();if(!o||!im)return null;var hp=housePos(),cx=hp[0]*TS+8,by=(hp[1]+1)*TS;return{x:Math.round(cx-im.width/2),y:by-im.height,w:im.width,h:im.height,im:im}}
function applyHouse(){var o=houseObj();if(!o)return;var hp=housePos(),cx=hp[0]*TS+8,by=(hp[1]+1)*TS,dx=cx-40-o.x,dy=by-112-o.y;o.x+=dx;o.y+=dy;FZ_MAP.home=[hp[0],hp[1]+2]}
function rebuildHouse(){applyHouse();HOUSEB={};var r=houseRect();HOUSE_R=r;if(!r)return;var by=Math.floor((r.y+r.h-1)/TS);for(var y=by-2;y<=by;y++)for(var x=Math.floor((r.x+4)/TS);x<=Math.floor((r.x+r.w-5)/TS);x++)HOUSEB[x+','+y]=1;vizinhosCasa(r)}
/* silo, caixa de entrega, correio e baú ficam arrumados em volta da casa (não no meio da estrada) */
function siloFix(){var im=A.silo;if(!im||im._fix||!im.getContext)return;try{var x=im.getContext('2d'),w=im.width,h=im.height,d=x.getImageData(0,0,w,h),D=d.data,ry=Math.floor(h*.7),L=-1,R=-1;for(var i=0;i<w;i++)if(D[(ry*w+i)*4+3]>0){if(L<0)L=i;R=i}
 if(L<0)return;for(var y=Math.floor(h*.3);y<Math.floor(h*.55);y++){var top=false;for(var xx=L;xx<=R;xx++){var k=(y*w+xx)*4;if(D[k+3]===0){D[k]=42;D[k+1]=20;D[k+2]=24;D[k+3]=255}}}x.putImageData(d,0,0);im._fix=1}catch(e){}}
function vizinhosCasa(r){siloFix();var hp=housePos(),by=(hp[1]+1)*TS,g={};STATIC.forEach(function(o){g[o.n]=o});
 function bl(o){if(!o)return;var y1=Math.floor((o.y+o.h-1)/TS),x0=Math.floor((o.x+3)/TS),x1=Math.floor((o.x+o.w-4)/TS);for(var x=x0;x<=x1;x++)HOUSEB[x+','+y1]=1}
 if(g.mailbox){g.mailbox.x=r.x-20;g.mailbox.y=by-38}
 if(g.shipbox){g.shipbox.x=r.x-34;g.shipbox.y=by-16;bl(g.shipbox)}
 if(g.silo){g.silo.x=r.x+r.w+4;g.silo.y=by-g.silo.h-4;var s=g.silo,y1=Math.floor((s.y+s.h-1)/TS);for(var y=y1-1;y<=y1;y++)for(var x=Math.floor((s.x+4)/TS);x<=Math.floor((s.x+s.w-5)/TS);x++)HOUSEB[x+','+y]=1}
 if(g.chest&&g.silo){g.chest.x=g.silo.x+g.silo.w+4;g.chest.y=by-15;bl(g.chest)}
 ['mailbox','shipbox','silo','chest'].forEach(function(n){if(g[n])g[n]._e=null})}
function houseUpLeft(){return S.house&&S.house.up?(S.house.up.e-now())/1000:0}
function renderCasa(){var T=$('fzPTitle'),L=hLv(),cur=HL[L-1],nx=HL[L],h='';T.textContent=cur.n;
 h='<div class="fz-househ"><img src="'+houseIm().toDataURL()+'" alt=""><div><b>Nível '+L+' · '+cur.n+'</b><small>'+casaComodos(L)+' · até '+cur.mach+' máquinas · até '+cur.pets+' pets · cercados com +'+(L-1)+' de espaço</small></div></div><button class="fz-btn wide" data-a="enter">Entrar em casa</button>'+(SCENE==='casa'?'':'<p class="fz-p" style="margin-top:12px"><b>Fachada</b></p><p class="fz-p small">Cor do telhado</p><div class="fz-sws">'+ROOFS.map(function(r,i){return'<button class="fz-sw'+((S.roof||0)===i?' on':'')+'" data-a="roof" data-v="'+i+'" title="'+r.n+'" style="background:'+r.sw+'"></button>'}).join('')+'</div><button class="fz-btn ghost wide" data-a="hmove" style="margin-top:8px">Mudar a casa de lugar</button>');
 if(S.house.up){h+='<p class="fz-p" style="text-align:center;margin-top:10px"><b>Reforma em andamento</b><br>'+HL[S.house.up.lv-1].n+' fica pronta em '+fmt(houseUpLeft())+'.</p>'}
 else if(nx){var w=S.inv.madeira||0,ok=S.coins>=nx.c&&w>=nx.w;h+='<p class="fz-p" style="margin-top:12px"><b>Próxima reforma: '+nx.n+'</b></p><ul class="fz-list">'+line(ic(nx.sp),nx.n,casaComodos(L+1)+', até '+nx.mach+' máquinas e '+nx.pets+' pets, cercados maiores · obra de '+fmt(nx.t),'<span class="fz-bb"><small>'+ngFmt(nx.c)+' moedas · '+w+'/'+nx.w+' madeiras</small><button class="fz-btn sm" data-a="hup" '+(ok?'':'disabled')+'>Reformar</button></span>')+'</ul><p class="fz-p small">Madeira vem de cortar árvores pela fazenda.</p>'}
 else h+='<p class="fz-p small" style="text-align:center">Sua casa está no nível máximo!</p>';
 return h}
var IN={W:9,H:7,bg:null};
function inBuild(){var L=HL[hLv()-1],st=VISIT?VISIT.S:S;st.casa=st.casa||{place:[],fl:0,wl:0};IN.W=L.room[0];IN.H=L.room[1];var W_=IN.W*TS,H_=IN.H*TS;
 IN.bg=mk(W_,H_,function(x){var fl=A['floor_'+(st.casa.fl||0)],wl=A['wall_'+(st.casa.wl||0)];x.fillStyle='#c89060';x.fillRect(0,0,W_,H_);if(fl)for(var y=3*TS;y<H_;y+=fl.height)for(var xx=0;xx<W_;xx+=fl.width)x.drawImage(fl,xx,y);if(wl)for(var x2=0;x2<W_;x2+=48)x.drawImage(wl,x2,0);x.fillStyle='#3b2412';x.fillRect(0,48,W_,2);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,50,W_,4);
  var dx=Math.floor(IN.W/2)*TS;x.fillStyle='#7a4a24';x.fillRect(dx-6,H_-10,28,10);x.fillStyle='#a8743a';x.fillRect(dx-4,H_-8,24,6);x.fillStyle='#fbeccc';x.font='bold 5px Montserrat,sans-serif';x.textAlign='center';x.fillText('SAIR',dx+8,H_-3)});
 var rows=[];for(var y=0;y<IN.H;y++){var r='';for(var x=0;x<IN.W;x++)r+=y<3?'#':'.';rows.push(r)}IN.walk=rows}
function enterHouse(){if(SCENE==='casa')return;MONT=null;if(F.swim)F.swim=false;closePanel();popClose();MODE=null;GHOST=null;decoBar();OUT={MW:MW,MH:MH,WW:WW,WH:WH,WALK0:WALK0,fx:F.x,fy:F.y,cam:{x:cam.x,y:cam.y,z:cam.z}};SCENE='casa';inBuild();MW=IN.W;MH=IN.H;WW=MW*TS;WH=MH*TS;WALK0=IN.walk;F.q=[];F.t=null;QEND=null;F.x=(IN.exit[0]+.5)*TS;F.y=IN.exit[1]*TS+8;F.dir='up';IPETS=(S.pets||[]).filter(function(p){return p.t==='cat'||p.t==='dog'}).map(function(p,i){return{src:p,t:p.t,v:p.v,n:p.n,x:F.x+(i%2?-10:10),y:F.y+2,mv:false,fl:false}});if(IPETS.length)toast(IPETS.map(function(p){return p.n}).join(' e ')+(IPETS.length>1?' entraram':' entrou')+' com você!',1800);rebuildOcc();root.classList.add('fz-inside');resize();cam.z=Math.max(cam.minZ,Math.min(2.6,VW/(15*TS)));centerOn(F.x,F.y-30);hud();tip('casa','Decore sua casa! Para sair, toque no tapete SAIR.')}
function exitHouse(){if(SCENE!=='casa')return;MODE=null;GHOST=null;SEL=null;decoBar();SCENE='fora';MW=OUT.MW;MH=OUT.MH;WW=OUT.WW;WH=OUT.WH;WALK0=OUT.WALK0;F.q=[];F.t=null;QEND=null;F.x=FZ_MAP.home[0]*TS+8;F.y=FZ_MAP.home[1]*TS+12;F.dir='down';IPETS.forEach(function(o,i){o.src.x=F.x+12+i*8;o.src.y=F.y+8;o.src.tx=undefined});IPETS=[];rebuildOcc();root.classList.remove('fz-inside');resize();cam.z=OUT.cam.z;centerOn(F.x,F.y);hud()}
function PL(){var st=VISIT?VISIT.S:S;if(SCENE==='casa'){st.casa=st.casa||{place:[]};st.casa.place=st.casa.place||[];return st.casa.place}st.place=st.place||[];return st.place}
var INCAT={casa:1,natal:1,moveis:1,pets:1,fliperama:1};
function inOk(c){return INCAT[c.g]||/^dc(10|11|22|15|16|17|25|26|27|28|72|73|74|78|79|80|85)$/.test(c.k)||c.k==='lamp3'}
function drawInside(dt){var t=now();X.setTransform(1,0,0,1,0,0);X.imageSmoothingEnabled=false;X.fillStyle='#140c08';X.fillRect(0,0,cv.width,cv.height);var z=cam.z*DPR;X.setTransform(z,0,0,z,-Math.round(cam.x*z),-Math.round(cam.y*z));
 if(IN.bg)X.drawImage(IN.bg,0,0);
 function at(im,wx,wy,flip){if(!im)return{x:wx,y:wy,w:0,h:0};var x0=Math.round(wx-im.width/2),y0=Math.round(wy-im.height);if(flip){X.save();X.translate(Math.round(wx),0);X.scale(-1,1);X.drawImage(im,-Math.round(im.width/2),y0);X.restore()}else X.drawImage(im,x0,y0);return{x:x0,y:y0,w:im.width,h:im.height}}
 var objs=[];PL().forEach(function(p,i){var fo=foot(p);objs.push({b:fo.flat?-1e5+p.y:(p.y+1)*TS-1,pl:p,pi:i,wx:(p.x+fo.w/2)*TS,wy:(p.y+1)*TS})});objs.push({b:F.y,farmer:1});IPETS.forEach(function(o){objs.push({b:o.y+6,ipet:o})});if(MODE==='place'&&GHOST)objs.push({b:1e9,ghost:1});objs.sort(function(a,b){return a.b-b.b});
 objs.forEach(function(o){if(o.ipet){o.ipet.heart=o.ipet.src.heart;petDraw(o.ipet,t,at);return}if(o.pl){var im=decoSprite(o.pl,t,true);if(im){var r=at(im,o.wx,o.wy,o.pl.fl);o.pl._r=r;if(MODE==='edit'&&SEL===o.pi){X.strokeStyle='#ffd23a';X.strokeRect(r.x-.5,r.y-.5,r.w+1,r.h+1)}if(o.pl.t)signText(o.pl.t,o.wx,r.y-2)}return}
  if(o.ghost){var gc=CATK[GHOST.k],gfo=foot({k:GHOST.k,r:GHOST.r}),gw=gfo.w,gh=gfo.h,ok=canPlace(GHOST.k,GHOST.x,GHOST.y,GHOST.mv?GHOST.mv.i:-1),gi=decoSprite({k:GHOST.k,r:GHOST.r,tk:GHOST.tk},t,false);X.fillStyle=ok?'rgba(120,230,120,.35)':'rgba(240,80,60,.4)';X.fillRect(GHOST.x*TS,(GHOST.y-gh+1)*TS,gw*TS,gh*TS);if(gi){X.globalAlpha=.75;at(gi,(GHOST.x+gw/2)*TS,(GHOST.y+1)*TS,GHOST.fl);X.globalAlpha=1}return}
  if(o.farmer){var dd=F.dir==='down'?'s':F.dir==='up'?'n':'e',fs=fzBase(dd,t,false);if(DORME&&DORME.pp&&A[SKP+'fsl_s0']){var bim_=decoSprite(DORME.pp,t,true),bw_=(CATK[DORME.pp.k].fw||1)*TS,bcx_=DORME.pp.x*TS+bw_/2,bbot_=(DORME.pp.y+1)*TS,btop_=bbot_-(bim_?bim_.height:32),sf_=A[SKP+'fsl_s'+(Math.floor(t/900)%2)];X.drawImage(sf_,Math.round(bcx_-16),Math.round(btop_-3));if((t/600|0)%2){X.fillStyle='#fff';X.font='bold 6px sans-serif';X.fillText('z',bcx_+6,btop_+2);X.fillText('Z',bcx_+10,btop_-4)}}else if(DORME&&A[SKP+'fi_s0']){X.save();X.translate(DORME.x+10,DORME.y-4);X.rotate(-Math.PI/2);X.drawImage(A[SKP+'fi_s0'],-16,-24);X.restore();if((t/600|0)%2){X.fillStyle='#fff';X.font='bold 6px sans-serif';X.fillText('z',DORME.x+8,DORME.y-14);X.fillText('Z',DORME.x+12,DORME.y-20)}}else if(fs)at(fs,F.x,F.y+7,F.flip)}});dormeEscuro(t);
 parts=parts.filter(function(p){p.a-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=120*dt;X.globalAlpha=Math.max(0,p.a/.6);X.fillStyle=p.c;X.fillRect(p.x,p.y,1.5,1.5);return p.a>0});X.globalAlpha=1;X.setTransform(DPR,0,0,DPR,0,0)}
function signText(t,wx,wy){X.font='bold 5px Montserrat,sans-serif';X.textAlign='center';var w=mtw(t)+6;X.fillStyle='#fbeccc';X.fillRect(Math.round(wx-w/2),Math.round(wy-7),w,8);X.strokeStyle='#6b4220';X.lineWidth=1;X.strokeRect(Math.round(wx-w/2)+.5,Math.round(wy-7)+.5,w-1,7);X.fillStyle='#3b2412';X.fillText(t,wx,wy-1)}

/* ================= OBRAS COM TEMPO (casa, cercados, máquinas) ================= */
function obrasTick(){var t=now(),ch=false;if(VISIT)return;
 for(var k in (S.pens||{})){var p=S.pens[k];if(p.st==='obra'&&t>=p.e){p.st='ok';ch=true;toast(PENS[k].n+' ficou pronto! Toque nele para comprar os bichos.',4000);SFX.up()}}
 if(S.house&&S.house.up&&t>=S.house.up.e){S.house.lv=S.house.up.lv;delete S.house.up;ch=true;rebuildHouse();SFX.up();toast('Reforma pronta! Agora você tem: '+HL[S.house.lv-1].n+'.',4500);confetti()}
 if(S.expUp&&t>=S.expUp.e){S.size++;delete S.expUp;ch=true;drawBG();toast('Horta ampliada! Mais canteiros para plantar.',4000);SFX.up()}
 S.mach.forEach(function(m){if(m.up&&t>=m.up.e){m.lv=m.up.lv;delete m.up;ch=true;toast(MACH[m.k].n+' melhorada para o nível '+m.lv+'!',3500)}});
 if(ch){rebuildPens();save();hud()}}
function finishAll(){var t=now();if(S.expUp)S.expUp.e=t;for(var k in (S.pens||{}))if(S.pens[k].st==='obra')S.pens[k].e=t;if(S.house&&S.house.up)S.house.up.e=t;S.mach.forEach(function(m){if(m.up)m.up.e=t});obrasTick()}
var MUPT=[0,3600,21600];

ITEMS.madeira={n:'Madeira',p:6,ic:'i_madeira'};
function tapInside(w){var tx=Math.floor(w.x/TS),ty=Math.floor(w.y/TS),pi=placedHit(w);if(pi>=0&&!VISIT){var pp=PL()[pi],cc=CATK[pp.k];if(CAMAS[pp.k]){camaTap(pp);return}if(cc&&cc.arcade){enqueue(pp.x,Math.min(MH-1,pp.y+1),function(){openArcade(cc.arcade)},8,6);return}if(cc&&cc.fire){enqueue(pp.x,Math.min(MH-1,pp.y+1),function(){if(S.lareiraT&&now()-S.lareiraT<7200000){toast('A lareira está quentinha. Daqui a pouco dá para se aquecer de novo ('+fmt((7200000-(now()-S.lareiraT))/1000)+').');return}S.lareiraT=now();S.en.v=Math.min(enMax(),enNow()+25);hud();beep(523,.08);float(F.x,F.y-24,null,'+25 energia');toast('Você se esquentou perto da lareira. +25 de energia!',3000)},8,6);return}}if(IN.exit&&tx===IN.exit[0]&&(ty===IN.exit[1]||ty===IN.exit[1]+1)){enqueue(IN.exit[0],IN.exit[1],function(){exitHouse()},8,8);return}if(ty<3){if(!VISIT)openPanel('casa');return}enqueue(tx,ty,null,8,12)}

/* ================= ENERGIA ================= */
var EN_FULL=3*3600*1000;
var EAT={laranja:6,maca:6,banana:6,morango:4,ovo:5,leite:8,suco:18,vitamina:24,doce:22,geleia:16,bolo:32,torta:32,sucouva:22,sucomelancia:30,sucoabacaxi:34,geleiauva:20,doceabobora:30,goiabada:20,paodequeijo:40,pizza:45,bolomilho:32,queijo:14,requeijao:20,mel:22,melflor:28};
var ECOST={arar:1,regar:1,pescar:3,arvore:5,capim:1};
function enMax(){var st=VISIT?VISIT.own:S;return Math.min(260,100+8*((st.lv||1)-1)+20*(((st.house&&st.house.lv)||1)-1))}
function enNow(){var st=VISIT?VISIT.own:S;if(!st)return 0;var M=enMax(),t=now();if(!st.en)st.en={v:M,t:t};var e=st.en;if(e.v<M){e.v=Math.min(M,e.v+(t-e.t)*M/EN_FULL)}e.t=t;return e.v}
function enLeft(){var M=enMax(),v=enNow();return v>=M?0:(M-v)/M*EN_FULL/1000}
function useEn(n,what){if(MST&&MST.inf)return true;if((what==='arar'||what==='regar')&&buffOn('free'))return true;var v=enNow();if(v<n){toast('Sem energia para '+what+'. Ela recarrega sozinha (cheia em '+fmt(enLeft())+') ou coma algo do Armazém.',4200);tip('energia','Cada ação gasta energia. Ela recarrega sozinha, ou coma algo do Armazém.',{el:'#fzEn'});return false}S.en.v=v-n;if(S.en.v<enMax()*.25)tip('energia','Energia acabando! Ela recarrega sozinha, ou coma algo do Armazém.',{el:'#fzEn'});return true}
function enHud(){var el=$('fzEn');if(!el)return;var v=Math.floor(enNow()),M=enMax();el.querySelector('b').textContent=v+'/'+M;el.querySelector('i').style.width=Math.round(v/M*100)+'%';el.title=v>=M?'Energia cheia':'Cheia em '+fmt(enLeft())}

/* ================= CONTA (login, salvar online) ================= */
var AUTH=null,DIRTY=false,SYNCING=false,LASTSYNC=0,SYNCERR='',MST={inf:false};
var TOFF=0;function gHr(){var d=new Date(),h=d.getHours()+d.getMinutes()/60+TOFF;return((h%24)+24)%24}
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}}
function normU(u){return String(u||'').trim().toLowerCase()}
function hex(buf){return Array.prototype.map.call(new Uint8Array(buf),function(b){return('0'+b.toString(16)).slice(-2)}).join('')}
function pbkdf2(pw,salt){var E=new TextEncoder();return crypto.subtle.importKey('raw',E.encode(pw),'PBKDF2',false,['deriveBits']).then(function(k){return crypto.subtle.deriveBits({name:'PBKDF2',salt:E.encode(salt),iterations:150000,hash:'SHA-256'},k,256)}).then(hex)}
function rndHex(n){var a=new Uint8Array(n);crypto.getRandomValues(a);return hex(a.buffer)}
/* modo de teste: sem servidor, a conta fica só neste aparelho */
var LOCAL={
 contas:function(){try{return JSON.parse(lsGet('fz-contas')||'{}')}catch(e){return{}}},
 registrar:function(u,p){var C=LOCAL.contas();if(C[u]||u==='master')return Promise.resolve({ok:false,erro:'Esse nome de usuário já existe.'});var sal=rndHex(8);return pbkdf2(p,sal).then(function(h){C[u]={sal:sal,hash:h};lsSet('fz-contas',JSON.stringify(C));return{ok:true,usuario:u,token:'local',save:''}})},
 entrar:function(u,p){var M=window.FZ_CONFIG&&FZ_CONFIG.masterLocal;
  if(u==='master'){if(!M)return Promise.resolve({ok:false,erro:'A conta master só funciona com o servidor ligado.'});return pbkdf2(p,M.s).then(function(h){return h===M.h?{ok:true,usuario:u,token:'local',master:true,save:''}:{ok:false,erro:'Usuário ou senha incorretos.'}})}
  var c=LOCAL.contas()[u];if(!c)return Promise.resolve({ok:false,erro:'Usuário ou senha incorretos.'});return pbkdf2(p,c.sal).then(function(h){return h===c.hash?{ok:true,usuario:u,token:'local',save:''}:{ok:false,erro:'Usuário ou senha incorretos.'}})}};
function authCall(act,u,p,em){if(!API)return LOCAL[act](u,p);var b={act:act,usuario:u,senha:p};if(em)b.email=em;return api(b)}
function cacheKey(){return'fz-save-'+AUTH.u}
var SAVE_T=0;function save(){if(!AUTH||VISIT)return;if(!SAVE_T)SAVE_T=setTimeout(function(){if(window.requestIdleCallback)requestIdleCallback(saveNow,{timeout:1500});else saveNow()},3000)}
function saveFlush(){if(SAVE_T){clearTimeout(SAVE_T);saveNow()}}
try{addEventListener('pagehide',saveFlush);document.addEventListener('visibilitychange',function(){if(document.hidden)saveFlush()})}catch(e){}
function bakKey(){return'fz-bak-'+AUTH.u}
function bakLer(){try{var b=JSON.parse(lsGet(bakKey())||'null');return b&&b.era===FZ_ERA?b:null}catch(e){return null}}
function saveNow(){SAVE_T=0;if(!AUTH||VISIT)return;S.last=now();if(MST.inf)S.coins=Math.max(S.coins,999999);var js_=sj();lsSet(cacheKey(),js_);var b_=bakLer();if(!b_||(S.lv||1)>(b_.lv||1)||((S.lv||1)===(b_.lv||1)&&(S.xp||0)>=(b_.xp||0)))lsSet(bakKey(),js_);DIRTY=true}
function sj(){return JSON.stringify(S,function(k,v){return k.charAt(0)==='_'||k==='heart'||k==='tx'||k==='ty'||k==='mv'?undefined:v})}
var SRV={ok:false,lv:0,xp:0,last:0},SRVCHK=0,SRVFAIL=0;
function riq(st){if(!st)return 0;var n=function(o){return o?Object.keys(o).length:0},l=function(a){return a&&a.length||0};return(st.size||0)*15+n(st.crops)+Math.floor(n(st.till)/4)+l(st.place)+l(st.animals)*2+l(st.trees)+l(st.mach)*3+l(st.pets)+(st.house&&st.house.lv>1?(st.house.lv-1)*5:0)}
function srvSet(save){var st=null;try{st=save?JSON.parse(save):null}catch(e){st=null}if(st&&st.era!==FZ_ERA)st=null;SRV={ok:true,lv:st?(st.lv||1):0,xp:st?(st.xp||0):0,last:st?(st.last||0):0,rq:riq(st)};return st}
function srvPobre(){var r=riq(S);return SRV.ok&&SRV.lv>0&&r>=12&&(SRV.rq||0)<r*.5}
function srvMelhor(){return SRV.ok&&SRV.lv>0&&!srvPobre()&&(SRV.lv>(S.lv||1)||(SRV.lv===(S.lv||1)&&SRV.xp>(S.xp||0)+30&&SRV.last>(S.last||0)))}
function srvPuxar(){if(!AUTH||AUTH.local||!API||SYNCING)return;SYNCING=true;api({act:'carregar',usuario:AUTH.u,token:AUTH.tok}).then(function(j){SYNCING=false;if(!j.ok){if(j.sessao){toast('Sua sessão terminou. Entre de novo para salvar.',4000);logout(true)}else{SRVFAIL++;SYNCERR=j.erro||'o servidor não respondeu'}return}SRVFAIL=0;if(j.ocupado||(j.casa!==undefined&&((j.casa&&j.casa.dono)||'')!==casaDono())){casaResp(j);return}var st=srvSet(j.save);if(st&&srvMelhor()){boot(st);lsSet(cacheKey(),j.save);toast('Trouxemos o seu progresso salvo no servidor.',4000)}else{DIRTY=true;sync(true)}}).catch(function(){SYNCING=false;DIRTY=true})}
function sync(force,beacon){if(!AUTH||AUTH.local||!API||SYNCING||VISIT)return;if(!DIRTY&&!force)return;
 if((!SRV.ok&&SRVFAIL<2)||(SRV.ok&&srvMelhor())){if(!beacon&&Date.now()-SRVCHK>8000){SRVCHK=Date.now();srvPuxar()}return}var body=JSON.stringify({act:'salvar',usuario:AUTH.u,token:AUTH.tok,casa:casaDono(),save:sj(),nivel:S.lv,moedas:S.coins});DIRTY=false;
 if(beacon){/* o navegador recusa keepalive acima de 64 KB: save grande vai no envio comum, e se falhar tenta de novo depois */var falhou_=function(){DIRTY=true};try{fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:body,keepalive:new Blob([body]).size<60000}).then(function(r){return r.json()}).then(function(j){if(j&&j.ok)LASTSYNC=Date.now();else falhou_()}).catch(falhou_)}catch(e){falhou_()}return}
 SYNCING=true;fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:body}).then(function(r){return r.json()}).then(function(j){SYNCING=false;casaResp(j);if(j.ok){LASTSYNC=Date.now();SYNCERR='';SRV.lv=Math.max(SRV.lv,S.lv||1);SRV.xp=S.xp||0;SRV.last=S.last||0}else{DIRTY=true;SYNCERR=j.erro||'erro';if(j.sessao){toast('Sua sessão terminou. Entre de novo para salvar.',4000);logout(true)}}}).catch(function(){SYNCING=false;DIRTY=true;SYNCERR='sem conexão'})}
function pickSave(remote){var loc=null;try{loc=JSON.parse(lsGet(cacheKey())||'null')}catch(e){}var rem=null;try{rem=remote?JSON.parse(remote):null}catch(e){}
 if(loc&&loc.era!==FZ_ERA)loc=null;if(rem&&rem.era!==FZ_ERA)rem=null;
 var best=loc&&rem?((loc.lv||1)!==(rem.lv||1)?((loc.lv||1)>(rem.lv||1)?loc:rem):((loc.last||0)>(rem.last||0)?loc:rem)):(loc||rem),bk=AUTH?bakLer():null;
 if(bk&&(!best||(bk.lv||1)>(best.lv||1)+0||((bk.lv||1)===(best.lv||1)&&(bk.xp||0)>(best.xp||0)+50&&(best.lv||1)<=1))){best=bk;setTimeout(function(){toast('Recuperamos o seu progresso salvo neste aparelho.',4000)},1500)}
 return best}
function authDone(j,isNew){AUTH={u:j.usuario,tok:j.token,master:!!j.master,local:!API,email:j.email||''};lsSet('fz-sess',JSON.stringify(AUTH));if(API){casaSet(j);srvSet(j.save)}
 var st=pickSave(j.save),fromOld=false;
 if(!st&&isNew){lsSet('fazendinha-v7',null)}
 $('fzAuth').classList.remove('on');boot(st);setTimeout(function(){if(AUTH&&!AUTH.local&&!AUTH.email&&!AUTH.master)tip('email','Cadastre seu e-mail no botão do bonequinho para recuperar a senha se esquecer.',{el:'#fzAcct'})},25000);if(fromOld)toast('Trouxemos o progresso que já estava neste aparelho para a sua conta.',4500);
 if(st&&st.last)DIRTY=true;sync(true)}
function logout(silent){if(VISIT)endVisit();if(AUTH&&!silent){saveFlush();saveNow();sync(true)}lsSet('fz-sess',null);AUTH=null;SRV={ok:false,lv:0,xp:0,last:0};MST.inf=false;if($('fzACont'))$('fzACont').style.display='none';TOFF=0;closePanel();$('fzIntro').classList.remove('on');authUI('entrar');$('fzAuth').classList.add('on');acctUI()}
var AMODE='entrar';
function authUI(m,keepMsg){AMODE=m;var f=$('fzAuthF'),rec=m==='rec1'||m==='rec2',sh=function(id,on){var e=$(id);if(e)e.style.display=on?'':'none'};f.querySelectorAll('[data-m]').forEach(function(b){b.setAttribute('aria-selected',b.dataset.m===m)});
 sh('fzA2',m==='criar'||m==='rec2');sh('fzAEm',m==='criar');sh('fzARc',m==='rec2');sh('fzAPL',m!=='rec1');if(!keepMsg)sh('fzAInfo',false);
 if($('fzAPT'))$('fzAPT').textContent=m==='rec2'?'Nova senha':'Senha';$('fzAU').readOnly=m==='rec2';
 $('fzAGo').textContent={entrar:'Entrar',criar:'Criar conta e jogar',rec1:'Enviar código para o meu e-mail',rec2:'Trocar a senha e entrar'}[m];
 if($('fzAForgot'))$('fzAForgot').textContent=rec?'Voltar para entrar':'Esqueci minha senha';sh('fzAForgot',m!=='criar');
 $('fzAErr').textContent='';$('fzAP').setAttribute('autocomplete',m==='entrar'?'current-password':'new-password');$('fzALocal').style.display=API?'none':''}
function authInfo(t){var e=$('fzAInfo');if(e){e.textContent=t;e.style.display=t?'':'none'}}
function emailOk(e){return/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)}
function authInit(){var f=$('fzAuthF');f.querySelectorAll('[data-m]').forEach(function(b){b.onclick=function(e){e.preventDefault();authUI(b.dataset.m)}});
 if($('fzAForgot'))$('fzAForgot').onclick=function(){authUI(AMODE==='rec1'||AMODE==='rec2'?'entrar':'rec1')};
 f.onsubmit=function(e){e.preventDefault();var u=normU($('fzAU').value),p=$('fzAP').value,er=$('fzAErr');
  if(!/^[a-z0-9._]{3,20}$/.test(u)){er.textContent='Usuário: de 3 a 20 letras ou números, sem espaço nem acento.';return}
  if(AMODE==='rec1'||AMODE==='rec2'){if(!API){er.textContent='A recuperação de senha só funciona com o servidor ligado.';return}var bt0=$('fzAGo');
   if(AMODE==='rec1'){bt0.disabled=true;bt0.textContent='Enviando...';api({act:'recuperar_pedir',usuario:u}).then(function(j){bt0.disabled=false;if(j.ok){authUI('rec2',true);authInfo('Enviamos um código de 6 números para '+(j.email||'o seu e-mail')+'. Ele vale por 15 minutos. Olhe também a caixa de spam.');$('fzAC').focus()}else{authUI('rec1');er.textContent=j.erro||'Não deu certo. Tente de novo.'}}).catch(function(){bt0.disabled=false;authUI('rec1');er.textContent='Sem conexão com o servidor. Verifique a internet.'});return}
   var cd=String($('fzAC').value||'').replace(/\D/g,'');if(cd.length!==6){er.textContent='Digite os 6 números do código que chegou no e-mail.';return}
   if(p.length<6){er.textContent='A nova senha precisa ter pelo menos 6 caracteres.';return}if(p!==$('fzAP2').value){er.textContent='As duas senhas não são iguais.';return}
   bt0.disabled=true;bt0.textContent='Aguarde...';api({act:'recuperar_trocar',usuario:u,codigo:cd,senha:p}).then(function(j){bt0.disabled=false;if(j.ok){$('fzAP').value='';$('fzAP2').value='';$('fzAC').value='';authUI('entrar');authDone(j,false);toast('Senha trocada! Bem-vindo de volta.',3500)}else{authUI('rec2',true);er.textContent=j.erro||'Código errado ou vencido.'}}).catch(function(){bt0.disabled=false;authUI('rec2',true);er.textContent='Sem conexão com o servidor. Verifique a internet.'});return}
  var em=String(($('fzAE')&&$('fzAE').value)||'').trim().toLowerCase();if(AMODE==='criar'&&em&&!emailOk(em)){er.textContent='Esse e-mail não parece certo. Confira ou deixe em branco.';return}
  if(p.length<6){er.textContent='A senha precisa ter pelo menos 6 caracteres.';return}
  if(AMODE==='criar'&&p!==$('fzAP2').value){er.textContent='As duas senhas não são iguais.';return}
  var bt=$('fzAGo');bt.disabled=true;er.textContent='';bt.textContent='Aguarde...';
  authCall(AMODE==='criar'?'registrar':'entrar',u,p,AMODE==='criar'?em:'').then(function(j){bt.disabled=false;authUI(AMODE);if(j.ok){$('fzAP').value='';$('fzAP2').value='';authDone(j,AMODE==='criar')}else er.textContent=j.erro||'Não deu certo. Tente de novo.'}).catch(function(){bt.disabled=false;authUI(AMODE);er.textContent='Sem conexão com o servidor. Verifique a internet.'})};
 authUI('entrar');
 var ss=null;try{ss=JSON.parse(lsGet('fz-sess')||'null')}catch(e){}
 if(ss&&ss.u&&(!!API)===!ss.local){var cw=$('fzACont'),cb=$('fzAContB'),ce=$('fzAContE');
  if(cw&&cb){cw.style.display='';cb.innerHTML='Continuar como <b></b>';cb.querySelector('b').textContent=ss.u;$('fzAU').value=ss.u;
   cb.onclick=function(){ce.textContent='';cb.disabled=true;cb.textContent='Carregando sua fazenda...';
    var fim=function(){cb.disabled=false;cb.innerHTML='Continuar como <b></b>';cb.querySelector('b').textContent=ss.u};
    if(!API){AUTH=ss;boot(pickSave(null));$('fzAuth').classList.remove('on');fim();return}
    AUTH=ss;var loc=pickSave(null);
    api({act:'carregar',usuario:ss.u,token:ss.tok}).then(function(j){fim();if(j.ok){casaSet(j);srvSet(j.save);AUTH.master=!!j.master;AUTH.email=j.email||'';boot(pickSave(j.save));$('fzAuth').classList.remove('on');acctUI();sync();setTimeout(function(){if(AUTH&&!AUTH.email&&!AUTH.master)tip('email','Cadastre seu e-mail no botão do bonequinho para recuperar a senha se esquecer.',{el:'#fzAcct'})},25000)}
     else{AUTH=null;if(j.sessao){lsSet('fz-sess',null);cw.style.display='none';$('fzAErr').textContent='Sua sessão terminou. Digite sua senha para entrar.'}else ce.textContent=j.erro||'O servidor não respondeu. Tente de novo.'}})
    .catch(function(){fim();if(loc){boot(loc);$('fzAuth').classList.remove('on');toast('Sem internet: jogando com o progresso salvo neste aparelho. Ele vai para o servidor quando a internet voltar.',5000)}else{AUTH=null;ce.textContent='Sem conexão com o servidor. Verifique a internet e tente de novo.'}})}}
 }
 $('fzAuth').classList.add('on')}
function acctUI(){var b=$('fzMaster');if(b)b.style.display=AUTH&&AUTH.master?'':'none'}
setInterval(function(){sync()},30000);
document.addEventListener('visibilitychange',function(){if(document.hidden){save();sync(true,true)}});
addEventListener('pagehide',function(){save();sync(true,true)});

function agoTxt(ms){var s=Math.round(ms/1000);return s<60?'agora há pouco':s<3600?'há '+Math.round(s/60)+' min':'há '+Math.round(s/3600)+' h'}
function renderExtra(){var h='',T=$('fzPTitle');
 if(panel==='conta'){T.textContent='Sua conta';
  var st=!AUTH?'':AUTH.local?'Modo de teste: o progresso fica salvo só neste aparelho.':SYNCERR?'Não foi possível salvar na nuvem ('+SYNCERR+'). Vamos tentar de novo sozinhos.':LASTSYNC?'Progresso salvo na nuvem '+agoTxt(Date.now()-LASTSYNC)+'.':'Seu progresso é salvo na nuvem automaticamente.';
  h='<p class="fz-p" style="text-align:center">Você entrou como <b>'+(AUTH?AUTH.u:'')+'</b>'+(AUTH&&AUTH.master?' (master)':'')+'</p><p class="fz-p small" style="text-align:center">'+st+'</p>'+(AUTH&&!AUTH.local?'<div class="fz-email"><b>E-mail para recuperar a senha</b><small>'+(AUTH.email?'Cadastrado: '+esc(AUTH.email)+'. Para trocar, digite o novo:':'Você ainda não cadastrou. Sem e-mail, não dá para recuperar a senha se esquecer.')+'</small><input id="fzEmIn" type="email" autocomplete="email" maxlength="80" placeholder="seuemail@exemplo.com"><button class="fz-btn" data-a="saveemail">Salvar e-mail</button></div><button class="fz-btn wide" data-a="syncnow">Salvar agora</button>':'')+'<button class="fz-btn ghost wide" data-a="logout" style="margin-top:8px">Sair da conta</button>'}
 if(panel==='master'){T.textContent='Painel master';var hr=gHr();
  h='<p class="fz-p small">Ferramentas de teste. Só aparecem para a conta master.</p>'+
  '<p class="fz-p"><b>Horário do jogo</b> · agora '+String(Math.floor(hr)).padStart(2,'0')+':'+String(Math.floor(hr%1*60)).padStart(2,'0')+(TOFF?' (adiantado)':' (real)')+'</p><div class="fz-mgrid"><button class="fz-btn" data-a="m_dia">Ir para o dia</button><button class="fz-btn" data-a="m_tarde">Ir para o fim da tarde</button><button class="fz-btn" data-a="m_noite">Ir para a noite</button><button class="fz-btn ghost" data-a="m_real">Voltar ao horário real</button></div>'+
  '<p class="fz-p"><b>Moedas</b> · '+(MST.inf?'infinitas':S.coins.toLocaleString('pt-BR'))+'</p><div class="fz-mgrid"><button class="fz-btn" data-a="m_inf">'+(MST.inf?'Desligar dinheiro infinito':'Ligar dinheiro infinito')+'</button></div>'+
  '<p class="fz-p"><b>Nível</b> · '+S.lv+'</p><div class="fz-mgrid"><button class="fz-btn" data-a="m_lv1">Subir 1 nível</button><button class="fz-btn" data-a="m_lv5">Subir 5 níveis</button></div>'+
  '<p class="fz-p"><b>Testes</b></p><div class="fz-mgrid"><button class="fz-btn" data-a="m_crop">Deixar plantas prontas</button><button class="fz-btn" data-a="m_chuva">Fazer chover</button><button class="fz-btn" data-a="m_bird">Mandar um passarinho</button><button class="fz-btn ghost" data-a="m_tips">Rever os tutoriais</button><button class="fz-btn" data-a="m_obras">Terminar obras agora</button><button class="fz-btn" data-a="m_wood">+100 madeiras</button><button class="fz-btn" data-a="m_en">Encher energia</button></div>'}
 $('fzBody').innerHTML=h;$('fzPCoins').textContent=MST.inf?'∞':fmtMoeda(S.coins);
 $('fzBody').querySelectorAll('[data-a]').forEach(function(b){b.onclick=function(){masterAct(b.dataset.a)}})}
function setHour(h){var d=new Date();TOFF=h-(d.getHours()+d.getMinutes()/60);musTick&&musTick();hud();toast('Horário do jogo: '+h+'h')}
function lvUp(n){for(var i=0;i<n;i++){S.xp=0;S.lv++;if(i===n-1)levelUp()}renderSeeds();hud();save()}
function masterAct(a){
 if(a==='syncnow'){save();sync(true);toast('Salvando...');setTimeout(function(){if(panel==='conta')renderExtra()},2500);return}
 if(a==='logout'){logout();return}
 if(a==='saveemail'){var em=String($('fzEmIn').value||'').trim().toLowerCase();if(!emailOk(em)){toast('Esse e-mail não parece certo. Confira.');return}api({act:'email',usuario:AUTH.u,token:AUTH.tok,email:em}).then(function(j){if(j.ok){AUTH.email=j.email||em;lsSet('fz-sess',JSON.stringify(AUTH));toast('E-mail salvo! Se esquecer a senha, é só tocar em "Esqueci minha senha".',4000);renderPanel()}else toast(j.erro||'Não deu certo. Tente de novo.')}).catch(function(){toast('Sem conexão com o servidor.')});return}
 if(!AUTH||!AUTH.master)return;
 if(a==='m_dia')setHour(10);if(a==='m_tarde')setHour(18);if(a==='m_noite')setHour(22);if(a==='m_real'){TOFF=0;musTick&&musTick();hud();toast('Horário real')}
 if(a==='m_inf'){MST.inf=!MST.inf;if(MST.inf)S.coins=Math.max(S.coins,999999);toast(MST.inf?'Dinheiro infinito ligado':'Dinheiro infinito desligado')}
 if(a==='m_lv1'){closePanel();lvUp(1);return}if(a==='m_lv5'){closePanel();lvUp(5);return}
 if(a==='m_crop'){for(var k in S.crops){var c=S.crops[k];c.w=1;c.g=CROPS[c.c].t*1000;c.p=0}toast('Plantas prontas para colher')}
 if(a==='m_chuva'){S.rain=now()+120000;toast('Chuva!')}
 if(a==='m_bird'){S.pestT=0;var sv=S.place,spt=S.pets;S.place=[];S.pets=[];var l=S.lv;S.lv=Math.max(2,S.lv);tickWorld(0);S.lv=l;S.place=sv;S.pets=spt;if(!Object.keys(S.crops).length)toast('Plante algo primeiro.')}
 if(a==='m_obras'){finishAll();toast('Obras terminadas!')}
 if(a==='m_en'){enNow();S.en.v=enMax();toast('Energia cheia')}
 if(a==='m_wood'){add('madeira',100);toast('+100 madeiras')}
 if(a==='m_tips'){S.tips={};S.coach=0;coachPan=-1;closePanel();toast('Tutoriais reiniciados');save();return}
 save();hud();renderExtra()}

/* ================= DICAS (tutoriais que aparecem na hora certa) ================= */
var TIPQ=[],TIPC=null,tipPan='';
function tip(id,t,tg,btn){if(!AUTH||VISIT)return;S.tips=S.tips||{};if(S.tips[id]||(TIPC&&TIPC.id===id)||TIPQ.some(function(x){return x.id===id}))return;TIPQ.push({id:id,t:t,tg:tg||{},btn:btn})}
function coachOn(){return S.coach!==99&&!!COACH[S.coach||0]}
function tipEl(){var c=$('fzTip');if(!c){c=document.createElement('div');c.id='fzTip';c.className='fz-coach';c.innerHTML='<div class="fz-cb"><p></p><div><button class="fz-btn sm ghost" data-c="go"></button><button class="fz-btn sm" data-c="ok">Entendi</button></div></div><i class="fz-arrow"></i>';root.appendChild(c);
  c.addEventListener('click',function(e){var b=e.target.closest('[data-c]');if(!b||b.disabled||!TIPC)return;var cur=TIPC;tipEnd();if(b.dataset.c==='go'&&cur.btn)cur.btn[1]()})}return c}
var TIPALVO=null;function tipEnd(){if(TIPALVO){TIPALVO.classList.remove('fz-tipalvo');TIPALVO=null}if(!TIPC)return;S.tips=S.tips||{};S.tips[TIPC.id]=1;TIPC=null;window.__tipNext=Date.now()+1500;save()}
var ROOTR=null,ROOTRT=0,TGEC=null;function rootR(){var n=Date.now();if(!ROOTR||n-ROOTRT>600){ROOTRT=n;var r=root.getBoundingClientRect();ROOTR={left:r.left,top:r.top,width:r.width,height:r.height}}return ROOTR}
function stw(e,p,v){if(e.style[p]!==v)e.style[p]=v}function txw(e,v){if(e.textContent!==v)e.textContent=v}
function tipTarget(g){var R=rootR();
 if(g.el){var n_=Date.now();if(TGEC&&TGEC.el===g.el&&n_-TGEC.t<300)return TGEC.v;var e=moreTarget(document.querySelector(g.el)),v=null;if(e&&e.offsetParent){var b=e.getBoundingClientRect();v={x:b.left-R.left+b.width/2,y:b.top-R.top,dom:true,e:e,r:b.right-R.left,h:b.height}}TGEC={el:g.el,t:n_,v:v};return v}
 var wx,wy;if(g.crop){var p=g.crop.split(',');wx=(+p[0]+.5)*TS;wy=+p[1]*TS}else if(g.an){wx=g.an.x;wy=g.an.y-14}else if(g.w){wx=g.w[0];wy=g.w[1]}else return{none:true};
 return{x:(wx-cam.x)*cam.z,y:(wy-cam.y)*cam.z,wx:wx,wy:wy}}
function tipUI(){var c=$('fzTip');
 if(!AUTH||VISIT||MODE||coachOn()||ovOn()||$('fzIntro').classList.contains('on')||$('fzAuth').classList.contains('on')||$('fzPanel').classList.contains('on')||$('fzLevel').classList.contains('on')){if(c){c.style.display='none';c._k=null}if(TIPALVO){TIPALVO.classList.remove('fz-tipalvo');TIPALVO=null}return}
 if(!TIPC){if(Date.now()<(window.__tipNext||0)){if(c&&c.style.display!=='none')c.style.display='none';return}TIPC=TIPQ.shift()||null;if(!TIPC){if(c&&c.style.display!=='none')c.style.display='none';return}}
 if(TIPC.tg.until&&TIPC.tg.until()){tipEnd();return}if(SCENE==='casa'&&!TIPC.tg.el&&(TIPC.tg.w||TIPC.tg.crop||TIPC.tg.an)){c=$('fzTip');if(c)c.style.display='none';return}
 c=tipEl();var tg=tipTarget(TIPC.tg);if(!tg){c.style.display='none';return}
 if(c.style.display!=='block'&&TCUR)toastFim();stw(c,'display','block');if(!c._q)c._q={p:c.querySelector('p'),go:c.querySelector('[data-c=go]'),a:c.querySelector('.fz-arrow'),b:c.querySelector('.fz-cb')};var Q_=c._q;txw(Q_.p,TIPC.t);var go=Q_.go;stw(go,'display',TIPC.btn?'':'none');if(TIPC.btn)txw(go,TIPC.btn[0]);readLock(c,'t'+TIPC.id,TIPC.t,!TIPC.tg.until);
 var a=Q_.a,b=Q_.b,R=rootR(),bw=Math.min(300,R.width-24);stw(b,'width',bw+'px');
 if(!tg.dom&&!tg.none&&(tg.x<16||tg.y<70||tg.x>R.width-16||tg.y>R.height-110))tg={none:true};
 if(TIPALVO&&(!tg.e||tg.e!==TIPALVO)){TIPALVO.classList.remove('fz-tipalvo');TIPALVO=null}
 if(tg.dom&&tg.e&&tg.x<R.width*.35){if(TIPALVO!==tg.e){TIPALVO=tg.e;TIPALVO.classList.add('fz-tipalvo')}var bx2=Math.round(tg.r+12),bw2=Math.min(300,R.width-bx2-10);stw(a,'display','none');stw(b,'width',bw2+'px');stw(b,'left',bx2+'px');stw(b,'top',Math.round(Math.max(70,Math.min(R.height-230,tg.y+(tg.h||0)/2-40)))+'px');return}
 if(tg.none){stw(a,'display','none');stw(b,'left',Math.round((R.width-bw)/2)+'px');stw(b,'top',Math.round(Math.max(70,R.height*.3))+'px');return}
 stw(a,'display','');
 stw(a,'left',Math.round(tg.x-12)+'px');stw(a,'top',Math.round(tg.y-34)+'px');
 var bx=Math.max(12,Math.min(R.width-bw-12,tg.x-bw/2)),by=tg.y-150;if(by<70)by=tg.y+30;if(tg.dom)by=Math.max(70,tg.y-160);stw(b,'left',Math.round(bx)+'px');stw(b,'top',Math.round(by)+'px')}
function semTip(){}
function tipCheck(){if(!AUTH||VISIT||coachOn())return;var T=S.tips||{};
 var n=Object.keys(S.inv).reduce(function(a,k){return a+S.inv[k]},0);
 if(!T.armazem&&n>0)tip('armazem','A colheita da horta vai para os caixotes. Ovos, leite e frutas vão para o Armazém.',{el:'#fzInv'});
 if(!T.pedido&&S.orders.some(canFill))tip('pedido','Você já pode entregar um pedido! Abra os Pedidos.',{el:'#fzOrders'});
 if(!T.animal&&S.animals.length){var an=S.animals[0];tip('animal','Toque no animal para dar ração. Depois, toque de novo para coletar.',{an:an})}
 
 var nx=EXP[S.size+1],sz=fieldSize(),cnt=Object.keys(S.crops).length;if(!T.ampliar&&nx&&S.lv>=nx.lv&&S.coins>=nx.c&&cnt>=sz[0]*sz[1]-1)tip('ampliar','Sua horta está cheia! Você já pode ampliar para '+SIZES[S.size+1][0]+'×'+SIZES[S.size+1][1]+' canteiros na Loja.',{el:'#fzShop'},['Ampliar',function(){openPanel('loja','horta')}])}

/* ================= VIDA NA ROÇA: dados do jogo (balanceamento fica todo aqui) ================= */
var DADOS={
 /* ferramentas: nível → área de efeito */
 ferr:[{n:'Básica',a:'1×1',ar:[[0,0]]},{n:'De cobre',a:'1×3',c:600,lv:4,custo:2,ar:[[-1,0],[0,0],[1,0]]},{n:'De ouro',a:'3×3',c:2200,lv:8,custo:5,ar:[[-1,-1],[0,-1],[1,-1],[-1,0],[0,0],[1,0],[-1,1],[0,1],[1,1]]}],
 aspersor:{c:350,lv:5},
 /* culturas da estação crescem 20% mais rápido */
 estacao:{primavera:['morango','cenoura','repolho','couveflor','batata','brocolis','girassol'],verao:['tomate','milho','pimentao','melancia','abacaxi','pepino','uva','girassol'],outono:['abobora','beterraba','berinjela','mandioquinha','cebola','trigo','mirtilo']},
 /* clima do dia: chance por estação (sol, chuva, neblina, tempestade) */
 clima:{primavera:[45,30,15,10],verao:[45,20,5,30],outono:[50,15,30,5]},
 /* comidas que dão efeito além de energia */
 buff:{pao:{k:'sp',min:10,t:'Passo ligeiro: anda 35% mais rápido por 10 min'},broa:{k:'free',min:4,t:'Fôlego de broa: arar e regar sem gastar energia por 4 min'}},
 /* moradores */
 npc:{
  cida:{n:'Dona Cida',papel:'compradora das lojas Carinho da Terra',av:{eyes:'m',skin:'Morena',hair:3,hc:'Grisalho',beard:0,ec:'Castanho',cm:'Verde',cd:'Verde'},hat:'',
   ama:['paodequeijo','geleia','geleiauva','goiabada','pao'],gosta:['morango','tomate','queijo','bolo','mel','flor'],
   onde:'barraca',horas:[8,18],folga:[0],
   premio:'Cada coração dela = pedidos pagando 1% a mais (até 10%).'},
  ze:{n:'Seu Zé',papel:'pescador da região',av:{eyes:'m',skin:'Caramelo',hair:1,hc:'Grisalho',beard:1,ec:'Castanho',cm:'Jeans',cd:'Jeans'},hat:'Farm',
   ama:['pao','broa','bolomilho','paodequeijo'],gosta:['milho','batata','suco','queijo','mel'],
   onde:'lago',horas:[5,11,16,19],folga:[],
   premio:'Com 2 corações ou mais ele dá iscas quando você conversa (1 por dia).'}}
};

/* ================= GAME FEEL: tremida, squash & stretch, partículas e pitch ================= */
var SHK=0,SHKT=0,RINGS=[],PEND={},HPOP=[];
function shake(a){if(S.noShake)return;SHK=Math.min(1,SHK+a)}
function jit(f){return f*(.93+Math.random()*.14)}
function sq(o,amp){if(o){o._sq=Date.now();o._sa=amp||1}}
function sqScale(o){if(!o||!o._sq)return null;var e=(Date.now()-o._sq)/320;if(e>=1){o._sq=0;return null}var s=Math.sin(e*Math.PI*3)*(1-e)*.24*(o._sa||1);return[1-s*.7,1+s]}
function shkOff(){var t=Date.now(),dt=SHKT?(t-SHKT)/1000:0;SHKT=t;if(SHK<=0)return[0,0];SHK=Math.max(0,SHK-dt*1.6);var a=SHK*SHK*3.2/Math.max(1,cam.z*.5);return[Math.sin(t/16)*a,Math.sin(t/21+1)*a*.7]}
function drawShk(dt){var o=shkOff();cam.x+=o[0];cam.y+=o[1];try{draw(dt)}finally{cam.x-=o[0];cam.y-=o[1]}}
function popItem(ic,wx,wy){HPOP.push({ic:ic,x:wx,y:wy-6,vx:(Math.random()-.5)*20,vy:-70,t:Date.now()})}
function juiceDraw(){var t=Date.now();
 RINGS=RINGS.filter(function(r){var e=(t-r.t)/420;if(e>=1)return false;X.strokeStyle='rgba(255,246,176,'+(1-e)+')';X.lineWidth=1.5*(1-e)+.5;X.beginPath();X.ellipse(r.x,r.y,r.r*e,r.r*e*.6,0,0,7);X.stroke();return true});
 HPOP=HPOP.filter(function(p){var e=(t-p.t)/700;if(e>=1)return false;var dt=1/60;p.vy+=220*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;var im=SP[p.ic]||A[p.ic];if(im){var s=e<.15?.6+e*2.6:1;X.globalAlpha=e>.7?(1-e)/.3:1;X.drawImage(im,p.x-8*s,p.y-8*s,16*s,16*s);X.globalAlpha=1}return true})}

/* ================= FERRAMENTAS MELHORADAS (área 1×1 → 1×3 → 3×3) ================= */
function tlv(k){return(S.tl&&S.tl[k])||0}
function actQ(x,y,ox,oy){var k=key(x,y);PEND[k]=Date.now();enqueue(x,y,function(){delete PEND[k];actArea(x,y)},ox,oy)}
function actArea(x,y){var lv=(tool==='enxada'||tool==='regador')?tlv(tool):0;if(!lv){act(x,y);return}
 var D=DADOS.ferr[lv],alvo=D.ar.map(function(d){return[x+d[0],y+d[1]]}).filter(function(p){if(!inField(p[0],p[1]))return false;var k=key(p[0],p[1]);if(S.spr&&S.spr[k])return false;if(tool==='enxada')return!S.till[k]&&!S.crops[k];var c=S.crops[k];return c&&cropState(c).thirsty});
 if(!alvo.length){act(x,y);return}
 if(!useEn(Math.min(D.custo,alvo.length),tool==='enxada'?'arar':'regar'))return;
 var cx=x*TS+8,cy=y*TS+8;RINGS.push({x:cx,y:cy,r:lv>1?34:26,t:Date.now()});shake(lv>1?.32:.2);beep(jit(lv>1?220:300),.14,'triangle',.06);
 F.anim={k:tool==='enxada'?'fh':'fa',t:0,d:520};
 alvo.sort(function(a,b){return Math.hypot(a[0]-x,a[1]-y)-Math.hypot(b[0]-x,b[1]-y)}).forEach(function(p,i){setTimeout(function(){act(p[0],p[1],true)},i*60)})}

/* ================= ASPERSOR: rega sozinho as 8 casas em volta ================= */
function sprCover(){var m={},sz=fieldSize();for(var k in(S.spr||{})){var p=k.split(','),x=+p[0],y=+p[1],v=vagaEm(x,y);if(v&&v.t==='a'){for(var yy=FIELD.y;yy<FIELD.y+sz[1];yy++)for(var xx=v.x0;xx<=v.x1;xx++)m[key(xx,yy)]=k}else{for(var j=-1;j<=1;j++)for(var i=-1;i<=1;i++)if(i||j)m[key(x+i,y+j)]=k}}return m}
var SPRT={};
function sprTool(tx,ty){var k=key(tx,ty);S.spr=S.spr||{};
 if(S.spr[k]){delete S.spr[k];S.asp=(S.asp||0)+1;toast('Aspersor guardado.');beep(500,.06);adHud();save();return}
 if(S.crops[k]){toast('Escolha um canteiro vazio para o aspersor.');return}
 if(!(S.asp>0)){toast('Você não tem aspersor. Compre na Ferraria do Gabriel, na vila.',3200);return}
 S.asp--;S.spr[k]=1;S.till[k]=1;SPRT[k]=now();shake(.12);SFX.plant();particles(tx*TS+8,ty*TS+12,'#9ec5e8',8);float(tx*TS+8,ty*TS-6,null,'Aspersor instalado!');tip('aspersor','O aspersor rega sozinho as 8 casas em volta dele, até com o jogo fechado. Para tirar, use a ferramenta Aspersor nele.');adHud();save()}
function sprDraw(k,t){var p=k.split(','),x=+p[0]*TS,y=+p[1]*TS,on=t-(SPRT[k]||0)<1400;
 X.fillStyle='rgba(0,0,0,.2)';X.fillRect(x+4,y+12,8,2);X.fillStyle='#5b6470';X.fillRect(x+5,y+9,6,4);X.fillStyle='#8d98a6';X.fillRect(x+6,y+9,4,1);X.fillStyle='#3b4048';X.fillRect(x+7,y+5,2,4);X.fillStyle='#c9d3de';X.fillRect(x+6,y+4,4,2);
 var a=(t/90)%(Math.PI*2);X.fillStyle='#e8f0f8';X.fillRect(Math.round(x+7.5+Math.cos(a)*3),Math.round(y+4+Math.sin(a)*1.2),1,1);
 if(on){var e=(t-(SPRT[k]||0))/1400;X.fillStyle='rgba(170,215,255,'+(1-e)*.9+')';for(var i=0;i<12;i++){var an=i/12*Math.PI*2+t/300,r=4+e*16;X.fillRect(x+8+Math.cos(an)*r,y+6+Math.sin(an)*r*.6-Math.sin(e*Math.PI)*4,1,1)}}}

/* ================= MOINHO, FARINHA E PÃO ================= */
MACH.moinho={n:'Moinho',c:700,lv:5,sp:'mill',r:[{out:'farinha',in:{trigo:3},t:90},{out:'fuba',in:{milho:2},t:110}]};
MACH.forno.r.push({out:'pao',in:{farinha:2,ovo:1},t:150},{out:'broa',in:{fuba:2,leite:1},t:170});
(function(){var NI={farinha:['Farinha de trigo',75,'#efe8d8','#ffffff'],fuba:['Fubá',130,'#f0c02a','#ffe070'],pao:['Pão caseiro',170,'#c07a32','#f0c070'],broa:['Broa de fubá',280,'#d8a030','#ffd070']};
 for(var k in NI)(function(k,d){SP['i_'+k]=mk(16,16,function(x){rc(x,4,4,8,11,d[2]);rc(x,4,4,8,2,d[3]);rc(x,3,3,1,12,C.o);rc(x,12,3,1,12,C.o);rc(x,4,15,8,1,C.o);rc(x,4,2,8,2,'#c8b090');rc(x,4,2,8,1,C.o);rc(x,6,8,4,3,'#fff')});ITEMS[k]={n:d[0],p:d[1],ic:'i_'+k}})(k,NI[k]);
 SP.i_pao=mk(16,16,function(x){rc(x,2,7,12,6,'#3b2412');rc(x,3,6,10,6,'#c07a32');rc(x,4,5,8,2,'#d89448');rc(x,5,7,1,3,'#f0c070');rc(x,8,7,1,3,'#f0c070');rc(x,11,7,1,3,'#f0c070');rc(x,3,12,10,1,'#8a4e1c')});
 SP.i_broa=mk(16,16,function(x){rc(x,3,5,10,9,'#3b2412');rc(x,4,4,8,9,'#d8a030');rc(x,5,5,6,2,'#ffd070');rc(x,6,9,1,1,'#a06a18');rc(x,9,8,1,1,'#a06a18');rc(x,7,11,1,1,'#a06a18')});
 EAT.pao=20;EAT.broa=28;EAT.farinha=0;delete EAT.farinha;
 function mill(f){return mk(24,32,function(x){rc(x,7,14,10,17,'#3b2412');rc(x,8,15,8,15,'#d8c3a0');rc(x,8,15,8,2,'#b8a080');rc(x,10,24,4,6,'#6b4220');rc(x,11,18,2,2,'#4a7aa8');rc(x,6,12,12,3,'#8a3a22');rc(x,7,10,10,2,'#a8482a');rc(x,9,8,6,2,'#c05a32');
  var cx=12,cy=11,L=[[0,-1],[1,0],[0,1],[-1,0]],R=[[1,-1],[1,1],[-1,1],[-1,-1]],P=f%2?R:L;P.forEach(function(d){for(var i=2;i<10;i++){var px_=cx+d[0]*i,py_=cy+d[1]*i;if(px_>=0&&px_<24&&py_>=0&&py_<32){rc(x,px_,py_,1,1,'#5a3a1e');var ox=d[1]?1:0,oy=d[0]?1:0;if(i>3)rc(x,px_+ox,py_+oy,1,1,'#f4efe2')}}});rc(x,11,10,2,2,'#3b2412')})}
 for(var i=0;i<4;i++)SP['mill'+i]=mill(i)})();

/* comida com efeito */
function buffOn(k){return S.buf&&S.buf[k]>now()}
function eatBuff(k){var B=DADOS.buff[k];if(!B)return;S.buf=S.buf||{};S.buf[B.k]=now()+B.min*60000;toast(B.t,4000);beep(784,.08);setTimeout(function(){beep(1046,.1)},80)}

/* ================= CLIMA DO DIA ================= */
function hshS(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function climaHoje(){var td=today();if(climaHoje.d===td)return climaHoje.v;var P=DADOS.clima[season()]||[50,25,15,10],r=hshS('fz'+td)%100,ac=0,v='sol',K=['sol','chuva','neblina','tempestade'];for(var i=0;i<4;i++){ac+=P[i];if(r<ac){v=K[i];break}}climaHoje.d=td;climaHoje.v=v;return v}
var CLN={sol:'Sol',chuva:'Dia de chuva',neblina:'Neblina',tempestade:'Tempestade'};
function estacaoBonus(k){return(DADOS.estacao[season()]||[]).indexOf(k)>=0}
var RAIO=0;
function climaOverlay(t){var w=climaHoje();if(SCENE!=='fora')return;
 if(w==='neblina'){var g=X.createLinearGradient(0,0,0,VH);g.addColorStop(0,'rgba(235,240,245,.20)');g.addColorStop(1,'rgba(235,240,245,.45)');X.fillStyle=g;X.fillRect(0,0,VW,VH);X.fillStyle='rgba(255,255,255,.14)';for(var i=0;i<5;i++){var fx=((t/40+i*VW/2.5)%(VW+300))-150,fy=VH*(.2+i*.15);X.beginPath();X.ellipse(fx,fy,140,26,0,0,7);X.fill()}}
 if(w==='tempestade'){X.fillStyle='rgba(20,25,50,.30)';X.fillRect(0,0,VW,VH);if(S.rain>t&&!S.noFlash){if(!RAIO&&Math.random()<.004){RAIO=t;setTimeout(function(){beep(55,.6,'sawtooth',.05)},400)}if(RAIO){var e=(t-RAIO)/260;if(e>=1)RAIO=0;else{X.fillStyle='rgba(255,255,240,'+(e<.3?.28:.28*(1-e))+')';X.fillRect(0,0,VW,VH)}}}}}

/* ================= MORADORES: rotina, falas de contexto e presentes ================= */
var NPCV={},NPCOK=false;
function npcSprites(){if(NPCOK)return;NPCOK=true;var i=0;for(var k in DADOS.npc){(function(k,D,p){NPCV[k]={k:k,pre:p,x:0,y:0,on:false,a:0,fl:false};avBuild(D.av,D.hat,p,function(){})})(k,DADOS.npc[k],'n'+(i++)+'_')}}
function npcSpot(k){if(k==='cida'){var s=FZ_MAP.stand;return{x:s[0]*TS+8-26,y:s[1]*TS+20}}var P=POND;return{x:(P.x-0.6)*TS,y:(P.y+3)*TS}}
function npcHere(k){if(VISITA&&VISITA.k===k&&VISITA.on)return false;var D=DADOS.npc[k],d=new Date(),h=gHr(),dw=d.getDay(),w=climaHoje();if(D.folga.indexOf(dw)>=0)return false;
 if(k==='ze'){if(w==='tempestade')return false;if(w==='chuva'||w==='neblina'||dw===0)return h>=5&&h<19;return(h>=D.horas[0]&&h<D.horas[1])||(h>=D.horas[2]&&h<D.horas[3])}
 if(w==='tempestade')return h>=10&&h<15;return h>=D.horas[0]&&h<D.horas[1]}
function npcStep(dt){if(VISIT||SCENE!=='fora'||!AOK)return;npcSprites();for(var k in NPCV){var n=NPCV[k],sp=npcSpot(k),on=npcHere(k);if(on&&!n.on){n.on=true;n.x=sp.x+(k==='ze'?-60:60);n.y=sp.y;n.a=0}
  if(!on&&n.on&&!n.leave){n.leave=true;n.tx=sp.x+(k==='ze'?-60:60)}
  if(!n.on)continue;var tx=n.leave?n.tx:sp.x,dx=tx-n.x;n.mv=Math.abs(dx)>1;if(n.mv){n.x+=Math.sign(dx)*Math.min(Math.abs(dx),30*dt);n.fl=dx<0}else if(!n.leave){var fx=F.x-n.x;if(Math.abs(fx)>4)n.fl=fx<0}
  n.a=Math.min(1,n.a+dt*2);if(n.leave){n.a=Math.max(0,Math.min(n.a,Math.abs(tx-n.x)/60));if(!n.mv){n.on=false;n.leave=false}}}}
function npcDraw(n,t,at){var dd=n.mv?'e':'s',im=n.mv?A[n.pre+'fw_e'+(Math.floor(t/120)%6)]:A[n.pre+'fi_'+(Math.abs(F.x-n.x)>30?'e':'s')+(Math.floor(t/260)%4)];X.globalAlpha=n.a;
 if(im){var r=at(im,n.x,n.y+7,n.fl);n._r=r}else{X.fillStyle='#6b4220';X.fillRect(n.x-3,n.y-12,6,12);n._r={x:n.x-4,y:n.y-14,w:8,h:16}}
 if(n.k==='ze'&&!n.mv){X.strokeStyle='#5a3a1e';X.lineWidth=.8;X.beginPath();X.moveTo(n.x+5,n.y-6);X.lineTo(n.x+16,n.y-16);X.stroke();X.strokeStyle='rgba(255,255,255,.6)';X.lineWidth=.4;X.beginPath();X.moveTo(n.x+16,n.y-16);X.lineTo(n.x+19,n.y+2+Math.sin(t/500));X.stroke()}
 var D=DADOS.npc[n.k],nm=D.n;X.font='bold 5px Montserrat,sans-serif';X.textAlign='center';var w=mtw(nm)+4,ry=(n._r?n._r.y:n.y-20)-6;X.fillStyle='rgba(59,36,18,.75)';X.fillRect(n.x-w/2,ry,w,7);X.fillStyle='#fff';X.fillText(nm,n.x,ry+5);
 if(npcNovidade(n.k)&&!n.mv){var b=Math.sin(t/200)*1.5;X.fillStyle='#fbeccc';X.fillRect(n.x+6,ry-9+b,7,7);X.fillStyle='#3b2412';X.fillRect(n.x+9,ry-8+b,1,3);X.fillRect(n.x+9,ry-4+b,1,1)}X.globalAlpha=1}
function npcSt(k){S.npc=S.npc||{};return S.npc[k]||(S.npc[k]={pt:0,pres:'',fala:'',isca:''})}
function npcHearts(k){return Math.min(10,Math.floor(npcSt(k).pt/10))}
function npcNovidade(k){var s=npcSt(k);return s.fala!==today()}
function npcHit(w){for(var k in NPCV){var n=NPCV[k],r=n._r;if(n.on&&n.a>.5&&r&&w.x>=r.x-3&&w.x<r.x+r.w+3&&w.y>=r.y-3&&w.y<r.y+r.h+3)return n}return null}
function evLog(k,v){S.ev=S.ev||{};S.ev[k]={d:today(),v:v||1}}
function evOntem(k){var e=S.ev&&S.ev[k];return e&&dayDiff(e.d,today())<=1?e:null}
function npcLinha(k){var D=DADOS.npc[k],w=climaHoje(),sea=season(),dw=new Date().getDay(),hrt=npcHearts(k),L=[],ferr=tool,nomeJ=(AUTH&&AUTH.u)||'vizinho',hr=gHr();
 var cum=hr<12?'Bom dia':hr<18?'Boa tarde':'Boa noite';
 if(k==='cida'){
  if(dw===6)L.push('Sábado é dia de feira! Hoje os pedidos das lojas pagam 25% a mais. Capricha!');
  if(w==='chuva')L.push(cum+'! Com essa chuva a horta se rega sozinha, né? Aproveita pra cuidar das máquinas.');
  if(w==='tempestade')L.push('Credo, que temporal! Só vim rapidinho buscar as encomendas. Ladrão nenhum sai num tempo desses.');
  if(w==='neblina')L.push('Que neblina! Mal enxerguei a porteira. O Zé deve estar feliz, peixe gosta desse tempo.');
  if(ferr==='regador')L.push('Regando na hora certa a planta sai caprichada. O cliente sente a diferença!');
  if(ferr==='enxada')L.push('Enxada na mão, hein? Terra bem arada é meio caminho andado.');
  if(ferr==='adubo')L.push('Adubo bom é o segredo das três estrelas. As lojas adoram produto assim.');
  if(evOntem('ladrao'))L.push('Fiquei sabendo do ladrão na sua horta! Um cachorro esperto resolve isso rapidinho.');
  if(evOntem('dourada'))L.push('Uma colheita dourada! Todo mundo na loja já está comentando.');
  if(evOntem('rato'))L.push('Rato no Armazém? Arruma um gato, minha filha... digo, vizinho!');
  var ec=DADOS.estacao[sea]||[];if(ec.length){var c1=CROPS[ec[hshS(today()+k)%ec.length]];L.push('Nesta estação '+c1.n.toLowerCase()+' cresce mais rápido. As lojas vão querer bastante!')}
  if(S.lv>=5&&!(S.mach||[]).some(function(m){return m.k==='moinho'}))L.push('Já pensou num moinho? Trigo vira farinha, e farinha vira pão no forno. Pão caseiro vende que é uma beleza.');
  if(hrt>=5)L.push('Você é dos meus fornecedores preferidos, viu? Por isso seus pedidos pagam um pouquinho mais.');
  L.push(cum+'! Sou a Cida, das lojas Carinho da Terra. Tudo que você entrega nos pedidos vai fresquinho pras prateleiras.');
 }else{
  if(w==='chuva')L.push('Chuva é bom pra pescar! O peixe sobe pra comer e morde mais rápido.');
  if(w==='neblina')L.push('Na neblina aparecem os peixes mais raros. Fica esperto que eles fogem rápido.');
  if(w==='sol')L.push('Sol forte... os peixes ficam no fundo. Paciência é a isca mais barata.');
  if(ferr==='vara')L.push('Vara na mão! Segura firme quando fisgar: deixa o peixe dentro da rede verde.');
  if(evOntem('peixe'))L.push('Vi que você pegou um peixe bonito ontem. Tá virando pescador!');
  if(evOntem('pesca_perfeita'))L.push('Pesca perfeita, é? Nem eu faço isso todo dia!');
  if(dw===0)L.push('Domingo é dia de pescar o dia inteiro. Ninguém me tira daqui.');
  if(hrt>=2)L.push('Tenho umas minhocas sobrando. Isca deixa o peixe morder mais rápido e mais fácil de puxar.');
  L.push(cum+'! Zé, ao seu dispor. Pesco nesse lago desde menino.');
 }
 var s=npcSt(k),fe_=festaHoje();if(fe_&&fe_.fala[k]&&(s.n||0)%2===1)return fe_.fala[k];var i=hshS(today()+k+(s.n||0))%L.length;return L[i]}
function npcAbrir(n){var k=n.k,D=DADOS.npc[k],s=npcSt(k),first=s.fala!==today();if(first){s.fala=today();s.pt+=2}s.n=(s.n||0)+1;
 var extra='';if(k==='ze'&&npcHearts(k)>=2&&s.isca!==today()){s.isca=today();S.isca=(S.isca||0)+2;extra='<p class="fz-p small"><b>Seu Zé te deu 2 iscas!</b> Elas são usadas sozinhas quando você pesca.</p>'}
 save();var o=$('fzNpc');if(!o){o=document.createElement('div');o.id='fzNpc';o.className='fz-ov fz-npc';root.appendChild(o);o.addEventListener('click',function(e){var b=e.target.closest('[data-n]');if(e.target===o||(b&&b.dataset.n==='x')){o.classList.remove('on');return}if(!b)return;if(b.dataset.n==='gift'){npcPresentes(o.dataset.k);return}if(b.dataset.n==='dar'){npcDar(o.dataset.k,b.dataset.i)}})}
 o.dataset.k=k;var h=npcHearts(k),cor='';for(var i=0;i<10;i++)cor+='<i class="'+(i<h?'on':'')+'">♥</i>';
 o.innerHTML='<div class="fz-card"><div class="fz-npch"><img src="'+avIcon(D.av,D.hat)+'" alt=""><div><b>'+D.n+'</b><small>'+D.papel+'</small><span class="fz-hearts">'+cor+'</span></div></div><p class="fz-fala">“'+esc(npcLinha(k))+'”</p>'+extra+'<p class="fz-p small">'+D.premio+'</p><div class="fz-bb"><button class="fz-btn sm ghost" data-n="x">Tchau</button><button class="fz-btn sm" data-n="gift" '+(s.pres===today()?'disabled':'')+'>'+(s.pres===today()?'Presente de hoje entregue':'Dar um presente')+'</button></div></div>';o.classList.add('on');beep(jit(660),.05,'sine',.04)}
function npcPresentes(k){var o=$('fzNpc'),D=DADOS.npc[k],ks=Object.keys(S.inv).filter(function(x){return S.inv[x]>0&&ITEMS[x]});
 var h='<div class="fz-card"><b class="fz-npct">Presente para '+D.n+'</b><p class="fz-p small">Um presente por dia. Acertar o que a pessoa ama vale muito mais!</p>';if(!ks.length)h+='<p class="fz-empty">Seu Armazém está vazio.</p>';else{h+='<div class="fz-gifts">';ks.forEach(function(x){h+='<button data-n="dar" data-i="'+x+'"><img src="'+ic(x)+'" alt=""><span>'+ITEMS[x].n+'</span></button>'});h+='</div>'}
 o.innerHTML=h+'<div class="fz-bb"><button class="fz-btn sm ghost" data-n="x">Voltar</button></div></div>'}
function npcDar(k,it){var D=DADOS.npc[k],s=npcSt(k);if(s.pres===today()||!(S.inv[it]>0))return;S.inv[it]--;s.pres=today();var am=D.ama.indexOf(it)>=0,go=D.gosta.indexOf(it)>=0,pt=am?20:go?10:4,h0=npcHearts(k);s.pt=Math.min(100,s.pt+pt);
 var r=am?'Nossa, eu AMO isso! Como você sabia?':go?'Que gentileza, gostei muito!':'Obrigado, vizinho. Lembrança é sempre bem-vinda.';if(am){SFX.up();shake(.15)}else SFX.coin();
 var o=$('fzNpc');o.innerHTML='<div class="fz-card center"><img src="'+avIcon(D.av,D.hat)+'" alt="" style="width:64px;image-rendering:pixelated"><p class="fz-fala">“'+r+'”</p><p class="fz-p small">'+(npcHearts(k)>h0?'<b>+1 coração com '+D.n+'!</b>':'Amizade +'+pt)+'</p><button class="fz-btn sm" data-n="x">Fechar</button></div>';mprog('presente');save();hud()}
function ordBonus(){var b=1+npcHearts('cida')*.01;if(new Date().getDay()===6)b+=.25;var fe_=festaHoje();if(fe_)b+=fe_.ped;return b}
function tgtDraw(t){var lv=(tool==='enxada'||tool==='regador')?tlv(tool):0,ar=DADOS.ferr[lv].ar;
 if(hover){if(tool==='mao'||tool==='vara'||tool==='foice')ar=[[0,0]];ar.forEach(function(d){var x=hover.x+d[0],y=hover.y+d[1];if(!inFieldAll(x,y))return;X.strokeStyle=d[0]||d[1]?'rgba(255,255,255,.55)':'rgba(255,255,255,.95)';X.lineWidth=1;X.strokeRect(x*TS+.5,y*TS+.5,TS-1,TS-1)})}
 if(!F.t&&!F.q.length){PEND={};return}var pu=.5+.5*Math.sin(t/160),tn=Date.now();
 for(var k in PEND){if(tn-PEND[k]>30000){delete PEND[k];continue}var p=k.split(','),x=+p[0]*TS,y=+p[1]*TS,L=4;X.strokeStyle='rgba(255,210,58,'+(.55+.45*pu)+')';X.lineWidth=1;
  [[0,0,1,1],[TS,0,-1,1],[0,TS,1,-1],[TS,TS,-1,-1]].forEach(function(q){X.beginPath();X.moveTo(x+q[0]+.5*q[2],y+q[1]+L*q[3]);X.lineTo(x+q[0]+.5*q[2],y+q[1]+.5*q[3]);X.lineTo(x+q[0]+L*q[2],y+q[1]+.5*q[3]);X.stroke()})}}
SP.aspIc=mk(16,16,function(x){rc(x,4,10,8,5,'#3b4048');rc(x,5,10,6,4,'#5b6470');rc(x,6,10,4,1,'#8d98a6');rc(x,7,5,2,5,'#3b4048');rc(x,5,3,6,2,'#c9d3de');rc(x,2,2,1,1,'#7ec8ff');rc(x,13,2,1,1,'#7ec8ff');rc(x,1,5,1,1,'#7ec8ff');rc(x,14,5,1,1,'#7ec8ff')});
(function(){var tb=document.querySelector('.fz-tools');if(tb&&!tb.querySelector('[data-t=aspersor]')){var b=document.createElement('button');b.className='fz-tool';b.dataset.t='aspersor';b.setAttribute('aria-pressed','false');b.title='Aspersor: instale num canteiro vazio';b.style.display='none';b.innerHTML='<img src="'+SP.aspIc.toDataURL()+'" alt=""><span>Aspersor</span><b class="fz-adn" id="fzAspN">0</b>';b.onclick=function(){if(!(S.asp>0)&&!Object.keys(S.spr||{}).length){toast('Você ainda não tem aspersor. Compre na Ferraria do Gabriel, na cidade.',3500);return}setTool('aspersor')};tb.insertBefore(b,tb.querySelector('[data-t=vara]'))}})();
function aspHud(){var b=document.querySelector('.fz-tool[data-t=aspersor]'),n=S.asp||0,on=n>0||Object.keys(S.spr||{}).length>0||(S.lv||1)>=((DADOS.aspersor&&DADOS.aspersor.lv)||99);if(b)b.style.display=on?'':'none';var e=$('fzAspN');if(e){e.textContent=n;e.style.display=n?'':'none'}}
for(var mi_=0;mi_<4;mi_++)A['mill'+mi_]=SP['mill'+mi_];
/* ================= FESTAS DO CALENDÁRIO ================= */
HL[2].mach=Math.max(HL[2].mach,8);HL[3].mach=Math.max(HL[3].mach,10);
DADOS.festas=[
 {k:'natal',n:'Natal na Roça',cur:'Natal',de:'12-15',ate:'12-26',ped:.2,deco:'luz',premio:{m:150,it:'pao',q:2},
  fala:{cida:'Feliz Natal! As lojas estão cheias de cesta de Natal: os pedidos pagam 20% a mais até o dia 26.',ze:'Natal é tempo de peixe na ceia! Se pegar um grande, guarda pra família.'}},
 {k:'anonovo',n:'Ano Novo',cur:'Ano Novo',de:'12-27',ate:'01-02',ped:.15,deco:'luz',premio:{m:120,it:'uva',q:6},
  fala:{cida:'Ano novo, horta nova! Dizem que uva na virada dá sorte. Os pedidos pagam 15% a mais.',ze:'Ano que vem eu pego o peixe dourado. Todo ano eu digo isso...'}},
 {k:'colheita',n:'Festa da Colheita',cur:'Colheita',de:'04-20',ate:'04-30',ped:.2,deco:'band',premio:{m:150,it:'abobora',q:3},
  fala:{cida:'Festa da Colheita! É a época mais farta do ano: os pedidos pagam 20% a mais.',ze:'Na Festa da Colheita todo mundo traz alguma coisa. Eu trago peixe, claro.'}},
 {k:'junina',n:'Festa Junina',cur:'São João',de:'06-01',ate:'06-30',ped:.15,deco:'band',premio:{m:120,it:'milho',q:6},
  fala:{cida:'Arraiá na roça! Milho, pamonha e quentão: os pedidos pagam 15% a mais o mês todo.',ze:'Olha a fogueira! Peixe assado na brasa é a melhor comida junina, pode escrever.'}},
 {k:'flores',n:'Festa das Flores',cur:'Flores',de:'09-20',ate:'09-30',ped:.15,deco:'band',premio:{m:120,it:'girassol',q:4},
  fala:{cida:'Chegou a primavera! As lojas estão enfeitadas de flor e os pedidos pagam 15% a mais.',ze:'Primavera o peixe fica animado. Eu também.'}},
 {k:'criancas',n:'Dia das Crianças',cur:'Crianças',de:'10-10',ate:'10-12',ped:.1,deco:'band',premio:{m:100,it:'morango',q:6},
  fala:{cida:'Dia das Crianças! Os pequenos adoram morango: os pedidos pagam 10% a mais.',ze:'Quando eu era criança pescava lambari com vara de bambu. Bons tempos!'}}
];
function festaHoje(){var d=new Date(),md=('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2),L=DADOS.festas;
 for(var i=0;i<L.length;i++){var f=L[i];if(f.de<=f.ate?(md>=f.de&&md<=f.ate):(md>=f.de||md<=f.ate))return f}return null}
function festaAviso(){var f=festaHoje();if(!f||S.festaAv===today()||S.lv<2||(S.tut||0)<6)return;S.festaAv=today();setTimeout(function(){toast('🎉 '+f.n+'! Os pedidos das lojas pagam '+Math.round(f.ped*100)+'% a mais. Passe na barraca da festa, perto da Dona Cida, para pegar sua prenda.',6000)},2500)}
var BARRACA={x:888,y:118,w:50,h:40};
function festaHit(w){if(!festaHoje()||VISIT)return false;var b=BARRACA;return w.x>=b.x-b.w/2&&w.x<b.x+b.w/2&&w.y>=b.y-b.h&&w.y<b.y+4}
function festaAbrir(){var f=festaHoje();if(!f)return;var o=$('fzFesta');
 if(!o){o=document.createElement('div');o.id='fzFesta';o.className='fz-ov fz-npc';root.appendChild(o);o.addEventListener('click',function(e){var b=e.target.closest('[data-f]');if(e.target===o||(b&&b.dataset.f==='x')){o.classList.remove('on');return}if(b&&b.dataset.f==='prenda')festaPrenda()})}
 var P=f.premio,pego=S.festaP===today(),it=ITEMS[P.it];
 o.innerHTML='<div class="fz-card"><b class="fz-npct">🎉 '+f.n+'</b><p class="fz-fala">A barraca da festa está montada! Enquanto durar a festa, os pedidos das lojas pagam '+Math.round(f.ped*100)+'% a mais.</p><p class="fz-p small">Passe aqui todo dia para pegar uma prenda: '+P.m+' moedas'+(it?' e '+P.q+' '+it.n.toLowerCase():'')+'.</p><div class="fz-bb"><button class="fz-btn sm ghost" data-f="x">Fechar</button><button class="fz-btn sm" data-f="prenda" '+(pego?'disabled':'')+'>'+(pego?'Prenda de hoje já pega':'Pegar a prenda')+'</button></div></div>';
 o.classList.add('on');beep(jit(700),.05,'sine',.04)}
function festaPrenda(){var f=festaHoje();if(!f||S.festaP===today())return;var P=f.premio;S.festaP=today();S.coins+=P.m;if(ITEMS[P.it])add(P.it,P.q);
 SFX.coin();shake(.25);if(typeof confetti==='function')confetti();if(ITEMS[P.it])popItem(ITEMS[P.it].ic,BARRACA.x,BARRACA.y-30);float(BARRACA.x,BARRACA.y-40,null,'+'+P.m+' moedas');toast('Prenda da '+f.n+'!',3000);hud();save();festaAbrir()}
var FCOR=['#e8343a','#f6c445','#4caf50','#3f8fd8','#ffffff','#e86fb0'],VSEG={};
function varalSeg(deco,k,ph,pass){var key=deco+k+'_'+ph+'_'+pass;if(VSEG[key])return VSEG[key];return VSEG[key]=mk(pass+4,34,function(X){var sx=2,y0=3;
 X.fillStyle='#6b4220';X.fillRect(sx-1,y0-2,2,26);
 for(var i=0;i<=pass;i+=1){var u=i/pass,yy=Math.round(y0+Math.sin(u*Math.PI)*7);X.fillStyle='rgba(59,36,18,.7)';X.fillRect(sx+i,yy,1,1);
  if(i%6===3){var ci=(k+((i/6)|0))%FCOR.length;if(deco==='luz'){var on=(ph+ci)%3!==0;X.fillStyle=on?FCOR[ci]:'rgba(255,255,255,.25)';X.fillRect(sx+i-1,yy+1,2,2);if(on){X.globalAlpha=.25;X.fillRect(sx+i-2,yy,4,4);X.globalAlpha=1}}
   else{X.fillStyle=FCOR[ci];X.beginPath();X.moveTo(sx+i-2,yy+.5);X.lineTo(sx+i+2,yy+.5);X.lineTo(sx+i,yy+5);X.closePath();X.fill()}}}})}
function festaDraw(t){if(VISIT||SCENE!=='fora')return;var f=festaHoje();if(!f)return;
 var vw=VW/cam.z,vh=VH/cam.z,x0=Math.max(16,cam.x-20),x1=Math.min(WW-16,cam.x+vw+20);
 /* varal de bandeirinhas (ou pisca-pisca) sobre a estrada de cima */
 function varal(y0,a,b,pass){if(cam.y>y0+20||cam.y+vh<y0-30)return;for(var px=Math.floor(a/pass)*pass;px<b;px+=pass){var sx=px,ex=px+pass;if(ex<x0||sx>x1)continue;var k=((sx/6)|0)%FCOR.length,ph=f.deco==='luz'?(t/400|0)%3:0;X.drawImage(varalSeg(f.deco,k,ph,pass),sx-2,y0-3)}}
 varal(170,32,1100,96);
 /* barraca no lugar onde era a casa */
 var b=BARRACA,bx=b.x-24,by=b.y-38;if(bx>x1||bx+48<x0||cam.y>b.y+10||cam.y+vh<by)return;
 X.fillStyle='rgba(0,0,0,.18)';X.fillRect(bx+2,b.y-2,46,4);
 X.fillStyle='#6b4220';X.fillRect(bx+3,by+10,3,28);X.fillRect(bx+42,by+10,3,28);
 X.fillStyle='#8a5a2b';X.fillRect(bx+2,by+24,44,12);X.fillStyle='#a8743c';X.fillRect(bx+2,by+24,44,3);X.fillStyle='#3b2412';X.fillRect(bx+2,by+35,44,1);
 for(var s=0;s<8;s++){X.fillStyle=s%2?'#ffffff':(f.k==='natal'||f.k==='anonovo'?'#c8202a':'#e8343a');X.fillRect(bx+s*6,by+4,6,7);X.beginPath();X.moveTo(bx+s*6,by+11);X.lineTo(bx+s*6+6,by+11);X.lineTo(bx+s*6+3,by+14);X.closePath();X.fill()}
 X.fillStyle='#3b2412';X.fillRect(bx,by+3,48,1);
 var ic=ITEMS[f.premio.it];if(ic&&SP[ic.ic])X.drawImage(SP[ic.ic],bx+8,by+16);if(SP.i_pao)X.drawImage(SP.i_pao,bx+26,by+16);
 X.font='bold 5px Montserrat,sans-serif';X.textAlign='center';var nm=f.n,w=mtw(nm)+6;X.fillStyle='rgba(59,36,18,.85)';X.fillRect(b.x-w/2,by-8,w,8);X.fillStyle='#ffe066';X.fillText(nm,b.x,by-2);
 if(S.festaP!==today()){var bb=Math.sin(t/200)*1.5;X.fillStyle='#fbeccc';X.fillRect(b.x+w/2-2,by-17+bb,7,7);X.fillStyle='#3b2412';X.fillRect(b.x+w/2+1,by-16+bb,1,3);X.fillRect(b.x+w/2+1,by-12+bb,1,1)}}

/* ================= AUTOMAÇÃO: coletor e comedouro ================= */
DADOS.auto={col:{n:'Coletor das máquinas',c:1500,lv:8,d:'Recolhe sozinho o que as máquinas terminarem, direto para o Armazém. Os produtos dos animais você pega um a um.'},
 com:{n:'Comedouro automático',c:2600,lv:10,d:'Dá ração sozinho aos animais (paga com suas moedas, guardando sempre 50 de reserva).'}};
var AUTOG={},AUTOT=0;
function autoTick(t){var A_=S.auto||{};if(!A_.col&&!A_.com)return;if(autoTick.n&&t<autoTick.n)return;autoTick.n=t+1500;var mudou=false;
 if(A_.col){S.mach.forEach(function(m){if(!m.up&&m.j&&t>=m.j.e&&invTot()<siloCap()){var q=m.j.q||1;add(m.j.out,q);AUTOG[m.j.out]=(AUTOG[m.j.out]||0)+q;mprog('produzir');m.j=null;mudou=true}})}
 if(A_.com)S.animals.forEach(function(a){var D=ANIMALS[a.k];if(!a.r&&S.coins>=D.feed+50){S.coins-=D.feed;a.r=t+D.t*1000;mudou=true}});
 if(mudou){save();hud()}
 if(Object.keys(AUTOG).length&&t-AUTOT>45000){AUTOT=t;var tx=Object.keys(AUTOG).map(function(k){return AUTOG[k]+' '+(ITEMS[k]?ITEMS[k].n.toLowerCase():k)}).join(', ');AUTOG={};toast('O coletor guardou no Armazém: '+tx+'.',3500)}}

/* ================= MINHOCÁRIO: minhocas viram isca para a pesca ================= */
MACH.minhocario={n:'Minhocário',c:380,lv:3,sp:'worm',r:[{out:'minhoca',in:{cenoura:1},t:90},{out:'minhoca',in:{batata:1},t:90}]};
(function(){SP.i_minhoca=mk(16,16,function(x){rc(x,2,11,12,3,'#5a3a1e');rc(x,3,10,10,2,'#7a5030');rc(x,4,6,2,5,'#d86a7a');rc(x,5,5,3,2,'#d86a7a');rc(x,8,6,2,4,'#d86a7a');rc(x,9,9,3,2,'#d86a7a');rc(x,5,5,1,1,'#3b2412');rc(x,10,9,2,1,'#f09aa8')});
 ITEMS.minhoca={n:'Minhoca',p:8,ic:'i_minhoca'};
 function worm(f){return mk(24,32,function(x){rc(x,2,14,20,16,'#3b2412');rc(x,3,15,18,14,'#a8743c');rc(x,3,15,18,2,'#c89050');rc(x,3,21,18,1,'#8a5a2b');rc(x,4,17,16,4,'#5a3a1e');rc(x,4,17,16,1,'#7a5030');
  rc(x,6,12,12,2,'#6b8a3a');rc(x,8,10,8,2,'#8fd14f');rc(x,5,24,14,1,'#3b2412');
  var P=[[6,17],[11,16],[15,18]];P.forEach(function(p,i){var up=(f+i)%2;rc(x,p[0],p[1]-up,2,1+up,'#d86a7a');if(up)rc(x,p[0]+1,p[1]-2,1,1,'#f09aa8')})})}
 for(var i=0;i<4;i++){SP['worm'+i]=worm(i);A['worm'+i]=SP['worm'+i]}})();

S=fresh();S.till={};S.tips={};drawBG();fillOrders();
resize();addEventListener('resize',resize);
cam.z=clamp(VW<600?2.4:2.6,cam.minZ,6);centerOn(VW<600?F.x:18*TS,VW<600?F.y+20:13*TS);
window.__fz={get S(){return S},cam:cam,toScreen:function(wx,wy){var r=cv.getBoundingClientRect();return{x:r.left+(wx-cam.x)*cam.z,y:r.top+(wy-cam.y)*cam.z}},get AUTH(){return AUTH}};
hud();setTool('mao');$('fzIntro').classList.remove('on');rebuildOcc();rebuildNat();
function boot(st){var had=!!st;if(VISIT)endVisit();if(SCENE==='casa')exitHouse();if(XSC[SCENE])xExit(true);S=st?Object.assign(fresh(),st):fresh();S.till=S.till||{};S.tips=S.tips||{};S.house=S.house||{lv:1};S.pens=S.pens||{};S.cut=S.cut||{};S.animals.forEach(function(a){if(!S.pens[a.k])S.pens[a.k]={st:'ok'}});migrate();rebuildOcc();rebuildPens();rebuildNat();rebuildHouse();obrasTick();TIPQ=[];TIPC=null;if(!had)fillOrders();drawBG();
 skinApply();dailyCheck();msCheck();if(had)offline();renderSeeds();hud();setTool(had?'enxada':'mao');redeemFromURL();couponRetry();acctUI();save();
 var z=fieldSize();F.x=(FIELD.x+z[0]/2)*TS;F.y=(FIELD.y-1)*TS+12;F.q=[];F.t=null;QEND=null;centerOn((FIELD.x+z[0]/2)*TS,(FIELD.y+z[1]/2)*TS);
 if(had&&S.login&&!S.login.claimed)setTimeout(function(){openPanel('diario')},900);
 if(!had){avEditor(true)}else musStart()}
$('fzGoField').onclick=function(){var z=fieldSize();centerOn((FIELD.x+z[0]/2)*TS,(FIELD.y+z[1]/2)*TS)};$('fzMis').onclick=function(){msCheck();openPanel('missoes')};
(function(){var I=$('fzIntro'),B=$('fzStart'),lb=B.textContent,shown=false,t0=0;setInterval(function(){var vis=I.classList.contains('on')&&!$('fzAuth').classList.contains('on')&&!$('fzSplash');if(!vis){shown=false;return}if(!shown){shown=true;t0=Date.now()}var n=3-Math.floor((Date.now()-t0)/1000);B.disabled=n>0;B.classList.toggle('wait',n>0);B.textContent=n>0?lb+' ('+n+')':lb},200)})();
$('fzStart').onclick=function(){if(this.disabled)return;$('fzIntro').classList.remove('on');beep(660,.05);musStart();S.coach=S.coach||0;coachPan=-1};
$('fzAcct').onclick=function(){openPanel('conta')};$('fzEn').onclick=function(){var v=Math.floor(enNow()),M=enMax();toast(v>=M?'Energia cheia! Arar, regar, pescar e cortar usam energia.':'Energia '+v+'/'+M+'. Fica cheia em '+fmt(enLeft())+'. Comer algo do Armazém também recarrega.',4000)};var FSE=document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen;var IMM=false,FSTRY=false,COARSE=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches),IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function fsOn(){var d=document;return!!(d.fullscreenElement||d.webkitFullscreenElement)}
/* ================= INSTALAR (tela cheia de verdade, sem barras do navegador) ================= */
var BIP=null;addEventListener('beforeinstallprompt',function(e){e.preventDefault();BIP=e;instUI()});
function isStandalone(){return!!(navigator.standalone||(window.matchMedia&&matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches))}
function instUI(){if(isStandalone())return;var sp=$('fzSplash'),go=$('fzSpGo');if(!sp||!go||$('fzInst'))return;if(!(IOS||BIP))return;var b=document.createElement('button');b.id='fzInst';b.type='button';b.className='fz-inst';b.textContent=IOS?'Jogar em tela cheia no iPhone':'Instalar o jogo (tela cheia)';go.parentNode.insertBefore(b,go.nextSibling);
 b.onclick=function(e){e.stopPropagation();if(BIP){BIP.prompt();BIP.userChoice&&BIP.userChoice.then(function(){BIP=null;b.remove()});return}instHelp()}}
function instHelp(){var o=$('fzInstH');if(!o){o=document.createElement('div');o.id='fzInstH';o.className='fz-insth';o.innerHTML='<div class="fz-card center"><h2>Tela cheia no iPhone</h2><ol><li>No Safari, toque em <b>Compartilhar</b> <svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 3v12M7 8l5-5 5 5M5 12v8h14v-8" fill="none" stroke="#2a6fdb" stroke-width="2"/></svg> (na barra de baixo).</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li><li>Abra a <b>Fazendinha</b> pelo ícone novo: o jogo ocupa a tela toda, sem as barras do navegador.</li></ol><button class="btn lar" type="button">Entendi</button></div>';(document.querySelector('.fz-root')||document.body).appendChild(o);o.querySelector('button').onclick=function(){o.classList.remove('on')}}o.classList.add('on')}
function fsReq(){if(!FSE||fsOn())return;FSTRY=true;try{var de=document.documentElement,p=(de.requestFullscreen||de.webkitRequestFullscreen).call(de,{navigationUI:'hide'});if(p&&p.catch)p.catch(function(){})}catch(e){}}
function immSet(on,real){IMM=on;document.documentElement.classList.toggle('fz-imm',on);try{localStorage.setItem('fz-imm',on?'1':'0')}catch(e){}
 if(on&&real)fsReq();if(!on&&fsOn()){var d=document;(d.exitFullscreen||d.webkitExitFullscreen).call(d)}
 var b=$('fzFull');b.classList.toggle('on',on);b.setAttribute('aria-label',on?'Sair da tela cheia':'Tela cheia');b.title=on?'Sair da tela cheia':'Tela cheia';
 [60,350,900].forEach(function(ms){setTimeout(function(){resize();clampCam()},ms)});
 if(on&&IOS&&!navigator.standalone){var tk='fz-iostip';if(!lsGet(tk)){lsSet(tk,'1');setTimeout(function(){toast('Dica: no iPhone, toque em Compartilhar e depois em "Adicionar à Tela de Início". O jogo abre sem a barra do Safari, em tela cheia de verdade.',7000)},2500)}}}
$('fzFull').onclick=function(){immSet(!IMM,true);if(IMM&&IOS&&!isStandalone())instHelp()};
root.addEventListener('pointerup',function(){if(IMM&&COARSE&&!FSTRY)fsReq()});
if(COARSE&&lsGet('fz-imm')!=='0')immSet(true,false);['fullscreenchange','webkitfullscreenchange'].forEach(function(ev){document.addEventListener(ev,function(){setTimeout(function(){resize();clampCam()},80)})});$('fzDecor').onclick=function(){toggleDecor()};$('fzVis').onclick=function(){if(VISIT)endVisit();openPanel('visitar')};$('fzMaster').onclick=function(){openPanel('master')};
/* tela de abertura com o ícone do jogo: carrega e depois mostra "Jogar" (o toque também libera a tela cheia no Android) */
(function(){var sp=$('fzSplash');if(!sp)return;var t0=Date.now();
 function ready(){var g=$('fzSpGo'),b=$('fzSpBar');if(b)b.style.display='none';if(g){g.hidden=false;g.focus&&g.focus()}}
 function off(){if(IMM&&COARSE)fsReq();sp.classList.add('off');setTimeout(function(){if(sp.parentNode)sp.parentNode.removeChild(sp)},700);[80,500].forEach(function(ms){setTimeout(function(){resize();clampCam()},ms)})}
 $('fzSpGo').onclick=off;
 var iv=setInterval(function(){var el=Date.now()-t0;if((AOK&&el>900)||el>8000){clearInterval(iv);ready()}},150)})();
/* ================= VIDA NA FAZENDA: casa móvel, telhado, visitas na porta, diário de campo, estações e bichos que reagem ================= */
var ROOFS=[{n:'Vermelho',sw:'#c4482a'},{n:'Azul',h:212,sw:'#3a6fc4'},{n:'Verde',h:118,sw:'#4a9a3a'},{n:'Roxo',h:280,sw:'#8a4ac4'},{n:'Grafite',h:215,s:.12,sw:'#5a5f66'},{n:'Telha laranja',h:26,sw:'#e07a2a'},{n:'Rosa',h:335,sw:'#d8608a'}];
function rgb2hsl(r,g,b){r/=255;g/=255;b/=255;var mx=Math.max(r,g,b),mn=Math.min(r,g,b),h=0,s=0,l=(mx+mn)/2;if(mx!==mn){var d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}return[h,s,l]}
function hsl2rgb(h,s,l){h=((h%360)+360)%360/360;function f(p,q,t){if(t<0)t+=1;if(t>1)t-=1;if(t<1/6)return p+(q-p)*6*t;if(t<1/2)return q;if(t<2/3)return p+(q-p)*(2/3-t)*6;return p}if(!s)return[l*255,l*255,l*255];var q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;return[f(p,q,h+1/3)*255,f(p,q,h)*255,f(p,q,h-1/3)*255]}
/* troca a cor das telhas (pixels vermelhos do telhado) mantendo luz e sombra */
function roofIm(im,i){if(!im||!i||!ROOFS[i])return im;im._roof=im._roof||{};if(im._roof[i])return im._roof[i];var R=ROOFS[i],c=mk(im.width,im.height,function(x){x.drawImage(im,0,0)}),x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height),a=d.data,top=Math.round(c.height*.62);
 for(var y=0;y<top;y++)for(var xx=0;xx<c.width;xx++){var o=(y*c.width+xx)*4;if(a[o+3]<10)continue;var hs=rgb2hsl(a[o],a[o+1],a[o+2]);if((hs[0]<16||hs[0]>340)&&hs[1]>.3&&hs[2]>.12&&hs[2]<.78){var nv=hsl2rgb(R.h,R.s!==undefined?R.s:Math.min(1,hs[1]*.95),hs[2]);a[o]=nv[0];a[o+1]=nv[1];a[o+2]=nv[2]}}
 x.putImageData(d,0,0);im._roof[i]=c;return c}
function houseCols(){var r=houseRect();if(!r)return 5;return Math.floor((r.x+r.w-5)/TS)-Math.floor((r.x+4)/TS)+1}
function canHouse(x,y){var fw=(CATK.__casa||{}).fw||5;if(y-3<9||y+2>=MH-1||x<1||x+fw>=MW-1)return false;
 for(var j=y-2;j<=y+2;j++)for(var i=x;i<x+fw;i++){if(WALK0[j].charAt(i)==='#'||terr(i,j)==='w')return false;var k=i+','+j;if(PENB[k]||SCENB[k]||inFieldAll(i,j)||inPen(i,j)||slotNear(i,j))return false;var o=OCC[k];if(o&&(j<=y||!o.flat))return false}
 var im=houseIm(),cx=(x+Math.floor((fw-1)/2))*TS+8,by=(y+1)*TS,hx=cx-im.width/2,hy=by-im.height;
 for(var n=0;n<STATIC.length;n++){var s=STATIC[n];if(!s.c||s.n==='house'||s.n==='mailbox'||s.n==='shipbox'||s.n==='chest')continue;if(s.x<hx+im.width-6&&s.x+s.w>hx+6&&s.y<by&&s.y+s.h>by-TS*3)return false}return true}
function startHouseMove(){if(SCENE==='casa'){toast('Saia de casa para mudar ela de lugar.');return}if(VISIT)return;closePanel();popClose();var fw=houseCols();CATK.__casa={k:'__casa',n:'Casa',fw:fw,fh:3};var hp=housePos();MODE='place';SEL=null;GHOST={k:'__casa',x:hp[0]-Math.floor((fw-1)/2),y:hp[1],fl:0};decoBar();toast('Toque onde quer a casa. O verde mostra que ela cabe. Depois aperte Colocar.',4500)}
function vidaAct(d){var a=d.a;
 if(a==='roof'){S.roof=+d.v||0;SFX.plant();save();renderPanel();return true}
 if(a==='hmove'){startHouseMove();return true}
 if(a==='cing'){var pr=+d.p;if(S.coins<pr){toast('Faltam moedas.');return true}S.coins-=pr;add(d.k,1);SFX.coin();save();hud();renderPanel();return true}
 if(a==='cesp'){var c=((S.espada||0)+1)*400;if(S.coins<c)return true;S.coins-=c;S.espada=(S.espada||0)+1;SFX.up();save();hud();renderPanel();toast(ESPN[espLv()]+'! Use na mina: toque num bicho para atacar.',3600);return true}
 if(a==='clant'){if(S.coins<600||S.lanterna)return true;S.coins-=600;S.lanterna=1;save();hud();renderPanel();toast('Lanterna nova!');return true}
 if(a==='cmont'){var pc=d.k==='cavalo'?3000:900;if(S.coins<pc)return true;S.coins-=pc;S.mont=S.mont||{};S.mont[d.k]=1;SFX.up();confetti&&confetti();save();hud();renderPanel();montBtn();toast(d.k==='cavalo'?'Seu cavalo está pronto! Toque em Montar.':'Bicicleta nova! Toque em Pedalar.',4000);return true}
 if(a==='montar'){montar(d.k);return true}
 return false}

/* ---------- kit inicial: o quintal é do jogador ---------- */
function kitQuintal(){if(VISIT||!AUTH||S.kitQ)return;S.kitQ=1;S.dinv=S.dinv||{};var K={pv_pedra:10,x_fcb:8,x_fgb:1,flower0:2,flower1:2,flower4:1,bushT:2,lamp3:2,dc253:1};for(var k in K)S.dinv[k]=(S.dinv[k]||0)+K[k];save();setTimeout(function(){toast('Presente: Kit do Quintal! Caminho de pedras, cerquinha, flores, lanternas e um banco. Monte do seu jeito no botão Decorar.',6000)},2500)}

/* ---------- visitas na porta de manhã ---------- */
var VISITA=null;
var VFALA={cafe:'Bom dia, vizinho! Passei pra tomar um cafezinho com você.',troca:'Trouxe umas sementes raras lá da cidade. Quer trocar?',regar:'Dia corrido, né? Deixa que eu rego metade da sua horta!'};
function visitaPonto(){var hp=housePos();return{x:hp[0]*TS+8+14,y:(hp[1]+1)*TS+12}}
function visitaElegivel(){var hz=0;for(var k in DADOS.npc)hz+=npcHearts(k);return hz>=1||(S.place||[]).length>=5||S.lv>=3}
function visitaStep(dt,t){if(VISIT||SCENE!=='fora'||!AOK||!AUTH)return;S.vis=S.vis||{};var h=gHr(),td=today();
 if(!VISITA){if(S.vis.d!==td&&h>=6&&h<11.5&&visitaElegivel()){var hh=hshS(td+(AUTH.u||''));S.vis={d:td};if(hh%100<80){var ks=Object.keys(DADOS.npc),k=(hh>>5)%5<4?vEscolhe(hh):ks[hh%ks.length],R=['cafe','troca'];if(Object.keys(S.crops).length>=3)R.push('regar');S.vis.k=k;S.vis.req=VNPC[k]?(VROLE[k]==='fazendeira'?'troca':'vila'):R[(hh>>3)%R.length];visitaNasce(false);toast(vNome(k)+' está batendo na sua porta!',3500);SFX.plant()}save()}
  else if(S.vis.d===td&&S.vis.k&&!S.vis.done&&h<12)visitaNasce(true);return}
 var V=VISITA,P=visitaPonto();if(!V.leave&&(h>=12||S.vis.done)){V.leave=true;V.tx=P.x+90}
 var tx=V.leave?V.tx:P.x,ty=P.y,dx=tx-V.x,dy=ty-V.y,dd=Math.hypot(dx,dy);V.mv=dd>1;if(V.mv){var st=Math.min(dd,32*dt);V.x+=dx/dd*st;V.y+=dy/dd*st;V.fl=dx<0}else if(!V.leave)V.fl=F.x<V.x;
 V.a=Math.min(1,V.a+dt*2);if(V.leave){V.a=Math.max(0,Math.min(V.a,dd/60));if(!V.mv)VISITA=null}}
function visitaNasce(naPorta){npcSprites();var P=visitaPonto();VISITA={k:S.vis.k,req:S.vis.req,x:naPorta?P.x:P.x+80,y:P.y,a:naPorta?1:0,on:true,fl:true}}
function visitaDraw(t,at){var V=VISITA;if(!V)return;var n=NPCV[V.k]||{pre:''},im=VNPC[V.k]?(V.mv?xaf('p_'+V.k+'_e',Math.floor(t/120)%6):xaf('p_'+V.k+'_i',Math.floor(t/260)%4)):V.mv?A[n.pre+'fw_e'+(Math.floor(t/120)%6)]:A[n.pre+'fi_s'+(Math.floor(t/260)%4)];X.globalAlpha=V.a;
 if(im)V._r=at(im,V.x,V.y+7,V.fl);else{X.fillStyle='#6b4220';X.fillRect(V.x-3,V.y-12,6,12);V._r={x:V.x-4,y:V.y-14,w:8,h:16}}
 var nm=vNome(V.k);X.font='bold 5px Montserrat,sans-serif';X.textAlign='center';var w=mtw(nm)+4,ry=V._r.y-6;X.fillStyle='rgba(59,36,18,.75)';X.fillRect(V.x-w/2,ry,w,7);X.fillStyle='#fff';X.fillText(nm,V.x,ry+5);
 if(!V.mv&&!V.leave){var b=Math.round(Math.sin(t/220)*1.5),bx=V.x,by=ry-3+b;X.fillStyle='#3b2412';X.fillRect(bx-7,by-13,15,13);X.fillStyle='#fffaf0';X.fillRect(bx-6,by-12,13,11);X.fillRect(bx-1,by,3,2);visitaIcone(bx,by-6,V.req)}X.globalAlpha=1}
function visitaIcone(cx,cy,req){if(req==='cafe'){X.fillStyle='#fff';X.fillRect(cx-4,cy-2,7,5);X.fillStyle='#6b4220';X.fillRect(cx-3,cy-2,5,1);X.fillStyle='#3b2412';X.fillRect(cx-4,cy+3,7,1);X.fillRect(cx+3,cy-1,2,1);X.fillRect(cx+4,cy,1,2);X.fillStyle='#c8c8c8';X.fillRect(cx-2,cy-5,1,2);X.fillRect(cx,cy-6,1,2)}
 else if(req==='troca'){var sb=SP.t_seed||A.t_seed;X.fillStyle='#b98a4a';X.fillRect(cx-3,cy-3,6,7);X.fillStyle='#7a5428';X.fillRect(cx-3,cy-3,6,1);X.fillStyle='#4f8f2b';X.fillRect(cx-1,cy-6,2,3);X.fillRect(cx-3,cy-5,2,1);X.fillRect(cx+1,cy-5,2,1)}
 else if(req==='vila'){X.fillStyle='#c0261c';X.fillRect(cx-1,cy-5,2,6);X.fillRect(cx-1,cy+2,2,2)}else{X.fillStyle='#2f86d6';X.fillRect(cx-2,cy-1,5,5);X.fillRect(cx-1,cy-3,3,2);X.fillRect(cx,cy-4,1,1);X.fillStyle='#9fd4ff';X.fillRect(cx-1,cy,1,2)}}
function visitaAbrir(){var V=VISITA;if(!V||V.leave)return;if(VNPC[V.k]&&V.req!=='troca'){vAbrir(V);return}var k=V.k,nm=vNome(k),s=npcSt(k);diaReg('visita');
 function fim(msg){S.vis.done=1;V.leave=true;V.tx=V.x+90;if(msg)toast(msg,3500);save();hud()}
 if(V.req==='cafe'){popMenu(V.x,V.y-22,nm+': '+VFALA.cafe,[['Servir café · 5 moedas',function(){if(S.coins<5){toast('Faltam moedas para o café.');return}S.coins-=5;s.pt+=4;var ks=Object.keys(CROPS).filter(function(c){return CROPS[c].lv<=S.lv}),c=ks[hshS(today()+k)%ks.length];var msg;if(Math.random()<.5){S.seeds[c]=(S.seeds[c]||0)+2;renderSeeds();msg=nm+' adorou o café e deixou 2 sementes de '+CROPS[c].n.toLowerCase()+'!'}else{S.adubo=(S.adubo||0)+1;adHud();msg=nm+' adorou o café e deixou 1 adubo de presente!'}beep(784,.06);float(V.x,V.y-24,null,'♥ +amizade');fim(msg)}],['Hoje não',function(){fim(nm+' foi embora. Fica pra próxima!')}]]);return}
 if(V.req==='troca'){var cand=Object.keys(S.inv).filter(function(i){return CROPS[i]&&S.inv[i]>=2}),uns=Object.keys(CROPS).filter(function(c){return CROPS[c].lv<=S.lv}).sort(function(a,b){return CROPS[b].lv-CROPS[a].lv});
  if(!cand.length){popMenu(V.x,V.y-22,nm+': Trouxe sementes raras, mas você ainda não tem colheita para trocar. Guarde 2 de alguma colheita no Armazém!',[['Combinado',function(){fim()}]]);return}
  var want=cand[hshS(today()+'t')%cand.length],rare=uns.filter(function(c){return c!==want})[0]||uns[0];
  popMenu(V.x,V.y-22,nm+': Troco 3 sementes de '+CROPS[rare].n.toLowerCase()+' por 2 de '+ITEMS[want].n.toLowerCase()+' do seu armazém. Topa?',[['Trocar',function(){if((S.inv[want]||0)<2){toast('Você não tem mais 2 de '+ITEMS[want].n.toLowerCase()+'.');return}S.inv[want]-=2;S.seeds[rare]=(S.seeds[rare]||0)+3;s.pt+=3;renderSeeds();SFX.harvest();fim('Troca feita! +3 sementes de '+CROPS[rare].n.toLowerCase()+'.')}],['Não, obrigado',function(){fim()}]]);return}
 popMenu(V.x,V.y-22,nm+': '+VFALA.regar,[['Aceitar ajuda',function(){var L=Object.keys(S.crops).filter(function(q){var c=S.crops[q];return!c.p&&c.w<1&&c.g<CROPS[c.c].t*1000});L=L.slice(0,Math.max(1,Math.ceil(L.length/2)));var n=0;L.forEach(function(q){var c=S.crops[q];c.w=nextW(c);c.d=0;c.wet=1;n++;var p=q.split(',');particles(+p[0]*TS+8,+p[1]*TS+8,C.waterL,6)});s.pt+=2;SFX.water();fim(n?nm+' regou '+n+' canteiro'+(n>1?'s':'')+' pra você!':'Sua horta já estava regadinha! '+nm+' só passou pra dar bom dia.')}],['Pode deixar, eu rego',function(){fim()}]])}

/* ---------- diário de campo ---------- */
var DIA=[
 {k:'coelho',n:'Coelho no capim',d:'Toque num coelho',r:15,ic:'rab0'},{k:'coelho_chuva',n:'Coelho na chuva',d:'Um coelho em dia de chuva',r:30,ic:'rabw0'},{k:'coelho_noite',n:'Coelho ao luar',d:'Um coelho depois que escurece',r:30,ic:'rab1'},
 {k:'pato',n:'Pato no rio',d:'Toque num pato nadando',r:15,ic:'duckw0'},{k:'pato_chuva',n:'Pato na chuva',d:'Pato nadando enquanto chove',r:30,ic:'duckb0'},
 {k:'passaro',n:'Passarinho no galho',d:'Um passarinho pousado na árvore',r:15,ic:'crow'},{k:'passaro_voo',n:'Passarinho voando',d:'Toque num passarinho em pleno voo',r:25,ic:'crowf2'},{k:'passaro_chao',n:'Passarinho ciscando',d:'Chegue de mansinho num passarinho no chão',r:20,ic:'crow'},
 {k:'borboleta',n:'Borboleta',d:'Toque numa borboleta',r:15,ic:'bf0_0'},{k:'borboleta_cedo',n:'Borboleta de manhã cedo',d:'Uma borboleta antes das 9h',r:30,ic:'bf3_0'},{k:'borboleta_tarde',n:'Borboleta no fim da tarde',d:'Uma borboleta entre 16h30 e 19h',r:30,ic:'bf6_0'},
 {k:'sapo',n:'Sapo na beira d\'água',d:'Toque num sapo antes que ele pule',r:20,ic:'sapo0'},{k:'sapo_pulo',n:'Sapo pulando na água',d:'Chegue perto de um sapo',r:25,ic:'sapo1'},
 {k:'vagalume',n:'Vaga-lumes de verão',d:'Noite de verão, perto da grama',r:40,ic:'vaga'},{k:'folhas',n:'Folhas secas de outono',d:'Varra um montinho de folhas no outono',r:20,ic:'folhas'},{k:'poca',n:'Poça refletindo o céu',d:'Depois da chuva, toque numa poça',r:25,ic:'poca'},
 {k:'cachoeira',n:'A cachoeira',d:'Toque numa cachoeira do rio',r:20,ic:'lily'},{k:'painel_carinho',n:'Painel Carinho da Terra',d:'Toque no painel da beira do rio',r:15,ic:'sign_carinho'},{k:'painel_minas',n:'Painel Minas Frutt',d:'Toque no outro painel do rio',r:15,ic:'sign_minas'},{k:'painel_abc',n:'Painel ABC San Marino',d:'Perto do lago',r:15,ic:'sign_abc'},{k:'silo',n:'Silo antigo',d:'Ao lado da sua casa',r:15,ic:'silo'},
 {k:'ze',n:'Seu Zé pescando',d:'Encontre o Seu Zé no lago',r:20,ic:'t_rod'},{k:'cida',n:'Dona Cida na barraca',d:'Visite a Dona Cida',r:20,ic:'board'},{k:'visita',n:'Visita na porta de casa',d:'Receba alguém de manhã',r:25,ic:'mailbox'},{k:'fogueira',n:'Noite de fogueira',d:'Toque numa fogueira acesa à noite',r:30,ic:'fogo0'}];
var DIAK={};DIA.forEach(function(e){DIAK[e.k]=e});
var FOTO=0;
function diaReg(k){if(VISIT||!AUTH)return false;if(S.lv<2&&(S.tut||0)<4)return false;S.dia=S.dia||{};if(S.dia[k]||!DIAK[k])return false;var e=DIAK[k],d=new Date();S.dia[k]=d.getDate()+'/'+(d.getMonth()+1);FOTO=Date.now();beep(1400,.03,'square',.03);setTimeout(function(){beep(900,.05,'triangle',.04)},70);
 S.coins+=e.r;gain(4,0);toast('📷 Diário de campo: '+e.n+' · +'+e.r+' moedas',3500);var n=Object.keys(S.dia).length,B={5:50,10:120,15:200};B[DIA.length]=400;if(B[n]){S.coins+=B[n];setTimeout(function(){toast(n===DIA.length?'Diário completo! Você é um explorador de verdade. +'+B[n]+' moedas':'Explorador: '+n+' registros no diário! +'+B[n]+' moedas',4500)},3600)}save();hud();diaHud();return true}
function diaHud(){var e=$('fzDiaN');if(e){var n=Object.keys(S.dia||{}).length;e.textContent=n+'/'+DIA.length;e.style.display=''}}
function renderDiario(){var T=$('fzPTitle');T.textContent='Diário de campo';var got=S.dia||{},n=DIA.filter(function(e){return got[e.k]}).length;
 var h='<p class="fz-p">Observe a fazenda com calma: toque nos bichos, nas paisagens e nos momentos especiais para registrar. Cada registro novo dá moedas.</p><div class="fz-diab"><span style="width:'+Math.round(n/DIA.length*100)+'%"></span></div><p class="fz-p small" style="text-align:center"><b>'+n+' de '+DIA.length+'</b> registros</p><div class="fz-diag">';
 DIA.forEach(function(e){var ok=got[e.k],src=ic(e.ic);h+='<div class="fz-diai'+(ok?' ok':'')+'">'+(src?'<img src="'+src+'" alt="">':'<i></i>')+'<b>'+(ok?e.n:'???')+'</b><small>'+(ok?'Registrado em '+ok:e.d)+'</small></div>'});
 $('fzBody').innerHTML=h+'</div>';$('fzPCoins').textContent=S.coins}

/* ---------- estações: folhas para varrer, poças, pólen e vaga-lumes ---------- */
SP.folhas=mk(16,10,function(x){var c=['#c8541a','#e8862a','#a8401a','#f2b23a','#8a5a2a'];for(var k=0;k<40;k++){var hh=(k*2654435761)>>>0,px_=2+hh%12,py_=3+((hh>>4)%6);if(Math.abs(px_-8)/7+Math.abs(py_-6)/4>1.05)continue;x.fillStyle=c[k%5];x.fillRect(px_,py_,2,1)}x.fillStyle='rgba(60,30,10,.25)';x.fillRect(3,9,10,1)});
SP.poca=mk(14,7,function(x){x.fillStyle='#4a7fb0';x.fillRect(2,1,10,5);x.fillRect(1,2,12,3);x.fillStyle='#9fd0f2';x.fillRect(3,2,6,2);x.fillStyle='#fff';x.fillRect(4,2,2,1)});
SP.vaga=mk(10,10,function(x){x.fillStyle='rgba(220,255,120,.35)';x.fillRect(2,2,6,6);x.fillStyle='#e8ff7a';x.fillRect(4,4,2,2);x.fillStyle='#3b2412';x.fillRect(4,3,2,1)});
SP.sapo0=mk(10,8,function(x){rc(x,1,3,8,4,'#2f5a1a');rc(x,2,2,6,4,'#5aa83a');rc(x,2,1,2,2,'#5aa83a');rc(x,6,1,2,2,'#5aa83a');px(x,2,1,'#fff');px(x,7,1,'#fff');px(x,3,1,'#111');px(x,6,1,'#111');rc(x,3,5,4,1,'#a8d870');rc(x,0,6,2,1,'#2f5a1a');rc(x,8,6,2,1,'#2f5a1a')});
SP.sapo1=mk(12,8,function(x){rc(x,2,2,7,3,'#5aa83a');rc(x,2,4,7,1,'#2f5a1a');px(x,3,1,'#fff');px(x,7,1,'#fff');rc(x,0,5,3,1,'#2f5a1a');rc(x,9,5,3,1,'#2f5a1a');rc(x,0,6,1,2,'#2f5a1a');rc(x,11,6,1,2,'#2f5a1a')});
var PUD=null,FROG=null,GB=[],FF=[],POL=[],VSTEP=0;
function vidaInitSpots(){PUD=[];FROG=[];for(var y=10;y<MH-2;y++)for(var x=1;x<MW-1;x++){var tt=terr(x,y);if(tt==='w'||blocked(x,y)||inFieldAll(x,y)||inPen(x,y))continue;var hh=hshS('pud'+x+','+y)>>>0;if(tt==='d'&&hh%11===0)PUD.push([x,y,hh]);
  if(tt==='g'&&(isWater(x,y-1)||isWater(x+1,y)||isWater(x-1,y)||isWater(x,y+1))&&hh%9===0&&FROG.length<6){var wd=isWater(x,y-1)?[0,-1]:isWater(x+1,y)?[1,0]:isWater(x-1,y)?[-1,0]:[0,1];FROG.push({x:x*TS+8,y:y*TS+12,hx:x*TS+8,hy:y*TS+12,wx:(x+wd[0])*TS+8,wy:(y+wd[1])*TS+10,st:'sit',t:0})}}var st_=Math.ceil(PUD.length/40);PUD=PUD.filter(function(p,i){return i%st_===0})}
function chuvaRecente(t){return S.rain>t-15*60000}
function vidaStep(dt,t){if(!AOK||!S)return;if(!HOUSE_R&&SCENE==='fora')rebuildHouse();kitQuintal();if(!vidaStep.h){vidaStep.h=1;diaHud()}if(!PUD)vidaInitSpots();visitaStep(dt,t);if(VISIT||SCENE!=='fora')return;
 var night=isNight(),h=gHr();
 /* folhas de outono */
 S.folhas=S.folhas||[];if(ASEA!=='outono'&&S.folhas.length)S.folhas=[];if(ASEA==='outono'&&S.folhas.length<7&&Math.random()<dt/25){for(var k=0;k<20;k++){var x=rnd(2,MW-3),y=rnd(10,MH-3);if(terr(x,y)==='g'&&!blocked(x,y)&&!inFieldAll(x,y)&&!inPen(x,y)&&!S.folhas.some(function(f){return f[0]===x&&f[1]===y})){S.folhas.push([x,y]);break}}}
 /* sapos: pulam na água quando você chega perto */
 FROG.forEach(function(f){f.t+=dt;var d=Math.hypot(F.x-f.hx,F.y-f.hy);if(f.st==='sit'&&d<34){f.st='jump';f.t=0;if(d<60)diaReg('sapo_pulo');beep(330,.04,'triangle',.03)}
  if(f.st==='jump'){var p=Math.min(1,f.t/.5);f.x=f.hx+(f.wx-f.hx)*p;f.y=f.hy+(f.wy-f.hy)*p-Math.sin(p*Math.PI)*10;if(p>=1){f.st='gone';f.t=0;for(var i=0;i<8;i++)parts.push({x:f.wx,y:f.wy,vx:(Math.random()-.5)*40,vy:-Math.random()*40,c:'#cfeeff',a:.6})}}
  if(f.st==='gone'&&f.t>16&&Math.hypot(F.x-f.hx,F.y-f.hy)>60){f.st='sit';f.x=f.hx;f.y=f.hy}});
 /* passarinhos ciscando no chão: voam se você chega perto */
 if(!night&&GB.length<4&&Math.random()<dt/6){var sp=randGrass();if(sp&&Math.hypot(sp.x-F.x,sp.y-F.y)>90)GB.push({x:sp.x,y:sp.y,fl:Math.random()<.5,p:Math.random()*5})}
 GB=GB.filter(function(b){if(night||Math.hypot(F.x-b.x,F.y-b.y)<(F.moving?44:22)){SHOO.push({x:b.x,y:b.y-6,vx:(b.x<F.x?-1:1)*(70+Math.random()*30),vy:-35,t:3});return false}return true});
 /* vaga-lumes nas noites de verão e pólen na primavera */
 var vw=VW/cam.z,vh=VH/cam.z;
 if(night&&ASEA==='verao'){if(FF.length<26)FF.push({x:cam.x+Math.random()*vw,y:cam.y+Math.random()*vh,p:Math.random()*7,vx:(Math.random()-.5)*8,vy:(Math.random()-.5)*6,l:8+Math.random()*10})}
 FF=FF.filter(function(f){f.l-=dt;f.x+=(f.vx+Math.sin(t/700+f.p)*6)*dt;f.y+=(f.vy+Math.cos(t/900+f.p)*5)*dt;return f.l>0&&night});
 if(!night&&ASEA==='primavera'&&POL.length<40)POL.push({x:cam.x+Math.random()*vw,y:cam.y+Math.random()*vh,p:Math.random()*7,l:5+Math.random()*6});
 POL=POL.filter(function(q){q.l-=dt;q.x+=(4+Math.sin(t/800+q.p)*5)*dt;q.y+=Math.sin(t/500+q.p)*3*dt;return q.l>0&&!night})}
function vidaGround(t){if(SCENE!=='fora'||!PUD)return;var now_=t,act=molhado(now_);if(act>0){var sky=isNight()?['#1e2a4a','#3a4a7a']:['#5a9ad0','#bfe3fa'];var px0_=cam.x-24,px1_=cam.x+VW/cam.z+8,py0_=cam.y-16,py1_=cam.y+VH/cam.z+8;PUD.forEach(function(p){var x=p[0]*TS+3+(p[2]%5),y=p[1]*TS+6+((p[2]>>3)%5),w=12+(p[2]%5),h=5;if(x<px0_||x>px1_||y<py0_||y>py1_)return;X.globalAlpha=.85*act;X.fillStyle='rgba(40,60,80,.35)';X.fillRect(x-1,y+1,w+2,h);X.fillStyle=sky[0];X.fillRect(x+1,y,w-2,h);X.fillRect(x,y+1,w,h-2);X.fillStyle=sky[1];X.fillRect(x+2,y+1,Math.max(2,w-6),1);var sh=Math.floor(t/400+p[2])%8;if(sh<3){X.fillStyle='#fff';X.fillRect(x+2+sh*2,y+1,1,1)}if(S.rain>now_&&((t/300+p[2])%5)<1){X.strokeStyle='rgba(255,255,255,.6)';X.lineWidth=.5;X.strokeRect(x+w/2-2,y,4,2)}X.globalAlpha=1})}
 (S.folhas||[]).forEach(function(f){X.drawImage(SP.folhas,f[0]*TS,f[1]*TS+5)})}
function vidaObjs(objs){if(SCENE!=='fora')return;mataObjs(objs);if(VISITA&&!VISIT)objs.push({b:VISITA.y+6,vida:visitaDraw});
 if(FROG)FROG.forEach(function(f){if(f.st!=='gone')objs.push({b:f.y,vida:function(){var im=f.st==='jump'?SP.sapo1:SP.sapo0,bob=f.st==='sit'&&Math.floor(Date.now()/600+f.hx)%5===0?1:0;X.drawImage(im,Math.round(f.x-im.width/2),Math.round(f.y-im.height-bob))}})});
 GB.forEach(function(b){objs.push({b:b.y,vida:function(t,at){var ci=A.crow;if(!ci)return;var pk=Math.floor(t/280+b.p)%4===0?2:0;at(ci,b.x,b.y+8+pk,b.fl)}})})}
function vidaGlow(t){if(SCENE!=='fora')return;var z=cam.z*DPR;X.setTransform(z,0,0,z,-Math.round(cam.x*z),-Math.round(cam.y*z));
 if(FF.length){X.globalCompositeOperation='lighter';var gx0=cam.x-8,gx1=cam.x+VW/cam.z+8,gy0=cam.y-8,gy1=cam.y+VH/cam.z+8;FF.forEach(function(f){if(f.x<gx0||f.x>gx1||f.y<gy0||f.y>gy1)return;var a=.5+.5*Math.sin(t/260+f.p*3);if(a<.15)return;X.fillStyle='rgba(200,255,90,'+(a*.25)+')';X.fillRect(f.x-2,f.y-2,5,5);X.fillStyle='rgba(235,255,140,'+a+')';X.fillRect(f.x,f.y,1.5,1.5)});X.globalCompositeOperation='source-over'}
 POL.forEach(function(q){X.fillStyle='rgba(255,240,150,'+Math.min(.8,q.l/3)+')';X.fillRect(q.x,q.y,1,1)});
 X.setTransform(DPR,0,0,DPR,0,0);if(FOTO){var e=(Date.now()-FOTO)/350;if(e>=1)FOTO=0;else{X.fillStyle='rgba(255,255,255,'+(1-e)*.18+')';X.fillRect(0,0,VW,VH)}}}

/* ---------- toques: visita, folhas, bichos e paisagens para o diário ---------- */
var MONS={sign_carinho:'painel_carinho',sign_minas:'painel_minas',sign_abc:'painel_abc',silo:'silo'};
function vidaTap(w){if(mataTap(w))return true;
 if(VISITA&&VISITA._r&&!VISITA.leave){var r=VISITA._r;if(w.x>=r.x-4&&w.x<r.x+r.w+4&&w.y>=r.y-14&&w.y<r.y+r.h+3){var P=visitaPonto();enqueue(Math.floor((P.x-14)/TS),Math.floor(P.y/TS),visitaAbrir,8,10);return true}}
 var tx=Math.floor(w.x/TS),ty=Math.floor(w.y/TS),fi=(S.folhas||[]).findIndex(function(f){return Math.abs(f[0]*TS+8-w.x)<9&&Math.abs(f[1]*TS+10-w.y)<8});
 if(fi>=0){var fo=S.folhas[fi];enqueue(fo[0],fo[1],function(){var j=S.folhas.indexOf(fo);if(j<0)return;S.folhas.splice(j,1);F.anim={k:'fs',t:0,d:450};for(var i=0;i<12;i++)parts.push({x:fo[0]*TS+8,y:fo[1]*TS+10,vx:(Math.random()-.5)*70,vy:-Math.random()*50,c:['#c8541a','#e8862a','#f2b23a'][i%3],a:.9});if(Math.random()<.4){S.adubo=(S.adubo||0)+1;adHud();float(fo[0]*TS+8,fo[1]*TS,null,'Folhas viraram +1 adubo!')}else gain(1,1,fo[0]*TS+8,fo[1]*TS);diaReg('folhas');save()},8,10);return true}
 var hitd=function(x,y,r){return Math.abs(w.x-x)<r&&Math.abs(w.y-y)<r};
 if(FROG)for(var i=0;i<FROG.length;i++){var f=FROG[i];if(f.st==='sit'&&hitd(f.x,f.y-4,9)){if(diaReg('sapo'))return true}}
 for(i=0;i<GB.length;i++)if(hitd(GB[i].x,GB[i].y-4,10)&&diaReg('passaro_chao'))return true;
 var chove=S.rain>now(),noite=isNight(),h=gHr();
 for(i=0;i<AMB.rabs.length;i++){var rb=AMB.rabs[i];if(hitd(rb.x,rb.y-4,10)){if((chove&&diaReg('coelho_chuva'))||(noite&&diaReg('coelho_noite'))||diaReg('coelho'))return true}}
 for(i=0;i<AMB.ducks.length;i++){var dk=AMB.ducks[i];if(hitd(dk.x,dk.y-6,10)){if((chove&&diaReg('pato_chuva'))||diaReg('pato'))return true}}
 if(!noite)for(i=0;i<AMB.birds.length;i++){var bd=AMB.birds[i];if(hitd(bd.x,bd.y,11)){if((bd.st!=='sit'&&diaReg('passaro_voo'))||(bd.st==='sit'&&diaReg('passaro')))return true}}
 if(!noite)for(i=0;i<AMB.bf.length;i++){var bf=AMB.bf[i];if(hitd(bf.x,bf.y,9)){if((h<9&&diaReg('borboleta_cedo'))||(h>=16.5&&h<19&&diaReg('borboleta_tarde'))||diaReg('borboleta'))return true}}
 for(i=0;i<FF.length;i++)if(hitd(FF[i].x,FF[i].y,10)&&diaReg('vagalume'))return true;
 if(PUD&&(S.rain>now()||chuvaRecente(now())))for(i=0;i<PUD.length;i++){var p=PUD[i];if(hitd(p[0]*TS+8,p[1]*TS+8,9)&&diaReg('poca'))return true}
 if(ty<5&&terr(tx,ty)==='w'&&diaReg('cachoeira'))return true;
 for(i=0;i<STATIC.length;i++){var s_=STATIC[i],mk_=MONS[s_.n];if(mk_&&w.x>=s_.x&&w.x<s_.x+s_.w&&w.y>=s_.y&&w.y<s_.y+s_.h&&diaReg(mk_))return true}
 for(var nk in NPCV){var n=NPCV[nk],r2=n._r;if(n.on&&r2&&w.x>=r2.x-3&&w.x<r2.x+r2.w+3&&w.y>=r2.y-3&&w.y<r2.y+r2.h+3)diaReg(nk)}
 if(noite){var L=S.place||[];for(i=0;i<L.length;i++){var r3=L[i]._r;if(L[i].k==='fogo'&&r3&&w.x>=r3.x&&w.x<r3.x+r3.w&&w.y>=r3.y&&w.y<r3.y+r3.h)diaReg('fogueira')}}
 return false}

/* botão do diário no menu */
(function(){var mn=document.querySelector('.fz-menu');if(mn&&!$('fzDia')){var m=document.createElement('button');m.className='fz-mb';m.id='fzDia';m.title='Diário de campo';m.innerHTML='<img src="/assets/img/fz/m_book.png?v=2" alt=""><span>Diário</span><em id="fzDiaN" style="display:none"></em>';mn.appendChild(m);m.onclick=function(){openPanel('campo')}}})();
/* ================= MUNDO NOVO (arte do Farm RPG Tiny Asset Pack): praia, mina, moradores da vila, lareira e bancadas ================= */
var XSC={mina:1,praia:1},XBG={},XOK=false,XB={},XPL=[],XS=null,XOUT=null,FISH_RIO=FISH;
(function(){if(!window.FZ_M)return;var img=new Image();img.onload=function(){for(var k in FZ_M.pos){var p=FZ_M.pos[k];A['x_'+k]=mk(p[2],p[3],function(x){x.drawImage(img,p[0],p[1],p[2],p[3],0,0,p[2],p[3])})}XOK=true;xPrep();if(AOK&&SCENE==='fora'&&!VISIT)drawBG()};img.src=FZ_M.atlas;
 ['Mina','Praia'].forEach(function(n){var b=new Image();b.src=FZ_M['bg'+n];XBG[n.toLowerCase()]=b})})();
function xa(k){return A['x_'+k]}
function xaf(p,f){return A['x_'+p+f]||A['x_'+p+(f%4)]||A['x_'+p+(f%2)]||A['x_'+p+'0']}
/* ---------- itens novos ---------- */
var MINS={pedra:['Pedra',2,'rk0'],cobre:['Minério de cobre',8,'or_cobre'],ferro:['Minério de ferro',14,'or_ferro'],prata:['Minério de prata',22,'or_prata'],ouro:['Minério de ouro',32,'or_ouro'],quartzo:['Quartzo rosa',40,'cr_quartzo'],ametista:['Ametista',48,'cr_ametista'],esmeralda:['Esmeralda',62,'cr_esmeralda'],safira:['Safira',66,'cr_safira'],rubi:['Rubi',72,'cr_rubi'],obsidiana:['Obsidiana',95,'cr_obsidiana'],gosma:['Gosma de slime',6,'sl_verdes_d3'],esporo:['Esporo de cogumelo',14,'my_vermelho_d4']};
for(var _m in MINS)ITEMS[_m]={n:MINS[_m][0],p:MINS[_m][1],ic:'x_'+MINS[_m][2]};
var SEAF=[['sardine','Sardinha',14,1,30],['anchovy','Anchova',16,1,28],['herring','Arenque',18,1,24],['goby','Amborê',20,2,20],['bream','Sargo',24,2,18],['flounder','Linguado',30,3,14],['red_mullet','Salmonete',32,3,13],['clownfish','Peixe-palhaço',40,4,10],['halibut','Halibute',45,4,9],['albacore','Albacora',52,5,8],['red_snapper','Vermelho',55,5,7],['crimson_snapper','Pargo-rosa',60,6,6],['lingcod','Badejo',66,6,6],['salmon','Salmão',72,7,5],['lionfish','Peixe-leão',85,8,4],['regal_blue_tang','Cirurgião-azul',90,8,4],['tuna','Atum',95,9,3],['anglerfish','Peixe-diabo',150,10,1.5],['devil_fish','Peixe-demônio',170,11,1.2],['blobfish','Peixe-bolha',210,12,.8],['glacier_fish','Peixe-glacial',240,14,.5]];
var FISH_MAR=SEAF.map(function(f){ITEMS['m_'+f[0]]={n:f[1],p:f[2],ic:'x_ps_'+f[0]};return['m_'+f[0],f[4],f[3]]});
var CONCHAS={c_estrela_l:['Estrela-do-mar laranja',12],c_estrela_a:['Estrela-do-mar amarela',14],c_estrela_c:['Estrela-do-mar azul',18],c_estrela_r:['Estrela-do-mar rosa',22],c_concha_v:['Concha vermelha',10],c_concha_a:['Concha azul',14],c_concha_l:['Concha lilás',18],c_concha_r:['Concha rosa',20],c_alga:['Alga marinha',6],c_coco:['Coco',10],c_garrafa:['Garrafa com mensagem',5]};
for(var _c in CONCHAS)ITEMS[_c]={n:CONCHAS[_c][0],p:CONCHAS[_c][1],ic:'x_'+_c};
var PRATOS={fd_maki_sushi:['Sushi',160],fd_sashimi:['Sashimi',150],fd_fish_stew:['Caldeirada de peixe',190],fd_fish_tacos:['Taco de peixe',170],fd_baked_fish:['Peixe assado',120],fd_omelet:['Omelete',70],fd_salad:['Salada da horta',80],fd_soup:['Sopa de legumes',110],fd_pumpkin_soup:['Sopa de abóbora',150],fd_farofa:['Farofa',90],fd_cassava_cake:['Bolo de mandioca',140],fd_coffee:['Café passado',40],fd_fried_calamari:['Lula frita',200],fd_pina_colada:['Piña colada',180],fd_tropical_fruit_salad:['Salada tropical',160],fd_stir_fry:['Refogado de legumes',130],fd_rice_bowl:['Arroz com peixe',140],fd_corn_on_the_cob:['Milho cozido',60],fd_vegetable_mix:['Mix de legumes',100],fd_tom_kha_soup:['Sopa tailandesa',210],fd_chamomile_tea:['Chá de camomila',50]};
for(var _p in PRATOS)ITEMS[_p]={n:PRATOS[_p][0],p:PRATOS[_p][1],ic:'x_'+_p};
['fd_maki_sushi','fd_sashimi','fd_fish_stew','fd_fish_tacos','fd_baked_fish','fd_omelet','fd_soup','fd_pumpkin_soup','fd_farofa','fd_cassava_cake','fd_coffee','fd_fried_calamari','fd_rice_bowl','fd_tom_kha_soup','fd_chamomile_tea'].forEach(function(k){EAT[k]=Math.round(ITEMS[k].p/4)});
ITEMS.tonico={n:'Tônico de energia',p:30,ic:'tonicoI'};EAT.tonico=60;
SP.tonicoI=mk(16,16,function(x){rc(x,6,2,4,3,'#c8b090');rc(x,5,5,6,9,'#3b2412');rc(x,6,6,4,7,'#7fdc5a');rc(x,6,6,4,2,'#c8ff9a');rc(x,7,1,2,1,'#6b4220')});
['cobre','ferro','prata','ouro'].forEach(function(m,i){var cl=[['#c8642a','#f0a060'],['#8a8a92','#d0d0d8'],['#b8c0d0','#ffffff'],['#e0a820','#fff07a']][i];SP['barra_'+m]=mk(16,16,function(x){rc(x,2,7,12,6,'#3b2412');rc(x,3,8,10,4,cl[0]);rc(x,3,8,10,1,cl[1]);rc(x,4,6,8,1,'#3b2412')});ITEMS['barra'+m]={n:'Barra de '+m,p:[40,70,110,160][i],ic:'barra_'+m}});
ITEMS.vinho={n:'Vinho de uva',p:480,ic:'vinhoI'};ITEMS.sidra={n:'Sidra de maçã',p:300,ic:'sidraI'};ITEMS.ferradura={n:'Ferradura',p:120,ic:'ferraI'};ITEMS.sino={n:'Sino de ouro',p:420,ic:'sinoI'};ITEMS.perola={n:'Pérola',p:250,ic:'perolaI'};
SP.vinhoI=mk(16,16,function(x){rc(x,6,1,4,4,'#2a4a2a');rc(x,5,5,6,10,'#3b2412');rc(x,6,6,4,8,'#6a1a3a');rc(x,6,9,4,3,'#f0e0c0')});SP.sidraI=mk(16,16,function(x){rc(x,6,1,4,4,'#4a6a2a');rc(x,5,5,6,10,'#3b2412');rc(x,6,6,4,8,'#e0a830');rc(x,6,9,4,3,'#fff')});
SP.ferraI=mk(16,16,function(x){x.fillStyle='#3b2412';x.fillRect(3,3,3,10);x.fillRect(10,3,3,10);x.fillRect(3,11,10,3);x.fillStyle='#b0b0b8';x.fillRect(4,4,1,8);x.fillRect(11,4,1,8);x.fillRect(4,12,8,1)});
SP.sinoI=mk(16,16,function(x){rc(x,7,1,2,2,'#3b2412');rc(x,4,3,8,9,'#3b2412');rc(x,5,4,6,8,'#f0c030');rc(x,3,11,10,2,'#3b2412');rc(x,6,5,2,4,'#fff07a');rc(x,7,13,2,2,'#3b2412')});
SP.perolaI=mk(16,16,function(x){rc(x,5,5,6,6,'#3b2412');rc(x,6,6,4,4,'#f4f0ff');px(x,7,7,'#fff')});
/* ---------- bancadas novas (arte do pack) ---------- */
MACH.fornalha={n:'Fornalha',c:950,lv:5,sp:'x_mfurn',r:[{out:'barracobre',in:{cobre:5,pedra:2},t:120},{out:'barraferro',in:{ferro:5,pedra:2},t:180},{out:'barraprata',in:{prata:4,pedra:2},t:240},{out:'barraouro',in:{ouro:4,pedra:2},t:300}]};
MACH.panela={n:'Panela da cozinha',c:700,lv:4,sp:'x_mpanela',r:[{out:'fd_coffee',in:{leite:1},t:30},{out:'fd_omelet',in:{ovo:3},t:60},{out:'fd_salad',in:{tomate:1,repolho:1,pepino:1},t:60},{out:'fd_soup',in:{cenoura:2,batata:2,cebola:1},t:90},{out:'fd_pumpkin_soup',in:{abobora:1,leite:1},t:120},{out:'fd_farofa',in:{mandioquinha:2,manteiga:1},t:90},{out:'fd_cassava_cake',in:{mandioquinha:2,leite:1,ovo:2},t:150},{out:'fd_corn_on_the_cob',in:{milho:2},t:40},{out:'fd_baked_fish',in:{p_carpa:1},t:80},{out:'fd_fish_stew',in:{m_sardine:2,tomate:1,cebola:1},t:150},{out:'fd_maki_sushi',in:{m_tuna:1,pepino:1},t:120},{out:'fd_sashimi',in:{m_salmon:1},t:90},{out:'fd_fish_tacos',in:{m_flounder:1,tomate:1,milho:1},t:120},{out:'fd_fried_calamari',in:{m_lingcod:1,trigo:1},t:120},{out:'fd_rice_bowl',in:{m_albacore:1,trigo:1},t:120},{out:'fd_tom_kha_soup',in:{m_clownfish:1,leite:1,pimentao:1},t:150},{out:'fd_chamomile_tea',in:{girassol:1},t:40}]};
MACH.barrilf={n:'Barril de fermentação',c:1600,lv:9,sp:'x_mferm',r:[{out:'vinho',in:{uva:6},t:900},{out:'sidra',in:{maca:5},t:600},{out:'fd_pina_colada',in:{abacaxi:1,c_coco:1},t:300}]};
MACH.bigorna={n:'Bigorna',c:1300,lv:7,sp:'x_mbigorna',r:[{out:'ferradura',in:{barraferro:1},t:150},{out:'sino',in:{barraouro:1},t:240}]};
(function(){[[27,13],[30,13],[33,13],[36,13]].forEach(function(s){FZ_MAP.mach.push(s)});HL[2].mach=9;HL[3].mach=11})();
/* ---------- decorações novas (praia, mina, lareiras) ---------- */
var XCAT=[{k:'x_b_coqueiro',n:'Coqueiros com rede',g:'praia',c:900,lv:5,fw:5},{k:'x_b_guardasol0',n:'Guarda-sol vermelho',g:'praia',c:160,lv:2,fw:2},{k:'x_b_guardasol1',n:'Guarda-sol azul',g:'praia',c:160,lv:2,fw:2},{k:'x_b_guardasol2',n:'Guarda-sol laranja',g:'praia',c:160,lv:2,fw:2},
 {k:'x_b_cadeira0',n:'Cadeira de praia rosa',g:'praia',c:60,lv:1},{k:'x_b_cadeira1',n:'Cadeira de praia azul',g:'praia',c:60,lv:1},{k:'x_b_cadeira2',n:'Cadeira de praia verde',g:'praia',c:60,lv:1},{k:'x_b_cadeira3',n:'Cadeira de praia branca',g:'praia',c:60,lv:1},
 {k:'x_b_toalha0',n:'Toalha listrada laranja',g:'praia',c:40,lv:1,flat:1},{k:'x_b_toalha1',n:'Toalha listrada verde-água',g:'praia',c:40,lv:1,flat:1},{k:'x_b_toalha2',n:'Toalha azul',g:'praia',c:40,lv:1,flat:1},{k:'x_b_toalha3',n:'Toalha azul-marinho',g:'praia',c:40,lv:1,flat:1},
 {k:'x_b_castelo',n:'Castelo de areia',g:'praia',c:35,lv:1},{k:'x_b_castelo2',n:'Castelo de areia alto',g:'praia',c:45,lv:2},{k:'x_b_moai',n:'Estátua moai',g:'praia',c:600,lv:8},{k:'x_b_balde',n:'Baldinho de praia',g:'praia',c:25,lv:1},{k:'x_b_bola',n:'Bola de vôlei',g:'praia',c:30,lv:1},{k:'x_b_radio',n:'Radinho',g:'praia',c:90,lv:3},
 {k:'x_b_barrilpeixe',n:'Barril de peixes',g:'praia',c:140,lv:4,fw:2},{k:'x_b_caixapeixe',n:'Caixote de peixes',g:'praia',c:60,lv:3},{k:'x_b_lixeira',n:'Lixeira de praia',g:'praia',c:40,lv:2,fw:2},{k:'x_b_mesinha',n:'Mesinha de praia',g:'praia',c:80,lv:2,fw:2},{k:'x_b_banco',n:'Banco de madeira de praia',g:'praia',c:110,lv:3,fw:2},
 {k:'x_b_boia',n:'Boia salva-vidas',g:'praia',c:70,lv:2,fw:2},{k:'x_b_churrasco',n:'Churrasqueira',g:'praia',c:260,lv:5,fw:2},{k:'x_b_espreguicadeira',n:'Espreguiçadeira',g:'praia',c:180,lv:4,fw:2},{k:'x_b_canoa',n:'Canoa',g:'praia',c:420,lv:6,fw:2},{k:'x_b_tenda',n:'Barraca de feira azul',g:'praia',c:700,lv:7,fw:3},{k:'x_b_tenda2',n:'Barraca de feira amarela',g:'praia',c:700,lv:7,fw:3},{k:'x_b_agua_coco',n:'Água de coco',g:'praia',c:30,lv:1},
 {k:'x_minecart',n:'Carrinho de mina',g:'mina',c:300,lv:6},{k:'x_minecart2',n:'Carrinho com minério',g:'mina',c:380,lv:7},{k:'x_viga',n:'Viga de mina',g:'mina',c:150,lv:6,fw:3},{k:'x_teia',n:'Teia de aranha',g:'mina',c:20,lv:6,fw:2},{k:'x_lamp0',n:'Lampião de mina',g:'mina',c:120,lv:6,light:30},{k:'x_pilha0',n:'Pedrinhas de cobre',g:'mina',c:40,lv:6},{k:'x_pilha4',n:'Pedrinhas de ametista',g:'mina',c:60,lv:8},{k:'x_cr_ametista',n:'Cristal de ametista',g:'mina',c:150,lv:8},{k:'x_cr_esmeralda',n:'Cristal de esmeralda',g:'mina',c:200,lv:9},{k:'x_rkbig',n:'Pedregulho',g:'mina',c:30,lv:6,fw:2}];
for(var _l=0;_l<8;_l++)XCAT.push({k:'lar'+_l,n:['Lareira de pedra','Lareira de tijolo','Lareira de tijolo alta','Lareira creme','Lareira preta','Lareira preta alta','Lareira rosa','Lareira de pedra clara'][_l],g:'casa',c:[700,800,900,850,950,1000,850,900][_l],lv:3+(_l%4),fw:2,spr:'lar'+_l+'_',anim:4,light:46,fire:1});
XCAT.forEach(function(c){if(!CATK[c.k]){CATL.push(c);CATK[c.k]=c}});
CATG.splice(CATG.length,0,['praia','Praia'],['mina','Mina']);
function xPrep(){/* lareiras com fogo animado: chama do pack desenhada na boca da lareira */
 for(var i=0;i<8;i++)for(var f=0;f<4;f++)(function(i,f){var b=xa('lareira'+i),ch=xa('chama'+f);if(!b)return;SP['lar'+i+'_'+f]=mk(32,48,function(x){x.drawImage(b,0,0);if(ch){x.globalAlpha=.95;x.drawImage(ch,10,37);x.globalAlpha=1}})})(i,f);
 for(var k in ICON)if(/^x_|^lar|^r_|^fd_/.test(k))delete ICON[k];if(typeof texturasNovas!=='undefined')texturasNovas();if(typeof semBUpd!=='undefined')semBUpd()}
/* ---------- terreno e bloqueio das cenas ---------- */
var _terr0=terr;terr=function(x,y){if(SCENE==='praia'){var P=FZ_M.praia;if(x<0||y<0||x>=P[0]||y>=P[1])return'g';if(PIER(x,y))return'd';return y>=P[2]?'w':y<3?'g':'d'}if(SCENE==='mina')return'd';return _terr0(x,y)};
function PIER(x,y){var P=FZ_M.praia;return x>=31&&x<=32&&y>=P[2]&&y<=P[2]+5}
var _blk0=blocked;blocked=function(x,y){if(XSC[SCENE]&&XB[x+','+y])return true;return _blk0(x,y)};
var _PL0=PL;PL=function(){if(XSC[SCENE])return XPL;return _PL0()};
function walkGrid(W,H,f){var g=[];for(var y=0;y<H;y++){var r='';for(var x=0;x<W;x++)r+=f(x,y)?'#':'.';g.push(r)}return g}
/* ---------- entrar e sair ---------- */
function xEnter(k,andar){if(VISIT){toast('Volte para a sua fazenda para explorar.');return}setTimeout(function(){introLugar(k)},900);if(SCENE==='casa')exitHouse();if(XSC[SCENE])xExit(true);closePanel();popClose();MODE=null;GHOST=null;decoBar();
 if(F.swim)F.swim=false;if(k==='mina')MONT=null;XOUT={MW:MW,MH:MH,WW:WW,WH:WH,WALK0:WALK0,cz:cam.z,fx:F.x,fy:F.y};SCENE=k;F.q=[];F.t=null;QEND=null;XB={};XPL=[];
 if(k==='mina'){var D=FZ_M.mina;MW=D[0];MH=D[1];WALK0=walkGrid(MW,MH,function(x,y){return x<1||x>=MW-1||y<3||y>=MH-1});minaAndar(andar||1)}
 else if(k==='cidade'){MW=CID.W;MH=CID.H;WALK0=walkGrid(MW,MH,function(x,y){return x<1||y<2||x>=MW-1||y>=MH-1});cidMonta();F.x=CID.ponto[0]*TS+8;F.y=CID.ponto[1]*TS+12;F.dir='side';F.flip=false;tutDone('onibus')}
 else{var P=FZ_M.praia;MW=P[0];MH=P[1];WALK0=walkGrid(MW,MH,function(x,y){return y<2||(y>=P[2]&&!PIER(x,y))});FISH=FISH_MAR;praiaMonta();F.x=20*TS+8;F.y=4*TS+8;F.dir='down'}
 WW=MW*TS;WH=MH*TS;root.classList.add('fz-mundo');resize();cam.z=Math.max(cam.minZ,3);centerOn(F.x,F.y);hud();xHud()}
function xExit(silent){if(!XSC[SCENE])return;FISHING=null;var o=XOUT;SCENE='fora';MW=o.MW;MH=o.MH;WW=o.WW;WH=o.WH;WALK0=o.WALK0;FISH=FISH_RIO;XB={};XS=null;F.q=[];F.t=null;QEND=null;F.x=o.fx;F.y=o.fy+10;root.classList.remove('fz-mundo');resize();cam.z=o.cz;centerOn(F.x,F.y);hud();xHud();save()}
function xHud(){var b=$('fzXBar');if(!b){b=document.createElement('div');b.id='fzXBar';b.className='fz-xbar';root.appendChild(b);b.addEventListener('click',function(e){var t=e.target.closest('[data-x]');if(!t)return;if(t.dataset.x==='sair')xExit();if(t.dataset.x==='mochila')openPanel('armazem')})}
 if(!XSC[SCENE]){b.style.display='none';return}b.style.display='flex';b.innerHTML=(SCENE==='mina'?'<b>⛏ Mina · andar '+XS.andar+'</b>':SCENE==='cidade'?'<b>🏘 Vila</b>':'<b>🌊 Praia</b>')+'<button class="fz-btn sm ghost" data-x="mochila">Mochila</button><button class="fz-btn sm" data-x="sair">Voltar à fazenda</button>'}
/* ================= MINA ================= */
var SLC=[['verde',1],['azul',5],['rosa',10],['roxo',15],['preto',20]],MYC=['vermelho','verde','azul','rosa','roxo'];
function minaAndar(n){var D=FZ_M.mina,W=D[0],H=D[1];S.mina=S.mina||{max:1};if(n>S.mina.max)S.mina.max=n;var seed=hshS('mina'+n+today()),rr=function(){seed=(Math.imul(seed^(seed>>>15),2246822507)+0x9e3779b9)>>>0;return seed/4294967296};
 XS={andar:n,rocks:[],en:[],drops:[],deco:[],buraco:null,t:0,inv:0,quebradas:0,seed:seed};XB={};
 var occ={},put=function(x,y){occ[x+','+y]=1};for(var y=3;y<6;y++)for(var x=1;x<5;x++)put(x,y);
 XS.saida={x:2,y:3};XS.fogueira=n===1||n%5===0?{x:5,y:4}:null;if(XS.fogueira)put(5,4),put(5,3);
 if(n%5===0){XS.gob={x:W-5,y:4};for(var gx=W-7;gx<W-3;gx++){put(gx,3);put(gx,4)}}
 var dep=n,pool=[['pedra',60]];pool.push(['cobre',dep<10?30:12]);if(dep>=2)pool.push(['ferro',dep<15?20:12]);if(dep>=5)pool.push(['quartzo',6]);if(dep>=10)pool.push(['prata',12]),pool.push(['ametista',7]);if(dep>=15)pool.push(['ouro',12]),pool.push(['esmeralda',5]);if(dep>=20)pool.push(['rubi',5]),pool.push(['safira',5]);if(dep>=25)pool.push(['obsidiana',3]);if(dep>=12)pool.push(['citrino',3]);if(dep>=18)pool.push(['topazio',2.5]);if(dep>=30)pool.push(['diamante',1.2]);
 var tot=pool.reduce(function(a,p){return a+p[1]},0),pick=function(){var r=rr()*tot;for(var i=0;i<pool.length;i++){r-=pool[i][1];if(r<=0)return pool[i][0]}return'pedra'};
 var nr=26+Math.min(14,n);for(var i=0;i<nr*3&&XS.rocks.length<nr;i++){var x=1+Math.floor(rr()*(W-2)),y=4+Math.floor(rr()*(H-5));if(occ[x+','+y])continue;put(x,y);var m=pick();XS.rocks.push({x:x,y:y,m:m,hp:m==='pedra'?1+(rr()<.4?1:0):2+Math.floor(dep/12),sp:m==='pedra'?'rk'+Math.floor(rr()*5):(['quartzo','ametista','esmeralda','safira','rubi','obsidiana','citrino','topazio','diamante'].indexOf(m)>=0?'cr_':'or_')+m})}
 XS.rocks.forEach(function(r){XB[r.x+','+r.y]=1});
 XS.escadaEm=Math.floor(rr()*XS.rocks.length);
 for(i=0;i<4;i++){var dx=1+Math.floor(rr()*(W-2)),dy=4+Math.floor(rr()*(H-5));if(!occ[dx+','+dy]){put(dx,dy);XS.deco.push({x:dx,y:dy,sp:['pilha'+Math.floor(rr()*10),'pilha'+Math.floor(rr()*10),'lamp0',rr()<.5?'minecart':'minecart2'][i],luz:i===2})}}
 XS.deco.forEach(function(d){XB[d.x+','+d.y]=1});
 var ne=Math.min(9,2+Math.floor(n/2));for(i=0;i<ne;i++){var ex=3+Math.floor(rr()*(W-6)),ey=6+Math.floor(rr()*(H-8));if(ex<9&&ey<10)ex+=8;var my=n>=6&&rr()<.3,band=SLC.filter(function(s){return s[1]<=n}),cor=band[Math.floor(rr()*band.length)][0];if(rr()<.03)cor='dourado';var big=!my&&n>=8&&rr()<.35;
  XS.en.push({k:my?'my':'sl',cor:my?MYC[Math.floor(rr()*MYC.length)]:cor,big:big,x:ex*TS+8,y:ey*TS+10,hp:(my?4:big?4:2)+Math.floor(n/8),vx:0,vy:0,t:rr()*2,st:'w',fl:false,hit:0})}
 F.x=XS.saida.x*TS+8+16;F.y=(XS.saida.y+1)*TS+8;F.dir='down';if(XSC[SCENE])xHud();
 if(n%5===0&&n>1)toast('Andar '+n+'! Tem uma fogueira aqui: dá para voltar direto a este andar.',3500)}
function minaQuebra(r){r.hp--;SFX.hoe();shake(.08);for(var i=0;i<6;i++)parts.push({x:r.x*TS+8,y:r.y*TS+8,vx:(Math.random()-.5)*60,vy:-Math.random()*60,c:r.m==='pedra'?'#a89a8a':'#e0c070',a:.7});if(r.hp>0)return;
 var i2=XS.rocks.indexOf(r);XS.rocks.splice(i2,1);delete XB[r.x+','+r.y];XS.quebradas++;var q=r.m==='pedra'?1:1+(Math.random()<.3?1:0);add(r.m,q);if(r.m!=='pedra'&&Math.random()<.5)add('pedra',1);gain(r.m==='pedra'?1:3,0,r.x*TS+8,r.y*TS,ITEMS[r.m].ic);popItem(ITEMS[r.m].ic,r.x*TS+8,r.y*TS);
 if(!XS.buraco&&(i2===XS.escadaEm||XS.quebradas>=14||!XS.rocks.length)){XS.buraco={x:r.x,y:r.y};toast('Achou uma escada para descer!',2500);beep(660,.08);beep(880,.08)}
 if(XS.escadaEm>i2)XS.escadaEm--;mprog&&mprog('minerar');save()}
function minaStep(dt){var t=now();XS.t+=dt;if(XS.inv>0)XS.inv-=dt;
 XS.en.forEach(function(e){if(e.st==='d'){e.t+=dt;return}if(e.hit>0)e.hit-=dt;var dx=F.x-e.x,dy=F.y-e.y,d=Math.hypot(dx,dy),sp=e.k==='my'?20:e.big?16:24;
  if(d<80&&e.hit<=0){e.vx=dx/d*sp;e.vy=dy/d*sp}else{e.t-=dt;if(e.t<0){e.t=1+Math.random()*2;var a=Math.random()*7;e.vx=Math.cos(a)*sp*.5;e.vy=Math.sin(a)*sp*.5}}
  if(e.hit>0){e.vx*=.9;e.vy*=.9}var nx=e.x+e.vx*dt,ny=e.y+e.vy*dt;if(!blocked(Math.floor(nx/TS),Math.floor((ny-4)/TS))){e.x=nx;e.y=ny}else{e.vx=-e.vx;e.vy=-e.vy}e.fl=e.vx>0;
  if(d<10&&XS.inv<=0){var dmg=(e.k==='my'?8:e.big?7:4)+Math.floor(XS.andar/6);S.en.v=Math.max(0,enNow()-dmg);XS.inv=1.1;SFX.bad();shake(.3);float(F.x,F.y-26,null,'-'+dmg+' energia');var kx=d?dx/d:0,ky=d?dy/d:1;var fx=F.x+kx*14,fy=F.y+ky*14;if(!blocked(Math.floor(fx/TS),Math.floor((fy-4)/TS))){F.x=fx;F.y=fy}F.q=[];F.t=null;
   if(enNow()<=0){toast('Você desmaiou de cansaço na mina! Acordou em casa com um pouco de energia.',4500);S.en.v=20;xExit()}hud()}});
 XS.en=XS.en.filter(function(e){return!(e.st==='d'&&e.t>.8)});
 if(XS.gob)XS.gob.f=(XS.gob.f||0)+dt}
function minaAtaca(e){if(e.st==='d')return;var dano=1+(S.espada||0)+(buffOn('forca')?1:0);e.hp-=dano;e.hit=.35;var dx=e.x-F.x,dy=e.y-F.y,d=Math.hypot(dx,dy)||1;e.vx=dx/d*90;e.vy=dy/d*90;F.anim={k:A[SKP+'fsw_s0']?'fsw':'fs',t:0,d:420};if(Math.abs(dx)>Math.abs(dy)){F.dir='side';F.flip=dx<0}else F.dir=dy>0?'down':'up';beep(300,.04,'square',.05);float(e.x,e.y-20,null,'-'+dano);
 if(e.hp<=0){e.st='d';e.t=0;var it=e.k==='my'?'esporo':'gosma';add(it,1);if(e.cor==='dourado'){add('ouro',2);S.coins+=40;diaReg('slime_dourado')}if(Math.random()<.2){var ms=['cobre','ferro','quartzo'];add(ms[Math.floor(Math.random()*3)],1)}gain(e.big||e.k==='my'?6:3,e.k==='my'?4:2,e.x,e.y-14,ITEMS[it].ic);SFX.harvest();diaReg(e.k==='my'?'myconid':'slime');mprog&&mprog('monstros');save()}}
/* ================= PRAIA ================= */
function praiaMonta(){var P=FZ_M.praia,W=P[0],SY=P[2],td=today();XS={conchas:[],gaivotas:[],golf:null,golfT:6,tart:null,t:0,deco:[]};XB={};
 S.praia=S.praia||{};if(S.praia.d!==td){S.praia={d:td,col:{}}}
 var seed=hshS('praia'+td),rr=function(){seed=(Math.imul(seed^(seed>>>15),2246822507)+0x9e3779b9)>>>0;return seed/4294967296};
 var CK=['c_estrela_l','c_concha_v','c_concha_a','c_estrela_a','c_alga','c_coco','c_concha_l','c_estrela_c','c_concha_r','c_estrela_r'];
 for(var i=0;i<12;i++){var x=1+Math.floor(rr()*(W-2)),y=SY-4+Math.floor(rr()*4),k=CK[Math.floor(rr()*(i<8?6:CK.length))];if(i===11&&rr()<.5)k='c_garrafa';if(!S.praia.col[i])XS.conchas.push({i:i,x:x,y:y,k:k})}
 var dec=[['b_coqueiro',4,5,5],['b_coqueiro',27,5,5],['casapescador',13,8,5],['b_bancapeixe',19,9,3],['b_cadeiraguarda',7,12,3],['b_guardasol1',31,12,2],['b_espreguicadeira',29,13,2],['b_toalha0',11,13,2],['b_toalha2',33,14,2],['b_castelo',24,14,1],['b_castelo2',25,14,1],['b_balde',26,14,1],['b_bola',21,13,1],['b_canoa',33,19,2],['b_boia',37,11,2],['b_moai',37,6,2],['b_churrasco',2,10,2]];
 dec.forEach(function(d){XS.deco.push({sp:d[0],x:d[1],y:d[2],w:d[3]});if(/toalha|bola/.test(d[0]))return;for(var j=0;j<d[3];j++)XB[(d[1]+j)+','+d[2]]=1});
 XS.gus={x:15*TS+8,y:9*TS+10};XB['15,9']=1;
 for(i=0;i<5;i++)XS.gaivotas.push({x:(4+Math.random()*32)*TS,y:(SY-6+Math.random()*5)*TS,st:'w',t:Math.random()*3,vx:0,fl:Math.random()<.5});
 XS.sereia={x:24*TS,y:(SY+4)*TS,on:Math.random()<.12,av:false}}
function praiaStep(dt){var t=now(),P=FZ_M.praia;XS.t+=dt;
 XS.gaivotas.forEach(function(g){var d=Math.hypot(F.x-g.x,F.y-g.y);if(g.st==='w'){g.t-=dt;if(d<36||g.t<0&&Math.random()<.02){g.st='f';g.vx=(g.x<F.x?-1:1)*(50+Math.random()*30);g.vy=-30;g.t=4;g.fl=g.vx>0}else if(g.t<0){g.t=1+Math.random()*3;g.tx=g.x+(Math.random()-.5)*40}if(g.tx!==undefined){var dx=g.tx-g.x;g.x+=Math.sign(dx)*Math.min(Math.abs(dx),10*dt);g.fl=dx>0;g.mv=Math.abs(dx)>1}}
  else{g.x+=g.vx*dt;g.y+=g.vy*dt;g.vy+=6*dt;g.t-=dt;if(g.t<0){g.st='w';g.x=(4+Math.random()*32)*TS;g.y=(P[2]-6+Math.random()*5)*TS;g.t=3}}});
 XS.golfT-=dt;if(XS.golfT<0&&!XS.golf){XS.golf={x:(6+Math.random()*28)*TS,y:(P[2]+3+Math.random()*4)*TS,t:0};XS.golfT=10+Math.random()*14}if(XS.golf){XS.golf.t+=dt;if(XS.golf.t>1.2)XS.golf=null}
 if(!XS.tart&&Math.random()<dt/40)XS.tart={x:-10,y:(P[2]-2)*TS+4,v:6};if(XS.tart){XS.tart.x+=XS.tart.v*dt;if(XS.tart.x>WW+20)XS.tart=null}}
/* ================= DESENHO DAS CENAS ================= */
function xDraw(dt){var t=now();if(XSC[SCENE]&&XS){if(SCENE==='mina')minaStep(dt);else if(SCENE==='cidade')cidStep(dt);else if(SCENE==='floresta')florStep(dt);else if(SCENE==='serra')serraStep(dt);else praiaStep(dt)}
 X.setTransform(1,0,0,1,0,0);X.imageSmoothingEnabled=false;X.fillStyle=SCENE==='mina'?'#160e14':SCENE==='serra'?'#eef4fa':SCENE==='cidade'||SCENE==='floresta'?'#5a9a3a':'#0092dd';X.fillRect(0,0,cv.width,cv.height);var z=cam.z*DPR;X.setTransform(z,0,0,z,-Math.round(cam.x*z),-Math.round(cam.y*z));if(SCENE==='serra'&&XBG.serra&&XBG.serra.width)for(var ny=608;ny<cam.y+VH/cam.z;ny+=64)X.drawImage(XBG.serra,0,32,736,64,0,ny,736,64);
 var bg=XBG[SCENE];if(bg&&bg.complete){var bx0=Math.max(0,Math.floor(cam.x)),by0=Math.max(0,Math.floor(cam.y)),bw0=Math.min(bg.width-bx0,Math.ceil(VW/cam.z)+2),bh0=Math.min(bg.height-by0,Math.ceil(VH/cam.z)+2);if(bw0>0&&bh0>0)X.drawImage(bg,bx0,by0,bw0,bh0,bx0,by0,bw0,bh0)}
 if(SCENE==='cidade'){var ea_=cidEscuro();if(ea_>0.01&&XBGN.complete&&XBGN.width){X.globalAlpha=Math.min(1,ea_/.4);var vx=Math.max(0,Math.floor(cam.x)),vy=Math.max(0,Math.floor(cam.y)),vw=Math.min(XBGN.width-vx,Math.ceil(VW/cam.z)+2),vh=Math.min(XBGN.height-vy,Math.ceil(VH/cam.z)+2);if(vw>0&&vh>0)X.drawImage(XBGN,vx,vy,vw,vh,vx,vy,vw,vh);X.globalAlpha=1}}
 function at(im,wx,wy,flip){if(!im)return{x:wx,y:wy,w:0,h:0};var x0=Math.round(wx-im.width/2),y0=Math.round(wy-im.height);if(flip){X.save();X.translate(Math.round(wx),0);X.scale(-1,1);X.drawImage(im,-Math.round(im.width/2),y0);X.restore()}else X.drawImage(im,x0,y0);return{x:x0,y:y0,w:im.width,h:im.height}}
 CLICK=[];var objs=[];if(!XS)return;if(typeof xExtraObjs==='function')xExtraObjs(objs,t,at);
 if(SCENE==='cidade')cidDraw(objs,t,at);
 else if(SCENE==='floresta')florDraw(objs,t,at);
 else if(SCENE==='praia'){var P=FZ_M.praia,fr=Math.floor(t/260)%4,ol=xa('orla'+fr);if(ol)orlaOnda(ol,P);
  X.fillStyle='rgba(255,255,255,.55)';for(var s=0;s<26;s++){var sx=(hshS('w'+s)%(P[0]*16)),sy=(P[2]+1)*16+(hshS('y'+s)%((P[1]-P[2]-1)*16)),ph=(t/900+s)%4;if(ph<2)X.fillRect(sx+Math.sin(t/700+s)*3,sy,ph<1?3:5,1)}
  var pl=SP.pv_madeira;for(var py=P[2];py<=P[2]+5;py++){X.drawImage(pl,31*TS,py*TS);X.drawImage(pl,32*TS,py*TS)}X.fillStyle='#4a2c14';X.fillRect(31*TS,(P[2]+6)*TS,32,2);
  XS.conchas.forEach(function(c){var im=xa(c.k);if(im){var b=Math.sin(t/500+c.i)*.5;X.drawImage(im,c.x*TS,c.y*TS+b)}});
  XS.deco.forEach(function(d){objs.push({b:/toalha/.test(d.sp)?d.y*TS-10:(d.y+1)*TS,f:function(){at(xa(d.sp),(d.x+d.w/2)*TS,(d.y+1)*TS+(d.sp==='b_canoa'?Math.round(Math.sin(performance.now()/600)):0))}})});
  objs.push({b:XS.gus.y,f:function(){var im=xa('n_gus_i'+(Math.floor(t/260)%4));XS.gus._r=at(im,XS.gus.x,XS.gus.y+6);xNome('Seu Gus · peixaria',XS.gus.x,XS.gus._r.y-3)}});
  XS.gaivotas.forEach(function(g){objs.push({b:g.y,f:function(){var im=g.st==='f'?xa('gaivota_f'+(Math.floor(t/90)%3)):xa('gaivota_w'+(g.mv?Math.floor(t/150)%4:0));g._r=at(im,g.x,g.y,g.fl)}})});
  if(XS.tart)objs.push({b:XS.tart.y,f:function(){var g=XS.tart;g._r=at(xa('tartaruga'+(Math.floor(t/200)%4)),g.x,g.y+6,false)}});
  if(XS.golf){var g=XS.golf,gf=Math.min(7,Math.floor(g.t/1.2*8));g._r=at(xa('golfinho'+gf),g.x,g.y,false)}
  if(isNight()&&XS.sereia.on){var se=XS.sereia;if(!se.av){se.av=true;toast('✨ Algo brilha no mar... é raro ver isso!',3500)}se._r=at(xa('n_sereia_i'+(Math.floor(t/300)%4)),se.x,se.y+Math.sin(t/600)*1.5);xNome('Nixie, a sereia',se.x,se._r.y-3)}}
 else if(SCENE==='mina'){var M=XS;if(M.saida)objs.push({b:(M.saida.y+1)*TS,f:function(){at(xa('escada'),M.saida.x*TS+8,(M.saida.y+1)*TS)}});
  if(M.buraco){X.drawImage(xa('buraco'),M.buraco.x*TS,M.buraco.y*TS-16)}
  M.deco.forEach(function(d){objs.push({b:(d.y+1)*TS,f:function(){at(xa(d.sp),d.x*TS+8,(d.y+1)*TS)}})});
  M.rocks.forEach(function(r){objs.push({b:(r.y+1)*TS-2,f:function(){var im=xa(r.sp);at(im,r.x*TS+8,(r.y+1)*TS-1)}})});
  if(M.fogueira)objs.push({b:(M.fogueira.y+1)*TS,f:function(){at(xa('bonf'+(Math.floor(t/110)%6)),M.fogueira.x*TS+8,(M.fogueira.y+1)*TS)}});
  if(M.gob)objs.push({b:(M.gob.y+1)*TS,f:function(){M.gob._r=at(xa('gob'+(Math.floor(t/200)%6)),M.gob.x*TS+8,(M.gob.y+1)*TS+4);xNome('Goblin mercador',M.gob.x*TS+8,M.gob._r.y+6)}});
  M.en.forEach(function(e){objs.push({b:e.y,f:function(){var key=e.k==='my'?'my_'+e.cor:'sl_'+e.cor+(e.big?'g':'s'),im=e.st==='d'?xa(key+'_d'+Math.min(e.k==='my'?4:3,Math.floor(e.t/.2))):e.hit>0?xa(key+'_h'+(Math.floor(t/80)%2)):xa(key+'_w'+(Math.floor(t/150)%(e.k==='my'?6:4)));e._r=at(im,e.x,e.y+8,e.fl);if(e.st!=='d'&&e.cor==='dourado'&&(t/200|0)%2){X.fillStyle='#fff6b0';X.fillRect(e.x+4,e._r.y+6,1,1)}}})})}
 objs.push({b:F.y,f:function(){if(XS.inv>0&&(t/90|0)%2)return;xFarmer(t,at)}});
 objs.sort(function(a,b){return a.b-b.b});objs.forEach(function(o){o.f()});
 parts=parts.filter(function(p){p.a-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=120*dt;X.globalAlpha=Math.max(0,p.a/.6);X.fillStyle=p.c;X.fillRect(p.x,p.y,1.5,1.5);return p.a>0});X.globalAlpha=1;
 floats=floats.filter(function(f){f.a-=dt;f.y-=14*dt;X.globalAlpha=Math.min(1,f.a*1.5);if(f.ic){var fi=A[f.ic]||SP[f.ic];if(fi)X.drawImage(fi,Math.round(f.x)-8,Math.round(f.y)-16,16,16)}if(f.t){X.font='bold 7px Montserrat,sans-serif';X.textAlign='center';X.lineWidth=2.4;X.strokeStyle='#3b2412';X.strokeText(f.t,Math.round(f.x),Math.round(f.y)+2);X.fillStyle='#fff';X.fillText(f.t,Math.round(f.x),Math.round(f.y)+2)}return f.a>0});X.globalAlpha=1;
 if(SCENE==='mina')minaLuz(t);else if(SCENE==='cidade')cidLuz(t);else if(isNight()){X.setTransform(1,0,0,1,0,0);X.fillStyle='rgba(16,22,70,.45)';X.fillRect(0,0,cv.width,cv.height)}
 X.setTransform(DPR,0,0,DPR,0,0);if(typeof FOTO!=='undefined'&&FOTO){var e2=(Date.now()-FOTO)/350;if(e2>=1)FOTO=0;else{X.fillStyle='rgba(255,255,255,'+(1-e2)*.75+')';X.fillRect(0,0,VW,VH)}}}
var MLC=null;
function minaLuz(t){var W=Math.ceil(cv.width/2),H=Math.ceil(cv.height/2);if(!MLC||MLC.width!==W||MLC.height!==H){MLC=document.createElement('canvas');MLC.width=W;MLC.height=H}var N=MLC.getContext('2d'),z=cam.z*DPR,k=z/2;N.imageSmoothingEnabled=false;N.globalCompositeOperation='source-over';N.clearRect(0,0,W,H);N.fillStyle='rgba(8,4,16,'+Math.min(.88,.55+XS.andar*.015)+')';N.fillRect(0,0,W,H);N.globalCompositeOperation='destination-out';
 var L=[{x:F.x,y:F.y-8,r:62+((S.lanterna||0)*20)}];XS.deco.forEach(function(d){if(d.luz)L.push({x:d.x*TS+8,y:d.y*TS+4,r:44})});if(XS.fogueira)L.push({x:XS.fogueira.x*TS+8,y:XS.fogueira.y*TS+8,r:60});if(XS.gob)L.push({x:XS.gob.x*TS+8,y:XS.gob.y*TS,r:46});
 L.forEach(function(l){var sx=(l.x-cam.x)*k,sy=(l.y-cam.y)*k,r=l.r*k*(1+.03*Math.sin(t/160+l.x));if(sx<-r||sy<-r||sx>W+r||sy>H+r)return;N.drawImage(LUZSP,sx-r,sy-r,r*2,r*2)});
 X.setTransform(1,0,0,1,0,0);X.drawImage(MLC,0,0,cv.width,cv.height);X.globalCompositeOperation='lighter';X.globalAlpha=.32;L.slice(1).forEach(function(l){var sx=(l.x-cam.x)*z,sy=(l.y-cam.y)*z,r=l.r*z*.6;X.drawImage(GLOWSP,sx-r,sy-r,r*2,r*2)});X.globalAlpha=1;X.globalCompositeOperation='source-over'}
var XNC={},XNCN=0;function xNome(n,x,y){var c=XNC[n];if(!c){if(++XNCN>300){XNC={};XNCN=0}X.font='bold 5px Montserrat,sans-serif';var w=mtw(n)+4,S4=4;c=XNC[n]=document.createElement('canvas');c.width=Math.ceil(w*S4);c.height=7*S4;c._w=w;var g=c.getContext('2d');g.fillStyle='rgba(59,36,18,.8)';g.fillRect(0,0,c.width,c.height);g.font='bold '+(5*S4)+'px Montserrat,sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText(n,c.width/2,5*S4)}var sm=X.imageSmoothingEnabled;X.imageSmoothingEnabled=true;X.drawImage(c,Math.round(x-c._w/2),Math.round(y-7),c._w,7);X.imageSmoothingEnabled=sm}
function xFarmer(t,at){if(FISHING){var FG=FISHING,fd=FG.dir,fk=FG.st==='cast'?'fc_'+fd+Math.min(14,Math.floor(FG.t/80)):FG.st==='wait'?'fwt_'+fd+(Math.floor(t/200)%4):(FG.st==='bite'||FG.st==='reel')?'fk_'+fd+(Math.floor(t/90)%8):'fg_'+fd+Math.min(3,Math.floor(FG.t/220)),ff=A[SKP+fk],fo=FZ_FOFF[SKP+fk.replace(/\d+$/,'')]||[0,0];
  if(ff){if(FG.flip){X.save();X.translate(Math.round(F.x),0);X.scale(-1,1);X.drawImage(ff,-32+fo[0],Math.round(F.y-41+fo[1]));X.restore()}else X.drawImage(ff,Math.round(F.x-32+fo[0]),Math.round(F.y-41+fo[1]))}return}
 var dd=F.dir==='down'?'s':F.dir==='up'?'n':'e',fs;if(F.anim&&F.anim.t<F.anim.d){var nfr=F.anim.k==='fa'?8:F.anim.k==='fsw'?10:(F.anim.k==='fsu'||F.anim.k==='fso')?3:6;fs=A[SKP+F.anim.k+'_'+dd+Math.min(nfr-1,Math.floor(F.anim.t/F.anim.d*nfr))]}
 if(!fs)fs=fzBase(dd,t,SCENE==='cidade'||SCENE==='praia');if(fs){X.fillStyle=USO?'rgba(0,0,0,0)':'rgba(0,0,0,.2)';X.beginPath();X.ellipse(F.x,F.y,MONT?9:5,2,0,0,7);X.fill();var moy=montDraw(at,t,F.x,F.y,F.dir,F.flip,F.moving);montRider(at,fs,moy);espadaFx(at)}}
/* ================= TOQUES NAS CENAS ================= */
function xHit(r,w,pad){pad=pad||0;return r&&w.x>=r.x-pad&&w.x<r.x+r.w+pad&&w.y>=r.y-pad&&w.y<r.y+r.h+pad}
function xTap(w){var tx=Math.floor(w.x/TS),ty=Math.floor(w.y/TS);
 if(SCENE==='mina'){var M=XS;
  for(var i=0;i<M.en.length;i++){var e=M.en[i];if(e.st!=='d'&&Math.abs(w.x-e.x)<11&&Math.abs(w.y-(e.y-4))<12){(function(e){var gx=Math.floor(e.x/TS),gy=Math.floor(e.y/TS);enqueue(gx,gy,function(){if(Math.hypot(F.x-e.x,F.y-e.y)<26)minaAtaca(e)},8,10)})(e);return}}
  for(i=0;i<M.rocks.length;i++){var r=M.rocks[i];if(r.x===tx&&(r.y===ty||r.y===ty+1)){(function(r){var st=pertoAlc(r.x,r.y);if(!st){toast('Não dá para chegar nessa pedra. Quebre as pedras do caminho primeiro.',2200);return}enqueue(st[0],st[1],function(){if(XS.rocks.indexOf(r)<0)return;var ftx=Math.floor(F.x/TS),fty=Math.floor((F.y-4)/TS);if(Math.abs(ftx-r.x)+Math.abs(fty-r.y)>1){toast('Chegue mais perto da pedra.',1500);return}if(!buffOn('mina')&&!useEn(1,'minerar'))return;F.dir=st[1]>r.y?'up':st[1]<r.y?'down':'side';F.flip=st[0]>r.x;F.anim={k:'fh',t:0,d:420};F.hold=.42;setTimeout(function(){if(XS&&XS.rocks.indexOf(r)>=0)minaQuebra(r)},260)},8,10)})(r);return}}
  if(M.buraco&&tx===M.buraco.x&&(ty===M.buraco.y||ty===M.buraco.y-1)){enqueue(M.buraco.x,M.buraco.y,function(){if(!XS||!XS.buraco)return;SFX.plant();minaAndar(XS.andar+1);centerOn(F.x,F.y);diaReg(XS.andar>=10?'mina10':'mina')},8,10);return}
  if(tx===M.saida.x&&(ty===M.saida.y||ty===M.saida.y-1)){enqueue(M.saida.x+1,M.saida.y+1,function(){xExit()},8,10);return}
  if(M.fogueira&&Math.abs(tx-M.fogueira.x)<=0&&Math.abs(ty-M.fogueira.y)<=1){enqueue(M.fogueira.x,M.fogueira.y+1,minaFogueira,8,10);return}
  if(M.gob&&xHit(M.gob._r,w,2)){enqueue(M.gob.x-1,M.gob.y+1,function(){goblinLoja()},8,10);return}
  enqueue(tx,ty,null,8,12);return}
 if(SCENE==='cidade'){if(!cidTap(w))enqueue(tx,ty,null,8,12);return}
 /* praia */
 var C=XS.conchas;for(var j=0;j<C.length;j++){var c=C[j];if(Math.abs(w.x-(c.x*TS+8))<10&&Math.abs(w.y-(c.y*TS+8))<10){(function(c){enqueue(c.x,c.y,function(){var k=XS.conchas.indexOf(c);if(k<0)return;XS.conchas.splice(k,1);S.praia.col[c.i]=1;add(c.k,1);popItem(ITEMS[c.k].ic,c.x*TS+8,c.y*TS);SFX.harvest();gain(1,0,c.x*TS+8,c.y*TS,ITEMS[c.k].ic);if(c.k==='c_garrafa')garrafa();diaReg(c.k.indexOf('estrela')>0?'estrela':c.k==='c_garrafa'?'garrafa':'concha');save()},8,10)})(c);return}}
 if(xHit(XS.gus._r,w,3)){enqueue(15,10,function(){gusLoja()},8,10);diaReg('gus');return}
 if(isNight()&&XS.sereia.on&&xHit(XS.sereia._r,w,4)){diaReg('sereia');sereiaFala();return}
 if(XS.golf&&xHit(XS.golf._r,w,6)){diaReg('golfinho');return}
 if(XS.tart&&xHit(XS.tart._r,w,4)){diaReg('tartaruga');toast('Uma tartaruga marinha passeando pela praia!');return}
 for(var g=0;g<XS.gaivotas.length;g++)if(xHit(XS.gaivotas[g]._r,w,3)){diaReg('gaivota');break}
 if(isWater(tx,ty)){if(tool==='vara'){var sf=standFor(tx,ty);if(sf)enqueue(sf.x,sf.y,function(){startFish(sf.d)},8,10);else toast('Chegue mais perto da água ou vá até o píer.')}else toast('Pegue a vara de pesca para pescar no mar. O píer de madeira é um ótimo lugar!');return}
 enqueue(tx,ty,null,8,12)}
function nearFreeX(x,y){var c=[[0,1],[1,0],[-1,0],[0,-1]];for(var i=0;i<4;i++){var nx=x+c[i][0],ny=y+c[i][1];if(!blocked(nx,ny))return[nx,ny]}return[x,y+1]}
/* ================= LOJAS E CONVERSAS DAS CENAS ================= */
function minaFogueira(){var n=S.mina.max,ops=[1];for(var i=5;i<=n;i+=5)ops.push(i);dlg('fogueira','Fogueira da mina','O fogo estala baixinho. Daqui dá para descansar um pouco ou pegar o atalho até um andar que você já alcançou.',ops.map(function(a){return['Ir para o andar '+a,function(){minaAndar(a);centerOn(F.x,F.y)}]}).concat([['Descansar (+15 energia, uma vez por hora)',function(){if(S.fogoT&&now()-S.fogoT<3600000){toast('Você já descansou há pouco.');return}S.fogoT=now();S.en.v=Math.min(enMax(),enNow()+15);hud();toast('Descansou perto do fogo. +15 energia.')}]]))}
function goblinLoja(){var g=['ametista','esmeralda','safira','rubi','obsidiana','quartzo'],tem=g.filter(function(k){return(S.inv[k]||0)>0}),val=tem.reduce(function(a,k){return a+Math.round(ITEMS[k].p*1.3)*S.inv[k]},0);
 dlg('goblin','Goblin mercador','Hehe! Gosto de brilhos. Pago 30% a mais nas pedras preciosas. E vendo umas coisinhas úteis.',[['Vender pedras preciosas'+(val?' · '+val+' moedas':''),function(){if(!val){toast('Você não tem pedras preciosas.');return}tem.forEach(function(k){S.coins+=Math.round(ITEMS[k].p*1.3)*S.inv[k];S.inv[k]=0});SFX.harvest();hud();save();toast('Vendido por '+val+' moedas!')}],['Tônico de energia · 50 moedas',function(){if(S.coins<50){toast('Faltam moedas.');return}S.coins-=50;add('tonico',1);hud();save();toast('Tônico na mochila. Beba no Armazém (Comer).')}],['Espada melhor · '+((S.espada||0)+1)*400+' moedas',function(){var c=((S.espada||0)+1)*400;if((S.espada||0)>=4){toast('Sua espada já é a melhor!');return}if(S.coins<c){toast('Faltam moedas.');return}S.coins-=c;S.espada=(S.espada||0)+1;hud();save();toast(ESPN[espLv()]+'! Use na mina: toque num bicho para atacar.',3600)}],['Lanterna maior · 600 moedas',function(){if(S.lanterna){toast('Você já tem a lanterna.');return}if(S.coins<600){toast('Faltam moedas.');return}S.coins-=600;S.lanterna=1;hud();save();toast('Lanterna nova: enxerga mais longe na mina.')}]])}
function gusLoja(){var peixes=Object.keys(S.inv).filter(function(k){return k.indexOf('m_')===0&&S.inv[k]>0}),val=peixes.reduce(function(a,k){return a+Math.round(ITEMS[k].p*1.2)*S.inv[k]},0),cs=Object.keys(S.inv).filter(function(k){return CONCHAS[k]&&k!=='c_garrafa'&&S.inv[k]>0}),vc=cs.reduce(function(a,k){return a+ITEMS[k].p*S.inv[k]},0);
 dlg('gus','Seu Gus, o peixeiro','Ô de casa! Aqui na praia é peixe fresco toda hora. Compro seu pescado do mar com 20% a mais e tenho isca boa.',[['Vender peixes do mar'+(val?' · '+val+' moedas':''),function(){if(!val){toast('Nenhum peixe do mar na mochila.');return}peixes.forEach(function(k){S.coins+=Math.round(ITEMS[k].p*1.2)*S.inv[k];S.inv[k]=0});SFX.harvest();hud();save();toast('Vendido por '+val+' moedas!')}],['Vender conchas e estrelas'+(vc?' · '+vc+' moedas':''),function(){if(!vc){toast('Sem conchas na mochila.');return}cs.forEach(function(k){S.coins+=ITEMS[k].p*S.inv[k];S.inv[k]=0});hud();save();toast('Vendido por '+vc+' moedas!')}],['5 iscas · 40 moedas',function(){if(S.coins<40){toast('Faltam moedas.');return}S.coins-=40;S.isca=(S.isca||0)+5;hud();save();toast('5 iscas! Com isca o peixe morde mais rápido.')}],['Decoração de praia (Loja)',function(){closeDlg();CATF='praia';openPanel('loja','deco')}]])}
function sereiaFala(){var td=today();if(S.sereiaD===td){dlg('sereia','Nixie, a sereia','Que bom te ver de novo! Não apareço sempre... mas quem sabe numa outra noite?',[['Até amanhã!',null]]);return}S.sereiaD=td;add('perola',1);gain(5,0);save();dlg('sereia','Nixie, a sereia','Psiu! Só apareço quando a lua brilha no mar. Tome esta pérola, é para dar sorte na sua fazenda.',[['Obrigado, Nixie!',null]])}
function garrafa(){var M=['"Quem planta com carinho colhe com alegria." — um velho pescador','"Na mina, o andar 5 tem uma fogueira. Descanse lá." — um minerador','"Dizem que, em raras noites, uma sereia aparece na praia."','"O goblin da mina paga bem por pedras brilhantes."','"Golfinhos pulam longe da areia. Fique de olho no mar!"'];var m=M[Math.floor(Math.random()*M.length)];S.coins+=25;hud();setTimeout(function(){dlg('garrafa','Mensagem na garrafa',m+' (Dentro tinha também 25 moedas.)',[['Guardar',null]])},400)}
/* ---------- caixa de conversa com retrato ---------- */
function dlg(k,nome,txt,btns){var o=$('fzDlg');if(!o){o=document.createElement('div');o.id='fzDlg';o.className='fz-dlg';root.appendChild(o);o.addEventListener('click',function(e){var b=e.target.closest('[data-i]');if(b){var f=DLGF[+b.dataset.i];closeDlg();if(f)f()}else if(e.target===o)closeDlg()})}
 var pt=xa('pt_'+k+'0'),src=pt?pt.toDataURL():'';DLGF=btns.map(function(b){return b[1]});
 o.innerHTML='<div class="fz-dlgc">'+(src?'<img src="'+src+'" alt="">':'')+'<div><b>'+esc(nome)+'</b><p>'+esc(txt)+'</p><div class="fz-dlgb">'+btns.map(function(b,i){return'<button class="fz-btn sm'+(i?' ghost':'')+'" data-i="'+i+'">'+esc(b[0])+'</button>'}).join('')+'</div></div></div>';o.classList.add('on')}
var DLGF=[];function closeDlg(){var o=$('fzDlg');if(o)o.classList.remove('on')}
/* ================= MORADORES DA VILA VISITANDO A FAZENDA ================= */
var VNPC={luis:['Luis','comprador das lojas'],waiton:['Waiton','comprador das lojas'],gustavo:['Gustavo','o diretor'],herculano:['Herculano','o presidente'],luciano:['Luciano','o presidente'],karla:['Karla','do RH'],thiago:['Thiago','do Marketing e TI'],
 izador:['Izador','gerente da loja Grajaú'],iago:['Iago','gerente da loja Engenho'],jhonathan:['Jhonathan','gerente da loja Chapada'],kleyson:['Kleyson','gerente da equipe de Formiga'],daniel:['Daniel','gerente da loja Barreiro'],amarildo:['Amarildo','gerente da loja Betânia'],
 isabela:['Dra. Isabela','a médica da vila'],gabriel:['Gabriel','o ferreiro'],elder:['Elder','o motorista da Viação Minas Frutt'],leila:['Leila','que cuida do jardim da praça'],jordania:['Jordânia','a boticária'],olivia:['Olivia','a filha do Gustavo e da Ana'],ingrid:['Ingrid','da bicicletaria']};
var VROLE={luis:'chef',waiton:'pescador',gustavo:'diretor',herculano:'prefeito',luciano:'presidente',karla:'rh',thiago:'astrologa',izador:'gerente',iago:'gerente',jhonathan:'gerente',kleyson:'gerente',daniel:'gerente',amarildo:'gerente',isabela:'medica',gabriel:'ferreiro',elder:'carpinteiro',leila:'fazendeira',jordania:'boticaria',olivia:'crianca',ingrid:'inventora'};
var LOJAG={izador:'Grajaú',iago:'Engenho',jhonathan:'Chapada',kleyson:'de Formiga',daniel:'Barreiro',amarildo:'Betânia'};
function vNome(k){return VNPC[k]?VNPC[k][0]:CNPC[k]?CNPC[k].n:DADOS.npc[k]?DADOS.npc[k].n:k}
function vRoster(){return Object.keys(VNPC)}
function vEscolhe(hh){var R=vRoster();return R[hh%R.length]}
function vAbrir(V){var k=V.k,role=VROLE[k],nm=VNPC[k][0],s=npcSt(k);diaReg('visita');diaReg('v_'+k);
 function fim(msg,pt){s.pt+=pt||3;S.vis.done=1;V.leave=true;V.tx=V.x+90;if(msg)toast(msg,3500);save();hud()}
 var crops=Object.keys(S.inv).filter(function(i){return CROPS[i]&&S.inv[i]>=3});
 if(role==='chef'||role==='gerente'){var q=role==='gerente'?4:3,mult=role==='gerente'?2.2:2;if(crops.length&&crops.some(function(c){return S.inv[c]>=q})){var cs=crops.filter(function(c){return S.inv[c]>=q}),c=cs[hshS(today()+k)%cs.length],pg=Math.round(ITEMS[c].p*q*mult);
   dlg(k,nm+' · '+VNPC[k][1],(role==='gerente'?'Bom dia! A loja '+LOJAG[k]+' tá precisando de '+q+' unidades de '+ITEMS[c].n.toLowerCase()+'. Cliente nosso merece produto fresquinho!':'Bom dia! As lojas estão pedindo '+ITEMS[c].n.toLowerCase()+'. Levo 3 e pago o dobro.')+' Pago '+pg+' moedas.',[['Vender '+q+' × '+ITEMS[c].n,function(){if((S.inv[c]||0)<q){toast('Faltou.');return}S.inv[c]-=q;S.coins+=pg;SFX.harvest();fim(nm+' levou tudo e pagou '+pg+' moedas!')}],['Hoje não',function(){fim()}]])}
  else dlg(k,nm+' · '+VNPC[k][1],'Passei pra ver sua horta! Quando tiver colheita guardada no Armazém, eu compro pra loja pagando bem.',[['Combinado!',function(){fim(null,1)}]]);return}
 if(role==='medica'){dlg(k,nm,'Check-up de rotina! Alimentação saudável é o melhor remédio. Deixa eu cuidar de você.',[['Aceitar (energia cheia)',function(){S.en.v=enMax();hud();beep(784,.08);fim('Energia cheia! '+nm+' manda beber água.')}],['Estou bem, obrigado',function(){fim()}]]);return}
 if(role==='ferreiro'){var ms=Object.keys(MINS).filter(function(m){return m!=='gosma'&&m!=='esporo'&&(S.inv[m]||0)>0}).concat(['barracobre','barraferro','barraprata','barraouro'].filter(function(m){return(S.inv[m]||0)>0})),v=ms.reduce(function(a,m){return a+Math.round(ITEMS[m].p*1.3)*S.inv[m]},0);
  if(!S.ferreiroKit){dlg(k,nm,'Sou eu que faço as bancas e as ferramentas das lojas. A mina fica no alto, perto do rio. Toma uns minérios pra começar!',[['Valeu, '+nm+'!',function(){S.ferreiroKit=1;add('cobre',3);add('pedra',5);fim('+3 minérios de cobre e 5 pedras.')}]]);return}
  dlg(k,nm,'Compro minérios e barras com 30% a mais. '+(v?'Pelo que vejo, dá '+v+' moedas.':'Volte quando tiver minério!'),[['Vender tudo'+(v?' · '+v:''),function(){if(!v){toast('Nada para vender.');return}ms.forEach(function(m){S.coins+=Math.round(ITEMS[m].p*1.3)*S.inv[m];S.inv[m]=0});SFX.harvest();fim('Vendido por '+v+' moedas!')}],['Agora não',function(){fim()}]]);return}
 if(role==='carpinteiro'){var obra=S.house&&S.house.up;dlg(k,nm,obra?'Trouxe o caminhão da Viação Minas Frutt cheio de material. Dou uma força na sua reforma: menos 1 hora de obra!':'Passei com o caminhão: tenho 10 madeiras por 45 moedas.',obra?[['Aceitar ajuda',function(){S.house.up.e-=3600000;obrasTick();fim(nm+' adiantou a obra em 1 hora!')}]]:[['Comprar 10 madeiras · 45',function(){if(S.coins<45){toast('Faltam moedas.');return}S.coins-=45;add('madeira',10);fim('+10 madeiras!')}],['Não preciso',function(){fim()}]]);return}
 if(role==='astrologa'){var am=new Date(Date.now()+864e5),td2=am.getFullYear()+'-'+(am.getMonth()+1)+'-'+am.getDate(),P=DADOS.clima[season()]||[50,25,15,10],r=hshS('fz'+td2)%100,ac=0,cl='sol',KK=['sol','chuva','neblina','tempestade'];for(var i=0;i<4;i++){ac+=P[i];if(r<ac){cl=KK[i];break}}
  dlg(k,nm+' · Marketing e TI','Vim tirar umas fotos da sua fazenda pro Instagram das lojas! E olhei a previsão: amanhã vai ter '+{sol:'sol forte',chuva:'chuva boa pra horta',neblina:'neblina pela manhã',tempestade:'tempestade, guarde os bichos'}[cl]+'.',[['Pode fotografar!',function(){S.coins+=30;gain(5,0);fim('A foto da sua fazenda bombou! +30 moedas.')}]]);return}
 if(role==='boticaria'){dlg(k,nm,'Faço tônicos de ervas que devolvem a energia. Troco 1 girassol por 1 tônico, ou vendo por 45 moedas.',[['Trocar 1 girassol',function(){if((S.inv.girassol||0)<1){toast('Você não tem girassol no Armazém.');return}S.inv.girassol--;add('tonico',1);fim('+1 tônico de energia!')}],['Comprar · 45',function(){if(S.coins<45){toast('Faltam moedas.');return}S.coins-=45;add('tonico',1);fim('+1 tônico de energia!')}],['Hoje não',function(){fim()}]]);return}
 if(role==='pescador'){var pe=Object.keys(S.inv).filter(function(i){return(i.indexOf('p_')===0||i.indexOf('m_')===0)&&S.inv[i]>0});if(pe.length){var pk=pe[0],pv=ITEMS[pk].p*3;dlg(k,nm+' · comprador','Estou comprando peixe pras lojas. Me vende um '+ITEMS[pk].n.toLowerCase()+'? Pago o triplo: '+pv+' moedas.',[['Vender',function(){S.inv[pk]--;S.coins+=pv;fim(nm+' pagou '+pv+' moedas!')}],['Não',function(){fim()}]])}else dlg(k,nm+' · comprador','Tá sem peixe? Toma 3 iscas. A praia tá cheia de peixe, vai de trem!',[['Valeu!',function(){S.isca=(S.isca||0)+3;fim('+3 iscas!')}]]);return}
 if(role==='crianca'){dlg(k,nm,'Oiê! Meu pai é o Gustavo e minha mãe é a Ana! Trouxe uma florzinha pra sua fazenda!',[['Que fofa, obrigado!',function(){S.dinv=S.dinv||{};S.dinv.fl_p=(S.dinv.fl_p||0)+1;fim(nm+' te deu uma flor (Minhas decorações).',4)}]]);return}
 if(role==='prefeito'){var n=(S.place||[]).length;dlg(k,nm+' · presidente',n>=12?'Que capricho! Sua fazenda ganhou o prêmio de mais bonita da região este mês!':n>=5?'Está ficando bonita! Mais umas decorações e você concorre ao prêmio.':'Bom dia! Começamos numa fazenda também, em 1994. Que tal colocar umas flores e cercas?',[[n>=12?'Receber prêmio':'Obrigado, Herculano!',function(){var mes=today().slice(0,7);if(n>=12&&S.premioPref!==mes){S.premioPref=mes;S.coins+=150;fim('Prêmio da fazenda: +150 moedas!')}else if(n>=5){S.coins+=20;fim('+20 moedas de incentivo!')}else fim()}]]);return}
 if(role==='presidente'){dlg(k,nm+' · presidente','Crescer com trabalho honesto e dedicação: é isso que a gente acredita. Continue assim! Já leu os capítulos da nossa história no Museu?',[['Ver a história',function(){fim(null,3);historia()}],['Até mais, Luciano!',function(){S.coins+=40;fim('+40 moedas de incentivo do presidente!')}]]);return}
 if(role==='diretor'){var raros=XCAT.filter(function(c){return c.g==='praia'||c.g==='mina'}),it=raros[hshS(today()+'m')%raros.length],pr=Math.round(it.c*.7);dlg(k,nm+' · diretor','Passei pra ver como anda a fazenda. Trouxe uma coisa que sobrou da decoração das lojas: '+it.n+', por '+pr+' moedas.',[['Comprar',function(){if(S.coins<pr){toast('Faltam moedas.');return}S.coins-=pr;S.dinv=S.dinv||{};S.dinv[it.k]=(S.dinv[it.k]||0)+1;fim(it.n+' guardado em Minhas decorações.')}],['Não, obrigado',function(){fim()}]]);return}
 if(role==='rh'){dlg(k,nm+' · RH','Pessoas são um dos nossos valores! Vim entregar seu reconhecimento pelo trabalho na fazenda.',[['Obrigado, Karla!',function(){S.coins+=10+S.lv*5;gain(10,0);fim('Reconhecimento do RH: +'+(10+S.lv*5)+' moedas e +10 de experiência.')}]]);return}
 if(role==='inventora'){dlg(k,nm,'Montei um aspersor que rega sozinho! Faço um pra você por 150 moedas.',[['Comprar aspersor',function(){if(S.coins<150){toast('Faltam moedas.');return}S.coins-=150;S.asp=(S.asp||0)+1;fim('+1 aspersor! Escolha a ferramenta Aspersor e toque num canteiro.')}],['Outro dia',function(){fim()}]]);return}
 if(role==='fazendeira'){V.req='troca';visitaAbrir();return}}
/* ---------- diário: registros novos ---------- */
[{k:'mina',n:'Primeira descida na mina',d:'Desça uma escada na mina',r:30,ic:'x_escada'},{k:'mina10',n:'Andar 10 da mina',d:'Chegue ao andar 10',r:80,ic:'x_bonf0'},{k:'slime',n:'Slime derrotado',d:'Vença um slime na mina',r:20,ic:'x_sl_verdes_w0'},{k:'slime_dourado',n:'Slime dourado',d:'Raríssimo! Vença um slime dourado',r:120,ic:'x_sl_douradog_w0'},{k:'myconid',n:'Cogumelo andante',d:'Vença um myconid (andar 6 em diante)',r:40,ic:'x_my_vermelho_w0'},
 {k:'concha',n:'Concha na areia',d:'Pegue uma concha na praia',r:15,ic:'x_c_concha_v'},{k:'estrela',n:'Estrela-do-mar',d:'Pegue uma estrela-do-mar',r:15,ic:'x_c_estrela_l'},{k:'garrafa',n:'Mensagem na garrafa',d:'Às vezes o mar traz uma garrafa',r:40,ic:'x_c_garrafa'},{k:'gaivota',n:'Gaivota',d:'Toque numa gaivota na praia',r:15,ic:'x_gaivota_w0'},{k:'golfinho',n:'Golfinho pulando',d:'Toque num golfinho no meio do pulo',r:60,ic:'x_golfinho3'},{k:'tartaruga',n:'Tartaruga marinha',d:'Ela passa de vez em quando pela praia',r:40,ic:'x_tartaruga0'},{k:'sereia',n:'A sereia Nixie',d:'Evento raro: em algumas noites ela aparece no mar',r:100,ic:'x_n_sereia_i0'},{k:'gus',n:'Seu Gus, o peixeiro',d:'Visite a peixaria da praia',r:15,ic:'x_n_gus_i0'},
 {k:'raposa',n:'Raposa',d:'Encontre a raposa na mata da fazenda',r:30,ic:'x_raposa_w0'},{k:'raposa_dorme',n:'Raposa dormindo',d:'A raposa cochila à noite',r:50,ic:'x_raposa_z0'},{k:'cervo',n:'Cervo',d:'Um cervo passa pela fazenda',r:30,ic:'x_cervo_w0'},{k:'capivara',n:'Capivara',d:'Ela adora a beira do lago',r:30,ic:'x_capivara_w0'}].forEach(function(e){if(!DIAK[e.k]){DIA.push(e);DIAK[e.k]=e}});
Object.keys(VNPC).forEach(function(k){var e={k:'v_'+k,n:'Visita: '+VNPC[k][0],d:'Receba '+VNPC[k][0]+', '+VNPC[k][1]+', na porta',r:20,ic:'x_p_'+k+'_i0'};DIA.push(e);DIAK[e.k]=e});
/* ---------- bichos da mata na fazenda: raposa, cervo e capivara ---------- */
var MATA=[];function mataStep(dt){if(SCENE!=='fora'||!XOK||VISIT)return;if(!MATA.length){[['raposa',8,46],['cervo',66,30],['capivara',58,27]].forEach(function(a){MATA.push({k:a[0],x:a[1]*TS,y:a[2]*TS,hx:a[1]*TS,hy:a[2]*TS,t:2,mv:false,fl:false})})}
 var night=isNight();MATA.forEach(function(a){var d=Math.hypot(F.x-a.x,F.y-a.y);if(a.k==='raposa'&&night){a.mv=false;a.zz=1;return}a.zz=0;a.t-=dt;if(d<40&&a.k!=='capivara'){var an=Math.atan2(a.y-F.y,a.x-F.x);a.tx=clamp(a.x+Math.cos(an)*60,16,WW-16);a.ty=clamp(a.y+Math.sin(an)*40,170,WH-16);a.t=3}else if(a.t<0){a.t=2+Math.random()*4;a.tx=a.hx+(Math.random()-.5)*120;a.ty=a.hy+(Math.random()-.5)*60}
  if(a.tx!==undefined){var dx=a.tx-a.x,dy=a.ty-a.y,dd=Math.hypot(dx,dy);a.mv=dd>2;if(a.mv){var sp=d<40?60:14;var nx=a.x+dx/dd*Math.min(dd,sp*dt),ny=a.y+dy/dd*Math.min(dd,sp*dt);if(!blocked(Math.floor(nx/TS),Math.floor(ny/TS))&&terr(Math.floor(nx/TS),Math.floor(ny/TS))!=='w'){a.x=nx;a.y=ny}else a.tx=undefined;a.fl=dx>0}}})}
function mataObjs(objs){if(SCENE!=='fora'||!XOK||VISIT)return;var t=now();MATA.forEach(function(a){objs.push({b:a.y,vida:function(tt,at){var im=a.zz?xa('raposa_z'+(Math.floor(t/500)%4)):xa(a.k+'_w'+(a.mv?Math.floor(t/140)%4:0));a._r=at(im,a.x,a.y+6,a.k==='raposa'?!a.fl:a.fl);if(a.zz&&(t/700|0)%2){X.fillStyle='#fff';X.font='bold 5px sans-serif';X.fillText('z',a.x+8,a._r.y+4)}}})})}
function mataTap(w){for(var i=0;i<MATA.length;i++){var a=MATA[i];if(xHit(a._r,w,3)){if(a.k==='raposa'&&a.zz)diaReg('raposa_dorme');else diaReg(a.k);return true}}return false}
/* ---------- entrada da praia no mapa da fazenda ---------- */
(function(){var o={n:'dc134',x:68*TS+2,y:11*TS-13,w:19,h:29,c:'praia'};STATIC.push(o);FZ_MAP.obj.push(o)})();

/* ================= VILA, ESTAÇÃO, COZINHA, MONTARIAS, NADO, CAMA E HISTÓRIA DA EMPRESA ================= */
XSC.cidade=1;
(function(){if(!window.FZ_M||!FZ_M.bgCidade)return;var b=new Image();b.src=FZ_M.bgCidade;XBG.cidade=b})();
/* ---------- todas as comidas do pack: ingredientes (vendidos no Hortifruti) e pratos ---------- */
var COMIDAS={"adzuki_bean":["Feijão azuki",12,1],"aloe":["Babosa",14,1],"anguilla_fritta":["Enguia frita",190,0],"animal_feed":["Ração animal",6,1],"apple":["Maçã gala",10,1],"apple_pie":["Torta de maçã",150,0],"apple_slices":["Maçã fatiada",40,0],"apricot":["Damasco",16,1],"artichoke_dip":["Pasta de alcachofra",120,0],"asparagus":["Aspargo",20,1],"avocado_toast":["Torrada com abacate",110,0],"bacon":["Bacon",24,1],"baked_fish":["Peixe assado",120,0],"baked_potato":["Batata assada",70,0],"baked_sweet_potato":["Batata-doce assada",75,0],"banana":["Banana prata",8,1],"banana_bread":["Pão de banana",120,0],"banana_pudding":["Pudim de banana",130,0],"bean_hotpot":["Feijoada mineira",210,0],"beef":["Carne bovina",30,1],"beetroot":["Beterraba",10,1],"berry_sorbet":["Sorbet de frutas vermelhas",140,0],"blackberry":["Amora",14,1],"blackberry_cobbler":["Torta de amora",160,0],"blueberry":["Mirtilo",16,1],"blueberry_muffin":["Muffin de mirtilo",110,0],"boba_tea":["Chá com bolinhas",90,0],"boiled_egg":["Ovo cozido",30,0],"bread":["Pão francês",20,1],"bread_2":["Pão caseiro",26,1],"broccoli":["Brócolis",12,1],"brown_chicken_egg":["Ovo caipira",10,1],"bruschetta":["Bruschetta",100,0],"butter":["Manteiga",18,1],"cabbage":["Repolho",10,1],"cake":["Bolo de festa",180,0],"cappuccino_cake":["Bolo de cappuccino",190,0],"caramel_custard":["Pudim de leite",150,0],"carrot":["Cenoura",8,1],"carrot_cake":["Bolo de cenoura",140,0],"cassava_cake":["Bolo de mandioca",140,0],"casserole":["Escondidinho",180,0],"cauliflower":["Couve-flor",12,1],"chamomile_tea":["Chá de camomila",50,0],"cheese":["Queijo minas",22,1],"cherry":["Cereja",18,1],"chicken_drumstick":["Coxa de frango",26,1],"chicken_egg":["Ovo branco",8,1],"chocolate":["Chocolate",20,1],"chocolate_cake":["Bolo de chocolate",180,0],"chocolate_popcon":["Pipoca de chocolate",80,0],"christmas_chocolate_cookies":["Biscoito de Natal",120,0],"christmas_pudding":["Pudim de Natal",200,0],"cioppino":["Moqueca",230,0],"coconut":["Coco seco",12,1],"coffee":["Café passado",40,0],"coleslaw":["Salada de repolho",80,0],"complete_breakfast":["Café da manhã completo",220,0],"cookies":["Biscoitos",70,0],"corn":["Milho verde",8,1],"corn_on_the_cob":["Milho cozido",60,0],"cotton_candy":["Algodão-doce",60,0],"crab_cakes":["Bolinho de siri",200,0],"cranberry_sauce":["Geleia de frutas vermelhas",90,0],"cream":["Creme de leite",16,1],"croissant":["Croissant",60,0],"cucumber":["Pepino",8,1],"cucumber_salad":["Salada de pepino",70,0],"cupcake":["Cupcake",80,0],"dish":["Prato feito",160,0],"donults":["Rosquinha",60,0],"dough":["Massa caseira",30,0],"drop_of_honey":["Gota de mel",14,1],"duck_egg":["Ovo de pata",14,1],"eggplant":["Berinjela",12,1],"eggplant_parmigiana":["Berinjela à parmegiana",190,0],"escargot":["Escargô",220,0],"espresso":["Café expresso",50,0],"farofa":["Farofa",90,0],"fiddlehead_risotto":["Risoto de broto",200,0],"fish_stew":["Caldeirada de peixe",190,0],"fish_tacos":["Taco de peixe",170,0],"flour":["Farinha de trigo",8,1],"french_fries":["Batata frita",80,0],"fried_calamari":["Lula frita",200,0],"fried_egg":["Ovo frito",35,0],"fried_mushrooms":["Cogumelo na manteiga",110,0],"fruit_salad":["Salada de frutas",100,0],"fruit_tea":["Chá de frutas",60,0],"gingerbread_house":["Casinha de gengibre",240,0],"glazed_yams":["Inhame caramelizado",120,0],"goat_cheese":["Queijo de cabra",30,1],"grapes":["Uva niágara",14,1],"green_beans":["Vagem",10,1],"green_bell_pepper":["Pimentão verde",10,1],"green_coconut":["Coco verde",14,1],"green_tea":["Chá verde",50,0],"hamburger":["Hambúrguer",150,0],"hash_browns":["Rösti de batata",90,0],"hawaiian_poi":["Purê de inhame",100,0],"honey":["Mel puro",20,1],"honey_dipper":["Colher de mel",22,1],"hot_pepper":["Pimenta",8,1],"ice_cream":["Sorvete",80,0],"ice_cream_sandwich":["Sanduíche de sorvete",100,0],"italian_stuffed_mushrooms":["Cogumelo recheado",170,0],"jam":["Geleia caseira",70,0],"jasmine_tea":["Chá de jasmim",60,0],"jawbreaker":["Bala dura",30,0],"jelly":["Gelatina",50,0],"juices":["Suco natural",60,0],"ketshup":["Ketchup",10,1],"large_brown_chicken_egg":["Ovo caipira grande",14,1],"large_chicken_egg":["Ovo grande",12,1],"large_cow_milk":["Leite fresco grande",20,1],"large_goat_milk":["Leite de cabra grande",24,1],"lavender_tea":["Chá de lavanda",60,0],"lemon_tea":["Chá de limão",50,0],"lobster_bisque":["Creme de lagosta",240,0],"lollipop":["Pirulito",25,0],"maki_sushi":["Sushi",160,0],"mango":["Manga palmer",14,1],"mango_sticky_rice":["Arroz-doce com manga",150,0],"maple_bar":["Sonho",70,0],"mayonnaise":["Maionese",12,1],"melon":["Melão",16,1],"milkshake":["Milk-shake",90,0],"mustard":["Mostarda",10,1],"nachos":["Nachos",100,0],"nutmeg":["Noz-moscada",14,1],"oil":["Óleo",10,1],"oil_of_garlic":["Azeite de alho",16,1],"omelet":["Omelete",70,0],"onion":["Cebola",6,1],"orange":["Laranja pera",8,1],"ostrich_drumstick":["Coxa de avestruz",40,1],"ostrich_egg":["Ovo de avestruz",40,1],"pancakes":["Panquecas",110,0],"panzanella_salad":["Salada de pão",110,0],"paprika":["Páprica",12,1],"parsnip":["Mandioquinha",12,1],"parsnip_soup":["Sopa de mandioquinha",130,0],"peach":["Pêssego",14,1],"peanut_butter":["Pasta de amendoim",18,1],"pepper":["Pimenta-do-reino",10,1],"pepper_popper":["Pimenta recheada",100,0],"pickles":["Picles",60,0],"pina_colada":["Piña colada",180,0],"pineapple":["Abacaxi pérola",16,1],"pizza":["Pizza",160,0],"popcon":["Pipoca",40,0],"popsicle":["Picolé",40,0],"potato":["Batata",6,1],"pretzel":["Pretzel",60,0],"pumpkin":["Abóbora cabotiá",14,1],"pumpkin_pie":["Torta de abóbora",160,0],"pumpkin_soup":["Sopa de abóbora",150,0],"quesadilla":["Quesadilla",130,0],"red_bell_pepper":["Pimentão vermelho",12,1],"rice":["Arroz",8,1],"rice_ball":["Bolinho de arroz",60,0],"rice_bowl":["Arroz com peixe",140,0],"rice_pudding":["Arroz-doce",100,0],"rock_candy":["Pé-de-moleque",50,0],"salad":["Salada da horta",80,0],"salt":["Sal",4,1],"salted_peanuts":["Amendoim salgado",40,0],"sashimi":["Sashimi",150,0],"shoyu":["Shoyu",10,1],"shrimp_cocktail":["Coquetel de camarão",190,0],"small_cow_milk":["Leite fresco",12,1],"small_goat_milk":["Leite de cabra",16,1],"smoothie":["Vitamina de frutas",90,0],"soup":["Sopa de legumes",110,0],"spaghetti":["Macarronada",150,0],"spice_tea":["Chá de especiarias",60,0],"spicy_tacos":["Taco apimentado",140,0],"spring_onion":["Cebolinha",6,1],"stir_fry":["Refogado de legumes",130,0],"strawberry":["Morango",12,1],"strawberry_candy":["Bala de morango",30,0],"strawberry_milkshake":["Milk-shake de morango",100,0],"stuffed_peppers":["Pimentão recheado",150,0],"sugar":["Açúcar",6,1],"sun_tea":["Chá gelado",50,0],"sunflower":["Girassol",10,1],"sweet_berry_cake":["Bolo de frutas vermelhas",190,0],"tarte_aux_fraises":["Torta de morango",180,0],"tarte_aux_myrtilles":["Torta de mirtilo",180,0],"toast":["Torrada",30,0],"tom_kha_soup":["Sopa tailandesa",210,0],"tomato":["Tomate italiano",10,1],"tortilla":["Tortilha",40,0],"tropical_fruit_salad":["Salada tropical",160,0],"tropical_shrimp":["Camarão tropical",210,0],"truffle":["Trufa",60,1],"unagi_kabayaki":["Enguia grelhada",220,0],"vanilla_cake":["Bolo de baunilha",160,0],"vegetable_mix":["Mix de legumes",100,0],"vegetable_stir_fry":["Legumes salteados",130,0],"watermelon":["Melancia",18,1],"wax":["Cera de abelha",12,1],"wheat":["Trigo",6,1],"yellow_bell_pepper":["Pimentão amarelo",12,1],"yogurt":["Iogurte natural",16,1]},ING=[];
for(var _f in COMIDAS){var _k='fd_'+_f,_d=COMIDAS[_f];if(!ITEMS[_k]||!PRATOS[_k])ITEMS[_k]={n:_d[0],p:_d[1],ic:'x_'+_k};else ITEMS[_k].n=_d[0];if(_d[2])ING.push(_k)}
/* ---------- buffs dos pratos ---------- */
var BUFT={sp:'Passo ligeiro: anda 35% mais rápido',free:'Fôlego de roça: arar e regar sem gastar energia',sorte:'Mão boa: +1 estrela nas colheitas',venda:'Lábia de feirante: vende 20% mais caro',pesca:'Faro de pescador: o peixe morde 2x mais rápido',mina:'Braço forte: minerar não gasta energia',forca:'Coragem: golpes mais fortes na mina',regen:'Disposição: a energia recarrega 2x mais rápido',cresce:'Dedo verde: a horta cresce 20% mais rápido',xp:'Aprendiz: +50% de experiência'};
var RECEITAS=[['fd_coffee',{fd_sugar:1,leite:1},30,'regen',5],['fd_espresso',{fd_sugar:1},20,'sp',4],['fd_omelet',{ovo:3,fd_cheese:1},60,'free',4],['fd_fried_egg',{ovo:1,fd_oil:1},20],['fd_boiled_egg',{ovo:2},20],['fd_pancakes',{fd_flour:1,ovo:1,leite:1},60,'sp',8],
 ['fd_complete_breakfast',{fd_bread:1,ovo:2,fd_bacon:1,suco:1},90,'xp',10],['fd_bean_hotpot',{fd_adzuki_bean:2,fd_bacon:1,fd_rice:1},180,'forca',10],['fd_farofa',{mandioquinha:1,manteiga:1,fd_bacon:1},90,'mina',6],['fd_cassava_cake',{mandioquinha:2,leite:1,ovo:2,fd_sugar:1},150,'sorte',8],
 ['fd_carrot_cake',{cenoura:3,ovo:2,fd_flour:1,fd_sugar:1},150,'cresce',8],['fd_chocolate_cake',{fd_chocolate:2,ovo:2,fd_flour:1},150,'venda',8],['fd_caramel_custard',{leite:2,ovo:3,fd_sugar:2},150,'venda',10],['fd_pumpkin_soup',{abobora:1,leite:1,fd_salt:1},120,'regen',8],
 ['fd_soup',{cenoura:1,batata:2,cebola:1,fd_salt:1},90,'regen',6],['fd_parsnip_soup',{mandioquinha:2,manteiga:1},120,'regen',8],['fd_salad',{tomate:1,repolho:1,pepino:1},60,'cresce',5],['fd_cucumber_salad',{pepino:2,fd_salt:1},40],['fd_coleslaw',{repolho:1,cenoura:1,fd_mayonnaise:1},60],
 ['fd_french_fries',{batata:3,fd_oil:1,fd_salt:1},60,'sp',6],['fd_baked_potato',{batata:2,manteiga:1},60],['fd_fish_stew',{m_sardine:2,tomate:1,cebola:1},150,'pesca',10],['fd_cioppino',{m_bream:1,fd_coconut:1,pimentao:1,cebola:1},200,'pesca',12],['fd_maki_sushi',{m_tuna:1,fd_rice:1,pepino:1},120,'pesca',8],
 ['fd_sashimi',{m_salmon:1,fd_shoyu:1},90,'xp',6],['fd_fish_tacos',{m_flounder:1,fd_flour:1,tomate:1},120,'pesca',6],['fd_baked_fish',{p_carpa:1,fd_salt:1,fd_oil:1},80],['fd_fried_calamari',{m_lingcod:1,fd_flour:1,fd_oil:1},120,'forca',8],['fd_spaghetti',{fd_flour:2,tomate:2,fd_cheese:1},150,'forca',10],
 ['fd_pizza',{fd_flour:2,tomate:2,queijo:1},180,'xp',8],['fd_hamburger',{fd_beef:1,fd_bread:1,tomate:1},120,'forca',12],['fd_eggplant_parmigiana',{berinjela:2,queijo:1,tomate:1},180,'sorte',10],['fd_stuffed_peppers',{pimentao:2,fd_rice:1,fd_beef:1},150,'mina',10],['fd_rice_pudding',{fd_rice:1,leite:2,fd_sugar:1},120,'sorte',6],
 ['fd_fruit_salad',{laranja:1,banana:1,maca:1},60,'sp',5],['fd_tropical_fruit_salad',{abacaxi:1,fd_mango:1,banana:1},90,'venda',6],['fd_smoothie',{banana:2,leite:1,morango:2},60,'regen',6],['fd_strawberry_milkshake',{morango:3,leite:1,fd_sugar:1},60,'sp',6],['fd_tarte_aux_fraises',{morango:4,fd_flour:1,manteiga:1},180,'venda',10],
 ['fd_jam',{morango:3,fd_sugar:1},90],['fd_popcon',{milho:2,fd_oil:1,fd_salt:1},40,'sp',5],['fd_corn_on_the_cob',{milho:2,manteiga:1},40],['fd_chamomile_tea',{girassol:1},40,'regen',5],['fd_rock_candy',{fd_peanut_butter:1,fd_sugar:2},60,'sorte',5],['fd_quesadilla',{fd_flour:1,queijo:1,pimentao:1},90],
 ['fd_casserole',{mandioquinha:2,fd_beef:1,queijo:1},180,'forca',10],['fd_dish',{fd_rice:1,fd_adzuki_bean:1,ovo:1,fd_beef:1},150,'regen',10]];
DADOS.buff=DADOS.buff||{};
RECEITAS.forEach(function(r){if(!EAT[r[0]])EAT[r[0]]=Math.max(8,Math.round(ITEMS[r[0]].p/5));if(r[3])DADOS.buff[r[0]]={k:r[3],min:r[4],t:BUFT[r[3]]+' por '+r[4]+' min'}});
MACH.fogao={n:'Fogão Carinho da Terra',c:900,lv:3,sp:'x_fogao',r:RECEITAS.map(function(r){return{out:r[0],in:r[1],t:r[2]}})};
/* ---------- hooks dos buffs ---------- */
var _stars0=stars;stars=function(c){return _stars0(c)+(buffOn('sorte')?1:0)};
var _gain0=gain;gain=function(xp,coins,wx,wy,ic){return _gain0(xp&&buffOn('xp')?Math.ceil(xp*1.5):xp,coins,wx,wy,ic)};
var _enNow0=enNow;enNow=function(){var st=VISIT?VISIT.own:S;if(st&&st.en&&buffOn('regen')){var M=enMax(),t=now(),e=st.en;if(e.v<M)e.v=Math.min(M,e.v+(t-e.t)*M/EN_FULL)}return _enNow0()};
/* ---------- estação na fazenda: trem para a praia, ônibus para a vila ---------- */
(function(){for(var i=STATIC.length-1;i>=0;i--)if(STATIC[i].c==='praia')STATIC.splice(i,1);for(i=FZ_MAP.obj.length-1;i>=0;i--)if(FZ_MAP.obj[i].c==='praia')FZ_MAP.obj.splice(i,1);
 var o={n:'x_onibus',x:60*TS,y:13*TS-62,w:112,h:64,c:'estacao'},p={n:'dc134',x:67*TS+2,y:11*TS-13,w:19,h:29,c:'estacao'};STATIC.push(o,p);FZ_MAP.obj.push(o,p)})();
function estacao(){var h=gHr();dlg('estacao','Estação da fazenda','O trem vai para a praia e o ônibus da Viação Minas Frutt leva até a vila. A passagem é cobrada na ida, a volta é por conta da casa!',[['🚂 Trem para a praia · 15 moedas',function(){viagem('trem','praia',15)}],['🚌 Ônibus para a vila · 10 moedas',function(){viagem('onibus','cidade',10)}],['Ficar na fazenda',null]])}
var VIAG=null;function viagem(v,dest,preco){if(S.coins<preco&&v==='onibus'){preco=0;toast('O Elder deixou você ir de graça desta vez. Ninguém fica sem sementes!',3500)}if(S.coins<preco){toast('Faltam moedas para a passagem.');return}S.coins-=preco;hud();VIAG={v:v,t:0,dest:dest};beep(330,.1,'square',.04);setTimeout(function(){beep(262,.12,'square',.04)},160)}
function viagemDraw(dt){if(!VIAG)return;VIAG.t+=dt;var p=VIAG.t/1.6,im=xa(VIAG.v==='trem'?'trem':'onibus');X.setTransform(DPR,0,0,DPR,0,0);X.fillStyle='rgba(20,30,20,'+Math.min(.85,p*1.4)+')';X.fillRect(0,0,VW,VH);if(im){var sc=Math.min(3,VW/im.width*1.1),w=im.width*sc,x=VW-(VW+w)*Math.min(1,p);X.imageSmoothingEnabled=false;X.drawImage(im,x,VH/2-im.height*sc/2,w,im.height*sc)}X.fillStyle='#fff';X.font='bold 16px Montserrat,sans-serif';X.textAlign='center';X.fillText(VIAG.v==='trem'?'Partiu praia!':'Próxima parada: a vila',VW/2,VH/2+70);if(VIAG.t>1.6){var d=VIAG.dest;VIAG=null;xEnter(d)}}
/* ---------- cena da vila ---------- */
var CID=FZ_M&&FZ_M.cidade;if(CID)CID.bld.forEach(function(b){if(b.id==='museu')b.n='Escritório Central e Museu';if(b.id==='mago')b.n='Casa da Sônia';if(b.id==='ferraria')b.n='Ferraria do Gabriel';if(b.id==='clinica')b.n='Clínica da Dra. Isabela'});
function cidAberta(id){var h=gHr();return{horti:h>=6&&h<12,minas:h>=7&&h<18,abc:h>=9&&h<21,ferraria:h>=8&&h<17,clinica:h>=8&&h<18,estabulo:h>=8&&h<18,museu:h>=8&&h<20}[id]}
var LOJAH={horti:'das 6h às 20h',minas:'das 7h às 18h',abc:'das 9h às 21h',ferraria:'das 8h às 17h',clinica:'das 8h às 18h',estabulo:'das 8h às 18h',museu:'das 8h às 20h'};
var CNPC={herculano:{n:'Herculano',papel:'presidente',loja:'museu',r:[[0,'casa1'],[8,'museu'],[12,'abc'],[14,'museu'],[18,'casa1']]},
 luciano:{n:'Luciano',papel:'presidente',loja:'museu',r:[[0,'casa6'],[8,'museu'],[10,'minas'],[11,'museu'],[17,'praca'],[19,'casa6']]},
 rita:{n:'Rita',papel:'esposa do Herculano, coordena a feira da praça',r:[[0,'casa1'],[8,'praca'],[17,'casa1']]},
 leila:{n:'Leila',papel:'esposa do Luciano, cuida do jardim da praça',r:[[0,'casa6'],[7,'praca'],[16,'casa6']]},
 gustavo:{n:'Gustavo',papel:'diretor',r:[[0,'casa3'],[7,'horti'],[9,'minas'],[11,'abc'],[13,'museu'],[16,'praca'],[19,'casa3']]},
 ana:{n:'Ana',papel:'esposa do Gustavo, confeiteira da Cozinha ABC San Marino',loja:'abc',r:[[0,'casa3'],[8,'abc'],[15,'praca'],[18,'casa3']]},
 olivia:{n:'Olivia',papel:'filha do Gustavo e da Ana',r:[[0,'casa3'],[9,'praca'],[12,'abc'],[14,'praca'],[18,'casa3']]},
 luis:{n:'Luis',papel:'comprador',loja:'minas',r:[[0,'casa5'],[7,'minas'],[12,'horti'],[13,'minas'],[18,'casa5']]},
 waiton:{n:'Waiton',papel:'comprador',loja:'minas',r:[[0,'casa4'],[7,'minas'],[18,'casa4']]},
 izador:{n:'Izador',papel:'gerente da loja Grajaú, cuida do Hortifruti da vila',loja:'horti',r:[[0,'casa2'],[6,'horti'],[12,'praca'],[14,'horti'],[17,'casa2']]},
 iago:{n:'Iago',papel:'gerente da loja Engenho',r:[[0,'casa2'],[7,'praca'],[10,'horti'],[14,'minas'],[18,'casa2']]},
 jhonathan:{n:'Jhonathan',papel:'gerente da loja Chapada',r:[[0,'casa4'],[8,'minas'],[12,'abc'],[15,'praca'],[19,'casa4']]},
 kleyson:{n:'Kleyson',papel:'gerente da equipe de Formiga',r:[[0,'casa5'],[8,'horti'],[11,'praca'],[15,'ferraria'],[19,'casa5']]},
 daniel:{n:'Daniel',papel:'gerente da loja Barreiro',r:[[0,'casa6'],[8,'estabulo'],[12,'abc'],[14,'horti'],[18,'casa6']]},
 amarildo:{n:'Amarildo',papel:'gerente da loja Betânia',r:[[0,'casa1'],[8,'praca'],[11,'minas'],[16,'museu'],[19,'casa1']]},
 karla:{n:'Karla',papel:'RH',r:[[0,'casa2'],[8,'museu'],[17,'casa2']]},
 thiago:{n:'Thiago',papel:'Marketing e TI',r:[[0,'casa4'],[8,'museu'],[12,'praca'],[13,'museu'],[18,'casa4']]},
 henrique:{n:'Henrique',papel:'chef da Cozinha ABC San Marino',loja:'abc',r:[[0,'casa3'],[9,'abc'],[21,'casa3']]},
 isabela:{n:'Dra. Isabela',papel:'médica da clínica',loja:'clinica',r:[[0,'casa1'],[8,'clinica'],[18,'casa1']]},
 elder:{n:'Elder',papel:'motorista da Viação Minas Frutt',loja:'ponto',r:[[0,'casa5'],[6,'ponto'],[20,'casa5']]},
 gabriel:{n:'Gabriel',papel:'ferreiro das bancas e ferramentas',loja:'ferraria',r:[[0,'casa6'],[8,'ferraria'],[17,'praca'],[19,'casa6']]},
 ingrid:{n:'Ingrid',papel:'do estábulo e da bicicletaria',loja:'estabulo',r:[[0,'casa4'],[8,'estabulo'],[18,'praca'],[20,'casa4']]},
 jordania:{n:'Jordânia',papel:'boticária das ervas e tônicos',loja:'clinica',r:[[0,'casa2'],[8,'clinica'],[16,'praca'],[19,'casa2']]},
 brenda:{n:'Brenda',papel:'atendente do caixa do Hortifruti',loja:'horti',r:[[0,'casa5'],[6,'horti'],[12,'praca'],[15,'casa5']]},
 sonia:{n:'Sônia',papel:'guia do Museu da História',loja:'museu',r:[[0,'mago'],[8,'museu'],[20,'mago']]}};
var CFALA={herculano:['Começamos numa fazenda, em 1994. Hoje são lojas em quatro cidades de Minas, com o mesmo jeito de família.','Respeito e humildade: é assim que a gente trata cada cliente e cada pessoa da equipe.'],
 luciano:['Crescer de forma sustentável, com trabalho honesto e dedicação: essa é a nossa visão de futuro.','Carinho da Terra, Minas Frutt e ABC San Marino: três nomes, o mesmo carinho.'],
 rita:['A feira da praça junta a vila inteira! Fruta bonita e preço justo.','O Herculano chega cedinho no escritório. Eu fico aqui cuidando da feira.'],
 leila:['Cuido do jardim da praça com muito carinho. Volte amanhã que tem semente nova pra você!','O Luciano sempre diz: cor, sabor e frescor em cada prateleira.'],
 gustavo:['Sou o diretor. Passo em todas as lojas pra ver se está tudo fresquinho e bem organizado.','A Olivia já sabe o nome de todas as frutas da banca!','Produto bonito não é sorte: é escolha feita todo dia, caixa por caixa.'],
 ana:['Faço os bolos da Cozinha ABC San Marino. O de cenoura é o preferido da Olivia!','O Gustavo trabalha muito, mas no fim da tarde a gente sempre passeia na praça.'],
 olivia:['Meu pai é o diretor e minha mãe faz os bolos mais gostosos!','Quando eu crescer vou ter uma loja cheia de frutas coloridas!'],
 luis:['Sou comprador: escolho caixa por caixa o que vai pra prateleira das lojas.','Fruta boa se escolhe com os olhos e com o nariz. Traga sua colheita para a Minas Frutt Atacado!'],
 waiton:['Compro dos produtores da região. Colheita caprichada, a Minas Frutt paga mais.','Negócio bom é quando os dois lados saem felizes.'],
 izador:['Sou gerente da loja Grajaú e de manhã cuido do Hortifruti da vila. Sementes fresquinhas até o meio-dia!','Atendimento excelente começa com um bom-dia sincero.'],
 iago:['Sou gerente da loja Engenho, em Formiga. Vim trocar ideia com o pessoal da vila.','Limpeza e organização: cliente sente a diferença na hora.'],
 jhonathan:['Sou gerente da loja Chapada. Já entrou no Grupo VIP da sua loja? As ofertas chegam primeiro lá!','Disposição todo dia: banca cheia logo cedo.'],
 kleyson:['Faço parte da equipe de Formiga, onde a primeira loja abriu em 1998.','Engajamento: quando a equipe joga junto, o cliente percebe.'],
 daniel:['Sou gerente da loja Barreiro, em Belo Horizonte. Muita gente boa por lá!','Adaptação é um dos nossos valores: cada bairro tem seu jeito.'],
 amarildo:['Sou gerente da loja Betânia, a primeira de Belo Horizonte, aberta em 2018.','Resultado vem de trabalho bem feito, um dia de cada vez.'],
 karla:['Sou do RH. Pessoas são um dos nossos valores: cuido de quem cuida das lojas.','Igualdade e respeito: aqui todo mundo tem vez e voz.'],
 thiago:['Marketing e TI! Faço os encartes de ofertas, o site e até esta fazendinha aqui.','Já viu as ofertas da semana nos Grupos VIP? Fui eu que montei o encarte!'],
 henrique:['Na Cozinha ABC San Marino tudo vem da horta. Cozinhe no fogão e me traga seus pratos!','Pago 30% a mais nos pratos feitos com carinho.'],
 isabela:['Alimentação saudável é o melhor remédio. É isso que as lojas da família incentivam.','Cansado? Uma consulta rápida enche sua energia.'],
 elder:['Sou motorista da Viação Minas Frutt. O ônibus volta para a fazenda a qualquer hora!','Já levei muita caixa de fruta fresquinha para as lojas nesse ônibus.'],
 gabriel:['Sou eu que solda as bancas das lojas e melhora as ferramentas da roça.','Enxada boa acerta mais canteiros de uma vez. Passe na Ferraria!'],
 ingrid:['Bicicleta e cavalo deixam você bem mais rápido pela fazenda. Passe no estábulo!','Cuido dos cavalos e conserto as bicicletas da vila.'],
 jordania:['Ervas da horta curam o corpo e o humor. Vendo tônicos de energia.','Vitalidade: um valor da família que eu levo muito a sério!'],
 brenda:['Trabalho no caixa do Hortifruti. A fila anda rapidinho, pode vir!','Às 20h a loja fecha. Venha cedo para pegar as sementes!'],
 sonia:['Sou guia do Museu. Cada nível que você sobe abre um capítulo novo da nossa história.','Do campo para a sua mesa: essa frase resume tudo.']};
function cidLugar(id){if(id==='ponto')return[CID.ponto[0]+1,CID.ponto[1]];if(id==='praca')return[21+Math.floor(Math.random()*5),18];if(id==='ronda')return[4+Math.floor(Math.random()*40),21];var b=CID.bld.filter(function(b){return b.id===id})[0];return b?[b.porta[0],b.porta[1]]:[23,21]}
var CIDOFF=[[0,0],[-1,1],[1,1],[-2,1],[2,1],[0,2],[-1,2],[1,2],[-2,2],[2,2],[-3,1],[3,1]];function cidPonto(n,a){var pt=cidLugar(a),k=n.i%CIDOFF.length;for(var j=0;j<CIDOFF.length;j++){var o=CIDOFF[(k+j)%CIDOFF.length],x=pt[0]+o[0],y=pt[1]+o[1];if(!XB[x+','+y]&&x>0&&y>0&&x<CID.W-1&&y<CID.H-1)return[x,y]}return pt}
function cidMonta(){var W=CID.W,H=CID.H;XS={npc:[],t:0};XB={};
 CID.bld.forEach(function(b){for(var y=b.r[1];y<b.r[1]+b.r[3];y++)for(var x=b.r[0];x<b.r[0]+b.r[2];x++)XB[x+','+y]=1});
 CID.arv.forEach(function(a){XB[a[0]+','+a[1]]=1});CID.postes.forEach(function(p){XB[p[0]+','+p[1]]=1});(CID.deco||[]).forEach(function(d){for(var i=0;i<d[2];i++){XB[(d[0]+i)+','+d[1]]=1;XB[(d[0]+i)+','+(d[1]-1)]=1}});
 var fo=CID.fonte;for(var y=fo[1];y<fo[1]+3;y++)for(var x=fo[0];x<fo[0]+3;x++)XB[x+','+y]=1;
 var h=gHr();Object.keys(CNPC).forEach(function(k,i){var N=CNPC[k],alvo=cidRotina(k,h),n={k:k,i:i,alvo:alvo,fl:false,mv:false,w:0,sp:22+(i*7)%9},pt=cidPonto(n,alvo);n.x=n.tx=pt[0]*TS+8;n.y=n.ty=pt[1]*TS+12;XS.npc.push(n)})}
function cidRotina(k,h){var r=CNPC[k].r,a=r[0][1];r.forEach(function(e){if(h>=e[0])a=e[1]});return a}
function cidStep(dt){var h=gHr();XS.t+=dt;XS.npc.forEach(function(n){var a=cidRotina(n.k,h);if(a!==n.alvo||(a==='praca'||a==='ronda')&&n.w<=0&&!n.mv){n.alvo=a;var pt=cidPonto(n,a);n.tx=pt[0]*TS+8;n.ty=pt[1]*TS+12;n.w=6+Math.random()*8;var p_=findPath(Math.floor(n.x/TS),Math.floor((n.y-4)/TS),pt[0],pt[1]);n.path=p_?p_.slice(0,-1):[]}n.w-=dt;
  var gx_=n.tx,gy_=n.ty;if(n.path&&n.path.length){gx_=n.path[0][0]*TS+8;gy_=n.path[0][1]*TS+12;if(Math.abs(gx_-n.x)<1.5&&Math.abs(gy_-n.y)<1.5){n.path.shift();if(n.path.length){gx_=n.path[0][0]*TS+8;gy_=n.path[0][1]*TS+12}else{gx_=n.tx;gy_=n.ty}}}
  var dx=gx_-n.x,dy=gy_-n.y,d=Math.hypot(dx,dy)+((n.path&&n.path.length)?10:0);n.mv=d>1.5;n.dentro=!n.mv&&/^casa/.test(n.alvo)&&(h>=21||h<6);if(n.mv){var sp=(n.sp||24)*dt;if(Math.abs(dx)>1.5){n.x+=Math.sign(dx)*Math.min(Math.abs(dx),sp);n.fl=dx<0;n.dir='e'}else{n.y+=Math.sign(dy)*Math.min(Math.abs(dy),sp);n.dir=dy<0?'n':'w'}}})}
function cidDraw(objs,t,at){var fo=CID.fonte,fim=pracaFonte(t),fdy=fim?2:0;if(!fim)fim=xa('fonte'+(Math.floor(t/180)%4));if(fim)objs.push({b:(fo[1]+3)*TS,f:function(){at(fim,(fo[0]+1.5)*TS,(fo[1]+3)*TS+fdy)}});
 CID.bld.forEach(function(b){if(!b.n)return;var aberta=cidAberta(b.id);objs.push({b:-1e4,f:function(){var x=(b.porta[0]+.5)*TS,y=b.px[1]+b.px[3]+2;xNome(b.n+(aberta===undefined?'':aberta?' · aberto':' · fechado'),x,y+8)}})});
 XS.npc.forEach(function(n){if(n.dentro){n._r=null;return}objs.push({b:n.y,f:function(){var fr=Math.floor(t/120)%6,im=n.mv?xaf('p_'+n.k+'_'+(n.dir==='n'?'n':n.dir==='e'?'e':'w'),fr):xaf('p_'+n.k+'_i',Math.floor(t/260)%4);n._r=at(im,n.x,n.y+6,n.dir==='e'&&n.fl);if(Math.abs(n.x-F.x)<88&&Math.abs(n.y-F.y)<64)xNome(CNPC[n.k].n,n.x,n._r.y+2)}})})}
function cidTap(w){var tx=Math.floor(w.x/TS),ty=Math.floor(w.y/TS);
 var bn=null,bd=1e9;for(var i=0;i<XS.npc.length;i++){var n=XS.npc[i];if(!n._r||n.dentro)continue;var dd=Math.hypot(w.x-n.x,w.y-(n.y-8));if((xHit(n._r,w,8)||dd<18)&&dd<bd){bd=dd;bn=n}}
 if(bn){(function(n){if(Math.hypot(F.x-n.x,F.y-n.y)<40){F.q=[];F.t=null;QEND=null;F.dir=n.x<F.x?'side':'side';F.flip=n.x<F.x;cidConversa(n)}else enqueue(Math.floor(n.x/TS),Math.floor(n.y/TS)+1,function(){cidConversa(n)},8,10)})(bn);return true}
 for(i=0;i<CID.bld.length;i++){var b=CID.bld[i];if(tx>=b.r[0]&&tx<b.r[0]+b.r[2]&&ty>=b.r[1]&&ty<=b.r[1]+b.r[3]){(function(b){enqueue(b.porta[0],b.porta[1],function(){cidLoja(b.id)},8,10)})(b);return true}}
 var fo=CID.fonte;if(tx>=fo[0]&&tx<fo[0]+3&&ty>=fo[1]&&ty<fo[1]+3){enqueue(fo[0]+1,fo[1]+3,function(){if(S.fonteD!==today()){S.fonteD=today();S.coins+=5;fonteMoeda();hud();toast('Você jogou uma moedinha na fonte... e achou 5 de volta! Dia de sorte.')}else toast(isNight()?'A água da fonte brilha com as luzes da praça.':'A fonte da praça brilha ao sol.');diaReg('fonte')},8,10);return true}
 if(tx===CID.mural[0]&&ty===CID.mural[1]){historia();return true}
 if(tx<=3&&ty>=19&&ty<=23){enqueue(2,21,function(){dlg('estacao','Ponto de ônibus','O ônibus da Viação Minas Frutt, com o motorista Elder, volta para a fazenda a qualquer hora.',[['Voltar para a fazenda',function(){xExit()}],['Ficar mais um pouco',null]])},8,10);return true}
 return false}
function cidConversa(n){var k=n.k,N=CNPC[k],L=CFALA[k],fala=L[(hshS(today()+k)+(S.falaN||0))%L.length];S.falaN=(S.falaN||0)+1;npcSt(k).pt+=1;diaReg('vila_'+k);
 var B=[];if(k==='leila'&&S.leilaD!==today()){var cs_=Object.keys(CROPS).filter(function(c){return CROPS[c].lv<=S.lv}),sc_=cs_[hshS(today()+'l')%cs_.length];B.push(['Aceitar a semente',function(){S.leilaD=today();S.seeds[sc_]=(S.seeds[sc_]||0)+2;renderSeeds();save();toast('A Leila te deu 2 sementes de '+CROPS[sc_].n.toLowerCase()+'!')}])}if(k==='rita'&&n.alvo==='praca')B.push(['Ver a feira',function(){LOJA='feira';openPanel('cidloja')}]);if(k==='elder')B.push(['Voltar para a fazenda',function(){xExit()}]);if(k==='sonia'||k==='herculano'||k==='luciano')B.push(['Ver a nossa história',historia]);if(N.loja&&N.loja!=='ponto'&&N.loja!=='museu'&&n.alvo===N.loja)B.push(['Ver a loja',function(){cidLoja(N.loja)}]);B.push(['Até mais!',null]);dlg(k,N.n+' · '+N.papel,fala,B)}
function cidLoja(id){var b=CID.bld.filter(function(b){return b.id===id})[0];if(!b)return;
 if(id.indexOf('casa')===0||id==='templo'||id==='mago'){var mora=Object.keys(CNPC).filter(function(q){return CNPC[q].r[0][1]===id}).map(function(q){return CNPC[q].n});toast(id==='templo'?'A capela da vila está em silêncio.':mora.length?'Aqui moram: '+mora.join(', ')+'.':'É a casa de alguém da vila. Melhor não incomodar.');return}
 if(!cidAberta(id)){dlg(id==='horti'?'izador':'sonia',b.n,'Fechado agora. Funciona '+LOJAH[id]+'.'+(id==='horti'?' O Mercadinho 24h, ao lado do Estábulo, vende sementes básicas a qualquer hora.':''),[['Ok',null]]);return}
 if(id==='horti'){LOJA='horti';openPanel('cidloja');return}
 if(id==='museu'){historia();return}
 if(id==='minas'){var cs=Object.keys(S.inv).filter(function(k){return(CROPS[k]||['laranja','maca','banana'].indexOf(k)>=0)&&S.inv[k]>0}),v=cs.reduce(function(a,k){return a+Math.round(ITEMS[k].p*1.25*(buffOn('venda')?1.2:1))*S.inv[k]},0);
  dlg('luis','Minas Frutt Atacado · Luis e Waiton','Compro frutas, verduras e legumes com 25% a mais. '+(v?'Sua colheita vale '+v+' moedas.':'Volte com sua colheita!'),[['Vender colheita'+(v?' · '+v:''),function(){if(!v){toast('Sem colheita no Armazém.');return}cs.forEach(function(k){S.coins+=Math.round(ITEMS[k].p*1.25*(buffOn('venda')?1.2:1))*S.inv[k];S.inv[k]=0});SFX.coin();hud();save();toast('Vendido para a Minas Frutt por '+v+' moedas!')}],['Agora não',null]]);return}
 if(id==='abc'){var ps=Object.keys(S.inv).filter(function(k){return k.indexOf('fd_')===0&&ING.indexOf(k)<0&&S.inv[k]>0}),v2=ps.reduce(function(a,k){return a+Math.round(ITEMS[k].p*1.3)*S.inv[k]},0);
  dlg('henrique','Cozinha ABC San Marino · chef Henrique','Pratos feitos no seu fogão valem ouro aqui: pago 30% a mais. '+(v2?'Seus pratos valem '+v2+' moedas.':'Ainda não tem pratos? O Fogão fica na Loja da fazenda, aba Máquinas, a partir do nível 3.'),[['Vender pratos'+(v2?' · '+v2:''),function(){if(!v2){toast('Nenhum prato no Armazém.');return}ps.forEach(function(k){S.coins+=Math.round(ITEMS[k].p*1.3)*S.inv[k];S.inv[k]=0});SFX.coin();hud();save();toast('A Cozinha ABC comprou tudo por '+v2+' moedas!')}],['Agora não',null]]);return}
 if(id==='ferraria'){LOJA='ferraria';openPanel('cidloja');return}
 if(id==='clinica'){dlg('isabela','Clínica da Dra. Isabela','Consulta completa: energia cheia por 40 moedas. Tônico de ervas da Jordânia por 45.',[['Consulta · 40',function(){if(S.coins<40){toast('Faltam moedas.');return}S.coins-=40;S.en.v=enMax();hud();save();toast('Energia cheia!')}],['Tônico · 45',function(){if(S.coins<45){toast('Faltam moedas.');return}S.coins-=45;add('tonico',1);hud();save();toast('+1 tônico de energia.')}],['Sair',null]]);return}
 if(id==='estabulo'){LOJA='estabulo';openPanel('cidloja');return}}
var LOJA='horti';
function renderCidLoja(){var T=$('fzPTitle'),h='';
 if(LOJA==='horti'){T.textContent='Hortifruti Carinho da Terra';h='<p class="fz-p">Gerente Izador e Brenda no caixa. Sementes e ingredientes fresquinhos. <b>Aberto '+LOJAH.horti+'.</b></p><p class="fz-p"><b>Sementes</b></p><ul class="fz-list">';
  Object.keys(CROPS).forEach(function(k){var c=CROPS[k],l=c.lv>S.lv;h+=line(ic('r_'+k),c.n+(S.seeds[k]?' · tem '+S.seeds[k]:''),l?'Libera no nível '+c.lv:'Semente: '+c.seed+' · cresce em '+fmt(c.t),l?'<em>Nível '+c.lv+'</em>':'<span class="fz-bb">'+buyBtn('data-a="seed" data-k="'+k+'" data-q="1"',1,c.seed)+buyBtn('data-a="seed" data-k="'+k+'" data-q="5"',5,c.seed*5)+'</span>')});
  h+=line(adSp().toDataURL(),'Adubo · tem '+(S.adubo||0),'Cada um custa '+ADC+' moedas.','<span class="fz-bb">'+buyBtn('data-a="adubo" data-q="1"',1,ADC)+buyBtn('data-a="adubo" data-q="10"',10,ADC*9,'1 grátis')+'</span>')+remLinha()+'</ul><p class="fz-p"><b>Mercearia</b> (ingredientes para o fogão)</p><ul class="fz-list">';
  ING.forEach(function(k){var it=ITEMS[k],pr=Math.max(3,Math.round(it.p*.8));h+=line(ic(it.ic),it.n+(S.inv[k]?' · tem '+S.inv[k]:''),'Ingrediente',buyBtn('data-a="cing" data-k="'+k+'" data-p="'+pr+'"',1,pr))});h+='</ul>'}
 else if(LOJA==='ferraria'){T.textContent='Ferraria do Gabriel';h='<p class="fz-p">Melhorias para o trabalho na roça e na mina. <b>Aberto '+LOJAH.ferraria+'.</b></p><ul class="fz-list">';
  ['enxada','regador'].forEach(function(tk){var l=tlv(tk),cur=DADOS.ferr[l],nx=DADOS.ferr[l+1],nm=tk==='enxada'?'Enxada':'Regador',ti_=document.querySelector('.fz-tool[data-t='+tk+'] img');h+=line(ti_?ti_.src:'',nm+' '+cur.n.toLowerCase(),nx?'Melhore para '+nx.n.toLowerCase()+': acerta '+nx.a+' de uma vez'+(nx.lv>S.lv?' · libera no nível '+nx.lv:''):'Nível máximo',nx?(nx.lv>S.lv?'<em>Nível '+nx.lv+'</em>':'<button class="fz-btn sm" data-a="tlup" data-k="'+tk+'" '+(S.coins<nx.c?'disabled':'')+'>'+nx.c+' moedas</button>'):'<em>Máximo</em>')});
  var ec=((S.espada||0)+1)*400;h+=line(xa('espic'+espLv())?xa('espic'+espLv()).toDataURL():ic('t_sword'),ESPN[espLv()],(S.espada||0)>=4?'A melhor espada. Use na mina: toque num bicho para atacar.':'Melhore para '+ESPN[espLv()+1].toLowerCase()+': golpes mais fortes na mina',(S.espada||0)>=4?'<em>Máximo</em>':'<button class="fz-btn sm" data-a="cesp" '+(S.coins<ec?'disabled':'')+'>'+ec+' moedas</button>');
  h+=line(ic('i_lanterna'),'Lanterna de minerador','Enxerga mais longe na mina',S.lanterna?'<em>Tem</em>':'<button class="fz-btn sm" data-a="clant" '+(S.coins<600?'disabled':'')+'>600 moedas</button>');var AS=DADOS.aspersor,la=AS.lv>S.lv;h+=line(SP.aspIc.toDataURL(),'Aspersor'+(S.asp?' · tem '+S.asp:''),la?'Libera no nível '+AS.lv:'Rega sozinho as 8 casas em volta, até com o jogo fechado.',la?'<em>Nível '+AS.lv+'</em>':'<button class=\"fz-btn sm\" data-a=\"buyasp\" data-q=\"1\" '+(S.coins<AS.c?'disabled':'')+'>'+AS.c+' moedas</button>');Object.keys(DADOS.auto).forEach(function(ak){var D_=DADOS.auto[ak],tem=S.auto&&S.auto[ak],lk=D_.lv>S.lv;h+=line(ic(ak==='col'?'ovo':'milho'),D_.n+(tem?' · instalado':''),lk?'Libera no nível '+D_.lv:D_.d,tem?'<em>Ligado</em>':lk?'<em>Nível '+D_.lv+'</em>':'<button class=\"fz-btn sm\" data-a=\"buyauto\" data-k=\"'+ak+'\" '+(S.coins<D_.c?'disabled':'')+'>'+D_.c+' moedas</button>')});h+='</ul>'}
 else if(LOJA==='feira'){T.textContent='Feira da praça · Rita';h='<p class="fz-p">Sementes básicas para quem perdeu o horário do Hortifruti. Um pouco mais caras, mas salvam o dia! <b>Rita fica na praça das 8h às 17h.</b></p><ul class="fz-list">';Object.keys(CROPS).filter(function(k){return CROPS[k].lv<=2}).forEach(function(k){var c=CROPS[k],pr=Math.ceil(c.seed*1.5),l=c.lv>S.lv;h+=line(ic('r_'+k),c.n+(S.seeds[k]?' · tem '+S.seeds[k]:''),l?'Libera no nível '+c.lv:'Semente: '+pr+' · cresce em '+fmt(c.t),l?'<em>Nível '+c.lv+'</em>':'<span class="fz-bb">'+buyBtn('data-a="fseed" data-k="'+k+'" data-q="1"',1,pr)+buyBtn('data-a="fseed" data-k="'+k+'" data-q="5"',5,pr*5)+'</span>')});h+='</ul>'}
 else{T.textContent='Estábulo e Bicicletaria';var M=S.mont||{};h='<p class="fz-p">Atendimento da Ingrid. Montarias ficam na sua mochila (Armazém). Monte e desmonte quando quiser, fora de casa. <b>Aberto '+LOJAH.estabulo+'.</b></p><ul class="fz-list">'+line(xa('cav_e0')?xa('cav_e0').toDataURL():'','Cavalo','Anda quase 2× mais rápido que a pé',M.cavalo?'<em>Tem</em>':'<button class="fz-btn sm" data-a="cmont" data-k="cavalo" '+(S.coins<3000||S.lv<6?'disabled':'')+'>'+(S.lv<6?'Nível 6':'3000 moedas')+'</button>')+line(xa('bic8')?xa('bic8').toDataURL():'','Bicicleta','Anda 50% mais rápido que a pé',M.bici?'<em>Tem</em>':'<button class="fz-btn sm" data-a="cmont" data-k="bici" '+(S.coins<900?'disabled':'')+'>900 moedas</button>')+'</ul>'}
 $('fzBody').innerHTML=h;$('fzPCoins').textContent=fmtMoeda(S.coins);$('fzBody').querySelectorAll('[data-a]').forEach(function(b){b.onclick=function(){doAction(b.dataset)}})}
/* ---------- compras só na vila + guia e tutoriais ---------- */
var EST_W=[66*TS+8,12*TS];
function lojaVila(){
 return'<li><img src="'+ic('r_cenoura')+'" alt=""><span><b>Sementes e adubo: Hortifruti da vila</b><small>Hortifruti Carinho da Terra, das 6h às 20h. Perdeu o horário? De noite, o Mercadinho 24h vende sementes básicas. E a Leila dá 2 sementes por dia no jardim da praça.</small></span></li>'
 +'<li><img src="'+ic('t_pick')+'" alt=""><span><b>Ferramentas: Ferraria do Gabriel</b><small>Melhorias de enxada e regador, aspersor, automações, espada e lanterna. Das 8h às 17h.</small></span></li>'
 +'<li><span><b>Como chegar</b><small>Pegue o ônibus da Viação Minas Frutt na estação, no fim da estrada de cima. A ida custa 10 moedas e a volta é grátis.</small></span><button class="fz-btn sm" data-a="guiaest">Mostrar a estação</button></li>'}
function guiaEstacao(){closePanel();closeDlg&&closeDlg();if(SCENE!=='fora'){toast('A estação fica na fazenda, no fim da estrada de cima.');return}centerOn(EST_W[0],EST_W[1]);float(EST_W[0],EST_W[1]-30,null,'Estação: ônibus para a vila');enqueue(66,12,estacao,8,8)}
var SEMDLG=0;function semSemente(k){if(SEMDLG&&Date.now()-SEMDLG<600000){var tem2=Object.keys(S.seeds).some(function(q){return S.seeds[q]>0});toast(tem2?'Sem sementes de '+CROPS[k].n.toLowerCase()+'. Escolha outra no botão Sementes.':'Sem sementes. Compre na vila: o ônibus sai da estação.',2800);return}var tem=Object.keys(S.seeds).some(function(q){return S.seeds[q]>0});
 if(tem){toast('Sem sementes de '+CROPS[k].n.toLowerCase()+'. Escolha outra ou compre mais na vila.',3200);return}
 SEMDLG=Date.now();dlg('izador','Acabaram as sementes','Sementes, só na vila! O Hortifruti abre das 6h às 20h e o Mercadinho 24h fica aberto dia e noite. O ônibus sai da estação, no fim da estrada de cima.',[['Mostrar a estação',guiaEstacao],['Depois',null]])}
var _vaG=vidaAct;vidaAct=function(d){
 if(d.a==='fseed'){var c=CROPS[d.k],q=+d.q,pr=Math.ceil(c.seed*1.5)*q;if(S.coins<pr){toast('Faltam moedas.');return true}S.coins-=pr;S.seeds[d.k]=(S.seeds[d.k]||0)+q;seed=d.k;SFX.coin();tutDone('compra');renderSeeds();save();hud();renderPanel();return true}
 if(d.a==='guiaest'){guiaEstacao();return true}
 if(d.a==='seed'&&panel==='cidloja'){var c2=CROPS[d.k];if(c2&&S.coins>=c2.seed*(+d.q))setTimeout(function(){tutDone('compra')},0)}
 return _vaG(d)};
/* primeira visita a cada lugar */
var INTRO={
 cidade:['elder','Bem-vindo à vila!','Eu sou o Elder, motorista da Viação Minas Frutt. Toque nas portas para entrar e nas pessoas para conversar. Hortifruti (sementes e adubo) abre das 6h às 20h; Ferraria das 8h às 17h; Minas Frutt Atacado compra sua colheita com 25% a mais; a Cozinha ABC compra seus pratos; e o Mercadinho 24h, ao lado do Estábulo, nunca fecha. Para voltar, é só falar comigo no ponto de ônibus.'],
 praia:['waiton','Praia','Aqui a pesca é no mar, com peixes que não tem no lago. Procure conchas e garrafas na areia e venda peixes e conchas na barraca. Nadar só nos lagos da fazenda: o mar é bravo! O trem de volta sai da plataforma.'],
 mina:['gabriel','Mina','Toque nas pedras para quebrar e achar minérios e pedras preciosas. Cada golpe gasta energia. Bichos aparecem: toque neles para atacar, e melhore a espada na minha Ferraria. Ache a escada para descer. A fogueira deixa descansar e pegar atalho a cada 5 andares. O goblin compra pedras brilhantes.']};
function introLugar(k){S.tips=S.tips||{};if(!INTRO[k]||S.tips['x_'+k]||SCENE!==k)return;S.tips['x_'+k]=1;save();var I=INTRO[k];dlg(I[0],I[1],I[2],[['Entendi!',null]])}
/* dicas de contexto */
var _tcG=tipCheck;tipCheck=function(){_tcG();if(!AUTH||VISIT||coachOn())return;var T=S.tips||{};
 var semS=!Object.keys(S.seeds).some(function(q){return S.seeds[q]>0}),obj=TUT[S.tut];
 if(SCENE==='fora'&&!T.estacao&&obj&&obj.k==='onibus')semTip('estacao','Esta é a estação. O ônibus leva até a vila, onde ficam as sementes, a Ferraria e as lojas da família. O trem vai para a praia.',{w:EST_W});
 if(SCENE==='fora'&&!T.mina0&&S.lv>=3)semTip('mina0','Esta é a entrada da mina. Lá dentro tem minérios e pedras preciosas. Leve energia!',{w:[42*TS+8,8*TS]});
 if(!T.energia&&enNow()<enMax()*.25)tip('energia','Energia acabando! Coma algo do Armazém, deite na cama de casa, nade num lago da fazenda ou vá à Clínica da vila.',{el:'#fzInv'});
 if(SCENE==='fora'&&!T.visita0&&typeof VISITA!=='undefined'&&VISITA&&!VISITA.leave){var vp=visitaPonto();tip('visita0','Alguém da equipe veio te visitar! Vá até a porta e toque na pessoa. As visitas acontecem de manhã.',{w:[vp.x,vp.y-14]})}
 if(!T.diario0&&S.lv>=2)semTip('diario0','Diário de campo: registre bichos e momentos especiais da fazenda. Cada registro novo dá moedas.',{el:'#fzDia'});
 if(!T.hist0&&S.lv>=2&&T.diario0)semTip('hist0','A cada nível você abre um capítulo da história da nossa empresa.',{el:'#fzHist'});
 if(!T.decor0&&S.lv>=3)semTip('decor0','Decorar: mova e guarde decorações, mude a casa de lugar e pinte o telhado.',{el:'#fzDecor'});
 if(!T.fogao0&&S.mach&&S.mach.some(function(m){return m.k==='fogao'}))tip('fogao0','Fogão pronto! Toque nele para cozinhar. Ingredientes vêm da horta e da Mercearia do Hortifruti. Pratos dão energia e efeitos, e a Cozinha ABC paga 30% a mais por eles.',{});
 if(!T.monta0&&S.mont&&(S.mont.cavalo||S.mont.bici))tip('monta0','Use este botão para montar e desmontar.',{el:'#fzMontB'});
 if(!T.cama0&&SCENE==='casa'&&S.casa&&(S.casa.place||[]).some(function(p){return CAMAS[p.k]}))tip('cama0','Toque na cama para deitar. A energia volta devagar. Toque na tela para levantar.',{until:function(){return SCENE!=='casa'}});
 if(!T.guia0&&S.lv>=3&&!coachOn())semTip('guia0','Esqueceu como algo funciona? O Guia do jogo explica tudo.',{el:'#fzHelp'})};
/* Guia do jogo */
var GUIA=[
 ['🌱','Horta','Pegue a <b>Enxada</b> e toque na terra para arar. Escolha a semente e toque na terra arada. Quando aparecer a gotinha, use o <b>Regador</b>. Madura? Toque para colher. O <b>adubo</b> dá +1 estrela e acelera 15%. Culturas da estação crescem 20% mais rápido. Arranque o mato e espante os passarinhos. Cada <b>espantalho</b> protege só 5×5 canteiros em volta dele: horta grande precisa de vários. No Decorar, a área protegida aparece no chão.'],
 ['🛒','Onde comprar','<b>Sementes e adubo</b>: Hortifruti da vila, das 6h às 20h. <b>Mercadinho 24h</b>: sementes básicas, adubo e lanches a qualquer hora. <b>Feira da Rita</b> na praça: sementes básicas das 8h às 17h. <b>Leila</b> dá 2 sementes por dia no jardim da praça. <b>Ferraria do Gabriel</b> (8h às 17h): melhorias de enxada e regador, aspersor, automações, espada e lanterna. Na <b>Loja da fazenda</b> ficam animais, árvores, máquinas, decoração, pets, visual e ampliar a horta.'],
 ['🚌','Estação, ônibus e trem','A estação fica no fim da estrada de cima da fazenda. <b>Ônibus</b> para a vila: 10 moedas. <b>Trem</b> para a praia: 15 moedas. A volta é grátis. Sem dinheiro, o Elder leva você até a vila de graça.'],
 ['💰','Vender','No <b>Armazém</b> você vende pelo preço normal. Os <b>Pedidos das lojas</b> pagam 50% a mais. Na vila, a <b>Minas Frutt Atacado</b> compra a colheita com 25% a mais e a <b>Cozinha ABC</b> compra pratos com 30% a mais. Peixes e conchas vendem na praia, pedras preciosas com o goblin da mina.'],
 ['🐔','Animais','Compre o cercado e o animal na Loja. Os bichos comem o que você planta: <b>galinha</b> e <b>pato</b> comem milho ou trigo, <b>vaca</b> trigo ou milho, <b>ovelha</b> repolho ou cenoura, <b>cabra</b> repolho ou beterraba e <b>porco</b> cenoura, batata ou abóbora. O balão em cima do bicho mostra o que ele quer. Cada colheita vira várias porções no comedouro. Sem comida da horta, dá para comprar ração (mais cara). Toque de novo para pegar o produto, um por um.'],
 ['💞','Filhotes','Com 2 adultos alimentados e espaço no cercado, abra o cercado e toque em <b>Ter um filhote</b>. Pintinhos e patinhos começam como ovo chocando. O filhote cresce sozinho e depois passa a produzir.'],
 ['⚡','Energia','A pé, o fazendeiro anda devagar: a bicicleta e o cavalo do Estábulo ajudam muito. Toda ação gasta energia. Para recuperar: <b>comer</b> pelo Armazém, <b>deitar na cama</b> de casa (devagar), <b>nadar</b> nos lagos da fazenda (bem devagar, no mar não dá), <b>Clínica</b> da vila (energia cheia) ou a fogueira da mina (+15, uma vez por hora).'],
 ['🍳','Fogão e receitas','O Fogão Carinho da Terra está na Loja, aba Máquinas, a partir do nível 3. Use ingredientes da horta e da Mercearia do Hortifruti. Cada prato enche energia e alguns dão efeitos: andar mais rápido, sorte na pesca, vender melhor e outros.'],
 ['🏘️','Vila e pessoas','Cada pessoa da equipe tem rotina: trabalha, almoça e vai para casa. Toque para conversar. As lojas têm horário: Hortifruti 6h–12h, Minas Frutt 7h–18h, ABC 9h–21h, Ferraria 8h–17h, Clínica 8h–18h, Estábulo 8h–18h, Museu 8h–20h, Mercadinho 24h.'],
 ['🧺','Caixotes e Feira da fazenda','Tudo que você colhe vai para os <b>caixotes</b> ao lado da horta (12 itens cada). Toque num caixote para carregar na cabeça e leve até a <b>Feira da fazenda</b>, na estrada de cima: lá a colheita vende com 15% a mais. Também dá para levar até o Armazém para guardar. Caixotes cheios mandam o resto direto para o Armazém. Compre mais caixotes na Loja, aba Horta.'],
 ['🎥','Câmera','A câmera segue o seu fazendeiro. Arraste a tela para olhar em volta; ao tocar para andar, ela volta a seguir você.'],
 ['🏖️','Praia','Vá de trem. Pesque no mar, junte conchas e garrafas com mensagens na areia e fique de olho no mar. À noite pode aparecer uma surpresa.'],
 ['⛏️','Mina','A entrada fica no alto, depois da ponte sobre o rio (perto do poço). Quebre pedras, desça pelas escadas e cuidado com os bichos (toque para atacar). A fogueira deixa descansar e pegar atalho a cada 5 andares.'],
 ['🐴','Montarias','No Estábulo da vila: bicicleta (900 moedas, 50% mais rápido) e cavalo (nível 6, 3000 moedas, quase 2× mais rápido). Elas ficam na mochila; use o botão de montar.'],
 ['🏡','Casa e decoração','No botão <b>Decorar</b> você move e guarda decorações, muda a casa de lugar e pinta o telhado. Caminhos, cercas e fogueiras ficam na Loja, aba Decoração.'],
 ['🚪','Visitas','De manhã, alguém da equipe pode bater na sua porta. Uma seta azul avisa. Eles trazem presentes, trocas e ajudas.'],
 ['📖','Diário e história','O <b>Diário</b> guarda bichos, paisagens e momentos que você registra; cada registro novo dá moedas. A <b>História</b> abre um capítulo da nossa empresa a cada nível.'],
 ['🍂','Estações e clima','Cada estação muda as plantas que crescem mais rápido, as folhas, a chuva e os bichos. Chuva rega a horta sozinha.']];
function renderGuia(){$('fzPTitle').textContent='Guia do jogo';var h='<p class="fz-p">Toque num assunto para ver como funciona.</p><div class="fz-guia">';
 GUIA.forEach(function(g){h+='<details><summary><span>'+g[0]+'</span>'+g[1]+'</summary><p>'+g[2]+'</p></details>'});
 h+='</div><div class="fz-bb" style="margin-top:12px;flex-wrap:wrap"><button class="fz-btn sm" id="fzGIntro">Rever a introdução</button><button class="fz-btn sm ghost" id="fzGTut">Rever o tutorial e as dicas</button></div>';
 $('fzBody').innerHTML=h;$('fzPCoins').textContent=fmtMoeda(S.coins);
 $('fzGIntro').onclick=function(){closePanel();$('fzIntro').classList.add('on')};
 $('fzGTut').onclick=function(){S.tips={};S.coach=0;coachPan=-1;closePanel();save();toast('Tutorial e dicas reiniciados.')}}

/* ================= CAIXOTES DA COLHEITA, FEIRA DA FAZENDA, MERCADINHO 24H, CÂMERA E VELOCIDADE ================= */
var CXCAP=12,CXMAX=6,FEIRA={x:38,y:14,w:3};
/* caixotes em fila na grama, logo abaixo da horta: não ocupam espaço de plantio */
function cxSl(i){return[FIELD.x+2+i,FIELD.y+FIELD.h+1]}
function cxTile(x,y){if(y!==FIELD.y+FIELD.h+1)return false;var i=x-FIELD.x-2;return i>=0&&i<CXMAX}
function cxN(){return Math.min(CXMAX,S.cxN||3)}
function cxList(){S.cx=S.cx||[];while(S.cx.length<cxN())S.cx.push({});return S.cx}
function cxTot(c){var n=0;for(var k in c)n+=c[k];return n}
function cxVal(c){var v=0;for(var k in c)v+=Math.round(ITEMS[k].p*1.15*(buffOn('venda')?1.2:1))*c[k];return v}
function cxTop(c){var b=null,bn=0;for(var k in c)if(c[k]>bn){bn=c[k];b=k}return b}
/* colheita vai para os caixotes; o que não couber vai para o Armazém */
function cxAdd(k,q){if(VISIT||!S){add(k,q);return}var L=cxList(),left=q;
 for(var pass=0;pass<2&&left>0;pass++)L.forEach(function(c,i){if(left<=0||i===S.carry)return;var tot=cxTot(c);if(pass===0&&!c[k])return;var sp=CXCAP-tot;if(sp<=0)return;var m=Math.min(sp,left);c[k]=(c[k]||0)+m;left-=m});
 if(left>0){add(k,left);if(!S.cxAv||now()-S.cxAv>60000){S.cxAv=now();toast('Caixotes cheios! O resto foi para o Armazém. Leve os caixotes até a Feira da fazenda.',3600)}}
 else if(!S.tips||!S.tips.cx0)tip('cx0','A colheita vai para os caixotes do lado da horta. Toque num caixote para carregar e leve até a Feira da fazenda: lá paga 15% a mais!',{w:[cxSl(0)[0]*TS+16,cxSl(0)[1]*TS]})}
function cxDrop(msg){if(S.carry==null)return;S.carry=null;if(msg)toast(msg,3000)}
function cxPick(i){var c=cxList()[i];if(!c)return;if(S.carry===i){cxDrop();toast('Você deixou o caixote no lugar.');return}if(S.carry!=null){toast('Você já está carregando um caixote. Leve até a Feira ou o Armazém.');return}
 if(!cxTot(c)){toast('Este caixote está vazio. Colha na horta para encher.');return}S.carry=i;beep(420,.06);toast('Carregando '+cxTot(c)+' itens. Leve até a Feira da fazenda (vende 15% a mais) ou ao Armazém.',3400);save()}
function cxVender(){var c=cxList()[S.carry];if(S.carry==null||!c){dlg('sonia','Feira da fazenda','Traga um caixote cheio da horta: aqui a colheita vende com 15% a mais do que no Armazém.',[['Ok',null]]);return}
 var v=cxVal(c),n=cxTot(c);S.coins+=v;gain(Math.max(1,Math.round(n/6)),0,FEIRA.x*TS+24,FEIRA.y*TS-30);S.cx[S.carry]={};S.carry=null;SFX.coin();float(FEIRA.x*TS+24,FEIRA.y*TS-36,null,'+'+v+' moedas');particles(FEIRA.x*TS+24,FEIRA.y*TS-20,'#ffd23a',10);
 S.cxVend=(S.cxVend||0)+1;hud();save();toast('Feira: '+n+' itens vendidos por '+v+' moedas!',3000)}
function cxGuardar(){var c=cxList()[S.carry];if(!c)return;var n=cxTot(c);for(var k in c)add(k,c[k]);S.cx[S.carry]={};S.carry=null;beep(520,.06);hud();save();toast(n+' itens guardados no Armazém.')}
function cxStTap(stt){if(typeof stt!=='string')return false;
 if(stt.indexOf('cx_')===0){var i=+stt.slice(3),sl=cxSl(i);enqueue(sl[0],sl[1]+1,function(){cxPick(i)},8,4);return true}
 if(stt==='feira'){enqueue(FEIRA.x+1,FEIRA.y+1,cxVender,8,4);return true}
 if(S.carry!=null&&(stt==='ship'||stt==='silo'||stt==='chest')){var o=STATIC.filter(function(s){return s.c===stt})[0];enqueue(Math.floor((o.x+o.w/2)/TS),Math.floor((o.y+o.h)/TS),cxGuardar,8,6);return true}
 return false}
function cxIco(c,x,y,n){var k=cxTop(c);if(!k)return;var im=aget(ITEMS[k].ic);if(!im)return;var pos=[[0,0],[-4,1],[4,1]];for(var i=0;i<n;i++)X.drawImage(im,x-5+pos[i][0],y-9+pos[i][1],10,10)}
function cxDrawOne(c,x,y){var tot=cxTot(c),k=tot?cxTop(c):null,f=k?xa('cxf_'+k):null;if(f){X.drawImage(f,x,y+16-f.height);return}var e=xa('cx_v');if(e)X.drawImage(e,x,y);if(tot)cxIco(c,x+8,y+6,tot>=CXCAP?3:tot>=CXCAP/2?2:1)}
function cxObjs(objs){if(SCENE!=='fora')return;var L=cxList();
 L.forEach(function(c,i){var sl=cxSl(i);if(!sl)return;var x=sl[0]*TS,y=sl[1]*TS;objs.push({b:y+15,vida:function(){if(S.carry===i){X.fillStyle='rgba(60,40,20,.25)';X.fillRect(x+2,y+11,12,4);return}cxDrawOne(c,x,y);var tot=cxTot(c);if(tot){X.fillStyle='rgba(0,0,0,.45)';X.fillRect(x+2,y+15,12,2);X.fillStyle=tot>=CXCAP?'#ffd23a':'#8fd14f';X.fillRect(x+2,y+15,12*tot/CXCAP,2)}CLICK.push({r:{x:x,y:y-6,w:16,h:22},o:{st:'cx_'+i}})}})});
 var fx=FEIRA.x*TS,fy=FEIRA.y*TS;objs.push({b:fy+15,vida:function(t,at){var im=xa('b_tenda2');if(im){X.drawImage(im,fx,fy+16-im.height);CLICK.push({r:{x:fx,y:fy+16-im.height,w:48,h:im.height},o:{st:'feira'}})}cxDrawOne({morango:12},fx+8,fy-2);cxDrawOne({cenoura:12},fx+24,fy-2);var cf=xa('cx_t');if(cf){X.drawImage(cf,fx-14,fy+1);X.drawImage(cf,fx+48,fy+1)}
  X.font='bold 6px sans-serif';X.textAlign='center';var tx_='Feira da fazenda';X.fillStyle='rgba(0,0,0,.55)';var tw=mtw(tx_)+6;X.fillRect(fx+24-tw/2,fy+18,tw,9);X.fillStyle='#fff';X.fillText(tx_,fx+24,fy+25);X.textAlign='left';
  if(S.carry!=null){var b=Math.abs(Math.sin(t/220))*3;X.fillStyle='#ffd23a';X.beginPath();X.moveTo(fx+19,fy-38-b);X.lineTo(fx+29,fy-38-b);X.lineTo(fx+24,fy-31-b);X.closePath();X.fill()}}});
 if(S.carry!=null&&L[S.carry])objs.push({b:F.y+.5,vida:function(){if(DORME||F.swim)return;var c=L[S.carry],yy=F.y-31-(MONT?6:0)+(F.moving?Math.abs(Math.sin(now()/90)):0);cxDrawOne(c,Math.round(F.x-8),Math.round(yy))}});
 if(VISIT)return;objs.push({b:1e8,vida:readyIcons});if(F.pick)objs.push({b:F.y+.6,vida:pickDraw})}
/* ícone da colheita pronta em cima do canteiro */
var ICO2={};function icOut(k){if(ICO2[k])return ICO2[k];var im=aget(ITEMS[k].ic);if(!im)return null;var w=10,c=mk(w+2,w+2,function(x){x.imageSmoothingEnabled=false;var s=mk(w,w,function(y){y.imageSmoothingEnabled=false;y.drawImage(im,0,0,w,w);y.globalCompositeOperation='source-in';y.fillStyle='#fff';y.fillRect(0,0,w,w)});[[0,1],[2,1],[1,0],[1,2],[0,0],[2,2],[0,2],[2,0]].forEach(function(o){x.drawImage(s,o[0],o[1])});x.drawImage(im,1,1,w,w)});return ICO2[k]=c}
function readyIcons(t){var vx0=cam.x-16,vx1=cam.x+VW/cam.z+16,vy0=cam.y-16,vy1=cam.y+VH/cam.z+24;
 for(var k in S.crops){var c=S.crops[k];var p=kxy(k),x=p[0]*TS,y=p[1]*TS;if(x<vx0||x>vx1||y<vy0||y>vy1||c.gi||!cropState(c).ready)continue;if(x<vx0||x>vx1||y<vy0||y>vy1)continue;var im=icOut(c.c);if(!im)continue;var b=Math.sin(t/300+x*.07+y*.05)*1.5;X.drawImage(im,x+2,Math.round(y-11+b))}}
var _voC=vidaObjs;vidaObjs=function(objs){_voC(objs);cxObjs(objs);if(SCENE==='fora'&&!VISIT&&MODE)objs.push({b:-1e6,vida:scareArea})};
function scareArea(t){var cs=scareCentros();if(MODE==='place'&&GHOST&&CATK[GHOST.k]&&CATK[GHOST.k].scare){var fo=foot(GHOST);cs.push([GHOST.x+Math.floor(fo.w/2),GHOST.y,1])}
 cs.forEach(function(c){var x=(c[0]-SCR)*TS,y=(c[1]-SCR)*TS,w=(SCR*2+1)*TS;X.fillStyle=c[2]?'rgba(255,230,90,.22)':'rgba(140,220,110,.16)';X.fillRect(x,y,w,w);X.strokeStyle=c[2]?'rgba(255,220,60,.9)':'rgba(150,230,120,.7)';X.lineWidth=1;X.setLineDash([3,2]);X.strokeRect(x+.5,y+.5,w-1,w-1);X.setLineDash([])})}

/* ---------- animações do personagem: corrida, caixote, guarda-chuva, colheita ---------- */
function fzCarry(){return(S.carry!=null||!!S.gcarry)&&SCENE==='fora'&&!VISIT&&!F.swim}
function fzUmb(out){return !!out&&S.rain>now()&&!fzCarry()&&!F.swim&&!FISHING&&!MONT&&!DORME&&!F.pick}
var COLHE_TIPO={trigo:'foice',milho:'foice',girassol:'foice',cenoura:'arranca',batata:'arranca',cebola:'arranca',beterraba:'arranca',mandioquinha:'arranca',abobora:'pesado',melancia:'pesado',abacaxi:'pesado',repolho:'pesado',couveflor:'pesado',brocolis:'pesado'};
function fzBase(dd,t,out){var P=SKP,a=null,mv=F.moving;
 if(MONT==='bici'&&A[P+'fbk_s0']){var bk=mv?A[P+'fbk_'+dd+(Math.floor(t/85)%8)]:A[P+'fbq_'+dd+(Math.floor(t/320)%4)];if(bk)return bk}
 if(GPULL){var ge=now()-GPULL.t0;return A[P+'fcp_'+dd+(ge>GPULL.d-250?3:(Math.floor(ge/170)%2))]}
 if(F.pick){var pk=F.pick,e=now()-pk.t;if(mv&&e>200){F.pick=null}else{
  if(pk.m==='colhe'){if(e<420)a=A[P+'fcp_'+dd+[0,1,1,0][Math.min(3,Math.floor(e/105))]];else F.pick=null}
  else if(pk.m==='arranca'){if(e<360)a=A[P+'fcp_'+dd+Math.min(3,Math.floor(e/90))];else if(e<900)a=A[P+'fi_'+dd+(Math.floor(t/250)%4)];else F.pick=null}
  else{if(e<360)a=A[P+'fcp_'+dd+Math.min(3,Math.floor(e/90))];else if(e<1250)a=A[P+'fci_'+dd+(Math.floor(t/250)%4)];else F.pick=null}
  if(a)return a}}
 if(fzCarry())a=mv?A[P+'fcw_'+dd+(Math.floor(t/100)%6)]:A[P+'fci_'+dd+(Math.floor(t/250)%4)];
 else if(fzUmb(out))a=mv?(F.run?A[P+'fur_'+dd+(Math.floor(t/75)%8)]:A[P+'fuw_'+dd+(Math.floor(t/100)%6)]):A[P+'fui_'+dd+(Math.floor(t/250)%4)];
 else if(mv&&F.run)a=A[P+'frn_'+dd+(Math.floor(t/75)%8)];
 return a||(mv?A[P+'fw_'+dd+(Math.floor(t/100)%6)]:A[P+'fi_'+dd+(Math.floor(t/250)%4)])}
var _hvP=harvest;harvest=function(k,c,wx,wy){var cc=c&&c.c,au=c&&c.au;_hvP.apply(this,arguments);if(!cc||F.swim||S.carry!=null||MONT)return;
 var m=au?'pesado':(COLHE_TIPO[cc]||'colhe');if(m==='foice'){F.pick=null;F.anim={k:'fs',t:0,d:420};return}F.pick={t:now(),k:cc,m:m};F.anim=null};
function pickDraw(){var pk=F.pick;if(!pk||F.moving||pk.m==='colhe')return;var e=now()-pk.t,it=ITEMS[pk.k],im=it&&aget(it.ic);if(!im)return;
 if(pk.m==='arranca'){if(e<300||e>900)return;var s=10,yy=F.y-17-(e<420?(420-e)/120*4:0);X.drawImage(im,Math.round(F.x-s/2+(F.flip?-3:3)),Math.round(yy),s,s);return}
 if(e<300||e>1250)return;var sz=pk.m==='gigante'?18:13,up=e<420?(420-e)/120*6:0,yy2=F.y-30-(sz-13)+up+(Math.floor(now()/250)%2);X.drawImage(im,Math.round(F.x-sz/2),Math.round(yy2),sz,sz)}

/* ================= GAFANHOTOS NA HORTA + REMÉDIO NATURAL ================= */
var GAFA=[],GAFAT=0,REMC=25,REMIC=null;
function remIc(){if(REMIC)return REMIC;var im=xa('remedio');return im?(REMIC=im.toDataURL()):''}
function remLinha(R){var n=S.remedio||0,cs=remAlvos().length;return(R||line)(remIc(),'Remédio natural · tem '+n,'Protege a horta toda dos gafanhotos até a colheita. Plantas novas precisam de outra dose.','<span class="fz-bb">'+buyBtn('data-a="remedio" data-q="1"',1,REMC)+(n>0&&cs?'<button class="fz-btn sm" data-a="remuse">Usar na horta</button>':'')+'</span>')}
function remAlvos(){return Object.keys(S.crops).filter(function(k){var c=S.crops[k];return!c.rem&&!cropState(c).ready})}
function remUsar(){if(!(S.remedio>0)){toast('Você não tem remédio. Compre na Loja, aba Horta.');return false}var ks=remAlvos();if(!ks.length){toast('Nenhuma planta crescendo para proteger agora.');return false}S.remedio--;ks.forEach(function(k){S.crops[k].rem=1;var p=kxy(k);particles(p[0]*TS+8,p[1]*TS+8,'#8fe05a',4)});
 GAFA.forEach(function(g){if(g.st!=='run'&&S.crops[g.ck]&&S.crops[g.ck].rem){g.st='run';g.tx=g.x<(FIELD.x+FIELD.w/2)*TS?FIELD.x*TS-80:(FIELD.x+FIELD.w)*TS+80}});SFX.water();toast('Horta protegida! '+ks.length+' plantas ficam livres dos gafanhotos até a colheita.',3200);save();return true}
var _daRem=doAction;doAction=function(d){if(d.a==='remedio'){if(S.coins<REMC){toast('Faltam moedas para o remédio.');return}S.coins-=REMC;S.remedio=(S.remedio||0)+1;SFX.coin();toast('+1 remédio natural. Toque em Usar na horta.');save();renderPanel();hud();return}if(d.a==='remuse'){if(remUsar()){renderPanel();hud()}return}return _daRem(d)};
function gafaAlvo(ex){var ks=Object.keys(S.crops).filter(function(k){var c=S.crops[k];return!c.rem&&!c.p&&!cropState(c).ready&&!GAFA.some(function(g){return g.ck===k&&g.st!=='run'})&&k!==ex});return ks.length?ks[rnd(0,ks.length-1)]:null}
function gafaSai(g){g.st='run';var esq=g.x<(FIELD.x+FIELD.w/2)*TS;g.tx=esq?FIELD.x*TS-90:(FIELD.x+FIELD.w)*TS+90;g.ty=g.y+rnd(-20,20)}
function gafaStep(dt){if(VISIT||SCENE!=='fora'||!AUTH){return}var t=now();if(!GAFAT)GAFAT=t+rnd(120,240)*1000;
 if(t>GAFAT){GAFAT=t+rnd(240,480)*1000;if(S.lv>=2&&!isNight()&&!(S.rain>t)&&GAFA.length<3){var n=Math.min(S.lv>=6?4:3,remAlvos().length),lado=Math.random()<.5;for(var i=0;i<n;i++){var k=gafaAlvo();if(!k)break;var p=kxy(k);GAFA.push({ck:k,x:lado?FIELD.x*TS-30-i*12:(FIELD.x+FIELD.w)*TS+30+i*12,y:(p[1]+.7)*TS+rnd(-10,10),tx:(p[0]+.5)*TS,ty:(p[1]+.75)*TS,st:'go',z:0,ht:-rnd(0,400),fl:!lado,n:0})}
  if(GAFA.length){toast('Gafanhotos chegando na horta! Toque neles para espantar.',3000);tip('gafanhoto','Gafanhotos comem as plantas que estão crescendo. Toque neles para espantar, ou use o Remédio natural (Loja, aba Horta): ele protege a horta toda até a colheita.',{w:[GAFA[0].tx,GAFA[0].ty-12]},(S.remedio>0)?['Usar remédio',function(){remUsar()}]:['Ver remédio',function(){openPanel('loja','horta')}])}}}
 if(!GAFA.length)return;var chuva=S.rain>t;
 GAFA=GAFA.filter(function(g){var c=S.crops[g.ck];
  if(g.st!=='run'&&(chuva||isNight()))gafaSai(g);
  if(g.st==='go'||g.st==='eat'){if(!c||c.rem||cropState(c).ready){if(c&&c.rem&&g.st==='eat')float(g.x,g.y-12,null,'Eca!');var nk=g.n<2?gafaAlvo(g.ck):null;if(nk){var p=kxy(nk);g.ck=nk;g.tx=(p[0]+.5)*TS;g.ty=(p[1]+.75)*TS;g.st='go'}else gafaSai(g)}}
  if(g.st==='eat'){if(t-g.ts>25000){var cr=CROPS[c.c],dur=cr.t*1000;c.g=Math.max(0,c.g-dur*.45);c.w=Math.min(c.w,c.g/dur+.001);g.n++;toast('Os gafanhotos comeram parte da '+cr.n.toLowerCase()+'! Ela volta a crescer mais devagar.',3000);SFX.bad&&SFX.bad();save();var nk2=g.n<2?gafaAlvo(g.ck):null;if(nk2){var p2=kxy(nk2);g.ck=nk2;g.tx=(p2[0]+.5)*TS;g.ty=(p2[1]+.75)*TS;g.st='go'}else gafaSai(g)}else{g.z=(Math.floor(t/600+g.x)%3===0)?Math.abs(Math.sin(t/90))*1.5:0;return true}}
  /* pulinhos */ g.ht+=dt*1000;var dx=g.tx-g.x,dy=g.ty-g.y,d=Math.hypot(dx,dy),per=g.st==='run'?420:620,hop=g.ht%per,em=g.ht>0&&hop<300;
  if(em&&d>.5){var sp=(g.st==='run'?95:55)*dt;g.x+=dx/d*Math.min(sp,d);g.y+=dy/d*Math.min(sp,d);g.z=Math.sin(hop/300*Math.PI)*(g.st==='run'?8:5);if(Math.abs(dx)>.5)g.fl=dx>0}else g.z=0;
  if(g.st==='go'&&d<2){g.st='eat';g.ts=t;g.z=0}
  return!(g.st==='run'&&d<3)})}
var _psGafa=pestStep;pestStep=function(dt){_psGafa(dt);gafaStep(dt)};
function gafaTap(w){for(var i=0;i<GAFA.length;i++){var g=GAFA[i];if(g.st!=='run'&&Math.abs(w.x-g.x)<10&&Math.abs(w.y-(g.y-4-g.z))<9){gafaSai(g);beep(1500,.04,'square',.04);gain(1,0,g.x,g.y-10);float(g.x,g.y-16,null,'Xô, gafanhoto!');mprog&&mprog('pragas');diaReg&&diaReg('gafanhoto');return true}}return false}
var _ptGafa=pestTap;pestTap=function(w){if(gafaTap(w))return true;return _ptGafa(w)};
function gafaDraw(g,t){var fr=g.st==='eat'?(Math.floor(t/180)%2):(g.z>.5?2+(Math.floor(t/120)%2):0),im=xa('gaf'+fr);X.fillStyle='rgba(0,0,0,.2)';X.beginPath();X.ellipse(g.x,g.y,3.5,1.2,0,0,7);X.fill();if(!im)return;var x0=Math.round(g.x),y0=Math.round(g.y-11-g.z);if(g.fl){X.save();X.translate(x0,0);X.scale(-1,1);X.drawImage(im,-8,y0);X.restore()}else X.drawImage(im,x0-8,y0);
 if(g.st==='eat'){var pr=Math.min(1,(t-g.ts)/25000);X.fillStyle='rgba(0,0,0,.5)';X.fillRect(g.x-7,g.y-17,14,2);X.fillStyle='#e0a02a';X.fillRect(g.x-7,g.y-17,14*pr,2)}}
var _voGafa=vidaObjs;vidaObjs=function(objs){_voGafa(objs);if(SCENE==='fora'&&!VISIT)for(var i=0;i<GAFA.length;i++)(function(g){objs.push({b:g.y+.5,vida:function(t){gafaDraw(g,t)}})})(GAFA[i])};

/* ================= COLHEITA GIGANTE: rara; ele sofre para arrancar e leva na cabeça ================= */
var GPULL=null,GIGC={},GIGT=0;
DIA.push({k:'gigante',n:'Colheita gigante',d:'Arranque uma planta gigante da horta',r:30,ic:'r_abobora'});DIAK.gigante=DIA[DIA.length-1];
function gigQ(c){return 6+stars(c)*2}
function gigSp(k){if(GIGC[k])return GIGC[k];var it=ITEMS[k],im=it&&aget(it.ic);if(!im)return null;return GIGC[k]=mk(30,30,function(x){x.imageSmoothingEnabled=false;x.drawImage(im,0,0,30,30)})}
function gigRoll(){var t=now();if(t-GIGT<1000)return;GIGT=t;if(VISIT||!S||!S.crops||(S.lv||1)<3)return;var tem=false,novos=[];for(var k in S.crops){var c=S.crops[k];if(c.gi)tem=true;if(c.giR||!cropState(c).ready)continue;c.giR=1;novos.push(k)}
 if(tem||!novos.length)return;for(var i=0;i<novos.length;i++){var c2=S.crops[novos[i]],ch=.015+(stars(c2)-1)*.006+(c2.f?.01:0)+(buffOn('sorte')?.02:0);if(Math.random()<ch){c2.gi=1;var nm=CROPS[c2.c].n,p=kxy(novos[i]);SFX.up();toast('Uma '+nm.toLowerCase()+' GIGANTE nasceu na horta! Vai dar trabalho para arrancar.',4200);tip('gigante','Colheita gigante! É rara. Toque nela para arrancar: depois leve na cabeça até a Feira da fazenda (paga 50% a mais) ou ao Armazém.',{w:[p[0]*TS+8,p[1]*TS-12]});evLog&&evLog('gigante');save();break}}}
function gigDraw(c,tx,ty,t){var im=gigSp(c.c);if(!im)return;var k=tx+','+ty,cx=tx*TS+8,by=ty*TS+15,dx=0,up=0;
 if(GPULL&&GPULL.k===k){var e=now()-GPULL.t0,p=Math.min(1,e/GPULL.d);dx=Math.sin(e/40)*(1.5+p*1.5);up=p>.85?(p-.85)/.15*8:p*3}else dx=Math.sin(t/500+tx)*.6;
 X.fillStyle='rgba(40,25,10,.35)';X.beginPath();X.ellipse(cx,by,12,3,0,0,7);X.fill();X.drawImage(im,Math.round(cx-15+dx),Math.round(by-28-up));
 if(!GPULL){var sp=(t/260|0)%4;X.fillStyle='#fff6b0';X.fillRect(cx-13+sp*7,by-30,1,3);X.fillRect(cx-14+sp*7,by-29,3,1)}}
function gigPuxar(k,c,wx,wy){if(GPULL)return;if(S.carry!=null){toast('Deixe o caixote no lugar antes: a planta gigante precisa das duas mãos.',3000);return}if(S.gcarry){toast('Você já está carregando uma planta gigante.');return}
 F.q=[];F.t=null;QEND=null;F.anim=null;F.pick=null;var p=kxy(k);F.dir=F.y<(p[1]+.5)*TS?'down':'up';if(Math.abs(F.x-(p[0]*TS+8))>6){F.dir='side';F.flip=F.x>p[0]*TS+8}
 GPULL={k:k,c:c,t0:now(),d:2800,x:wx,y:wy,n:0};F.hold=2.9;float(wx,wy-30,null,'Puxa!');beep(220,.08,'square',.05)}
function gigStep(){if(!GPULL)return;var g=GPULL,e=now()-g.t0;if(SCENE!=='fora'||VISIT){GPULL=null;return}
 var n=Math.floor(e/700);if(n>g.n&&e<g.d-200){g.n=n;float(g.x+(n%2?8:-8),g.y-30,null,['Puxa!','Ufff...','Vai!','Quase!'][n%4]);shake(.12);particles(g.x,g.y+6,'#8a5a2a',6);beep(200+n*30,.07,'square',.05)}
 if(e>=g.d){GPULL=null;var c=S.crops[g.k];if(!c)return;var cr=CROPS[c.c],q=gigQ(c);delete S.crops[g.k];S.till[g.k]=1;S.mast=S.mast||{};S.mast[c.c]=(S.mast[c.c]||0)+1;
  S.gcarry={k:c.c,q:q};S.gigN=(S.gigN||0)+1;shake(.5);particles(g.x,g.y,'#8a5a2a',16);particles(g.x,g.y-10,'#ffd23a',10);SFX.harvest();setTimeout(function(){SFX.up()},150);gain(cr.xp*4,0,g.x,g.y-20,ITEMS[c.c].ic);diaReg('gigante');
  toast('Arrancou a '+cr.n.toLowerCase()+' gigante! Vale '+q+' '+cr.n.toLowerCase()+'s. Leve até a Feira da fazenda (paga 50% a mais) ou ao Armazém.',4500);save()}}
function gigVender(){var g=S.gcarry;if(!g)return;var it=ITEMS[g.k],v=Math.round(it.p*g.q*1.5);S.coins+=v;S.gcarry=null;gain(6,0,FEIRA.x*TS+24,FEIRA.y*TS-30);SFX.coin();float(FEIRA.x*TS+24,FEIRA.y*TS-36,null,'+'+v+' moedas');particles(FEIRA.x*TS+24,FEIRA.y*TS-20,'#ffd23a',14);toast('A '+it.n.toLowerCase()+' gigante virou atração na feira e foi vendida por '+v+' moedas!',3800);hud();save()}
function gigGuardar(msg){var g=S.gcarry;if(!g)return;add(g.k,g.q);S.gcarry=null;beep(520,.06);hud();save();toast(msg||('Guardou a '+ITEMS[g.k].n.toLowerCase()+' gigante: +'+g.q+' no Armazém.'),3200)}
var _cxStGig=cxStTap;cxStTap=function(stt){if(S.gcarry&&typeof stt==='string'){if(stt==='feira'){enqueue(FEIRA.x+1,FEIRA.y+1,gigVender,8,4);return true}if(stt==='ship'||stt==='silo'||stt==='chest'){var o=STATIC.filter(function(s){return s.c===stt})[0];enqueue(Math.floor((o.x+o.w/2)/TS),Math.floor((o.y+o.h)/TS),function(){gigGuardar()},8,6);return true}if(stt.indexOf('cx_')===0){toast('Suas mãos estão ocupadas com a planta gigante. Leve até a Feira ou ao Armazém.',3000);return true}}return _cxStGig(stt)};
var _hvGig=harvest;harvest=function(k,c,wx,wy){if(c&&c.gi){gigPuxar(k,c,wx,wy);return}if(S.gcarry){toast('Guarde a planta gigante primeiro (Feira ou Armazém).',2600);return}return _hvGig.apply(this,arguments)};
var _xeGig=xEnter;xEnter=function(k,a){if(S.gcarry)gigGuardar('Você deixou a planta gigante no Armazém antes de sair.');GPULL=null;_xeGig(k,a)};
var _ehGig=enterHouse;enterHouse=function(){if(S.gcarry)gigGuardar('Você guardou a planta gigante no Armazém antes de entrar em casa.');GPULL=null;return _ehGig.apply(this,arguments)};
var _psGig=pestStep;pestStep=function(dt){_psGig(dt);gigRoll();gigStep()};
function gigCarryDraw(){if(!S.gcarry||DORME||F.swim)return;var im=gigSp(S.gcarry.k);if(!im)return;var yy=F.y-48-(MONT?6:0)+(F.moving?Math.abs(Math.sin(now()/90))*1.5:0);X.drawImage(im,Math.round(F.x-15),Math.round(yy))}
var _voGig=vidaObjs;vidaObjs=function(objs){_voGig(objs);if(SCENE==='fora'&&!VISIT&&S.gcarry)objs.push({b:F.y+.55,vida:gigCarryDraw})};

/* ---------- missões da semana extras (peixes, animais, máquinas...) ---------- */
function ehAnimal(k){for(var a in ANIMALS)if(ANIMALS[a].out===k)return true;for(var m in MACH){var r=MACH[m].r;for(var i=0;i<r.length;i++)if(r[i].out===k){for(var e in r[i].in)if(ehAnimal0(e))return true}}return false}
function ehAnimal0(k){for(var a in ANIMALS)if(ANIMALS[a].out===k)return true;return false}
function wkGerar(){var temA=(S.animals||[]).length>0,temM=(S.mach||[]).length>0,P=[
 ['pescar','Pesque {n} peixes',25,40,220,'p_carpa'],
 ['entpeixe','Entregue {n} peixes nos pedidos das lojas',5,9,320,'p_truta'],
 ['colher','Colha {n} plantas',120,180,200,'r_cenoura']];
 if(temA){P.push(['recolher','Recolha {n} produtos dos animais (ovos, leite, lã...)',30,50,260,'ovo']);P.push(['entanimal','Entregue {n} produtos de animais nos pedidos (ovos, leite, queijo...)',8,14,320,'leite'])}
 if(temM)P.push(['produzir','Faça {n} produtos nas máquinas',12,20,260,'suco']);
 P.sort(function(){return Math.random()-.5});var L=[],tem={};
 if(temA){var pa=P.filter(function(p){return p[0]==='recolher'||p[0]==='entanimal'})[0];L.push(pa);tem[pa[0]]=1}
 var pp=P.filter(function(p){return p[0]==='pescar'||p[0]==='entpeixe'})[0];L.push(pp);tem[pp[0]]=1;
 P.forEach(function(p){if(L.length<3&&!tem[p[0]]){L.push(p);tem[p[0]]=1}});
 return L.map(function(p){var n=p[2]+Math.floor(Math.random()*(p[3]-p[2]+1));return{k:p[0],t:p[1].replace('{n}',n),n:n,p:0,c:p[4]+n*4,xp:20+Math.round(n/2),ok:false,ic:A[p[5]]||ITEMS[p[5]]?(ITEMS[p[5]]?ITEMS[p[5]].ic:p[5]):'r_cenoura'}})}

/* ---------- pets usam o cantinho pet: comem, bebem, deitam na almofada e dormem na casinha ---------- */
function petItens(){var L=PL(),R=[];for(var i=0;i<L.length;i++){var c=CATK[L[i].k];if(!c||c.g!=='pets')continue;var tp=/Casinha/.test(c.n)?'casa':/Almofada/.test(c.n)?'cama':/Comedouro/.test(c.n)?'pote':null;if(tp)R.push({i:i,tp:tp,fw:c.fw||1})}return R}
function petUsado(i,o){var L=SCENE==='casa'?IPETS:petList();return L.some(function(q){return q!==o&&q._act&&q._act.i===i})}
function petAlvoDe(a){var p=PL()[a.i];if(!p)return false;var y1=(p.y+1)*TS;if(a.hh===undefined){var im=A[p.k]||(typeof xa!=='undefined'&&xa(p.k));a.hh=im?im.height:16}
 if(a.tp==='pote'){if(a.f===0){a.tx=p.x*TS-7;a.fr=true}else{a.tx=(p.x+a.fw)*TS+7;a.fr=false}a.ty=Math.min(y1-5,y1-a.hh+7)}
 else if(a.tp==='cama'){a.tx=(p.x+a.fw/2)*TS;a.ty=y1-4}else{a.tx=(p.x+.5)*TS;a.ty=y1+1}a.wx=(p.x+a.fw/2)*TS;a.wy=y1-a.hh+4;return true}
function petActStep(o,dt,night){var t=now(),a=o._act;
 if(a&&(a.ini>t+1000||(a.t0&&a.t0>t+1000))){a=o._act=null}
 if(!a){if(o.mv&&!night)return false;if(!o._nx||o._nx>t+600000)o._nx=t+rnd(4,10)*1000;if(t<o._nx)return false;o._nx=t+(night?3000:rnd(12,30)*1000);
  var its=petItens().filter(function(x){return!petUsado(x.i,o)});if(!its.length)return false;
  var dorme=night||isNight(),cand=its.filter(function(x){return dorme?x.tp!=='pote':true});if(!cand.length)return false;
  if(!dorme&&Math.random()<.35)return false;var it=cand[rnd(0,cand.length-1)];
  a=o._act={i:it.i,tp:it.tp,fw:it.fw,f:0,t0:0,ini:t,dur:it.tp==='pote'?3500:dorme?60000:rnd(9,18)*1000};if(!petAlvoDe(a)){o._act=null;return false}}
 if(!PL()[a.i]||!petAlvoDe(a)){o._act=null;return false}
 if(SCENE==='fora'&&!a.t0&&Math.hypot(F.x-o.x,F.y-o.y)>200&&!night){o._act=null;return false}
 if(!a.t0){var gx=a.tx,gy=a.ty;if(a.wp&&a.wp.length){gx=a.wp[0][0];gy=a.wp[0][1];if(Math.hypot(gx-o.x,gy-o.y)<1.5){a.wp.shift();return true}}var dx=gx-o.x,dy=gy-o.y,d=Math.hypot(dx,dy);if(d>1.2||(a.wp&&a.wp.length)){if(t-a.ini>15000){o._act=null;return false}o.mv=true;var sp=(d>50?60:30)*dt;o.x+=dx/d*Math.min(sp,d);o.y+=dy/d*Math.min(sp,d);o.fl=dx<0;return true}
  o.mv=false;o.x=a.tx;o.y=a.ty;a.t0=t;if(a.fr!==undefined){o._fr=a.fr;o._lx=o.x}return true}
 o.mv=false;if(a.fr!==undefined){o._fr=a.fr;o._lx=o.x}
 if(t-a.t0>a.dur){if(a.tp==='pote'&&a.f===0){a.f=1;a.t0=0;a.ini=t;var pq=PL()[a.i];if(pq){var yb=(pq.y+1)*TS+4;petAlvoDe(a);a.wp=[[o.x,yb],[a.tx,yb]]}return true}if(night&&a.tp!=='pote'){a.t0=t;return true}if(a.tp==='casa'){o.y=a.ty+3}o._act=null;o._nx=t+rnd(10,25)*1000;return false}
 return true}
function petActDraw(p,t){var a=p._act;if(!a||!a.t0)return null;var e=t-a.t0;
 if(a.tp==='casa'){zzz(a.wx+2,a.wy-6,t);return'oculto'}
 if(a.tp==='cama'){zzz(p.x+3,p.y-10,t);return'dorme'}
 if(a.tp==='pote'&&(e%600)<120){var bx=a.f===0?p.x+(p._fr?7:-7):p.x+(p._fr?7:-7);X.fillStyle=a.f===0?'#b07a3a':'#7fd0ff';X.fillRect(Math.round(bx+(Math.random()*4-2)),Math.round(p.y+2-Math.random()*3),1,1)}
 return'come'}
function zzz(x,y,t){X.font='bold 6px Montserrat,sans-serif';X.textAlign='center';for(var k=0;k<3;k++){var ph=((t/900)+k/3)%1;X.globalAlpha=Math.sin(ph*Math.PI)*.95;X.fillStyle='#fff';X.fillText(k%2?'z':'Z',x+ph*7+k,y-ph*12);}X.globalAlpha=1}

/* ---------- árvore frutífera: o jogador escolhe onde plantar ---------- */
var ARVMAX=24,TREEB={};CATK.__arv={k:'__arv',n:'Árvore frutífera',fw:1,fh:1,g:'_arv'};
function arvSlots(){if(TREE_SLOTS._b===undefined)TREE_SLOTS._b=TREE_SLOTS.length;TREE_SLOTS.length=TREE_SLOTS._b;var st=VISIT?VISIT.S:S;(st&&st.tsl||[]).forEach(function(p){TREE_SLOTS.push(p)});TREEB={};(st&&st.trees||[]).forEach(function(tr){var p=TREE_SLOTS[tr.s];if(p&&tr.s>=TREE_SLOTS._b)TREEB[p[0]+','+p[1]]=1})}
var _blArv=blocked;blocked=function(x,y){if(SCENE==='fora'&&TREEB[x+','+y])return true;return _blArv(x,y)};
var _cpArv=canPlace;canPlace=function(k,x,y,ig){if(SCENE==='fora'&&CATK[k]){var fc=foot({k:k,r:GHOST&&GHOST.k===k?GHOST.r:0});for(var cj=0;cj<fc.h;cj++)for(var ci=0;ci<fc.w;ci++)if(cxTile(x+ci,y-cj))return false}if(GHOST&&GHOST.k===k&&GHOST.r&&ROT[k]){var c=CATK[k],ow=c.fw,oh=c.fh;c.fw=1;c.fh=ow;var r=_cpArv(k,x,y,ig);c.fw=ow;c.fh=oh;return r}
 if(k==='__arv'){if(!_cpArv(k,x,y,ig))return false;if(TREEB[x+','+y]||TREEB[(x-1)+','+y]||TREEB[(x+1)+','+y])return false;for(var dx=-1;dx<=1;dx++){if(blocked(x+dx,y)&&dx!==0)continue}return true}return _cpArv(k,x,y,ig)};
function machSlotLivre(){var us={};S.mach.forEach(function(m){us[m.s]=1});for(var i=0;i<MACH_SLOTS.length;i++){if(us[i])continue;var sl=MACH_SLOTS[i],ok=true;for(var dy=-1;dy<=0&&ok;dy++)for(var dx=0;dx<=0;dx++){var o=OCC[(sl[0]+dx)+','+(sl[1]+dy)];if(o&&!o.flat)ok=false}if(ok)return i}return-1}
var _daArv=decoAct;decoAct=function(d){if(GHOST&&GHOST.k==='__arv'){
  if(d==='cancel'){GHOST=null;MODE=null;decoBar();toast('Plantio cancelado. Nenhuma moeda foi gasta.');return}
  if(d==='ok'){if(!canPlace('__arv',GHOST.x,GHOST.y,-1)){toast('Não dá para plantar aqui.');return}var Tr=TREES[GHOST.tk];if(S.coins<Tr.c){toast('Faltam moedas: a '+Tr.n.toLowerCase()+' custa '+Tr.c+'.');return}S.coins-=Tr.c;hud();S.tsl=S.tsl||[];S.tsl.push([GHOST.x,GHOST.y]);arvSlots();var si=TREE_SLOTS.length-1;S.trees.push({k:GHOST.tk,s:si,r:now()+Tr.t*1000});arvSlots();S.cut=S.cut||{};S.cut[GHOST.x+','+GHOST.y]=1;if(typeof rebuildNat==='function')rebuildNat();
   particles(GHOST.x*TS+8,GHOST.y*TS+12,'#8a5a2a',10);SFX.up();toast(Tr.n+' plantada!',2600);GHOST=null;MODE=null;decoBar();save();return}
  if(d==='flip'||d==='rot')return}
 return _daArv(d)};
var _btArv=boot;boot=function(){var r=_btArv.apply(this,arguments);try{arvSlots()}catch(e){}return r};
/* visitas: as árvores plantadas fora dos lugares fixos usam as posições do dono da fazenda visitada */
var _roArv=rebuildOcc;rebuildOcc=function(){try{arvSlots()}catch(e){}return _roArv.apply(this,arguments)};

/* ---------- espada: aparece no Armazém e na mina, com o golpe do pack ---------- */
var ESPN=['Espada de madeira','Espada de cobre','Espada de ferro','Espada de ouro','Espada de platina'],ESPI={},ESPF={};
function espLv(){return Math.max(0,Math.min(4,S.espada||0))}
function espadaLinha(){var l=espLv(),im=xa('espic'+l);return'<div class="fz-espl">'+(im?'<img src="'+im.toDataURL()+'" alt="">':'')+'<span><b>'+ESPN[l]+'</b><small>Força '+(l+1)+' · na mina, toque num bicho para atacar. Melhore na Ferraria do Gabriel.</small></span></div>'}
function espadaFx(at){if(!F.anim||F.anim.k!=='fsw'||F.anim.t>=F.anim.d)return;var l=espLv()+1,im=ESPI[l];if(!im){im=ESPI[l]=new Image();im.src=asrc('/assets/img/fz/av/esp'+l+'.png');return}if(!im.complete||!im.naturalWidth)return;
 var di=F.dir==='down'?0:F.dir==='up'?1:2,fi=di*10+Math.min(9,Math.floor(F.anim.t/F.anim.d*10)),ck=l+'_'+fi,c=ESPF[ck];if(!c){c=ESPF[ck]=document.createElement('canvas');c.width=32;c.height=32;c.getContext('2d').drawImage(im,fi*32,0,32,32,0,0,32,32)}at(c,F.x,F.y+7,F.flip)}
function espadaChip(){var b=$('fzEsp');if(!b){b=document.createElement('button');b.id='fzEsp';b.className='fz-espchip';b.onclick=function(){toast(ESPN[espLv()]+': toque num bicho da mina para atacar. Golpe força '+(espLv()+1)+'.',3200)};root.appendChild(b)}
 var on=SCENE==='mina'&&!VISIT;b.style.display=on?'':'none';if(on){var l=espLv();if(b._l!==l){var im=xa('espic'+l);b.innerHTML=(im?'<img src="'+im.toDataURL()+'" alt="">':'')+'<span>'+ESPN[l]+'</span>';b._l=l}}}
var _hudEsp=hud;hud=function(){var r=_hudEsp.apply(this,arguments);try{espadaChip()}catch(e){}return r};
var _xeEsp=xEnter;xEnter=function(k,a){_xeEsp(k,a);try{espadaChip();if(k==='mina')tip('espada','Na mina você usa a '+ESPN[espLv()].toLowerCase()+': toque num bicho para atacar. Para golpes mais fortes, melhore a espada na Ferraria do Gabriel.')}catch(e){}};
var _xxEsp=xExit;xExit=function(){var r=_xxEsp.apply(this,arguments);try{espadaChip()}catch(e){}return r};

/* ---------- progressão mais lenta: plantas liberam 1 por nível e crescem mais devagar depois do milho ---------- */
var CNEW={cenoura:[1],morango:[1],batata:[2],trigo:[3],cebola:[4],tomate:[5],repolho:[6],milho:[7],
 pimentao:[8,3600,92,19],beterraba:[9,5400,118,23],couveflor:[10,7200,150,27],pepino:[11,9000,185,31],brocolis:[12,10800,220,35],berinjela:[13,14400,265,40],
 abobora:[14,18000,330,47],girassol:[15,21600,370,51],mirtilo:[16,28800,430,58],uva:[17,36000,510,66],melancia:[18,43200,620,77],abacaxi:[19,57600,820,96],mandioquinha:[20,86400,1350,140]};
var COLD={};for(var _ck in CROPS)COLD[_ck]=CROPS[_ck].lv;
for(var _ck2 in CNEW){var _v=CNEW[_ck2],_c=CROPS[_ck2];if(!_c)continue;if(_v[1]){_c.t=_v[1];_c.p=_v[2];_c.xp=_v[3]}}
function cropsNivel(){if(!S)return;if(!S.cmig){S.cmig=1;S.cunl={};for(var k in COLD)if(COLD[k]<=(S.lv||1))S.cunl[k]=1}
 for(var k2 in CNEW){if(!CROPS[k2])continue;CROPS[k2].lv=(S.cunl&&S.cunl[k2])?Math.min(COLD[k2],CNEW[k2][0]):CNEW[k2][0]}}
var _btCr=boot;boot=function(){try{cropsNivel()}catch(e){}var r=_btCr.apply(this,arguments);try{cropsNivel()}catch(e){}return r};
/* ---------- cerca da horta: impede o mato de nascer ---------- */
var CERCAC=900,CERCALV=4,CERCAQ=null;
function cercaLinha(){var tem=!!S.cercaH,l=CERCALV>S.lv,im=xa('cf_gate')||decoSprite({k:'dc177'},0,false);return card(im&&im.toDataURL?im.toDataURL():'','Cerca da horta',tem?'Instalada: o mato não nasce mais na plantação.':'Cerca em volta da horta: o mato para de nascer na plantação.',tem?'<em>Instalada</em>':l?'<em>Nível '+CERCALV+'</em>':'<button class="fz-btn sm" data-a="cercah" '+(S.coins<CERCAC?'disabled':'')+'>'+CERCAC+' moedas</button>')}
var _daCer=doAction;doAction=function(d){if(d.a==='cercah'){if(S.cercaH||S.coins<CERCAC||S.lv<CERCALV)return;S.coins-=CERCAC;S.cercaH=1;CERCV=null;CERCAB=null;var ftx=Math.floor(F.x/TS),fty=Math.floor((F.y-4)/TS);if(cercaBloq()[ftx+','+fty]){var sz_=fieldSize(),x0_=FIELD.x-1,gm_=x0_+2*Math.floor((FIELD.x+sz_[0]-x0_)/4);F.x=(gm_+1)*TS;F.y=(FIELD.y+sz_[1]+1)*TS+8;F.q=[];F.t=null;QEND=null}SFX.up();toast('Cerca da horta instalada! O mato não nasce mais na plantação. O que já nasceu, arranque com a mão.',4200);save();hud();renderPanel();return}return _daCer(d)};
/* cerca em moldura com as peças do pack: cantos, lados e portão (abre quando o fazendeiro chega perto) */
var CERCV=null;
function cercaGeo(){var sz=fieldSize(),x0=FIELD.x-1,x1=FIELD.x+sz[0],y0=FIELD.y-1,y1=FIELD.y+sz[1],gm=x0+2*Math.floor((x1-x0)/4);return{x0:x0,x1:x1,y0:y0,y1:y1,gm:gm,sig:sz.join('x')}}
function cercaFaixa(g,y,baixo){var w=(g.x1-g.x0+1)*TS,c=document.createElement('canvas');c.width=w;c.height=TS;var x=c.getContext('2d');
 for(var tx=g.x0;tx<=g.x1;tx++){if(baixo&&(tx===g.gm||tx===g.gm+1))continue;var k=tx===g.x0?(baixo?'cf_bl':'cf_tl'):tx===g.x1?(baixo?'cf_br':'cf_tr'):'cf_h',im=xa(k);if(im)x.drawImage(im,(tx-g.x0)*TS,0)}return c}
function cercaCache(){var g=cercaGeo();if(CERCV&&CERCV.sig===g.sig&&CERCV.ok)return CERCV;var ok=!!xa('cf_h');CERCV={sig:g.sig,g:g,ok:ok,top:ok?cercaFaixa(g,g.y0,false):null,bot:ok?cercaFaixa(g,g.y1,true):null};return CERCV}
var _voCer=vidaObjs;vidaObjs=function(objs){_voCer(objs);if(SCENE!=='fora'||!(VISIT?VISIT.S:S).cercaH)return;var C=cercaCache();if(!C.ok)return;var g=C.g;
 objs.push({b:(g.y0+1)*TS-2,vida:function(){X.drawImage(C.top,g.x0*TS,g.y0*TS)}});
 objs.push({b:(g.y1+1)*TS-2,vida:function(){X.drawImage(C.bot,g.x0*TS,g.y1*TS);var gx=(g.gm+1)*TS,gy=(g.y1+.5)*TS,perto=Math.abs(F.x-gx)<26&&Math.abs(F.y-gy)<30;if(perto){var a=xa('cf_g0'),b=xa('cf_g1');if(a)X.drawImage(a,g.gm*TS,g.y1*TS);if(b)X.drawImage(b,(g.gm+1)*TS,g.y1*TS)}else{var gt=xa('cf_gate');if(gt)X.drawImage(gt,g.gm*TS,g.y1*TS)}}});
 var L=xa('cf_l'),R=xa('cf_r');for(var y=g.y0+1;y<g.y1;y++)(function(yy){objs.push({b:(yy+1)*TS-2,vida:function(){if(L)X.drawImage(L,g.x0*TS,yy*TS);if(R)X.drawImage(R,g.x1*TS,yy*TS)}})})(y)};

/* ================= VAGAS NA HORTA: aspersor e espantalho cobrem a faixa inteira; ampliar a horta libera mais vagas ================= */
var VAGQ=null,VAGN=[1,1,2,2,3,3,4];
function vagas(){var sig=S.size;if(VAGQ&&VAGQ.sig===sig)return VAGQ.L;var sz=fieldSize(),n=VAGN[S.size]||1,bw=Math.ceil(sz[0]/n),ym=FIELD.y+Math.floor(sz[1]/2),L=[];
 for(var b=0;b<n;b++){var x0=FIELD.x+b*bw,x1=Math.min(FIELD.x+sz[0]-1,x0+bw-1);if(x0>x1)break;var c=Math.floor((x0+x1)/2),c2=c+1<=x1?c+1:c-1;L.push({x:c,y:ym,t:'a',b:b,x0:x0,x1:x1});L.push({x:c2,y:ym,t:'e',b:b,x0:x0,x1:x1})}
 VAGQ={sig:sig,L:L,M:{}};L.forEach(function(v){VAGQ.M[v.x+','+v.y]=v});return L}
function vagaEm(x,y){vagas();return VAGQ.M[x+','+y]||null}
function espBanda(x,y){if(!inField(x,y))return false;var L=vagas();for(var i=0;i<L.length;i++){var v=L[i];if(v.t!=='e'||x<v.x0||x>v.x1)continue;if((S.place||[]).some(function(p){return p.x===v.x&&p.y===v.y&&CATK[p.k]&&CATK[p.k].scare}))return true}return false}
function vagaSig(){return S.size+':'+vagas().map(function(v){return v.x+','+v.y}).join(';')}
function vagasCheca(){if(VISIT||!S)return;var sg=vagaSig();if(!S.vagSig){S.vagSig=sg;vagasMigra(false);return}if(S.vagSig===sg)return;S.vagSig=sg;vagasMigra(true)}
function vagasMigra(msg){var n=0,mv=0,L=vagas(),livreA=L.filter(function(v){var k=v.x+','+v.y;return v.t==='a'&&!(S.spr&&S.spr[k])&&!S.crops[k]}),livreE=L.filter(function(v){var k=v.x+','+v.y;return v.t==='e'&&!S.crops[k]&&!(S.place||[]).some(function(p){return p.x===v.x&&p.y===v.y})});
 /* a horta mudou: leva cada aspersor e espantalho para um espaço novo livre; só volta para a mochila se não sobrar espaço */
 for(var k in(S.spr||{})){var p=k.split(','),v=vagaEm(+p[0],+p[1]);if(!v||v.t!=='a'){delete S.spr[k];var nv=livreA.shift();if(nv){var nk=nv.x+','+nv.y;S.spr[nk]=1;S.till[nk]=1;mv++}else{S.asp=(S.asp||0)+1;n++}}}
 for(var i=S.place.length-1;i>=0;i--){var pl=S.place[i],c=CATK[pl.k];if(c&&c.scare&&inFieldAll(pl.x,pl.y)){var v2=vagaEm(pl.x,pl.y);if(!v2||v2.t!=='e'){var ne=livreE.shift();if(ne){pl.x=ne.x;pl.y=ne.y;mv++}else{S.place.splice(i,1);S.dinv[pl.k]=(S.dinv[pl.k]||0)+1;n++}}}}
 if(n||mv){rebuildOcc();adHud();try{aspHud()}catch(e){}save();if(n)toast(msg?'A horta mudou de tamanho e não sobrou espaço para todos: alguns aspersores e espantalhos voltaram para a mochila.':'Agora aspersor e espantalho têm espaço marcado dentro da horta. Os seus voltaram para a mochila.',4500);else if(msg)toast('A horta cresceu! Seus aspersores e espantalhos foram para os novos espaços marcados.',4000)}}
var _actVag=act;act=function(tx,ty,free){var v=vagaEm(tx,ty),k=key(tx,ty);if(v&&inField(tx,ty)&&!S.crops[k]){
  if(v.t==='a'){if(tool==='aspersor'||S.spr&&S.spr[k]){if(tool==='aspersor')sprTool(tx,ty);else toast('Aspersor: rega sozinho toda esta faixa da horta. Para tirar, use a ferramenta Aspersor nele.',3200);return}if(!free)toast('Espaço do aspersor: escolha a ferramenta Aspersor e toque aqui. Ele rega a faixa inteira da horta.',3400);return}
  var o=OCC[k];if(o&&!o.flat)return _actVag(tx,ty,free);if(!free)toast('Espaço do espantalho: compre um espantalho na Loja e coloque aqui pelo Decorar. Ele protege a faixa inteira dos passarinhos.',4000);return}
 if(tool==='aspersor'&&!(S.spr&&S.spr[k])){if(!free)toast('O aspersor vai no espaço marcado com uma gota dentro da horta.',3000);return}
 return _actVag(tx,ty,free)};
var _stVag=sprTool;sprTool=function(tx,ty){var v=vagaEm(tx,ty),k=key(tx,ty);if(!(S.spr&&S.spr[k])&&(!v||v.t!=='a')){toast('O aspersor vai no espaço marcado com uma gota dentro da horta.',3000);return}_stVag(tx,ty);if(S.spr&&S.spr[k])tip('aspvaga','Este aspersor rega a faixa inteira da horta, até com o jogo fechado. Ampliando a horta, aparecem mais espaços.')};
function vagaDraw(v,t){var x=v.x*TS,y=v.y*TS,k=v.x+','+v.y;if(S.crops[k])return;if(v.t==='a'&&S.spr&&S.spr[k])return;if(v.t==='e'){var o=OCC[k];if(o&&!o.flat)return}
 X.fillStyle='rgba(60,40,20,.28)';X.fillRect(x+2,y+3,12,11);X.fillStyle='#b9a68a';X.fillRect(x+2,y+2,12,10);X.fillStyle='#d8c8aa';X.fillRect(x+3,y+3,10,1);X.fillStyle='#8a7658';X.fillRect(x+2,y+11,12,1);
 var a=.55+.25*Math.sin(t/500+v.x);X.globalAlpha=a;if(v.t==='a'){X.fillStyle='#4aa8ff';X.fillRect(x+7,y+4,2,1);X.fillRect(x+6,y+5,4,2);X.fillRect(x+5,y+7,6,2);X.fillRect(x+6,y+9,4,1)}else{X.fillStyle='#c8902e';X.fillRect(x+5,y+5,6,1);X.fillRect(x+6,y+4,4,1);X.fillStyle='#8a5a2b';X.fillRect(x+7,y+6,2,4);X.fillRect(x+5,y+7,6,1)}X.globalAlpha=1}
function vagaArea(t){var show=tool==='aspersor'||(MODE==='place'&&GHOST&&CATK[GHOST.k]&&CATK[GHOST.k].scare);if(!show)return;var sz=fieldSize(),tp=tool==='aspersor'&&MODE!=='place'?'a':'e';vagas().forEach(function(v){if(v.t!==tp)return;var x=v.x0*TS,y=FIELD.y*TS,w=(v.x1-v.x0+1)*TS,h=sz[1]*TS;X.fillStyle=tp==='a'?'rgba(90,170,255,.12)':'rgba(255,220,90,.12)';X.fillRect(x,y,w,h);X.strokeStyle=tp==='a'?'rgba(90,170,255,.75)':'rgba(255,210,60,.8)';X.setLineDash([3,2]);X.lineWidth=1;X.strokeRect(x+.5,y+.5,w-1,h-1);X.setLineDash([])})}
var _voVag=vidaObjs;vidaObjs=function(objs){_voVag(objs);if(SCENE!=='fora'||VISIT)return;vagas().forEach(function(v){objs.push({b:v.y*TS+1,vida:function(t){vagaDraw(v,t)}})});objs.push({b:-1e6+1,vida:vagaArea})};
/* cerca da horta: o personagem só entra pelo portão */
var CERCAB=null;function cercaBloq(){var sz=fieldSize(),sig=sz.join('x');if(CERCAB&&CERCAB.sig===sig)return CERCAB.M;var M={},x0=FIELD.x-1,x1=FIELD.x+sz[0],y0=FIELD.y-1,y1=FIELD.y+sz[1],gm=x0+2*Math.floor((x1-x0)/4);
 for(var x=x0;x<=x1;x++){M[x+','+y0]=1;if(x!==gm&&x!==gm+1)M[x+','+y1]=1}for(var y=y0;y<=y1;y++){M[x0+','+y]=1;M[x1+','+y]=1}CERCAB={sig:sig,M:M};return M}
var _blCer=blocked;blocked=function(x,y){if(SCENE==='fora'&&S&&S.cercaH&&!VISIT&&cercaBloq()[x+','+y])return true;return _blCer(x,y)};
var _psVag=pestStep;pestStep=function(dt){_psVag(dt);if(!VISIT&&SCENE==='fora'){var t=now();if(!vagasCheca._t||t-vagasCheca._t>1500){vagasCheca._t=t;vagasCheca()}}};

/* caixotes: aviso quando tem colheita guardada */
function cxTotAll(){if(!S||!S.cx)return 0;var t=0;cxList().forEach(function(c){t+=cxTot(c)});return t}
function cxChip(){var b=$('fzCx');if(!b){b=document.createElement('button');b.id='fzCx';b.className='fz-cxchip';b.onclick=function(){var L=cxList(),bi=-1,bn=0;L.forEach(function(c,i){var t=cxTot(c);if(t>bn&&S.carry!==i){bn=t;bi=i}});if(bi<0)return;var sl=cxSl(bi);centerOn(sl[0]*TS+8,sl[1]*TS+8);cxStTap('cx_'+bi)};root.appendChild(b)}
 var n=(SCENE==='fora'&&!VISIT&&!DORME)?cxTotAll():0;b.style.display=n?'':'none';if(!n){b._n=0;return}
 if(b._n!==n){var L=cxList(),k=null,bn=0;L.forEach(function(c){var t=cxTot(c);if(t>bn){bn=t;k=cxTop(c)}});var im=k&&ITEMS[k]?aget(ITEMS[k].ic):null;
  b.innerHTML=(im&&im.toDataURL?'<img src="'+im.toDataURL()+'" alt="">':im&&im.src?'<img src="'+im.src+'" alt="">':'')+'<span>'+n+(n===1?' item':' itens')+' nos caixotes</span>';
  if(n>(b._n||0)){b.classList.remove('pulse');void b.offsetWidth;b.classList.add('pulse')}b._n=n}}
var _hudCx=hud;hud=function(){var r=_hudCx.apply(this,arguments);try{cxChip()}catch(e){}return r};
setInterval(function(){try{cxChip()}catch(e){}},1200);
var _cxObjsAv=cxObjs;cxObjs=function(objs){_cxObjsAv(objs);if(SCENE!=='fora'||VISIT||S.carry!=null)return;cxList().forEach(function(c,i){if(!cxTot(c))return;var sl=cxSl(i),x=sl[0]*TS,y=sl[1]*TS;objs.push({b:y+16,vida:function(t){var b=Math.abs(Math.sin(t/240+i))*3,cx_=x+8,cy=y-14-b;X.fillStyle='rgba(0,0,0,.35)';X.beginPath();X.moveTo(cx_-5,cy+1);X.lineTo(cx_+5,cy+1);X.lineTo(cx_,cy+7);X.closePath();X.fill();X.fillStyle=cxTot(c)>=CXCAP?'#ff8a3a':'#ffd23a';X.beginPath();X.moveTo(cx_-5,cy);X.lineTo(cx_+5,cy);X.lineTo(cx_,cy+6);X.closePath();X.fill()}})})};

/* decorar: colocar vários seguidos (o mesmo item fica na mão) */
var _daMulti=decoAct;decoAct=function(d){
 if(d==='ok'&&GHOST&&!GHOST.mv&&GHOST.k&&GHOST.k.charAt(0)!=='_'&&CATK[GHOST.k]){var k=GHOST.k,c=CATK[k],g={x:GHOST.x,y:GHOST.y,fl:GHOST.fl,r:GHOST.r},comprou=false;
  if(!(S.dinv[k]>0)){if(!canPlace(k,g.x,g.y,-1)){toast('Não dá para colocar aqui.');return}if(S.coins<c.c||S.lv<(c.lv||1)){toast('Faltam moedas para outra '+c.n.toLowerCase()+'.');return}S.coins-=c.c;S.dinv[k]=1;comprou=true;SFX.coin();gain(Math.max(1,Math.round((c.c0||c.c)/80)),0)}
  var n0=PL().length;_daMulti('ok');
  if(PL().length>n0&&MODE===null&&!c.txt){var fo=foot({k:k,r:g.r});MODE='place';GHOST={k:k,x:g.x+fo.w,y:g.y,fl:g.fl,r:g.r,mv:null,multi:1};decoBar()}
  else if(comprou&&PL().length===n0){S.coins+=c.c;S.dinv[k]--;if(!S.dinv[k])delete S.dinv[k];hud()}
  return}
 return _daMulti.apply(this,arguments)};
var _dbMulti=decoBar;decoBar=function(){_dbMulti.apply(this,arguments);if(MODE!=='place'||!GHOST||!GHOST.multi)return;var b=$('fzDeco');if(!b)return;var k=GHOST.k,c=CATK[k],ok=b.querySelector('[data-d="ok"]'),cn=b.querySelector('[data-d="cancel"]');
 if(ok&&!(S.dinv[k]>0))ok.textContent='Colocar · '+c.c+' moedas';else if(ok&&S.dinv[k]>0)ok.textContent='Colocar ('+S.dinv[k]+')';if(cn)cn.textContent='Pronto'};

/* cercas que se ligam sozinhas e portões que abrem quando você chega perto */
var FENF={x_fcb:'b',x_fcp:'p',x_fcm:'m',x_fcf:'f'},GATEF={x_fgb:'b',x_fgp:'p',x_fgm:'m',x_fgf:'f'},FENT={};
(function(){var velhas={dc177:1,dc180:1,dc181:1,dc182:1,fH:1,fP:1};for(var i=CATL.length-1;i>=0;i--)if(velhas[CATL[i].k])CATL.splice(i,1);
 var pos=-1;for(i=0;i<CATL.length;i++)if(CATL[i].g==='cercas'){pos=i;break}
 var N=[{k:'x_fcm',n:'Cerca de madeira',g:'cercas',c:10,lv:1},{k:'x_fcb',n:'Cerca branca',g:'cercas',c:15,lv:1},{k:'x_fcp',n:'Cerca de pedra',g:'cercas',c:25,lv:2},{k:'x_fcf',n:'Cerca de ferro',g:'cercas',c:35,lv:5},
  {k:'x_fgm',n:'Porteira de madeira',g:'cercas',c:50,lv:1,fw:3},{k:'x_fgb',n:'Portãozinho branco',g:'cercas',c:40,lv:1,fw:2},{k:'x_fgp',n:'Portão de pedra',g:'cercas',c:60,lv:2},{k:'x_fgf',n:'Portão de ferro',g:'cercas',c:80,lv:5}];
 N.forEach(function(c,j){if(!CATK[c.k]){CATK[c.k]=c;if(pos>=0)CATL.splice(pos+j,0,c);else CATL.push(c)}})})();
function fenRebuild(){FENT={};PL().forEach(function(p,i){var f=FENF[p.k],g=GATEF[p.k];if(!f&&!g)return;var w=(CATK[p.k].fw||1);for(var x=0;x<w;x++)FENT[(p.x+x)+','+p.y]={f:f||g,g:!!g,i:i}})}
var _roFen=rebuildOcc;rebuildOcc=function(){_roFen.apply(this,arguments);try{fenRebuild()}catch(e){}};
function fenMask(f,x,y){function c(a,b){var e=FENT[a+','+b];return e&&e.f===f}return(c(x,y-1)?1:0)|(c(x+1,y)?2:0)|(c(x,y+1)?4:0)|(c(x-1,y)?8:0)}
function fenAberto(p){var w=CATK[p.k].fw||1,cx=(p.x+w/2)*TS,cy=p.y*TS+8,r=TS*1.7+w*4;if(Math.abs(F.x-cx)<r&&Math.abs(F.y-4-cy)<TS*1.6)return true;var ps=(VISIT?[]:S.pets||[]);for(var i=0;i<ps.length;i++){var q=ps[i];if(q.x!=null&&Math.abs(q.x-cx)<r-6&&Math.abs(q.y-cy)<TS*1.2)return true}return false}
var _dsFen=decoSprite;decoSprite=function(p,t,night){var f=FENF[p.k],g=GATEF[p.k];
 if(f){var x=p.x,y=p.y;if(x==null&&GHOST&&GHOST.k===p.k){x=GHOST.x;y=GHOST.y}if(x==null)return xa('fc'+f)||_dsFen.apply(this,arguments);var m=fenMask(f,x,y);if(p.x==null){m|=0}return xa('fc'+f+'_'+m)||xa('fc'+f)}
 if(g){if(p.x==null)return xa('fg'+g);return(fenAberto(p)?xa('fg'+g+'_o'):null)||xa('fg'+g)}
 return _dsFen.apply(this,arguments)};
var _blkFen=blocked;blocked=function(x,y){var k=x+','+y,e=FENT[k];if(e&&e.g&&SCENE==='fora'){var sv=OCC[k];delete OCC[k];var r=_blkFen(x,y);OCC[k]=sv;return r}return _blkFen(x,y)};
var _dbFen=decoBar;decoBar=function(){_dbFen.apply(this,arguments);if(MODE==='place'&&GHOST&&(FENF[GHOST.k]||GATEF[GHOST.k])){GHOST.fl=0;var b=$('fzDeco'),fb=b&&b.querySelector('[data-d="flip"]'),rb=b&&b.querySelector('[data-d="rot"]');if(fb)fb.remove();if(rb)rb.remove()}};
function fenMigra(){if(!S||S.fenv)return;S.fenv=1;var MAP={dc177:['x_fcb',2],dc180:['x_fcb',3],dc181:['x_fcp',2],fH:['x_fcm',1],fP:['x_fcm',1]},L=S.place||[],out=[],ocup={},mudou=false;
 L.forEach(function(p){var fo=foot(p);for(var j=0;j<fo.h;j++)for(var x=0;x<fo.w;x++)ocup[(p.x+x)+','+(p.y-j)]=1});
 L.forEach(function(p){var m=MAP[p.k];if(m){mudou=true;var vert=!!(p.r&&ROT[p.k]);for(var i=0;i<m[1];i++)out.push({k:m[0],x:vert?p.x:p.x+i,y:vert?p.y-i:p.y,fl:0});return}
  if(p.k==='dc182'){mudou=true;if(!ocup[(p.x+1)+','+p.y]){out.push({k:'x_fgb',x:p.x,y:p.y,fl:0});ocup[(p.x+1)+','+p.y]=1}else if(!ocup[(p.x-1)+','+p.y]){out.push({k:'x_fgb',x:p.x-1,y:p.y,fl:0});ocup[(p.x-1)+','+p.y]=1}else out.push({k:'x_fcb',x:p.x,y:p.y,fl:0});return}
  out.push(p)});
 if(mudou)S.place=out;var D=S.dinv||{},DM={dc177:['x_fcb',2],dc180:['x_fcb',3],dc181:['x_fcp',2],dc182:['x_fgb',1],fH:['x_fcm',1],fP:['x_fcm',1]};for(var k in DM)if(D[k]){D[DM[k][0]]=(D[DM[k][0]]||0)+D[k]*DM[k][1];delete D[k];mudou=true}
 if(mudou){rebuildOcc();save()}}
var _btFen=boot;boot=function(){var r=_btFen.apply(this,arguments);try{fenMigra();fenRebuild()}catch(e){}return r};

/* combate: você bate primeiro. De perto ataca na hora; de longe vai até o bicho e ataca assim que chega ao alcance */
var MALVO=null,MALC=0;
function minaGolpe(e){if(!e||e.st==='d')return;var t=now();if(t-MALC<330)return;MALC=t;F.q=[];F.t=null;QEND=null;minaAtaca(e);XS.inv=Math.max(XS.inv||0,.55);if(e.st!=='d'){e.vx*=1.6;e.vy*=1.6;e.stun=.45}}
var _xtCb=xTap;xTap=function(w){if(SCENE==='mina'&&XS&&XS.en){for(var i=0;i<XS.en.length;i++){var e=XS.en[i];if(e.st!=='d'&&Math.abs(w.x-e.x)<13&&Math.abs(w.y-(e.y-4))<14){var d=Math.hypot(F.x-e.x,F.y-e.y);if(d<30){MALVO=null;minaGolpe(e)}else{MALVO=e;enqueue(Math.floor(e.x/TS),Math.floor(e.y/TS),null)}return true}}}MALVO=null;return _xtCb.apply(this,arguments)};
var _msCb=minaStep;minaStep=function(dt){if(XS&&XS.en)XS.en.forEach(function(e){if(e.stun>0){e.stun-=dt;e._sx=e.x;e._sy=e.y}});var r=_msCb.apply(this,arguments);
 if(XS&&XS.en)XS.en.forEach(function(e){if(e.stun>0&&e._sx!=null){var nx=e.x,ny=e.y;e.x=e._sx+(nx-e._sx)*.25+e.vx*dt*.6;e.y=e._sy+(ny-e._sy)*.25+e.vy*dt*.6;if(blocked(Math.floor(e.x/TS),Math.floor((e.y-4)/TS))){e.x=e._sx;e.y=e._sy}}});
 if(MALVO){if(MALVO.st==='d'||XS.en.indexOf(MALVO)<0)MALVO=null;else{if(Math.hypot(F.x-MALVO.x,F.y-MALVO.y)<28){var e=MALVO;MALVO=null;minaGolpe(e)}else if(!F.q.length&&!F.t){enqueue(Math.floor(MALVO.x/TS),Math.floor(MALVO.y/TS),null)}}}
 return r};
/* ================= RARIDADE: nomes e cores ================= */
var RARN=['Comum','Incomum','Rara','Épica','Lendária'],RARC=['#8a8a8a','#3fae4a','#3a7ad8','#9a4ad8','#e8a018'];
function rarTag(r){return'<b style="color:'+RARC[r||0]+'">'+RARN[r||0]+'</b>'}
function rarCruza(a,b){var mx=Math.max(a,b),mn=Math.min(a,b),r=Math.random(),p1=a===b?.25:.16,p2=.03,res;if(r<p2)res=mx+2;else if(r<p2+p1)res=mx+1;else if(r<p2+p1+.42)res=mx;else res=mn;return Math.max(0,Math.min(4,res))}
function rarSorteio(){var r=Math.random();return r<.02?2:r<.15?1:0}

/* ================= BICHOS DO CURRAL: espécies raras, cruzamento e venda ================= */
var ESPEC={galinha:['Galinha caipira','Galinha carijó','Galinha índio gigante',"Galinha-d'angola",'Galinha dos ovos de ouro'],pato:['Pato doméstico','Pato-de-pequim','Pato-mandarim','Pato-real','Pato dourado'],ovelha:['Ovelha Santa Inês','Ovelha Dorper','Ovelha Merino','Ovelha Suffolk','Ovelha de lã dourada'],vaca:['Vaca mestiça','Vaca Gir','Vaca Girolando','Vaca Holandesa','Vaca dourada'],cabra:['Cabra sem raça','Cabra Saanen','Cabra Boer','Cabra Anglo-nubiana','Cabra dourada'],porco:['Porco caipira','Porco Piau','Porco Duroc','Porco Pietrain','Porco dourado']};
function anEsp(a){var L=ESPEC[a.k];return L?L[a.ra||0]:ANIMALS[a.k].n}
function anPreco(a){var b=(ANIMALS[a.k].c0||ANIMALS[a.k].c)*[.5,.8,1.4,2.6,5][a.ra||0];return Math.round(a.bb?b*.4:b)}
function anRarDraw(a,r,t){var c=RARC[a.ra],x=Math.round(a.x),y=Math.round(r.y-3+Math.sin(t/260+a.ph)*1);X.fillStyle='rgba(0,0,0,.35)';X.fillRect(x-1,y,3,3);X.fillStyle=c;X.fillRect(x-1,y-1,3,3);X.fillRect(x,y-2,1,5);X.fillRect(x-2,y,5,1);if(a.ra>=3&&Math.random()<.04)parts.push({x:a.x+(Math.random()-.5)*12,y:a.y-8-Math.random()*8,vx:0,vy:-10,c:a.ra===4?'#ffe27a':'#d0b0ff',a:.8})}
/* compra: chance pequena de vir raro */
var _vaR=vidaAct;
var _daR=doAction;doAction=function(d){var n0=S.animals.length;var r=_daR.apply(this,arguments);if(d&&d.a==='animal'&&S.animals.length>n0){var an=S.animals[S.animals.length-1];an.ra=rarSorteio();if(an.ra)toast('Que sorte! Veio uma '+anEsp(an).toLowerCase()+' ('+RARN[an.ra]+').',3500)}return r};
/* cria: o filhote herda a raridade dos pais, com chance de vir melhor */
var _acR=anCruzar;anCruzar=function(k){if(anPodeCruzar(k)){_acR(k);return}var ad=S.animals.filter(function(a){return a.k===k&&!a.bb}).sort(function(x,y){return(y.ra||0)-(x.ra||0)}),pa=ad[0],pb=ad[1],n0=S.animals.length;_acR(k);if(S.animals.length>n0){var f=S.animals[S.animals.length-1],ra=rarCruza(pa.ra||0,pb.ra||0);f.ra=ra;if(pa)f.v=pa.v||0;var up=ra>Math.max(pa.ra||0,pb.ra||0);setTimeout(function(){toast((up?'Uau! ':'')+'O filhote é '+anEsp(f).toLowerCase()+' · '+RARN[ra]+'.',4200);if(up){confetti&&confetti();SFX.up()}},900);save()}};
/* produção extra dos raros */
var _atR=animalTap;animalTap=function(a){var D=ANIMALS[a.k],pronto=!a.bb&&a.r&&now()>=a.r;_atR(a);if(pronto&&a.ra>0&&!a.r){var ch=[0,.25,.5,.8,1][a.ra],ex=(Math.random()<ch?1:0)+(a.ra===4&&Math.random()<.5?1:0);if(ex){add(D.out,ex);float(a.x,a.y-22,null,'+'+ex+' '+RARN[a.ra].toLowerCase());save()}}};
var _asR=animStatus;animStatus=function(a){var s=_asR(a);return[s[0],s[1]+' · '+anEsp(a)+' ('+RARN[a.ra||0]+')']};
/* painel do cercado: vender e cruzar escolhendo o melhor casal */
var ANSELL=-1;
var _rpR=renderPen;renderPen=function(){var h=_rpR();h=h.replace(/<button class="fz-btn sm ghost" data-a="anedit" data-i="(\d+)">Nome e visual<\/button>/g,function(m,i){var a=S.animals[+i];if(!a)return m;var pr=anPreco(a);return m+(ANSELL===+i?'<button class="fz-btn sm" data-a="ansellok" data-i="'+i+'" style="background:#c0503a">Confirmar · '+pr+'</button>':'<button class="fz-btn sm ghost" data-a="ansell" data-i="'+i+'">Vender · '+pr+'</button>')});
 var k=curPen;if(penState(k)==='ok'&&ESPEC[k])h+='<div class="fz-hc" style="margin-top:10px"><b>✨ Espécies de '+ANIMALS[k].n.toLowerCase()+'</b><p>'+ESPEC[k].map(function(n,r){return'<span style="color:'+RARC[r]+';font-weight:700">'+n+'</span> · '+RARN[r]}).join('<br>')+'</p><p class="fz-small">Na cria, o filhote puxa o melhor dos pais e pode nascer de uma espécie mais rara. Os raros dão mais produto e valem mais na venda.</p></div>';return h};
vidaAct=function(d){if(d.a==='ansell'){ANSELL=+d.i;renderPanel();return true}
 if(d.a==='ansellok'){var a=S.animals[+d.i];ANSELL=-1;if(a){var pr=anPreco(a);S.animals.splice(+d.i,1);S.coins+=pr;SFX.coin();toast(anEsp(a)+' vendida por '+pr+' moedas.',3000);if(typeof rebuildPens==='function')rebuildPens();save();hud()}renderPanel();return true}
 if(typeof d.a==='string'&&d.a.indexOf('ap')===0&&apAct(d))return true;
 return _vaR(d)};

/* ================= APICULTURA ================= */
(function(){var N={meljatai:['Mel de jataí',220,'#d8a02a','#ffe08a'],melmandacaia:['Mel de mandaçaia',300,'#c87a1a','#f0b04a'],melurucu:['Mel de uruçu',420,'#a8581a','#e0903a'],geleiareal:['Geleia real',900,'#efe6c0','#ffffff']};
 for(var k in N)(function(k,d){if(ITEMS[k])return;SP['i_'+k]=mk(16,16,function(x){rc(x,4,4,8,11,d[2]);rc(x,4,4,8,2,d[3]);rc(x,3,3,1,12,C.o);rc(x,12,3,1,12,C.o);rc(x,4,15,8,1,C.o);rc(x,4,2,8,2,'#c8b090');rc(x,4,2,8,1,C.o);rc(x,6,8,4,3,'#fff')});ITEMS[k]={n:d[0],p:d[1],ic:'i_'+k}})(k,N[k]);
 if(!CATK.x_api){var c={k:'x_api',n:'Colmeia',g:'fazenda',c:250,lv:4};CATK.x_api=c;CATL.push(c)}})();
var BEES=[{n:'Abelha europeia',t:7200,out:'mel',q:1,pol:.04,pr:150,c:300,lv:4},{n:'Abelha jataí',t:7200,out:'meljatai',q:1,pol:.05,pr:420,c:900,lv:8},{n:'Abelha mandaçaia',t:9000,out:'melmandacaia',q:2,pol:.07,pr:950},{n:'Abelha uruçu',t:10800,out:'melurucu',q:2,pol:.09,pr:2100},{n:'Abelha dourada',t:14400,out:'melurucu',q:3,pol:.12,pr:5200,extra:'geleiareal'}];
var APCR=600,APCD=6*3600*1000,APX=-1,APSEL=-1,APVQ=-1;
function apHives(){return(S.place||[]).filter(function(p){return p.k==='x_api'})}
function apFrac(p){if(!p.ab)return 0;return Math.max(0,Math.min(1,(now()-p.ab.t)/(BEES[p.ab.e].t*1000)))}
var APOL={t:0,v:0};function apiPol(){var t=now();if(t-APOL.t<1500)return APOL.v;APOL.t=t;var v=0;apHives().forEach(function(p){if(p.ab)v+=BEES[p.ab.e].pol});APOL.v=Math.min(.3,v);return APOL.v}
var _dsApi=decoSprite;decoSprite=function(p,t,night){if(p.k==='x_api'){if(!p.ab||p.x==null)return xa('bh0');var f=apFrac(p);return xa('bh'+(f>=1?(Math.floor(t/300)%2?6:5):1+Math.floor(f*4)))}return _dsApi.apply(this,arguments)};
var _vtApi=vidaTap;vidaTap=function(w){if(SCENE==='fora'&&!VISIT&&!MODE){var pi=placedHit(w);if(pi>=0&&S.place[pi]&&S.place[pi].k==='x_api'){var p=S.place[pi];enqueue(p.x,p.y+1,function(){APX=S.place.indexOf(p);APSEL=-1;openPanel('api')},8,6);return true}}return _vtApi.apply(this,arguments)};
function apColher(p){if(!p.ab)return 0;var B=BEES[p.ab.e];if(apFrac(p)<1)return 0;add(B.out,B.q);if(B.extra&&Math.random()<.35)add(B.extra,1);if(Math.random()<.25)add(ITEMS.fd_wax?'fd_wax':'mel',1);p.ab.t=now();gain(4+p.ab.e*2,0,p.x*TS+8,p.y*TS-12,ITEMS[B.out].ic);SFX.harvest();return B.q}
var _rpApi=renderPanel;renderPanel=function(){if(panel!=='api')return _rpApi.apply(this,arguments);var T=$('fzPTitle'),B=$('fzBody'),p=S.place[APX];if(!p||p.k!=='x_api'){closePanel();return}T.textContent='Colmeia';S.api=S.api||{q:[]};var h='';
 if(p.ab){var b=BEES[p.ab.e],f=apFrac(p),cd=(p.ab.cz||0)-now();h+='<div class="fz-hc ok"><b><img src="'+ic('x_beeic')+'" alt="" style="width:18px;vertical-align:-4px;image-rendering:pixelated"> '+b.n+' · '+rarTag(p.ab.e)+'</b><p>Produz '+b.q+' '+ITEMS[b.out].n.toLowerCase()+' a cada '+fmt(b.t)+(b.extra?' e às vezes geleia real':'')+'. Ajuda a horta: as plantas crescem '+Math.round(b.pol*100)+'% mais rápido e dão colheita extra de vez em quando.</p>'+
  '<div class="fz-bar" style="height:8px;background:#e8d8b0;border-radius:4px;overflow:hidden;margin:6px 0"><i style="display:block;height:100%;width:'+Math.round(f*100)+'%;background:#e8a018"></i></div>'+
  (f>=1?'<button class="fz-btn sm" data-a="apcol">Colher o mel</button>':'<p class="fz-small">Mel pronto em '+fmt((1-f)*b.t)+'.</p>')+'</div>';
  var outras=apHives().filter(function(q){return q!==p&&q.ab});
  h+='<div class="fz-hc" style="margin-top:10px"><b>💞 Cruzar rainhas</b><p>Junte esta rainha com a de outra colmeia para nascer uma rainha nova. Ela puxa o melhor das duas e pode vir de uma espécie mais rara. Cada rainha descansa '+fmt(APCD/1000)+' depois.</p>';
  if(cd>0)h+='<p class="fz-small">Esta rainha descansa por mais '+fmt(cd/1000)+'.</p>';else if(!outras.length)h+='<p class="fz-small">Coloque outra colmeia com rainha para cruzar.</p>';else{h+='<div class="fz-sws">';outras.forEach(function(q){var i=S.place.indexOf(q),ok=!((q.ab.cz||0)>now());h+='<button class="fz-btn sm'+(ok?'':' ghost')+'" data-a="apcruza" data-i="'+i+'" '+(ok&&S.coins>=APCR?'':'disabled')+' style="margin:3px">'+BEES[q.ab.e].n+' · '+RARN[q.ab.e]+(ok?' · '+APCR:' (descansando)')+'</button>'});h+='</div>'}
  h+='</div><button class="fz-btn ghost wide" data-a="apret" style="margin-top:8px">Tirar a rainha (vai para as reservas)</button>'}
 else h+='<p class="fz-p">Colmeia vazia. Coloque uma rainha para as abelhas começarem a fazer mel e ajudar a horta.</p>';
 var Q=S.api.q;h+='<p class="fz-p" style="margin-top:12px"><b>Rainhas guardadas</b></p>';if(!Q.length)h+='<p class="fz-small">Nenhuma. Compre abaixo ou consiga cruzando.</p>';else{h+='<ul class="fz-list">';Q.forEach(function(r,i){var b=BEES[r.e];h+=line(ic('x_beeic'),b.n,rarTag(r.e)+' · vende por '+b.pr,'<span class="fz-bb">'+(!p.ab?'<button class="fz-btn sm" data-a="apput" data-i="'+i+'">Colocar aqui</button>':'')+(APVQ===i?'<button class="fz-btn sm" data-a="apvok" data-i="'+i+'" style="background:#c0503a">Confirmar · '+b.pr+'</button>':'<button class="fz-btn sm ghost" data-a="apv" data-i="'+i+'">Vender</button>')+'</span>')});h+='</ul>'}
 h+='<p class="fz-p" style="margin-top:12px"><b>Comprar rainha</b></p><ul class="fz-list">';[0,1].forEach(function(e){var b=BEES[e],l=S.lv<b.lv;h+=line(ic('x_beeic'),b.n,rarTag(e)+' · '+ITEMS[b.out].n,l?'<em>Nível '+b.lv+'</em>':'<button class="fz-btn sm" data-a="apbuy" data-e="'+e+'" '+(S.coins<b.c?'disabled':'')+'>'+b.c+' moedas</button>')});h+='</ul><p class="fz-small">As espécies Rara, Épica e Lendária só nascem cruzando: '+BEES.slice(2).map(function(b,i){return'<span style="color:'+RARC[i+2]+';font-weight:700">'+b.n+'</span>'}).join(', ')+'.</p>';
 B.innerHTML=h;$('fzPCoins').textContent=fmtMoeda(S.coins);B.querySelectorAll('[data-a]').forEach(function(b){b.onclick=function(){doAction(b.dataset)}})};
function apAct(d){var p=S.place[APX];S.api=S.api||{q:[]};var Q=S.api.q;
 if(d.a==='apcol'){if(p&&apColher(p)){save();hud()}renderPanel();return true}
 if(d.a==='apbuy'){var b=BEES[+d.e];if(S.coins<b.c||S.lv<b.lv)return true;S.coins-=b.c;if(p&&!p.ab){p.ab={e:+d.e,t:now()};toast(b.n+' chegou na colmeia!',3000)}else{Q.push({e:+d.e});toast('Rainha guardada nas reservas.')}SFX.up();save();hud();renderPanel();return true}
 if(d.a==='apput'){var r=Q[+d.i];if(r&&p&&!p.ab){Q.splice(+d.i,1);p.ab={e:r.e,t:now()};SFX.plant();save()}renderPanel();return true}
 if(d.a==='apret'){if(p&&p.ab){Q.push({e:p.ab.e});delete p.ab;save()}renderPanel();return true}
 if(d.a==='apv'){APVQ=+d.i;renderPanel();return true}
 if(d.a==='apvok'){var r2=Q[+d.i];APVQ=-1;if(r2){Q.splice(+d.i,1);S.coins+=BEES[r2.e].pr;SFX.coin();toast(BEES[r2.e].n+' vendida por '+BEES[r2.e].pr+' moedas.');save();hud()}renderPanel();return true}
 if(d.a==='apcruza'){var o=S.place[+d.i];if(!p||!p.ab||!o||!o.ab||S.coins<APCR)return true;var t=now();if((p.ab.cz||0)>t||(o.ab.cz||0)>t)return true;S.coins-=APCR;var e=rarCruza(p.ab.e,o.ab.e),up=e>Math.max(p.ab.e,o.ab.e);p.ab.cz=t+APCD;o.ab.cz=t+APCD;Q.push({e:e});SFX.up();if(up&&confetti)confetti();toast((up?'Uau! ':'')+'Nasceu uma rainha: '+BEES[e].n+' · '+RARN[e]+'. Ela está nas reservas.',4500);gain(10+e*6,0);save();hud();renderPanel();return true}
 return false}
/* abelhas voando: em volta das colmeias e passeando pela horta */
var _cxApi=cxObjs;cxObjs=function(objs){_cxApi(objs);if(SCENE!=='fora')return;var H=(VISIT?VISIT.S.place||[]:S.place||[]).filter(function(p){return p.k==='x_api'&&p.ab});if(!H.length)return;var z=fieldSize();
 H.forEach(function(p,hi){var hx=p.x*TS+8,hy=p.y*TS-6,n=2+Math.min(3,p.ab.e);objs.push({b:p.y*TS+40,vida:function(t){for(var i=0;i<n;i++){var ph=t/900*(1+i*.17)+i*2.1+hi,toField=(i===0&&!isNight()),x,y;if(toField){var fx=(FIELD.x+((Math.sin(t/7000+hi)+1)/2)*z[0])*TS,fy=(FIELD.y+((Math.cos(t/9000+hi*1.7)+1)/2)*z[1])*TS,k=(Math.sin(t/5000+hi)+1)/2;x=hx+(fx-hx)*k+Math.cos(ph*3)*6;y=hy+(fy-hy)*k+Math.sin(ph*4)*4}else{x=hx+Math.cos(ph)*10+Math.cos(ph*2.3)*3;y=hy-6+Math.sin(ph*1.3)*6}var im=xa('bee'+(Math.floor(t/60+i)%4));if(im){X.save();if(Math.cos(ph)<0){X.translate(Math.round(x),0);X.scale(-1,1);X.drawImage(im,-6,Math.round(y-6),12,12)}else X.drawImage(im,Math.round(x-6),Math.round(y-6),12,12);X.restore()}}}})})};
/* a horta cresce mais rápido e às vezes rende mais com abelhas */
var _hvApi=harvest;harvest=function(k,c,wx,wy){var cc=c&&c.c;_hvApi.apply(this,arguments);var pl=apiPol();if(cc&&pl>0&&Math.random()<pl*1.5){cxAdd(cc,1);float(wx,wy-18,null,'+1 das abelhas')}};

/* ================= MINA: veios e carrinhos raros ================= */
(function(){var N={citrino:['Citrino',55,'cr_cobre'],topazio:['Topázio',85,'cr_ouro'],diamante:['Diamante',160,'cr_prata']};for(var k in N){MINS[k]=N[k];ITEMS[k]={n:N[k][0],p:N[k][1],ic:'x_'+N[k][2]}}})();
var PIDX={cobre:0,ferro:1,ouro:2,prata:3,ametista:4,rubi:5,esmeralda:6,safira:7,obsidiana:8,quartzo:9};
function minaLoot(){var td=today();if(!S.minaL||S.minaL.d!==td)S.minaL={d:td,k:{}};return S.minaL.k}
var _maR=minaAndar;minaAndar=function(n){_maR.apply(this,arguments);if(!XS)return;var D=FZ_M.mina,W=D[0],H=D[1],seed=(XS.seed^0x5bd1e995)>>>0,rr=function(){seed=(Math.imul(seed^(seed>>>15),2246822507)+0x9e3779b9)>>>0;return seed/4294967296},L=minaLoot();
 XS.deco=XS.deco.filter(function(d){if(/^pilha/.test(d.sp)){delete XB[d.x+','+d.y];return false}if(d.sp==='minecart2')d.sp='minecart';return true});
 var livre=function(){for(var i=0;i<40;i++){var x=2+Math.floor(rr()*(W-4)),y=5+Math.floor(rr()*(H-7));if(XB[x+','+y]||(x<6&&y<7))continue;if(XS.gob&&Math.abs(x-XS.gob.x)<3&&Math.abs(y-XS.gob.y)<2)continue;return[x,y]}return null};
 var pool=[['cobre',30],['ferro',n>=5?24:0],['prata',n>=10?16:0],['ouro',n>=15?12:0],['quartzo',n>=8?8:0],['ametista',n>=12?6:0],['esmeralda',n>=18?4:0],['rubi',n>=22?3:0],['safira',n>=22?3:0],['obsidiana',n>=28?2:0]].filter(function(p){return p[1]>0}),tot=pool.reduce(function(a,p){return a+p[1]},0),pick=function(){var r=rr()*tot;for(var i=0;i<pool.length;i++){r-=pool[i][1];if(r<=0)return pool[i][0]}return'cobre'};
 var pv=n>=4?Math.min(.5,.1+n*.012):0,nv=(rr()<pv?1:0)+(n>=20&&rr()<pv*.5?1:0);
 for(var v=0;v<nv;v++){var q=livre(),m=pick();if(!q)break;var key='v'+n+':'+q[0]+','+q[1];if(L[key])continue;XS.rocks.push({x:q[0],y:q[1],m:m,hp:4+Math.floor(n/10),sp:'pilha'+PIDX[m],veio:1,lk:key});XB[q[0]+','+q[1]]=1}
 var pc=n>=6?Math.min(.16,.05+n*.003):0;if(rr()<pc){var q2=livre(),m2=pick();if(q2){var key2='c'+n+':'+q2[0]+','+q2[1];if(!L[key2]){XS.deco.push({x:q2[0],y:q2[1],sp:'mcart_'+m2,carro:m2,lk:key2});XB[q2[0]+','+q2[1]]=1}}}
 if(nv||XS.deco.some(function(d){return d.carro}))setTimeout(function(){if(SCENE==='mina')toast(XS.deco.some(function(d){return d.carro})?'Tem um carrinho cheio de minério neste andar!':'Tem um veio de minério brilhando por aqui!',3200)},1200)};
var _mqR=minaQuebra;minaQuebra=function(r){var ult=r.veio&&r.hp<=1;_mqR(r);if(ult){var q=3+Math.floor(Math.random()*4)+Math.floor((XS.andar||1)/10);add(r.m,q);minaLoot()[r.lk]=1;float(r.x*TS+8,r.y*TS-14,null,'+'+q+' '+ITEMS[r.m].n);toast('Veio de '+ITEMS[r.m].n.toLowerCase()+'! +'+q,3000);shake(.25);save()}};
var _xtCart=xTap;xTap=function(w){if(SCENE==='mina'&&XS&&XS.deco){for(var i=0;i<XS.deco.length;i++){var d=XS.deco[i];if(d.carro&&w.x>=d.x*TS-2&&w.x<d.x*TS+18&&w.y>=(d.y-1)*TS&&w.y<(d.y+1)*TS+2){(function(d){var st=nearFree(d.x,d.y+1);enqueue(st[0],st[1],function(){if(!d.carro)return;var n=XS.andar||1,q=4+Math.floor(Math.random()*5)+Math.floor(n/8),m=d.carro,moe=20+n*2;add(m,q);S.coins+=moe;d.carro=null;d.sp='minecart';minaLoot()[d.lk]=1;SFX.harvest();shake(.3);popItem(ITEMS[m].ic,d.x*TS+8,d.y*TS-8);float(d.x*TS+8,d.y*TS-20,null,'+'+q+' '+ITEMS[m].n+' · +'+moe+' moedas');toast('Carrinho de '+ITEMS[m].n.toLowerCase()+'! +'+q+' e '+moe+' moedas.',3500);gain(8,0);save();hud()},8,8)})(d);return true}}}return _xtCart.apply(this,arguments)};

/* ================= PETS: não andam na água nem atravessam as coisas ================= */
function petLivre(tx,ty){for(var r=0;r<8;r++)for(var dy=-r;dy<=r;dy++)for(var dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;if(!petRuim((tx+dx)*TS+8,(ty+dy)*TS+8))return[tx+dx,ty+dy]}return null}
function petRuim(x,y){var tx=Math.floor(x/TS),ty=Math.floor(y/TS),sw=F.swim;F.swim=false;var b=blocked(tx,ty);F.swim=sw;if(b)return true;return(typeof lagoAgua==='function'&&lagoAgua(tx,ty))}
var _psR=petStep;petStep=function(dt,t){if(SCENE!=='fora')return _psR.apply(this,arguments);var L=petList(),old=L.map(function(p){return[p.x,p.y]});_psR.apply(this,arguments);
 L.forEach(function(p,i){var o=old[i];if(!o||o[0]===undefined||p.x===undefined)return;if(petRuim(o[0],o[1])){var nf=petLivre(Math.floor(o[0]/TS),Math.floor(o[1]/TS));if(nf){p.x=nf[0]*TS+8;p.y=nf[1]*TS+8;p.tx=undefined}return}
  if(!petRuim(p.x,p.y)){p._st=0;return}
  if(!petRuim(p.x,o[1]))p.y=o[1];else if(!petRuim(o[0],p.y))p.x=o[0];else{p.x=o[0];p.y=o[1]}
  p._st=(p._st||0)+dt;if(p.tx!==undefined&&petRuim(p.tx,p.ty)){p.tx=undefined;p.w=.4}if(p._st>1.2){p.tx=undefined;p.w=.6;p._st=0;if(Math.hypot(F.x-p.x,F.y-p.y)>110&&!F.swim){var fz=petLivre(Math.floor(F.x/TS)+(i%2?1:-1),Math.floor(F.y/TS)+1);if(fz){p.x=fz[0]*TS+8;p.y=fz[1]*TS+8}}}})};

/* ================= NADO: mergulho com as animações do pack ================= */
var SWM=false,SWPREV=false,SWDIVE=0;
function swMark(){if(SWM)return;var ok=false;['fsi','fsn','fso','fsu'].forEach(function(k){['s','n','e'].forEach(function(d){for(var i=0;i<4;i++){var im=A[SKP+k+'_'+d+i];if(im){im._sw=1;ok=true}}})});SWM=ok}
var _fbSw=fzBase;fzBase=function(dd,t,out){if(F.swim&&A[SKP+'fsi_s0']){swMark();var im=F.moving?A[SKP+'fsn_'+dd+(Math.floor(t/140)%4)]:A[SKP+'fsi_'+dd+(Math.floor(t/260)%4)];if(im)return im}return _fbSw.apply(this,arguments)};
function swDive(){F.anim={k:'fsu',t:0,d:520};SWDIVE=now();beep(300,.05,'sine',.04);for(var i=0;i<8;i++)parts.push({x:F.x+(Math.random()-.5)*10,y:F.y-4,vx:(Math.random()-.5)*40,vy:-20-Math.random()*30,c:'#cfe8ff',a:.9})}
var _nsSw=nadoStep;nadoStep=function(dt){if(F.swim&&!SWPREV){swMark();swDive()}SWPREV=!!F.swim;if(SWDIVE&&F.anim&&F.anim.k==='fsu'&&F.anim.t>=F.anim.d){F.anim={k:'fso',t:0,d:480};SWDIVE=0;beep(520,.04,'sine',.04)}return _nsSw.apply(this,arguments)};
var _ntSw=nadoTap;nadoTap=function(tx,ty){if(F.swim&&SCENE==='fora'&&tx===Math.floor(F.x/TS)&&Math.abs(ty-Math.floor((F.y-4)/TS))<=1&&!F.q.length){swDive();return true}return _ntSw.apply(this,arguments)};


/* ícones dos produtos das máquinas com a arte do pack */
var FIK=['suco','vitamina','sucouva','sucomelancia','sucoabacaxi','geleia','doce','geleiauva','doceabobora','goiabada','bolo','torta','paodequeijo','pizza','bolomilho','pao','broa','queijo','queijocabra','manteiga','requeijao','mel','melflor','meljatai','melmandacaia','melurucu','geleiareal','picles','conserva','vinagre','farinha','fuba','barracobre','barraouro','barraferro','barraprata','tecido','cachecol','tapete'];
function fiAplica(){FIK.forEach(function(k){if(ITEMS[k]&&A['x_fi_'+k]){ITEMS[k].ic='x_fi_'+k;delete ICON[k];delete ICON['x_fi_'+k];delete ICON['i_'+k]}})}
var _xpFi=xPrep;xPrep=function(){var r=_xpFi.apply(this,arguments);try{fiAplica();if(panel)renderPanel()}catch(e){}return r};

/* gota d'água do pack com borda branca quando a planta pede água; gafanhoto com aviso */
var _gotOld=gotinha;gotinha=function(x,y){var im=xa('gota');if(!im)return _gotOld(x,y);var t=now(),b=Math.abs(Math.sin(t/260))*2;X.drawImage(im,Math.round(x-8),Math.round(y-12-b))};
var _gdAv=gafaDraw;gafaDraw=function(g,t){_gdAv(g,t);if(g.st==='eat'||g.st==='go')alertBubble(g.x,g.y-14+Math.round(Math.sin(t/250)*1.5),'gaf',t)};

/* árvore fica transparente quando tampa você ou uma decoração atrás dela */
function arvFade(o){var tx=Math.floor(o.wx/TS),ty=Math.floor((o.wy-1)/TS);return Math.abs(F.x-o.wx)<18&&F.y<o.wy-4&&F.y>o.wy-44}
/* ================= ASPERSOR COM SPRITE NOVO ================= */
var _sdAsp=sprDraw;sprDraw=function(k,t){var im=xa('asp'+(Math.floor(t/140)%4));if(!im)return _sdAsp(k,t);var p=k.split(','),x=+p[0]*TS,y=+p[1]*TS,on=t-(SPRT[k]||0)<1400;X.fillStyle='rgba(0,0,0,.2)';X.fillRect(x+4,y+13,8,2);X.drawImage(im,x,y);
 if(on){var e=(t-(SPRT[k]||0))/1400;X.fillStyle='rgba(170,215,255,'+(1-e)*.9+')';for(var i=0;i<14;i++){var an=i/14*Math.PI*2+t/300,r=4+e*16;X.fillRect(x+8+Math.cos(an)*r,y+5+Math.sin(an)*r*.6-Math.sin(e*Math.PI)*4,1,1)}}};
function aspIcAplica(){var im=xa('aspic');if(!im)return;SP.aspIc=im;var b=document.querySelector('.fz-tool[data-t=aspersor] img');if(b)b.src=im.toDataURL();delete ICON.aspIc}

/* ================= SILO COM LIMITE, TÁBUAS E PREGOS ================= */
(function(){var N={tabua:['Tábua',14],pregos:['Pregos',9]};
 SP.i_tabua=mk(16,16,function(x){rc(x,1,5,14,3,'#3b2412');rc(x,2,6,12,1,'#c8904a');rc(x,1,9,14,3,'#3b2412');rc(x,2,10,12,1,'#b07a3a');rc(x,3,6,1,1,'#7a4a20');rc(x,10,10,1,1,'#7a4a20')});
 SP.i_pregos=mk(16,16,function(x){[[3,3],[8,2],[11,6],[5,8]].forEach(function(p,i){rc(x,p[0],p[1],4,2,'#2a2a34');rc(x,p[0]+1,p[1]+2,2,6,'#2a2a34');rc(x,p[0]+1,p[1],2,1,'#d8dce6');rc(x,p[0]+1,p[1]+2,1,5,'#a8aeba')})});
 for(var k in N)if(!ITEMS[k])ITEMS[k]={n:N[k][0],p:N[k][1],ic:'i_'+k};
 if(MACH.fornalha&&!MACH.fornalha.r.some(function(r){return r.out==='pregos'}))MACH.fornalha.r.unshift({out:'pregos',in:{ferro:2},t:90,q:5});
 if(!MACH.bancada)MACH.bancada={n:'Bancada de carpintaria',c:450,lv:3,sp:'x_mbanc',r:[{out:'tabua',in:{madeira:2},t:60,q:2},{out:'tabua',in:{madeira:6},t:150,q:7}]}})();
var SILO=[{cap:600},{cap:1000,c:800,tab:10,pre:10,t:3600},{cap:1600,c:1600,tab:20,pre:20,t:3*3600},{cap:2500,c:3000,tab:35,pre:35,t:6*3600},{cap:4000,c:5000,tab:50,pre:50,t:12*3600},{cap:6000,c:8000,tab:80,pre:80,t:24*3600}];
function invTot(){var n=0,I=S.inv||{};for(var k in I)if(I[k]>0)n+=I[k];return n}
function siloLv(){if(S.siloLv==null){var t=invTot(),l=0;while(l<SILO.length-1&&SILO[l].cap<t+150)l++;S.siloLv=l}return S.siloLv}
function siloCap(){return SILO[siloLv()].cap}
var SILOAV=0;var _addSilo=add;add=function(k,q){if(!(q>0)||VISIT||!S)return _addSilo(k,q);var room=siloCap()-invTot();if(room<=0){if(now()-SILOAV>4000){SILOAV=now();toast('O silo está cheio! Venda ou use itens, ou melhore o silo no Armazém.',3800)}return}if(q>room){_addSilo(k,room);if(now()-SILOAV>4000){SILOAV=now();toast('O silo encheu! Parte dos itens não coube.',3500)}return}return _addSilo(k,q)};
function siloTick(){if(S&&S.siloUp&&now()>=S.siloUp.e){S.siloLv=S.siloUp.lv;delete S.siloUp;SFX.up();toast('Silo melhorado! Agora cabem '+siloCap()+' itens.',3500);save()}}
function siloBox(){siloTick();var l=siloLv(),n=invTot(),c=siloCap(),pc=Math.min(100,Math.round(n/c*100)),nx=SILO[l+1],h='<div class="fz-hc'+(pc>=90?'':' ok')+'" style="margin-bottom:10px"><b>🏚 Silo nível '+(l+1)+' · '+n+'/'+c+' itens</b><div style="height:8px;background:#e8d8b0;border-radius:4px;overflow:hidden;margin:6px 0"><i style="display:block;height:100%;width:'+pc+'%;background:'+(pc>=90?'#d0503a':'#5fa83a')+'"></i></div>';
 if(S.siloUp)h+='<p class="fz-small">Obra do silo: fica pronta em '+fmt((S.siloUp.e-now())/1000)+'.</p>';
 else if(nx){var tb=S.inv.tabua||0,pr=S.inv.pregos||0,ok=S.coins>=nx.c&&tb>=nx.tab&&pr>=nx.pre;h+='<p class="fz-small">Melhorar para '+nx.cap+' itens: '+nx.c+' moedas, <span style="font-weight:700'+(tb>=nx.tab?'':';color:#c0503a')+'">'+nx.tab+' tábuas ('+tb+')</span> e <span style="font-weight:700'+(pr>=nx.pre?'':';color:#c0503a')+'">'+nx.pre+' pregos ('+pr+')</span> · obra de '+fmt(nx.t)+'. Tábuas saem da Bancada de carpintaria e pregos da Fornalha, com ferro da mina.</p><button class="fz-btn sm" data-a="siloup" style="margin-top:6px" '+(ok?'':'disabled')+'>Melhorar o silo</button>'}
 else h+='<p class="fz-small">Silo no nível máximo.</p>';return h+'</div>'}
var _rpSilo=renderPanel;renderPanel=function(){_rpSilo.apply(this,arguments);if(panel==='armazem'&&!VISIT){var B=$('fzBody');if(!B||B.querySelector('.fz-silob'))return;var dv=document.createElement('div');dv.className='fz-silob';dv.innerHTML=siloBox();B.insertBefore(dv,B.firstChild);var bt=dv.querySelector('[data-a]');if(bt)bt.onclick=function(){doAction(bt.dataset)}}};
var _vaSilo=vidaAct;vidaAct=function(d){if(d.a==='siloup'){var nx=SILO[siloLv()+1];if(!nx||S.siloUp)return true;if(S.coins<nx.c||(S.inv.tabua||0)<nx.tab||(S.inv.pregos||0)<nx.pre)return true;S.coins-=nx.c;S.inv.tabua-=nx.tab;S.inv.pregos-=nx.pre;S.siloUp={lv:siloLv()+1,e:now()+nx.t*1000};SFX.up();toast('Obra do silo começou! Fica pronta em '+fmt(nx.t)+'.',3500);save();hud();renderPanel();return true}
 if(d.a==='cozinhar'){cozinhar(+d.i);return true}
 return _vaSilo(d)};
setInterval(function(){try{if(S&&S.siloUp)siloTick()}catch(e){}},5000);

/* ================= PETS NADAM E NÃO ENTRAM NOS CERCADOS ================= */
petRuim=function(x,y){var tx=Math.floor(x/TS),ty=Math.floor(y/TS);if(typeof inPen==='function'&&inPen(tx,ty))return true;if((typeof lagoAgua==='function'&&lagoAgua(tx,ty))||(SCENE==='fora'&&isWater(tx,ty)))return false;var sw=F.swim;F.swim=false;var b=blocked(tx,ty);F.swim=sw;return b};
function petNaAgua(p){var tx=Math.floor(p.x/TS),ty=Math.floor(p.y/TS);return(typeof lagoAgua==='function'&&lagoAgua(tx,ty))||isWater(tx,ty)}
var _pdSw=petDraw;petDraw=function(p,t,at){if(SCENE!=='fora'||p.x==null||!petNaAgua(p))return _pdSw.apply(this,arguments);X.save();X.beginPath();X.rect(p.x-20,p.y-40,40,40);X.clip();var y0=p.y;p.y=y0+5;var r=_pdSw.apply(this,arguments);p.y=y0;X.restore();X.strokeStyle='rgba(255,255,255,.7)';X.lineWidth=1;var rp=(t/420+p.x)%1;X.beginPath();X.ellipse(p.x,p.y,5+rp*4,1.6+rp,0,0,7);X.stroke();return r};

/* ================= CERCADO: ovo fácil de pegar e gato não atrapalha ================= */
var _vtPen=vidaTap;vidaTap=function(w){if(SCENE==='fora'&&!VISIT&&!MODE){var tx=Math.floor(w.x/TS),ty=Math.floor(w.y/TS),pk=inPen(tx,ty);if(pk&&penState(pk)==='ok'){var best=null,bd=22;S.animals.forEach(function(a){if(a.k!==pk)return;var ax=a._ex!=null?a._ex:a.x,ay=a._ey!=null?a._ey-4:a.y-4,d=Math.hypot(w.x-ax,w.y-ay),d2=Math.hypot(w.x-a.x,w.y-(a.y-4));d=Math.min(d,d2);if(d<bd){bd=d;best=a}});if(best){var a=best;enqueue(Math.floor(a.x/TS),Math.floor(a.y/TS),function(){animalTap(a)},0,12);return true}}}return _vtPen.apply(this,arguments)};
var _phPen=petHit;petHit=function(w){var tx=Math.floor(w.x/TS),ty=Math.floor(w.y/TS);if(SCENE==='fora'&&typeof inPen==='function'&&inPen(tx,ty))return null;return _phPen.apply(this,arguments)};

/* ================= MÓVEIS QUE DÁ PARA USAR ================= */
(function(){var N=[{k:'x_fogaoc',n:'Fogão de cozinha',g:'casa',c:600,lv:3},{k:'x_banheira',n:'Banheira',g:'casa',c:500,lv:3,fw:2},{k:'x_rede',n:'Rede de descanso',g:'lazer',c:350,lv:2,fw:2}];N.forEach(function(c){if(!CATK[c.k]){CATK[c.k]=c;CATL.push(c)}})})();
var SENTAR={dc195:1,dc205:1,dc199:1,dc235:1,dc238:1,dc244:1,dc247:1,dc253:1,dc277:1,dc278:1,dc280:1,dc281:1,dc305:1,dc306:1,dc307:1,dc308:1,x_b_cadeira0:1,x_b_cadeira1:1,x_b_cadeira2:1,x_b_cadeira3:1,x_b_banco:1};
var BANHO={x_banheira:1,dc162:1},REDES={x_rede:1,x_b_coqueiro:1},FOGOES={x_fogaoc:1};
var USO=null,USOIM={};
function usoIm(k,dy,rot){var key=k+dy+(rot||''),c=USOIM[key];if(c)return c;var src=A[SKP+k];if(!src)return null;return USOIM[key]=mk(32,32,function(x){if(rot){x.translate(16,16+dy);x.rotate(-Math.PI/2);x.drawImage(src,-17,-9)}else x.drawImage(src,0,dy)})}
function usoSenta(pp){var key='s_'+SKP+pp.k,c=USOIM[key];if(c)return c;var src=A[SKP+'fst_s0'];if(!src)return null;var ch=decoSprite(pp,0,false);return USOIM[key]=mk(32,32,function(x){x.drawImage(src,0,REDES[pp.k]?-6:-6);if(ch&&ch.width<=18&&!REDES[pp.k]){var w=ch.width,h=ch.height;x.drawImage(ch,0,h-4,w,4,Math.round(16-w/2),21,w,4)}})}
function usoPos(pp){var w=(CATK[pp.k].fw||1);return{x:(pp.x+w/2)*TS,y:(pp.y+1)*TS}}
function usar(pp){var k=pp.k,p=usoPos(pp);
 if(SENTAR[k]||REDES[k]||BANHO[k]||FOGOES[k]){var st=[pp.x,Math.min(MH-1,pp.y+1)];if(blocked(st[0],st[1]))st=nearFree(st[0],st[1]);enqueue(st[0],st[1],function(){
  if(SENTAR[k]){USO={k:'senta',pp:pp,t:0};F.x=p.x;F.y=p.y+.5;F.dir='down';toast('Sentou. Descansando, a energia volta um pouco mais rápido. Toque na tela para levantar.',3000)}
  else if(REDES[k]){USO={k:'rede',pp:pp,t:0};F.x=p.x;F.y=p.y+.5;F.dir='down';toast('Deitou na rede. Recupera energia. Toque na tela para levantar.',3000)}
  else if(BANHO[k]){USO={k:'banho',pp:pp,t:0};F.x=p.x;F.y=p.y+.5;F.dir='down';beep(700,.05,'sine',.03);toast('Hora do banho!',2000)}
  else if(FOGOES[k]){USOFOG=pp;openPanel('cozinha')}
  F.q=[];F.t=null},8,8);return true}return false}
function usoSai(){if(!USO)return;var p=USO.pp,st=[p.x,Math.min(MH-1,p.y+1)];if(blocked(st[0],st[1]))st=nearFree(st[0],st[1]);F.x=st[0]*TS+8;F.y=st[1]*TS+10;USO=null;F.q=[];F.t=null}
var _fbUso=fzBase;fzBase=function(dd,t,out){if(USO){var im=null;if(USO.k==='senta'||USO.k==='rede')im=usoSenta(USO.pp);else if(USO.k==='banho')im=usoIm('fsi_s'+(Math.floor(t/260)%4),-7);else if(USO.k==='cozinha')im=A[SKP+'fcp_n'+(Math.floor(t/180)%4)];if(im)return im}return _fbUso.apply(this,arguments)};
function usoStep(dt){if(!USO)return;if(!PL()||PL().indexOf(USO.pp)<0){USO=null;return}USO.t+=dt;F.q=[];F.t=null;var p=usoPos(USO.pp);
 if(USO.k==='senta'){if(USO.t%4<dt)S.en.v=Math.min(enMax(),enNow()+1)}
 else if(USO.k==='rede'){if(USO.t%2<dt)S.en.v=Math.min(enMax(),enNow()+1);if(Math.random()<.02)floats.push({x:p.x+6,y:p.y-26,t:'z',a:1.2})}
 else if(USO.k==='banho'){if(Math.random()<.2)parts.push({x:p.x+(Math.random()-.5)*16,y:p.y-12,vx:(Math.random()-.5)*8,vy:-14-Math.random()*10,c:'#ffffff',a:.8});if(USO.t>=6){var t=now(),ok=!S.banhoT||t-S.banhoT>2*3600*1000,g=ok?Math.round(enMax()*.4):5;S.en.v=Math.min(enMax(),enNow()+g);if(ok)S.banhoT=t;float(p.x,p.y-30,null,'+'+g+' energia');toast(ok?'Que banho gostoso! Energia renovada.':'Banho tomado! A energia extra do banho volta em '+fmt((2*3600*1000-(t-S.banhoT))/1000)+'.',3500);usoSai();hud();save()}}
 else if(USO.k==='cozinha'){if(Math.random()<.15)parts.push({x:p.x+(Math.random()-.5)*8,y:p.y-22,vx:0,vy:-12,c:'#e8e8e8',a:.7});if(USO.t>=USO.d){add(USO.out,1);gain(4,0,p.x,p.y-24,ITEMS[USO.out].ic);SFX.harvest();toast(ITEMS[USO.out].n+' pronto!',2500);USO=null;save();hud()}}}
var USOFOG=null;
function cozinhar(i){var R=(MACH.fogao&&MACH.fogao.r)||[],r=R[i];if(!r||!USOFOG)return;for(var k in r.in)if((S.inv[k]||0)<r.in[k]){toast('Faltam ingredientes.');return}for(var k2 in r.in)S.inv[k2]-=r.in[k2];closePanel();var p=USOFOG;USO={k:'cozinha',pp:p,t:0,out:r.out,d:Math.max(2.5,Math.min(8,r.t/12))};F.dir='up';beep(500,.05,'sine',.03);toast('Cozinhando '+ITEMS[r.out].n.toLowerCase()+'…',2000)}
var _rpCoz=renderPanel;renderPanel=function(){if(panel!=='cozinha')return _rpCoz.apply(this,arguments);$('fzPTitle').textContent='Fogão de cozinha';var R=(MACH.fogao&&MACH.fogao.r)||[],h='<p class="fz-p">Escolha uma receita. Você cozinha na hora, em poucos segundos.</p><ul class="fz-list">';
 R.forEach(function(r,i){var ok=true,need=Object.keys(r.in).map(function(k){var tem=S.inv[k]||0;if(tem<r.in[k])ok=false;return r.in[k]+' '+(ITEMS[k]?ITEMS[k].n.toLowerCase():k)+' ('+tem+')'}).join(', ');if(!ok&&i>12)return;h+=line(ic(r.out),ITEMS[r.out]?ITEMS[r.out].n:r.out,'Precisa: '+need,'<button class="fz-btn sm" data-a="cozinhar" data-i="'+i+'" '+(ok?'':'disabled')+'>Cozinhar</button>')});
 var B=$('fzBody');B.innerHTML=h+'</ul>';$('fzPCoins').textContent=fmtMoeda(S.coins);B.querySelectorAll('[data-a]').forEach(function(b){b.onclick=function(){doAction(b.dataset)}})};
var _vtUso=vidaTap;vidaTap=function(w){if(SCENE==='fora'&&!VISIT&&!MODE){var pi=placedHit(w);if(pi>=0&&S.place[pi]&&usar(S.place[pi]))return true}return _vtUso.apply(this,arguments)};
var _tiUso=tapInside;tapInside=function(w){if(!VISIT&&!MODE){var pi=placedHit(w);if(pi>=0&&PL()[pi]&&!CAMAS[PL()[pi].k]&&usar(PL()[pi]))return}return _tiUso.apply(this,arguments)};
var _tapUso=tap;tap=function(cx,cy){if(USO&&!VIAG){if(USO.k==='cozinha'){toast('Espere a comida ficar pronta.');return}usoSai();return}return _tapUso.apply(this,arguments)};
var _dsUso=decoSprite;decoSprite=function(p,t,night){var c=CATK[p.k];if(c&&p.k==='x_fogaoc')return xa('fogaoc');if(c&&p.k==='x_banheira')return xa('banheira');if(c&&p.k==='x_rede')return xa('rede');return _dsUso.apply(this,arguments)};

/* ================= VIAGENS: ônibus na fazenda, trem na estação da vila, cena animada ================= */
function sndNoise(d,f,vol){if(!S.sound)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();var n=Math.floor(AC.sampleRate*d),b=AC.createBuffer(1,n,AC.sampleRate),c=b.getChannelData(0);for(var i=0;i<n;i++)c[i]=(Math.random()*2-1)*(1-i/n);var s=AC.createBufferSource();s.buffer=b;var fl=AC.createBiquadFilter();fl.type='bandpass';fl.frequency.value=f;fl.Q.value=.8;var g=AC.createGain();g.gain.value=vol;s.connect(fl);fl.connect(g);g.connect(AC.destination);s.start()}catch(e){}}
function sndApito(){[0,420].forEach(function(dl,j){setTimeout(function(){[523,659,784].forEach(function(f){beep(f*(j?1:1.01),j?1.1:.32,'triangle',.035)});sndNoise(j?1.1:.32,2400,.05)},dl)});setTimeout(function(){sndNoise(1.6,500,.06)},1700)}
function sndBuzina(){[0,330].forEach(function(dl){setTimeout(function(){beep(392,.22,'square',.035);beep(494,.22,'square',.03)},dl)})}
estacao=function(){dlg('estacao','Ponto de ônibus da fazenda','O ônibus da Viação Minas Frutt leva até a vila e até a floresta. O trem para a praia agora sai da estação da vila.',[['🚌 Ônibus para a vila · 10 moedas',function(){viagem('onibus','cidade',10)}],['🌲 Ônibus para a floresta · 20 moedas',function(){viagem('onibus','floresta',20)}],['Ficar na fazenda',null]])};
function tremDlg(){dlg('estacao','Estação de trem da vila','O trem sai daqui para a praia. A volta é por conta da casa!',[['🚂 Trem para a praia · 15 moedas',function(){viagem('trem','praia',15)}],['Ficar na vila',null]])}
var VDEST={cidade:'Próxima parada: a vila',floresta:'Rumo à floresta',praia:'Partiu praia!',serra:'Subindo a serra'};
viagem=function(v,dest,preco){if(VIAG)return;if(S.coins<preco&&v==='onibus'&&dest==='cidade'){preco=0;toast('O Elder deixou você ir de graça desta vez. Ninguém fica sem sementes!',3500)}if(S.coins<preco){toast('Faltam moedas para a passagem.');return}S.coins-=preco;hud();closePanel();popClose();VIAG={v:v,t:0,dest:dest,fx:[],dur:10};if(v==='trem')sndApito();else sndBuzina()};
function vMont(off,base,amp,seed,step){var p=[];for(var x=-step;x<=VW+step;x+=step){var wx=x+off,y=base-amp*(.55+.25*Math.sin(wx/97+seed)+.15*Math.sin(wx/41+seed*2.3)+.08*Math.sin(wx/17+seed*5))-Math.max(0,Math.sin(wx/230+seed))*amp*.5;p.push([x,y])}return p}
function vFill(p,col,bot){X.fillStyle=col;X.beginPath();X.moveTo(p[0][0],bot);p.forEach(function(q){X.lineTo(q[0],q[1])});X.lineTo(p[p.length-1][0],bot);X.closePath();X.fill()}
viagemDraw=function(dt){root.classList.toggle('fz-viag',!!VIAG);if(!VIAG)return;VIAG.t+=dt;var T=VIAG.t,D=VIAG.dur,tr=VIAG.v==='trem';X.setTransform(DPR,0,0,DPR,0,0);X.imageSmoothingEnabled=false;var noite=isNight();
 var g=X.createLinearGradient(0,0,0,VH);g.addColorStop(0,noite?'#121a3a':'#79c6f0');g.addColorStop(.6,noite?'#2a3a66':'#d6f0ff');g.addColorStop(1,noite?'#203040':'#e8f6e0');X.fillStyle=g;X.fillRect(0,0,VW,VH);
 if(noite){X.fillStyle='#fff';for(var s=0;s<40;s++)X.fillRect((s*97)%VW,(s*53)%(VH*.4),1,1);X.fillStyle='#f6f0c8';X.beginPath();X.arc(VW*.8,VH*.14,14,0,7);X.fill()}else{X.fillStyle='rgba(255,240,180,.9)';X.beginPath();X.arc(VW*.82,VH*.13,18,0,7);X.fill();X.fillStyle='rgba(255,255,255,.85)';for(var c=0;c<4;c++){var cx=((c*180-T*12)%(VW+160)+VW+160)%(VW+160)-80,cy=VH*(.08+c*.05);X.beginPath();X.ellipse(cx,cy,30,9,0,0,7);X.ellipse(cx+18,cy-5,18,8,0,0,7);X.fill()}}
 var sp=tr?260:200,hor=VH*.56;
 var m1=vMont(T*12,hor-10,VH*.32,1.3,8);vFill(m1,noite?'#3a4a70':'#8aa2c8',hor+40);
 X.save();X.beginPath();X.moveTo(m1[0][0],hor+40);m1.forEach(function(q){X.lineTo(q[0],q[1])});X.lineTo(VW+8,hor+40);X.closePath();X.clip();X.fillStyle=noite?'#c8d0e8':'#ffffff';X.fillRect(0,0,VW,hor-VH*.32*.62);X.restore();
 vFill(vMont(T*30,hor+6,VH*.18,4.1,6),noite?'#2c4a3a':'#6fa860',hor+60);
 vFill(vMont(T*60,hor+26,VH*.09,7.7,5),noite?'#22402c':'#4f8f44',VH);
 var tv=['tv0_verao','tv1_verao','tv3_verao','tv2_verao'];for(var i=-1;i<14;i++){var tx=((i*58-T*120)%(VW+120)+VW+120)%(VW+120)-60,im=xa(tv[(i+20)%4]);if(im)X.drawImage(im,tx,hor+26-im.height*1.3+8,im.width*1.3,im.height*1.3)}
 var gy=hor+34;X.fillStyle=noite?'#1e3a24':'#5fa84a';X.fillRect(0,gy,VW,VH-gy);
 var ty=VH*.78;
 if(tr){X.fillStyle='#8a7a6a';X.fillRect(0,ty-4,VW,22);for(var sx=-((T*sp)%14);sx<VW;sx+=14){X.fillStyle='#6a4428';X.fillRect(sx,ty-2,8,18)}X.fillStyle='#c0c6d0';X.fillRect(0,ty+1,VW,2);X.fillRect(0,ty+11,VW,2);X.fillStyle='#5a6070';X.fillRect(0,ty+3,VW,1);X.fillRect(0,ty+13,VW,1)}
 else{X.fillStyle='#5a5a62';X.fillRect(0,ty-6,VW,26);X.fillStyle='#f2e6a0';for(var dx=-((T*sp)%40);dx<VW;dx+=40)X.fillRect(dx,ty+6,20,2);X.fillStyle='#3e3e44';X.fillRect(0,ty-6,VW,2)}
 for(var i2=-1;i2<10;i2++){var fx=((i2*90-T*sp*1.4)%(VW+120)+VW+120)%(VW+120)-60;X.fillStyle=noite?'#183020':'#3f8f3a';X.beginPath();X.ellipse(fx,VH-8,22,12,0,0,7);X.fill()}
 var vim=((VIAG.v==='carro'||(VIAG.v==='onibus'&&S.lux&&S.lux.carro))&&SP.lux_truck)||xa(tr?'trem':'onibus');if(vim){var sc=tr?Math.min(1.5,VW*.92/vim.width):Math.min(2.4,VW*.6/vim.width),w=vim.width*sc,h=vim.height*sc,ent=Math.min(1,T/1.4),sai=T>D-1.4?(T-(D-1.4))/1.4:0,x=(VW-w)/2+(1-ent)*(VW)-sai*(VW),bob=Math.round(Math.sin(T*(tr?11:9))*1.2+(Math.random()<.04?1:0)),yb=(tr?ty+8:ty+10)-h+bob;
  X.save();X.translate(x+w/2,yb+h);X.rotate(Math.sin(T*3.1)*(tr?.006:.01));X.drawImage(vim,-w/2,-h,w,h);X.restore();
  if(tr){var chx=x+w-26*sc,chy=yb+8*sc;if(Math.random()<.6)VIAG.fx.push({x:chx,y:chy,r:3,a:.9,vx:-40-sp*.25,vy:-18-Math.random()*12})}else if(Math.random()<.3)VIAG.fx.push({x:x+6,y:yb+h-8,r:2,a:.5,vx:-60,vy:-4})}
 VIAG.fx=VIAG.fx.filter(function(p){p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*9;p.a-=dt*.45;X.fillStyle='rgba(240,240,244,'+Math.max(0,p.a)+')';X.beginPath();X.arc(p.x,p.y,p.r,0,7);X.fill();return p.a>0});
 X.fillStyle='rgba(0,0,0,.35)';X.fillRect(0,VH*.06,VW,30);X.fillStyle='#fff';X.font='bold 15px Montserrat,sans-serif';X.textAlign='center';X.fillText(VDEST[VIAG.dest]||'Viajando…',VW/2,VH*.06+20);
 var fa=T<.5?1-T/.5:T>D-.5?(T-(D-.5))/.5:0;if(fa>0){X.fillStyle='rgba(10,14,10,'+fa+')';X.fillRect(0,0,VW,VH)}
 if(T>=D){var d=VIAG.dest;VIAG=null;root.classList.remove('fz-viag');xEnter(d)}};
var _tapV=tap;tap=function(cx,cy){if(VIAG)return;return _tapV.apply(this,arguments)};
/* estação de trem na vila */
var TREMC=CID&&CID.trem;
var _cmTrem=cidMonta;cidMonta=function(){_cmTrem.apply(this,arguments);if(!TREMC)return;var T=TREMC;for(var x=0;x<CID.W;x++){XB[x+','+T.ry]=1;XB[x+','+(T.ry+1)]=1}for(x=T.trx;x<T.trx+T.trw;x++)for(var y=T.ry-3;y<T.ry;y++)XB[x+','+y]=1;for(x=T.shx;x<T.shx+T.shw;x++)for(y=T.py0-3;y<=T.py1;y++)XB[x+','+y]=1};
var _ctTrem=cidTap;cidTap=function(w){if(TREMC){var T=TREMC,tx=Math.floor(w.x/TS),ty=Math.floor(w.y/TS);if(ty>=T.py0-3&&ty<=T.ry+1&&((tx>=T.trx&&tx<T.trx+T.trw)||(tx>=T.shx&&tx<T.shx+T.shw))){var px=Math.max(3,Math.min(T.shx-1,tx));enqueue(px,T.py0,tremDlg,8,8);return true}}return _ctTrem.apply(this,arguments)};

/* ================= FLORESTA ================= */
var FLO=window.FZ_M&&FZ_M.floresta,FLCD=48*3600*1000;XSC.floresta=1;
(function(){if(!window.FZ_M||!FZ_M.bgFloresta)return;var b=new Image();b.src=FZ_M.bgFloresta;XBG.floresta=b})();
function florCut(i){S.flor=S.flor||{c:{}};var c=S.flor.c[i];if(c&&now()-c>=FLCD){delete S.flor.c[i];return 0}return c||0}
var _xeFlo=xEnter;xEnter=function(k,andar){if(k!=='floresta'||!FLO)return _xeFlo.apply(this,arguments);if(VISIT){toast('Volte para a sua fazenda para explorar.');return}if(SCENE==='casa')exitHouse();if(XSC[SCENE])xExit(true);closePanel();popClose();MODE=null;GHOST=null;decoBar();if(F.swim)F.swim=false;MONT=null;
 XOUT={MW:MW,MH:MH,WW:WW,WH:WH,WALK0:WALK0,cz:cam.z,fx:F.x,fy:F.y};SCENE='floresta';F.q=[];F.t=null;QEND=null;XB={};XPL=[];MW=FLO.W;MH=FLO.H;WALK0=walkGrid(MW,MH,function(x,y){return x<1||y<2||x>=MW-1||y>=MH-1||FLO.agua[y].charAt(x)==='w'});
 XS={t:0,bichos:[],bus:{x:FLO.ponto[0]+3,y:FLO.ponto[1]}};FLO.arv.forEach(function(a){XB[a[0]+','+a[1]]=1});for(var bx=0;bx<7;bx++)XB[(XS.bus.x+bx)+','+XS.bus.y]=1;
 var tipos=[['cervo_w',3],['raposa_w',2],['capivara_w',3]],rr=0;tipos.forEach(function(tp){for(var i=0;i<tp[1];i++){var q=florLivre();if(q)XS.bichos.push({sp:tp[0],x:q[0]*TS+8,y:q[1]*TS+10,tx:null,ty:null,w:Math.random()*3,fl:false,mv:false})}});
 for(var i=0;i<4;i++){var q2=florLivre();if(q2)XS.bichos.push({sp:'rab',x:q2[0]*TS+8,y:q2[1]*TS+10,tx:null,ty:null,w:Math.random()*3,fl:false,mv:false,rab:1})}
 F.x=FLO.ponto[0]*TS+8;F.y=FLO.ponto[1]*TS+10;F.dir='up';WW=MW*TS;WH=MH*TS;root.classList.add('fz-mundo');resize();cam.z=Math.max(cam.minZ,3);centerOn(F.x,F.y);hud();xHud();
 S.tips=S.tips||{};if(!S.tips.x_floresta){S.tips.x_floresta=1;setTimeout(function(){dlg('floresta','Floresta','Que lugar lindo! Aqui você pode cortar as árvores para juntar madeira. Cada árvore cortada nasce de novo em 48 horas. Madeira vira tábua na Bancada de carpintaria.',[['Entendi!',null]])},900);save()}};
function florLivre(){for(var i=0;i<60;i++){var x=2+Math.floor(Math.random()*(FLO.W-4)),y=3+Math.floor(Math.random()*(FLO.H-5));if(!blocked(x,y))return[x,y]}return null}
function florStep(dt){var t=now();XS.t+=dt;XS.bichos.forEach(function(b){var df=Math.hypot(F.x-b.x,F.y-b.y);if(df<40&&b.st!=='foge'){b.st='foge';var a=Math.atan2(b.y-F.y,b.x-F.x);b.tx=b.x+Math.cos(a)*90;b.ty=b.y+Math.sin(a)*90}
 if(b.tx==null){b.w-=dt;if(b.w<0){var q=[b.x+(Math.random()-.5)*120,b.y+(Math.random()-.5)*90];if(!blocked(Math.floor(q[0]/TS),Math.floor(q[1]/TS))){b.tx=q[0];b.ty=q[1]}b.w=2+Math.random()*4}b.mv=false;return}
 var dx=b.tx-b.x,dy=b.ty-b.y,d=Math.hypot(dx,dy),s=(b.st==='foge'?70:22)*dt;if(d<2){b.tx=null;b.st=null;b.mv=false;return}var nx=b.x+dx/d*Math.min(s,d),ny=b.y+dy/d*Math.min(s,d);if(blocked(Math.floor(nx/TS),Math.floor(ny/TS))){b.tx=null;b.st=null;return}b.x=nx;b.y=ny;b.mv=true;if(Math.abs(dx)>.3)b.fl=dx>0})}
function florDraw(objs,t,at){var B=XS.bus,bi=xa('onibus');if(bi)objs.push({b:(B.y+1)*TS,f:function(){B._r=at(bi,(B.x+3.5)*TS,(B.y+1)*TS+2);xNome('Ônibus',(B.x+3.5)*TS,B._r.y+4)}});
 var tv=['tv0_verao','tv1_verao','tv2_verao','tv3_verao'];FLO.arv.forEach(function(a,i){var cx=a[0]*TS+8,by=(a[1]+1)*TS;if(cx<cam.x-40||cx>cam.x+VW/cam.z+40||by<cam.y-10||by>cam.y+VH/cam.z+60)return;var c=florCut(i);objs.push({b:by-1,f:function(){if(c){var ti=xa('toco');if(ti)at(ti,cx,by-1)}else{var im=xa(tv[a[2]]);if(im){var sh=FLHIT===i?Math.sin(t/40)*1.5:0;at(im,cx+sh,by)}}}})});
 XS.bichos.forEach(function(b){objs.push({b:b.y,f:function(){var im;if(b.rab)im=A['rab'+(b.mv?Math.floor(t/120)%4:0)]||A.rab0;else im=xa(((b.voa&&b.st==='foge')?'corvo_v':(b.nada&&b.agua?'hipo_n':b.sp))+(b.mv||b.voa&&b.st==='foge'?Math.floor(t/(b.peq?110:140))%4:0));if(im)b._r=at(im,b.x,b.y+(b.rab||b.peq?2:8),b.dirR?!b.fl:b.fl)}})})}
var FLHIT=-1;
function florTap(w){var tx=Math.floor(w.x/TS),ty=Math.floor(w.y/TS),B=XS.bus;if(B._r&&w.x>=B._r.x&&w.x<B._r.x+B._r.w&&w.y>=B._r.y&&w.y<B._r.y+B._r.h){enqueue(B.x-1,B.y,function(){dlg('floresta','Ônibus da Viação Minas Frutt','Voltar para a fazenda?',[['🚌 Voltar para a fazenda',function(){sndBuzina();xExit()}],['Ficar mais um pouco',null]])},8,8);return}
 for(var i=0;i<FLO.arv.length;i++){var a=FLO.arv[i];if(w.x>=a[0]*TS-8&&w.x<a[0]*TS+24&&w.y>=(a[1]-2)*TS&&w.y<(a[1]+1)*TS){(function(i,a){var c=florCut(i);if(c){toast('Este toco vira árvore de novo em '+fmt((FLCD-(now()-c))/1000)+'.');return}var st=nearFree(a[0],a[1]+1);enqueue(st[0],st[1],function(){if(florCut(i))return;if(!useEn(ECOST.arvore,'cortar a árvore'))return;F.dir=a[1]<st[1]?'up':'side';F.flip=a[0]<st[0];F.anim={k:'fx',t:0,d:600};FLHIT=i;beep(220,.06,'square',.05);setTimeout(function(){F.anim={k:'fx',t:0,d:600};beep(200,.06,'square',.05);shake(.12)},620);
   setTimeout(function(){FLHIT=-1;S.flor=S.flor||{c:{}};S.flor.c[i]=now();var q=3+Math.floor(Math.random()*3);add('madeira',q);gain(4,0,a[0]*TS+8,a[1]*TS-6,'i_madeira');for(var k=0;k<14;k++)parts.push({x:a[0]*TS+8,y:a[1]*TS,vx:(Math.random()-.5)*80,vy:-Math.random()*90,c:k%2?'#5a8a2a':'#8a5a2a',a:1});mprog&&mprog('cortar');float(a[0]*TS+8,a[1]*TS-16,null,'+'+q+' madeiras');save();hud()},1220)},8,10)})(i,a);return}}
 for(var j=0;j<XS.bichos.length;j++){var b=XS.bichos[j];if(b._r&&w.x>=b._r.x&&w.x<b._r.x+b._r.w&&w.y>=b._r.y&&w.y<b._r.y+b._r.h){parts.push({x:b.x,y:b.y-14,vx:0,vy:-20,c:'#f7a8c8',a:.9});b.st='foge';b.tx=b.x+(b.x>F.x?60:-60);b.ty=b.y;return}}
 enqueue(tx,ty,null,8,12)}
var _xtFlo=xTap;xTap=function(w){if(SCENE==='floresta'){florTap(w);return true}return _xtFlo.apply(this,arguments)};
var _xhFlo=xHud;xHud=function(){_xhFlo.apply(this,arguments);if(SCENE==='floresta'){var b=$('fzXBar');if(b){var t=b.querySelector('b');if(t)t.textContent='🌲 Floresta'}}};

/* ganchos que rodam junto com o desenho */
var _xpUso=xPrep;xPrep=function(){var r=_xpUso.apply(this,arguments);try{aspIcAplica()}catch(e){}return r};
setInterval(function(){try{usoStep(.25)}catch(e){}},250);

/* ================= VIAGEM COM AS PAISAGENS ESCOLHIDAS (manhã, tarde e noite) ================= */
var VIMG={};function vImg(n){var im=VIMG[n];if(!im){im=VIMG[n]=new Image();im.src=asrc('/assets/img/fz/viagem/'+n+'.jpg')}return im.complete&&im.naturalWidth?im:null}
function vPer(){var h=gHr();return h>=5&&h<12?'manha':h>=12&&h<18?'tarde':'noite'}
function vFundo(dest){var p=vPer();if(dest==='praia')return['mont_'+p,p];if(dest==='floresta')return['floresta',p];if(dest==='cidade')return['vila',p];return['casa',p]}
function vPreload(dest){var f=vFundo(dest);vImg(f[0]);if(dest==='praia')vImg(f[1]==='noite'?'praia_noite':'praia_dia')}
function vCover(im,T,D,rev,zoom){var s=Math.max(VW/im.width,VH/im.height)*(zoom||1.14),w=im.width*s,h=im.height*s,k=rev?1-T/D:T/D,x=-(w-VW)*k,y=VH-h;X.drawImage(im,x,y,w,h)}
var _vdOld=viagemDraw;
viagemDraw=function(dt){root.classList.toggle('fz-viag',!!VIAG);if(!VIAG)return;var f=vFundo(VIAG.dest),bg=vImg(f[0]);if(!bg)return _vdOld(dt);
 VIAG.t+=dt;var T=VIAG.t,D=VIAG.dur,tr=VIAG.v==='trem',per=f[1];X.setTransform(DPR,0,0,DPR,0,0);X.imageSmoothingEnabled=false;
 vCover(bg,T,D,!!VIAG.volta);
 if(VIAG.dest==='praia'&&T>D-3){var pi=vImg(per==='noite'?'praia_noite':'praia_dia');if(pi){X.globalAlpha=Math.min(1,(T-(D-3))/1.2);vCover(pi,T-(D-3),3,false,1.06);X.globalAlpha=1}}
 if(VIAG.dest!=='praia'){if(per==='tarde'){X.fillStyle='rgba(255,130,60,.16)';X.fillRect(0,0,VW,VH)}else if(per==='noite'){X.fillStyle='rgba(8,14,50,.5)';X.fillRect(0,0,VW,VH);X.fillStyle='rgba(255,255,255,.8)';for(var s_=0;s_<30;s_++)X.fillRect((s_*97)%VW,(s_*53)%(VH*.35),1,1)}}
 var sp=tr?260:200,ty=VH*.8,noite=per==='noite';
 X.fillStyle='rgba(20,30,20,.25)';X.fillRect(0,ty-10,VW,VH-ty+10);
 if(tr){X.fillStyle='#8a7a6a';X.fillRect(0,ty-4,VW,22);for(var sx=-((T*sp)%14);sx<VW;sx+=14){X.fillStyle='#6a4428';X.fillRect(sx,ty-2,8,18)}X.fillStyle='#c0c6d0';X.fillRect(0,ty+1,VW,2);X.fillRect(0,ty+11,VW,2);X.fillStyle='#5a6070';X.fillRect(0,ty+3,VW,1);X.fillRect(0,ty+13,VW,1)}
 else{X.fillStyle='#5a5a62';X.fillRect(0,ty-6,VW,26);X.fillStyle='#f2e6a0';for(var dx=-((T*sp)%40);dx<VW;dx+=40)X.fillRect(dx,ty+6,20,2);X.fillStyle='#3e3e44';X.fillRect(0,ty-6,VW,2)}
 for(var i2=-1;i2<10;i2++){var fx=((i2*90-T*sp*1.4)%(VW+120)+VW+120)%(VW+120)-60;X.fillStyle=noite?'#142818':'#2f7a32';X.beginPath();X.ellipse(fx,VH-6,24,13,0,0,7);X.fill();X.fillStyle=noite?'#1c3a22':'#3f9a3e';X.beginPath();X.ellipse(fx+8,VH-10,14,8,0,0,7);X.fill()}
 var vim=((VIAG.v==='carro'||(VIAG.v==='onibus'&&S.lux&&S.lux.carro))&&SP.lux_truck)||xa(tr?'trem':'onibus');if(vim){var sc=tr?Math.min(1.5,VW*.92/vim.width):Math.min(2.4,VW*.6/vim.width),w=vim.width*sc,h=vim.height*sc,ent=Math.min(1,T/1.4),sai=T>D-1.4?(T-(D-1.4))/1.4:0,dir=VIAG.volta?-1:1,x=(VW-w)/2+dir*(sai*VW-(1-ent)*VW),bob=Math.round(Math.sin(T*(tr?11:9))*1.2+(Math.random()<.04?1:0)),yb=(tr?ty+8:ty+10)-h+bob;
  X.save();X.translate(x+w/2,yb+h);if(dir<0)X.scale(-1,1);X.rotate(Math.sin(T*3.1)*(tr?.006:.01));X.drawImage(vim,-w/2,-h,w,h);X.restore();
  if(tr){var chx=dir>0?x+w-26*sc:x+26*sc,chy=yb+8*sc;if(Math.random()<.6)VIAG.fx.push({x:chx,y:chy,r:3,a:.9,vx:dir*(-40-sp*.25),vy:-18-Math.random()*12})}else if(Math.random()<.3)VIAG.fx.push({x:dir>0?x+6:x+w-6,y:yb+h-8,r:2,a:.5,vx:-dir*60,vy:-4})}
 VIAG.fx=VIAG.fx.filter(function(p){p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*9;p.a-=dt*.45;X.fillStyle='rgba(240,240,244,'+Math.max(0,p.a)+')';X.beginPath();X.arc(p.x,p.y,p.r,0,7);X.fill();return p.a>0});
 X.fillStyle='rgba(0,0,0,.35)';X.fillRect(0,VH*.06,VW,30);X.fillStyle='#fff';X.font='bold 15px Montserrat,sans-serif';X.textAlign='center';X.fillText(VIAG.volta?'De volta para casa':(VDEST[VIAG.dest]||'Viajando…'),VW/2,VH*.06+20);
 var fa=T<.5?1-T/.5:T>D-.5?(T-(D-.5))/.5:0;if(fa>0){X.fillStyle='rgba(10,14,10,'+fa+')';X.fillRect(0,0,VW,VH)}
 if(T>=D){var d=VIAG.dest,vo=VIAG.volta;VIAG=null;root.classList.remove('fz-viag');if(vo)_xxVolta(true);else xEnter(d)}};
var _vgPre=viagem;viagem=function(v,dest,preco){vPreload(dest);return _vgPre.apply(this,arguments)};
/* voltar para a fazenda também tem viagem */
var _xxVolta=xExit;xExit=function(silent){if(silent||VIAG||!(SCENE==='cidade'||SCENE==='floresta'||SCENE==='praia'))return _xxVolta.apply(this,arguments);vPreload('fazenda');closePanel();popClose();var tr=SCENE==='praia';VIAG={v:tr?'trem':'onibus',t:0,dest:'fazenda',fx:[],dur:9,volta:true};if(tr)sndApito();else sndBuzina()};
setTimeout(function(){try{vImg('casa')}catch(e){}},8000);

/* trilho e estrada que combinam com a paisagem; trem e ônibus apoiados de verdade */
function vCor(im){if(im._c)return im._c;try{var c=document.createElement('canvas');c.width=16;c.height=4;var x=c.getContext('2d');x.drawImage(im,0,im.height*.84,im.width,im.height*.16,0,0,16,4);var d=x.getImageData(0,0,16,4).data,r=0,g=0,b=0;for(var i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2]}var n=d.length/4;im._c=[r/n|0,g/n|0,b/n|0]}catch(e){im._c=[70,110,60]}return im._c}
function vBase(im){if(im._b!=null)return im._b;try{var c=document.createElement('canvas');c.width=im.width;c.height=im.height;var x=c.getContext('2d');x.drawImage(im,0,0);var d=x.getImageData(0,0,im.width,im.height).data,y1=0;for(var y=im.height-1;y>=0&&!y1;y--)for(var xx=0;xx<im.width;xx++)if(d[(y*im.width+xx)*4+3]>40){y1=y+1;break}im._b=y1||im.height}catch(e){im._b=im.height}return im._b}
function rgb(c,k,a){return'rgba('+Math.min(255,c[0]*k|0)+','+Math.min(255,c[1]*k|0)+','+Math.min(255,c[2]*k|0)+','+(a==null?1:a)+')'}
function vJanelas(im){if(im._jn!==undefined)return im._jn;try{var c=document.createElement('canvas');c.width=im.width;c.height=im.height;var x=c.getContext('2d');x.drawImage(im,0,0);var d=x.getImageData(0,0,c.width,c.height),p=d.data,n=0;for(var i=0;i<p.length;i+=4){var r=p[i],g=p[i+1],b=p[i+2];if(p[i+3]>200&&b>r+12&&r+g+b<330&&b<190){p[i]=255;p[i+1]=214;p[i+2]=120;p[i+3]=215;n++}else p[i+3]=0}x.putImageData(d,0,0);im._jn=n?c:null}catch(e){im._jn=null}return im._jn}
var _vdTrilho=viagemDraw;
viagemDraw=function(dt){if(!VIAG){return _vdTrilho(dt)}var f=vFundo(VIAG.dest),bg=vImg(f[0]);if(!bg)return _vdTrilho(dt);
 root.classList.add('fz-viag');VIAG.t+=dt;var T=VIAG.t,D=VIAG.dur,tr=VIAG.v==='trem',per=f[1],noite=per==='noite',dir=VIAG.volta?-1:1;X.setTransform(DPR,0,0,DPR,0,0);X.imageSmoothingEnabled=false;
 vCover(bg,T,D,!!VIAG.volta);var cimg=bg;
 if(VIAG.dest==='praia'&&T>D-3){var pi=vImg(per==='noite'?'praia_noite':'praia_dia');if(pi){X.globalAlpha=Math.min(1,(T-(D-3))/1.2);vCover(pi,T-(D-3),3,false,1.06);X.globalAlpha=1;if(T>D-2)cimg=pi}}
 if(VIAG.dest!=='praia'){if(per==='tarde'){X.fillStyle='rgba(255,130,60,.16)';X.fillRect(0,0,VW,VH)}else if(noite){X.fillStyle='rgba(8,14,50,.5)';X.fillRect(0,0,VW,VH);X.fillStyle='rgba(255,255,255,.8)';for(var s_=0;s_<30;s_++)X.fillRect((s_*97)%VW,(s_*53)%(VH*.35),1,1)}}
 var C=vCor(cimg),nk=noite&&VIAG.dest!=='praia'?.55:1,gy=Math.round(VH*.76),sp=tr?240:190,off=T*sp*dir;
 /* chão da frente no tom da paisagem */
 var gg=X.createLinearGradient(0,gy-14,0,VH);gg.addColorStop(0,rgb(C,.9*nk,0));gg.addColorStop(.18,rgb(C,.85*nk,.9));gg.addColorStop(1,rgb(C,.55*nk,1));X.fillStyle=gg;X.fillRect(0,gy-14,VW,VH-gy+14);
 var vim=((VIAG.v==='carro'||(VIAG.v==='onibus'&&S.lux&&S.lux.carro))&&SP.lux_truck)||xa(tr?'trem':'onibus'),apoio;
 if(tr){/* aterro, brita, dormentes e dois trilhos */
  X.fillStyle=rgb([150,130,110],.8*nk);X.beginPath();X.moveTo(0,gy+2);X.lineTo(VW,gy+2);X.lineTo(VW,gy+40);X.lineTo(0,gy+40);X.fill();
  for(var bx=-((off%6)+6)%6;bx<VW;bx+=6){X.fillStyle=rgb([120,108,96],nk);X.fillRect(bx,gy+6+((bx*7)&3),2,1);X.fillStyle=rgb([176,160,140],nk);X.fillRect(bx+3,gy+30+((bx*5)&3),2,1)}
  for(var sx=-(((off%16)+16)%16);sx<VW+16;sx+=16){X.fillStyle=rgb([92,60,36],nk);X.fillRect(sx,gy+10,10,16);X.fillStyle=rgb([120,82,50],nk);X.fillRect(sx,gy+10,10,2)}
  X.fillStyle=rgb([90,96,108],nk);X.fillRect(0,gy+12,VW,3);X.fillStyle=rgb([200,206,216],nk);X.fillRect(0,gy+12,VW,1);
  X.fillStyle=rgb([90,96,108],nk);X.fillRect(0,gy+22,VW,4);X.fillStyle=rgb([214,220,230],nk);X.fillRect(0,gy+22,VW,1);
  apoio=gy+22}
 else{/* estrada larga com acostamento e faixa */
  X.fillStyle=rgb([150,130,100],.85*nk);X.fillRect(0,gy-2,VW,4);X.fillStyle=rgb([70,70,78],nk);X.fillRect(0,gy+2,VW,52);
  X.fillStyle=rgb([92,92,100],nk);for(var ax=-(((off%9)+9)%9);ax<VW;ax+=9){X.fillRect(ax,gy+8+((ax*3)&7),1,1);X.fillRect(ax+4,gy+38+((ax*5)&7),1,1)}
  X.fillStyle=rgb([240,230,200],nk);X.fillRect(0,gy+4,VW,2);X.fillRect(0,gy+50,VW,2);
  X.fillStyle=rgb([246,214,90],nk);for(var dx=-(((off%46)+46)%46);dx<VW;dx+=46)X.fillRect(dx,gy+26,24,3);
  X.fillStyle=rgb([150,130,100],.85*nk);X.fillRect(0,gy+54,VW,4);apoio=gy+44}
 /* moitas na frente, no tom da paisagem */
 for(var i2=-1;i2<9;i2++){var fx=((i2*96-off*1.5)%(VW+140)+VW+140)%(VW+140)-70;X.fillStyle=rgb(C,.6*nk);X.beginPath();X.ellipse(fx,VH-4,30,16,0,0,7);X.fill();X.fillStyle=rgb(C,.78*nk);X.beginPath();X.ellipse(fx+10,VH-10,18,10,0,0,7);X.fill()}
 if(vim){var sc=tr?Math.min(1.4,VW*.9/vim.width):Math.min(2.2,VW*.62/vim.width),w=vim.width*sc,hb=vBase(vim)*sc,h=vim.height*sc,ent=Math.min(1,T/1.4),sai=T>D-1.4?(T-(D-1.4))/1.4:0,x=(VW-w)/2+dir*(sai*VW-(1-ent)*VW),bob=tr?(Math.sin(T*14)>.92?-1:0):Math.round(Math.sin(T*9)*1),yb=apoio-hb+bob;
  X.fillStyle='rgba(0,0,0,.28)';X.beginPath();X.ellipse(x+w/2,apoio+1,w*.48,4,0,0,7);X.fill();
  X.save();X.translate(x+w/2,yb);if(dir<0)X.scale(-1,1);if(!tr)X.rotate(Math.sin(T*3.1)*.008);X.drawImage(vim,-w/2,0,w,h);X.restore();
  if(noite){var jn=vJanelas(vim);if(jn){X.save();X.translate(x+w/2,yb);if(dir<0)X.scale(-1,1);X.drawImage(jn,-w/2,0,w,h);var fx_=w/2-2,g_=X.createLinearGradient(fx_,0,fx_+w*.45,0);g_.addColorStop(0,'rgba(255,236,170,.45)');g_.addColorStop(1,'rgba(255,236,170,0)');X.fillStyle=g_;X.beginPath();X.moveTo(fx_,h*.72);X.lineTo(fx_+w*.45,h*.55);X.lineTo(fx_+w*.45,h*.98);X.closePath();X.fill();X.restore()}}
  if(tr){var chx=dir>0?x+w-26*sc:x+26*sc,chy=yb+8*sc;if(Math.random()<.6)VIAG.fx.push({x:chx,y:chy,r:3,a:.9,vx:dir*(-40-sp*.25),vy:-18-Math.random()*12})}else if(Math.random()<.3)VIAG.fx.push({x:dir>0?x+6:x+w-6,y:apoio-6,r:2,a:.5,vx:-dir*60,vy:-4})}
 VIAG.fx=VIAG.fx.filter(function(p){p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*9;p.a-=dt*.45;X.fillStyle='rgba(240,240,244,'+Math.max(0,p.a)+')';X.beginPath();X.arc(p.x,p.y,p.r,0,7);X.fill();return p.a>0});
 X.fillStyle='rgba(0,0,0,.35)';X.fillRect(0,VH*.06,VW,30);X.fillStyle='#fff';X.font='bold 15px Montserrat,sans-serif';X.textAlign='center';X.fillText(VIAG.volta?'De volta para casa':(VDEST[VIAG.dest]||'Viajando…'),VW/2,VH*.06+20);
 var fa=T<.5?1-T/.5:T>D-.5?(T-(D-.5))/.5:0;if(fa>0){X.fillStyle='rgba(10,14,10,'+fa+')';X.fillRect(0,0,VW,VH)}
 if(T>=D){var d=VIAG.dest,vo=VIAG.volta;VIAG=null;root.classList.remove('fz-viag');if(vo)_xxVolta(true);else xEnter(d)}};

/* ================= VIAGEM EM PIXEL ART: cenário em camadas que passa pela janela ================= */
var VPX={},VPXTOP={campo:120,floresta:125,montanha:124,praia:93,vila:122,serra:99};
function vpx(n){var im=VPX[n];if(!im){im=VPX[n]=new Image();im.src=asrc('/assets/img/fz/viagem/px/'+n+'.png?v=1')}return im.complete&&im.naturalWidth?im:null}
vImg=function(){return null};
function vCena(dest,volta){if(volta){var s=SCENE;return s==='cidade'?'vila':s==='floresta'?'floresta':s==='praia'?'praia':s==='serra'?'serra':'vila'}return dest==='praia'?'montanha':dest==='floresta'?'floresta':dest==='cidade'?'vila':dest==='serra'?'serra':'campo'}
vPreload=function(dest){vpx(vCena(dest,dest==='fazenda'));if(dest==='praia')vpx('praia');if(dest==='fazenda')vpx('campo')};
var VCEU={manha:['#5aa8f0','#bfe6ff'],tarde:['#e06a44','#fff2a0'],noite:['#121a36','#3e5aa0']};
function vChao(im){if(im._ch)return im._ch;try{var c=document.createElement('canvas');c.width=1;c.height=1;var x=c.getContext('2d');x.drawImage(im,480,143,1,1,0,0,1,1);var d=x.getImageData(0,0,1,1).data;im._ch='rgb('+d[0]+','+d[1]+','+d[2]+')'}catch(e){im._ch='#4a9a36'}return im._ch}
function vCamada(im,i,s,off,k,y0,dy){var W=320*s,x=-Math.round((((off*k)%W)+W)%W/s)*s-W*(k<0?0:0);for(var xx=x;xx<VW;xx+=W)X.drawImage(im,i*320,0,320,144,xx,y0+(dy||0),W,144*s)}
viagemDraw=function(dt){root.classList.toggle('fz-viag',!!VIAG);if(!VIAG)return;
 VIAG.t+=dt;var T=VIAG.t,D=VIAG.dur,tr=VIAG.v==='trem',per=vPer(),noite=per==='noite',dir=VIAG.volta?-1:1;X.setTransform(DPR,0,0,DPR,0,0);X.imageSmoothingEnabled=false;
 var c1=vCena(VIAG.dest,VIAG.volta),c2=VIAG.volta?'campo':VIAG.dest==='praia'?'praia':null,mx=c2&&T>D-3.2?Math.min(1,(T-(D-3.2))/1.2):0;
 var s=Math.max(2,Math.round(VH/220)),sp=tr?240:190,off=T*sp*dir,gy=Math.round(VH*.76),nk=noite?.6:1,y0=gy+(tr?40:58)-144*s,yf=VH-144*s;
 /* céu */
 var cc=VCEU[per],g=X.createLinearGradient(0,0,0,VH*.7);g.addColorStop(0,cc[0]);g.addColorStop(1,cc[1]);X.fillStyle=g;X.fillRect(0,0,VW,VH);
 if(noite){X.fillStyle='#fff6d6';for(var e=0;e<40;e++){var ex=(e*131)%VW,ey=(e*67)%(VH*.4);X.fillRect(ex,ey,(e%7)?1:2,(e%7)?1:2)}X.fillStyle='#fff2a0';X.fillRect(VW*.78|0,VH*.12|0,12,12);X.fillStyle=cc[0];X.fillRect((VW*.78|0)+4,(VH*.12|0)-2,10,10)}
 else{X.fillStyle='rgba(255,255,255,.9)';for(var n=0;n<4;n++){var nx=((n*260-off*.05)%(VW+200)+VW+200)%(VW+200)-100,ny=VH*.08+n*23%70;X.fillRect(nx|0,ny|0,56,8);X.fillRect((nx|0)+12,(ny|0)-8,28,8);X.fillRect((nx|0)+8,(ny|0)+8,40,4)}}
 function cena(nm,a,camadas){var im=vpx(nm);if(!im)return;X.globalAlpha=a;camadas.forEach(function(L){if(L===2){var top=yf+VPXTOP[nm]*s,quer=(tr?gy+30:gy+50);vCamada(im,2,s,off,1.7,yf,Math.max(0,quer-top))}else{vCamada(im,L,s,off,[.12,.38][L],y0);if(L===1){X.fillStyle=vChao(im);X.fillRect(0,y0+144*s-1,VW,VH)}}});X.globalAlpha=1}
 cena(c1,1-mx,[0,1]);if(mx>0)cena(c2,mx,[0,1]);
 /* tom do fim de tarde e da noite sobre a paisagem */
 if(per==='tarde'){X.fillStyle='rgba(224,106,68,.16)';X.fillRect(0,0,VW,VH)}else if(noite){X.fillStyle='rgba(18,26,54,.45)';X.fillRect(0,0,VW,VH)}
 var vim=((VIAG.v==='carro'||(VIAG.v==='onibus'&&S.lux&&S.lux.carro))&&SP.lux_truck)||xa(tr?'trem':'onibus'),apoio;
 if(tr){X.fillStyle=rgb([150,130,110],.8*nk);X.fillRect(0,gy+2,VW,38);
  for(var bx=-((off%6)+6)%6;bx<VW;bx+=6){X.fillStyle=rgb([120,108,96],nk);X.fillRect(bx,gy+6+((bx*7)&3),2,1);X.fillStyle=rgb([176,160,140],nk);X.fillRect(bx+3,gy+30+((bx*5)&3),2,1)}
  for(var sx=-(((off%16)+16)%16);sx<VW+16;sx+=16){X.fillStyle=rgb([92,60,36],nk);X.fillRect(sx,gy+10,10,16);X.fillStyle=rgb([120,82,50],nk);X.fillRect(sx,gy+10,10,2)}
  X.fillStyle=rgb([90,96,108],nk);X.fillRect(0,gy+12,VW,3);X.fillRect(0,gy+22,VW,4);X.fillStyle=rgb([214,220,230],nk);X.fillRect(0,gy+12,VW,1);X.fillRect(0,gy+22,VW,1);apoio=gy+22}
 else{X.fillStyle=rgb([150,130,100],.85*nk);X.fillRect(0,gy-2,VW,4);X.fillStyle=rgb([70,70,78],nk);X.fillRect(0,gy+2,VW,52);
  X.fillStyle=rgb([92,92,100],nk);for(var ax=-(((off%9)+9)%9);ax<VW;ax+=9){X.fillRect(ax,gy+8+((ax*3)&7),1,1);X.fillRect(ax+4,gy+38+((ax*5)&7),1,1)}
  X.fillStyle=rgb([240,230,200],nk);X.fillRect(0,gy+4,VW,2);X.fillRect(0,gy+50,VW,2);X.fillStyle=rgb([246,214,90],nk);for(var dx=-(((off%46)+46)%46);dx<VW;dx+=46)X.fillRect(dx,gy+26,24,3);
  X.fillStyle=rgb([150,130,100],.85*nk);X.fillRect(0,gy+54,VW,4);apoio=gy+44}
 if(vim){var sc=tr?Math.min(1.4,VW*.9/vim.width):Math.min(2.2,VW*.62/vim.width),w=vim.width*sc,hb=vBase(vim)*sc,h=vim.height*sc,ent=Math.min(1,T/1.4),sai=T>D-1.4?(T-(D-1.4))/1.4:0,x=(VW-w)/2+dir*(sai*VW-(1-ent)*VW),bob=tr?(Math.sin(T*14)>.92?-1:0):Math.round(Math.sin(T*9)*1),yb=apoio-hb+bob;
  X.fillStyle='rgba(0,0,0,.28)';X.beginPath();X.ellipse(x+w/2,apoio+1,w*.48,4,0,0,7);X.fill();
  X.save();X.translate(x+w/2,yb);if(dir<0)X.scale(-1,1);X.drawImage(vim,-w/2,0,w,h);X.restore();
  if(noite){var jn=vJanelas(vim);if(jn){X.save();X.translate(x+w/2,yb);if(dir<0)X.scale(-1,1);X.drawImage(jn,-w/2,0,w,h);var fx_=w/2-2,g_=X.createLinearGradient(fx_,0,fx_+w*.45,0);g_.addColorStop(0,'rgba(255,236,170,.45)');g_.addColorStop(1,'rgba(255,236,170,0)');X.fillStyle=g_;X.beginPath();X.moveTo(fx_,h*.72);X.lineTo(fx_+w*.45,h*.55);X.lineTo(fx_+w*.45,h*.98);X.closePath();X.fill();X.restore()}}
  if(tr){var chx=dir>0?x+w-26*sc:x+26*sc,chy=yb+8*sc;if(Math.random()<.6)VIAG.fx.push({x:chx,y:chy,r:3,a:.9,vx:dir*(-40-sp*.25),vy:-18-Math.random()*12})}else if(Math.random()<.3)VIAG.fx.push({x:dir>0?x+6:x+w-6,y:apoio-6,r:2,a:.5,vx:-dir*60,vy:-4})}
 VIAG.fx=VIAG.fx.filter(function(p){p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*9;p.a-=dt*.45;var r=Math.max(2,Math.round(p.r/2)*2);X.fillStyle='rgba(240,240,244,'+Math.max(0,p.a)+')';X.fillRect(Math.round(p.x-r/2),Math.round(p.y-r/2),r,r);return p.a>0});
 /* primeiro plano passando rápido na frente */
 cena(c1,1-mx,[2]);if(mx>0)cena(c2,mx,[2]);if(noite){X.fillStyle='rgba(18,26,54,.4)';X.fillRect(0,apoio+6,VW,VH)}
 X.fillStyle='rgba(46,26,16,.55)';X.fillRect(0,VH*.06|0,VW,32);X.fillStyle='#fff';X.font='16px FzPixel,monospace';X.textAlign='center';X.fillText(VIAG.volta?'De volta para casa':(VDEST[VIAG.dest]||'Viajando…'),VW/2,(VH*.06|0)+22);
 try{rotaDraw(T,D)}catch(e){}
 var fa=T<.5?1-T/.5:T>D-.5?(T-(D-.5))/.5:0;if(fa>0){X.fillStyle='rgba(10,14,10,'+fa+')';X.fillRect(0,0,VW,VH)}
 if(T>=D){var d=VIAG.dest,vo=VIAG.volta;VIAG=null;root.classList.remove('fz-viag');if(vo)_xxVolta(true);else xEnter(d)}};

/* ================= TELESCÓPIO: o céu para explorar, com diário ================= */
(function(){if(!CATK.x_telescopio){var c={k:'x_telescopio',n:'Telescópio',g:'lazer',c:1200,lv:4};CATK.x_telescopio=c;CATL.push(c)}
 var N={poeira:['Poeira estelar',90],meteorito:['Fragmento de meteorito',260]};
 SP.i_poeira=mk(16,16,function(x){[[4,4,'#fff6b0'],[10,3,'#ffffff'],[7,8,'#ffd23a'],[12,10,'#bfe4ff'],[4,11,'#ffffff'],[9,13,'#ffd23a']].forEach(function(p){rc(x,p[0],p[1],2,2,p[2]);rc(x,p[0]-1,p[1]+.5,4,1,p[2])})});
 SP.i_meteorito=mk(16,16,function(x){rc(x,3,5,10,8,'#2b2230');rc(x,4,4,8,10,'#2b2230');rc(x,4,5,8,7,'#5a5266');rc(x,5,5,4,3,'#7a7288');rc(x,9,9,2,2,'#3a3244');rc(x,6,10,2,1,'#ff9a3a')});
 for(var k in N)if(!ITEMS[k])ITEMS[k]={n:N[k][0],p:N[k][1],ic:'i_'+k}})();
var _dsTel=decoSprite;decoSprite=function(p,t,n){if(p.k==='x_telescopio')return xa('telescopio');return _dsTel.apply(this,arguments)};
var _usTel=usar;usar=function(pp){if(pp.k==='x_telescopio'){var st=[pp.x,Math.min(MH-1,pp.y+1)];if(blocked(st[0],st[1]))st=nearFree(st[0],st[1]);enqueue(st[0],st[1],function(){ceuAbrir()},8,8);return true}return _usTel.apply(this,arguments)};

var CEU={W:2400,H:1600,ok:false},CV=null;
function cRng(seed){var s=seed>>>0;return function(){s=(Math.imul(s^(s>>>15),2246822507)+0x9e3779b9)>>>0;return s/4294967296}}
function cHash(x,y,s){var h=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return h-Math.floor(h)}
function cNoise(x,y,s){var xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);var a=cHash(xi,yi,s),b=cHash(xi+1,yi,s),c=cHash(xi,yi+1,s),d=cHash(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function cFbm(x,y,s){return cNoise(x,y,s)*.55+cNoise(x*2.1,y*2.1,s+3)*.3+cNoise(x*4.3,y*4.3,s+7)*.15}
function hexA(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
function mix(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
/* planeta em pixel art: cor da superfície + sombra em degraus */
function cPlaneta(S_,surf,extra){var c=document.createElement('canvas');c.width=S_;c.height=S_;var x=c.getContext('2d'),im=x.createImageData(S_,S_),d=im.data,R=S_/2-1,L=[-.55,-.45,.7],ll=Math.hypot(L[0],L[1],L[2]);
 for(var py=0;py<S_;py++)for(var px=0;px<S_;px++){var nx=(px+.5-S_/2)/R,ny=(py+.5-S_/2)/R,r2=nx*nx+ny*ny;if(r2>1)continue;var nz=Math.sqrt(1-r2),col=surf(nx,ny,nz),sh=(nx*L[0]+ny*L[1]+nz*L[2])/ll;var lv=sh>.55?1.08:sh>.25?.95:sh>0?.78:sh>-.25?.5:.32;if(((px+py)&1)&&Math.abs(sh-.25)<.06)lv=.86;if(((px+py)&1)&&Math.abs(sh)<.06)lv=.64;if(r2>.9&&sh>.2)lv*=.94;var i=(py*S_+px)*4;d[i]=Math.min(255,col[0]*lv);d[i+1]=Math.min(255,col[1]*lv);d[i+2]=Math.min(255,col[2]*lv);d[i+3]=255}
 x.putImageData(im,0,0);if(extra)extra(x,S_);return c}
function crateras(seed,n){var r=cRng(seed),L=[];for(var i=0;i<n;i++)L.push([r()*1.6-.8,r()*1.6-.8,.05+r()*.14]);return L}
var CSPR={};
function cSpr(k){if(CSPR[k])return CSPR[k];var s;
 if(k==='lua'){var cr=crateras(11,26);s=cPlaneta(64,function(x,y){var b=hexA('#a3abbb'),n=cFbm(x*3+5,y*3,2);var c=mix(b,hexA('#7f8798'),n>.55?.6:0);for(var i=0;i<cr.length;i++){var q=cr[i],dd=Math.hypot(x-q[0],y-q[1]);if(dd<q[2])c=mix(c,hexA('#5e6574'),dd<q[2]*.7?.8:.3);else if(dd<q[2]*1.25)c=mix(c,hexA('#c8cfdc'),.6)}return c})}
 else if(k==='mercurio'){var cm=crateras(5,18);s=cPlaneta(32,function(x,y){var c=mix(hexA('#9c8c80'),hexA('#6e6058'),cFbm(x*4,y*4,9)>.55?.7:0);for(var i=0;i<cm.length;i++){var q=cm[i];if(Math.hypot(x-q[0],y-q[1])<q[2])c=mix(c,hexA('#504540'),.6)}return c})}
 else if(k==='venus')s=cPlaneta(44,function(x,y){var b=Math.sin(y*9+cFbm(x*2,y*3,4)*5);return b>.4?hexA('#f3e2b4'):b>-.2?hexA('#e6cc92'):hexA('#d8b878')});
 else if(k==='marte')s=cPlaneta(40,function(x,y){if(y<-.82)return hexA('#f4f0ea');var n=cFbm(x*3+2,y*3,6);return n>.62?hexA('#8c3418'):n>.5?hexA('#b84a1e'):hexA('#e06a2c')});
 else if(k==='jupiter')s=cPlaneta(72,function(x,y){var B=['#f6e2c4','#d8a070','#f2d8b2','#c4824e','#f8e8d0','#d89a64','#efd4ac'],w=y+cNoise(x*3,y*8,3)*.08,i=Math.floor((w+1)*3.6)%B.length,c=hexA(B[(i+B.length)%B.length]);var dx=(x-.25)/.22,dy=(y-.32)/.11;if(dx*dx+dy*dy<1)c=hexA(dx*dx+dy*dy<.45?'#c8502a':'#e07a46');return c});
 else if(k==='saturno'){var p=cPlaneta(56,function(x,y){var B=['#f0d8a8','#d8b480','#e8c898','#c8a070','#f4e0b8'],i=Math.floor((y+1+cNoise(x*2,y*6,8)*.06)*3)%B.length;return hexA(B[i])});s=document.createElement('canvas');s.width=120;s.height=72;var x=s.getContext('2d');function anel(front){x.save();x.translate(60,36);x.rotate(-.32);for(var r=34;r<56;r+=2){x.strokeStyle=r<40?'rgba(150,120,80,.9)':r<44?'rgba(210,180,130,.95)':r<46?'rgba(60,50,40,.5)':'rgba(190,160,110,.9)';x.lineWidth=2;x.beginPath();x.ellipse(0,0,r,r*.3,0,front?0:Math.PI,front?Math.PI:Math.PI*2);x.stroke()}x.restore()}anel(false);x.drawImage(p,32,8);anel(true)}
 else if(k==='urano')s=cPlaneta(40,function(x,y){var b=Math.sin(y*5)*.5+.5;return mix(hexA('#8ee0e6'),hexA('#6cc4d6'),b*.6)});
 else if(k==='netuno')s=cPlaneta(40,function(x,y){var b=Math.sin(y*11+cNoise(x*4,y*4,2)*4);return b>.85?hexA('#dfe8ff'):mix(hexA('#3c66dc'),hexA('#2a48b0'),cFbm(x*2,y*2,5))});
 else if(k==='plutao')s=cPlaneta(28,function(x,y){var c=hexA('#e8d2b0');if(x<-.1&&y>-.2)c=hexA('#a85a50');var hx=(x-.25)/.4,hy=(y-.15)/.4;if(hx*hx+hy*hy<1)c=hexA('#fff0dc');if(cFbm(x*4,y*4,3)>.62)c=mix(c,hexA('#8a7a6a'),.5);return c});
 else if(k==='exo')s=cPlaneta(36,function(x,y){var n=cFbm(x*2.5,y*4+1,12);return n>.62?hexA('#e8eef0'):n>.52?hexA('#8fb0b4'):hexA('#2f9aa8')});
 else if(k==='cometa'){s=document.createElement('canvas');s.width=96;s.height=40;var cx=s.getContext('2d');for(var i=0;i<70;i++){var t=i/70;cx.fillStyle='rgba('+(200+t*55|0)+','+(230+t*25|0)+',255,'+(t*.5)+')';cx.fillRect(4+t*80,20-t*4+Math.sin(i)*2*(1-t),3,2+(1-t)*8)}cx.fillStyle='#ffffff';cx.fillRect(84,14,6,6);cx.fillStyle='#bfe8ff';cx.fillRect(83,15,8,4)}
 else if(k==='ovni'){s=document.createElement('canvas');s.width=48;s.height=40;var u=s.getContext('2d');u.fillStyle='rgba(200,255,120,.35)';u.beginPath();u.moveTo(18,18);u.lineTo(30,18);u.lineTo(40,40);u.lineTo(8,40);u.fill();rcx(u,10,12,28,6,'#8a8e96');rcx(u,6,14,36,3,'#b8bcc4');rcx(u,16,6,16,7,'#2a2a34');rcx(u,22,7,4,5,'#3cbf5a');rcx(u,23,8,2,1,'#0a2a10');rcx(u,8,13,4,1,'#ffe060');rcx(u,22,13,4,1,'#ffe060');rcx(u,36,13,3,1,'#ffe060')}
 else if(k==='estacao'){s=document.createElement('canvas');s.width=56;s.height=56;var e=s.getContext('2d');e.strokeStyle='#9aa4b4';e.lineWidth=4;e.beginPath();e.arc(28,28,20,0,7);e.stroke();e.strokeStyle='#5a6474';e.lineWidth=2;[0,1,2,3].forEach(function(q){var a=q*Math.PI/2+.4;e.beginPath();e.moveTo(28,28);e.lineTo(28+Math.cos(a)*19,28+Math.sin(a)*19);e.stroke()});rcx(e,24,24,8,8,'#c8d0dc');rcx(e,6,26,6,4,'#3a6ad8');rcx(e,44,26,6,4,'#3a6ad8');e.fillStyle='#ffd23a';e.fillRect(27,10,2,2)}
 else if(/^neb/.test(k)){var P={neb_orion:['#ff5fa8','#8a4ae0','#3aa0ff'],neb_carang:['#ff8a3a','#3ad0c8','#ffd27a'],neb_olho:['#3ad0ff','#ff5050','#9affe0']}[k],sd=k.length*7;s=document.createElement('canvas');s.width=96;s.height=72;var nx_=s.getContext('2d');for(var y=0;y<72;y++)for(var x2=0;x2<96;x2++){var dx2=(x2-48)/44,dy2=(y-36)/32,rr=Math.hypot(dx2,dy2),f=cFbm(x2/18,y/18,sd)*(1-rr);if(k==='neb_olho')f=(1-Math.abs(rr-.55)*3)*cFbm(x2/14,y/14,sd);if(f<.18)continue;var ci=f>.45?2:f>.3?1:0;if(((x2+y))&1&&f<.24)continue;nx_.fillStyle=P[ci];nx_.globalAlpha=Math.min(.9,f*1.4);nx_.fillRect(x2,y,1,1)}nx_.globalAlpha=1}
 else if(/^gal/.test(k)){var G={gal_andromeda:['#fff3b0','#c8e08a','#6aa860'],gal_magalhaes:['#ffffff','#c8d8ff','#7a8ad8'],gal_sombrero:['#fff0d8','#e0b080','#7a5030']}[k];s=document.createElement('canvas');s.width=96;s.height=64;var g=s.getContext('2d');g.save();g.translate(48,32);g.rotate(k==='gal_sombrero'?0:-.45);for(var i3=0;i3<900;i3++){var a=i3*.11,rad=i3/900*40,sx2,sy2;if(k==='gal_magalhaes'){sx2=(cHash(i3,1,2)-.5)*60;sy2=(cHash(i3,2,2)-.5)*26}else{sx2=Math.cos(a)*rad;sy2=Math.sin(a)*rad*.32}var ci2=rad<8?0:rad<22?1:2;g.fillStyle=G[ci2];g.globalAlpha=k==='gal_magalhaes'?.5:.8;g.fillRect(Math.round(sx2),Math.round(sy2),2,2)}g.globalAlpha=1;if(k==='gal_sombrero'){g.fillStyle='#2a1a10';g.fillRect(-40,0,80,2)}g.fillStyle=G[0];g.fillRect(-3,-2,6,4);g.restore()}
 return CSPR[k]=s}
function rcx(x,a,b,w,h,c){x.fillStyle=c;x.fillRect(a,b,w,h)}
var COBJ=[{id:'lua',n:'Lua',t:'lua',r:46,x:600,y:420,d:'Nosso satélite natural. As manchas escuras são planícies de lava antiga e as crateras são marcas de rochas que caíram nela. Procure os brilhinhos: tem tesouro!',pr:40},
 {id:'mercurio',n:'Mercúrio',t:'planeta',r:2.2,d:'O planeta mais perto do Sol e o menor de todos. Um ano lá dura só 88 dias!',pr:120},
 {id:'venus',n:'Vênus',t:'planeta',r:3.2,d:'O planeta mais quente, coberto de nuvens amarelas. É a "estrela d’alva" que aparece no começo e no fim do dia.',pr:120},
 {id:'marte',n:'Marte',t:'planeta',r:2.8,d:'O planeta vermelho. A cor vem da ferrugem no chão, e nos polos tem gelo.',pr:150},
 {id:'jupiter',n:'Júpiter',t:'planeta',r:6,d:'O maior planeta do Sistema Solar. A Grande Mancha Vermelha é uma tempestade maior que a Terra.',pr:180},
 {id:'saturno',n:'Saturno',t:'planeta',r:5,d:'Famoso pelos anéis, feitos de gelo e pedrinhas. Ele é tão leve que boiaria numa banheira gigante.',pr:200},
 {id:'urano',n:'Urano',t:'planeta',r:3.4,d:'Gira deitado de lado! Sua cor azul-esverdeada vem do gás metano.',pr:220},
 {id:'netuno',n:'Netuno',t:'planeta',r:3.3,d:'O planeta mais distante, com os ventos mais fortes do Sistema Solar.',pr:240},
 {id:'plutao',n:'Plutão',t:'planeta',r:1.6,d:'Planeta-anão lá no fim do Sistema Solar, com uma planície em forma de coração.',pr:300},
 {id:'exo',n:'Planeta azul distante',t:'planeta',r:1.4,d:'Um exoplaneta, um mundo que gira em volta de outra estrela. Só com muito zoom!',pr:500},
 {id:'neb_orion',n:'Nebulosa de Órion',t:'nebulosa',r:40,d:'Uma nuvem enorme de gás onde estrelas novas estão nascendo.',pr:160},
 {id:'neb_carang',n:'Nebulosa do Caranguejo',t:'nebulosa',r:34,d:'O que sobrou de uma estrela que explodiu há quase mil anos.',pr:180},
 {id:'neb_olho',n:'Nebulosa Olho de Deus',t:'nebulosa',r:30,d:'Um anel de gás soltado por uma estrela parecida com o Sol, já no fim da vida.',pr:200},
 {id:'gal_andromeda',n:'Galáxia de Andrômeda',t:'galaxia',r:42,d:'A galáxia grande mais perto da nossa. Tem bilhões de estrelas e um dia vai se juntar à Via Láctea.',pr:220},
 {id:'gal_magalhaes',n:'Grande Nuvem de Magalhães',t:'galaxia',r:40,d:'Uma galáxia pequena, vizinha da nossa, que dá para ver no céu do Hemisfério Sul.',pr:200},
 {id:'gal_sombrero',n:'Galáxia do Sombreiro',t:'galaxia',r:30,d:'Parece um chapéu visto de lado, com uma faixa escura de poeira no meio.',pr:240}];
var CONST=[{id:'c_cruzeiro',n:'Cruzeiro do Sul',d:'A constelação mais famosa do céu do Brasil. Aponta para o Sul e está na nossa bandeira.',p:[[0,-40],[0,40],[-28,0],[26,-6],[10,22]],l:[[0,1],[2,3]]},
 {id:'c_orion',n:'Órion (Três Marias)',d:'O caçador do céu. As três estrelas do cinto são as Três Marias.',p:[[-40,-60],[40,-56],[-10,0],[0,-2],[10,-4],[-36,60],[44,56]],l:[[0,2],[1,4],[2,3],[3,4],[2,5],[4,6]]},
 {id:'c_escorpiao',n:'Escorpião',d:'Tem a forma de um escorpião com a cauda curvada. A estrela vermelha Antares é o coração dele.',p:[[-60,-30],[-40,-20],[-20,-6],[0,6],[16,24],[24,44],[18,62],[4,70],[-8,62]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8]]},
 {id:'c_ursa',n:'Ursa Maior',d:'Sete estrelas formam uma panela grande. No Brasil ela aparece baixinha no céu do Norte.',p:[[-60,0],[-36,-6],[-14,-2],[4,6],[30,2],[34,26],[8,28]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3]]},
 {id:'c_lira',n:'Lira',d:'Pequena, com a estrela Vega, uma das mais brilhantes do céu.',p:[[0,-30],[-12,-6],[12,-4],[-10,24],[14,26]],l:[[0,1],[0,2],[1,2],[1,3],[2,4],[3,4]]}];
var CEXTRA=[{id:'meteoros',n:'Chuva de meteoros',t:'evento',d:'Pedrinhas do espaço que entram no ar e queimam, virando riscos de luz. Toque num risco para pegar a lembrança!',pr:150},
 {id:'cometa',n:'Cometa',t:'raro',d:'Uma bola de gelo e poeira com uma cauda brilhante. Aparece de vez em quando!',pr:400},
 {id:'ovni',n:'Disco voador?!',t:'raro',d:'Você viu um disco voador! Ninguém vai acreditar… Easter egg raríssimo.',pr:1500},
 {id:'estacao',n:'Estação espacial perdida',t:'raro',d:'Uma estação misteriosa girando lá longe. De quem será? Easter egg raríssimo.',pr:1200}];
function ceuMonta(){if(CEU.ok)return;CEU.ok=true;var r=cRng(20261220),W=CEU.W,H=CEU.H;
 CEU.st=[];for(var i=0;i<2600;i++){var x=r()*W,y=r()*H,band=Math.abs((y-H*.5)-(x-W*.5)*.45)<140?1:0;if(!band&&r()<.25)continue;var b=r(),big=b>.985;CEU.st.push({x:x,y:y,a:.25+b*.75,s:.6+r()*2.4,p:r()*7,big:big,c:b>.9?['#ffffff','#fff2c8','#c8e4ff','#ffd0c0'][Math.floor(r()*4)]:'#ffffff'})}
 COBJ.forEach(function(o){if(o.id==='lua')return;for(var k=0;k<40;k++){o.x=120+r()*(W-240);o.y=120+r()*(H-240);if(Math.hypot(o.x-600,o.y-420)<200)continue;if(COBJ.some(function(q){return q!==o&&q.x!=null&&Math.hypot(q.x-o.x,q.y-o.y)<170}))continue;break}});
 CONST.forEach(function(c){for(var k=0;k<160;k++){c.x=180+r()*(W-360);c.y=160+r()*(H-320);if(COBJ.some(function(q){return Math.hypot(q.x-c.x,q.y-c.y)<170}))continue;if(CONST.some(function(q){return q!==c&&q.x!=null&&Math.hypot(q.x-c.x,q.y-c.y)<(k<80?300:230)&&cMesOk(q)===cMesOk(c)}))continue;break}});
 var mw=document.createElement('canvas');mw.width=W/4;mw.height=H/4;var m=mw.getContext('2d');for(var y=0;y<mw.height;y++)for(var x=0;x<mw.width;x++){var dd=Math.abs((y-mw.height*.5)-(x-mw.width*.5)*.45),f=Math.max(0,1-dd/36)*cFbm(x/14,y/14,4);if(f<.12)continue;if(((x+y)&1)&&f<.2)continue;m.fillStyle='rgba('+(150+f*80|0)+','+(140+f*60|0)+','+(200+f*40|0)+','+Math.min(.5,f*.7)+')';m.fillRect(x,y,1,1)}CEU.mw=mw}
function ceuS(){S.ceu=S.ceu||{d:{},b:{}};var td=today();if(S.ceu.bd!==td){S.ceu.bd=td;S.ceu.b={}}return S.ceu}
function cBrilhos(o){var r=cRng(hshS(today()+o.id)),L=[],n=o.id==='lua'?5:2;for(var i=0;i<n;i++){var a=r()*7,d=Math.sqrt(r())*.75;L.push([Math.cos(a)*d,Math.sin(a)*d,i])}return L}
function ceuAbrir(){ceuMonta();var o=$('fzCeu');if(!o){o=document.createElement('div');o.id='fzCeu';o.className='fz-ceu';o.innerHTML='<canvas id="fzCeuC"></canvas><div class="fz-ceubar"><b>🔭 Telescópio</b><button data-c="diario">Diário</button><button data-c="menos">−</button><button data-c="mais">+</button><button data-c="fechar">Fechar</button></div><div class="fz-ceumsg" id="fzCeuM"></div><div class="fz-ceudia" id="fzCeuD"></div>';root.appendChild(o);
  o.querySelector('.fz-ceubar').addEventListener('click',function(e){var b=e.target.closest('[data-c]');if(!b)return;var c=b.dataset.c;if(c==='fechar')ceuFechar();if(c==='mais')cZoom(1.5,VW/2,VH/2);if(c==='menos')cZoom(1/1.5,VW/2,VH/2);if(c==='diario')cDiario()});
  var cv=o.querySelector('canvas'),pts={},last=null,moved=0,pinch=null;
  cv.addEventListener('pointerdown',function(e){cv.setPointerCapture(e.pointerId);pts[e.pointerId]={x:e.clientX,y:e.clientY};moved=0;var k=Object.keys(pts);if(k.length===2){var a=pts[k[0]],b=pts[k[1]];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z:CV.z}}});
  cv.addEventListener('pointermove',function(e){var p=pts[e.pointerId];if(!p)return;var dx=e.clientX-p.x,dy=e.clientY-p.y;var k=Object.keys(pts);if(k.length===2&&pinch){p.x=e.clientX;p.y=e.clientY;var a=pts[k[0]],b=pts[k[1]],d=Math.hypot(a.x-b.x,a.y-b.y),R=cv.getBoundingClientRect();cZoomTo(pinch.z*d/pinch.d,(a.x+b.x)/2-R.left,(a.y+b.y)/2-R.top);moved=99;return}p.x=e.clientX;p.y=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);CV.x-=dx/CV.z;CV.y-=dy/CV.z;cClamp()});
  function up(e){var p=pts[e.pointerId];delete pts[e.pointerId];if(Object.keys(pts).length<2)pinch=null;if(p&&moved<8){var R=cv.getBoundingClientRect();cTap(e.clientX-R.left,e.clientY-R.top)}}
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',function(e){delete pts[e.pointerId];pinch=null});
  cv.addEventListener('wheel',function(e){e.preventDefault();var R=cv.getBoundingClientRect();cZoom(e.deltaY<0?1.15:1/1.15,e.clientX-R.left,e.clientY-R.top)},{passive:false});
  cv.addEventListener('dblclick',function(e){var R=cv.getBoundingClientRect();cZoom(2,e.clientX-R.left,e.clientY-R.top)})}
 o.style.display='block';$('fzCeuD').style.display='none';var zmin=Math.max(VW/CEU.W,VH/CEU.H);CV={x:CEU.W*.3,y:CEU.H*.3,z:zmin*1.6,zmin:zmin,t:0,met:[],nm:15+Math.random()*25,raro:null,last:performance.now(),msgT:0};
 var rr=Math.random();if(rr<.04)CV.raro={id:'ovni',x:200+Math.random()*(CEU.W-400),y:200+Math.random()*(CEU.H-400),r:5,vx:12};else if(rr<.07)CV.raro={id:'estacao',x:200+Math.random()*(CEU.W-400),y:200+Math.random()*(CEU.H-400),r:5,vx:0};else if(rr<.17)CV.raro={id:'cometa',x:200+Math.random()*(CEU.W-400),y:200+Math.random()*(CEU.H-400),r:7,vx:-4};
 cMsg(isNight()?(FZPC?'Arraste para procurar e aproxime com a rodinha do mouse ou +. Estrelas piscam, planetas não!':'Arraste para procurar e aproxime com dois dedos ou +. Estrelas piscam, planetas não!'):'De dia o céu fica claro e só a Lua aparece. Volte à noite para ver tudo!',5);cClamp();requestAnimationFrame(cLoop)}
function ceuFechar(){var o=$('fzCeu');if(o)o.style.display='none';CV=null;save();hud()}
function cClamp(){if(!CV)return;var hw=VW/2/CV.z,hh=VH/2/CV.z;CV.x=Math.max(hw,Math.min(CEU.W-hw,CV.x));CV.y=Math.max(hh,Math.min(CEU.H-hh,CV.y))}
function cZoomTo(z,sx,sy){var wx=CV.x+(sx-VW/2)/CV.z,wy=CV.y+(sy-VH/2)/CV.z;CV.z=Math.max(CV.zmin,Math.min(14,z));CV.x=wx-(sx-VW/2)/CV.z;CV.y=wy-(sy-VH/2)/CV.z;cClamp()}
function cZoom(f,sx,sy){cZoomTo(CV.z*f,sx,sy)}
function cMsg(t,s){var m=$('fzCeuM');if(!m)return;m.innerHTML=t;m.classList.add('on');CV&&(CV.msgT=s||3.5)}
function cSc(x,y){return[(x-CV.x)*CV.z+VW/2,(y-CV.y)*CV.z+VH/2]}
function cLoop(now_){if(!CV)return;requestAnimationFrame(cLoop);var dt=Math.min(.1,(now_-CV.last)/1000);CV.last=now_;CV.t+=dt;if(CV.msgT>0){CV.msgT-=dt;if(CV.msgT<=0){var m=$('fzCeuM');if(m)m.classList.remove('on')}}
 var c=$('fzCeuC'),d=DPR;if(c.width!==Math.round(VW*d)){c.width=Math.round(VW*d);c.height=Math.round(VH*d)}var x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.imageSmoothingEnabled=false;var noite=isNight(),T=CV.t,z=CV.z;
 var g=x.createLinearGradient(0,0,0,VH);g.addColorStop(0,noite?'#070a1c':'#3a7ac8');g.addColorStop(1,noite?'#141a38':'#8ec4ee');x.fillStyle=g;x.fillRect(0,0,VW,VH);
 var x0=CV.x-VW/2/z,y0=CV.y-VH/2/z,x1=CV.x+VW/2/z,y1=CV.y+VH/2/z;
 if(noite){x.globalAlpha=.75;x.imageSmoothingEnabled=true;x.drawImage(CEU.mw,x0/4,y0/4,(x1-x0)/4,(y1-y0)/4,0,0,VW,VH);x.globalAlpha=1;x.imageSmoothingEnabled=false;
  CEU.st.forEach(function(s){if(s.x<x0||s.x>x1||s.y<y0||s.y>y1)return;var p=cSc(s.x,s.y),tw=.55+.45*Math.sin(T*s.s+s.p),a=s.a*tw;x.globalAlpha=a;x.fillStyle=s.c;var sz=s.big?2:1;x.fillRect(Math.round(p[0]),Math.round(p[1]),sz,sz);if(s.big&&tw>.8){x.globalAlpha=a*.6;x.fillRect(Math.round(p[0])-2,Math.round(p[1])+.5,6,1);x.fillRect(Math.round(p[0])+.5,Math.round(p[1])-2,1,6)}});x.globalAlpha=1;
  var CS=ceuS();CONST.forEach(function(cn){var vis=cn.x>x0-120&&cn.x<x1+120&&cn.y>y0-120&&cn.y<y1+120;if(!vis)return;var f=Math.max(1,z/1.2),P=cn.p.map(function(q){return cSc(cn.x+q[0],cn.y+q[1])});if(CS.d[cn.id]){x.strokeStyle='rgba(140,200,255,.45)';x.lineWidth=1;cn.l.forEach(function(l){x.beginPath();x.moveTo(P[l[0]][0]+.5,P[l[0]][1]+.5);x.lineTo(P[l[1]][0]+.5,P[l[1]][1]+.5);x.stroke()});x.fillStyle='rgba(180,220,255,.8)';x.font='600 10px Montserrat,sans-serif';x.textAlign='center';x.fillText(cn.n,P[0][0],P[0][1]-10)}
   P.forEach(function(p,i){var tw=.65+.35*Math.sin(T*2+i*1.7+cn.x);x.globalAlpha=tw;x.fillStyle='#eef6ff';x.fillRect(Math.round(p[0])-1,Math.round(p[1])-1,3,3);x.fillStyle='rgba(200,230,255,.5)';x.fillRect(Math.round(p[0])-3,Math.round(p[1]),7,1);x.fillRect(Math.round(p[0]),Math.round(p[1])-3,1,7);x.globalAlpha=1})});
  CV.met=CV.met.filter(function(m){m.t+=dt;var p=cSc(m.x+m.vx*m.t,m.y+m.vy*m.t);m.sx=p[0];m.sy=p[1];var a=Math.max(0,1-m.t/m.d);x.strokeStyle='rgba(255,250,220,'+a+')';x.lineWidth=2;x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(p[0]-m.vx*.12*z*.3,p[1]-m.vy*.12*z*.3);x.stroke();return m.t<m.d});
  CV.nm-=dt;if(CV.nm<=0){CV.nm=30+Math.random()*45;var mx=x0+Math.random()*(x1-x0),my=y0+Math.random()*(y1-y0)*.6;CV.met.push({x:mx,y:my,vx:(140+Math.random()*100)/z*1.4,vy:(80+Math.random()*60)/z*1.4,t:0,d:.9})}}
 /* objetos: planetas não piscam; com pouco zoom são só pontinhos */
 var CS2=ceuS();COBJ.forEach(function(o){if(!noite&&o.id!=='lua')return;if(o.x+o.r*3<x0||o.x-o.r*3>x1||o.y+o.r*3<y0||o.y-o.r*3>y1)return;var p=cSc(o.x,o.y),R=o.r*z;
  if(o.t==='planeta'&&R<3.5){x.fillStyle=o.id==='marte'?'#ffb080':o.id==='netuno'||o.id==='urano'||o.id==='exo'?'#bfe4ff':'#fff4dc';x.fillRect(Math.round(p[0]),Math.round(p[1]),R>1.6?2:1,R>1.6?2:1);return}
  var sp=cSpr(o.id),sc=(2*R)/(o.id==='saturno'?56:sp.width);if(o.t==='nebulosa'||o.t==='galaxia'){x.globalAlpha=Math.min(1,.25+R/120);sc=(2*R)/sp.width}x.drawImage(sp,Math.round(p[0]-sp.width*sc/2),Math.round(p[1]-sp.height*sc/2),Math.round(sp.width*sc),Math.round(sp.height*sc));x.globalAlpha=1;
  if(CS2.d[o.id]&&R>14){x.fillStyle='rgba(255,255,255,.75)';x.font='600 10px Montserrat,sans-serif';x.textAlign='center';x.fillText(o.n,p[0],p[1]+R+12)}
  if((o.id==='lua'&&R>70)||(o.t==='planeta'&&R>26&&CS2.d[o.id])){cBrilhos(o).forEach(function(b){var key=o.id+b[2];if(CS2.b[key])return;var bx=p[0]+b[0]*R,by=p[1]+b[1]*R,tw=(Math.sin(T*5+b[2])+1)/2;x.fillStyle='rgba(255,246,170,'+(.5+tw*.5)+')';x.fillRect(Math.round(bx)-1,Math.round(by)-1,3,3);x.fillRect(Math.round(bx)-3,Math.round(by),7,1);x.fillRect(Math.round(bx),Math.round(by)-3,1,7)})}});
 var ra=CV.raro;if(ra&&noite){ra.x+=ra.vx*dt;var pr=cSc(ra.x,ra.y),RR=ra.r*z;if(RR<3.5){x.fillStyle=ra.id==='ovni'&&(T*3|0)%2?'#a0ff90':'#ffffff';x.fillRect(Math.round(pr[0]),Math.round(pr[1]),1,1)}else{var s2=cSpr(ra.id),k2=2*RR/Math.max(s2.width,s2.height)*1.6;x.save();x.translate(pr[0],pr[1]+(ra.id==='ovni'?Math.sin(T*3)*RR*.1:0));if(ra.id==='estacao')x.rotate(T*.4);x.drawImage(s2,-s2.width*k2/2,-s2.height*k2/2,s2.width*k2,s2.height*k2);x.restore()}}
 var g2=x.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.42,VW/2,VH/2,Math.max(VW,VH)*.75);g2.addColorStop(0,'rgba(0,0,0,0)');g2.addColorStop(1,'rgba(0,0,0,.65)');x.fillStyle=g2;x.fillRect(0,0,VW,VH);
 x.fillStyle='rgba(255,255,255,.6)';x.font='600 10px Montserrat,sans-serif';x.textAlign='left';x.fillText('zoom '+(z/CV.zmin).toFixed(1)+'×',10,VH-12)}
function cDescobre(id,n,pr,extraMsg){var CS=ceuS();if(CS.d[id])return false;CS.d[id]=now();S.coins+=pr;gain(Math.round(pr/10),0);SFX.up();cMsg('✨ Descoberta: <b>'+n+'</b>! +'+pr+' moedas. Veja no Diário.'+(extraMsg||''),4.5);save();return true}
function cTap(sx,sy){if(!CV)return;var w=[CV.x+(sx-VW/2)/CV.z,CV.y+(sy-VH/2)/CV.z],z=CV.z,noite=isNight(),CS=ceuS();
 /* brilhinhos na Lua e nos planetas */
 for(var i=0;i<COBJ.length;i++){var o=COBJ[i];if(!noite&&o.id!=='lua')continue;var R=o.r*z;if(!((o.id==='lua'&&R>70)||(o.t==='planeta'&&R>26&&CS.d[o.id])))continue;var p=cSc(o.x,o.y),bs=cBrilhos(o);for(var j=0;j<bs.length;j++){var b=bs[j],key=o.id+b[2];if(CS.b[key])continue;if(Math.hypot(sx-(p[0]+b[0]*R),sy-(p[1]+b[1]*R))<12){CS.b[key]=1;cPremio(o);return}}}
 for(var m=0;m<CV.met.length;m++){var me=CV.met[m];if(me.sx!=null&&cMetPerto(me,sx,sy)){CV.met.splice(m,1);if(!cDescobre('meteoros','Chuva de meteoros',150)){if(Math.random()<.35){add('meteorito',1);cMsg('Você pegou um fragmento de meteorito!',3)}else{add('poeira',1);cMsg('+1 poeira estelar do meteoro!',3)}}else add('meteorito',1);save();return}}
 if(cPzTap(sx,sy))return;var ra=CV.raro;if(ra&&noite){var pr2=cSc(ra.x,ra.y),RR=ra.r*z;if(RR>=8&&Math.hypot(sx-pr2[0],sy-pr2[1])<RR*1.6+10){var E=CEXTRA.filter(function(e){return e.id===ra.id})[0];if(!cDescobre(E.id,E.n,E.pr))cMsg(E.n+' de novo! Que sorte.',3);else if(E.id!=='cometa'){add('meteorito',2);add('poeira',5)}CV.raro=null;return}}
 if(noite)for(var c2=0,CVv=cConstVis();c2<CVv.length;c2++){var cn=CVv[c2];for(var q=0;q<cn.p.length;q++){var pp=cSc(cn.x+cn.p[q][0]*CK,cn.y+cn.p[q][1]*CK);if(Math.hypot(sx-pp[0],sy-pp[1])<30){if(!cDescobre(cn.id,cn.n,120))cMsg(cn.n,2.5);return}}}
 for(var k=0;k<COBJ.length;k++){var ob=COBJ[k];if(!noite&&ob.id!=='lua')continue;var pp2=cSc(ob.x,ob.y),R2=ob.r*z,dd=Math.hypot(sx-pp2[0],sy-pp2[1]);if(dd<Math.max(R2,6)+8){if(ob.t==='planeta'&&R2<10){cMsg('Tem alguma coisa aqui… aproxime mais!',2.5);return}if((ob.t==='nebulosa'||ob.t==='galaxia')&&R2<40){cMsg('Uma mancha difusa… dê mais zoom!',2.5);return}if(!cDescobre(ob.id,ob.n,ob.pr))cMsg(ob.n+(ob.id==='lua'?': procure os brilhinhos!':''),2.5);return}}}
function cPremio(o){var r=Math.random(),msg;if(r<.4){var c=20+Math.floor(Math.random()*60);S.coins+=c;msg='+'+c+' moedas'}else if(r<.75){add('poeira',1+(Math.random()<.4?1:0));msg='poeira estelar'}else if(r<.92){var gm=['ametista','safira','quartzo','topazio'][Math.floor(Math.random()*4)];add(gm,1);msg='1 '+(ITEMS[gm]?ITEMS[gm].n.toLowerCase():gm)}else{add('meteorito',1);msg='um fragmento de meteorito'}SFX.coin();gain(3,0);cMsg('Brilhinho '+(o.id==='lua'?'na Lua':'em '+o.n)+': '+msg+'!',3);save()}
function cThumb(id){var s=cSpr(id);if(!s)return'';var c=document.createElement('canvas');c.width=48;c.height=48;var x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle='#0b1028';x.fillRect(0,0,48,48);var k=40/Math.max(s.width,s.height);x.drawImage(s,24-s.width*k/2,24-s.height*k/2,s.width*k,s.height*k);return c.toDataURL()}
function cThumbC(cn){var c=document.createElement('canvas');c.width=48;c.height=48;var x=c.getContext('2d');x.fillStyle='#0b1028';x.fillRect(0,0,48,48);x.strokeStyle='#8cc8ff';cn.l.forEach(function(l){var a=cn.p[l[0]],b=cn.p[l[1]];x.beginPath();x.moveTo(24+a[0]*.28,24+a[1]*.28);x.lineTo(24+b[0]*.28,24+b[1]*.28);x.stroke()});x.fillStyle='#fff';cn.p.forEach(function(p){x.fillRect(23+p[0]*.28,23+p[1]*.28,2,2)});return c.toDataURL()}
function cDiario(){var D=$('fzCeuD');if(D.style.display==='block'){D.style.display='none';return}var CS=ceuS(),tot=0,ach=0,h='<div class="fz-ceudh"><b>📖 Diário do céu</b><button data-x="1">Fechar</button></div>';
 function item(id,n,d,th,t){tot++;var ok=!!CS.d[id];if(ok)ach++;return'<div class="fz-ceui'+(ok?'':' no')+'"><img src="'+(ok?th:'')+'" alt=""><div><b>'+(ok?n:'???')+'</b><small>'+(ok?d:t)+'</small></div></div>'}
 var sec=function(tt,arr){return'<h4>'+tt+'</h4>'+arr.join('')};
 var pl=COBJ.filter(function(o){return o.t==='planeta'||o.t==='lua'}).map(function(o){return item(o.id,o.n,o.d,cThumb(o.id),o.t==='lua'?'Está bem à vista!':'Um pontinho que não pisca… precisa de muito zoom.')}),
  cs=CONST.map(function(c){return item(c.id,c.n,c.d,cThumbC(c),'Um desenho de estrelas. Toque numa estrela dele.')}),
  nb=COBJ.filter(function(o){return o.t==='nebulosa'}).map(function(o){return item(o.id,o.n,o.d,cThumb(o.id),'Uma nuvem colorida e apagadinha.')}),
  gl=COBJ.filter(function(o){return o.t==='galaxia'}).map(function(o){return item(o.id,o.n,o.d,cThumb(o.id),'Uma mancha em espiral bem longe.')}),
  ex=CEXTRA.map(function(e){return item(e.id,e.n,e.d,e.id==='meteoros'?cThumb('cometa'):cThumb(e.id),e.t==='raro'?'Raríssimo. Só aparece de vez em quando…':'Fique de olho nos riscos de luz.')});
 h+=sec('Lua e planetas',pl)+sec('Constelações',cs)+sec('Nebulosas',nb)+sec('Galáxias',gl)+sec('Eventos e raridades',ex);
 D.innerHTML=h.replace('📖 Diário do céu','📖 Diário do céu · '+ach+'/'+tot);D.style.display='block';D.querySelector('[data-x]').onclick=function(){D.style.display='none'}}

/* ===== céu v2: muito mais estrelas, nuvens roxas, chuva de meteoros, ocular e telescópio com cores ===== */
var TELR={tubo:[
 {n:'Azul',c:null,m:'#0192e3'},
 {n:'Vermelho',c:['#2a0610','#5a0c1c','#8e1426','#c42032','#ec4a4a','#ff8c7a']},
 {n:'Verde',c:['#06240f','#0c4420','#146a30','#1f9442','#3ec25a','#86e888']},
 {n:'Roxo',c:['#1a0a34','#32145e','#4c1f8a','#6a32b8','#9258e0','#c09cff']},
 {n:'Rosa',c:['#3a0a2a','#6a1448','#a02068','#d03a8c','#f070b0','#ffb0d8']},
 {n:'Laranja',c:['#3a1404','#6a2808','#a0400c','#d86414','#ff9030','#ffc070']},
 {n:'Preto',c:['#08080c','#141420','#22222e','#343444','#4c4c60','#7a7a90']},
 {n:'Branco',c:['#5a6070','#8a90a0','#b0b6c4','#d0d4de','#e8ecf2','#ffffff']}],
 tripe:[
 {n:'Dourado',c:null,m:'#feb125'},
 {n:'Prata',c:['#40444c','#6a707a','#9aa0aa','#c4c8d0','#e4e8ee']},
 {n:'Madeira',c:['#3a2210','#5e3a1c','#86562c','#a87440','#c8965c']},
 {n:'Preto',c:['#0c0c10','#1c1c24','#2e2e3a','#444452','#60606e']},
 {n:'Vermelho',c:['#4a0a10','#7a121c','#b01e28','#e03a3a','#ff7a6a']},
 {n:'Azul',c:['#0a1a40','#14306a','#1e4a9a','#3070cc','#60a0f0']},
 {n:'Rosa',c:['#4a0a30','#7a1450','#b02474','#e04a9c','#ff8ac8']}]};
function telCor(){S.telCor=S.telCor||{t:0,p:0};return S.telCor}
function cHue(r,g,b){var mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;if(!d)return 0;var h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;return h<0?h+360:h}
function cHex(h){var n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]}
var TELC={};
function telSpr(tc){var b=xa('telescopio');if(!b)return null;tc=tc||telCor();var k=tc.t+'_'+tc.p;if(TELC[k]&&TELC[k].src===b)return TELC[k].c;
 var c=document.createElement('canvas');c.width=b.width;c.height=b.height;var x=c.getContext('2d');x.drawImage(b,0,0);
 var R1=(TELR.tubo[tc.t]||TELR.tubo[0]).c,R2=(TELR.tripe[tc.p]||TELR.tripe[0]).c;
 if(R1||R2){var im=x.getImageData(0,0,c.width,c.height),d=im.data,cl=[],G={t:[999,-1],p:[999,-1]};
  for(var i=0;i<d.length;i+=4){cl.push(null);if(!d[i+3])continue;var r=d[i],g=d[i+1],bb=d[i+2],mx=Math.max(r,g,bb),mn=Math.min(r,g,bb),s=mx?(mx-mn)/mx:0,h=cHue(r,g,bb),L=.3*r+.59*g+.11*bb,q=null;
   if(r===20&&g===14&&bb===30)continue;
   if(s>.45&&h>=196&&h<=240)q='t';else if(s>.45&&h>=18&&h<=62)q='p';
   if(!q)continue;cl[cl.length-1]=[q,L];G[q][0]=Math.min(G[q][0],L);G[q][1]=Math.max(G[q][1],L)}
  for(var j=0;j<cl.length;j++){var e=cl[j];if(!e)continue;var ramp=e[0]==='t'?R1:R2;if(!ramp)continue;var gg=G[e[0]],t=gg[1]>gg[0]?(e[1]-gg[0])/(gg[1]-gg[0]):.5,col=cHex(ramp[Math.round(t*(ramp.length-1))]);d[j*4]=col[0];d[j*4+1]=col[1];d[j*4+2]=col[2]}
  x.putImageData(im,0,0)}
 TELC[k]={src:b,c:c};return c}
var _dsTel2=decoSprite;decoSprite=function(p,t,n){if(p.k==='x_telescopio')return telSpr()||xa('telescopio');return _dsTel2.apply(this,arguments)};
function telCorPainel(){var D=$('fzCeuK');if(!D)return;if(D.style.display==='block'){D.style.display='none';return}$('fzCeuD').style.display='none';
 var tc=telCor(),pv=telSpr(),h='<div class="fz-ceudh"><b>🎨 Cores do telescópio</b><button data-x="1">Pronto</button></div>';
 if(pv){var c=document.createElement('canvas');c.width=pv.width*6;c.height=pv.height*6;var x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(pv,0,0,c.width,c.height);h+='<div class="fz-telpv"><img src="'+c.toDataURL()+'"></div>'}
 [['tubo','Tubo','t'],['tripe','Tripé','p']].forEach(function(g){h+='<h4>'+g[1]+'</h4><div class="fz-telsw">';TELR[g[0]].forEach(function(o,i){var col=o.c?o.c[Math.floor(o.c.length*.6)]:o.m;h+='<button data-g="'+g[2]+'" data-i="'+i+'" class="'+(tc[g[2]]===i?'on':'')+'" style="background:'+col+'"><span>'+o.n+'</span></button>'});h+='</div>'});
 D.innerHTML=h;D.style.display='block';
 D.onclick=function(e){if(e.target.closest('[data-x]')){D.style.display='none';return}var b=e.target.closest('[data-g]');if(!b)return;tc[b.dataset.g]=+b.dataset.i;save();beep(880,.04,'triangle',.04);D.style.display='none';telCorPainel()}}

/* ---------- montagem do céu v2 ---------- */
var CEU2=null;
function ceu2Monta(){if(CEU2)return;ceuMonta();var r=cRng(77712345),W=CEU.W,H=CEU.H,G=160,cells={};CEU2={G:G,cells:cells,nuv:[]};
 function put(s){var k=(s.x/G|0)+','+(s.y/G|0);(cells[k]=cells[k]||[]).push(s)}
 CEU.st.forEach(function(s){put({x:s.x,y:s.y,t:s.big?2:0,a:s.a,s:s.s,p:s.p,c:s.c})});
 for(var i=0;i<9000;i++){var x=r()*W,y=r()*H,b=r();if(Math.abs((y-H*.5)-(x-W*.5)*.45)>200&&r()<.2)continue;put({x:x,y:y,t:b>.95?1:0,a:.2+r()*.65,s:.4+r()*2.2,p:r()*7,c:b<.68?'#ffffff':b<.86?'#9aa6cc':'#a8f6ff'})}
 for(i=0;i<950;i++){var b2=r();put({x:r()*W,y:r()*H,t:b2<.5?3:b2<.84?4:5,a:.65+r()*.35,s:.5+r()*1.6,p:r()*7,c:['#ffffff','#eef3ff','#b8fbff','#fff4d0','#d8d0ff'][r()*5|0]})}
 /* nuvens de pixel (formas), coloridas na hora conforme dia/noite */
 for(i=0;i<14;i++){var w=40+(r()*64|0),h=10+(r()*14|0),c=document.createElement('canvas');c.width=w;c.height=h;var cx=c.getContext('2d'),hs=[],n=2+(r()*3|0);for(var j=0;j<n;j++)hs.push([w*(.15+r()*.7),w*(.1+r()*.2),h*(.45+r()*.55)]);
  var M=[];for(var px=0;px<w;px++){var top=0;hs.forEach(function(q){top=Math.max(top,q[2]*Math.exp(-Math.pow((px-q[0])/q[1],2)))});var e=Math.min(px,w-1-px),tap=Math.min(1,e/(w*.1));top=Math.round(top*(.35+.65*tap));var bot=h-Math.round((1-tap)*h*.3);M.push([Math.max(0,bot-top),bot])}
  CEU2.nuv.push({M:M,w:w,h:h,x:r()*W,y:H*(.08+r()*.84),v:3+r()*6,cv:{}})}
 /* faixa do fundo em degraus (como no pixel art) */
 var bg=document.createElement('canvas');bg.width=1;bg.height=64;var bx=bg.getContext('2d'),N=['#07081a','#090a1f','#0b0c24','#0d0f2a','#0f1230','#121536','#14183c','#171b43','#1a1e4a','#1d2150','#202456','#23275c'];for(i=0;i<64;i++){bx.fillStyle=N[Math.min(N.length-1,Math.floor(i/64*N.length))];bx.fillRect(0,i,1,1)}CEU2.bg=bg;
 var bgd=document.createElement('canvas');bgd.width=1;bgd.height=64;bx=bgd.getContext('2d');var Dd=['#2f66b8','#3570c0','#3c7ac8','#4686d0','#5292d6','#5e9edc','#6aaae2','#78b6e8','#86c2ec','#94cef0'];for(i=0;i<64;i++){bx.fillStyle=Dd[Math.min(Dd.length-1,Math.floor(i/64*Dd.length))];bx.fillRect(0,i,1,1)}CEU2.bgd=bgd}
function cNuvSpr(n,noite){var k=noite?'n':'d';if(n.cv[k])return n.cv[k];var c=document.createElement('canvas');c.width=n.w;c.height=n.h;var x=c.getContext('2d'),P=noite?{L:'#4b3f82',M:'#3a3170',D:'#2a2452',E:'#231e44'}:{L:'#ffffff',M:'#eef4ff',D:'#c8d8f0',E:'#a8bcdc'};
 n.M.forEach(function(m,px){for(var py=m[0];py<m[1];py++){var f=(py-m[0])/Math.max(1,m[1]-m[0]);x.fillStyle=py===m[0]?P.L:f>.7?P.D:P.M;x.fillRect(px,py,1,1)}});
 /* risquinhos de sombra, como no exemplo */
 var r=cRng(n.w*31+n.h);for(var i=0;i<3;i++){var px=4+(r()*(n.w-14)|0),m=n.M[px];if(!m||m[1]-m[0]<5)continue;var py=m[0]+((m[1]-m[0])*.45|0);x.fillStyle=P.E;x.fillRect(px,py,5+(r()*5|0),1);x.fillRect(px-1,py-1,1,1)}
 n.cv[k]=c;return c}

/* ---------- moldura da ocular (vista pelo telescópio) ---------- */
var OCU=null;
function ocular(){var key=VW+'x'+VH;if(OCU&&OCU.k===key)return OCU;var u=2,w=Math.ceil(VW/u),h=Math.ceil(VH/u),c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data,cx=w/2,cy=h/2,R=Math.max(40,Math.min(w*.47,h*.37,h/2-64)),RW=Math.max(6,Math.round(R*.08));
 var BL=[[cx+Math.cos(-.62)*(R+RW*2.6),cy+Math.sin(-.62)*(R+RW*2.6)],[cx+Math.cos(.62)*(R+RW*2.6),cy+Math.sin(.62)*(R+RW*2.6)]],br=Math.max(3,RW*.6);
 for(var py=0;py<h;py++)for(var px=0;px<w;px++){var i=(py*w+px)*4,dx=px+.5-cx,dy=py+.5-cy,dd=Math.sqrt(dx*dx+dy*dy),ang=Math.atan2(dy,dx),hs=cHash(px,py,9),rr=0,gg=0,bb=0,a=0;
  if(dd<R){var f=Math.max(0,(dd-(R-9))/9);if(f<=0)continue;a=Math.round(f*f*150+((px+py)&1&&f>.4?20:0));rr=gg=bb=0}
  else if(dd<R+1.6){rr=18;gg=19;bb=23;a=255}
  else if(dd<R+RW){var lf=.5+.5*Math.cos(ang+2.36),t=(dd-R-1.6)/(RW-1.6),prof=1-Math.abs(t*2-1)*.45,v=(40+150*lf*prof);v=Math.round(v/22)*22;if(hs<.07)v-=34;else if(hs>.97)v+=26;if(t<.18)v*=.62;rr=v+4;gg=v+6;bb=v+10;a=255}
  else if(dd<R+RW+1.5){rr=10;gg=11;bb=14;a=255}
  else{var gl=.5+.5*Math.cos(ang+2.36),v2=14+gl*10+(hs-.5)*6;rr=v2;gg=v2+1;bb=v2+4;a=255;
   for(var q=0;q<2;q++){var ex=px+.5-BL[q][0],ey=py+.5-BL[q][1],ed=Math.sqrt(ex*ex+ey*ey);if(ed<br+1){if(ed>br){rr=gg=bb=8}else{var hl=Math.max(0,1-Math.hypot(ex+br*.35,ey+br*.35)/br),vv=Math.round((70+150*hl)/24)*24;rr=vv;gg=vv+2;bb=vv+6}}}}
  d[i]=Math.max(0,Math.min(255,rr));d[i+1]=Math.max(0,Math.min(255,gg));d[i+2]=Math.max(0,Math.min(255,bb));d[i+3]=a}
 x.putImageData(im,0,0);OCU={k:key,c:c,u:u,R:R*u,cx:cx*u,cy:cy*u};return OCU}
var _cTapOc=cTap;cTap=function(sx,sy){var o=ocular();if(Math.hypot(sx-o.cx,sy-o.cy)>o.R)return;return _cTapOc(sx,sy)};

/* abrir: monta céu v2, botão de cores e painel */
var _ceuAbr2=ceuAbrir;ceuAbrir=function(){ceu2Monta();_ceuAbr2.apply(this,arguments);var o=$('fzCeu');if(!o)return;var bar=o.querySelector('.fz-ceubar');if(bar&&!bar.querySelector('[data-c="cor"]')){var b=document.createElement('button');b.dataset.c='cor';b.textContent='🔧';b.title='Oficina do telescópio';var f=bar.querySelector('[data-c="fechar"]');bar.insertBefore(b,f);b.addEventListener('click',function(e){e.stopPropagation();telCorPainel()});var dg=bar.querySelector('[data-c="diario"]');dg&&dg.addEventListener('click',function(){var k=$('fzCeuK');if(k)k.style.display='none'})}
 if(!$('fzCeuK')){var k=document.createElement('div');k.id='fzCeuK';k.className='fz-ceudia fz-ceucor';o.appendChild(k)}$('fzCeuK').style.display='none';
 if(CV){CV.chuva=6+Math.random()*10;CV.burst=0;CV.avisouChuva=false}};

/* ---------- desenho do céu v2 ---------- */
function cMetNovo(dir,rapido){var o=ocular(),a=.5+Math.random()*.3,sp=(rapido?230:190)+Math.random()*70,ox=o.cx-dir*o.R*(.2+Math.random()*.9)+(Math.random()-.5)*o.R*.6,oy=o.cy-o.R*(.2+Math.random()*.8);return{sx0:ox,sy0:oy,vx:Math.cos(a)*sp*dir,vy:Math.sin(a)*sp,t:0,d:1.3+Math.random()*.6,len:14+(Math.random()*10|0),c:Math.random()<.25?1:0}}
function cLoop(now_){if(!CV)return;requestAnimationFrame(cLoop);var dt=Math.min(.1,(now_-CV.last)/1000);CV.last=now_;CV.t+=dt;if(CV.msgT>0){CV.msgT-=dt;if(CV.msgT<=0){var m=$('fzCeuM');if(m)m.classList.remove('on')}}
 if(!CEU2)ceu2Monta();
 var c=$('fzCeuC'),d=Math.min(DPR,2);if(c.width!==Math.round(VW*d)||c.height!==Math.round(VH*d)){c.width=Math.round(VW*d);c.height=Math.round(VH*d)}var x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.imageSmoothingEnabled=false;var noite=isNight(),T=CV.t,z=CV.z,zr=z/CV.zmin;
 var x0=CV.x-VW/2/z,y0=CV.y-VH/2/z,x1=CV.x+VW/2/z,y1=CV.y+VH/2/z;
 /* fundo em faixas */
 var bgc=noite?CEU2.bg:CEU2.bgd,fy0=y0/CEU.H*64,fy1=y1/CEU.H*64;x.drawImage(bgc,0,Math.max(0,fy0),1,Math.max(.01,Math.min(64,fy1)-Math.max(0,fy0)),0,0,VW,VH);
 var u=1.5;
 if(noite){x.globalAlpha=.6;x.imageSmoothingEnabled=true;x.drawImage(CEU.mw,x0/4,y0/4,(x1-x0)/4,(y1-y0)/4,0,0,VW,VH);x.globalAlpha=1;x.imageSmoothingEnabled=false;
  var G=CEU2.G,cx0=Math.floor(x0/G),cx1=Math.floor(x1/G),cy0=Math.floor(y0/G),cy1=Math.floor(y1/G),ck=Math.round(x0*2)+'|'+Math.round(y0*2)+'|'+z.toFixed(4)+'|'+VW+'|'+VH+'|'+d,reb=CEU2.ck!==ck,dx_=null;if(reb){CEU2.ck=ck;var dc=CEU2.dc||(CEU2.dc=document.createElement('canvas'));dc.width=Math.round(VW*d);dc.height=Math.round(VH*d);dx_=dc.getContext('2d');dx_.setTransform(d,0,0,d,0,0)}
  for(var gy=cy0;gy<=cy1;gy++)for(var gx=cx0;gx<=cx1;gx++){var L=CEU2.cells[gx+','+gy];if(!L)continue;
   for(var i=0;i<L.length;i++){var s=L[i];if(s.x<x0||s.x>x1||s.y<y0||s.y>y1)continue;var px=Math.round((s.x-CV.x)*z+VW/2),py=Math.round((s.y-CV.y)*z+VH/2);if(s.t<=1){if(dx_){dx_.globalAlpha=s.a*.8;dx_.fillStyle=s.c;dx_.fillRect(px,py,s.t?2*u:u,s.t?2*u:u)}continue}var tw=.5+.5*Math.sin(T*s.s+s.p),a=s.a*(.35+.65*tw);x.globalAlpha=a;x.fillStyle=s.c;
    if(s.t===2){x.fillRect(px,py,2*u,2*u);if(tw>.75){x.globalAlpha=a*.55;x.fillRect(px-2*u,py+u*.5,6*u,u);x.fillRect(px+u*.5,py-2*u,u,6*u)}}
    else if(s.t===3){var q=2;x.fillRect(px-q/2,py-q/2,q,q);if(tw>.3){x.fillRect(px-q*1.5,py-q/2,q,q);x.fillRect(px+q/2,py-q/2,q,q);x.fillRect(px-q/2,py-q*1.5,q,q);x.fillRect(px-q/2,py+q/2,q,q)}}
    else if(s.t===4){var q2=2;if(tw>.5){x.fillRect(px-q2*1.5,py-q2*1.5,q2,q2);x.fillRect(px+q2/2,py-q2*1.5,q2,q2);x.fillRect(px-q2*1.5,py+q2/2,q2,q2);x.fillRect(px+q2/2,py+q2/2,q2,q2);x.fillRect(px-q2/2,py-q2/2,q2,q2)}else{x.fillRect(px-q2/2,py-q2/2,q2,q2);x.globalAlpha=a*.5;x.fillRect(px-q2*1.5,py-q2/2,q2*3,q2);x.fillRect(px-q2/2,py-q2*1.5,q2,q2*3)}}
    else{var q3=2,ar=tw>.6?3:tw>.25?2:1;x.fillRect(px-q3/2,py-q3/2,q3,q3);x.globalAlpha=a*.8;for(var k=1;k<=ar;k++){x.fillRect(px-q3/2-k*q3,py-q3/2,q3,q3);x.fillRect(px-q3/2+k*q3,py-q3/2,q3,q3);x.fillRect(px-q3/2,py-q3/2-k*q3,q3,q3);x.fillRect(px-q3/2,py-q3/2+k*q3,q3,q3)}}}}
  x.globalAlpha=1;if(CEU2.dc)x.drawImage(CEU2.dc,0,0,VW,VH);
  var CS=ceuS();cConstVis().forEach(function(cn){var vis=cn.x>x0-160&&cn.x<x1+160&&cn.y>y0-160&&cn.y<y1+160;if(!vis)return;cn._pt=!CS.d[cn.id]&&cPerto(cn);var P=cn.p.map(function(q){return cSc(cn.x+q[0]*CK,cn.y+q[1]*CK)}),ach=CS.d[cn.id],lw=Math.max(1,Math.min(3,Math.round(z*.9)));var prog=1;if(ach&&now()-ach<2500)prog=Math.min(1,(now()-ach)/1800);x.lineCap='square';var gl_=0;if(!ach){var ph_=(T*.35+cn.x*.013+cn.y*.007)%6;gl_=ph_<1.4?Math.sin(ph_/1.4*Math.PI)*.16:0}cn.l.forEach(function(l,li){if(!ach){if(gl_<.01)return;var a0=P[l[0]],b0=P[l[1]];x.strokeStyle='rgba(150,210,240,'+gl_.toFixed(3)+')';x.lineWidth=1;x.beginPath();x.moveTo(Math.round(a0[0])+.5,Math.round(a0[1])+.5);x.lineTo(Math.round(b0[0])+.5,Math.round(b0[1])+.5);x.stroke();return}var f=Math.max(0,Math.min(1,prog*cn.l.length-li));if(f<=0)return;var a=P[l[0]],b=P[l[1]],bx=a[0]+(b[0]-a[0])*f,by=a[1]+(b[1]-a[1])*f;x.strokeStyle=ach?'rgba(120,200,225,.8)':'rgba(95,160,185,.38)';x.lineWidth=lw;x.beginPath();x.moveTo(Math.round(a[0])+.5,Math.round(a[1])+.5);x.lineTo(Math.round(bx)+.5,Math.round(by)+.5);x.stroke()});P.forEach(function(p,i){var tw=.75+.25*Math.sin(T*2+i*1.7+cn.x),px=Math.round(p[0]),py=Math.round(p[1]),q=ach&&lw>1?2:1;x.globalAlpha=ach?tw*.28:(cn._pt?tw*(.26+.2*Math.sin(T*4+i*2)):tw*.16);x.fillStyle='#bfe6ff';x.fillRect(px-3*q,py-3*q,6*q+1,6*q+1);x.globalAlpha=tw;x.fillStyle='rgba(205,235,255,.75)';x.fillRect(px-4*q,py,8*q+1,1);x.fillRect(px,py-4*q,1,8*q+1);x.fillStyle='#fffbe6';x.fillRect(px-q,py-q,2*q+1,2*q+1);x.globalAlpha=1});if(ach){var mx=0,my=1e9;P.forEach(function(p){if(p[1]<my){my=p[1];mx=p[0]}});x.font='16px "Jersey 10",VT323,monospace';x.textAlign='center';var tw2=x.measureText(cn.n).width;x.fillStyle='rgba(10,20,40,.55)';x.fillRect(Math.round(mx-tw2/2-4),Math.round(my-27),Math.round(tw2+8),15);x.fillStyle='#cfeeff';x.fillText(cn.n,mx,my-15)}})}
 /* objetos: planetas não piscam; com pouco zoom são só pontinhos */
 var CS2=ceuS();cObjsVis().forEach(function(o){if(!noite&&o.id!=='lua')return;if(o.x+o.r*3<x0||o.x-o.r*3>x1||o.y+o.r*3<y0||o.y-o.r*3>y1)return;var p=cSc(o.x,o.y),R=o.r*z;
  if((o.t==='planeta'||o.t==='profundo')&&R<3.5){x.fillStyle=o.t==='profundo'?'#e8dcff':o.id==='marte'?'#ffb080':o.id==='netuno'||o.id==='urano'||o.id==='exo'?'#bfe4ff':'#fff4dc';x.fillRect(Math.round(p[0]),Math.round(p[1]),R>1.6?2:1,R>1.6?2:1);return}
  if(o.id==='lua'){/* halo em degraus */var hr=[[2.1,.05],[1.75,.07],[1.45,.1],[1.22,.12]];hr.forEach(function(h){x.fillStyle=noite?'rgba(150,190,230,'+h[1]+')':'rgba(255,255,255,'+h[1]*.8+')';x.beginPath();x.arc(p[0],p[1],R*h[0],0,7);x.fill()})}
  var sp=cSpr(o.id),sc=(2*R)/(o.id==='saturno'?56:sp.width);if(o.t==='nebulosa'||o.t==='galaxia'){x.globalAlpha=Math.min(1,.25+R/120);sc=(2*R)/sp.width}x.drawImage(sp,Math.round(p[0]-sp.width*sc/2),Math.round(p[1]-sp.height*sc/2),Math.round(sp.width*sc),Math.round(sp.height*sc));x.globalAlpha=1;
  if(CS2.d[o.id]&&R>14){x.fillStyle='rgba(255,255,255,.8)';x.font='600 10px Montserrat,sans-serif';x.textAlign='center';x.fillText(o.n,p[0],p[1]+R+12)}
  if((o.id==='lua'&&R>70)||(o.t==='planeta'&&R>26&&CS2.d[o.id])){cBrilhos(o).forEach(function(b){var key=o.id+b[2];if(CS2.b[key])return;var bx=Math.round(p[0]+b[0]*R),by=Math.round(p[1]+b[1]*R),tw=(Math.sin(T*5+b[2])+1)/2;x.fillStyle='rgba(255,246,170,'+(.5+tw*.5)+')';x.fillRect(bx-1,by-1,3,3);var ar=tw>.5?6:4;x.fillRect(bx-ar,by,ar*2+1,1);x.fillRect(bx,by-ar,1,ar*2+1)})}});
 var ra=CV.raro;if(ra&&noite){ra.x+=ra.vx*dt;var pr=cSc(ra.x,ra.y),RR=ra.r*z;if(RR<3.5){x.fillStyle=ra.id==='ovni'&&(T*3|0)%2?'#a0ff90':'#ffffff';x.fillRect(Math.round(pr[0]),Math.round(pr[1]),1,1)}else{var s2=cSpr(ra.id),k2=2*RR/Math.max(s2.width,s2.height)*1.6;x.save();x.translate(pr[0],pr[1]+(ra.id==='ovni'?Math.sin(T*3)*RR*.1:0));if(ra.id==='estacao')x.rotate(T*.4);x.drawImage(s2,-s2.width*k2/2,-s2.height*k2/2,s2.width*k2,s2.height*k2);x.restore()}}
 /* nuvens: só com pouco zoom (some quando você aproxima) */
 var na=Math.max(0,Math.min(.72,1.2-(zr-1)*.75));if(na>0.02){var pk=Math.max(2,Math.round(3*Math.sqrt(zr)));CEU2.nuv.forEach(function(n){n.x+=n.v*dt;if(n.x>CEU.W+200)n.x=-200;var p=[(n.x-CV.x)*z*.8+VW/2,(n.y-CV.y)*z*.8+VH/2],w=n.w*pk,h=n.h*pk;if(p[0]+w/2<0||p[0]-w/2>VW||p[1]+h<0||p[1]-h>VH)return;x.globalAlpha=na;x.drawImage(cNuvSpr(n,noite),Math.round(p[0]-w/2),Math.round(p[1]-h/2),w,h)});x.globalAlpha=1}
 /* meteoros de pixel e chuva de meteoros */
 if(noite){CV.nm-=dt;if(CV.nm<=0){CV.nm=30+Math.random()*45;CV.met.push(cMetNovo(Math.random()<.5?1:-1))}
  CV.chuva=(CV.chuva==null?(cChuvaHoje()&&Math.random()<.5?40+Math.random()*60:1e9):CV.chuva)-dt;if(CV.chuva<=0){CV.chuva=cChuvaHoje()?(240+Math.random()*240):1e9;CV.burst=8;CV.avisoCh=0;CV.bdir=Math.random()<.5?1:-1;CV.bnext=0;if(!CV.avisouChuva){CV.avisouChuva=true;cMsg('🌠 Chuva de meteoros! Toque num meteoro para pegar.',3)}}
  if(CV.burst>0){CV.burst-=dt;CV.bnext-=dt;if(CV.bnext<=0){CV.bnext=.28+Math.random()*.3;CV.met.push(cMetNovo(CV.bdir,true))}}
  cOuroTick(dt);CV.met=CV.met.filter(function(m){if(m.sx0==null)return false;m.t+=dt;var hx=m.sx0+m.vx*m.t,hy=m.sy0+m.vy*m.t;m.sx=hx;m.sy=hy;var fa=Math.min(1,m.t/.08)*Math.max(0,1-Math.max(0,m.t-m.d*.6)/(m.d*.4)),sp=Math.hypot(m.vx,m.vy),ux=m.vx/sp,uy=m.vy/sp,st=2;
   for(var k=m.len;k>=0;k--){var tx=Math.round((hx-ux*k*st*1.6)/st)*st,ty=Math.round((hy-uy*k*st*1.6)/st)*st,f=1-k/m.len;x.globalAlpha=fa*f*f;x.fillStyle=m.g?(k<3?'#fffbe0':k<m.len*.5?'#ffd23a':'#ff8a20'):k<2?'#ffffff':k<m.len*.4?(m.c?'#c8f4ff':'#fff2b8'):(m.c?'#6aa8ff':'#ffa860');x.fillRect(tx,ty,m.g?st+1:st,m.g?st+1:st)}
   if(m.g){x.globalAlpha=fa*(.3+.15*Math.sin(T*12));x.fillStyle='#ffd23a';x.fillRect(Math.round(hx)-7,Math.round(hy)-7,14,14)}
   x.globalAlpha=fa;x.fillStyle='#ffffff';x.fillRect(Math.round(hx)-2,Math.round(hy)-2,4,4);x.globalAlpha=fa*.5;x.fillRect(Math.round(hx)-4,Math.round(hy)-.5,8,1);x.fillRect(Math.round(hx)-.5,Math.round(hy)-4,1,8);x.globalAlpha=1;if(!m.g&&!m.pzd){var oo_=ocular(),dn_=Math.hypot(hx-oo_.cx,hy-oo_.cy)<oo_.R*.85;if(m.t>=m.d*.75||(m.t>.3&&!dn_&&m.wasIn)){m.pzd=1;var bx_=m.wasIn&&!dn_?m.lx:hx,by_=m.wasIn&&!dn_?m.ly:hy;if((m.wasIn||dn_)&&(m.pzOk==null?(m.pzOk=Math.random()<.5):m.pzOk))cPzAdd(bx_,by_,oo_)}else if(dn_){m.wasIn=1;m.lx=hx;m.ly=hy}}return m.t<m.d});cPzDraw(x,dt,T)}
 if(filtroOn()){x.fillStyle='rgba(255,40,70,.09)';x.fillRect(0,0,VW,VH)}if(CV.flash>0){CV.flash-=dt;x.fillStyle='rgba(255,255,255,'+(Math.max(0,CV.flash/.35)*.85)+')';x.fillRect(0,0,VW,VH)}
 /* foco: fora de foco a imagem fica borrada */
 try{var bl_=cDesfoco();if(bl_>.04){var oc0=ocular(),cvx=x.canvas,dd=cvx.width/VW,rw=Math.ceil(oc0.R*2*dd),rx=Math.max(0,Math.floor((oc0.cx-oc0.R)*dd)),ry=Math.max(0,Math.floor((oc0.cy-oc0.R)*dd)),f_=1+bl_*8,tw=Math.max(8,Math.round(rw/f_));if(!CFOC)CFOC=document.createElement('canvas');if(CFOC.width!==tw){CFOC.width=tw;CFOC.height=tw}var tc=CFOC.getContext('2d');tc.imageSmoothingEnabled=true;tc.clearRect(0,0,tw,tw);tc.drawImage(cvx,rx,ry,rw,rw,0,0,tw,tw);x.save();x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=true;x.drawImage(CFOC,0,0,tw,tw,rx,ry,rw,rw);x.restore()}}catch(e){}
 /* ocular */
 var oc=ocular();x.imageSmoothingEnabled=false;x.drawImage(oc.c,0,0,oc.c.width*oc.u,oc.c.height*oc.u);
 x.fillStyle='rgba(200,215,240,.7)';x.font='600 11px Montserrat,sans-serif';x.textAlign='center';x.fillText('zoom '+zr.toFixed(1)+'×',oc.cx,oc.cy-oc.R-12);cMetAviso(x)}

/* ===== céu v3: céu que muda, missões, sequência, pedidos, variantes, fotos, oficina, desejo e meteorito na fazenda ===== */
function cDia(){return today()}
function cOntem(){var d=new Date(Date.now()-864e5);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function cMes(){return new Date().getMonth()+1}
function cShuf(L,r){L=L.slice();for(var i=L.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=L[i];L[i]=L[j];L[j]=t}return L}
/* ---- Lua com fase real (no Hemisfério Sul o lado iluminado é o contrário do Norte) ---- */
function luaIdade(){var sy=29.530588853,a=((Date.now()-Date.UTC(2000,0,6,18,14))/864e5)%sy;return a<0?a+sy:a}
function luaFase(){var a=luaIdade(),i=a<1.2?0:a<6.4?1:a<8.4?2:a<13.5?3:a<16?4:a<21.1?5:a<23.1?6:a<28.3?7:0;
 return{a:a,i:i,n:['Lua nova','Lua crescente','Quarto crescente','Crescente gibosa','Lua cheia','Minguante gibosa','Quarto minguante','Lua minguante'][i],ic:['🌑','🌘','🌗','🌖','🌕','🌔','🌓','🌒'][i],cheia:i===4,nova:i===0}}
function cSombraLua(src,a){var w=src.width,h=src.height,c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');x.drawImage(src,0,0);var im=x.getImageData(0,0,w,h),d=im.data,R=w/2-1,cx=w/2,cy=h/2,k=Math.cos(2*Math.PI*a/29.530588853),cres=a<14.765;
 for(var py=0;py<h;py++){var dy=py+.5-cy,hw=Math.sqrt(Math.max(0,R*R-dy*dy));for(var px=0;px<w;px++){var i=(py*w+px)*4;if(!d[i+3])continue;var dx=px+.5-cx,m=(cres?-dx:dx)-k*hw,f=m>1?1:m<-1?0:.5;if(f>=1)continue;var s=.16+.84*f;d[i]=d[i]*s+8*(1-f);d[i+1]=d[i+1]*s+10*(1-f);d[i+2]=d[i+2]*s+22*(1-f)}}
 x.putImageData(im,0,0);return c}
/* ---- variantes raras do dia ---- */
var CVARS=[{id:'v_lua_azul',o:'lua',n:'Lua azul',tint:'#5a9cff',p:.1,d:'Uma Lua com brilho azulado. Dizem que é coisa de “uma vez na Lua azul”!'},
 {id:'v_lua_verm',o:'lua',n:'Lua vermelha',tint:'#e0441c',p:.35,cheia:1,d:'Em algumas noites de Lua cheia a luz atravessa muito ar e ela fica cor de cobre.'},
 {id:'v_saturno_ouro',o:'saturno',n:'Saturno dourado',tint:'#ffc830',p:.1,d:'Os anéis refletiram a luz do Sol de um jeito raro e Saturno ficou dourado.'},
 {id:'v_jupiter_temp',o:'jupiter',n:'Júpiter em tempestade',tint:'#b8401c',p:.14,d:'Uma tempestade gigante se espalhou e deixou Júpiter avermelhado.'},
 {id:'v_marte_poeira',o:'marte',n:'Marte empoeirado',tint:'#ffd8a8',p:.14,d:'Às vezes uma tempestade de poeira cobre Marte inteiro!'}];
var CVH={d:''};
function cVarHoje(){var dk=cDia();if(CVH.d===dk)return CVH.v;var r=cRng(hshS('var'+dk)),L=cShuf(CVARS,r),v=null,f=luaFase();for(var i=0;i<L.length&&!v;i++){var q=r();if(L[i].cheia&&!f.cheia)continue;if(q<L[i].p)v=L[i]}CVH={d:dk,v:v};return v}
function cTint(src,col,key){var kk='_t'+key;if(CSPR[kk])return CSPR[kk];var c=document.createElement('canvas');c.width=src.width;c.height=src.height;var x=c.getContext('2d');x.drawImage(src,0,0);x.globalCompositeOperation='source-atop';x.globalAlpha=.5;x.fillStyle=col;x.fillRect(0,0,c.width,c.height);
 if(key.indexOf('jupiter')===0){x.globalAlpha=.8;x.fillStyle='#6a1a0a';[[.35,.4,.16],[.6,.62,.12],[.5,.3,.08]].forEach(function(q){x.beginPath();x.ellipse(c.width*q[0],c.height*q[1],c.width*q[2],c.width*q[2]*.55,0,0,7);x.fill()})}
 x.globalCompositeOperation='source-over';x.globalAlpha=1;return CSPR[kk]=c}
/* ---- objetos novos: céu profundo (lentes) e nebulosas do filtro ---- */
function cImg(S_,fn){var c=document.createElement('canvas');c.width=S_;c.height=S_;var x=c.getContext('2d'),im=x.createImageData(S_,S_),d=im.data;for(var y=0;y<S_;y++)for(var X_=0;X_<S_;X_++){var v=fn(X_,y);if(!v||v[3]<=0)continue;var i=(y*S_+X_)*4;d[i]=v[0];d[i+1]=v[1];d[i+2]=v[2];d[i+3]=Math.min(255,v[3])}x.putImageData(im,0,0);return c}
var CNOVO={
 agl_omega:function(){var c=document.createElement('canvas');c.width=c.height=48;var x=c.getContext('2d'),r=cRng(5);for(var i=0;i<1100;i++){var a=r()*7,g=(r()+r()+r()-1.5)*14,px=24+Math.cos(a)*g,py=24+Math.sin(a)*g,dd=Math.hypot(px-24,py-24);x.globalAlpha=Math.max(.15,1-dd/22);x.fillStyle=r()<.2?'#ffe2a0':r()<.5?'#fff6dc':'#ffffff';x.fillRect(Math.round(px),Math.round(py),1,1)}return c},
 gal_rodamoinho:function(){return cImg(64,function(X_,y){var dx=X_-30,dy=y-32,r=Math.hypot(dx,dy),th=Math.atan2(dy,dx);if(r>30){var d2=Math.hypot(X_-54,y-12);return d2<6?[255,226,170,(1-d2/6)*220]:null}var arm=Math.cos(2*(th-Math.log(r+1)*2.3)),n=cFbm(X_/6,y/6,11),core=Math.max(0,1-r/7),b=Math.max(0,arm)*(1-r/30)*(.6+n*.6)+core;if(b<.12)return null;return[140+b*115,160+b*90,220+b*35,b*255]})},
 quasar:function(){return cImg(48,function(X_,y){var dx=X_-24,dy=y-24,r=Math.hypot(dx,dy),core=Math.max(0,1-r/6),jet=Math.abs(dx)<1.5&&Math.abs(dy)<22?Math.max(0,1-Math.abs(dy)/22)*.8:0,glow=Math.max(0,1-r/14)*.35,b=core+jet+glow;if(b<.06)return null;return jet>core?[200,140,255,b*255]:[220+core*35,235,255,b*255]})},
 buraco_negro:function(){return cImg(64,function(X_,y){var dx=X_-32,dy=y-32,r=Math.hypot(dx,dy),re=Math.hypot(dx,dy*3),ring=re>14&&re<30?(1-Math.abs(re-22)/8):0,arc=Math.abs(r-15)<2.2&&dy<0?.9:0,ph=Math.abs(r-11)<1.2?1:0;if(r<10.2)return dy>0&&ring>0?[255,180,80,ring*255]:[0,0,0,255];var dop=dx<0?1.25:.75,b=Math.max(ring*dop,arc,ph);if(b<.05)return null;return[255,Math.min(255,150+b*90),Math.min(255,60+b*120),Math.min(1,b)*255]})},
 neb_veu:function(){return cImg(64,function(X_,y){var dx=X_-32,dy=y-32,r=Math.hypot(dx,dy);if(r>31)return null;var f=Math.abs(cFbm(X_/10,y/10,21)-.5),g=Math.abs(cFbm(X_/8+4,y/8,23)-.5),m=1-r/31;if(f<.035)return[110,230,255,m*255];if(g<.03)return[255,110,120,m*230];return null})},
 neb_saco:function(){return cImg(64,function(X_,y){var dx=X_-32,dy=y-32,r=Math.hypot(dx,dy*1.2),n=cFbm(X_/9,y/9,31),v=(1-r/30)+n*.5-.35;if(v<=0)return null;if(v<.12)return[200,60,70,v/.12*160];return[4,4,10,Math.min(1,v*1.5)*240]})}};
var CNOVOS=[{id:'agl_omega',n:'Aglomerado Ômega Centauri',t:'profundo',lv:1,r:.8,d:'Uma bola com milhões de estrelas velhas, bem juntinhas. Dá para ver do Brasil!',pr:350},
 {id:'gal_rodamoinho',n:'Galáxia do Rodamoinho',t:'profundo',lv:1,r:.75,d:'Uma galáxia em espiral que está puxando uma galáxia menor para perto dela.',pr:380},
 {id:'quasar',n:'Quasar',t:'profundo',lv:2,r:.5,d:'O centro de uma galáxia muito distante, onde um buraco negro gigante brilha mais que bilhões de estrelas.',pr:600},
 {id:'buraco_negro',n:'Buraco negro',t:'profundo',lv:2,r:.55,d:'Nem a luz escapa dele! O que brilha é o anel de gás quente girando em volta.',pr:800},
 {id:'neb_veu',n:'Nebulosa do Véu',t:'nebulosa',fil:1,r:38,d:'Fios de gás que sobraram de uma estrela que explodiu. Só aparece com o filtro.',pr:300},
 {id:'neb_saco',n:'Saco de Carvão',t:'nebulosa',fil:1,r:34,d:'Uma nuvem escura de poeira que tapa as estrelas atrás dela, pertinho do Cruzeiro do Sul.',pr:280}];
var _cSpr3=cSpr;cSpr=function(k){var V=cVarHoje();
 if(k==='lua'){var base=V&&V.o==='lua'?cTint(_cSpr3('lua'),V.tint,'lua_'+V.id):_cSpr3('lua'),a=Math.round(luaIdade()*2)/2,kk='_luaf'+a+(V&&V.o==='lua'?V.id:'');return CSPR[kk]||(CSPR[kk]=cSombraLua(base,a))}
 if(CNOVO[k])return CSPR[k]||(CSPR[k]=CNOVO[k]());
 if(V&&V.o===k)return cTint(_cSpr3(k),V.tint,k+'_'+V.id);
 return _cSpr3(k)};
/* ---- constelações por estação ---- */
var CMES={c_cruzeiro:[1,12],c_orion:[12,4],c_escorpiao:[6,9],c_ursa:[4,6],c_lira:[7,10]};
[{id:'c_touro',n:'Touro',m:[11,3],d:'Um touro com chifres longos. A estrela laranja Aldebaran é o olho dele.',p:[[0,0],[-14,-12],[-30,-26],[14,-12],[30,-26],[-48,-44],[46,-48],[0,22]],l:[[0,1],[1,2],[0,3],[3,4],[2,5],[4,6],[0,7]]},
 {id:'c_gemeos',n:'Gêmeos',m:[1,4],d:'Dois irmãos lado a lado, Castor e Pólux, as cabeças são duas estrelas brilhantes.',p:[[-20,-50],[-22,-20],[-24,10],[-30,40],[20,-46],[18,-16],[16,14],[22,44]],l:[[0,1],[1,2],[2,3],[4,5],[5,6],[6,7],[0,4]]},
 {id:'c_leao',n:'Leão',m:[3,6],d:'A juba do leão parece um ponto de interrogação ao contrário. Régulo é o coração dele.',p:[[-40,-10],[-34,-30],[-20,-40],[-4,-34],[-10,-18],[-30,6],[30,0],[46,16],[24,20]],l:[[0,5],[0,4],[4,3],[3,2],[2,1],[5,8],[8,7],[7,6],[6,4]]},
 {id:'c_sagitario',n:'Sagitário',m:[7,10],d:'Parece um bule de chá! Ele aponta para o centro da nossa galáxia.',p:[[-30,0],[-10,-6],[10,-2],[30,-14],[24,14],[0,18],[-24,20],[10,-28]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0],[1,7],[7,2],[2,5]]},
 {id:'c_pegaso',n:'Pégaso',m:[9,12],d:'O cavalo alado. O corpo é um quadrado grande de quatro estrelas.',p:[[-30,-30],[30,-30],[30,30],[-30,30],[-56,-46],[-70,-60],[56,40],[70,50]],l:[[0,1],[1,2],[2,3],[3,0],[0,4],[4,5],[2,6],[6,7]]}].forEach(function(c){CONST.push(c)});
function cMesOk(c){var r=c.m||CMES[c.id];if(!r)return true;var m=cMes();return r[0]<=r[1]?(m>=r[0]&&m<=r[1]):(m>=r[0]||m<=r[1])}
function cMesTxt(c){var r=c.m||CMES[c.id];if(!r||(r[0]===1&&r[1]===12))return'o ano todo';var M=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];return'de '+M[r[0]-1]+' a '+M[r[1]-1]}
function cConstVis(){return CONST.filter(cMesOk)}
/* ---- lentes, filtro e visibilidade ---- */
function lenteLv(){return(S.ceu&&S.ceu.ln)||0}
function filtroTem(){return!!(S.ceu&&S.ceu.fl)}
function filtroOn(){return filtroTem()&&!!(CV&&CV.fil)}
function zMax(){return[14,24,34][lenteLv()]}
function cZoomTo(z,sx,sy){var wx=CV.x+(sx-VW/2)/CV.z,wy=CV.y+(sy-VH/2)/CV.z;CV.z=Math.max(CV.zmin,Math.min(zMax(),z));CV.x=wx-(sx-VW/2)/CV.z;CV.y=wy-(sy-VH/2)/CV.z;cClamp()}
function cObjsVis(){var f=filtroOn(),lv=lenteLv();return COBJ.filter(function(o){if(o.t==='profundo'&&lv<o.lv)return false;if(o.fil&&!f)return false;return true})}
/* ---- chuvas de meteoros reais do calendário ---- */
var CHUVAS=[[1,1,5,'Quadrantídeas'],[4,20,24,'Líridas'],[5,3,8,'Eta Aquáridas'],[7,26,31,'Delta Aquáridas'],[8,10,14,'Perseidas'],[10,19,23,'Oriônidas'],[11,15,19,'Leônidas'],[12,10,16,'Geminídeas'],[12,19,23,'Úrsidas']];
function cChuvaHoje(){var d=new Date(),m=d.getMonth()+1,dd=d.getDate();for(var i=0;i<CHUVAS.length;i++){var c=CHUVAS[i];if(c[0]===m&&dd>=c[1]&&dd<=c[2])return c[3]}return null}
/* ---- céu que se move: planetas toda semana, Lua todo dia ---- */
var CNADD=0;
var _c2m3=ceu2Monta;ceu2Monta=function(){_c2m3();if(CNADD)return;CNADD=1;var r=cRng(4242),W=CEU.W,H=CEU.H;
 CNOVOS.forEach(function(o){for(var k=0;k<60;k++){o.x=150+r()*(W-300);o.y=150+r()*(H-300);if(COBJ.some(function(q){return Math.hypot(q.x-o.x,q.y-o.y)<170}))continue;if(CONST.some(function(q){return q.x!=null&&Math.hypot(q.x-o.x,q.y-o.y)<110}))continue;break}COBJ.push(o)})};
function cMove(){var W=CEU.W,H=CEU.H,wk=Math.floor((Date.now()/864e5+3)/7),dk=cDia(),mud=false;
 if(CEU.wk!==wk){CEU.wk=wk;var r=cRng(hshS('pl'+wk));COBJ.forEach(function(o){if(o.t!=='planeta')return;for(var k=0;k<60;k++){o.x=140+r()*(W-280);o.y=140+r()*(H-280);if(COBJ.some(function(q){return q!==o&&q.x!=null&&Math.hypot(q.x-o.x,q.y-o.y)<(q.t==='planeta'?150:q.r+90)}))continue;if(CONST.some(function(q){return q.x!=null&&Math.hypot(q.x-o.x,q.y-o.y)<100}))continue;break}});mud=true}
 if(CEU.dk!==dk){CEU.dk=dk;var r2=cRng(hshS('lua'+dk)),L=COBJ[0];L.x=320+r2()*(W-640);L.y=280+r2()*(H-560)}
 return mud}
/* ---- missão do astrônomo, sequência e pedidos dos moradores ---- */
function ceuM(){var CS=ceuS(),dk=cDia();if(!CS.m||CS.m.d!==dk){var r=cRng(hshS('mis'+dk)),t=['ver','ver','met','brilho','foto'][Math.floor(r()*5)],m={d:dk,t:t,p:0,ok:0,pr:100+Math.floor(r()*12)*10};
  var vis=COBJ.filter(function(o){return o.t!=='profundo'&&!o.fil&&((o.id!=='exo'&&o.id!=='plutao')||CS.d[o.id])}),cs=cConstVis();
  if(t==='ver'){var L=vis.map(function(o){return[o.id,o.n]}).concat(cs.map(function(c){return[c.id,c.n]})),e=L[Math.floor(r()*L.length)];m.a=e[0];m.an=e[1];m.q=1}
  else if(t==='met')m.q=3+Math.floor(r()*4);
  else if(t==='brilho')m.q=3+Math.floor(r()*3);
  else{var L2=vis.filter(function(o){return o.t==='lua'||o.t==='nebulosa'||o.t==='galaxia'||(o.t==='planeta'&&CS.d[o.id])}),e2=L2[Math.floor(r()*L2.length)]||COBJ[0];m.a=e2.id;m.an=e2.n;m.q=1}
  CS.m=m}
 return CS.m}
function cMisTxt(m){return m.t==='ver'?'Ache '+m.an:m.t==='met'?'Pegue '+m.q+' meteoros':m.t==='brilho'?'Pegue '+m.q+' brilhinhos':'Tire uma foto ★★ de '+m.an}
function ceuPed(){var CS=ceuS(),dk=cDia();if(!CS.pd||CS.pd.d!==dk){var ks=(typeof VNPC!=='undefined'?Object.keys(VNPC):[]).concat(DADOS&&DADOS.npc?Object.keys(DADOS.npc):[]),r=cRng(hshS('ped'+dk));CS.pd={d:dk};if(ks.length&&r()<.9){var k=ks[Math.floor(r()*ks.length)],vis=COBJ.filter(function(o){return(o.t==='planeta'&&o.id!=='exo'&&o.id!=='plutao')||o.t==='lua'||o.t==='galaxia'}).map(function(o){return[o.id,o.n]}).concat(cConstVis().map(function(c){return[c.id,c.n]})),e=vis[Math.floor(r()*vis.length)];CS.pd={d:dk,k:k,nm:vNome(k),a:e[0],an:e[1],pr:120+Math.floor(r()*8)*10,ok:0}}}
 return CS.pd.k?CS.pd:null}
function cMisUI(){var el=$('fzCeuMis');if(!el||!CV)return;var m=ceuM(),pd=ceuPed(),f=luaFase(),ch=cChuvaHoje(),h='<div class="fz-cmchip'+(m.ok?' ok':'')+'">🎯 '+cMisTxt(m)+' <b>'+(m.ok?'✓':Math.min(m.p,m.q)+'/'+m.q)+'</b></div>';
 if(pd)h+='<div class="fz-cmchip'+(pd.ok?' ok':'')+'">💌 '+pd.nm+' quer ver '+pd.an+(pd.ok?' <b>✓</b>':'')+'</div>';
 h+='<div class="fz-cmchip sm">'+f.ic+' '+f.n+(ch?' · 🌠 '+ch:'')+'</div>';el.innerHTML=h}
function cEvento(t,id,extra){var CS=ceuS(),m=ceuM(),msg=[];
 if(!m.ok){var hit=(t==='ver'&&m.t==='ver'&&id===m.a)||(t===m.t&&(t==='met'||t==='brilho'))||(t==='foto'&&m.t==='foto'&&id===m.a&&extra>=2);if(hit){m.p++;if(m.p>=m.q){m.ok=1;S.coins+=m.pr;add('poeira',2);gain(15,0);SFX.up();msg.push('🎯 Missão do astrônomo cumprida! +'+m.pr+' moedas e 2 poeiras estelares.')}}}
 var pd=ceuPed();if(pd&&!pd.ok&&t==='ver'&&id===pd.a){pd.ok=1;S.coins+=pd.pr;add('poeira',2);gain(10,0);msg.push('💌 '+pd.nm+' adorou ver '+pd.an+'! Mandou +'+pd.pr+' moedas e 2 poeiras estelares.')}
 var V=cVarHoje();if(t==='ver'&&V&&id===V.o){CS.v=CS.v||{};if(!CS.v[V.id]){CS.v[V.id]=now();S.coins+=250;add('meteorito',1);gain(25,0);SFX.up();msg.push('🌟 Variante rara: <b>'+V.n+'</b>! +250 moedas. Tire uma foto!')}}
 if(t==='met'){if(!CS.mc||CS.mc.d!==cDia())CS.mc={d:cDia(),n:0};CS.mc.n++;if(cChuvaHoje()&&Math.random()<.5)add('poeira',1);if(CS.mc.n===3&&!CS.mf){CS.mf={d:cDia()};msg.push('☄️ Um meteoro caiu perto da sua fazenda! Procure por ele amanhã.')}}
 if(msg.length)setTimeout(function(){if(CV)cMsg(msg.join('<br>'),5)},1700);
 cMisUI();save()}
var _cDesc3=cDescobre;cDescobre=function(id){var r=_cDesc3.apply(this,arguments);cEvento(id==='meteoros'?'met':'ver',id);return r};
var _cPrem3=cPremio;cPremio=function(o){_cPrem3.apply(this,arguments);cEvento('brilho',o.id)};
var _cBr3=cBrilhos;cBrilhos=function(o){var L=_cBr3(o);if(o.id==='lua'&&luaFase().cheia){var r=cRng(hshS(today()+'lcheia'));for(var i=5;i<9;i++){var a=r()*7,d=Math.sqrt(r())*.75;L.push([Math.cos(a)*d,Math.sin(a)*d,i])}}return L};
/* ---- estrela cadente dourada: faça um pedido ---- */
function cOuroTick(dt){if(!CV||CV.ouroT==null||CV.ouroT<0)return;CV.ouroT-=dt;if(CV.ouroT>0)return;CV.ouroT=-1;var o=ocular(),dir=Math.random()<.5?1:-1;CV.met.push({sx0:o.cx-dir*o.R*.75,sy0:o.cy-o.R*.55,vx:dir*95,vy:48,t:0,d:3.6,len:24,g:1,c:0});cMsg('✨ Uma estrela cadente dourada! Toque nela e faça um pedido!',3.2);beep(1320,.08,'triangle',.05);setTimeout(function(){beep(1760,.1,'triangle',.04)},90)}
function cDesejo(){var W_=$('fzCeuW');if(!W_)return;var h='<div class="fz-ceudh"><b>🌠 Faça um pedido!</b></div><p class="fz-cwp">A estrela cadente dourada realiza um desejo por dia:</p>';
 [['cresce','🌱','Horta cresce 20% mais rápido','por 12 horas'],['sorte','⭐','+1 estrela nas colheitas','por 6 horas'],['venda','💰','Vender 20% mais caro','por 12 horas'],['energia','⚡','Energia cheia','agora']].forEach(function(o){h+='<button class="fz-cwb" data-w="'+o[0]+'"><span>'+o[1]+'</span><b>'+o[2]+'</b><small>'+o[3]+'</small></button>'});
 W_.innerHTML=h;W_.style.display='block';SFX.up();
 W_.onclick=function(e){var b=e.target.closest('[data-w]');if(!b)return;var w=b.dataset.w,CS=ceuS(),t=now();CS.wd=cDia();S.buf=S.buf||{};var dur={cresce:12,sorte:6,venda:12}[w];if(dur)S.buf[w]=Math.max(S.buf[w]||0,t)+dur*36e5;else{enNow();S.en.v=enMax()}
  W_.style.display='none';save();hud();cMsg({cresce:'🌱 Pedido feito! A horta vai crescer mais rápido por 12 horas.',sorte:'⭐ Pedido feito! Colheitas com +1 estrela por 6 horas.',venda:'💰 Pedido feito! Suas vendas valem 20% a mais por 12 horas.',energia:'⚡ Pedido feito! Energia cheia.'}[w],4);beep(988,.06,'triangle',.05);setTimeout(function(){beep(1318,.1,'triangle',.05)},80)}}
/* ---- câmera e álbum ---- */
function fotosGet(){try{return JSON.parse(localStorage.getItem('fzCeuFotos')||'{}')}catch(e){return{}}}
function fotosSet(k,u){try{var F=fotosGet();F[k]=u;localStorage.setItem('fzCeuFotos',JSON.stringify(F))}catch(e){}}
/* avaliação da foto: centralizado + tamanho certo para cada tipo (planeta pequeno não precisa encher a ocular) */
var CTAM={lua:[.2,1.05],planeta:[.1,1.05],profundo:[.1,1.05],nebulosa:[.25,1.12],galaxia:[.25,1.12],const:[.3,1.05],raro:[.08,1.1]};
function cMelhor(){var o=ocular(),z=CV.z,best=null,noite=isNight();
 function cand(id,n,sx,sy,rad,ok,tp){if(!ok)return;var dc=Math.hypot(sx-o.cx,sy-o.cy);if(dc>o.R)return;var c=dc/o.R,s=rad/o.R,L=CTAM[tp]||[.2,1],cen=c<.22,tam=s>=L[0]&&s<=L[1],st=1+(cen?1:0)+(tam?1:0),sc=st*10-c;if(!best||sc>best.sc)best={id:id,n:n,st:st,sc:sc,cen:cen,tam:tam,peq:s<L[0],gde:s>L[1]}}
 var foc_=cDesfoco()<.5;
 cObjsVis().forEach(function(ob){if(!noite&&ob.id!=='lua')return;var p=cSc(ob.x,ob.y),R=ob.r*z,need=ob.t==='planeta'||ob.t==='profundo'?4:(ob.t==='nebulosa'||ob.t==='galaxia')?30:0;cand(ob.id,ob.n,p[0],p[1],R,R>=need,ob.t==='lua'?'lua':ob.t)});
 var CSd=ceuS().d||{};if(noite)cConstVis().forEach(function(cn){if(!CSd[cn.id])return;var p=cSc(cn.x,cn.y),mr=cn._mr||(cn._mr=Math.max.apply(null,cn.p.map(function(q){return Math.hypot(q[0],q[1])})));cand(cn.id,cn.n,p[0],p[1],mr*CK*z,true,'const')});
 if(noite&&CV.raro){var ra=CV.raro,p2=cSc(ra.x,ra.y),RR=ra.r*z,E=CEXTRA.filter(function(e){return e.id===ra.id})[0];if(E)cand(ra.id,E.n,p2[0],p2[1],RR*1.6,RR>=6,'raro')}
 if(best){best.foco=foc_;if(!foc_)best.st=Math.max(1,best.st-1)}return best}
function cFoto(){if(!CV)return;var o=ocular(),best=cMelhor();
 var url=null;try{var c=$('fzCeuC'),d=Math.min(DPR,2),sz=Math.round(o.R*2*d),s=document.createElement('canvas');s.width=s.height=256;var sx=s.getContext('2d');sx.fillStyle='#05081a';sx.fillRect(0,0,256,256);sx.beginPath();sx.arc(128,128,127,0,7);sx.clip();sx.imageSmoothingEnabled=false;sx.drawImage(c,Math.round((o.cx-o.R)*d),Math.round((o.cy-o.R)*d),sz,sz,0,0,256,256);url=s.toDataURL('image/jpeg',.86)}catch(e){}
 CV.flash=.35;beep(1500,.03,'square',.05);setTimeout(function(){beep(900,.05,'square',.04)},70);
 if(!best){cMsg('📷 Nada de especial no centro. Mire na Lua, num planeta ou numa constelação!',3);return}
 var CS=ceuS(),V=cVarHoje(),vv=V&&V.o===best.id,key=best.id+(vv?'|'+V.id:''),nm=best.n+(vv?' ('+V.n+')':''),prev=(CS.fo=CS.fo||{})[key],extra=[];
 if(!prev){S.coins+=25;extra.push('+25 moedas')}if(best.st===3&&(!prev||prev.n<3)){S.coins+=40;add('poeira',1);extra.push('+40 moedas e 1 poeira')}
 if(!prev||best.st>=prev.n){CS.fo[key]={n:best.st,t:now(),nm:nm};if(url)fotosSet(key,url)}
 var dica=best.st<3?(!best.cen?' Centralize mais.':!best.foco?' Ficou borrada: ajuste o foco.':best.peq?' Aproxime mais (+).':' Afaste um pouco (−): ficou cortado.'):'';
 cMsg('📷 Foto de <b>'+nm+'</b>: '+'★★★'.slice(0,best.st)+'☆☆☆'.slice(0,3-best.st)+(extra.length?' '+extra.join(', ')+'!':'')+dica+' Veja no Álbum do Diário.',4);
 cEvento('foto',best.id,best.st)}
/* ---- prêmios do Diário (decorações e cores) ---- */
function outl(c){var x=c.getContext('2d'),w=c.width,h=c.height,im=x.getImageData(0,0,w,h),d=im.data,o=x.createImageData(w,h),q=o.data;q.set(d);for(var y=0;y<h;y++)for(var X_=0;X_<w;X_++){var i=(y*w+X_)*4;if(d[i+3])continue;var n=[[1,0],[-1,0],[0,1],[0,-1]].some(function(v){var a=X_+v[0],b=y+v[1];return a>=0&&b>=0&&a<w&&b<h&&d[(b*w+a)*4+3]});if(n){q[i]=20;q[i+1]=14;q[i+2]=30;q[i+3]=255}}x.putImageData(o,0,0);return c}
var PREMSPR={};
function premSpr(k){if(PREMSPR[k])return PREMSPR[k];var c;
 if(k==='x_globo')c=mk(18,26,function(x){rc(x,5,22,8,3,'#6a4428');rc(x,6,21,6,1,'#8a5c34');rc(x,8,15,2,6,'#b08a50');for(var y=0;y<13;y++)for(var X_=0;X_<13;X_++){var dx=X_-6,dy=y-6;if(dx*dx+dy*dy>40)continue;var n=cFbm(X_/3,y/3,3)>.55;rc(x,3+X_,2+y,1,1,n?'#3ca050':dx+dy<-3?'#5ab4f0':'#2a78c8')}rc(x,5,4,2,1,'#c8ecff');rc(x,2,1,1,14,'#d8b060');rc(x,3,0,7,1,'#d8b060');rc(x,3,15,7,1,'#d8b060');rc(x,9,6,1,1,'#ffffff');rc(x,12,9,1,1,'#fff6b0')});
 else if(k==='x_mapaest')c=mk(18,26,function(x){rc(x,3,20,2,6,'#7a5030');rc(x,13,20,2,6,'#7a5030');rc(x,8,20,2,5,'#5e3c22');rc(x,1,2,16,19,'#8a5c34');rc(x,2,3,14,17,'#101a3e');[[4,6],[7,5],[10,8],[13,6],[5,12],[9,14],[12,16],[6,17]].forEach(function(p,i){rc(x,p[0],p[1],1,1,i%3?'#ffffff':'#ffd23a')});x.fillStyle='rgba(140,200,255,.6)';[[4,6,7,5],[7,5,10,8],[10,8,13,6],[5,12,9,14],[9,14,12,16]].forEach(function(l){var n=6;for(var i=1;i<n;i++)x.fillRect(Math.round(l[0]+(l[2]-l[0])*i/n),Math.round(l[1]+(l[3]-l[1])*i/n),1,1)})});
 else if(k==='x_lumneb')c=mk(12,30,function(x){rc(x,3,27,6,3,'#3a3a48');rc(x,5,12,2,15,'#4a4a5a');rc(x,6,12,1,15,'#6a6a7c');for(var y=0;y<11;y++)for(var X_=0;X_<11;X_++){var dx=X_-5,dy=y-5,r=dx*dx+dy*dy;if(r>28)continue;var n=cFbm(X_/2.5,y/2.5,7);rc(x,X_+.5|0,y+1,1,1,r>20?'#7a4ab8':n>.55?'#ff8ad8':n>.45?'#b070ff':'#6a6aff')}rc(x,3,3,2,1,'#ffffff')});
 else if(k==='x_foguete')c=mk(16,30,function(x){rc(x,6,2,4,1,'#e83a3a');rc(x,5,3,6,2,'#e83a3a');rc(x,4,5,8,16,'#f0f0f4');rc(x,5,5,1,16,'#ffffff');rc(x,10,5,2,16,'#c8ccd8');rc(x,6,8,4,4,'#3a6ab8');rc(x,7,9,2,2,'#9ad0ff');rc(x,1,16,3,7,'#e83a3a');rc(x,12,16,3,7,'#e83a3a');rc(x,5,21,6,2,'#6a6a78');rc(x,6,23,4,3,'#ffb030');rc(x,7,26,2,3,'#ff6a20')});
 else if(k==='x_placa')c=mk(18,22,function(x){rc(x,4,14,2,8,'#6a4428');rc(x,12,14,2,8,'#6a4428');rc(x,1,2,16,13,'#a8743c');rc(x,2,3,14,11,'#c8965c');rc(x,2,13,14,1,'#8a5c34');var st=[[8,4],[9,4],[8,5],[9,5],[6,6],[7,6],[8,6],[9,6],[10,6],[11,6],[7,7],[8,7],[9,7],[10,7],[7,8],[8,8],[9,8],[10,8],[6,9],[7,9],[10,9],[11,9]];st.forEach(function(p){rc(x,p[0],p[1],1,1,'#ffd23a')});rc(x,8,5,1,1,'#fff6b0');rc(x,4,11,10,1,'#6a4428')});
 if(c)outl(c);return PREMSPR[k]=c}
var PREMCEU={plan:{n:'Globo celeste',k:'x_globo'},cons:{n:'Mapa estelar',k:'x_mapaest',min:6},neb:{n:'Luminária de nebulosa',k:'x_lumneb'},gal:{n:'Cor do tubo Galáctico',cor:'gal'},prof:{n:'Foguete de brinquedo',k:'x_foguete'},ext:{n:'Placa de astrônomo',k:'x_placa'},vars:{n:'Cor do tripé Meteorito',cor:'vars',min:3}};
for(var _pk in PREMCEU){var _pp=PREMCEU[_pk];if(_pp.k&&!CATK[_pp.k])CATK[_pp.k]={k:_pp.k,n:_pp.n,g:'lazer',c:0,lv:1,premio:1}}
var _dsPrem=decoSprite;decoSprite=function(p,t,n){if(CATK[p.k]&&CATK[p.k].premio)return premSpr(p.k);return _dsPrem.apply(this,arguments)};
TELR.tubo.push({n:'Galáctico',c:['#120830','#2a1260','#4a2a9a','#5a5ad0','#40b0f0','#a0f0ff'],lk:'gal'});
TELR.tripe.push({n:'Meteorito',c:['#1a1418','#2e262c','#4a3c40','#ff8a2a','#ffd070'],lk:'vars'});
/* ---- oficina: melhorias + cores ---- */
var MELH=[{id:'ln1',n:'Lente 2×',d:'Zoom até 24× e revela o céu profundo (aglomerados e galáxias distantes).',c:600,i:{poeira:8},ok:function(){return lenteLv()>=1},pode:function(){return true},f:function(){S.ceu.ln=1}},
 {id:'ln2',n:'Lente 4×',d:'Zoom até 34×: dá para achar o quasar e o buraco negro.',c:1500,i:{poeira:15,meteorito:3},ok:function(){return lenteLv()>=2},pode:function(){return lenteLv()>=1},f:function(){S.ceu.ln=2}},
 {id:'fil',n:'Filtro de nebulosa',d:'Ganha o botão 🔴, que mostra nebulosas invisíveis a olho nu.',c:900,i:{poeira:10,meteorito:2},ok:filtroTem,pode:function(){return true},f:function(){S.ceu.fl=1}}];
function telCorPainel(){var D=$('fzCeuK');if(!D)return;if(D.style.display==='block'){D.style.display='none';return}$('fzCeuD').style.display='none';var CS=ceuS();CS.rec=CS.rec||{};
 var tc=telCor(),pv=telSpr(),h='<div class="fz-ceudh"><b>🔧 Oficina do telescópio</b><button data-x="1">Fechar</button></div>';
 h+='<h4>Melhorias</h4>';MELH.forEach(function(m){var feito=m.ok(),pode=m.pode(),falta=[];if(S.coins<m.c)falta.push('moedas');for(var k in m.i)if((S.inv[k]||0)<m.i[k])falta.push(ITEMS[k].n.toLowerCase());
  var cus=m.c+' moedas'+Object.keys(m.i).map(function(k){return' + '+m.i[k]+' '+ITEMS[k].n.toLowerCase()+' (tem '+(S.inv[k]||0)+')'}).join('');
  h+='<div class="fz-ceui'+(feito?'':' no2')+'"><div style="flex:1"><b>'+(feito?'✅ ':'')+m.n+'</b><small>'+m.d+'</small>'+(feito?'':'<small class="fz-cust">'+cus+'</small>')+'</div>'+(feito?'':'<button class="fz-cbuy" data-m="'+m.id+'" '+(pode&&!falta.length?'':'disabled')+'>'+(pode?'Melhorar':'Antes a lente 2×')+'</button>')+'</div>'});
 h+='<p class="fz-cwp">Poeira estelar e meteorito vêm dos meteoros, dos brilhinhos e das missões.</p>';
 if(pv){var c=document.createElement('canvas');c.width=pv.width*6;c.height=pv.height*6;var x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(pv,0,0,c.width,c.height);h+='<h4>Cores</h4><div class="fz-telpv"><img src="'+c.toDataURL()+'"></div>'}
 [['tubo','Tubo','t'],['tripe','Tripé','p']].forEach(function(g){h+='<h4>'+g[1]+'</h4><div class="fz-telsw">';TELR[g[0]].forEach(function(o,i){var col=o.c?o.c[Math.floor(o.c.length*.6)]:o.m,lk=o.lk&&!CS.rec[o.lk];h+='<button data-g="'+g[2]+'" data-i="'+i+'" '+(lk?'data-lk="1"':'')+' class="'+(tc[g[2]]===i?'on':'')+(lk?' lk':'')+'" style="background:'+col+'"><span>'+(lk?'🔒 ':'')+o.n+'</span></button>'});h+='</div>'});
 D.innerHTML=h;D.style.display='block';
 D.onclick=function(e){if(e.target.closest('[data-x]')){D.style.display='none';return}var bm=e.target.closest('[data-m]');if(bm){var m=MELH.filter(function(q){return q.id===bm.dataset.m})[0];if(!m||m.ok()||!m.pode()||S.coins<m.c)return;for(var k in m.i)if((S.inv[k]||0)<m.i[k])return;S.coins-=m.c;for(k in m.i)S.inv[k]-=m.i[k];m.f();SFX.up();save();hud();cMsg('🔧 '+m.n+' instalada!'+(m.id==='fil'?' Use o botão 🔴 embaixo.':' Agora dá para aproximar muito mais.'),3.5);cBotUI();D.style.display='none';telCorPainel();return}
  var b=e.target.closest('[data-g]');if(!b)return;if(b.dataset.lk){cMsg('🔒 Essa cor é prêmio do Diário do céu. Complete as seções para liberar!',3);return}tc[b.dataset.g]=+b.dataset.i;save();beep(880,.04,'triangle',.04);D.style.display='none';telCorPainel()}}
/* ---- diário v3 ---- */
function cDiario(){var D=$('fzCeuD');if(D.style.display==='block'){D.style.display='none';return}var K=$('fzCeuK');if(K)K.style.display='none';var CS=ceuS();CS.rec=CS.rec||{};var tot=0,ach=0,f=luaFase(),ch=cChuvaHoje(),V=cVarHoje(),sq=CS.sq&&CS.sq.d&&(CS.sq.d===cDia()||CS.sq.d===cOntem())?CS.sq.n:0,FT=fotosGet();
 var h='<div class="fz-ceudh"><b>📖 Diário do céu</b><button data-x="1">Fechar</button></div>';
 h+='<div class="fz-cdst"><span>'+f.ic+' '+f.n+(f.cheia?' · mais brilhinhos na Lua!':f.nova?' · céu bem escuro hoje':'')+'</span>'+(sq?'<span>🔥 '+sq+' noite'+(sq>1?'s':'')+' seguida'+(sq>1?'s':'')+'</span>':'')+(ch?'<span>🌠 Hoje: chuva '+ch+'</span>':'')+(V?'<span>✨ Tem algo raro no céu hoje…</span>':'')+'</div>';
 function item(id,n,d,th,t){tot++;var ok=!!CS.d[id];if(ok)ach++;return'<div class="fz-ceui'+(ok?'':' no')+'"><img src="'+(ok?th:'')+'" alt=""><div><b>'+(ok?n:'???')+'</b><small>'+(ok?d:t)+'</small></div></div>'}
 function sec(key,tt,ids,arr){var P=PREMCEU[key],n=ids.filter(function(i){return CS.d[i]||(CS.v&&CS.v[i])}).length,need=P&&P.min?Math.min(P.min,ids.length):ids.length,r='';
  if(P){if(CS.rec[key]){r=P.k&&(S.dinv||{})[P.k]>0?'<button class="fz-crec" data-put="'+P.k+'">Colocar '+P.n+'</button>':'<span class="fz-crok">🎁 '+P.n+' ✓</span>'}else if(n>=need)r='<button class="fz-crec gold" data-rec="'+key+'">🎁 Pegar prêmio: '+P.n+'</button>';else r='<span class="fz-crlk">🎁 '+P.n+' · '+n+'/'+need+'</span>'}
  return'<h4>'+tt+' <em>'+n+'/'+ids.length+'</em></h4>'+(r?'<div class="fz-crw">'+r+'</div>':'')+arr.join('')}
 var pl=COBJ.filter(function(o){return o.t==='planeta'||o.t==='lua'}),cs=CONST,nb=COBJ.filter(function(o){return o.t==='nebulosa'}),gl=COBJ.filter(function(o){return o.t==='galaxia'}),pf=COBJ.filter(function(o){return o.t==='profundo'});
 h+=sec('plan','Lua e planetas',pl.map(function(o){return o.id}),pl.map(function(o){return item(o.id,o.n,o.d,cThumb(o.id),o.t==='lua'?'Está bem à vista!':'Um pontinho que não pisca… precisa de muito zoom. Os planetas mudam de lugar toda semana.')}));
 h+=sec('cons','Constelações',cs.map(function(c){return c.id}),cs.map(function(c){var vis=cMesOk(c);return item(c.id,c.n,c.d+' Aparece '+cMesTxt(c)+'.',cThumbC(c),vis?'Está no céu agora! '+cDicaC(c):'Fora de época. Aparece '+cMesTxt(c)+'.')}));
 h+=sec('neb','Nebulosas',nb.map(function(o){return o.id}),nb.map(function(o){return item(o.id,o.n,o.d,cThumb(o.id),o.fil?'Invisível a olho nu… precisa do filtro de nebulosa.':'Uma nuvem colorida e apagadinha.')}));
 h+=sec('gal','Galáxias',gl.map(function(o){return o.id}),gl.map(function(o){return item(o.id,o.n,o.d,cThumb(o.id),'Uma mancha em espiral bem longe.')}));
 h+=sec('prof','Céu profundo',pf.map(function(o){return o.id}),pf.map(function(o){return item(o.id,o.n,o.d,cThumb(o.id),o.lv===2?'Precisa da lente 4× (Oficina 🔧).':'Precisa da lente 2× (Oficina 🔧).')}));
 h+=sec('ext','Eventos e raridades',CEXTRA.map(function(e){return e.id}),CEXTRA.map(function(e){return item(e.id,e.n,e.d,e.id==='meteoros'?cThumb('cometa'):cThumb(e.id),e.id==='cometa'?'Aparece de madrugada, da meia-noite às 5h.':e.t==='raro'?'Raríssimo. Em noites de Lua nova as chances aumentam…':'Fique de olho nos riscos de luz.')}));
 var vh=CVARS.map(function(v){var ok=!!(CS.v&&CS.v[v.id]),th=ok?(function(){var s=v.o==='lua'?cTint(_cSpr3('lua'),v.tint,'lua_'+v.id):cTint(_cSpr3(v.o),v.tint,v.o+'_'+v.id),c=document.createElement('canvas');c.width=c.height=48;var x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle='#0b1028';x.fillRect(0,0,48,48);var k=40/Math.max(s.width,s.height);x.drawImage(s,24-s.width*k/2,24-s.height*k/2,s.width*k,s.height*k);return c.toDataURL()})():'';return'<div class="fz-ceui'+(ok?'':' no')+'"><img src="'+th+'" alt=""><div><b>'+(ok?v.n:'???')+'</b><small>'+(ok?v.d:'Aparece só em alguns dias. Procure '+(v.o==='lua'?'na Lua':'num planeta')+' diferente do normal…')+'</small></div></div>'});
 h+=sec('vars','Variantes raras',CVARS.map(function(v){return v.id}),vh);
 var fk=Object.keys(CS.fo||{});h+='<h4>📷 Álbum de fotos <em>'+fk.length+'</em></h4>';if(!fk.length)h+='<p class="fz-cwp">Use o botão 📷 embaixo do telescópio para fotografar a Lua, planetas e constelações. Foto centralizada e no zoom certo ganha ★★★.</p>';else{h+='<div class="fz-calb">';fk.sort(function(a,b){return CS.fo[b].t-CS.fo[a].t}).forEach(function(k){var F=CS.fo[k],u=FT[k]||cThumb(k.split('|')[0]);h+='<div class="fz-cft"><img src="'+u+'" alt=""><b>'+F.nm+'</b><span>'+'★★★'.slice(0,F.n)+'☆☆☆'.slice(0,3-F.n)+'</span></div>'});h+='</div>'}
 D.innerHTML=h.replace('📖 Diário do céu','📖 Diário do céu · '+ach+'/'+tot);D.style.display='block';
 D.onclick=function(e){if(e.target.closest('[data-x]')){D.style.display='none';return}var b=e.target.closest('[data-rec]');if(b){var key=b.dataset.rec,P=PREMCEU[key];if(CS.rec[key])return;CS.rec[key]=1;if(P.k){S.dinv=S.dinv||{};S.dinv[P.k]=(S.dinv[P.k]||0)+1}SFX.up();save();cMsg('🎁 Prêmio: <b>'+P.n+'</b>!'+(P.k?' Toque em “Colocar” para pôr na fazenda.':' Escolha na Oficina 🔧.'),4);D.style.display='none';cDiario();return}
  var pu=e.target.closest('[data-put]');if(pu){var k2=pu.dataset.put;ceuFechar();setTimeout(function(){if(SCENE!=='fora'){toast('Saia para a fazenda para colocar.');return}startPlace(k2)},60)}}}
/* ---- toque: estrela dourada, objetos profundos e só o que está visível ---- */
var _cTap3=cTap;cTap=function(sx,sy){if(!CV)return;
 for(var i=0;i<CV.met.length;i++){var m=CV.met[i];if(m.g&&m.sx!=null&&Math.hypot(sx-m.sx,sy-m.sy)<34){CV.met.splice(i,1);cDesejo();return}}
 var z=CV.z,vis=cObjsVis();for(var k=0;k<vis.length;k++){var o=vis[k];if(o.t!=='profundo')continue;var p=cSc(o.x,o.y),R=o.r*z;if(Math.hypot(sx-p[0],sy-p[1])<Math.max(R,6)+8&&R<12){cMsg('Algo minúsculo e muito distante… aproxime mais!',2.5);return}}
 var A1=COBJ,A2=CONST;COBJ=vis;CONST=cConstVis();try{return _cTap3(sx,sy)}finally{COBJ=A1;CONST=A2}};
/* ---- botões de baixo: −  📷  +  🔴 ---- */
function cBotUI(){var b=$('fzCeuB');if(!b||!CV)return;var o=ocular();b.style.top=Math.round(o.cy+o.R-24)+'px';var fb=b.querySelector('[data-b="fil"]');if(fb){fb.style.display=filtroTem()?'':'none';fb.classList.toggle('on',!!CV.fil)}}
var _ceuAbr3=ceuAbrir;ceuAbrir=function(){ceu2Monta();var mud=cMove();_ceuAbr3.apply(this,arguments);var o=$('fzCeu');if(!o||!CV)return;var CS=ceuS(),fila=[],h=gHr();
 if(!$('fzCeuMis')){var mi=document.createElement('div');mi.id='fzCeuMis';mi.className='fz-ceumis';o.appendChild(mi);
  var bt=document.createElement('div');bt.id='fzCeuB';bt.className='fz-ceubot';bt.innerHTML='<button data-b="menos">−</button><button data-b="foto" class="big">📷</button><button data-b="mais">+</button><button data-b="fil">🔴</button>';o.appendChild(bt);
  bt.addEventListener('click',function(e){var b=e.target.closest('[data-b]');if(!b||!CV)return;var c=b.dataset.b,oc=ocular();if(c==='mais')cZoom(1.5,oc.cx,oc.cy);if(c==='menos')cZoom(1/1.5,oc.cx,oc.cy);if(c==='foto')cFoto();if(c==='fil'){CV.fil=!CV.fil;cMsg(CV.fil?'🔴 Filtro ligado: nebulosas escondidas aparecem!':'Filtro desligado.',2.2);cBotUI()}});
  var w=document.createElement('div');w.id='fzCeuW';w.className='fz-ceudia fz-ceuw';o.appendChild(w)}
 $('fzCeuW').style.display='none';CV.fil=false;
 var L=COBJ[0];CV.x=L.x;CV.y=L.y;cClamp();
 /* cometa só de madrugada; Lua nova aumenta raridades */
 var f=luaFase();if(CV.raro&&CV.raro.id==='cometa'&&h>=5.5)CV.raro=null;if(!CV.raro&&h<5.5&&Math.random()<.3)CV.raro={id:'cometa',x:200+Math.random()*(CEU.W-400),y:200+Math.random()*(CEU.H-400),r:7,vx:-4};
 if(!CV.raro&&f.nova&&Math.random()<.06)CV.raro=Math.random()<.5?{id:'ovni',x:200+Math.random()*(CEU.W-400),y:200+Math.random()*(CEU.H-400),r:5,vx:12}:{id:'estacao',x:200+Math.random()*(CEU.W-400),y:200+Math.random()*(CEU.H-400),r:5,vx:0};
 CV.ouroT=isNight()&&CS.wd!==cDia()&&Math.random()<.6?10+Math.random()*40:-1;
 if(isNight()){CS.sq=CS.sq||{n:0,d:''};if(CS.sq.d!==cDia()){CS.sq.n=CS.sq.d===cOntem()?CS.sq.n+1:1;CS.sq.d=cDia();var n=CS.sq.n,pr=20*Math.min(n,7);S.coins+=pr;var t='🔥 '+(n>1?n+' noites seguidas olhando o céu!':'Primeira noite da sequência!')+' +'+pr+' moedas';if(n%7===0){add('meteorito',1);t+=' e 1 meteorito'}fila.push(t+'.');save();hud()}}
 if(isNight()){var ch=cChuvaHoje();if(ch)fila.push('🌠 Hoje tem a chuva de meteoros '+ch+'! Os meteoros vêm bem mais vezes.');if(f.cheia)fila.push('🌕 Lua cheia: hoje a Lua tem mais brilhinhos!');else if(f.nova)fila.push('🌑 Lua nova: céu bem escuro, bom para achar raridades.');if(mud)fila.push('🪐 Os planetas mudaram de lugar nesta semana!')}
 var pd=ceuPed();if(pd&&!pd.ok)fila.push('💌 '+pd.nm+' quer ver '+pd.an+' pelo telescópio!');
 fila.forEach(function(t,i){setTimeout(function(){if(CV)cMsg(t,3.6)},5200+i*3800)});
 cMisUI();cBotUI()};
var _ceuF3=ceuFechar;ceuFechar=function(){var w=$('fzCeuW');if(w)w.style.display='none';return _ceuF3.apply(this,arguments)};
/* ---- meteorito caído na fazenda (dia seguinte a pegar 3 meteoros) ---- */
function mfAtivo(){var CS=S.ceu;if(!CS||!CS.mf||SCENE!=='fora'||VISIT||(typeof VIAG!=='undefined'&&VIAG))return null;var m=CS.mf;if(m.d===cDia())return null;
 if(m.x==null){var hm=FZ_MAP.home;for(var k=0;k<80;k++){var x=hm[0]-12+Math.floor(Math.random()*24),y=hm[1]+2+Math.floor(Math.random()*14);if(x>1&&y>1&&x<MW-2&&y<MH-2&&!blocked(x,y)&&!blocked(x,y+1)){m.x=x;m.y=y;break}}if(m.x==null){m.x=hm[0]-2;m.y=hm[1]+3}save()}return m}
function mfDraw(m,t){var cx=m.x*TS+8,cy=m.y*TS+11;X.fillStyle='rgba(40,26,16,.45)';X.beginPath();X.ellipse(cx,cy,9,3.5,0,0,7);X.fill();X.fillStyle='rgba(96,62,34,.7)';X.beginPath();X.ellipse(cx,cy-.5,6.5,2.3,0,0,7);X.fill();var im=SP.i_meteorito;if(im)X.drawImage(im,cx-8,cy-14);var tw=(Math.sin(t/180)+1)/2;X.fillStyle='rgba(255,160,50,'+(.35+tw*.5)+')';X.fillRect(cx+2,cy-9,2,2);X.fillStyle='rgba(255,240,180,'+(.4+.5*(1-tw))+')';X.fillRect(cx-6,cy-15,1,3);X.fillRect(cx-7,cy-14,3,1);for(var i=0;i<3;i++){var ph=((t/1400)+i/3)%1;X.fillStyle='rgba(205,205,215,'+(.4*(1-ph))+')';X.fillRect(Math.round(cx-2+Math.sin(ph*6+i)*2),Math.round(cy-14-ph*12),2,2)}}
var _voMf=vidaObjs;vidaObjs=function(objs){_voMf(objs);var m=mfAtivo();if(m)objs.push({b:m.y*TS+12,vida:function(t){mfDraw(m,t)}})};
function mfPega(){var CS=S.ceu;if(!CS||!CS.mf)return;delete CS.mf;add('meteorito',2);add('poeira',3);var gm='';if(Math.random()<.4){var g=['ametista','safira','quartzo','topazio'][Math.floor(Math.random()*4)];if(ITEMS[g]){add(g,1);gm=' e 1 '+ITEMS[g].n.toLowerCase()}}gain(10,0);SFX.coin();toast('☄️ Você achou o meteorito! +2 fragmentos de meteorito, 3 poeiras estelares'+gm+'.',4000);save();hud()}
var _tapMf=tap;tap=function(cx,cy){var m=mfAtivo();if(m&&!MODE&&!FISHING){var w=toWorld(cx,cy);if(Math.abs(w.x-(m.x*TS+8))<12&&Math.abs(w.y-(m.y*TS+5))<13){popClose();var st=nearFree(m.x,m.y+1);enqueue(st[0],st[1],function(){mfPega()},8,8);return}}return _tapMf.apply(this,arguments)};

/* ===== ver descobertas bem grande (diário do céu e diário de campo) ===== */
function zoomVer(o){var Z=$('fzZoomV');if(!Z){Z=document.createElement('div');Z.id='fzZoomV';Z.className='fz-zoomv';($('fzRoot')||document.body).appendChild(Z);Z.addEventListener('click',function(){Z.style.display='none'})}
 Z.className='fz-zoomv'+(o.campo?' campo':'');Z.innerHTML='<div class="fz-zvc"><div class="fz-zvi'+(o.foto?' foto':'')+'"><img src="'+o.src+'" alt=""></div><b>'+o.t+'</b>'+(o.s?'<em>'+o.s+'</em>':'')+(o.d?'<p>'+o.d+'</p>':'')+'<button>Fechar</button></div>';Z.style.display='flex';beep(1100,.03,'triangle',.03)}
function cBigBg(){var c=document.createElement('canvas');c.width=c.height=320;var x=c.getContext('2d'),g=x.createRadialGradient(160,150,10,160,160,240);g.addColorStop(0,'#1f2760');g.addColorStop(1,'#05071a');x.fillStyle=g;x.fillRect(0,0,320,320);var r=cRng(99);for(var i=0;i<190;i++){x.globalAlpha=.25+r()*.75;x.fillStyle=r()<.8?'#ffffff':'#bff8ff';var s=r()<.88?1:2;x.fillRect(Math.floor(r()*320),Math.floor(r()*320),s,s)}for(i=0;i<8;i++){var px=Math.floor(r()*320),py=Math.floor(r()*320);x.globalAlpha=.9;x.fillStyle='#fff';x.fillRect(px-1,py-1,2,2);x.globalAlpha=.5;x.fillRect(px-4,py-.5,8,1);x.fillRect(px-.5,py-4,1,8)}x.globalAlpha=1;return[c,x]}
function cVarSpr(v){return v.o==='lua'?cTint(_cSpr3('lua'),v.tint,'lua_'+v.id):cTint(_cSpr3(v.o),v.tint,v.o+'_'+v.id)}
function cBig(k,id){var B=cBigBg(),c=B[0],x=B[1];x.imageSmoothingEnabled=false;
 if(k==='c'){var cn=CONST.filter(function(q){return q.id===id})[0];if(cn){var xs=cn.p.map(function(p){return p[0]}),ys=cn.p.map(function(p){return p[1]}),mx=Math.min.apply(0,xs),Mx=Math.max.apply(0,xs),my=Math.min.apply(0,ys),My=Math.max.apply(0,ys),sc=220/Math.max(Mx-mx,My-my,40),ox=160-(mx+Mx)/2*sc,oy=160-(my+My)/2*sc,P=cn.p.map(function(p){return[ox+p[0]*sc,oy+p[1]*sc]});
  x.strokeStyle='rgba(140,200,255,.75)';x.lineWidth=2;cn.l.forEach(function(l){x.beginPath();x.moveTo(P[l[0]][0],P[l[0]][1]);x.lineTo(P[l[1]][0],P[l[1]][1]);x.stroke()});
  P.forEach(function(p,i){var g=x.createRadialGradient(p[0],p[1],0,p[0],p[1],14);g.addColorStop(0,'rgba(200,230,255,.7)');g.addColorStop(1,'rgba(200,230,255,0)');x.fillStyle=g;x.fillRect(p[0]-14,p[1]-14,28,28);x.fillStyle=i===0?'#fff4d0':'#ffffff';x.fillRect(Math.round(p[0])-3,Math.round(p[1])-3,6,6);x.fillRect(Math.round(p[0])-8,Math.round(p[1])-1,16,2);x.fillRect(Math.round(p[0])-1,Math.round(p[1])-8,2,16)})}}
 else if(k==='met'){var r=cRng(7);for(var i=0;i<6;i++){var hx=60+r()*220,hy=40+r()*200,L=18+Math.floor(r()*12);for(var j=L;j>=0;j--){var f=1-j/L;x.globalAlpha=f*f;x.fillStyle=j<2?'#ffffff':j<L*.4?'#fff2b8':'#ffa860';x.fillRect(Math.round(hx-j*5),Math.round(hy-j*3),4,4)}x.globalAlpha=1;x.fillStyle='#fff';x.fillRect(Math.round(hx)-3,Math.round(hy)-3,7,7)}}
 else{var s=null,o=COBJ.filter(function(q){return q.id===id})[0];if(k==='v'){var v=CVARS.filter(function(q){return q.id===id})[0];s=v&&cVarSpr(v)}else s=cSpr(id);if(s){var big=o&&(o.t==='nebulosa'||o.t==='galaxia')?290:id==='saturno'?280:230,sc2=big/Math.max(s.width,s.height);if(sc2>2)sc2=Math.floor(sc2);if(o&&o.t==='lua'||(k==='v'&&id.indexOf('lua')>=0)){var g2=x.createRadialGradient(160,160,s.width*sc2*.45,160,160,s.width*sc2*.75);g2.addColorStop(0,'rgba(150,190,230,.25)');g2.addColorStop(1,'rgba(150,190,230,0)');x.fillStyle=g2;x.fillRect(0,0,320,320)}x.drawImage(s,Math.round(160-s.width*sc2/2),Math.round(160-s.height*sc2/2),Math.round(s.width*sc2),Math.round(s.height*sc2))}}
 return c.toDataURL()}
function cDataTxt(t){if(!t)return'';var d=new Date(t);return d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear()}
function cZoomItem(zv){var i=zv.indexOf(':'),k=zv.slice(0,i),id=zv.slice(i+1),CS=ceuS(),o;
 if(k==='f'){var F=(CS.fo||{})[id];if(!F)return;var u=fotosGet()[id]||cBig('o',id.split('|')[0]);zoomVer({src:u,foto:1,t:F.nm,s:'★★★'.slice(0,F.n)+'☆☆☆'.slice(0,3-F.n)+' · foto de '+cDataTxt(F.t),d:F.n<3?'Tente de novo com o objeto bem no centro e no zoom certo para ganhar 3 estrelas.':'Foto perfeita!'});return}
 if(k==='c'){o=CONST.filter(function(q){return q.id===id})[0];if(o)zoomVer({src:cBig('c',id),t:o.n,s:'Descoberta em '+cDataTxt(CS.d[id])+' · aparece '+cMesTxt(o),d:o.d});return}
 if(k==='v'){o=CVARS.filter(function(q){return q.id===id})[0];if(o)zoomVer({src:cBig('v',id),t:o.n,s:'Variante rara · vista em '+cDataTxt(CS.v&&CS.v[id]),d:o.d});return}
 o=COBJ.filter(function(q){return q.id===id})[0]||CEXTRA.filter(function(q){return q.id===id})[0];if(!o)return;
 var ex=id==='lua'?' Hoje: '+luaFase().ic+' '+luaFase().n+'.':'',fo=(CS.fo||{})[id];zoomVer({src:cBig(id==='meteoros'?'met':'o',id),t:o.n,s:'Descoberta em '+cDataTxt(CS.d[id])+(fo?' · 📷 '+'★★★'.slice(0,fo.n):''),d:o.d+ex})}
var _cDiaZ=cDiario;cDiario=function(){_cDiaZ.apply(this,arguments);var D=$('fzCeuD');if(!D||D.style.display!=='block')return;var CS=ceuS();
 D.querySelectorAll('.fz-ceui:not(.no)').forEach(function(el){var nm=el.querySelector('b');if(!nm)return;var t=nm.textContent.replace(/^✅ /,''),zv=null;
  var o=COBJ.filter(function(q){return q.n===t})[0];if(o)zv='o:'+o.id;var c=!zv&&CONST.filter(function(q){return q.n===t})[0];if(c)zv='c:'+c.id;var e=!zv&&CEXTRA.filter(function(q){return q.n===t})[0];if(e)zv='o:'+e.id;var v=!zv&&CVARS.filter(function(q){return q.n===t})[0];if(v)zv='v:'+v.id;
  if(zv){el.dataset.zv=zv;el.classList.add('zz')}});
 var fk=Object.keys(CS.fo||{}).sort(function(a,b){return CS.fo[b].t-CS.fo[a].t});D.querySelectorAll('.fz-cft').forEach(function(el,i){if(fk[i]){el.dataset.zv='f:'+fk[i];el.classList.add('zz')}});
 var st=D.querySelector('.fz-cdst');if(st)st.insertAdjacentHTML('afterend','<p class="fz-cwp" style="margin-top:0">🔍 Toque numa descoberta para ver bem grande.</p>');
 var old=D.onclick;D.onclick=function(e){var z=e.target.closest('[data-zv]');if(z){cZoomItem(z.dataset.zv);return}if(old)old.call(D,e)}};
var _rDiaZ=renderDiario;renderDiario=function(){_rDiaZ.apply(this,arguments);var got=S.dia||{},B=$('fzBody'),els=B.querySelectorAll('.fz-diai');
 DIA.forEach(function(e,i){var el=els[i];if(!el||!got[e.k])return;el.classList.add('zz');el.onclick=function(){zoomVer({campo:1,src:ic(e.ic),t:e.n,s:'📷 Registrado em '+got[e.k],d:'Como encontrar: '+e.d.charAt(0).toLowerCase()+e.d.slice(1)+'. Esse registro valeu +'+e.r+' moedas.'})}});
 var g=B.querySelector('.fz-diag');if(g&&Object.keys(got).length)g.insertAdjacentHTML('beforebegin','<p class="fz-p small" style="text-align:center">🔍 Toque num registro para ver bem grande.</p>')};

/* ================= PAINEL GENÉRICO ================= */
function pnBind(h){var B=$('fzBody');B.innerHTML=h;$('fzPCoins').textContent=fmtMoeda(S.coins);B.querySelectorAll('[data-a]').forEach(function(b){b.onclick=function(){doAction(b.dataset)}})}
function pnStars(v){var s='',n=v/20;for(var i=1;i<=5;i++)s+=n>=i-.25?'★':n>=i-.75?'⯪':'☆';return s}

/* ================= BANCA DE HORTIFRUTI ================= */
(function(){if(!CATK.x_banca){var c={k:'x_banca',n:'Banca de hortifruti',g:'lazer',c:900,lv:3,fw:3,fh:1};CATK.x_banca=c;CATL.push(c)}})();
function bcPos(){var L=(VISIT?[]:S.place)||[];for(var i=0;i<L.length;i++)if(L[i].k==='x_banca')return L[i];return null}
function bcSt(){var B=S.bc;if(!B)B=S.bc={n:3,sl:[],rep:30,cx:0,t:now(),v:0,q:0,proc:{},cf:0,pl:0,fat:0};while(B.sl.length<B.n)B.sl.push(null);for(var i=0;i<B.sl.length;i++)if(B.sl[i]&&(!B.sl[i].k||!ITEMS[B.sl[i].k]))B.sl[i]=null;return B}
var BCOK=null;
function bcOk(k){if(!BCOK){BCOK={};Object.keys(CROPS).forEach(function(c){BCOK[c]=1});for(var t in TREES)if(TREES[t].out)BCOK[TREES[t].out]=1;for(var a in ANIMALS)if(ANIMALS[a].out)BCOK[ANIMALS[a].out]=1;for(var e in EAT)BCOK[e]=1;['la','ferro','tabua','pregos','poeira','meteorito','madeira','pedra'].forEach(function(x){delete BCOK[x]})}return!!(BCOK[k]&&ITEMS[k])}
function bcFresco(k){if(CROPS[k])return true;for(var t in TREES)if(TREES[t].out===k)return true;return false}
function bcTaxa(k){var B=bcSt();return bcFresco(k)?(B.cf?1.5:4):(B.cf?.4:1)}
function bcPreco(s){return Math.max(1,Math.round(ITEMS[s.k].p*1.15*s.pm*(s.f<30?.5:1)*(buffOn('venda')?1.2:1)))}
var BCPM=[[.8,'Barato',1],[1,'Justo',.85],[1.2,'Caro',.6],[1.5,'Muito caro',.3]];
function bcChance(s){var c=.85;BCPM.forEach(function(p){if(p[0]===s.pm)c=p[2]});return c*(s.f<30?.55:1)}
function bcRep(d){var B=bcSt();B.rep=Math.max(0,Math.min(100,B.rep+d))}
function bcVende(s){var pr=bcPreco(s),B=bcSt();s.q--;B.cx+=pr;B.fat+=pr;B.v++;bcRep(s.pm<=1&&s.f>=60?.6:s.pm>=1.5?-.3:.2);cqAdd('banca',1);if(s.q<=0){var i=B.sl.indexOf(s);if(i>=0)B.sl[i]=null}return pr}
function bcAberta(){var h=gHr();return h>=7&&h<(bcSt().pl?22:19)}
function bcIntervalo(){return Math.max(20,62-bcSt().rep*.42)}
function bcTemEstoque(){return bcSt().sl.some(function(s){return s&&s.k&&s.q>0})}
var BCLIVE=0,BCOFF=null;
function bcSim(){if(VISIT||!bcPos())return;var B=bcSt(),t=now(),dt=Math.min(10*36e5,t-(B.t||t));if(dt<5000)return;B.t=t;var h=dt/36e5,perd=0;
 B.sl.forEach(function(s,i){if(!s||!s.k)return;s.f-=bcTaxa(s.k)*h;if(s.f<=0){B.q+=s.q;perd+=s.q;bcRep(-Math.min(8,s.q*.5));B.sl[i]=null}});
 var vend=0,ganho=0;if(Date.now()-BCLIVE>8000&&dt>60000){var n=Math.round(dt/1000/bcIntervalo()*.55*(13/24));for(var k=0;k<n&&bcTemEstoque();k++){var L=B.sl.filter(function(s){return s&&s.k&&s.q>0}),s=L[Math.floor(Math.random()*L.length)];if(Math.random()<bcChance(s)){ganho+=bcVende(s);vend++}}}
 if(vend||perd){BCOFF={v:vend,c:ganho,q:perd}}save()}
/* clientes ao vivo */
var BCL=[],BCT=4,BCTL=0;
function bcNovo(p){var fr={x:(p.x+1.5)*TS,y:(p.y+1)*TS+17},ks=Object.keys(VNPC).filter(function(k){return xaf('p_'+k+'_e',0)&&!BCL.some(function(c){return c.k===k})});if(!ks.length)return;var k=ks[Math.floor(Math.random()*ks.length)],B=bcSt(),est=B.sl.filter(function(s){return s&&s.k&&s.q>0}),want;
 if(est.length&&Math.random()<.75)want=est[Math.floor(Math.random()*est.length)].k;else{var cs=Object.keys(CROPS).filter(function(c){return ITEMS[c]&&CROPS[c].lv<=S.lv+2});want=cs[Math.floor(Math.random()*cs.length)]}
 var lado=Math.random()<.5?-1:1,slot=BCL.length?(BCL[0].ox>0?-12:12):(Math.random()<.5?-8:8);BCL.push({k:k,x:fr.x+lado*120,y:fr.y+6,tx:fr.x+slot,ty:fr.y,ox:slot,st:'in',t:0,a:0,fl:lado>0,want:want,bub:null})}
function bcTick(dt){if(SCENE!=='fora'||VISIT){return}var p=bcPos();if(!p){BCL=[];return}BCLIVE=Date.now();BCT-=dt;
 if(BCT<=0){BCT=bcIntervalo()*(.6+Math.random()*.8);if(bcAberta()&&bcTemEstoque()&&BCL.length<2)bcNovo(p)}
 BCL=BCL.filter(function(c){c.t+=dt;var dx=c.tx-c.x,dy=c.ty-c.y,dd=Math.hypot(dx,dy);c.mv=dd>1;if(c.mv){var st=Math.min(dd,30*dt);c.x+=dx/dd*st;c.y+=dy/dd*st;c.fl=dx<0}
  if(c.st==='in'){c.a=Math.min(1,c.a+dt*2);if(!c.mv){c.st='wait';c.t=0;c.bub={ic:c.want}}}
  else if(c.st==='wait'){if(c.t>2.4){var B=bcSt(),s=B.sl.filter(function(q){return q&&q.k===c.want&&q.q>0})[0],fr=(p.x+1.5)*TS;
    if(s){if(Math.random()<bcChance(s)){var pr=bcVende(s);c.bub={tx:'😊'};float(fr,(p.y)*TS-4,null,'+'+pr+' no caixa');SFX.coin()}else{c.bub={tx:'💸'};bcRep(-.3)}}
    else{c.bub={tx:'❓',ic:c.want};B.proc[c.want]=(B.proc[c.want]||0)+1;bcRep(-.2)}
    c.st='dec';c.t=0;save()}}
  else if(c.st==='dec'){if(c.t>1.6){c.st='out';c.bub=null;c.tx=c.x+(c.x<(p.x+1.5)*TS?-130:130);c.ty=c.y+8}}
  else if(c.st==='out'){c.a=Math.max(0,Math.min(c.a,dd/60));if(!c.mv||c.a<=0)return false}
  return true})}
function bcDraw(c,t){var im=c.mv?xaf('p_'+c.k+'_e',Math.floor(t/120)%6):xaf('p_'+c.k+'_i',Math.floor(t/260)%4);X.globalAlpha=c.a;X.fillStyle='rgba(0,0,0,.2)';X.beginPath();X.ellipse(c.x,c.y,5,1.6,0,0,7);X.fill();
 if(im){var x0=Math.round(c.x),y0=Math.round(c.y-im.height+2);if(c.fl){X.save();X.translate(x0,0);X.scale(-1,1);X.drawImage(im,-Math.round(im.width/2),y0);X.restore()}else X.drawImage(im,x0-Math.round(im.width/2),y0)}
 if(c.bub&&c.a>.5){var bx=Math.round(c.x),by=Math.round(c.y-(im?im.height:24)-6),w=c.bub.tx&&c.bub.ic?24:14;X.fillStyle='#fff';X.fillRect(bx-w/2,by-12,w,12);X.fillRect(bx-1,by,2,2);X.strokeStyle='#3b2412';X.lineWidth=1;X.strokeRect(bx-w/2+.5,by-11.5,w-1,11);var ix=bx-w/2+2;
  if(c.bub.tx){X.font='8px sans-serif';X.textAlign='left';X.textBaseline='middle';X.fillText(c.bub.tx,ix,by-6);ix+=11;X.textBaseline='alphabetic'}
  if(c.bub.ic&&ITEMS[c.bub.ic]){var ii=SP[ITEMS[c.bub.ic].ic]||A[ITEMS[c.bub.ic].ic];if(ii)X.drawImage(ii,ix,by-11,10,10)}}
 X.globalAlpha=1}
var BCV=0;
var _voBc=vidaObjs;vidaObjs=function(objs){_voBc(objs);var tn=performance.now(),dt=BCV?Math.min(.1,(tn-BCV)/1000):0;BCV=tn;try{bcTick(dt)}catch(e){}BCL.forEach(function(c){objs.push({b:c.y,vida:function(t){bcDraw(c,t)}})})};
/* sprite da banca com os produtos no balcão */
var BCSPR={};
function bcSprite(){var b=xa('banca');if(!b)return null;var B=S.bc,ks=B?B.sl.map(function(s){return s&&s.k&&s.q>0?s.k:''}):[],key=ks.join(',')+(B&&B.pl?'L':'');if(BCSPR.k===key&&BCSPR.src===b)return BCSPR.c;var c=document.createElement('canvas');c.width=b.width;c.height=b.height;var x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(b,0,0);
 var n=ks.length||3;ks.forEach(function(k,i){if(!k||!ITEMS[k])return;var im=SP[ITEMS[k].ic]||A[ITEMS[k].ic];if(!im)return;var cx=9+(30*(i+.5)/n);x.drawImage(im,Math.round(cx-5),18,11,11)});
 if(B&&B.pl){x.fillStyle='#ffe066';[[18,12],[29,12]].forEach(function(q){x.fillRect(q[0],q[1],1,1)})}
 BCSPR={k:key,src:b,c:c};return c}
var _dsBc=decoSprite;decoSprite=function(p,t,n){if(p.k==='x_banca')return bcSprite()||xa('banca');return _dsBc.apply(this,arguments)};
var _usBc=usar;usar=function(pp){if(pp.k==='x_banca'&&!VISIT){var st=[pp.x+1,Math.min(MH-1,pp.y+1)];if(blocked(st[0],st[1]))st=nearFree(st[0],st[1]);enqueue(st[0],st[1],function(){openPanel('banca')},8,8);return true}return _usBc.apply(this,arguments)};
var BCPICK=-1;
var BCUP=[{id:'g4',n:'4ª gôndola',d:'Mais um produto à venda.',c:400,i:{tabua:10},ok:function(B){return B.n>=4},pode:function(){return true},f:function(B){B.n=4}},
 {id:'g6',n:'5ª e 6ª gôndolas',d:'Banca completa com 6 produtos.',c:1200,i:{tabua:20,pregos:10},ok:function(B){return B.n>=6},pode:function(B){return B.n>=4},f:function(B){B.n=6}},
 {id:'cf',n:'Câmara fria',d:'Frutas e verduras duram quase 3× mais.',c:1500,i:{ferro:8,pregos:5},ok:function(B){return!!B.cf},pode:function(){return true},f:function(B){B.cf=1}},
 {id:'pl',n:'Placa iluminada',d:'A banca fica aberta até as 22h e atrai mais gente.',c:600,i:{pregos:5},ok:function(B){return!!B.pl},pode:function(){return true},f:function(B){B.pl=1;bcRep(5)}}];
function renderBanca(){bcSim();var B=bcSt();$('fzPTitle').textContent='Banca de hortifruti';var h='';
 if(BCOFF){h+='<div class="fz-bcoff">🧺 Enquanto você estava fora: '+(BCOFF.v?'vendeu <b>'+BCOFF.v+'</b> '+(BCOFF.v>1?'itens':'item')+' (+'+BCOFF.c+' moedas no caixa)':'nenhuma venda')+(BCOFF.q?' · <b>'+BCOFF.q+'</b> murcharam (quebra)':'')+'</div>';BCOFF=null}
 h+='<div class="fz-bch"><div class="fz-bcrep"><b>'+pnStars(B.rep)+'</b><small>Reputação · '+(bcAberta()?'<span class="ok">aberta</span>':'fechada (abre às 7h)')+'</small></div><div class="fz-bccx"><span>💰 <b>'+B.cx+'</b> no caixa</span>'+(B.cx?'<button class="fz-btn sm" data-a="bc_rec">Recolher</button>':'')+'</div></div>';
 if(BCPICK>=0){var ks=Object.keys(S.inv).filter(function(k){return S.inv[k]>0&&bcOk(k)});h+='<h3 class="fz-h3">Escolha o produto da gôndola '+(BCPICK+1)+'</h3>';if(!ks.length)h+='<p class="fz-empty">Nada para vender no armazém. Colha frutas e verduras, colete ovos ou faça geleias e sucos.</p>';
  ks.forEach(function(k){h+=card(ic(k),ITEMS[k].n+' · '+S.inv[k]+' no armazém','Na banca: '+Math.round(ITEMS[k].p*1.15)+' moedas cada (preço justo)'+(bcFresco(k)?' · fresco, dura '+(B.cf?'~3 dias':'~1 dia'):' · dura vários dias'),'<button class="fz-btn sm" data-a="bc_put" data-k="'+k+'" data-s="'+BCPICK+'">Colocar</button>')});
  h+='<p style="text-align:center"><button class="fz-btn ghost" data-a="bc_can">Voltar</button></p>';pnBind(h);return}
 h+='<div class="fz-bcg">';for(var i=0;i<B.n;i++){var s=B.sl[i];
  if(!s||!s.k){h+='<div class="fz-bcs vz" ><i>＋</i><b>Gôndola vazia</b><button class="fz-btn sm" data-a="bc_pick" data-s="'+i+'">Escolher produto</button></div>';continue}
  var fc=s.f>=60?'#5cc05c':s.f>=30?'#e0b030':'#d04a3a',inv=S.inv[s.k]||0;
  h+='<div class="fz-bcs"><div class="fz-bct"><img src="'+ic(s.k)+'" alt=""><div><b>'+ITEMS[s.k].n+' ×'+s.q+'</b><small>'+bcPreco(s)+' moedas cada'+(s.f<30?' · murcho, metade do preço':'')+'</small></div></div><div class="fz-bcf"><span style="width:'+Math.max(3,Math.round(s.f))+'%;background:'+fc+'"></span></div><small class="fz-bcfl">Frescor '+Math.max(0,Math.round(s.f))+'%</small>';
  h+='<div class="fz-bcpm">'+BCPM.map(function(p){return'<button data-a="bc_pm" data-s="'+i+'" data-v="'+p[0]+'" class="'+(s.pm===p[0]?'on':'')+'">'+p[1]+'</button>'}).join('')+'</div>';
  h+='<div class="fz-bcb">'+(inv&&s.q<20?'<button class="fz-btn sm" data-a="bc_add" data-s="'+i+'">+'+Math.min(inv,20-s.q)+' do armazém</button>':'')+'<button class="fz-btn sm ghost" data-a="bc_ret" data-s="'+i+'">Retirar</button></div></div>'}
 h+='</div>';
 var pr=Object.keys(B.proc||{}).sort(function(a,b){return B.proc[b]-B.proc[a]}).slice(0,3).filter(function(k){return ITEMS[k]});
 h+='<div class="fz-bcst"><span>🧾 Vendidos: <b>'+B.v+'</b></span><span>💵 Faturado: <b>'+B.fat+'</b></span><span>🥀 Quebra: <b>'+B.q+'</b></span></div>';
 if(pr.length)h+='<p class="fz-p small">🔎 Clientes procuraram e não acharam: <b>'+pr.map(function(k){return ITEMS[k].n+' ('+B.proc[k]+'×)'}).join(', ')+'</b></p>';
 h+='<h3 class="fz-h3">Melhorias</h3>';BCUP.forEach(function(u){var ok=u.ok(B),pode=u.pode(B),fal=S.coins<u.c;for(var k in u.i)if((S.inv[k]||0)<u.i[k])fal=true;var cus=u.c+' moedas'+Object.keys(u.i).map(function(k){return' + '+u.i[k]+' '+(ITEMS[k]?ITEMS[k].n.toLowerCase():k)}).join('');
  h+=card('',(ok?'✅ ':'')+u.n,u.d+(ok?'':'<br><em>'+cus+'</em>'),ok?'':'<button class="fz-btn sm" data-a="bc_up" data-u="'+u.id+'" '+(pode&&!fal?'':'disabled')+'>'+(pode?'Melhorar':'Antes a 4ª')+'</button>')});
 h+='<p class="fz-p small">💡 Preço justo e produto fresco trazem mais clientes e sobem a reputação. Produto murcho vende pela metade e, se passar do ponto, vira quebra. Clientes vêm das 7h às '+(B.pl?'22h':'19h')+', e a banca vende mesmo com você fora do jogo.</p>';
 pnBind(h)}
var _daBc=doAction;doAction=function(d){var a=d.a;
 if(a==='dbuy'&&d.k==='x_banca'&&decoCount('x_banca')>=1){toast('Você já tem uma banca. Ela pode ser movida no Decorar.');return}
 if(a&&a.indexOf('bc_')===0){var B=bcSt(),s=+d.s;
  if(a==='bc_rec'){if(B.cx){var v=B.cx;B.cx=0;gain(2,v);SFX.coin();toast('💰 +'+v+' moedas recolhidas do caixa da banca!')}}
  else if(a==='bc_pick')BCPICK=s;else if(a==='bc_can')BCPICK=-1;
  else if(a==='bc_put'){var k=d.k,q=Math.min(S.inv[k]||0,20);if(q>0){S.inv[k]-=q;B.sl[s]={k:k,q:q,pm:1,f:100};SFX.plant()}BCPICK=-1}
  else if(a==='bc_add'){var sl=B.sl[s];if(sl){var ad=Math.min(S.inv[sl.k]||0,20-sl.q);if(ad>0){S.inv[sl.k]-=ad;sl.f=(sl.f*sl.q+100*ad)/(sl.q+ad);sl.q+=ad;SFX.plant()}}}
  else if(a==='bc_pm'){var s2=B.sl[s];if(s2)s2.pm=+d.v}
  else if(a==='bc_ret'){var s3=B.sl[s];if(s3){if(s3.f>=50){add(s3.k,s3.q);toast(s3.q+' '+ITEMS[s3.k].n.toLowerCase()+' voltaram para o armazém.')}else{B.q+=s3.q;toast('Produto murcho não volta para o armazém: foi para a compostagem (quebra).',3500)}B.sl[s]=null}}
  else if(a==='bc_up'){var u=BCUP.filter(function(q){return q.id===d.u})[0];if(u&&!u.ok(B)&&u.pode(B)&&S.coins>=u.c){for(var kk in u.i)if((S.inv[kk]||0)<u.i[kk])return;S.coins-=u.c;for(kk in u.i)S.inv[kk]-=u.i[kk];u.f(B);while(B.sl.length<B.n)B.sl.push(null);SFX.up();toast('🔧 '+u.n+' pronta!')}}
  save();hud();renderPanel();return}
 if(a&&a.indexOf('pf_')===0){pfAct(d);return}
 if(a&&a.indexOf('cl_')===0){clAct(d);return}
 return _daBc.apply(this,arguments)};
var _rpMec=renderPanel;renderPanel=function(){var cc=$('fzClChip');if(cc)cc.style.display='none';if(panel==='banca'){renderBanca();return}if(panel==='perfil'){renderPerfil();return}if(panel==='clima'){renderClima();return}return _rpMec.apply(this,arguments)};

/* ================= CONQUISTAS E TÍTULOS ================= */
var CQ=[{id:'colher',n:'Rei da Horta',ic:'🥕',k:'colher',t:[50,300,1500],d:'Colher plantas'},
 {id:'regar',n:'Mão de chuva',ic:'💧',k:'regar',t:[100,600,3000],d:'Regar canteiros'},
 {id:'pescar',n:'Pescador de ouro',ic:'🎣',k:'pescar',t:[20,100,500],d:'Pescar peixes'},
 {id:'minerar',n:'Minerador',ic:'⛏️',k:'minerar',t:[50,300,1500],d:'Quebrar pedras e minérios'},
 {id:'monstros',n:'Guardião da mina',ic:'⚔️',k:'monstros',t:[20,100,400],d:'Vencer monstros na mina'},
 {id:'alimentar',n:'Amigo dos bichos',ic:'🐔',k:'alimentar',t:[50,300,1500],d:'Alimentar os animais'},
 {id:'produzir',n:'Mestre artesão',ic:'🫙',k:'produzir',t:[30,200,1000],d:'Produzir nas máquinas'},
 {id:'pedido',n:'Entregador',ic:'📦',k:'pedido',t:[10,60,300],d:'Entregar pedidos'},
 {id:'cortar',n:'Lenhador',ic:'🪓',k:'cortar',t:[20,100,500],d:'Cortar árvores e capim'},
 {id:'banca',n:'Feirante',ic:'🧺',k:'banca',t:[30,200,1000],d:'Vender na sua banca'},
 {id:'ajuda',n:'Bom vizinho',ic:'🤝',k:'ajuda',t:[5,30,150],d:'Ajudar vizinhos'},
 {id:'protege',n:'Mestre do tempo',ic:'⛅',k:'protege',t:[2,8,25],d:'Proteger a horta do clima'},
 {id:'arcade',n:'Fera do fliperama',ic:'🕹️',k:'arcade',t:[10,50,200],d:'Jogar no fliperama'},
 {id:'ceu',n:'Astrônomo',ic:'🔭',f:function(st){return st.ceu?Object.keys(st.ceu.d||{}).length:0},t:[8,20,36],d:'Descobertas no telescópio'},
 {id:'campo',n:'Explorador',ic:'📷',f:function(st){return Object.keys(st.dia||{}).length},t:[5,12,DIA.length],d:'Registros no diário de campo'},
 {id:'nivel',n:'Veterano',ic:'⭐',f:function(st){return st.lv||1},t:[5,10,20],d:'Nível da fazenda'}];
var TIER=[['Bronze','🥉',100,10],['Prata','🥈',300,25],['Ouro','🥇',800,60]];
function cqSt(st){st=st||S;st.cq=st.cq||{c:{},g:{},tit:''};return st.cq}
function cqVal(a,st){st=st||S;return a.f?a.f(st):(cqSt(st).c[a.k]||0)}
function cqNivel(a,st){var Q=cqSt(st),n=-1;for(var i=0;i<3;i++)if(Q.g[a.id+i])n=i;return n}
var CQNOVO=0;
function cqCheck(){if(VISIT||!AUTH)return;var Q=cqSt(),nv=[];CQ.forEach(function(a){var v=cqVal(a);for(var i=0;i<3;i++){var key=a.id+i;if(v>=a.t[i]&&!Q.g[key]){Q.g[key]=today();S.coins+=TIER[i][2];nv.push(TIER[i][1]+' '+a.n+' ('+TIER[i][0]+')');setTimeout(function(x){return function(){gain(x,0)}}(TIER[i][3]),20)}}});if(nv.length){CQNOVO+=nv.length;SFX.up();toast('🏅 Conquista: '+nv.join(', ')+'! Veja em Perfil.',4500);save();hud();pfBadge()}}
function cqAdd(k,n){var st=VISIT?VISIT.own:S,Q=cqSt(st);Q.c[k]=(Q.c[k]||0)+(n||1);if(!VISIT)cqCheck()}
var _mprogCq=mprog;mprog=function(k,q){if(!VISIT&&S){var Q=cqSt();Q.c[k]=(Q.c[k]||0)+(q||1)}var r=_mprogCq.apply(this,arguments);if(!VISIT)cqCheck();return r};
PUBK.push('tit');
function cqTitTxt(id){var a=CQ.filter(function(q){return q.id===id})[0];if(!a)return'';var n=cqNivel(a);return n>=0?TIER[n][1]+' '+a.n:''}
/* ================= RECADOS E AJUDA ENTRE VIZINHOS ================= */
var RECADOS=['Que fazenda linda! 🌻','Passei para dar um oi! 👋','Sua horta está demais! 🥕','Bora vender na banca? 🧺','Obrigado pela ajuda! 🙏','Feliz Natal! 🎄','Bom trabalho hoje! 💪','Vem visitar minha fazenda! 🏡'];
function ajSt(){var st=VISIT?VISIT.own:S;st.aj=st.aj||{};return st.aj}
function ajConta(u,t){var v=ajSt()[u+'|'+t];return v&&v.d===today()?v.n:0}
function ajMarca(u,t){var A_=ajSt(),k=u+'|'+t,v=A_[k];A_[k]={d:today(),n:(v&&v.d===today()?v.n:0)+1};for(var x in A_)if(A_[x]&&A_[x].d!==today())delete A_[x]}
function ajLocal(){return!API||(AUTH&&AUTH.local)}
function ajEnviar(alvo,tipo,msg,cb){if(ajLocal()){try{var L=JSON.parse(localStorage.getItem('fz-ajudas')||'[]');L.push({para:alvo,de:(AUTH&&AUTH.u)||'eu',tipo:tipo,msg:msg,d:Date.now()});localStorage.setItem('fz-ajudas',JSON.stringify(L.slice(-300)))}catch(e){}cb({ok:true});return}
 api({act:'ajudar',usuario:AUTH.u,token:AUTH.tok,alvo:alvo,tipo:tipo,msg:msg}).then(function(j){if(j&&j.ok===false&&!j.erro)j.erro='';cb(j||{ok:false})}).catch(function(){cb({ok:false,erro:'Sem conexão.'})})}
var AJERRO='A ajuda entre vizinhos ainda está sendo ligada no servidor. Tente mais tarde!';
function ajBuscar(){if(VISIT||!AUTH||!S)return;if(ajLocal()){try{var L=JSON.parse(localStorage.getItem('fz-ajudas')||'[]'),m=[];L.forEach(function(x){if(x.para===AUTH.u&&!x.lido){x.lido=1;m.push(x)}});localStorage.setItem('fz-ajudas',JSON.stringify(L));if(m.length)ajAplica(m)}catch(e){}return}
 api({act:'recados',usuario:AUTH.u,token:AUTH.tok}).then(function(j){if(j&&j.ok&&j.lista&&j.lista.length)ajAplica(j.lista)}).catch(function(){})}
function ajRegaTudo(){var n=0;for(var k in S.crops){var c=S.crops[k],cr=CROPS[c.c];if(!cr||c.p)continue;var dur=cr.t*1000;if(c.w<1&&c.g/dur>=c.w-1e-4){c.w=nextW(c);c.d=0;c.wet=1;n++}}return n}
function ajAplica(L){if(VISIT)return;S.mural=S.mural||[];var reg=[],pres=[],rec=[];L.forEach(function(r){var e={d:r.d||now(),de:String(r.de||'').slice(0,20),t:r.tipo,m:String(r.msg||'').slice(0,120),nv:1};
  if(r.tipo==='regar'){ajRegaTudo();reg.push(e.de)}else if(r.tipo==='presente'&&ITEMS[r.msg]){add(r.msg,1);pres.push(e.de)}else rec.push(e.de);S.mural.unshift(e)});
 S.mural=S.mural.slice(0,40);var t=[];if(reg.length)t.push('💧 '+reg.join(', ')+' regou sua horta');if(pres.length)t.push('🎁 '+pres.join(', ')+' mandou presente');if(rec.length)t.push('✉️ '+rec.length+' recado'+(rec.length>1?'s':'')+' novo'+(rec.length>1?'s':''));toast(t.join(' · ')+'! Veja em Perfil.',5000);SFX.up();save();hud();pfBadge()}
setTimeout(function(){ajBuscar();setInterval(ajBuscar,4*60000)},6000);
function ajPop(titulo,itens,cb){var P=$('fzAjPop');if(!P){P=document.createElement('div');P.id='fzAjPop';P.className='fz-ajpop';root.appendChild(P)}P.innerHTML='<div class="fz-ajpc"><b>'+titulo+'</b><div class="fz-ajpl">'+itens.map(function(it,i){return'<button data-i="'+i+'">'+(it.img?'<img src="'+it.img+'" alt="">':'')+'<span>'+it.t+'</span></button>'}).join('')+'</div>'+(/^(Cancelar|Agora não|Voltar|Responder depois)$/.test(itens.length?itens[itens.length-1].t:'')?'':'<button class="fz-btn ghost sm" data-x="1">Cancelar</button>')+'</div>';P.style.display='flex';P.onclick=function(e){var b=e.target.closest('[data-i]');if(b){P.style.display='none';cb(itens[+b.dataset.i]);return}if(e.target.closest('[data-x]')||e.target===P)P.style.display='none'}}
function ajBarra(){var b=$('fzVisit');if(!b||!VISIT||b.querySelector('.fz-ajb'))return;var u=VISIT.u;if(VISIT.S&&VISIT.S.tit){var sp=b.querySelector('span');if(sp)sp.insertAdjacentHTML('beforeend','<small class="fz-vtit">'+esc(VISIT.S.tit)+'</small>')}
 var d=document.createElement('div');d.className='fz-ajb';d.innerHTML='<button data-aj="regar">💧 Regar</button><button data-aj="presente">🎁 Presente</button><button data-aj="recado">✉️ Recado</button>';b.appendChild(d);
 d.onclick=function(e){var bt=e.target.closest('[data-aj]');if(!bt||!VISIT)return;var t=bt.dataset.aj,own=VISIT.own;
  if(t==='regar'){if(ajConta(u,'regar')){toast('Você já regou a horta de '+u+' hoje.');return}var ks=Object.keys(S.crops);if(!ks.length){toast(u+' não tem nada plantado agora.');return}
   ks.slice(0,40).forEach(function(k){var p=k.split(','),wx=+p[0]*TS+8,wy=+p[1]*TS+8;for(var i=0;i<3;i++)parts.push({x:wx,y:wy-6,vx:(Math.random()-.5)*30,vy:-Math.random()*40,c:'#6ec6ff',a:.9})});SFX.water();
   ajEnviar(u,'regar','',function(j){if(!j.ok){toast(j.erro&&j.erro.indexOf('Sess')<0?AJERRO:(j.erro||AJERRO),3500);return}ajMarca(u,'regar');own.coins=(own.coins||0)+20;cqAdd('ajuda');toast('💧 Você regou a horta de '+u+'! +20 moedas. Vai aparecer no mural dele.',3500)});return}
  if(t==='presente'){if(ajConta(u,'presente')){toast('Você já mandou um presente para '+u+' hoje.');return}var inv=own.inv||{},L=Object.keys(inv).filter(function(k){return inv[k]>0&&ITEMS[k]&&bcOk(k)}).slice(0,16).map(function(k){return{k:k,t:ITEMS[k].n+' ('+inv[k]+')',img:ic(k)}});if(!L.length){toast('Seu armazém não tem nada para presentear (frutas, verduras ou comidas).');return}
   ajPop('🎁 Escolha 1 presente para '+esc(u),L,function(it){if(!(inv[it.k]>0))return;inv[it.k]--;ajEnviar(u,'presente',it.k,function(j){if(!j.ok){inv[it.k]++;toast(j.erro&&j.erro.indexOf('Sess')<0?AJERRO:(j.erro||AJERRO),3500);return}ajMarca(u,'presente');cqAdd('ajuda');SFX.coin();toast('🎁 Você mandou 1 '+ITEMS[it.k].n.toLowerCase()+' para '+u+'!',3500)})});return}
  if(t==='recado'){if(ajConta(u,'recado')>=3){toast('Você já mandou 3 recados para '+u+' hoje.');return}ajPop('✉️ Recado para '+esc(u),RECADOS.map(function(r){return{t:r}}),function(it){ajEnviar(u,'recado',it.t,function(j){if(!j.ok){toast(j.erro&&j.erro.indexOf('Sess')<0?AJERRO:(j.erro||AJERRO),3500);return}ajMarca(u,'recado');if(ajConta(u,'recado')===1)cqAdd('ajuda');beep(988,.05,'triangle',.04);toast('✉️ Recado enviado para '+u+'!')})})}}}
var _svAj=startVisit;startVisit=function(){_svAj.apply(this,arguments);var n=0,iv=setInterval(function(){n++;if(VISIT&&$('fzVisit')&&$('fzVisit').style.display!=='none'){clearInterval(iv);ajBarra();var cc=$('fzClChip');if(cc)cc.style.display='none';var fx=$('fzClFx');if(fx)fx.className='fz-clfx'}if(n>260)clearInterval(iv)},150)};
/* ================= PERFIL (conquistas + recados) ================= */
var PFSUB='cq';
function pfBadge(){var e=$('fzPfN');if(!e||!S)return;var n=(S.mural||[]).filter(function(m){return m.nv}).length+CQNOVO;e.textContent=n;e.style.display=n?'':'none'}
(function(){var mn=document.querySelector('.fz-menu');if(mn&&!$('fzPf')){var m=document.createElement('button');m.className='fz-mb';m.id='fzPf';m.title='Perfil, conquistas e recados';m.innerHTML='<img src="/assets/img/fz/m_medal.png" alt=""><span>Perfil</span><em id="fzPfN" style="display:none"></em>';mn.appendChild(m);m.onclick=function(){openPanel('perfil')}}})();
setTimeout(pfBadge,3000);setTimeout(function(){cqCheck()},5000);
function renderPerfil(){var Q=cqSt();$('fzPTitle').textContent='Perfil';var h='<div class="fz-pfh"><img src="'+avIcon(S.av||avDefault(),S.skin||'')+'" alt=""><div><b>'+esc((AUTH&&AUTH.u)||'Você')+'</b><small>Nível '+S.lv+(S.tit?' · <span class="fz-pftit">'+esc(S.tit)+'</span>':' · sem título')+'</small></div></div>';
 var nv=(S.mural||[]).filter(function(m){return m.nv}).length;h+='<div class="fz-tabs"><button data-a="pf_sub" data-s="cq" class="'+(PFSUB==='cq'?'on':'')+'">🏅 Conquistas</button><button data-a="pf_sub" data-s="rec" class="'+(PFSUB==='rec'?'on':'')+'">✉️ Recados'+(nv?' ('+nv+')':'')+'</button></div>';
 if(PFSUB==='cq'){CQNOVO=0;var tot=0;CQ.forEach(function(a){tot+=cqNivel(a)+1});h+='<p class="fz-p small" style="text-align:center">'+tot+' de '+CQ.length*3+' medalhas · escolha uma conquista para usar como título. Seu título aparece para quem visita sua fazenda.</p><div class="fz-cqg">';
  CQ.forEach(function(a){var n=cqNivel(a),v=cqVal(a),nx=n<2?a.t[n+1]:a.t[2],pc=Math.min(100,Math.round(v/nx*100)),uso=Q.tit===a.id;
   h+='<div class="fz-cq'+(n>=0?' got':'')+(uso?' uso':'')+'"><i>'+a.ic+'</i><b>'+a.n+'</b><span class="fz-cqm">'+TIER.map(function(t,i){return'<em class="'+(n>=i?'on':'')+'">'+t[1]+'</em>'}).join('')+'</span><small>'+a.d+(n<2?' · '+Math.min(v,nx)+'/'+nx:' · completo!')+'</small><div class="fz-cqb"><span style="width:'+pc+'%"></span></div>'+(n>=0?(uso?'<button class="fz-btn sm ghost" data-a="pf_tit" data-i="">Tirar título</button>':'<button class="fz-btn sm" data-a="pf_tit" data-i="'+a.id+'">Usar título</button>'):'')+'</div>'});h+='</div>'}
 else{var M=S.mural||[];h+='<p class="fz-p small" style="text-align:center">Visite a fazenda dos colegas para regar a horta, tirar as pragas e mandar recados. Cada ajuda dá moedas.</p><p style="text-align:center"><button class="fz-btn" data-a="pf_viz">🏡 Visitar vizinhos</button></p>';
  if(!M.length)h+='<p class="fz-empty">Nenhum recado ainda.</p>';else{h+='<ul class="fz-mural">';M.forEach(function(m){var ic_=m.t==='regar'?'💧':m.t==='presente'?'🎁':'✉️',tx=m.t==='regar'?'regou sua horta':m.t==='presente'?'mandou '+(ITEMS[m.m]?'1 '+ITEMS[m.m].n.toLowerCase():'um presente'):'“'+esc(m.m)+'”';var dd=new Date(m.d);h+='<li class="'+(m.nv?'nv':'')+'"><i>'+ic_+'</i><div><b>'+esc(m.de)+'</b> '+tx+'<small>'+dd.getDate()+'/'+(dd.getMonth()+1)+' às '+dd.getHours()+'h'+String(dd.getMinutes()).padStart(2,'0')+'</small></div></li>'});h+='</ul>';M.forEach(function(m){m.nv=0});save()}}
 pnBind(h);pfBadge()}
function pfAct(d){var a=d.a;if(a==='pf_sub')PFSUB=d.s;else if(a==='pf_tit'){var Q=cqSt();Q.tit=d.i||'';S.tit=Q.tit?cqTitTxt(Q.tit):'';save();toast(S.tit?'Título: '+S.tit:'Título removido.')}else if(a==='pf_viz'){openPanel('visitar');return}renderPanel()}

/* ================= CLIMA COM DESAFIOS ================= */
function dKey(d){return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function climaDe(d){var m=d.getMonth(),sz=m===11||m<=1?'verao':m<=7?'outono':'primavera',P=DADOS.clima[sz]||[50,25,15,10],r=hshS('fz'+dKey(d))%100,ac=0,K=['sol','chuva','neblina','tempestade'];for(var i=0;i<4;i++){ac+=P[i];if(r<ac)return K[i]}return'sol'}
var DESAF={geada:{n:'Geada',ic:'❄️',p:'Manta térmica',pc:60,h:6,txt:'De madrugada o frio queima as folhas. Sem manta, a horta perde parte do crescimento.',ok:'A manta térmica protegeu a horta da geada!',ruim:'A geada queimou as folhas: a horta perdeu parte do crescimento.'},
 calor:{n:'Onda de calor',ic:'🔥',p:'Sombrite',pc:50,h:12,txt:'O sol forte seca a terra ao meio-dia e às 15h. Sem sombrite, os canteiros fora do aspersor ficam com sede.',ok:'O sombrite segurou o calor e a terra continuou úmida!',ruim:'O calor secou a terra: os canteiros ficaram com sede.'},
 vento:{n:'Ventania',ic:'🌬️',p:'Estacas de bambu',pc:40,h:10,txt:'O vento forte tomba as plantas. Sem estacas, a horta perde parte do crescimento.',ok:'As estacas seguraram as plantas na ventania!',ruim:'A ventania tombou as plantas: a horta perdeu parte do crescimento.'}};
function desafioDe(d){var m=d.getMonth()+1,r=hshS('desafio'+dKey(d))%100,cl=climaDe(d);if(m>=6&&m<=8&&r<22&&cl!=='chuva'&&cl!=='tempestade')return'geada';if((m===11||m===12||m<=2)&&r<20&&cl==='sol')return'calor';if(r>=91&&cl!=='neblina')return'vento';return null}
function clSt(){S.cl=S.cl||{pr:{},res:{},vi:{}};return S.cl}
function clLimpa(){var C=clSt(),lim=Date.now()-5*864e5;['pr','res','vi'].forEach(function(g){for(var k in C[g]){var p=k.split(/[-|]/);var d=new Date(+p[0],+p[1]-1,+p[2]);if(d.getTime()<lim)delete C[g][k]}})}
function clProt(dk,t){return clSt().pr[dk]===t}
var CLNOME={sol:'☀️ Sol',chuva:'🌧️ Chuva',neblina:'🌫️ Neblina',tempestade:'⛈️ Tempestade'};
function clTick(){if(VISIT||!AUTH||!S)return;var t=desafioDe(new Date()),C=clSt(),dk=today(),h=gHr(),nCrops=Object.keys(S.crops||{}).length;
 /* aviso de véspera */var am=desafioDe(new Date(Date.now()+864e5)),ak=dKey(new Date(Date.now()+864e5));if(am&&!C.vi['p'+ak]&&!clProt(ak,am)){C.vi['p'+ak]=1;setTimeout(function(){toast('⚠️ Previsão: amanhã tem '+DESAF[am].ic+' '+DESAF[am].n.toLowerCase()+'! Proteja a horta no Clima.',5000)},2500);save()}
 if(t){if(!C.vi[dk]){C.vi[dk]=Date.now();if(!clProt(dk,t)&&nCrops)setTimeout(function(){toast(DESAF[t].ic+' Hoje tem '+DESAF[t].n.toLowerCase()+'! Você ainda tem um minutinho para proteger a horta no Clima ⛅',5000)},2500);save()}
  var D=DESAF[t],etapas=t==='calor'?[12,15]:[D.h];etapas.forEach(function(hh){var rk=dk+'|'+t+hh;if(C.res[rk]||h<hh)return;if(Date.now()-C.vi[dk]<60000&&!clProt(dk,t))return;C.res[rk]=1;clResolve(t,clProt(dk,t),hh===etapas[0]);save()})}
 clFx(t);clChip()}
function clResolve(t,prot,primeira){var D=DESAF[t],SPC=t==='calor'?sprCover():{},afet=0,tot=0;for(var k in S.crops){var c=S.crops[k],cr=CROPS[c.c];if(!cr||c.p)continue;var dur=cr.t*1000;if(c.g>=dur)continue;tot++;if(prot)continue;if(t==='calor'){if(SPC[k])continue;c.w=Math.min(c.w,c.g/dur);c.d=0;afet++}else{c.g=Math.max(0,c.g*.8);afet++}}
 if(!tot)return;if(prot||!afet){if(primeira){S.coins+=40;gain(8,0);cqAdd('protege');toast(D.ic+' '+D.ok+' +40 moedas.',4500);SFX.up()}}else{toast(D.ic+' '+D.ruim+(t==='calor'?' Regue de novo!':''),4500);shake(.15)}}
function clFx(t){var e=$('fzClFx');if(!e){e=document.createElement('div');e.id='fzClFx';e.className='fz-clfx';root.insertBefore(e,root.firstChild?root.firstChild.nextSibling:null)}var h=gHr(),on=t&&SCENE==='fora'&&!VISIT&&((t==='geada'&&h<11)||(t==='calor'&&h>=10&&h<17)||(t==='vento'&&h>=8&&h<18)),cls=on?'fz-clfx on '+t+(clProt(today(),t)?' prot':''):'fz-clfx';if(e.className!==cls){e.className=cls;e.innerHTML=on&&t==='vento'?Array(9).join('<span>🍃</span>'):on&&t==='geada'?'<span>❄</span><span>❄</span><span>❄</span><span>❄</span>':''}}
function clChip(){var b=$('fzClChip');if(!b){b=document.createElement('button');b.id='fzClChip';b.className='fz-clchip';root.appendChild(b);b.onclick=function(){openPanel('clima')}}var t=desafioDe(new Date()),am=desafioDe(new Date(Date.now()+864e5)),tx='';
 if(t&&gHr()<18)tx=DESAF[t].ic+' '+DESAF[t].n+' hoje '+(clProt(today(),t)?'✓':'!');else if(am)tx=DESAF[am].ic+' Amanhã: '+DESAF[am].n.toLowerCase()+(clProt(dKey(new Date(Date.now()+864e5)),am)?' ✓':'');
 b.textContent=tx;b.style.display=tx&&SCENE==='fora'&&!VISIT&&!panel?'':'none';b.classList.toggle('ok',/✓/.test(tx))}
setTimeout(function(){clLimpa();clTick();setInterval(clTick,15000)},4000);
function renderClima(){var C=clSt();$('fzPTitle').textContent='Clima e previsão';var h='',dias=[0,1,2,3].map(function(i){var d=new Date(Date.now()+i*864e5);return{d:d,k:dKey(d),cl:climaDe(d),t:desafioDe(d)}});
 h+='<p class="fz-p">Fique de olho na previsão: geada, calor forte e ventania podem atrasar a horta. Com a proteção certa comprada antes, a horta não sofre e você ganha moedas.</p><div class="fz-clg">';
 dias.forEach(function(o,i){var D=o.t&&DESAF[o.t],pr=D&&clProt(o.k,o.t),res=o.t&&C.res[o.k+'|'+o.t+DESAF[o.t].h],nm=i===0?'Hoje':i===1?'Amanhã':['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'][o.d.getDay()]+' '+o.d.getDate();
  h+='<div class="fz-cld'+(D?' alerta':'')+'"><b>'+nm+'</b><span>'+CLNOME[o.cl]+'</span>'+(D?'<em>'+D.ic+' '+D.n+'</em><small>'+D.txt+'</small>'+(pr?'<span class="fz-clok">✓ '+D.p+' comprada</span>':res?'<span class="fz-clno">Já passou</span>':'<small><b>Proteção:</b> '+D.p+'</small><button class="fz-btn sm" data-a="cl_comp" data-k="'+o.k+'" data-t="'+o.t+'" '+(S.coins<D.pc?'disabled':'')+'>Comprar · '+D.pc+' moedas</button>'):'<small>Sem alerta para a horta.</small>')+'</div>'});
 h+='</div><p class="fz-p small">💡 No calor, canteiros cobertos por aspersor não secam. Na chuva o calor não vem, e a geada só aparece de junho a agosto.</p>';pnBind(h)}
function clAct(d){if(d.a==='cl_comp'){var D=DESAF[d.t];if(!D||S.coins<D.pc)return;var C=clSt();if(C.pr[d.k]===d.t)return;S.coins-=D.pc;C.pr[d.k]=d.t;SFX.coin();toast('✓ '+D.p+' pronta para '+(d.k===today()?'hoje':'o dia '+d.k.split('-').reverse().slice(0,2).join('/'))+'!');save();hud();clChip();clFx(desafioDe(new Date()))}renderPanel()}
setTimeout(function(){if(!VISIT&&bcPos()){bcSim();if(BCOFF&&BCOFF.v)toast('🧺 Sua banca vendeu '+BCOFF.v+' '+(BCOFF.v>1?'itens':'item')+' enquanto você estava fora! Recolha no caixa.',4500)}setInterval(function(){if(!VISIT&&bcPos())bcSim()},30000)},5000);

var _cpCl=closePanel;closePanel=function(){var r=_cpCl.apply(this,arguments);try{clChip()}catch(e){}return r};
var _evCl=endVisit;endVisit=function(){var r=_evCl.apply(this,arguments);try{clChip();clFx(desafioDe(new Date()))}catch(e){}return r};
var PTK={'amarildo':1,'ana':1,'brenda':1,'cida':1,'daniel':1,'elder':1,'gabriel':1,'gus':1,'gustavo':1,'henrique':1,'herculano':1,'iago':1,'ingrid':1,'isabela':1,'izador':1,'jhonathan':1,'jordania':1,'karla':1,'kleyson':1,'leila':1,'luciano':1,'luis':1,'olivia':1,'rita':1,'sereia':1,'sonia':1,'thiago':1,'waiton':1,'ze':1};
/* expressão do retrato: 0 normal, 1 feliz, 2 rindo, 3 pensando, 4 bravo, 5 triste, 6 surpreso */
function exprDe(t){t=String(t).toLowerCase();if(/hehe|haha|kkk|(^|[^a-zà-ú])rs([^a-zà-ú]|$)/.test(t))return 2;if(/infelizmente|que pena|triste|desculp|sinto muito|não dá|nao da|poxa/.test(t))return 5;if(/(^|[^a-zà-ú])(nossa|uau|eita|caramba|ué)([^a-zà-ú]|$)|sério\?/.test(t))return 6;if(/grr|que raiva|absurdo/.test(t))return 4;if(/obrigad|ótimo|otimo|que bom|adorei|maravilh|(^|[^a-zà-ú])(oba|eba|opa|legal|show)([^a-zà-ú]|$)|bem-vind|bom dia|boa tarde|boa noite|parabéns|feliz|delícia|perfeito/.test(t))return 1;if(/\?\s*$/.test(t)||/hmm|será|talvez/.test(t))return 3;if(/!/.test(t))return 1;return 0}
/* =================== TEMA: balões de emoção, conversa nova e relógio =================== */
var EMOK={coracao:0,gota:1,duvida:2,reticencias:3,feliz:4,zz:5,exclama:6,musica:7,bravo:8,dinheiro:9,vazio:10},EMOI=new Image();EMOI.src='/assets/img/fz/ui/emotes.png';
function emoteDraw(k,x,y,t0,ic){if(!EMOI.complete||!EMOI.naturalWidth)return;var i=EMOK[k];if(i==null)return;var tn=performance.now(),e=t0==null?1:Math.min(1,(tn-t0)/160),s=e<1?.4+e*.6:1,b=Math.round(Math.sin(tn/260)*.8),w=Math.round(20*s),h=Math.round(18*s),x0=Math.round(x-w/2),y0=Math.round(y-h)+b;X.drawImage(EMOI,i*20,0,20,18,x0,y0,w,h);if(ic&&e>=1){var ii=SP[ITEMS[ic]&&ITEMS[ic].ic]||A[ITEMS[ic]&&ITEMS[ic].ic];if(ii)X.drawImage(ii,x0+5,y0+3,10,10)}}
/* banca: balões no estilo novo */
function bcDraw(c,t){var im=c.mv?xaf('p_'+c.k+'_e',Math.floor(t/120)%6):xaf('p_'+c.k+'_i',Math.floor(t/260)%4);X.globalAlpha=c.a;X.fillStyle='rgba(0,0,0,.2)';X.beginPath();X.ellipse(c.x,c.y,5,1.6,0,0,7);X.fill();
 if(im){var x0=Math.round(c.x),y0=Math.round(c.y-im.height+2);if(c.fl){X.save();X.translate(x0,0);X.scale(-1,1);X.drawImage(im,-Math.round(im.width/2),y0);X.restore()}else X.drawImage(im,x0-Math.round(im.width/2),y0)}
 if(c.bub&&c.a>.5){if(!c.bub.t0)c.bub.t0=performance.now();var by=c.y-(im?im.height:24)+1,k=c.bub.tx==='😊'?'coracao':c.bub.tx==='💸'?'bravo':c.bub.tx==='❓'?'duvida':'vazio';emoteDraw(k,c.x,by,c.bub.t0,k==='vazio'?c.bub.ic:null)}
 X.globalAlpha=1}
/* visita na porta: "!" */
var _vdEmo=visitaDraw;visitaDraw=function(t,at){var r=_vdEmo.apply(this,arguments);var V=VISITA;if(V&&!V.mv&&!V.leave&&V.a>.8){if(!V._e0)V._e0=performance.now();emoteDraw('exclama',V.x,V.y-30,V._e0)}return r};
/* pets: coração no carinho e "zz" dormindo */
var _pdEmo=petDraw;petDraw=function(p,t,at){var r=_pdEmo.apply(this,arguments);try{if(r&&SCENE!=='mina'){if(p.heart&&t<p.heart){if(!p._eh||p._eh<t-2000)p._eh0=performance.now();p._eh=t;emoteDraw('coracao',p.x,r.y+1,p._eh0)}else if((isNight()||p.st==='dorme')&&!p.mv&&(Math.floor(t/3000)%3)!==0){emoteDraw('zz',p.x+5,r.y+2)}}}catch(e){}return r};
/* conversa: caixa de texto + retrato + plaquinha com nome, texto aparecendo letra por letra */
var DLGT=null;
function retratoDe(sp){var h=Math.min(sp.height,Math.round(sp.width*1.05)),c=document.createElement('canvas');c.width=sp.width;c.height=h;var x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(sp,0,0,sp.width,h,0,0,sp.width,h);return c.toDataURL()}
function dlg(k,nome,txt,btns){var o=$('fzDlg');if(!o){o=document.createElement('div');o.id='fzDlg';o.className='fz-dlg';root.appendChild(o);o.addEventListener('click',function(e){var tb=e.target.closest('.fz-dlgt');var d2=o.querySelector('.fz-dlg2');if(d2&&!d2.classList.contains('ready')&&(tb||e.target===o)){dlgFim();return}var b=e.target.closest('[data-i]');if(b){var f=DLGF[+b.dataset.i];closeDlg();if(f)f()}else if(e.target===o)closeDlg()})}
 var pt=xa('pt_'+k+'0'),src=pt?pt.toDataURL():'',ptq=PTK[k]?'/assets/img/fz/pt/'+k+'.png?v=5':'';if(!src&&!ptq){var sp=xaf('p_'+k+'_i',0)||(NPCV[k]&&A[NPCV[k].pre+'fi_s0']);if(sp)src=retratoDe(sp)}var ex=exprDe(txt);
 DLGF=btns.map(function(b){return b[1]});
 var nm=String(nome),sub='',ix=nm.indexOf(' · ');if(ix>0){sub=nm.slice(ix+3);nm=nm.slice(0,ix)}nome=nm;o.innerHTML='<div class="fz-dlg2"><div class="fz-dlgt">'+(sub?'<span class="fz-dlgsub">'+esc(sub)+'</span>':'')+'<p class="fz-dlgtx"></p><div class="fz-dlgb">'+btns.map(function(b,i){return'<button class="fz-dlbt" data-i="'+i+'"><i>▶</i>'+esc(b[0])+'</button>'}).join('')+'</div><span class="fz-dlgnx">▼</span></div><div class="fz-dlgp"><div class="fz-dlgi">'+(ptq?'<i class="fz-dlgpt" style="background-image:url('+ptq+');background-position:'+((ex%4)*100/3)+'% '+(ex>3?100:0)+'%"></i>':src?'<img src="'+src+'" alt="">':'')+'</div><div class="fz-dlgn">'+esc(nome)+'</div></div></div>';o.classList.add('on');
 var el=o.querySelector('.fz-dlgtx'),full=String(txt),i=0;if(DLGT)clearInterval(DLGT);DLGT=setInterval(function(){i=Math.min(full.length,i+2);el.textContent=full.slice(0,i);if(i%6===0&&full.charAt(i-1)!==' ')beep(560+Math.random()*120,.018,'square',.012);if(i>=full.length)dlgFim()},28);o._full=full}
function dlgFim(){if(DLGT){clearInterval(DLGT);DLGT=null}var o=$('fzDlg');if(!o)return;var el=o.querySelector('.fz-dlgtx'),d2=o.querySelector('.fz-dlg2');if(el&&o._full!=null)el.textContent=o._full;if(d2)d2.classList.add('ready')}
var _cdEmo=closeDlg;closeDlg=function(){if(DLGT){clearInterval(DLGT);DLGT=null}return _cdEmo.apply(this,arguments)};
/* relógio: disco do dia, data e hora */
(function(){var c=$('fzClock');if(c)c.src='/assets/img/fz/ui/dial.png';var p=document.querySelector('.fz-hud .fz-panel');if(p&&!$('fzDate')){var d=document.createElement('span');d.className='fz-dt';d.id='fzDate';p.insertBefore(d,p.firstChild);var t=document.createElement('span');t.className='fz-tm';t.id='fzTime';p.appendChild(t)}
 function tick(){var d=new Date(),h=gHr(),hh=Math.floor(h),mm=Math.floor((h-hh)*60),D=$('fzDate'),T=$('fzTime');if(D)D.textContent=['Dom.','Seg.','Ter.','Qua.','Qui.','Sex.','Sáb.'][d.getDay()]+' '+d.getDate();if(T)T.textContent=String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')}
 tick();setInterval(tick,10000)})();

/* =================== NOVIDADES DO PACK: bancadas, coleção de insetos e serra com neve =================== */
(function(){
 var NI={pocao_vel:['Poção de velocidade',160,'sp',15],pocao_folego:['Poção de fôlego',150,'free',15],pocao_sorte:['Poção da sorte',220,'sorte',10],pocao_pesca:['Poção do pescador',170,'pesca',15],pocao_estelar:['Poção estelar',260,'xp',15],pocao_cresce:['Poção do dedo verde',200,'cresce',20],pocao_forca:['Poção de força',210,'forca',15],amolada:['Ferramentas afiadas',180,'mina',20],
  estacas:['Estacas de bambu',20],chocolate:['Chocolate quente',60,'regen',20],pinhao:['Pinhão',25],glacial:['Peixe-glacial',240],luva:['Luva perdida',2]};
 for(var k in NI){var d=NI[k];if(!ITEMS[k])ITEMS[k]={n:d[0],p:d[1],ic:'x_i_'+k};if(d[2]){DADOS.buff=DADOS.buff||{};DADOS.buff[k]={k:d[2],min:d[3],t:BUFT[d[2]]+' por '+d[3]+' min'};if(!EAT[k])EAT[k]=k==='chocolate'?35:4}}
 if(!EAT.pinhao)EAT.pinhao=8;
 function ok(r){return Object.keys(r.in).every(function(x){return!!ITEMS[x]})}
 MACH.alquimia={n:'Mesa de alquimia',c:1500,lv:6,sp:'x_malq',r:[{out:'pocao_vel',in:{morango:2,quartzo:1},t:300},{out:'pocao_folego',in:{cenoura:3,ametista:1},t:300},{out:'pocao_cresce',in:{repolho:2,ametista:1},t:420},{out:'pocao_pesca',in:{minhoca:3,safira:1},t:360},{out:'pocao_sorte',in:{girassol:2,topazio:1},t:480},{out:'pocao_estelar',in:{poeira:3,mel:1},t:600},{out:'pocao_forca',in:{pimentao:2,barraferro:1},t:480}].filter(ok)};
 MACH.serraria={n:'Serraria',c:800,lv:4,sp:'x_mserra',r:[{out:'tabua',in:{madeira:4},t:90,q:5},{out:'tabua',in:{madeira:10},t:200,q:14},{out:'estacas',in:{madeira:3},t:120,q:4}].filter(ok)};
 MACH.afiar={n:'Estação de afiar',c:900,lv:5,sp:'x_mafiar',r:[{out:'amolada',in:{pedra:4,barraferro:1},t:240}].filter(ok)};
 if(MACH.tear)MACH.tear.sp='x_mtear';
})();
/* beber poção / usar ferramentas afiadas: mensagens próprias */
var _daNov=doAction;doAction=function(d){if(d&&d.a==='eat'&&d.k&&(d.k.indexOf('pocao_')===0||d.k==='amolada')){var k=d.k;if(!(S.inv[k]>0))return;S.inv[k]--;eatBuff(k);beep(k==='amolada'?1200:520,.06,'triangle',.05);setTimeout(function(){beep(k==='amolada'?1500:780,.08,'triangle',.05)},70);toast(k==='amolada'?'⚒️ Ferramentas afiadas! Minerar não gasta energia por 20 min.':'🧪 Glub, glub! Você bebeu a '+ITEMS[k].n.toLowerCase()+'.',3500);save();hud();renderPanel&&panel&&renderPanel();return}
 if(d&&d.a==='cl_comp'&&d.t==='vento'&&(S.inv.estacas||0)>=3){var C=clSt();if(C.pr[d.k]!=='vento'){S.inv.estacas-=3;C.pr[d.k]='vento';SFX.coin();toast('✓ Você usou 3 estacas de bambu da Serraria!');save();hud();clChip();renderPanel()}return}
 return _daNov.apply(this,arguments)};
var _rcNov=renderClima;renderClima=function(){_rcNov.apply(this,arguments);var B=$('fzBody');if(B&&B.innerHTML.indexOf('estacas')<0)B.insertAdjacentHTML('beforeend','<p class="fz-p small">🪵 Na ventania, 3 estacas de bambu da Serraria valem como proteção (você tem '+(S.inv.estacas||0)+').</p>')};

/* ================= COLEÇÃO DE INSETOS ================= */
var INS=[];(function(){
 var B=[['monarch','Monarca',1,'Laranja com veias pretas. Viaja milhares de quilômetros!'],['cabbage_white','Borboleta-da-couve',1,'Adora a horta: aparece perto de repolhos e couves.'],['common','Borboleta-comum',1,'A mais fácil de achar nos jardins.'],['orange_tip','Ponta-laranja',1,'As pontas das asas parecem pintadas de laranja.'],['cloudless_sulphur','Amarelinha',1,'Amarela como um raio de sol.'],['red_admiral','Almirante-vermelho',2,'Faixas vermelhas nas asas escuras.'],['azure','Azulzinha',2,'Pequena e azul, voa baixinho.'],['wood_white','Branquinha-do-bosque',2,'Gosta da sombra das árvores.'],['migrant','Migrante',2,'Sempre de passagem.'],['eggfly','Borboleta-ovo',2,'Tem manchas redondas nas asas.'],['hairstreak','Cauda-fina',2,'Tem um rabinho fininho nas asas.'],['glider','Planadora',2,'Plana mais do que bate as asas.'],['diadem','Diadema',2,'Asas com pontos brancos como uma coroa.'],['peacock_pansy','Amor-perfeito-pavão',3,'Tem "olhos" coloridos nas asas.'],['european_peacock','Pavão',3,'Os olhos nas asas assustam os passarinhos.'],['emperor','Imperador',3,'Brilha roxo quando bate o sol.'],['periander_metalmark','Metálica',3,'Parece pintada com tinta metálica.'],['ulysses','Ulisses',3,'Azul brilhante, das florestas.'],['birdwing','Asa-de-pássaro',3,'Grande como um passarinho.'],['sheep_moth','Mariposa-ovelha',2,'Peluda, aparece no fim da tarde.'],['silkmoth','Bicho-da-seda',3,'A lagarta dela faz o fio da seda.'],['cinnabar_moth','Mariposa-cinábrio',3,'Vermelha e preta: avisa que não é gostosa.'],['io_moth','Mariposa-io',3,'Mostra dois "olhões" quando se assusta.'],['luna_moth','Mariposa-lua',4,'Verde-clara, só voa à noite.'],['glasswing','Asa-de-vidro',4,'As asas são transparentes!'],['goliath_birdwing','Golias',4,'Uma das maiores borboletas do mundo.'],['morpho','Morpho-azul',4,'Azul brilhante das matas do Brasil. Raríssima!']];
 B.forEach(function(b){var noite=b[0].indexOf('moth')>=0&&b[0]!=='silkmoth'&&b[0]!=='cinnabar_moth';INS.push({id:b[0],n:b[1],rar:b[2],d:b[3],anim:'bf_'+b[0],fr:7,voa:1,onde:b[2]>=3&&!noite?'floresta':'todos',quando:b[0]==='luna_moth'||b[0]==='io_moth'||b[0]==='sheep_moth'?'noite':'dia'})});
 [['lagarta','Lagarta',1,'Come folhas e um dia vira borboleta.','todos','dia',0],['grilo','Grilo',1,'Canta a noite toda na grama.','todos','noite',0],['formiga','Formiga',1,'Trabalha em equipe e carrega 50 vezes o próprio peso.','todos','dia',0],['cigarra','Cigarra',2,'Canta forte nos dias quentes de verão.','todos','verao',0],['pulga','Pulga-da-praia',2,'Pula na areia molhada da praia.','praia','dia',0],['libelula','Libélula',2,'Voa perto da água como um helicóptero.','agua','dia',1],['abelha','Abelha',1,'Faz o mel e ajuda as flores.','todos','dia',1]].forEach(function(b){INS.push({id:b[0],n:b[1],rar:b[2],d:b[3],anim:'bg_'+b[0],fr:4,voa:b[6],onde:b[4],quando:b[5]})});
 [['verde','Caracol verde',1],['preto','Caracol preto',1],['rosa','Caracol rosa',2],['azul','Caracol azul',2],['vermelho','Caracol vermelho',2],['roxo','Caracol roxo',3],['escuro','Caracol escuro',3],['dourado','Caracol dourado',4]].forEach(function(b){INS.push({id:'caracol_'+b[0],n:b[1],rar:b[2],d:b[0]==='dourado'?'Brilha como ouro. Dizem que dá sorte!':'Sai da casinha quando chove.',anim:'bg_caracol_'+b[0],fr:4,voa:0,onde:'todos',quando:'chuva'})});
})();
var INSK={};INS.forEach(function(i){INSK[i.id]=i});
var INSPR=[0,15,30,70,180];
function insChove(){return(S.rain&&S.rain>now())||/chuva|tempestade/.test(climaHoje())}
function insPode(i,cena){var h=gHr(),dia=h>=6.5&&h<18.5;if(i.quando==='noite'&&dia)return false;if(i.quando==='dia'&&!dia)return false;if(i.quando==='chuva'&&!insChove())return false;if(i.quando==='verao'&&(season()!=='verao'||!dia))return false;if(i.onde==='praia'&&cena!=='praia')return false;if(i.onde==='floresta'&&cena!=='floresta')return false;if(cena==='praia'&&i.onde!=='praia'&&i.onde!=='todos')return false;if(cena==='praia'&&i.id.indexOf('caracol')===0)return false;return true}
function insSorteia(cena){var L=INS.filter(function(i){return insPode(i,cena)});if(!L.length)return null;var tot=0;L.forEach(function(i){tot+=[0,10,5,2,.6][i.rar]});var r=Math.random()*tot;for(var k=0;k<L.length;k++){r-=[0,10,5,2,.6][L[k].rar];if(r<=0)return L[k]}return L[0]}
var INSV=[],INST=0,INSLAST=0;
function insAgua(x,y){var tx=Math.floor(x/TS),ty=Math.floor(y/TS);if(SCENE==='floresta')return FLO&&FLO.agua[ty]&&FLO.agua[ty].charAt(tx)==='w';if(SCENE==='fora'&&typeof POND!=='undefined')return tx>=POND.x&&tx<POND.x+(POND.w||6)&&ty>=POND.y&&ty<POND.y+(POND.h||4);return false}
function insNasce(cena){var i=insSorteia(cena);if(!i)return;var vx0=cam.x,vy0=cam.y,vw=VW/cam.z,vh=VH/cam.z;for(var tr=0;tr<25;tr++){var x=vx0+20+Math.random()*(vw-40),y=vy0+40+Math.random()*(vh-80);if(x<16||y<16||x>WW-16||y>WH-16)continue;var tx=Math.floor(x/TS),ty=Math.floor(y/TS);
  if(i.onde==='agua'){var perto=false;for(var a=-2;a<=2&&!perto;a++)for(var b=-2;b<=2&&!perto;b++)if(insAgua(x+a*TS,y+b*TS))perto=true;if(!perto)continue}
  if(!i.voa&&(blocked(tx,ty)||insAgua(x,y)))continue;if(Math.hypot(x-F.x,y-F.y)<50)continue;
  INSV.push({i:i,x:x,y:y,bx:x,by:y,t:0,ph:Math.random()*7,life:25+Math.random()*30,a:0,fl:false,mv:true,pouso:0});return}}
function insStep(dt,cena){var lim=cena==='praia'?2:cena==='floresta'?5:4;INST-=dt;if(INST<=0){INST=3+Math.random()*5;if(INSV.length<lim)insNasce(cena)}
 INSV=INSV.filter(function(b){b.t+=dt;b.life-=dt;var I=b.i,df=Math.hypot(F.x-b.x,F.y-b.y);if(b.fuga){b.a-=dt*1.5;b.x+=b.fvx*dt;b.y+=b.fvy*dt;return b.a>0}
  b.a=Math.min(1,b.a+dt*2);if(b.life<0){b.a-=dt*3;if(b.a<=0)return false}
  if(I.voa){if(b.pouso>0){b.pouso-=dt;b.mv=false;if(df<26&&tool!=='rede'){b.pouso=0}}else{b.mv=true;var sp=I.id==='libelula'?38:16;b.bx+=Math.cos(b.t*.4+b.ph)*sp*dt;b.by+=Math.sin(b.t*.33+b.ph*2)*sp*.7*dt;var ox=Math.sin(b.t*2.1+b.ph)*10,oy=Math.sin(b.t*3.3+b.ph)*5;var nx=b.bx+ox;b.fl=nx<b.x;b.x=nx;b.y=b.by+oy;if(Math.random()<dt*.08&&I.id!=='libelula')b.pouso=2+Math.random()*4}
   if(df<22&&tool!=='rede'&&!b.pouso){b.bx+=(b.x-F.x)/df*40*dt;b.by+=(b.y-F.y)/df*40*dt}}
  else{if(!b.alvo||Math.hypot(b.alvo[0]-b.x,b.alvo[1]-b.y)<1){b.esp=(b.esp||0)-dt;b.mv=false;if(b.esp<=0){var q=[b.x+(Math.random()-.5)*40,b.y+(Math.random()-.5)*30];if(!blocked(Math.floor(q[0]/TS),Math.floor(q[1]/TS))&&!insAgua(q[0],q[1]))b.alvo=q;b.esp=1.5+Math.random()*3}}else{var dx=b.alvo[0]-b.x,dy=b.alvo[1]-b.y,d=Math.hypot(dx,dy),s=(I.id.indexOf('caracol')===0?3:I.id==='pulga'?18:7)*dt;b.x+=dx/d*Math.min(s,d);b.y+=dy/d*Math.min(s,d);b.fl=I.id.indexOf('caracol')===0?dx<0:dx>0;b.mv=true}}
  return Math.abs(b.x-(cam.x+VW/cam.z/2))<VW/cam.z+120&&Math.abs(b.y-(cam.y+VH/cam.z/2))<VH/cam.z+120})}
function insDraw(objs){var t=performance.now();INSV.forEach(function(b){objs.push({b:b.y+(b.i.voa?6:0),f:function(){var I=b.i,f=b.mv?Math.floor(t/(I.voa?90:160))%I.fr:0,im=xa(I.anim+f)||xa(I.anim+'0');if(!im)return;X.globalAlpha=Math.max(0,Math.min(1,b.a));if(I.voa){X.fillStyle='rgba(0,0,0,.15)';X.fillRect(Math.round(b.x)-2,Math.round(b.y)+8,4,1)}var x0=Math.round(b.x),y0=Math.round(b.y-im.height/2);if(b.fl){X.save();X.translate(x0,0);X.scale(-1,1);X.drawImage(im,-8,y0);X.restore()}else X.drawImage(im,x0-8,y0);if(tool==='rede'&&Math.hypot(F.x-b.x,F.y-b.y)<70&&(Math.floor(t/400)%2)){X.fillStyle='rgba(255,255,255,.8)';X.fillRect(x0-1,y0-4,2,2)}X.globalAlpha=1}})})}
/* desenho: fazenda via vidaObjs (precisa de .vida); cenas extras via xExtraObjs */
var _voIns=vidaObjs;vidaObjs=function(objs){_voIns(objs);if(SCENE!=='fora'||VISIT)return;var tn=performance.now(),dt=INSLAST?Math.min(.1,(tn-INSLAST)/1000):0;INSLAST=tn;try{insStep(dt,'fora')}catch(e){}var tmp=[];insDraw(tmp);tmp.forEach(function(o){objs.push({b:o.b,vida:o.f})})};
var INSSC='';
function xExtraObjs(objs,t,at){if(SCENE!==INSSC){INSSC=SCENE;INSV=[]}if(SCENE==='floresta'||SCENE==='praia'){var tn=performance.now(),dt=INSLAST?Math.min(.1,(tn-INSLAST)/1000):0;INSLAST=tn;try{insStep(dt,SCENE)}catch(e){}insDraw(objs)}if(SCENE==='serra')serraDraw(objs,t,at)}
/* rede de insetos na barra de ferramentas */
(function(){var tb=document.querySelector('.fz-tools');if(tb&&!tb.querySelector('[data-t=rede]')){var b=document.createElement('button');b.className='fz-tool';b.dataset.t='rede';b.setAttribute('aria-pressed','false');b.title='Rede de insetos: toque num inseto para pegar';b.innerHTML='<img src="'+(ic('x_i_rede')||'')+'" alt=""><span>Rede</span>';tb.appendChild(b);b.onclick=function(){if(!S.rede){dlg('jordania','Jordânia · boticária','Quer uma rede de insetos? Com ela você monta sua coleção de borboletas, besouros e caracóis!',[['🦋 Comprar rede · 900 moedas',function(){if(S.coins<900){toast('Faltam moedas para a rede.');return}S.coins-=900;S.rede=1;SFX.coin();save();hud();setTool('rede');toast('🦋 Rede pronta! Toque num inseto para pegar. A coleção fica em Perfil.',4500)}],['Agora não',null]]);return}setTool('rede')}}
 setTimeout(function(){var im=document.querySelector('.fz-tool[data-t=rede] img');if(im&&!im.getAttribute('src'))im.src=ic('x_i_rede')},2500)})();
function insPega(b){if(!S.rede)return false;var I=b.i;var st=nearFree(Math.floor(b.x/TS),Math.floor(b.y/TS));enqueue(st[0],st[1],function(){if(INSV.indexOf(b)<0||b.fuga){toast('Ele foi embora…');return}var d=Math.hypot(F.x-b.x,F.y-b.y);F.flip=b.x<F.x;F.dir='side';F.anim={k:'fs',t:0,d:450};beep(900,.03,'triangle',.04);
  var ch=d>34?0:(I.voa?.72:.88)-(I.rar-1)*.08;if(Math.random()<ch){INSV.splice(INSV.indexOf(b),1);insGanha(I,b.x,b.y)}else{b.fuga=1;b.fvx=(b.x-F.x)/Math.max(1,d)*90;b.fvy=-40;toast('Escapou! Chegue de mansinho…')}},8,10);return true}
function insGanha(I,x,y){S.ins=S.ins||{};var novo=!S.ins[I.id];S.ins[I.id]=(S.ins[I.id]||0)+1;var pr=novo?INSPR[I.rar]:Math.max(2,Math.round(INSPR[I.rar]/8));S.coins+=pr;gain(novo?4+I.rar*3:1,0);float(x,y-10,null,'+'+pr);SFX.harvest&&SFX.harvest();cqAdd('inseto',1);
 if(novo){var n=Object.keys(S.ins).length;setTimeout(function(){zoomVer({campo:1,src:ic('x_ib_'+I.id),t:'Novo! '+I.n,s:['','Comum','Incomum','Raro','Raríssimo'][I.rar]+' · '+n+' de '+INS.length+' na coleção',d:I.d+' (+'+pr+' moedas)'})},500);var M={10:300,20:600,30:1000};M[INS.length]=2500;if(M[n]){S.coins+=M[n];setTimeout(function(){toast('🦋 Coleção de insetos: '+n+' espécies! +'+M[n]+' moedas',4500)},2500)}}
 else toast('Mais um(a) '+I.n.toLowerCase()+'! +'+pr+' moedas');save();hud()}
function insAcha(w){for(var i=INSV.length-1;i>=0;i--){var b=INSV[i];if(!b.fuga&&Math.hypot(w.x-b.x,w.y-b.y)<16)return b}return null}
var _tapIns=tap;tap=function(cx,cy){if(tool==='rede'&&SCENE==='fora'&&!VISIT&&!MODE&&!(typeof VIAG!=='undefined'&&VIAG)){var b=insAcha(toWorld(cx,cy));if(b){popClose();insPega(b);return}}return _tapIns.apply(this,arguments)};
var _xtIns=xTap;xTap=function(w){if(tool==='rede'&&(SCENE==='floresta'||SCENE==='praia')){var b=insAcha(w);if(b){insPega(b);return true}}return _xtIns.apply(this,arguments)};
CQ.push({id:'insetos',n:'Entomólogo',ic:'🦋',f:function(st){return Object.keys(st.ins||{}).length},t:[10,25,INS.length],d:'Espécies de insetos na coleção'});
/* aba de insetos no Perfil */
var _rpfIns=renderPerfil;renderPerfil=function(){var ins=PFSUB==='ins';if(ins)PFSUB='cq';_rpfIns.apply(this,arguments);if(ins)PFSUB='ins';var B=$('fzBody'),tb=B.querySelector('.fz-tabs');if(!tb)return;
 if(!tb.querySelector('[data-s=ins]')){var bt=document.createElement('button');bt.dataset.a='pf_sub';bt.dataset.s='ins';bt.textContent='🦋 Insetos';tb.insertBefore(bt,tb.children[1]);bt.onclick=function(){doAction(bt.dataset)}}
 tb.querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b.dataset.s===PFSUB)});
 if(!ins)return;while(tb.nextSibling)tb.parentNode.removeChild(tb.nextSibling);var G=S.ins||{},n=Object.keys(G).length,h='<p class="fz-p small" style="text-align:center"><b>'+n+' de '+INS.length+'</b> espécies. '+(S.rede?'Use a <b>Rede</b> na barra de ferramentas e toque num inseto.':'Toque em <b>Rede</b> na barra de ferramentas para comprar a sua.')+'</p><div class="fz-insg">';
 INS.forEach(function(I){var ok=G[I.id],w={todos:'fazenda e floresta',floresta:'só na floresta',praia:'na praia',agua:'perto da água'}[I.onde],q={dia:'de dia',noite:'à noite',chuva:'quando chove',verao:'no verão'}[I.quando];h+='<div class="fz-insi'+(ok?' ok zz':'')+'" data-ins="'+I.id+'"><img src="'+ic('x_'+(ok?'ib_':'ibs_')+I.id)+'" alt=""><b>'+(ok?I.n:'???')+'</b><small>'+(ok?'× '+ok:w+', '+q)+'</small><i class="r'+I.rar+'"></i></div>'});
 h+='</div>';var d=document.createElement('div');d.innerHTML=h;B.appendChild(d);
 B.querySelectorAll('.fz-insi.ok').forEach(function(el){el.onclick=function(){var I=INSK[el.dataset.ins];zoomVer({campo:1,src:ic('x_ib_'+I.id),t:I.n,s:['','Comum','Incomum','Raro','Raríssimo'][I.rar]+' · você já pegou '+G[I.id],d:I.d})}})};

/* ================= SERRA COM NEVE ================= */
var SER=window.FZ_M&&FZ_M.serra;XSC.serra=1;
(function(){if(!window.FZ_M||!FZ_M.bgSerra)return;var b=new Image();b.src=FZ_M.bgSerra;XBG.serra=b})();
function serSt(){S.serra=S.serra||{};var d=today();if(S.serra.d!==d){S.serra={d:d,bn:{},ph:{},pg:{}}}return S.serra}
var CABSPR=null;function cabSpr(){if(CABSPR)return CABSPR;var h=A.house_l2||A.house_l3||A.house_l1;if(!h)return null;var c=document.createElement('canvas');c.width=h.width;c.height=h.height;var x=c.getContext('2d');x.drawImage(h,0,0);var im=x.getImageData(0,0,c.width,c.height),d=im.data,W=c.width;for(var px=0;px<W;px++){var y0=-1;for(var py=0;py<c.height;py++)if(d[(py*W+px)*4+3]>0){y0=py;break}if(y0<0)continue;var dep=3+((px*7)%3);for(var k=1;k<=dep&&y0+k<c.height;k++){var i=((y0+k)*W+px)*4;if(d[i+3]>0){var b=k===dep?[200,214,236]:[246,250,255];d[i]=b[0];d[i+1]=b[1];d[i+2]=b[2]}}}x.putImageData(im,0,0);return CABSPR=c}
var _xeSer=xEnter;xEnter=function(k,andar){if(k!=='serra'||!SER)return _xeSer.apply(this,arguments);if(VISIT){toast('Volte para a sua fazenda para viajar.');return}if(SCENE==='casa')exitHouse();if(XSC[SCENE])xExit(true);closePanel();popClose();MODE=null;GHOST=null;decoBar();if(F.swim)F.swim=false;MONT=null;
 XOUT={MW:MW,MH:MH,WW:WW,WH:WH,WALK0:WALK0,cz:cam.z,fx:F.x,fy:F.y};SCENE='serra';F.q=[];F.t=null;QEND=null;XB={};XPL=[];MW=SER.W;MH=SER.H;
 SER.pin.forEach(function(a){XB[a[0]+','+a[1]]=1});SER.ped.forEach(function(a){XB[a[0]+','+a[1]]=1});var cs=cabSpr(),cw=cs?Math.ceil(cs.width/TS):5,C=SER.cab;for(var yy=C[1]+2;yy<C[1]+Math.ceil((cs?cs.height:64)/TS);yy++)for(var xx=C[0];xx<C[0]+cw;xx++)XB[xx+','+yy]=1;SER.neve.forEach(function(n){XB[n[0]+','+n[1]]=1});
 WALK0=walkGrid(MW,MH,function(x,y){return x<1||y<2||x>=MW-1||y>=SER.trilho});
 XS={t:0,ping:[],pesca:null,flk:[],trem:{x:SER.ponto[0]-12,y:SER.trilho}};
 for(var i=0;i<5;i++){var q=serLivre(true);if(q)XS.ping.push({x:q[0]*TS+8,y:q[1]*TS+10,tx:null,w:Math.random()*3,dir:'d',fl:false,mv:false,bebe:i>=3,em:0})}
 for(var f=0;f<80;f++)XS.flk.push({x:Math.random(),y:Math.random(),s:.4+Math.random()*1.2,p:Math.random()*7});
 F.x=SER.ponto[0]*TS+8;F.y=SER.ponto[1]*TS+10;F.dir='up';WW=MW*TS;WH=MH*TS;root.classList.add('fz-mundo');resize();cam.z=Math.max(cam.minZ,3);centerOn(F.x,F.y);hud();xHud();
 S.tips=S.tips||{};if(!S.tips.x_serra){S.tips.x_serra=1;setTimeout(function(){dlg('sonia','Sônia · cabana da serra','Bem-vindo à serra! Aqui dá para pescar no lago congelado, montar bonecos de neve, catar pinhão embaixo dos pinheiros e fazer carinho nos pinguins. Passe na cabana para um chocolate quente!',[['Que frio! Bora!',null]])},900);save()}};
function serLivre(lago){for(var i=0;i<80;i++){var L=SER.lago,x=lago?Math.round(L[0]+(Math.random()-.5)*L[2]*2.6):2+Math.floor(Math.random()*(SER.W-4)),y=lago?Math.round(L[1]+(Math.random()-.5)*L[3]*2.6):3+Math.floor(Math.random()*(SER.trilho-5));if(x>1&&y>2&&x<SER.W-1&&y<SER.trilho&&!blocked(x,y))return[x,y]}return null}
function serPinhoes(){var r=cRng(hshS('pinhao'+today())),L=[];for(var i=0;i<6;i++){var a=SER.pin[Math.floor(r()*SER.pin.length)];if(a&&!blocked(a[0],a[1]+1))L.push([a[0],a[1]+1,i])}return L}
function serraStep(dt){XS.t+=dt;XS.ping.forEach(function(b){if(b.tx==null){b.w-=dt;b.mv=false;if(b.w<0){var q=[b.x+(Math.random()-.5)*90,b.y+(Math.random()-.5)*60];if(!blocked(Math.floor(q[0]/TS),Math.floor(q[1]/TS))){b.tx=q[0];b.ty=q[1]}b.w=2+Math.random()*4}return}var dx=b.tx-b.x,dy=b.ty-b.y,d=Math.hypot(dx,dy),s=(b.bebe?14:11)*dt;if(d<1.5){b.tx=null;return}var nx=b.x+dx/d*Math.min(s,d),ny=b.y+dy/d*Math.min(s,d);if(blocked(Math.floor(nx/TS),Math.floor(ny/TS))){b.tx=null;return}b.x=nx;b.y=ny;b.mv=true;b.dir=Math.abs(dx)>Math.abs(dy)?'s':dy<0?'u':'d';b.fl=dx<0});
 var P=XS.pesca;if(P){P.t+=dt;if(P.st==='espera'&&P.t>P.bite){P.st='fisgou';P.t0=P.t;P.em0=performance.now();beep(1200,.06,'square',.05);if(navigator.vibrate)try{navigator.vibrate(60)}catch(e){}}else if(P.st==='fisgou'&&P.t-P.t0>1.3){XS.pesca=null;toast('Escapou! Toque mais rápido quando aparecer o "!".')}}}
function serraDraw(objs,t,at){var tn=performance.now(),C=SER.cab,cs=cabSpr(),Sx=serSt(),tr=xa('trem');
 if(tr){var T=XS.trem;objs.push({b:(T.y+1)*TS,f:function(){T._r=at(tr,(T.x+tr.width/TS/2)*TS,(T.y+1)*TS-2);xNome('Estação de trem',(T.x+tr.width/TS/2)*TS,T._r.y+4)}})}
 if(cs)objs.push({b:(C[1]+cs.height/TS)*TS,f:function(){XS._cab=at(cs,C[0]*TS+cs.width/2,C[1]*TS+cs.height);xNome('Cabana da Sônia',C[0]*TS+cs.width/2,XS._cab.y+4);if(Math.floor(tn/250)%2){X.fillStyle='rgba(220,220,230,.6)';var sx=XS._cab.x+cs.width*.72,sy=XS._cab.y+4;for(var k=0;k<3;k++){var ph=((tn/1600)+k/3)%1;X.fillRect(Math.round(sx+Math.sin(ph*6+k)*3),Math.round(sy-ph*16),3,3)}}}});
 SER.pin.forEach(function(a){var cx=a[0]*TS+8,by=(a[1]+1)*TS;if(cx<cam.x-40||cx>cam.x+VW/cam.z+40||by<cam.y-10||by>cam.y+VH/cam.z+60)return;objs.push({b:by-1,f:function(){var im=xa(a[2]?'pinheiro_v':'pinheiro_n');if(im)at(im,cx,by+2)}})});
 SER.furos.forEach(function(f,i){var cx=f[0]*TS+8,cy=f[1]*TS+8;objs.push({b:-1e5+cy,f:function(){X.fillStyle='#7a8cc8';X.beginPath();X.ellipse(cx,cy,7,4,0,0,7);X.fill();X.fillStyle='#1e3a6a';X.beginPath();X.ellipse(cx,cy+.5,5.5,2.8,0,0,7);X.fill();X.fillStyle='rgba(120,180,255,.6)';X.fillRect(cx-2+Math.sin(tn/500+i)*2,cy,3,1)}})});
 SER.neve.forEach(function(n,i){var st=(Sx.bn[i]||0),fr=[4,5,0,1,(new Date().getMonth()===11?3:2)][Math.min(4,st)],cx=n[0]*TS+8,by=(n[1]+1)*TS;objs.push({b:by-1,f:function(){var im=xa('boneco'+fr);if(im){n._r=at(im,cx,by);if(st>=4&&Math.floor(tn/1500)%4===0)emoteDraw('feliz',cx,n._r.y-1)}if(st<4&&Math.floor(tn/600)%2){X.fillStyle='#fff';X.fillRect(cx+6,by-14,2,2)}}})});
 serPinhoes().forEach(function(p){if(Sx.ph[p[2]])return;var cx=p[0]*TS+8,cy=p[1]*TS+10;objs.push({b:cy,f:function(){var im=xa('i_pinhao');if(im)X.drawImage(im,cx-5,cy-8,10,10);var tw=(Math.sin(tn/200+p[2])+1)/2;X.fillStyle='rgba(255,250,200,'+(.4+tw*.6)+')';X.fillRect(cx+3,cy-10,2,2);X.fillRect(cx+2,cy-9,4,1)}})});
 XS.ping.forEach(function(b){objs.push({b:b.y,f:function(){var pre=b.bebe?'pingb_':'ping_',im=xa(pre+b.dir+(b.mv?Math.floor(tn/160)%4:0));if(im){b._r=at(im,b.x,b.y+4,b.fl&&b.dir==='s');if(b.em&&tn-b.em<2200)emoteDraw('coracao',b.x,b._r.y)}}})});
 var P=XS.pesca;if(P)objs.push({b:F.y+1,f:function(){emoteDraw(P.st==='fisgou'?'exclama':'reticencias',F.x,F.y-30,P.st==='fisgou'?P.em0:null)}});
 objs.push({b:1e9,f:function(){var vx=cam.x,vy=cam.y,vw=VW/cam.z,vh=VH/cam.z;X.fillStyle='rgba(255,255,255,.85)';XS.flk.forEach(function(f){f.y+=f.s*.0016;f.x+=Math.sin(tn/900+f.p)*.0004;if(f.y>1)f.y-=1;var px=vx+((f.x%1+1)%1)*vw,py=vy+f.y*vh;X.fillRect(Math.round(px),Math.round(py),f.s>1?2:1,f.s>1?2:1)})}})}
function serraTap(w){var tx=Math.floor(w.x/TS),ty=Math.floor(w.y/TS),Sx=serSt();
 var P=XS.pesca;if(P){if(P.st==='fisgou'){XS.pesca=null;var r=Math.random(),k=r<.15?'glacial':r<.75?'p_truta':'luva';if(!ITEMS[k])k='luva';add(k,1);mprog&&mprog('pescar');gain(k==='glacial'?12:4,0,F.x,F.y-20,ITEMS[k].ic);SFX.harvest&&SFX.harvest();toast(k==='glacial'?'❄️ Uau! Um peixe-glacial, raríssimo!':k==='luva'?'Pescou… uma luva perdida. Alguém passou frio!':'🎣 Pegou uma '+ITEMS[k].n.toLowerCase()+' geladinha!',3500);save();hud();return}if(Math.hypot(w.x-F.x,w.y-F.y)<30){XS.pesca=null;toast('Você recolheu a linha.');return}}
 var T=XS.trem;if(T._r&&w.x>=T._r.x&&w.x<T._r.x+T._r.w&&w.y>=T._r.y&&w.y<T._r.y+T._r.h){enqueue(SER.ponto[0],SER.ponto[1],function(){dlg('estacao','Trem da serra','Voltar para a fazenda?',[['🚂 Voltar para a fazenda',function(){sndApito();xExit()}],['Ficar mais um pouco',null]])},8,8);return}
 var cr=XS._cab;if(cr&&w.x>=cr.x&&w.x<cr.x+cr.w&&w.y>=cr.y+cr.h*.3&&w.y<cr.y+cr.h){var C=SER.cab,cs=cabSpr();enqueue(C[0]+Math.floor(cs.width/TS/2),C[1]+Math.ceil(cs.height/TS),function(){dlg('sonia','Sônia · cabana da serra','Brrr! Que frio, hein? Um chocolate quente para esquentar? Ele também faz a energia voltar mais rápido.',[['☕ Chocolate quente · 40 moedas',function(){if(S.coins<40){toast('Faltam moedas.');return}S.coins-=40;add('chocolate',1);SFX.coin();toast('☕ Chocolate quente no armazém! Beba quando quiser.');save();hud()}],['Agora não',null]])},8,8);return}
 for(var i=0;i<SER.furos.length;i++){var f=SER.furos[i];if(Math.abs(w.x-(f[0]*TS+8))<12&&Math.abs(w.y-(f[1]*TS+8))<10){(function(f,i){var st=nearFree(f[0],f[1]+1);enqueue(st[0],st[1],function(){if(!useEn(2,'pescar'))return;F.dir='up';XS.pesca={i:i,t:0,bite:2+Math.random()*4,st:'espera'};beep(400,.05,'triangle',.04);toast('Esperando o peixe… toque quando aparecer o "!"',2500)},8,10)})(f,i);return}}
 for(var j=0;j<SER.neve.length;j++){var n=SER.neve[j];if(n._r&&w.x>=n._r.x-4&&w.x<n._r.x+n._r.w+4&&w.y>=n._r.y-4&&w.y<n._r.y+n._r.h+4){(function(n,j){var st=nearFree(n[0],n[1]+1);enqueue(st[0],st[1],function(){var v=Sx.bn[j]||0;if(v>=4){toast('Esse boneco já está prontinho! ⛄');return}F.anim={k:'fs',t:0,d:450};beep(300+v*120,.05,'triangle',.05);Sx.bn[j]=v+1;particles(n[0]*TS+8,n[1]*TS+8,'#ffffff',8);if(v+1>=4){S.coins+=30;gain(8,0,n[0]*TS+8,n[1]*TS-20);cqAdd('boneco',1);toast('⛄ Boneco de neve pronto! +30 moedas',3500)}else toast(['Rolou uma bola de neve!','Mais uma bola em cima!','Botou os olhos e o nariz de cenoura!','Colocou o cachecol!'][v]);save();hud()},8,10)})(n,j);return}}
 var pin=serPinhoes();for(var p=0;p<pin.length;p++){var q=pin[p];if(Sx.ph[q[2]])continue;if(Math.abs(w.x-(q[0]*TS+8))<12&&Math.abs(w.y-(q[1]*TS+6))<12){(function(q){enqueue(q[0],q[1],function(){if(Sx.ph[q[2]])return;Sx.ph[q[2]]=1;var n=1+Math.floor(Math.random()*2);add('pinhao',n);gain(2,0,q[0]*TS+8,q[1]*TS);toast('🌰 +'+n+' pinhão!');save();hud()},8,10)})(q);return}}
 for(var b=0;b<XS.ping.length;b++){var pg=XS.ping[b];if(pg._r&&w.x>=pg._r.x-3&&w.x<pg._r.x+pg._r.w+3&&w.y>=pg._r.y-3&&w.y<pg._r.y+pg._r.h+3){(function(pg,b){enqueue(Math.floor(pg.x/TS),Math.floor(pg.y/TS)+1,function(){pg.em=performance.now();pg.tx=null;pg.w=2.5;beep(1046,.05);beep(1318,.05);if(!Sx.pg[b]){Sx.pg[b]=1;gain(5,0,pg.x,pg.y-20);S.coins+=10;toast('🐧 O pinguim adorou o carinho! +10 moedas');save();hud()}else toast('🐧 Squeak!')},8,10)})(pg,b);return}}
 enqueue(tx,ty,null,8,12)}
var _xtSer=xTap;xTap=function(w){if(SCENE==='serra'){serraTap(w);return true}return _xtSer.apply(this,arguments)};
var _xhSer=xHud;xHud=function(){_xhSer.apply(this,arguments);try{clChip();clFx(desafioDe(new Date()))}catch(e){}if(SCENE==='serra'){var b=$('fzXBar');if(b){var t=b.querySelector('b');if(t)t.textContent='🏔️ Serra'}}};
var _xxSer=xExit;xExit=function(silent){if(SCENE==='serra'&&!silent&&!VIAG){vPreload&&vPreload('fazenda');closePanel();popClose();XS&&(XS.pesca=null);VIAG={v:'trem',t:0,dest:'fazenda',fx:[],dur:9,volta:true};sndApito();return}return _xxSer.apply(this,arguments)};
var _vfSer=vFundo;vFundo=function(dest){if(dest==='serra'){var p=vPer();return['serra',p]}return _vfSer.apply(this,arguments)};
function tremDlg(){dlg('estacao','Estação de trem da vila','Para onde vamos? A volta é por conta da casa!',[['🏖️ Trem para a praia · 15 moedas',function(){viagem('trem','praia',15)}],['🏔️ Trem para a serra · 30 moedas',function(){if(S.lv<5){toast('A serra libera no nível 5.');return}viagem('trem','serra',30)}],['Ficar na vila',null]])}
CQ.push({id:'boneco',n:'Rei da neve',ic:'⛄',k:'boneco',t:[3,15,50],d:'Bonecos de neve montados na serra'});

/* telescópio aberto: a fazenda por baixo não precisa ser desenhada */
var _drCeu=draw;draw=function(dt){if(CV&&$('fzCeu')&&$('fzCeu').style.display!=='none')return;return _drCeu.apply(this,arguments)};
/* =================== NOVIDADES E TUTORIAIS =================== */
var TUTS={
 telescopio:{t:'Telescópio',ic:'x_telescopio',p:[
  ['🔭','Procure no céu',(FZPC?'Arraste com o mouse para olhar o céu e use a rodinha do mouse, os botões − e + ou dois cliques para aproximar.':'Arraste o dedo para olhar o céu e use dois dedos, os botões − e + ou dois toques para aproximar.')],
  ['✨','Estrela ou planeta?','As estrelas piscam e os planetas não. Planeta de longe é só um pontinho parado: aproxime bem e toque nele para descobrir.'],
  ['🌙','Brilhinhos e prêmios','A Lua e os planetas já descobertos têm brilhinhos todo dia. Toque neles para ganhar moedas, poeira estelar e pedras.'],
  ['🎯','Missão e diário','No alto aparecem a missão do dia, o pedido de um morador e a fase da Lua. O Diário guarda tudo o que você achou.'],
  ['📷','Câmera e oficina','📷 tira foto (centralize para ganhar ★★★). 🔧 abre a Oficina: lentes, filtro e as cores do seu telescópio.'],
  ['🌠','Estrela dourada','De vez em quando passa uma estrela cadente dourada. Toque nela e faça um pedido para a sua fazenda!']]},
 banca:{t:'Banca de hortifruti',ic:'x_banca',p:[
  ['🧺','Monte a banca','Toque numa gôndola vazia e escolha um produto do armazém: frutas, verduras, ovos, geleias, sucos…'],
  ['🏷️','Escolha o preço','Barato vende mais e sobe a reputação. Muito caro espanta os clientes.'],
  ['🥬','Cuidado com o frescor','Frutas e verduras murcham em cerca de 1 dia. Produto murcho vende pela metade e, se passar do ponto, vira quebra.'],
  ['💰','Recolha o caixa','Os clientes pagam no caixa, até com você fora do jogo. Toque em Recolher para pegar as moedas.'],
  ['❓','Ouça os clientes','O balão mostra o que o cliente quer. O painel conta o que procuraram e não acharam.']]},
 rede:{t:'Coleção de insetos',ic:'x_i_rede',p:[
  ['🦋','Use a rede','Selecione a Rede na barra de ferramentas e toque num inseto para tentar pegar.'],
  ['🕐','Hora e lugar','Cada inseto aparece num horário e lugar: mariposas à noite, libélulas perto da água, caracóis quando chove, pulga-da-praia na praia.'],
  ['📖','Monte o álbum','A coleção fica no Perfil, na aba Insetos. Espécie nova dá moedas, e quanto mais rara, mais vale.']]},
 perfil:{t:'Perfil',ic:'x_ib_monarch',p:[
  ['🏅','Conquistas','Cada atividade tem medalhas de bronze, prata e ouro, e cada medalha dá moedas e experiência.'],
  ['🎖️','Seu título','Escolha uma conquista como título. Ele aparece para quem visita a sua fazenda.'],
  ['🦋','Insetos','A aba Insetos mostra a sua coleção. Toque num inseto para ver bem grande.'],
  ['✉️','Recados','A aba Recados mostra quem regou a sua horta, mandou presente ou deixou recado.']]},
 vizinhos:{t:'Ajude os vizinhos',ic:'x_i_rede',p:[
  ['💧','Regar','Na fazenda de um colega, toque em Regar para molhar a horta dele (1 vez por dia). Você ganha moedas.'],
  ['🐛','Tirar pragas','Tire o mato e espante o passarinho da horta dele (1 vez por dia). Você ganha moedas.'],
  ['🔒','Só ajuda','Na fazenda dos outros não dá para colher, pegar itens nem usar ferramentas. Na sua também não!'],
  ['✉️','Recado','Escolha uma frase e deixe um recado. Aparece no Perfil do colega.']]},
 clima:{t:'Clima com desafios',ic:'',p:[
  ['⚠️','Previsão','Geada, onda de calor e ventania são avisadas na véspera. O selo no canto da tela mostra o alerta.'],
  ['🛡️','Proteja a horta','No painel do Clima, compre a manta, o sombrite ou as estacas. Com proteção a horta não sofre e você ganha moedas.'],
  ['🪵','Dica','Na ventania, 3 estacas de bambu da Serraria valem como proteção. No calor, os canteiros com aspersor não secam.']]},
 serra:{t:'Serra com neve',ic:'x_ping_d0',p:[
  ['🎣','Pesca no gelo','Toque num furo do lago e espere. Quando aparecer o "!", toque rápido para fisgar.'],
  ['⛄','Bonecos de neve','Toque nos montes de neve para montar um boneco por partes. Pronto, ele dá moedas.'],
  ['🌰','Pinhão e pinguins','O pinhão brilha embaixo dos pinheiros, 6 por dia. Fazer carinho nos pinguins dá moedas no primeiro do dia.'],
  ['☕','Cabana da Sônia','A Sônia vende chocolate quente, que dá energia e a faz voltar mais rápido. Para voltar, toque no trem.']]},
 alquimia:{t:'Mesa de alquimia',ic:'x_malq0',p:[
  ['🧪','Poções','Misture frutas, flores, pedras preciosas e poeira estelar para fazer 7 poções.'],
  ['⚡','Efeitos','Beba pelo Armazém: velocidade, fôlego, sorte, pescador, estelar (+experiência), dedo verde e força. Cada efeito dura alguns minutos.']]},
 serraria:{t:'Serraria',ic:'x_mserra0',p:[
  ['🪵','Tábuas em lote','Transforma madeira em tábuas mais rápido que a carpintaria.'],
  ['🎋','Estacas','Faz estacas de bambu. 3 estacas protegem a horta na ventania.']]},
 afiar:{t:'Estação de afiar',ic:'x_mafiar0',p:[
  ['⚒️','Ferramentas afiadas','Com pedra e barra de ferro, faz um kit. Use pelo Armazém: minerar não gasta energia por 20 minutos.']]},
 visual:{t:'Visual novo',ic:'',p:[
  ['🪵','Madeira e papel','Menus, avisos e botões ganharam moldura de madeira e letras em pixel.'],
  ['💬','Conversas','Agora as conversas têm retrato com expressões e o texto aparece letra por letra. Toque na caixa para mostrar tudo de uma vez.'],
  ['🕐','Relógio','O disco gira com o sol e a lua, e o painel mostra o dia, a hora e as moedas.'],
  ['🔍','Diários','No Diário de campo e no Diário do céu, toque numa descoberta para ver bem grande.']]}
};
function tutAbrir(id,force){var T=TUTS[id];if(!T)return;S.tips=S.tips||{};if(!force&&S.tips['tut_'+id])return;S.tips['tut_'+id]=1;save();var o=$('fzTut');if(!o){o=document.createElement('div');o.id='fzTut';o.className='fz-tut';root.appendChild(o)}var i=0;
 function pinta(){var p=T.p[i],im=T.ic?ic(T.ic):'';o.innerHTML='<div class="fz-tutc"><div class="fz-tuth">'+(im?'<img src="'+im+'" alt="">':'')+'<b>'+T.t+'</b><span>'+(i+1)+'/'+T.p.length+'</span></div><div class="fz-tuti">'+p[0]+'</div><h4>'+p[1]+'</h4><p>'+p[2]+'</p><div class="fz-tutd">'+T.p.map(function(_,k){return'<i class="'+(k===i?'on':'')+'"></i>'}).join('')+'</div><div class="fz-tutb">'+(i>0?'<button class="fz-btn sm ghost" data-t="v">Voltar</button>':'<button class="fz-btn sm ghost" data-t="x">Pular</button>')+'<button class="fz-btn sm" data-t="n">'+(i<T.p.length-1?'Próximo':'Entendi!')+'</button></div></div>';o.classList.add('on')}
 o.onclick=function(e){var b=e.target.closest('[data-t]');if(!b)return;var a=b.dataset.t;if(a==='n'){if(i<T.p.length-1){i++;pinta();beep(880,.03,'triangle',.03)}else{o.classList.remove('on');beep(1046,.05,'triangle',.04)}}else if(a==='v'){i=Math.max(0,i-1);pinta()}else o.classList.remove('on')};pinta()}
/* gatilhos dos tutoriais */
var _ceuTut=ceuAbrir;ceuAbrir=function(){_ceuTut.apply(this,arguments);setTimeout(function(){tutAbrir('telescopio')},400)};
var _rbTut=renderBanca;renderBanca=function(){_rbTut.apply(this,arguments);setTimeout(function(){tutAbrir('banca')},250)};
var _rpTut=renderPerfil;renderPerfil=function(){_rpTut.apply(this,arguments);setTimeout(function(){tutAbrir('perfil')},250)};
var _rcTut=renderClima;renderClima=function(){_rcTut.apply(this,arguments);setTimeout(function(){tutAbrir('clima')},250)};
var _stTut=setTool;setTool=function(t){var r=_stTut.apply(this,arguments);if(t==='rede'&&S.rede)setTimeout(function(){tutAbrir('rede')},300);return r};
var _xeTut=xEnter;xEnter=function(k){var r=_xeTut.apply(this,arguments);if(k==='serra'&&SCENE==='serra'){S.tips=S.tips||{};S.tips.x_serra=1;setTimeout(function(){closeDlg();tutAbrir('serra')},1000)}return r};
var _svTut=startVisit;startVisit=function(){var r=_svTut.apply(this,arguments);setTimeout(function(){if(VISIT)tutAbrir('vizinhos')},1800);return r};
var _mtTut=machTap;machTap=function(m){var r=_mtTut.apply(this,arguments);if(m&&TUTS[m.k])setTimeout(function(){tutAbrir(m.k)},300);return r};
/* dicas que apontam para os botões novos */
var _tcTut=tipCheck;tipCheck=function(){_tcTut.apply(this,arguments);if(!AUTH||VISIT||coachOn()||SCENE!=='fora')return;var T=S.tips||{};
 if(!T.pf0&&S.lv>=2)tip('pf0','Perfil: suas medalhas, seu título, a coleção de insetos e os recados dos vizinhos.',{el:'#fzPf'});
 if(!T.rede0&&S.lv>=2&&T.pf0)tip('rede0','Rede de insetos: pegue borboletas, besouros e caracóis para a sua coleção.',{el:'.fz-tool[data-t=rede]'});
 var cc=$('fzClChip');if(!T.clima0&&cc&&cc.style.display!=='none')tip('clima0','Alerta do clima! Toque aqui para ver a previsão e proteger a horta.',{el:'#fzClChip'})};
/* painel de novidades */
var NOVV='2026-12-20';
var NOVS=[['telescopio','x_telescopio','Telescópio novo','Explore o céu com zoom, ache planetas, constelações e raridades, fotografe e complete o Diário do céu. O céu muda todo dia!','Loja → Decoração → Lazer (nível 4)'],
 ['banca','x_banca','Banca de hortifruti','Venda seus produtos para os moradores. Cuide do preço e do frescor, e recolha o caixa.','Loja → Decoração → Lazer (nível 3)'],
 ['rede','x_i_rede','Coleção de insetos','Pegue 42 espécies com a rede: borboletas, mariposas, libélulas, caracóis…','Barra de ferramentas → Rede'],
 ['serra','x_ping_d0','Viagem para a serra','Neve, pesca no gelo, bonecos de neve, pinhão e pinguins!','Estação da vila → trem (nível 5)'],
 ['alquimia','x_malq0','Bancadas novas','Mesa de alquimia (poções), Serraria (tábuas e estacas) e Estação de afiar.','Loja → Máquinas'],
 ['vizinhos','x_banca','Ajude os vizinhos','Regue a horta, mande presentes e recados para os colegas.','Visite uma fazenda pelo menu'],
 ['clima','','Clima com desafios','Geada, calor e ventania com aviso na véspera. Proteja a horta e ganhe moedas.','Selo de alerta no canto da tela'],
 ['perfil','x_ib_monarch','Conquistas e títulos','Medalhas de bronze, prata e ouro e um título para mostrar aos vizinhos.','Menu → Perfil'],
 ['visual','','Visual novo','Menus de madeira, letras em pixel, conversas com retrato, relógio novo e balões de emoção.','Em todo o jogo']];
function renderNovidades(){$('fzPTitle').textContent='Novidades';var h='<div class="fz-novh"><b>📰 O que tem de novo</b><small>Atualização de '+NOVV.split('-').reverse().join('/')+'</small></div>';
 NOVS.forEach(function(n){var im=n[1]?ic(n[1]):'';h+='<div class="fz-novi">'+(im?'<img src="'+im+'" alt="">':'<i>'+({clima:'⛅',visual:'🪵'}[n[0]]||'✨')+'</i>')+'<div><b>'+n[2]+'</b><p>'+n[3]+'</p><small>📍 '+n[4]+'</small></div><button class="fz-btn sm" data-a="nov_tut" data-k="'+n[0]+'">Como funciona</button></div>'});
 h+='<p class="fz-p small" style="text-align:center">Você pode rever esta lista em Perfil → Novidades.</p>';pnBind(h)}
var _rpNov=renderPanel;renderPanel=function(){if(panel==='novidades'){renderNovidades();return}return _rpNov.apply(this,arguments)};
var _daNovT=doAction;doAction=function(d){if(d&&d.a==='nov_tut'){tutAbrir(d.k,true);return}if(d&&d.a==='nov_abrir'){openPanel('novidades');return}return _daNovT.apply(this,arguments)};
var _rpfNov=renderPerfil;renderPerfil=function(){_rpfNov.apply(this,arguments);var h=$('fzBody').querySelector('.fz-pfh');if(h&&!h.querySelector('.fz-novb')){var b=document.createElement('button');b.className='fz-btn sm ghost fz-novb';b.dataset.a='nov_abrir';b.textContent='📰 Novidades';b.onclick=function(){doAction(b.dataset)};h.appendChild(b)}};
setTimeout(function novAuto(){if(!AUTH||VISIT||!S){setTimeout(novAuto,4000);return}if(S.novV===NOVV)return;if(coachOn()||(S.lv||1)<2||panel||$('fzIntro')&&$('fzIntro').classList.contains('on')||$('fzAuth')&&$('fzAuth').classList.contains('on')||(typeof ovOn==='function'&&ovOn())){setTimeout(novAuto,5000);return}S.novV=NOVV;save();openPanel('novidades')},5000);

/* ================= VIZINHOS SÓ AJUDAM (REGAR E TIRAR PRAGAS) ================= */
var _ssTool=setTool;setTool=function(t){if(VISIT&&t!=='mao'){toast('Na fazenda dos outros você só olha e ajuda: regar e tirar pragas.');return}return _ssTool.apply(this,arguments)};
var _tapVis=tap;tap=function(cx,cy){if(VISIT){MODE=null;GHOST=null;SEL=null;if(tool!=='mao')tool='mao';if(FISHING)FISHING=null}return _tapVis.apply(this,arguments)};
var VREL=null;var _ffRel=fetchFarm;fetchFarm=function(u,cb){_ffRel(u,function(j){VREL=(j&&j.rel)||null;cb(j)})};
function ajPragasConta(){var n=0;for(var k in S.crops){var c=S.crops[k];if(c&&(c.e||c.p))n++}return n}
function ajPragasTira(){var n=0,t=now();for(var k in S.crops){var c=S.crops[k];if(c&&(c.e||c.p)){delete c.e;delete c.p;delete c.pt;n++}}try{GAFA.forEach(function(g){if(g.st!=='run')gafaSai(g)})}catch(e){}S.weedT=t+20*60000;S.pestT=t+20*60000;return n}
function relTxt(r,nome){if(!r)return'';var c=r.com;return r.estado==='casado'?'casado(a) com '+c:'namorando '+c}
var ALIANCA='';function aliancaSrc(){if(ALIANCA)return ALIANCA;var im=xa('i_alianca');try{if(im)ALIANCA=im.toDataURL()}catch(e){}return ALIANCA}
function relBio(r){if(!r)return'';var al=aliancaSrc();return r.estado==='casado'?'<span class="fz-bio">'+(al?'<img src="'+al+'" alt="">':'💍')+' Casado(a) com <b>'+esc(r.com)+'</b></span>':'<span class="fz-bio">❤️ Namorando <b>'+esc(r.com)+'</b></span>'}
function relOnline(){return!!(API&&AUTH&&!AUTH.local)}
ajBarra=function(){var b=$('fzVisit');if(!b||!VISIT||b.querySelector('.fz-ajb'))return;var u=VISIT.u,sp=b.querySelector('span');
 if(sp){if(VISIT.S&&VISIT.S.tit)sp.insertAdjacentHTML('beforeend','<small class="fz-vtit">'+esc(VISIT.S.tit)+'</small>');if(VREL)sp.insertAdjacentHTML('beforeend',relBio(VREL))}
 var meu=REL&&REL.rel,par=meu&&meu.com===u,rb='';
 if(relOnline()&&u!=='master'){if(!meu&&!VREL)rb='<button data-aj="namoro">💌 Namorar</button>';else if(par&&meu.estado==='namoro')rb='<button data-aj="casamento">💍 Casamento</button>';else if(par&&meu.estado==='casado'&&!meu.mora)rb='<button data-aj="morar">🏡 Morar juntos</button>'}
 var d=document.createElement('div');d.className='fz-ajb';d.innerHTML='<button data-aj="regar">💧 Regar</button><button data-aj="pragas">🐛 Tirar pragas</button><button data-aj="recado">✉️ Recado</button>'+rb;b.appendChild(d);
 d.onclick=function(e){var bt=e.target.closest('[data-aj]');if(!bt||!VISIT)return;var t=bt.dataset.aj,own=VISIT.own;
  var falha=function(j){toast(j.erro&&j.erro.indexOf('Sess')<0?j.erro:(j.erro||AJERRO),3500)};
  if(t==='regar'){if(ajConta(u,'regar')){toast('Você já regou a horta de '+u+' hoje.');return}var ks=Object.keys(S.crops);if(!ks.length){toast(u+' não tem nada plantado agora.');return}
   ks.slice(0,40).forEach(function(k){var p=k.split(','),wx=+p[0]*TS+8,wy=+p[1]*TS+8;for(var i=0;i<3;i++)parts.push({x:wx,y:wy-6,vx:(Math.random()-.5)*30,vy:-Math.random()*40,c:'#6ec6ff',a:.9})});SFX.water();
   ajEnviar(u,'regar','',function(j){if(!j.ok){falha(j);return}ajMarca(u,'regar');own.coins=(own.coins||0)+20;cqAdd('ajuda');toast('💧 Você regou a horta de '+u+'! +20 moedas.',3500)});return}
  if(t==='pragas'){if(ajConta(u,'pragas')){toast('Você já tirou as pragas de '+u+' hoje.');return}var np=ajPragasConta();if(!np){toast('A horta de '+u+' está sem mato e sem passarinho agora. 👍');return}
   for(var k in S.crops){var c=S.crops[k];if(c.e||c.p){var p=k.split(','),wx=+p[0]*TS+8,wy=+p[1]*TS+8;for(var i=0;i<4;i++)parts.push({x:wx,y:wy-4,vx:(Math.random()-.5)*40,vy:-Math.random()*36,c:i%2?'#7cc95a':'#c9a35a',a:.9});delete c.e;delete c.p}}beep(700,.05,'triangle',.05);
   ajEnviar(u,'pragas','',function(j){if(!j.ok){falha(j);return}ajMarca(u,'pragas');own.coins=(own.coins||0)+20;cqAdd('ajuda');toast('🐛 Você tirou '+np+' praga'+(np>1?'s':'')+' da horta de '+u+'! +20 moedas.',3500)});return}
  if(t==='recado'){if(ajConta(u,'recado')>=3){toast('Você já mandou 3 recados para '+u+' hoje.');return}var L=RECADOS.slice();if(par)L=L.concat(RECAMOR);
   ajPop('✉️ Recado para '+esc(u),L.map(function(r){return{t:r}}),function(it){ajEnviar(u,'recado',it.t,function(j){if(!j.ok){falha(j);return}ajMarca(u,'recado');if(ajConta(u,'recado')===1)cqAdd('ajuda');beep(988,.05,'triangle',.04);toast('✉️ Recado enviado para '+u+'!')})});return}
  if(t==='namoro')relPedir(u,'namoro');else if(t==='casamento')relPedir(u,'casamento');else if(t==='morar')relMorar(u)}};
var RECAMOR=['Pensando em você 💕','Bom dia, meu amor ☀️','Te amo! ❤️'];
var _ajApRel=ajAplica;ajAplica=function(L){if(VISIT)return;var resto=[],msgs=[],np=0,rel=false;S.mural=S.mural||[];
 L.forEach(function(r){var de=String(r.de||'').slice(0,20);if(r.tipo==='pragas'){np+=ajPragasTira();msgs.push('🐛 '+de+' tirou as pragas da sua horta');S.mural.unshift({d:r.d||now(),de:de,t:'pragas',m:'',nv:1})}
  else if(r.tipo==='rel'){rel=true;msgs.push('💞 '+de+' '+String(r.msg||'').slice(0,120));S.mural.unshift({d:r.d||now(),de:de,t:'rel',m:String(r.msg||'').slice(0,120),nv:1})}
  else resto.push(r)});
 if(resto.length)_ajApRel(resto);
 if(msgs.length){S.mural=S.mural.slice(0,40);setTimeout(function(){toast(msgs.join(' · ')+'! Veja em Perfil.',5500)},resto.length?5600:0);SFX.up();save();hud();pfBadge()}
 if(rel)relAtualiza()};

/* ================= NAMORO, CASAMENTO E CASA JUNTOS ================= */
var REL={rel:null,recebidos:[],enviados:[],ok:false};
function relApi(o,cb){if(!relOnline()){cb({ok:false,erro:'Namoro e casamento funcionam com a conta online.'});return}o.usuario=AUTH.u;o.token=AUTH.tok;api(o).then(function(j){if(j&&j.sessao){toast('Sua sessão terminou. Entre de novo.',4000)}cb(j||{ok:false})}).catch(function(){cb({ok:false,erro:'Sem conexão.'})})}
function relAtualiza(cb){relApi({act:'rel_info'},function(j){if(j.ok){REL={rel:j.rel||null,recebidos:j.recebidos||[],enviados:j.enviados||[],ok:true};S.rel=REL.rel?{com:REL.rel.com,estado:REL.rel.estado}:null;var n=REL.recebidos.length;RELN=n;pfBadge();casaConfere(REL.rel);if(panel==='perfil'&&$('fzPanel').classList.contains('on')&&PFSUB==='rel')renderPanel()}if(cb)cb(j)})}
var RELN=0;var _pfbRel=pfBadge;pfBadge=function(){_pfbRel();var e=$('fzPfN');if(!e||!S)return;var n=(+e.textContent||0)+(RELN||0);e.textContent=n;e.style.display=n?'':'none'};
setTimeout(function(){if(relOnline())relAtualiza()},4000);setInterval(function(){if(relOnline()&&!document.hidden)relAtualiza()},5*60000);
function relPedir(u,tipo){var tx={namoro:['💌 Pedir '+u+' em namoro?','Se '+u+' aceitar, vocês começam a namorar e isso aparece no perfil dos dois.'],casamento:['💍 Pedir '+u+' em casamento?','Se '+u+' aceitar, a aliança aparece no perfil dos dois. Depois vocês podem morar juntos.']}[tipo];
 ajPop(tx[0],[{t:'Sim, fazer o pedido'},{t:'Agora não'}],function(it){if(it.t!=='Sim, fazer o pedido')return;relApi({act:'rel_pedir',alvo:u,tipo:tipo},function(j){if(!j.ok){toast(j.erro||'Não deu para fazer o pedido.',3500);return}SFX.up();toast((tipo==='namoro'?'💌':'💍')+' Pedido enviado! '+u+' vai ver no Perfil, aba Coração.',4000);relAtualiza()})})}
function relMorar(u){var eu=AUTH.u;ajPop('🏡 Morar juntos: qual fazenda fica?',[{t:'Ficar com a minha fazenda',f:eu},{t:'Ficar com a fazenda de '+u,f:u}],function(it){
  ajPop('Confirmar: a fazenda de '+esc(it.f)+' vira a casa dos dois?',[{t:'Sim, mandar o pedido',ok:1},{t:'Voltar'}],function(c){if(!c.ok)return;
   relApi({act:'rel_pedir',alvo:u,tipo:'morar',fazenda:it.f},function(j){if(!j.ok){toast(j.erro||'Não deu para fazer o pedido.',3500);return}SFX.up();toast('🏡 Pedido enviado! Quando '+u+' aceitar, vocês passam a morar na fazenda de '+it.f+'.',4500);relAtualiza()})})})}
function relResponde(de,tipo,sim){relApi({act:'rel_responder',de:de,tipo:tipo,aceitar:sim},function(j){if(!j.ok){toast(j.erro||'Não deu.',3500);relAtualiza();return}
  if(sim){SFX.up();toast({namoro:'❤️ Agora você namora '+de+'!',casamento:'💍 Vocês se casaram! A aliança já está no perfil.',morar:'🏡 Agora vocês moram juntos!'}[tipo],4500);if(tipo==='casamento')cqAdd&&cqAdd('ajuda')}else toast('Pedido recusado.');
  REL.rel=j.rel||REL.rel;relAtualiza();if(j.casa!==undefined)casaTrocar(j.casa)})}
function relConfirma(titulo,sim,fn){ajPop(titulo,[{t:sim,ok:1},{t:'Cancelar'}],function(it){if(it.ok)fn()})}

/* aba Coração no Perfil */
var _rpRel=renderPerfil;
function relPfExtras(){var B=$('fzBody');if(!B)return;var tabs=B.querySelector('.fz-tabs');if(tabs&&!tabs.querySelector('[data-s="rel"]')){var bt=document.createElement('button');bt.dataset.a='pf_sub';bt.dataset.s='rel';bt.className=PFSUB==='rel'?'on':'';bt.innerHTML='💞 Coração'+(RELN?' ('+RELN+')':'');bt.onclick=function(){doAction(bt.dataset)};tabs.appendChild(bt)}
 var hd=B.querySelector('.fz-pfh small');if(hd&&REL.rel&&!B.querySelector('.fz-pfh .fz-bio'))hd.insertAdjacentHTML('afterend',relBio(REL.rel));
 if(PFSUB==='rel'){tabs&&tabs.querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b.dataset.s==='rel')});var pr=B.querySelectorAll('.fz-p.small, .fz-cqg, .fz-mural, .fz-empty');pr.forEach(function(e){if(!e.closest('.fz-pfh'))e.remove()});B.querySelectorAll('p[style*="center"]').forEach(function(e){e.remove()});
  var w=document.createElement('div');w.className='fz-relw';w.innerHTML=relHtml();B.appendChild(w);w.querySelectorAll('[data-r]').forEach(function(b){b.onclick=function(){relAcao(b.dataset)}})}
 /* mural com pragas e avisos do coração */
 B.querySelectorAll('.fz-mural li').forEach(function(li,i){var m=(S.mural||[])[i];if(!m)return;if(m.t==='pragas'){li.querySelector('i').textContent='🐛';var bb=li.querySelector('div b');if(bb&&bb.nextSibling)bb.nextSibling.textContent=' tirou as pragas da sua horta'}else if(m.t==='rel'){li.querySelector('i').textContent='💞';var b2=li.querySelector('div b');if(b2&&b2.nextSibling)b2.nextSibling.textContent=' '+m.m}})}
renderPerfil=function(){if(PFSUB==='rel'){var sv=PFSUB;PFSUB='cq';_rpRel.call(this);PFSUB=sv;relPfExtras();if(relOnline()&&!relPfExtras.t){relPfExtras.t=1;relAtualiza(function(){relPfExtras.t=0})}return}_rpRel.call(this);relPfExtras()};
function relHtml(){if(!relOnline())return'<p class="fz-empty">Namoro e casamento funcionam com a conta online.</p>';
 var r=REL.rel,h='',al=aliancaSrc();
 if(r){var d=new Date(r.estado==='casado'&&r.casado_em?r.casado_em:r.desde);h+='<div class="fz-relc '+(r.estado==='casado'?'cas':'nam')+'">'+(r.estado==='casado'?(al?'<img src="'+al+'" alt="">':'<i>💍</i>'):'<i>❤️</i>')+'<div><b>'+(r.estado==='casado'?'Casado(a) com ':'Namorando ')+esc(r.com)+'</b><small>desde '+d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear()+(r.mora?' · moram juntos na fazenda de '+esc(r.mora):'')+'</small></div></div>';
  h+='<div class="fz-relb">';
  if(r.estado==='namoro')h+='<button class="fz-btn" data-r="casamento">💍 Pedir em casamento</button>';
  if(r.estado==='casado'&&!r.mora)h+='<button class="fz-btn" data-r="morar">🏡 Morar juntos</button>';
  if(r.mora)h+='<button class="fz-btn ghost" data-r="separar">🏠 Cada um na sua fazenda</button>';
  h+='<button class="fz-btn ghost" data-r="terminar">💔 '+(r.estado==='casado'?'Divórcio':'Terminar namoro')+'</button></div>';
  if(r.mora)h+='<p class="fz-p small">Só uma pessoa por vez mexe na fazenda de vocês, para nada se perder. Cada um continua com seu visual, título, conquistas, cupons e energia. '+(r.mora===AUTH.u?'A fazenda de '+esc(r.com)+' ficou guardada do jeito que estava.':'A sua fazenda ficou guardada do jeito que estava e volta se vocês se separarem.')+'</p>'}
 else h+='<p class="fz-p small" style="text-align:center">Visite a fazenda de alguém e toque em <b>💌 Namorar</b>. Se a pessoa aceitar, vocês namoram, podem se casar (com aliança no perfil) e até morar juntos.</p>';
 if(REL.recebidos.length){h+='<h4 class="fz-relt">Pedidos para você</h4><ul class="fz-list">';REL.recebidos.forEach(function(p){var tx=p.tipo==='namoro'?'quer namorar com você 💌':p.tipo==='casamento'?'quer casar com você 💍':'quer morar junto 🏡 — fica a fazenda de <b>'+esc(p.fazenda)+'</b>';
   h+='<li><span><b>'+esc(p.de)+'</b><small>'+tx+'</small></span><span class="fz-relpb"><button class="fz-btn sm" data-r="sim" data-de="'+esc(p.de)+'" data-t="'+p.tipo+'" data-f="'+esc(p.fazenda||'')+'">Aceitar</button><button class="fz-btn sm ghost" data-r="nao" data-de="'+esc(p.de)+'" data-t="'+p.tipo+'">Recusar</button></span></li>'});h+='</ul>'}
 if(REL.enviados.length){h+='<h4 class="fz-relt">Seus pedidos</h4><ul class="fz-list">';REL.enviados.forEach(function(p){h+='<li><span><b>'+esc(p.para)+'</b><small>'+(p.tipo==='namoro'?'💌 namoro':p.tipo==='casamento'?'💍 casamento':'🏡 morar juntos')+' · esperando resposta</small></span><button class="fz-btn sm ghost" data-r="cancelar" data-de="'+esc(p.para)+'" data-t="'+p.tipo+'">Cancelar</button></li>'});h+='</ul>'}
 h+='<p style="text-align:center"><button class="fz-btn" data-a="pf_viz" data-r="viz">🏡 Visitar vizinhos</button></p>';return h}
function relAcao(d){var r=REL.rel;
 if(d.r==='viz'){openPanel('visitar');return}
 if(d.r==='casamento'&&r){relPedir(r.com,'casamento');return}
 if(d.r==='morar'&&r){relMorar(r.com);return}
 if(d.r==='separar'&&r){relConfirma('Cada um volta para a sua fazenda?','Sim, separar as fazendas',function(){casaAntes(function(){relApi({act:'rel_separar'},function(j){if(!j.ok){toast(j.erro||'Não deu.');return}toast('🏠 Cada um voltou para a sua fazenda. Vocês continuam casados!',4000);relAtualiza();casaTrocar(null)})})});return}
 if(d.r==='terminar'&&r){relConfirma(r.estado==='casado'?'Pedir o divórcio de '+esc(r.com)+'?':'Terminar o namoro com '+esc(r.com)+'?',r.estado==='casado'?'Sim, pedir o divórcio':'Sim, terminar',function(){casaAntes(function(){relApi({act:'rel_terminar'},function(j){if(!j.ok){toast(j.erro||'Não deu.');return}toast('💔 Fim do '+(r.estado==='casado'?'casamento':'namoro')+'.'+(r.mora?' Cada um voltou para a sua fazenda.':''),4000);relAtualiza();casaTrocar(null)})})});return}
 if(d.r==='sim'){if(d.t==='morar'){relConfirma('A fazenda de '+esc(d.f)+' vira a casa dos dois?','Sim, vamos morar juntos',function(){casaAntes(function(){relResponde(d.de,d.t,true)})});return}relResponde(d.de,d.t,true);return}
 if(d.r==='nao'){relResponde(d.de,d.t,false);return}
 if(d.r==='cancelar'){relApi({act:'rel_cancelar',alvo:d.de,tipo:d.t},function(){toast('Pedido cancelado.');relAtualiza()})}}

/* ---- casa dos dois: cada um salva no lugar certo e só um mexe por vez ---- */
var CASA_RO=false,CASA_TROCANDO=false;
function casaDono(){return(AUTH&&AUTH.casa)||''}
function casaSou(){return casaDono()&&casaDono()!==AUTH.u}
cacheKey=function(){return casaSou()?'fz-save-casa-'+casaDono():'fz-save-'+AUTH.u};
bakKey=function(){return casaSou()?'fz-bak-casa-'+casaDono():'fz-bak-'+AUTH.u};
function casaSet(j){if(!AUTH||!j)return;AUTH.casa=j.casa&&j.casa.dono?j.casa.dono:'';AUTH.com=j.casa&&j.casa.com?j.casa.com:'';try{lsSet('fz-sess',JSON.stringify(AUTH))}catch(e){}if(j.rel!==undefined){REL.rel=j.rel;S&&(S.rel=j.rel?{com:j.rel.com,estado:j.rel.estado}:null)}if(j.ocupado)setTimeout(function(){casaTrava(j.ocupado)},1800)}
var _save0=save;save=function(){if(CASA_RO)return;return _save0.apply(this,arguments)};
var _saveNow0=saveNow;saveNow=function(){if(CASA_RO)return;return _saveNow0.apply(this,arguments)};
var _sync0=sync;sync=function(){if(CASA_RO||CASA_TROCANDO)return;return _sync0.apply(this,arguments)};
/* antes de trocar de casa, manda o progresso atual para o lugar certo */
function casaAntes(fn){if(!relOnline()||CASA_RO){fn();return}if(SAVE_T){clearTimeout(SAVE_T);SAVE_T=0;_saveNow0()}CASA_TROCANDO=true;
 api({act:'salvar',usuario:AUTH.u,token:AUTH.tok,casa:casaDono(),save:sj(),nivel:S.lv,moedas:S.coins}).then(function(){DIRTY=false;CASA_TROCANDO=false;fn()}).catch(function(){CASA_TROCANDO=false;fn()})}
function casaConfere(rel){var novo=rel&&rel.estado==='casado'&&rel.mora?rel.mora:'';if(novo!==casaDono())casaTrocar(novo?{dono:novo,com:rel.com}:null)}
function casaTrocar(c){if(!AUTH||AUTH.local)return;var novo=c&&c.dono?c.dono:'',velho=casaDono();if(novo===velho||CASA_TROCANDO)return;
 var precisa=(novo&&novo!==AUTH.u)||(velho&&velho!==AUTH.u);
 casaAntes(function(){AUTH.casa=novo;AUTH.com=c&&c.com||'';try{lsSet('fz-sess',JSON.stringify(AUTH))}catch(e){}
  if(!precisa){toast(novo?'🏡 '+AUTH.com+' agora mora com você aqui!':'🏠 Cada um na sua fazenda agora.',4500);return}
  CASA_TROCANDO=true;api({act:'carregar',usuario:AUTH.u,token:AUTH.tok}).then(function(j){CASA_TROCANDO=false;if(!j||!j.ok)return;casaSet(j);var st=srvSet(j.save);if(VISIT)endVisit();boot(st||pickSave(j.save));try{lsSet(cacheKey(),j.save||'')}catch(e){}hud();
   toast(casaSou()?'🏡 Bem-vindo(a) à casa de vocês! Agora vocês cuidam juntos da fazenda de '+casaDono()+'.':'🏠 Você voltou para a sua fazenda, do jeito que ela estava.',5000)}).catch(function(){CASA_TROCANDO=false})})}
function casaTrava(quem){if(CASA_RO)return;CASA_RO=true;if(VISIT)endVisit();var o=$('fzCasaB');if(!o){o=document.createElement('div');o.id='fzCasaB';o.className='fz-ov';root.appendChild(o)}
 o.innerHTML='<div class="fz-card mini fz-casab"><div class="fz-casai">🏡💞</div><h3>'+esc(quem)+' está cuidando da fazenda agora</h3><p class="fz-p">Só uma pessoa por vez mexe na fazenda de vocês, para nada se perder. Quando '+esc(quem)+' sair do jogo, toque em <b>Entrar na fazenda</b> (pode levar até 2 minutos).</p><button class="fz-btn" id="fzCasaT">Entrar na fazenda</button><button class="fz-btn ghost" id="fzCasaS">Sair da conta</button></div>';o.classList.add('on');
 $('fzCasaT').onclick=function(){var bt=this;bt.disabled=true;bt.textContent='Conferindo...';relApi({act:'casa_ping',pegar:true},function(j){bt.disabled=false;bt.textContent='Entrar na fazenda';if(!j.ok){toast(j.erro||'Sem conexão.');return}if(j.ocupado){toast(j.ocupado+' ainda está jogando. Tente daqui a pouco!',3500);return}
   CASA_RO=false;o.classList.remove('on');var c=j.casa;AUTH.casa=c&&c.dono||'';try{lsSet('fz-sess',JSON.stringify(AUTH))}catch(e){}CASA_TROCANDO=true;
   api({act:'carregar',usuario:AUTH.u,token:AUTH.tok}).then(function(k){CASA_TROCANDO=false;if(!k||!k.ok)return;if(k.ocupado){casaTrava(k.ocupado);return}casaSet(k);var st=srvSet(k.save);boot(st||pickSave(k.save));try{lsSet(cacheKey(),k.save||'')}catch(e){}hud();toast('🏡 Pronto, a fazenda é sua agora!')}).catch(function(){CASA_TROCANDO=false})})};
 $('fzCasaS').onclick=function(){CASA_RO=false;o.classList.remove('on');logout(true)}}
/* respostas do servidor ao salvar e ao carregar */
function casaResp(j){if(!j)return;if(j.ocupado){casaTrava(j.ocupado);return}if(j.casaMudou||(j.casa!==undefined&&((j.casa&&j.casa.dono)||'')!==casaDono()))casaTrocar(j.casa||null)}
function casaPing(){if(!relOnline()||CASA_RO||CASA_TROCANDO||document.hidden)return;if(!casaDono()&&!(REL.rel&&REL.rel.estado==='casado'))return;
 relApi({act:'casa_ping',pegar:true},function(j){if(!j||!j.ok)return;var novo=j.casa&&j.casa.dono||'';if(novo!==casaDono()){casaTrocar(j.casa);return}if(j.ocupado)casaTrava(j.ocupado)})}
setInterval(casaPing,45000);document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(casaPing,600)});
TUTS.coracao={t:'Namoro e casamento',ic:'x_i_alianca',p:[
 ['💌','Peça em namoro','Visite a fazenda de alguém e toque em 💌 Namorar. A pessoa responde no Perfil, aba 💞 Coração.'],
 ['💍','Casamento e aliança','Namorando, vocês podem se casar. A aliança aparece no perfil e para quem visita a fazenda.'],
 ['🏡','Morar juntos','Casados podem morar juntos e escolhem qual fazenda fica. A outra fica guardada e volta se vocês se separarem.'],
 ['🔒','Um de cada vez','Na fazenda do casal, só uma pessoa por vez mexe, para nada se perder. Cada um mantém visual, título, cupons e energia.'],
 ['🤝','Vizinhos ajudam','Na fazenda dos outros dá só para olhar, regar e tirar pragas. Ninguém colhe nem pega nada seu.']]};
NOVS.unshift(['coracao','x_i_alianca','Namoro e casamento','Peça alguém em namoro, case com aliança no perfil e, se quiserem, morem juntos escolhendo qual fazenda fica.','Visite uma fazenda → 💌 Namorar · Perfil → 💞 Coração'],['vizinhos','','Vizinhos só ajudam','Na fazenda dos outros agora dá só para regar e tirar pragas (mato e passarinho), além de mandar recados. Ninguém colhe nem pega nada seu.','Visitar fazendas']);
NOVV='2026-12-20b';
var _pfActRel=pfAct;pfAct=function(d){if(d.a==='pf_sub'&&d.s==='rel'){PFSUB='rel';renderPanel();setTimeout(function(){tutAbrir('coracao')},300);return}return _pfActRel.apply(this,arguments)};

/* ================= CENA DO NAMORO (só quando o pedido é aceito) ================= */
var CENA=null;
/* cenários: namoro no campo, casamento no salão (posição dos pés e dos dois em pixels do desenho) */
var CENARIOS={campo:{src:'/assets/img/fz/cena/campo.png?v=2',W:160,H:284,pe:262,xs:[69,91],fit:'cover',bg:'#7ac8f8',liso:false},
 casamento:{src:'/assets/img/fz/cena/casamento.png',W:100,H:100,pe:89,xs:[40,60],fit:'contain',bg:'#fbf8ef',liso:false}};
function campoCarrega(G,cb){if(G.ok){cb();return}if(G.im){G.cbs.push(cb);return}G.cbs=[cb];var im=new Image();G.im=im;im.onload=function(){G.ok=true;G.cbs.forEach(function(f){f()})};im.onerror=function(){G.cbs.forEach(function(f){f()})};im.src=G.src}
function vTopo(im){if(im._t!=null)return im._t;try{var d=im.getContext('2d').getImageData(0,0,im.width,im.height).data;for(var y=0;y<im.height;y++)for(var x=0;x<im.width;x++)if(d[(y*im.width+x)*4+3]>40){im._t=y;return y}}catch(e){}im._t=0;return 0}
function cenaAv(av,skin,pre,cb){if(!av){cb();return}avBuild(av,skin||'',pre,cb)}
/* eu = {u,av,skin}, ele = {u,av,skin}; o texto aparece quando os dois se encontram */
function cenaNamoro(o){if(CENA)cenaFecha();var el=document.createElement('div');el.className='fz-cena';el.innerHTML='<canvas></canvas><div class="fz-cenan"><span>'+esc(o.eu.u)+'</span><span>'+esc(o.ele.u)+'</span></div><div class="fz-cenab esc"><p></p><div class="fz-cenabt"></div></div>';root.appendChild(el);
 var G=CENARIOS[o.cena]||CENARIOS.campo;CENA={el:el,cv:el.querySelector('canvas'),o:o,fx:[],cf:[],estado:'chega',G:G};el.style.background=G.bg;
 var falta=3,pronto=function(){if(--falta===0&&CENA){CENA.t0=performance.now();cenaLoop();setTimeout(function(){if(!CENA||CENA.el!==el)return;el.querySelector('.fz-cenab').classList.remove('esc');cenaFesta(o.txt,o.botoes)},2100)}};
 campoCarrega(G,pronto);cenaAv(o.eu.av,o.eu.skin,'cs1_',pronto);cenaAv(o.ele.av,o.ele.skin,'cs2_',pronto)}
function cenaTexto(t,botoes){if(!CENA)return;var b=CENA.el.querySelector('.fz-cenab');b.querySelector('p').innerHTML=t;var bt=b.querySelector('.fz-cenabt');bt.innerHTML='';(botoes||[['Que lindo! ❤️',null]]).forEach(function(x){var e=document.createElement('button');e.className='fz-btn'+(x[2]?' '+x[2]:'');e.textContent=x[0];e.onclick=function(){if(x[1])x[1]();else cenaFecha()};bt.appendChild(e)})}
function cenaFecha(){if(!CENA)return;var c=CENA;CENA=null;c.el.classList.add('sai');setTimeout(function(){c.el.remove()},350)}
function cenaFesta(t,botoes){if(!CENA)return;CENA.estado='festa';cenaTexto(t,botoes);try{SFX.up();beep(988,.08,'triangle',.05);setTimeout(function(){beep(1318,.1,'triangle',.05)},120)}catch(e){}}
function cenaLoop(){if(!CENA)return;requestAnimationFrame(cenaLoop);var C=CENA,cv=C.cv,r=C.el.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);
 var w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}var x=cv.getContext('2d');
 var G=C.G,CENA_X=G.xs,CENA_PE=G.pe,sc=G.fit==='cover'?Math.max(w/G.W,h/G.H):Math.max(1,Math.floor(Math.min(w*.96/G.W,h*.62/G.H))),ox=Math.round((w-G.W*sc)/2),oy=Math.round(G.fit==='cover'?h-G.H*sc:(h-G.H*sc)*.8),t=performance.now(),dt=t-C.t0;
 x.setTransform(1,0,0,1,0,0);x.fillStyle=G.bg;x.fillRect(0,0,w,h);
 if(G.ok){x.imageSmoothingEnabled=G.liso;x.drawImage(G.im,ox,oy,G.W*sc,G.H*sc)}
 x.imageSmoothingEnabled=false;x.setTransform(sc,0,0,sc,ox,oy);
 /* os dois chegam andando pela grama e param um de frente para o outro */
 var ch=Math.min(1,dt/1800),ease=1-Math.pow(1-ch,2),anda=ch<1,gap=(G.fit==='cover'?48:26)*(1-ease);
 [['cs1_',CENA_X[0]-gap,false],['cs2_',CENA_X[1]+gap,true]].forEach(function(p,i){var k=anda?'fw':'fi',nf=anda?6:4,fr=Math.floor(t/(anda?110:260))%nf,im=A[p[0]+k+'_e'+fr]||A[p[0]+'fi_e0'];if(!im)return;
  var bx=Math.round(p[1]),base=vBase(im),y=CENA_PE-base+(anda&&fr%3===1?-1:0);
  x.fillStyle='rgba(40,70,40,.25)';x.beginPath();x.ellipse(bx,CENA_PE,6,1.6,0,0,7);x.fill();
  x.save();x.translate(bx,0);if(p[2])x.scale(-1,1);x.drawImage(im,-im.width/2,y);x.restore();
  /* balão de coração em cima da cabeça */
  if(!anda&&EMOI.complete){var tb=dt-1800-i*180;if(tb>0){var pop=Math.min(1,tb/220),s=pop<1?(.4+.8*pop):1+Math.sin(t/260+i)*.04,hb=CENA_PE-base+vTopo(im)-13+Math.round(Math.sin(t/300+i*1.7)*.8);x.save();x.translate(bx+(p[2]?-1:1),hb);var es=G.fit==='cover'?.8:.65;x.scale(s*es,s*es);x.drawImage(EMOI,EMOK.coracao*20,0,20,20,-10,-10,20,20);x.restore()}}});
 /* coraçõezinhos subindo entre os dois */
 if(!anda&&Math.random()<(C.estado==='festa'?.3:.08))C.fx.push({x:(CENA_X[0]+CENA_X[1])/2+(Math.random()-.5)*(C.estado==='festa'?50:10),y:CENA_PE-27,vy:-(6+Math.random()*8),vx:(Math.random()-.5)*5,a:1,s:Math.random()<.4?2:1});
 C.fx=C.fx.filter(function(p){p.y+=p.vy/60;p.x+=p.vx/60;p.a-=.006;if(p.a<=0)return false;x.globalAlpha=Math.max(0,p.a);x.fillStyle=p.s>1?'#ff6b8a':'#ff9db1';var px=Math.round(p.x),py=Math.round(p.y);x.fillRect(px-1,py,1,1);x.fillRect(px+1,py,1,1);x.fillRect(px-1,py+1,3,1);x.fillRect(px,py+2,1,1);if(p.s>1){x.fillRect(px-2,py,1,1);x.fillRect(px+2,py,1,1)}x.globalAlpha=1;return true});
 /* casamento: pétalas caindo */
 if(G.fit!=='cover'&&!anda){if(C.cf.length<(C.estado==='festa'?60:25)&&Math.random()<.5)C.cf.push({x:Math.random()*G.W,y:-3,vy:8+Math.random()*10,f:Math.random()*6,c:['#f7b6c8','#ffffff','#f2d6e0','#e9a3b8'][Math.floor(Math.random()*4)]});
  C.cf=C.cf.filter(function(p){p.y+=p.vy/60;p.f+=.04;var px=Math.round(p.x+Math.sin(p.f)*2),py=Math.round(p.y);x.fillStyle=p.c;x.fillRect(px,py,1,1);if(Math.sin(p.f*2)>0)x.fillRect(px+1,py,1,1);return p.y<G.H+2})}
 x.setTransform(1,0,0,1,0,0);
 var nm=C.el.querySelector('.fz-cenan');if(nm&&!nm._ok&&!anda){nm._ok=1;var sp=nm.querySelectorAll('span');[0,1].forEach(function(i){sp[i].style.left=((ox+CENA_X[i]*sc+(i?6:-6)*sc)/dpr)+'px';sp[i].style.top=((oy+(CENA_PE+3)*sc)/dpr)+'px'});nm.classList.add('on')}}
function cenaEu(){return{u:(AUTH&&AUTH.u)||'Você',av:S.av||avDefault(),skin:S.skin||''}}
function cenaDe(u,cb){if(VISIT&&VISIT.u===u){cb({u:u,av:VISIT.S.av||avDefault(),skin:VISIT.S.skin||''});return}fetchFarm(u,function(j){var st={};try{st=JSON.parse(j&&j.save||'{}')}catch(e){}cb({u:u,av:st.av||avDefault(),skin:st.skin||''})})}
/* a cena só aparece quando o pedido é aceito: para quem aceitou e para quem pediu */
function cenaJuntos(com,tipo){cenaDe(com,function(ele){cenaNamoro({eu:cenaEu(),ele:ele,cena:tipo==='casamento'?'casamento':'campo',txt:tipo==='casamento'?'💍 Você e <b>'+esc(com)+'</b> se casaram!<small>A aliança já aparece no perfil dos dois.</small>':'❤️ Você e <b>'+esc(com)+'</b> estão namorando!<small>Isso aparece no perfil dos dois.</small>'})})}
relResponde=(function(velho){return function(de,tipo,sim){if(!sim||(tipo!=='namoro'&&tipo!=='casamento'))return velho(de,tipo,sim);
 relApi({act:'rel_responder',de:de,tipo:tipo,aceitar:true},function(j){if(!j.ok){toast(j.erro||'Não deu.',3500);relAtualiza();return}closePanel();closeDlg&&closeDlg();cenaJuntos(de,tipo);REL.rel=j.rel||REL.rel;relAtualiza()})}})(relResponde);
/* quem recebe um pedido ganha uma janelinha para responder (sem cena ainda) */
function relPedidoPop(de,tipo){var tx=tipo==='namoro'?'💌 '+esc(de)+' quer namorar com você!':'💍 '+esc(de)+' quer casar com você!';
 ajPop(tx,[{t:'❤️ Aceitar',v:1},{t:'Recusar',v:2},{t:'Responder depois',v:0}],function(it){if(it.v===1)relResponde(de,tipo,true);else if(it.v===2)relResponde(de,tipo,false)})}
var _ajApCena=ajAplica;ajAplica=function(L){_ajApCena(L);if(VISIT||!L)return;var q=L.filter(function(r){return r.tipo==='rel'});if(!q.length)return;
 setTimeout(function(){q.forEach(function(r,i){var m=String(r.msg||''),de=String(r.de||'');setTimeout(function(){if(CENA)return;
  if(/aceitou namorar/.test(m))cenaJuntos(de,'namoro');else if(/aceitou casar/.test(m))cenaJuntos(de,'casamento');
  else if(/pediu em (namoro|casamento)/.test(m)){var tp=/namoro/.test(m)?'namoro':'casamento';relAtualiza(function(){if(REL.recebidos.some(function(p){return p.de===de&&p.tipo===tp}))relPedidoPop(de,tp)})}},i*400)})},6000)};

/* telescópio limpo: missões recolhidas num botão */
var CMOPEN=false;var _cMisUI0=cMisUI;cMisUI=function(){var el=$('fzCeuMis');if(!el||!CV)return;_cMisUI0();var chips=el.innerHTML,m=ceuM(),pd=ceuPed(),pend=(m&&!m.ok?1:0)+(pd&&!pd.ok?1:0);
 el.innerHTML='<button class="fz-cmbtn" type="button">📜 Missões'+(pend?' <b>'+pend+'</b>':' <b>✓</b>')+'</button><div class="fz-cmlist'+(CMOPEN?' on':'')+'">'+chips+'</div>';
 el.querySelector('.fz-cmbtn').onclick=function(e){e.stopPropagation();CMOPEN=!CMOPEN;var l=el.querySelector('.fz-cmlist');if(l)l.classList.toggle('on',CMOPEN)}};
if(typeof CV!=='undefined'&&CV&&CV.nm<3)CV.nm=20;
/* ---- visita: aviso de carregando e menu limpo embaixo ---- */
var VCARR=0;
function visCarr(u){var o=$('fzVCarr');if(!o){o=document.createElement('div');o.id='fzVCarr';o.className='fz-vcarr';root.appendChild(o)}o.innerHTML='<div class="fz-vcarrc"><i>🏡</i><b>Indo para a fazenda de '+esc(u)+'</b><span class="fz-vdots"><em></em><em></em><em></em></span></div>';o.classList.add('on');clearTimeout(VCARR);VCARR=setTimeout(function(){visCarrFim();toast('A fazenda demorou para responder. Tente de novo.',3500)},20000)}
function visCarrFim(){clearTimeout(VCARR);VCARR=0;var o=$('fzVCarr');if(o)o.classList.remove('on')}
var _svCarr=startVisit;startVisit=function(u){if(VCARR)return;visCarr(u);return _svCarr.apply(this,arguments)};
var _ffCarr=fetchFarm;fetchFarm=function(u,cb){_ffCarr(u,function(j){if(VCARR)visCarrFim();cb(j)})};
var _ajBarraLimpa=ajBarra;ajBarra=function(){var b=$('fzVisit');if(!b||!VISIT||b.querySelector('.fz-ajb'))return;_ajBarraLimpa();var row=b.querySelector('.fz-ajb');if(!row)return;row.style.display='none';
 var sp=b.querySelector('span');if(sp&&!sp.dataset.ok){sp.dataset.ok=1;var lv=(VISIT.S&&VISIT.S.lv)||1;var extra=Array.prototype.slice.call(sp.querySelectorAll('.fz-vtit,.fz-bio')).map(function(e){return e.outerHTML}).join('');sp.className='fz-vplaca';sp.innerHTML='<b>🏡 '+esc(VISIT.u)+'</b><small>nível '+lv+'</small>'+extra}
 var bk=$('fzVisitBack');if(bk){bk.textContent='🏠 Voltar';bk.classList.add('ghost')}
 var aj=document.createElement('button');aj.className='fz-btn';aj.id='fzVisAj';aj.textContent='🤝 Ajudar';b.insertBefore(aj,bk);
 aj.onclick=function(){var it=[];row.querySelectorAll('[data-aj]').forEach(function(x){it.push({t:x.textContent,aj:x.dataset.aj})});ajPop('O que fazer na fazenda de '+esc(VISIT.u)+'?',it,function(c){var x=row.querySelector('[data-aj="'+c.aj+'"]');if(x)x.click()})}};
/* conversas com lugares e coisas (estação, fogueira, garrafa...): ícone no retrato em vez de quadro vazio */
var DLGIC={estacao:function(){var t=xa('trem');if(!t)return null;var w=Math.min(42,t.width),c=document.createElement('canvas');c.width=w;c.height=t.height;c.getContext('2d').drawImage(t,t.width-w,0,w,t.height,0,0,w,t.height);return c},floresta:function(){return xa('pinheiro_v')},garrafa:function(){return xa('c_garrafa')},fogueira:function(){return xa('bonf0')},goblin:function(){return xa('goblin0')||xa('gob0')},sereia:function(){return xa('n_sereia_i0')}};
var _dlgIc=dlg;dlg=function(k,nome,txt,btns){_dlgIc.apply(this,arguments);var o=$('fzDlg');if(!o)return;var pn=o.querySelector('.fz-dlgn');if(pn){var tx_=pn.textContent;if(/^Bem-vind/.test(tx_)&&typeof CNPC!=='undefined'&&CNPC[k]){tx_=CNPC[k].n;pn.textContent=tx_}if(tx_.length>16){var w_=tx_.split(' ');tx_=w_[0]+(w_[1]&&w_[1].length>3?' '+w_[1]:'');pn.textContent=tx_}if(tx_.length>11)pn.classList.add('longo')}var bx=o.querySelector('.fz-dlgi');if(!bx||bx.children.length)return;var f=DLGIC[k],im=null;try{im=f&&f()}catch(e){}
 if(im){var c=document.createElement('canvas');c.width=im.width;c.height=im.height;var x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(im,0,0);var e=document.createElement('img');e.src=c.toDataURL();e.className='fz-dlgico';bx.appendChild(e)}
 else{var d2=o.querySelector('.fz-dlg2');if(d2)d2.classList.add('semrt');var tt=o.querySelector('.fz-dlgt');if(tt&&!tt.querySelector('.fz-dlgnm'))tt.insertAdjacentHTML('afterbegin','<b class="fz-dlgnm">'+esc(String(nome).split(' · ')[0])+'</b>')}};
/* pesca no gelo com a animação de pescar (lançar, esperar e puxar) */
var _xfGelo=xFarmer;xFarmer=function(t,at){if(SCENE==='serra'&&XS&&XS.pesca&&!FISHING&&SER&&SER.furos){var P=XS.pesca,f=SER.furos[P.i]||SER.furos[0],dx=f[0]*TS+8-F.x,dy=f[1]*TS+8-F.y,fd=Math.abs(dx)>Math.abs(dy)?'e':(dy<0?'n':'s');
 FISHING={dir:fd,st:P.st==='fisgou'?'bite':(P.t<1.15?'cast':'wait'),t:P.t*1000,flip:fd==='e'&&dx<0,_gelo:1};try{return _xfGelo(t,at)}finally{FISHING=null}}return _xfGelo(t,at)};
/* selo do clima: depois de protegido mostra o ✓ por alguns segundos e some */
var CLOK_T=0,CLOK_K='';var _clChipSome=clChip;clChip=function(){_clChipSome.apply(this,arguments);var b=$('fzClChip');if(!b)return;var tx=b.textContent||'';if(/✓/.test(tx)){var vk=today()+tx;if(S&&S.clOkV===vk){b.style.display='none';return}if(CLOK_K!==tx){CLOK_K=tx;CLOK_T=Date.now();setTimeout(function(){if(S)S.clOkV=vk;try{clChip()}catch(e){}},4300)}if(Date.now()-CLOK_T>4000){b.style.display='none';if(S)S.clOkV=vk}}else{CLOK_K='';CLOK_T=0}};
setTimeout(function(){try{clChip()}catch(e){}},1500);
/* ---- tela limpa: menu da esquerda num botão só, bicicleta só com o ícone ---- */
(function(){var mn=document.querySelector('.fz-menu');if(!mn||$('fzMenuMain'))return;var b=document.createElement('button');b.className='fz-mb fz-mbmain';b.id='fzMenuMain';b.title='Menu';b.innerHTML='<img alt="" id="fzMenuIc"><span>Menu</span><em id="fzMenuN" style="display:none"></em>';mn.insertBefore(b,mn.firstChild);
 var ics=['m_ship','m_board','m_book','m_chest'],ok=0,im=[];ics.forEach(function(k,i){var e=new Image();e.onload=function(){if(++ok===4){var c=document.createElement('canvas');c.width=32;c.height=32;var x=c.getContext('2d');x.imageSmoothingEnabled=false;im.forEach(function(q,j){x.drawImage(q,(j%2)*16,Math.floor(j/2)*16,16,16)});$('fzMenuIc').src=c.toDataURL()}};e.src='/assets/img/fz/'+k+'.png';im[i]=e});
 b.onclick=function(e){e.stopPropagation();menuAbre(!mn.classList.contains('ab'))};
 mn.addEventListener('click',function(e){var t=e.target.closest('.fz-mb');if(t&&t!==b)setTimeout(function(){menuAbre(false)},60)});
 cv.addEventListener('pointerdown',function(){if(mn.classList.contains('ab')&&!MENUAUTO)menuAbre(false)})})();
var MENUAUTO=false;function menuAbre(on){var mn=document.querySelector('.fz-menu');if(!mn)return;mn.classList.toggle('ab',!!on);if(!on)MENUAUTO=false;try{beep(on?660:520,.03,'triangle',.03)}catch(e){}}
setInterval(function(){var n=0;['fzOrdN','fzMisN','fzPfN'].forEach(function(id){var e=$(id);if(e&&e.style.display!=='none'){var v=parseInt(e.textContent,10);if(v>0)n+=v}});var m=$('fzMenuN');if(m){m.textContent=n;m.style.display=n?'':'none'}
 /* dica apontando para um botão do menu: abre o menu sozinho enquanto ela está na tela */
 var mn=document.querySelector('.fz-menu');if(!mn)return;var alvo=null;try{if(TIPC&&TIPC.tg&&TIPC.tg.el)alvo=document.querySelector(TIPC.tg.el)}catch(e){}
 if(alvo&&alvo.closest('.fz-menu')&&alvo.id!=='fzMenuMain'){if(!mn.classList.contains('ab')){mn.classList.add('ab');MENUAUTO=true}}else if(MENUAUTO){mn.classList.remove('ab');MENUAUTO=false}},600);
var _montBtnIc=montBtn;montBtn=function(){_montBtnIc.apply(this,arguments);var b=$('fzMontB');if(!b)return;var M=S.mont||{},cav=!!M.cavalo,k=cav?'cav_i4':'biq8',im=xa(k),key=k+(MONT?'1':'0');b.title=MONT?'Descer':(cav?'Montar no cavalo':'Pedalar');b.classList.toggle('on',!!MONT);if(!im){b.textContent=cav?'🐴':'🚲';return}if(b._k!==key){b._k=key;var c=document.createElement('canvas');c.width=im.width;c.height=im.height;var x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(im,0,0);b._src=c.toDataURL()}b.innerHTML='<img alt="" src="'+b._src+'">'};
setTimeout(function(){try{montBtn()}catch(e){}},2500);
/* ---- floresta cheia de bichos e fotos para o Diário de campo ---- */
[{k:'cerva',n:'Cerva',d:'Ela anda com os cervos pela floresta',r:30,ic:'x_cerva_w0'},{k:'raposa_branca',n:'Raposa-branca',d:'Rara: às vezes aparece na floresta',r:80,ic:'x_raposab_w0'},{k:'capivara_dourada',n:'Capivara dourada',d:'Raríssima: procure na floresta',r:120,ic:'x_capivarad_w0'},{k:'corvo',n:'Corvo',d:'Pula pelo chão da floresta e voa quando você chega',r:20,ic:'x_corvo_w0'},{k:'sapo_floresta',n:'Sapo azul',d:'Fica na beira dos lagos da floresta',r:25,ic:'x_sapo_w0'},{k:'hipopotamo',n:'Hipopótamo',d:'Raro: às vezes toma banho num lago da floresta',r:100,ic:'x_hipo_w0'}].forEach(function(e){if(!DIAK[e.k]){DIA.push(e);DIAK[e.k]=e}});
var FOTOK={raposa_w:'raposa',raposab_w:'raposa_branca',cervo_w:'cervo',cerva_w:'cerva',capivara_w:'capivara',capivaral_w:'capivara',capivarad_w:'capivara_dourada',corvo_w:'corvo',sapo_w:'sapo_floresta',hipo_w:'hipopotamo',rab:'coelho'},FOTOT=0;
function fotoBicho(k){if(!k||!DIAK[k]||VISIT)return;if(diaReg(k))return;if(Date.now()-FOTOT<1500)return;FOTOT=Date.now();if(S.dia&&S.dia[k]){FOTO=Date.now();try{beep(1400,.03,'square',.03);setTimeout(function(){beep(900,.05,'triangle',.04)},70)}catch(e){}toast('📷 Mais uma foto: '+DIAK[k].n+'. Já está no seu Diário de campo!',2600)}}
var _mataTapFoto=mataTap;mataTap=function(w){for(var i=0;i<MATA.length;i++){var a=MATA[i];if(xHit(a._r,w,3)){fotoBicho(a.k==='raposa'&&a.zz?'raposa_dorme':a.k);return true}}return false};
var _florTapFoto=florTap;florTap=function(w){for(var j=0;j<XS.bichos.length;j++){var b=XS.bichos[j];if(b._r&&w.x>=b._r.x-3&&w.x<b._r.x+b._r.w+3&&w.y>=b._r.y-3&&w.y<b._r.y+b._r.h+3){fotoBicho(FOTOK[b.rab?'rab':b.sp]);break}}return _florTapFoto.apply(this,arguments)};
function florBeira(){for(var k=0;k<200;k++){var x=2+Math.floor(Math.random()*(FLO.W-4)),y=3+Math.floor(Math.random()*(FLO.H-5));if(FLO.agua[y].charAt(x)==='w'||XB[x+','+y])continue;var perto=false;for(var dx=-1;dx<=1;dx++)for(var dy=-1;dy<=1;dy++)if(FLO.agua[y+dy]&&FLO.agua[y+dy].charAt(x+dx)==='w')perto=true;if(perto)return[x,y]}return florLivre()}
var _xeBichos=xEnter;xEnter=function(k){var r=_xeBichos.apply(this,arguments);if(k==='floresta'&&SCENE==='floresta'&&XS&&XS.bichos&&!XS._mais){XS._mais=1;
 var add=function(sp,n,o,beira){for(var i=0;i<n;i++){var q=beira?florBeira():florLivre();if(!q)continue;var b={sp:sp,x:q[0]*TS+8,y:q[1]*TS+10,tx:null,ty:null,w:Math.random()*3,fl:false,mv:false};for(var kk in o)b[kk]=o[kk];XS.bichos.push(b)}};
 add('cervo_w',1,{});add('cerva_w',3,{});add('raposa_w',1,{});add('capivaral_w',2,{});add('corvo_w',4,{voa:1});add('sapo_w',5,{peq:1},true);
 for(var i=0;i<3;i++){var q2=florLivre();if(q2)XS.bichos.push({sp:'rab',x:q2[0]*TS+8,y:q2[1]*TS+10,tx:null,ty:null,w:Math.random()*3,fl:false,mv:false,rab:1})}
 if(Math.random()<.35)add('raposab_w',1,{});if(Math.random()<.2)add('capivarad_w',1,{});if(Math.random()<.3)add('hipo_w',1,{dirR:1},true)}return r};
/* ---- volta da visita nunca trava ---- */
function visSocorro(){var own=VISIT&&VISIT.own;VISIT=null;try{root.classList.remove('fz-visiting');var b=$('fzVisit');if(b)b.style.display='none'}catch(e){}if(own){try{boot(own)}catch(e){S=own}}hud()}
var _evSocorro=endVisit;endVisit=function(){try{return _evSocorro.apply(this,arguments)}catch(e){try{console.error(e)}catch(_){}visSocorro()}};
/* ---- aviso quando o servidor não está guardando o progresso ---- */
var SYNCAV=0;setInterval(function(){if(!AUTH||AUTH.local||!API||VISIT)return;if(SYNCERR&&Date.now()-SYNCAV>8*60000){SYNCAV=Date.now();var m=/grande/i.test(SYNCERR)?'seu progresso ficou grande demais para o servidor':SYNCERR;toast('⚠️ Não consegui salvar no servidor ('+m+'). Seu progresso está guardado neste aparelho e vou tentar de novo.',6000)}},20000);
var _rpNuvem=renderPanel;renderPanel=function(){var r=_rpNuvem.apply(this,arguments);try{if(panel==='conta'&&AUTH&&!AUTH.local&&API){var B=$('fzBody');if(B&&!B.querySelector('.fz-nuvem')){var d=LASTSYNC?new Date(LASTSYNC):null;B.insertAdjacentHTML('beforeend','<p class="fz-p small fz-nuvem">'+(SYNCERR?'⚠️ O servidor não aceitou o último salvamento ('+esc(SYNCERR)+'). Seu progresso está neste aparelho.':d?'☁️ Salvo no servidor hoje às '+d.getHours()+'h'+String(d.getMinutes()).padStart(2,'0')+' · nível '+S.lv:'☁️ Ainda não salvou no servidor nesta sessão.')+'</p>')}}}catch(e){}return r};
/* ---- nuvem: mandar o progresso deste aparelho para o servidor e vigiar o salvamento ---- */
function nuvemEnviar(cb){if(!AUTH||AUTH.local||!API||VISIT||CASA_RO){cb&&cb({ok:false,erro:'Agora não dá para enviar.'});return}if(SAVE_T){clearTimeout(SAVE_T);SAVE_T=0}try{_saveNow0()}catch(e){}
 api({act:'salvar',usuario:AUTH.u,token:AUTH.tok,casa:casaDono(),save:sj(),nivel:S.lv,moedas:S.coins}).then(function(j){j=j||{ok:false};if(j.ok){LASTSYNC=Date.now();SYNCERR='';DIRTY=false;SRV={ok:true,lv:S.lv||1,xp:S.xp||0,last:S.last||0,rq:riq(S)};SRVFAIL=0}else{SYNCERR=j.erro||'erro';if(j.sessao){toast('Sua sessão terminou. Entre de novo para salvar.',4000);logout(true)}}try{casaResp(j)}catch(e){}cb&&cb(j)}).catch(function(){SYNCERR='sem conexão';cb&&cb({ok:false,erro:'Sem conexão com o servidor.'})})}
function nuvemPainel(){if(!AUTH||AUTH.local||!API){toast('Sua conta está só neste aparelho.');return}var o=$('fzNuvem');if(!o){o=document.createElement('div');o.id='fzNuvem';o.className='fz-vcarr';root.appendChild(o)}
 o.innerHTML='<div class="fz-vcarrc fz-nuvc"><i>☁️</i><b>Conferindo o servidor</b><span class="fz-vdots"><em></em><em></em><em></em></span></div>';o.classList.add('on');
 var fecha=function(){o.classList.remove('on')};
 api({act:'carregar',usuario:AUTH.u,token:AUTH.tok}).then(function(j){var sv=null;try{sv=j&&j.ok&&j.save?JSON.parse(j.save):null}catch(e){}var lvS=sv?(sv.lv||1):0,lvL=S.lv||1;
  var txt=lvS?('No servidor: <b>nível '+lvS+'</b><br>Neste aparelho: <b>nível '+lvL+'</b>'):'O servidor ainda não tem progresso desta conta.<br>Neste aparelho: <b>nível '+lvL+'</b>';
  var aviso=lvS>lvL?'<small>⚠️ O servidor tem um nível maior que este aparelho. Enviar vai trocar o progresso do servidor pelo deste aparelho.</small>':'<small>Enviar coloca no servidor o progresso deste aparelho. É ele que aparece para quem visita você e em qualquer outro aparelho.</small>';
  o.innerHTML='<div class="fz-vcarrc fz-nuvc"><i>☁️</i><b>Progresso na nuvem</b><p>'+txt+'</p>'+aviso+'<div class="fz-nuvb"><button class="fz-btn" id="fzNuvOk">☁️ Enviar deste aparelho</button><button class="fz-btn ghost" id="fzNuvX">Fechar</button></div></div>';
  $('fzNuvX').onclick=fecha;$('fzNuvOk').onclick=function(){var bt=this;bt.disabled=true;bt.textContent='Enviando...';nuvemEnviar(function(r){if(r.ok){o.querySelector('p').innerHTML='✓ Pronto! O servidor agora tem o seu <b>nível '+(S.lv||1)+'</b>.';o.querySelector('small').textContent='Quem visitar sua fazenda já vê tudo como está aqui.';bt.remove();SFX.up()}else{bt.disabled=false;bt.textContent='Tentar de novo';o.querySelector('small').textContent='O servidor não aceitou: '+(r.erro||'erro')+'.'}})}}).catch(function(){o.innerHTML='<div class="fz-vcarrc fz-nuvc"><i>☁️</i><b>Sem conexão</b><p>Não consegui falar com o servidor agora. Confira a internet e tente de novo.</p><div class="fz-nuvb"><button class="fz-btn ghost" id="fzNuvX">Fechar</button></div></div>';$('fzNuvX').onclick=fecha})}
/* botão na tela da conta */
var _rpNuvem2=renderPanel;renderPanel=function(){var r=_rpNuvem2.apply(this,arguments);try{if(panel==='conta'&&AUTH&&!AUTH.local&&API){var B=$('fzBody');if(B&&!B.querySelector('#fzNuvBt')){B.insertAdjacentHTML('beforeend','<p style="text-align:center"><button class="fz-btn" id="fzNuvBt">☁️ Enviar meu progresso para o servidor</button></p>');$('fzNuvBt').onclick=function(){closePanel();nuvemPainel()}}}}catch(e){}return r};
/* vigia: se passar alguns minutos sem salvar no servidor, tenta direto; ao abrir o jogo, se este aparelho estiver na frente, envia na hora */
setInterval(function(){if(!AUTH||AUTH.local||!API||VISIT||CASA_RO||CASA_TROCANDO||SYNCING||document.hidden)return;if(DIRTY&&(SRV.ok||SRVFAIL>=2)&&Date.now()-(LASTSYNC||0)>3*60000&&!(SRV.ok&&srvMelhor()))nuvemEnviar()},60000);
setTimeout(function(){if(!AUTH||AUTH.local||!API||VISIT)return;if(SRV.ok&&SRV.lv>0&&((S.lv||1)>(SRV.lv||0)||srvPobre()))nuvemEnviar(function(j){if(j.ok)toast('☁️ Mandamos o progresso deste aparelho para o servidor (nível '+S.lv+').',4000)})},9000);
/* ================= CÂMERA E MURAL DE FOTOS ================= */
var MUR={lista:[],venc:null,hoje:'',publicou:false,ok:false,aba:'hoje'};
function icURL(k){var im=xa(k);if(!im)return'';if(im._u)return im._u;try{var c=document.createElement('canvas');c.width=im.width;c.height=im.height;var x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(im,0,0);im._u=c.toDataURL()}catch(e){im._u=''}return im._u}
function murOnline(){return!!(API&&AUTH&&!AUTH.local)}
function murApi(o,cb){if(!murOnline()){cb({ok:false,erro:'O mural funciona com a conta online.'});return}o.usuario=AUTH.u;o.token=AUTH.tok;api(o).then(function(j){cb(j||{ok:false})}).catch(function(){cb({ok:false,erro:'Sem conexão.'})})}
/* botão de câmera na tela */
function camBtn(){var b=$('fzCamBt');if(!b){b=document.createElement('button');b.id='fzCamBt';b.className='fz-cambt';b.title='Tirar foto';root.appendChild(b);b.onclick=function(e){e.stopPropagation();camTirar()}}var u=icURL('i_camera');if(u&&!b._ok){b._ok=1;b.innerHTML='<img alt="" src="'+u+'">'}else if(!u&&!b._ok)b.textContent='📷'}
(function(){var mn=document.querySelector('.fz-menu');if(!mn||$('fzFotoMb'))return;var b=document.createElement('button');b.className='fz-mb';b.id='fzFotoMb';b.title='Tirar foto';b.innerHTML='<img alt="" id="fzFotoIc"><span>Foto</span>';mn.appendChild(b);b.onclick=function(){mn.classList.remove('ab');setTimeout(camTirar,250)};setTimeout(function(){var u=icURL('i_camera');if(u)$('fzFotoIc').src=u},2500)})();
/* recorta a tela do jogo em retrato 3:4 e gera a foto e a miniatura em JPEG */
function camGera(w,h,qmax,lim){var W=cv.width,H=cv.height,cw=W,ch=Math.round(W*4/3);if(ch>H){ch=H;cw=Math.round(H*3/4)}var sx=Math.round((W-cw)/2),sy=Math.round((H-ch)/2);var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(cv,sx,sy,cw,ch,0,0,w,h);
 var q=qmax,u=c.toDataURL('image/jpeg',q);while(u.length>lim&&q>.3){q-=.08;u=c.toDataURL('image/jpeg',q)}if(u.length>lim){var c2=document.createElement('canvas');c2.width=Math.round(w*.8);c2.height=Math.round(h*.8);c2.getContext('2d').drawImage(c,0,0,c2.width,c2.height);u=c2.toDataURL('image/jpeg',.6)}return u}
function camTirar(){if(ovOn&&ovOn()&&!VISIT){}var fl=document.createElement('div');fl.className='fz-camflash';root.appendChild(fl);setTimeout(function(){fl.remove()},500);try{beep(1800,.025,'square',.04);setTimeout(function(){beep(900,.05,'triangle',.04)},60)}catch(e){}
 requestAnimationFrame(function(){var img,mini;try{img=camGera(360,480,.8,46000);mini=camGera(120,160,.62,10000)}catch(e){toast('Não consegui tirar a foto agora.');return}camPrevia(img,mini)})}
function camAlbum(){try{return JSON.parse(localStorage.getItem('fz-album-'+((AUTH&&AUTH.u)||'eu'))||'[]')}catch(e){return[]}}
function camGuarda(img,mini,leg){var L=camAlbum();L.unshift({d:Date.now(),img:img,mini:mini,leg:leg||''});L=L.slice(0,12);for(var t=0;t<6;t++){try{localStorage.setItem('fz-album-'+((AUTH&&AUTH.u)||'eu'),JSON.stringify(L));return true}catch(e){L.pop()}}return false}
function camPrevia(img,mini){var o=$('fzCamP');if(!o){o=document.createElement('div');o.id='fzCamP';o.className='fz-vcarr';root.appendChild(o)}var pub=murOnline()&&!(MUR.publicou&&MUR.hoje===murHoje());
 o.innerHTML='<div class="fz-vcarrc fz-camc"><b>📷 Sua foto</b><img class="fz-camimg" src="'+img+'" alt=""><input id="fzCamLeg" maxlength="60" placeholder="Escreva uma legenda (opcional)"><div class="fz-nuvb">'+(pub?'<button class="fz-btn" id="fzCamPub">📌 Publicar no mural</button>':'')+'<button class="fz-btn ghost" id="fzCamAlb">💾 Guardar no álbum</button><button class="fz-btn ghost" id="fzCamX">Descartar</button></div><small>'+(murOnline()?(pub?'Cada jogador publica 1 foto por dia. A mais curtida do dia ganha 500 moedas!':'Você já publicou a foto de hoje no mural. Amanhã tem mais!'):'O mural funciona com a conta online.')+'</small></div>';o.classList.add('on');
 var fecha=function(){o.classList.remove('on')};$('fzCamX').onclick=fecha;
 $('fzCamAlb').onclick=function(){if(camGuarda(img,mini,$('fzCamLeg').value))toast('💾 Foto guardada no seu álbum (Mural → Meu álbum).');else toast('Sem espaço no aparelho para guardar a foto.');fecha()};
 var bp=$('fzCamPub');if(bp)bp.onclick=function(){bp.disabled=true;bp.textContent='Publicando...';murApi({act:'foto_publicar',img:img,mini:mini,legenda:$('fzCamLeg').value},function(j){if(!j.ok){bp.disabled=false;bp.textContent='📌 Publicar no mural';toast(j.erro||'Não deu para publicar.',3500);if(/já publicou/.test(j.erro||'')){MUR.publicou=true;MUR.hoje=murHoje();bp.remove();var sm=o.querySelector('small');if(sm)sm.textContent='Você já publicou a foto de hoje no mural. Guarde esta no álbum!'}return}MUR.publicou=true;MUR.hoje=murHoje();camGuarda(img,mini,$('fzCamLeg').value);fecha();SFX.up();toast('📌 Foto publicada no mural! Agora é torcer pelas curtidas.',4000);if(panel==='mural')renderPanel()})}}
function murHoje(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
/* painel do mural */
function murCarrega(cb){murApi({act:'foto_lista'},function(j){if(j.ok){MUR.lista=j.lista||[];MUR.venc=j.vencedor||null;MUR.hoje=j.hoje||murHoje();MUR.publicou=!!j.publicou;MUR.ok=true}cb&&cb(j)})}
function murDia(d){var p=String(d).split('-');return p.length===3?p[2]+'/'+p[1]:d}
function renderMural(){$('fzPTitle').textContent='Mural de fotos';var h='<div class="fz-murtop"><p class="fz-p small" style="text-align:center">📸 Tire uma foto com o botão de câmera e publique <b>1 por dia</b>. Toque em ❤️ para curtir as fotos dos outros. A mais curtida do dia ganha <b>500 moedas</b>!</p><p style="text-align:center"><button class="fz-btn" data-mu="foto">📷 Tirar foto agora</button></p></div>';
 if(!murOnline()){h+='<p class="fz-empty">O mural funciona com a conta online.</p>'}
 else if(!MUR.ok){h+='<p class="fz-empty">Carregando o mural...</p>'}
 else{var hj=MUR.hoje,cor=icURL('i_coracao');
  if(MUR.venc){var v=MUR.venc;h+='<div class="fz-murv"><span class="fz-murcoroa">🏆</span><img src="'+v.mini+'" alt="" data-mu="ver" data-id="'+esc(v.id)+'"><div><b>Vencedora de ontem</b><small>de <b>'+esc(v.u)+'</b> · '+v.n+' curtida'+(v.n>1?'s':'')+'</small>'+(v.leg?'<small>“'+esc(v.leg)+'”</small>':'')+'</div></div>'}
  h+='<div class="fz-tabs"><button data-mu="aba" data-a2="hoje" class="'+(MUR.aba==='hoje'?'on':'')+'">Hoje</button><button data-mu="aba" data-a2="antes" class="'+(MUR.aba==='antes'?'on':'')+'">Dias anteriores</button><button data-mu="aba" data-a2="album" class="'+(MUR.aba==='album'?'on':'')+'">Meu álbum</button></div>';
  if(MUR.aba==='album'){var A_=camAlbum();if(!A_.length)h+='<p class="fz-empty">Seu álbum está vazio. Tire uma foto!</p>';else{h+='<div class="fz-murg">';A_.forEach(function(f,i){var d=new Date(f.d);h+='<div class="fz-murc"><img src="'+f.mini+'" alt="" data-mu="alb" data-i="'+i+'"><small>'+d.getDate()+'/'+(d.getMonth()+1)+(f.leg?' · '+esc(f.leg):'')+'</small></div>'});h+='</div>'}}
  else{var L=MUR.lista.filter(function(f){return MUR.aba==='hoje'?f.dia===hj:f.dia!==hj}).sort(function(a,b){return MUR.aba==='hoje'?(b.n-a.n||b.data-a.data):(b.dia<a.dia?-1:b.dia>a.dia?1:b.n-a.n)});
   if(!L.length)h+='<p class="fz-empty">'+(MUR.aba==='hoje'?'Ninguém publicou hoje ainda. Seja o primeiro!':'Nenhuma foto nos últimos dias.')+'</p>';
   else{h+='<div class="fz-murg">';L.forEach(function(f){var meu=f.u===AUTH.u,pode=f.dia===hj&&!meu;h+='<div class="fz-murc"><img src="'+f.mini+'" alt="" data-mu="ver" data-id="'+esc(f.id)+'"><div class="fz-murl"><b>'+esc(f.u)+'</b>'+(MUR.aba!=='hoje'?'<em>'+murDia(f.dia)+'</em>':'')+'</div>'+(f.leg?'<small>“'+esc(f.leg)+'”</small>':'')+'<div class="fz-murb"><button class="fz-murlike'+(f.eu?' on':'')+'"'+(pode?' data-mu="curtir" data-id="'+esc(f.id)+'"':' disabled')+'>'+(cor?'<img src="'+cor+'" alt="">':'❤️')+'<span>'+f.n+'</span></button>'+(meu?'<button class="fz-murdel" data-mu="apagar" data-id="'+esc(f.id)+'">🗑</button>':'')+'</div></div>'});h+='</div>'}}}
 var B=$('fzBody');B.innerHTML=h;$('fzPCoins').textContent=fmtMoeda(S.coins);B.querySelectorAll('[data-mu]').forEach(function(b){b.onclick=function(){murAcao(b.dataset,b)}});if(murOnline()&&!MUR._carr&&Date.now()-(MUR._t||0)>20000){MUR._carr=1;MUR._t=Date.now();murCarrega(function(){MUR._carr=0;if(panel==='mural'&&$('fzPanel').classList.contains('on'))renderMural()})}}
function murVer(f){var o=$('fzMurV');if(!o){o=document.createElement('div');o.id='fzMurV';o.className='fz-vcarr';root.appendChild(o)}o.innerHTML='<div class="fz-vcarrc fz-camc"><b>'+esc(f.t)+'</b><img class="fz-camimg" src="'+f.src+'" alt=""><small>'+esc(f.s||'')+(f.d?'<br>“'+esc(f.d)+'”':'')+'</small><div class="fz-nuvb"><button class="fz-btn" id="fzMurVX">Fechar</button></div></div>';o.classList.add('on');o.onclick=function(e){if(e.target===o)o.classList.remove('on')};$('fzMurVX').onclick=function(){o.classList.remove('on')}}
function murAcao(d,el){if(d.mu==='foto'){closePanel();setTimeout(camTirar,350);return}
 if(d.mu==='aba'){MUR.aba=d.a2;MUR.ok=true;renderMural();return}
 if(d.mu==='alb'){var f=camAlbum()[+d.i];if(f)murVer({src:f.img,t:'Meu álbum',s:new Date(f.d).toLocaleDateString('pt-BR'),d:f.leg||''});return}
 if(d.mu==='ver'){murApi({act:'foto_ver',id:d.id},function(j){if(!j.ok){toast(j.erro||'Não deu.');return}murVer({src:j.img,t:'Foto de '+j.u,s:murDia(j.dia)+' · '+j.n+' curtida'+(j.n===1?'':'s'),d:j.leg||''})});return}
 if(d.mu==='curtir'){el.disabled=true;murApi({act:'foto_curtir',id:d.id},function(j){el.disabled=false;if(!j.ok){toast(j.erro||'Não deu.');return}MUR.lista.forEach(function(f){if(f.id===d.id){f.n=j.n;f.eu=j.curtiu}});try{beep(j.curtiu?1100:600,.04,'triangle',.04)}catch(e){}renderMural()});return}
 if(d.mu==='apagar'){ajPop('Apagar esta foto do mural?',[{t:'Sim, apagar',ok:1},{t:'Cancelar'}],function(it){if(!it.ok)return;murApi({act:'foto_apagar',id:d.id},function(j){if(!j.ok){toast(j.erro||'Não deu.');return}MUR.lista=MUR.lista.filter(function(f){return f.id!==d.id});MUR.publicou=false;toast('Foto apagada.');renderMural()})});return}}
var _rpMural=renderPanel;renderPanel=function(){if(panel==='mural'){var cc=$('fzClChip');if(cc)cc.style.display='none';renderMural();return}return _rpMural.apply(this,arguments)};
/* botão Mural no menu da esquerda */
(function(){var mn=document.querySelector('.fz-menu');if(!mn||$('fzMural'))return;var b=document.createElement('button');b.className='fz-mb';b.id='fzMural';b.title='Mural de fotos';b.innerHTML='<img alt="" id="fzMuralIc"><span>Mural</span>';mn.appendChild(b);b.onclick=function(){MUR._t=0;openPanel('mural')};setTimeout(function(){var u=icURL('i_coracao');if(u)$('fzMuralIc').src=u},2500)})();
/* prêmio da foto mais curtida */
function murPremio(){if(!murOnline()||VISIT)return;murApi({act:'foto_premio'},function(j){if(!j.ok||!j.premios||!j.premios.length)return;j.premios.forEach(function(p,i){setTimeout(function(){S.coins+=500;gain(20,0);SFX.up();toast('🏆 Sua foto ganhou o mural do dia '+murDia(p.dia)+' com '+p.n+' curtida'+(p.n>1?'s':'')+'! +500 moedas',6000);save();hud()},i*6500)})})}
setTimeout(murPremio,12000);setInterval(murPremio,30*60000);
NOVS.unshift(['mural','x_i_camera','Mural de fotos','Tire fotos com o botão de câmera, publique 1 por dia e curta as fotos dos amigos. A foto mais curtida do dia ganha 500 moedas!','Botão de câmera na tela · Menu → Mural']);NOVV='2026-12-21';

/* barra de ferramentas: com muitas ferramentas, os botões encolhem para caber */
setInterval(function(){var t=document.querySelector('.fz-tools');if(!t)return;var n=0;t.querySelectorAll('.fz-tool').forEach(function(b){if(b.style.display!=='none'&&b.offsetWidth)n++});t.classList.toggle('apertada',n>=8);t.classList.toggle('apertada2',n>=9)},700);
/* constelações maiores, para dar para ver o desenho */
var CK=1.6;
/* patos: na água usam o desenho nadando, na grama sempre o desenho em pé (nada de pato "deitado" na grama ou andando em cima do lago) */
function patoNaAgua(a){var P=PENS.pato,W=P&&P.water;if(!W)return false;var tx=a.x/TS,ty=a.y/TS;return tx>=W.x+.15&&tx<W.x+W.w-.15&&ty>=W.y+.3&&ty<W.y+W.h-.1}
var _aiPato=animIm;animIm=function(a,fr,mv){if(a&&a.k==='pato'&&!a.bb){var v=a.v||0,agua=patoNaAgua(a),im=A['an_pato'+v+(agua?'i':'w')+(agua?fr:(mv?fr:0))];if(im)return im}return _aiPato.apply(this,arguments)};
/* computador: ao começar a jogar, rola a página para o jogo ficar inteiro na tela */
function fzEnquadra(){try{if(window.innerWidth<=700||document.documentElement.classList.contains('fz-imm'))return;var r=root.getBoundingClientRect();if(r.top<70||r.bottom>window.innerHeight+2)root.scrollIntoView({block:'start',behavior:'smooth'})}catch(e){}}
(function(){var go=$('fzSpGo');if(go)go.addEventListener('click',function(){setTimeout(fzEnquadra,400)});var feito=false;root.addEventListener('pointerdown',function(){if(feito)return;feito=true;setTimeout(fzEnquadra,50)},true)})();
/* vagas acumulam: ao ampliar a horta, os espaços antigos de aspersor e espantalho continuam e os novos são somados */
vagas=function(){var sig='acc'+S.size;if(VAGQ&&VAGQ.sig===sig)return VAGQ.L;var L=[],M={},cur=fieldSize();
 function livre(x,y){return!M[x+','+y]&&x>=FIELD.x&&y>=FIELD.y&&x<FIELD.x+cur[0]&&y<FIELD.y+cur[1]}
 for(var s=0;s<=S.size;s++){var sz=SIZES[s],n=VAGN[s]||1,bw=Math.ceil(sz[0]/n),ym=FIELD.y+Math.floor(sz[1]/2);
  for(var b=0;b<n;b++){var x0=FIELD.x+b*bw,x1=Math.min(FIELD.x+sz[0]-1,x0+bw-1);if(x0>x1)break;var c=Math.floor((x0+x1)/2),c2=c+1<=x1?c+1:c-1;
   [[c,'a'],[c2,'e']].forEach(function(q){var x=q[0],y=ym;if(!livre(x,y)){var ok=false;[[0,1],[0,-1],[2,0],[-2,0],[1,1],[-1,1]].some(function(d){if(livre(x+d[0],y+d[1])){x+=d[0];y+=d[1];ok=true;return true}return false});if(!ok)return}var v={x:x,y:y,t:q[1],b:b,x0:x0,x1:x1,sz:s};L.push(v);M[x+','+y]=v})}}
 VAGQ={sig:sig,L:L,M:M};return L};
/* carregando caixote: botões para ir direto ao Armazém ou à Feira, sem precisar do "Ir para" */
function carregaBar(){var b=$('fzCarB');var on=(S.carry!=null||!!S.gcarry)&&SCENE==='fora'&&!VISIT&&!DORME&&!F.swim&&!panel&&!MODE;
 if(!b){if(!on)return;b=document.createElement('div');b.id='fzCarB';b.className='fz-carb';b.innerHTML='<button data-c="arm"><img alt="" id="fzCarI1"><span>Armazém</span></button><button data-c="feira"><img alt="" id="fzCarI2"><span>Feira <em>+15%</em></span></button>';root.appendChild(b);
  b.querySelectorAll('button').forEach(function(x){x.onclick=function(e){e.stopPropagation();F.q=[];F.t=null;QEND=null;FOLLOW=true;if(x.dataset.c==='feira'){cxStTap('feira');float(F.x,F.y-30,null,'Indo para a Feira')}else{var st=['silo','ship','chest'].filter(function(c){return STATIC.some(function(o){return o.c===c})})[0];if(st){cxStTap(st);float(F.x,F.y-30,null,'Indo para o Armazém')}}}});
  try{var u1=ic('silo')||ic('x_silo'),u2=ic('x_feira')||ic('x_banca');if(u1)$('fzCarI1').src=u1;else $('fzCarI1').remove();if(u2)$('fzCarI2').src=u2;else $('fzCarI2').remove()}catch(e){}}
 b.style.display=on?'':'none'}
setInterval(function(){try{carregaBar()}catch(e){}},400);
/* avisos pequenos (caixotes para pegar etc.) ficam empilhados à direita, embaixo do aviso do clima */
function avisosPilha(){var P=$('fzAvisos');if(!P){P=document.createElement('div');P.id='fzAvisos';P.className='fz-avisos';root.appendChild(P)}var tp_=$('fzTip');P.style.display=(panel||(typeof ovOn==='function'&&ovOn())||MODE||VISIT||(tp_&&tp_.style.display!=='none'&&tp_.offsetWidth))?'none':'';['fzClChip','fzCx'].forEach(function(id){var e=$(id);if(e&&e.parentElement!==P)P.appendChild(e)})}
setInterval(function(){try{avisosPilha()}catch(e){}},300);
/* ===== ícones pixelados no lugar dos emojis do navegador (folha /assets/img/fz/ui/icones.png, feita no Pixelwright) ===== */
var PXI={"✅":2,"⯪":1,"⭐":0,"🌟":0,"✨":3,"✦":3,"❤":4,"♥":4,"💕":4,"💗":4,"💖":4,"💞":5,"💔":6,"💌":7,"✉":8,"📧":8,"📩":8,"🎁":9,"💍":10,"🏡":11,"🏠":11,"🏘":11,"🏚":12,"📷":13,"📸":13,"🎥":13,"📖":14,"📚":14,"📜":15,"📰":16,"🔧":17,"⚒":17,"🛠":17,"🔨":17,"💧":18,"☁":19,"☀":20,"🌞":20,"⛅":21,"🌤":21,"🌥":21,"🌧":22,"☔":22,"⛈":23,"🌩":23,"❄":24,"⛄":25,"☃":25,"🌫":26,"🌬":27,"🍃":27,"💨":27,"🔥":28,"🌙":29,"🌑":29,"🌒":29,"🌓":29,"🌔":29,"🌕":29,"🌖":29,"🌗":29,"🌘":29,"☄":30,"🌠":30,"⚡":31,"💰":32,"💸":32,"💵":32,"🪙":32,"🧺":33,"📦":34,"📌":35,"📍":35,"⚠":36,"💡":37,"🔒":38,"🔐":38,"🔍":39,"🔎":39,"❓":40,"❔":40,"🎯":41,"🕹":41,"🏅":42,"🎖":42,"🥉":42,"🥈":42,"🏆":43,"🥇":43,"🤝":44,"💬":45,"🗨":45,"🗑":46,"💾":47,"🕐":48,"⏰":48,"⏳":48,"⌛":48,"🎉":49,"🎊":49,"😊":50,"🙂":50,"😀":50,"👋":50,"🙏":50,"💪":50,"👍":50,"😄":50,"🧪":51,"⚗":51,"☕":51,"🎨":52,"🧾":53,"📋":53,"📝":53,"🏷":54,"🔴":55,"⭕":55,"🧭":56,"🐾":57,"⛺":58,"🌱":59,"🌿":59,"🥬":59,"🌲":60,"🎄":60,"🎋":60,"🌳":60,"🍂":61,"🍁":61,"🥀":61,"🌊":62,"🏖":62,"🪐":63,"🌰":63,"🚌":64,"🚂":65,"🚆":65,"🔭":66,"🚲":67,"🐴":68,"🐎":68,"🐔":69,"🐓":69,"🦋":70,"🐛":71,"🎣":72,"⛏":73,"🪓":74,"⚔":75,"🛡":75,"🗡":75,"🛒":76,"🚪":77,"🏔":78,"⛰":78,"🐧":79,"🥕":"it:cenoura","🌻":"it:girassol","🪵":"it:madeira","🍳":"it:ovo","🫙":"it:geleia"},PXIK=Object.keys(PXI).sort(function(a,b){return b.length-a.length}),PXIRE=new RegExp('('+PXIK.map(function(k){return k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|')+')|[\uFE0F\u200D]','gu');
function pxiHTML(i){return '<i class="pxi" style="--c:'+(i%8)+';--r:'+Math.floor(i/8)+'"></i>'}
var PXIMG=new Image();PXIMG.src='/assets/img/fz/ui/icones.png?v=4';
function pxiEl(v){var e;if(typeof v==='string'&&v.indexOf('it:')===0){var it=ITEMS[v.slice(3)],u=it?ic(it.ic):'';e=document.createElement('img');e.className='pxi pxi-it';e.alt='';if(u)e.src=u;return e}e=document.createElement('i');e.className='pxi';e.style.setProperty('--c',v%8);e.style.setProperty('--r',Math.floor(v/8));return e}
function pxiTexto(n){var t=n.nodeValue;if(!t||!PXIRE.test(t)){PXIRE.lastIndex=0;return}PXIRE.lastIndex=0;var f=document.createDocumentFragment(),last=0,m;while((m=PXIRE.exec(t))){if(m.index>last)f.appendChild(document.createTextNode(t.slice(last,m.index)));if(m[1])f.appendChild(pxiEl(PXI[m[1]]));last=PXIRE.lastIndex}if(last<t.length)f.appendChild(document.createTextNode(t.slice(last)));if(n.parentNode)n.parentNode.replaceChild(f,n)}
function pxiVarre(el){if(!el)return;if(el.nodeType===3){pxiTexto(el);return}if(el.nodeType!==1||el.tagName==='SCRIPT'||el.tagName==='STYLE'||el.tagName==='TEXTAREA')return;var tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null),L=[],n;while((n=tw.nextNode()))L.push(n);L.forEach(pxiTexto)}
try{pxiVarre(root);new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='characterData')pxiTexto(m.target);else m.addedNodes.forEach(pxiVarre)})}).observe(root,{childList:true,subtree:true,characterData:true})}catch(e){}
/* no canvas: o emoji vira o ícone pixelado desenhado no lugar */
(function(){var P=CanvasRenderingContext2D.prototype;if(P._pxi)return;P._pxi=1;var fT=P.fillText,sT=P.strokeText,mT=P.measureText;
 function partes(t){var L=[],last=0,m;PXIRE.lastIndex=0;while((m=PXIRE.exec(t))){if(m.index>last)L.push(t.slice(last,m.index));if(m[1])L.push({v:PXI[m[1]]});last=PXIRE.lastIndex}if(last<t.length)L.push(t.slice(last));return L}
 function tam(c){var m=String(c.font).match(/(\d+(?:\.\d+)?)px/);return m?+m[1]:16}
 function larg(c,L,sz){var w=0;L.forEach(function(p){w+=typeof p==='string'?mT.call(c,p).width:sz*1.15});return w}
 function desenha(c,fn,t,x,y,mw){t=String(t);PXIRE.lastIndex=0;if(!PXIRE.test(t)){PXIRE.lastIndex=0;return fn.call(c,t,x,y,mw)}var L=partes(t),sz=tam(c),W=larg(c,L,sz),al=c.textAlign,bl=c.textBaseline,x0=al==='center'?x-W/2:(al==='right'||al==='end')?x-W:x;c.save();c.textAlign='left';
  L.forEach(function(p){if(typeof p==='string'){fn.call(c,p,x0,y);x0+=mT.call(c,p).width}else{var im=null,sx=0,sy=0,sw=16,sh=16;if(typeof p.v==='string'){var it=ITEMS[p.v.slice(3)];im=it?aget(it.ic):null;if(im){sw=im.width;sh=im.height}}else{im=PXIMG;sx=(p.v%8)*16;sy=Math.floor(p.v/8)*16}var yy=bl==='middle'?y-sz/2:bl==='top'||bl==='hanging'?y:bl==='bottom'?y-sz:y-sz*.82;if(im&&(im.complete===undefined||im.complete)){var sm=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;try{c.drawImage(im,sx,sy,sw,sh,Math.round(x0),Math.round(yy),Math.round(sz),Math.round(sz))}catch(e){}c.imageSmoothingEnabled=sm}x0+=sz*1.15}});c.restore()}
 P.fillText=function(t,x,y,mw){return desenha(this,fT,t,x,y,mw)};P.strokeText=function(t,x,y,mw){PXIRE.lastIndex=0;if(PXIRE.test(String(t))){PXIRE.lastIndex=0;return}PXIRE.lastIndex=0;return sT.call(this,t,x,y,mw)};
 P.measureText=function(t){t=String(t);PXIRE.lastIndex=0;if(!PXIRE.test(t)){PXIRE.lastIndex=0;return mT.call(this,t)}var L=partes(t),sz=tam(this),r=mT.call(this,L.filter(function(p){return typeof p==='string'}).join(''));return{width:larg(this,L,sz),actualBoundingBoxAscent:r.actualBoundingBoxAscent,actualBoundingBoxDescent:r.actualBoundingBoxDescent,actualBoundingBoxLeft:r.actualBoundingBoxLeft,actualBoundingBoxRight:r.actualBoundingBoxRight}}})();
/* números grandes: moedas viram "1,25 mi" a partir de 1 milhão, e todo contador encolhe a fonte (16 → 12 → 8) para caber na moldura */
function fmtMoeda(n){n=Math.floor(+n||0);var a=Math.abs(n),f=function(v,u){var t=(v>=100?Math.floor(v):v>=10?Math.floor(v*10)/10:Math.floor(v*100)/100).toString().replace('.',',');return t+' '+u};if(a>=1e9)return f(n/1e9,'bi');if(a>=1e6)return f(n/1e6,'mi');return n.toLocaleString('pt-BR')}
var CABE_SEL='#fzCoins,.fz-cn,#fzPCoins,.fz-pc span,.fz-en b,.fz-adn,#fzAspN,.fz-tool b,.fz-badge,.fz-mb b,#fzXpT,.fz-dt,.fz-tm,#fzLv';
function fzCabe(el){if(!el||!el.offsetWidth)return;var cx=el.closest('.fz-cn,.fz-pc,.fz-tool,.fz-mb,.fz-dt,.fz-tm')||el;el.style.fontSize='';var tam=[16,12,8],fs=parseFloat(getComputedStyle(el).fontSize)||16,i=0;
 var sobra=function(){return cx.scrollWidth>cx.clientWidth+1||el.scrollWidth>el.clientWidth+1};while(sobra()&&i<tam.length){if(tam[i]<fs){el.style.fontSize=tam[i]+'px';fs=tam[i]}i++}}
function fzCabeTudo(){try{document.querySelectorAll(CABE_SEL).forEach(function(e){if(root.contains(e))fzCabe(e)})}catch(e){}}
setInterval(fzCabeTudo,1500);
/* ovo fica parado onde caiu; pato só bota na grama (fora da lagoa) */
function ovoTerra(a,x,y){if(a.k!=='pato')return[x,y];var P=PENS.pato,W=P&&P.water;if(!W)return[x,y];var tx=x/TS,ty=y/TS;if(tx<W.x-.3||tx>W.x+W.w+.3||ty<W.y-.3||ty>W.y+W.h+.3)return[x,y];
 var c=[[(W.x-.6)*TS,y],[(W.x+W.w+.6)*TS,y],[x,(W.y-.5)*TS],[x,(W.y+W.h+.7)*TS]],m=Math.min(P.x+.5,W.x-.6),best=null,bd=1e9;
 c.forEach(function(p){var px=p[0]/TS,py=p[1]/TS;if(px<P.x+.4||px>P.x+P.w-.4||py<P.y+.4||py>P.y+P.h-.3)return;var d=Math.abs(p[0]-x)+Math.abs(p[1]-y);if(d<bd){bd=d;best=p}});return best||[(P.x+.8)*TS,(P.y+P.h-.6)*TS]}
var _aiOvo=animIm;animIm=function(a,fr,mv){if(a&&(a.k==='galinha'||a.k==='pato')){var pronto=!a.bb&&a.r&&now()>=a.r;if(!pronto){a.ex=a.ey=null}else{if(a.ex==null&&a._ex!=null){var p=ovoTerra(a,a._ex,a._ey);a.ex=Math.round(p[0]);a.ey=Math.round(p[1])}if(a.ex!=null){a._ex=a.ex;a._ey=a.ey}}}return _aiOvo.apply(this,arguments)};
/* vagas da horta em grade arrumada: pares aspersor + espantalho a cada 4 colunas e 3 linhas; a grade cresce junto com a horta sem mudar as antigas de lugar */
vagas=function(){var cur=fieldSize(),sig='grd'+cur[0]+'x'+cur[1];if(VAGQ&&VAGQ.sig===sig)return VAGQ.L;var L=[],M={},b=0;
 for(var ry=1,k=0;ry<cur[1];ry+=3,k++)for(var cx=1;cx+1<cur[0];cx+=4){var x=FIELD.x+cx,y=FIELD.y+ry,ta=k%2?'e':'a',tb=k%2?'a':'e';
  [[x,ta],[x+1,tb]].forEach(function(q){var v={x:q[0],y:y,t:q[1],b:b,x0:Math.max(FIELD.x,x-3),x1:Math.min(FIELD.x+cur[0]-1,x+4)};L.push(v);M[v.x+','+v.y]=v});b++}
 VAGQ={sig:sig,L:L,M:M};return L};
/* sprites novos (Pixelwright): lanterna de minerador, castiçal de velas e trem */
(function(){var im=new Image();im.onload=function(){function cut(x){var c=document.createElement('canvas');c.width=16;c.height=16;c.getContext('2d').drawImage(im,x,0,16,16,0,0,16,16);return c}
 SP.i_lanterna=cut(0);A.ci130=cut(16);SP.i_trem=cut(32);delete ICON.i_lanterna;delete ICON.ci130;try{if($('fzPanel')&&$('fzPanel').classList.contains('on'))renderPanel()}catch(e){}};im.src=asrc('/assets/img/fz/ui/itens.png?v=1')})();
DLGIC.estacao=function(){var t=SP.i_trem;if(!t)return null;var c=document.createElement('canvas');c.width=32;c.height=32;var x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(t,0,0,32,32);return c};
/* montado no cavalo: sentado na sela (pernas escondidas no lombo), não em pé em cima dele */
function montRider(at,fs,moy){if(MONT!=='cavalo'){at(fs,F.x,F.y+7-moy,F.flip);return}var by=F.y+5,cut=by-7;X.save();X.beginPath();X.rect(F.x-40,by-80,80,cut-(by-80));X.clip();at(fs,F.x,by,F.flip);X.restore()}
/* ================= TRANSPORTE: de qualquer lugar dá para ir a qualquer outro pelo trem ou pelo ônibus ================= */
var TDEST={fazenda:['Fazenda',0,'🏠'],cidade:['Vila',10,'🏚'],floresta:['Floresta',10,'🌲'],praia:['Praia',15,'🏖️'],serra:['Serra',30,'🏔️']};
function transporte(v){var aqui=SCENE==='fora'?'fazenda':SCENE,L=v==='trem'?['fazenda','cidade','praia','serra']:['fazenda','cidade','floresta'],op=[];
 L.forEach(function(d){if(d===aqui)return;var D=TDEST[d],pr=d==='fazenda'?0:D[1];op.push([D[2]+' '+(v==='trem'?'Trem':'Ônibus')+' para '+(d==='cidade'?'a vila':d==='fazenda'?'a fazenda':d==='floresta'?'a floresta':d==='praia'?'a praia':'a serra')+(pr?' · '+pr+' moedas':' · grátis'),function(){viajarPara(v,d,pr)}])});
 op.push(['Ficar mais um pouco',null]);dlg('estacao',v==='trem'?'Estação de trem':'Ônibus Minas Frutt','Para onde vamos?',op)}
function viajarPara(v,d,pr){if(d==='serra'&&S.lv<5){toast('A serra libera no nível 5.');return}if(d==='fazenda'){if(SCENE==='fora')return;xExit();return}viagem(v,d,pr)}
/* chegando de uma cena em outra: guarda a fazenda antes de entrar na próxima */
var _xeTr=xEnter;xEnter=function(k){if(XSC[SCENE]&&SCENE!==k&&k!=='mina'){try{xExit(true)}catch(e){}}return _xeTr.apply(this,arguments)};
tremDlg=function(){transporte('trem')};
/* barra de baixo das cenas: só na mina (lá não tem ônibus nem trem) */
var _xHudTr=xHud;xHud=function(){_xHudTr.apply(this,arguments);var b=$('fzXBar');if(b&&SCENE!=='mina')b.style.display='none'};
/* o menu principal continua disponível fora da fazenda (mochila, armazém...) */
/* trem parado na praia, em cima, com trilho */
function praiaTrem(){var P=FZ_M.praia;if(!XS.trem)XS.trem={x:P[0]-14,y:1};return XS.trem}
var _xeoTr=xExtraObjs;xExtraObjs=function(objs,t,at){_xeoTr.apply(this,arguments);if(SCENE!=='praia'||!XS)return;var tr=xa('trem'),T=praiaTrem(),P=FZ_M.praia;
 objs.push({b:TS*1.2,f:function(){var yb=(T.y+1)*TS,W_=P[0]*TS;X.fillStyle='#8a7a68';X.fillRect(0,yb-14,W_,16);X.fillStyle='#a89880';for(var x=0;x<W_;x+=5)X.fillRect(x+(x*7)%3,yb-13+((x*3)%4),2,1);for(x=0;x<W_;x+=10){X.fillStyle='#5a3a22';X.fillRect(x,yb-12,6,13);X.fillStyle='#7a5232';X.fillRect(x,yb-12,6,2)}X.fillStyle='#5a606e';X.fillRect(0,yb-10,W_,3);X.fillRect(0,yb-4,W_,3);X.fillStyle='#d4dae4';X.fillRect(0,yb-10,W_,1);X.fillRect(0,yb-4,W_,1)}});
 if(tr)objs.push({b:(T.y+1)*TS+1,f:function(){T._r=at(tr,(T.x+tr.width/TS/2)*TS,(T.y+1)*TS-3+(vBase?tr.height-vBase(tr):0));xNome('Estação de trem',(T.x+tr.width/TS/2)*TS,T._r.y+4)}})};
var _xtTr=xTap;xTap=function(w){if(SCENE==='praia'&&XS&&XS.trem&&XS.trem._r){var r=XS.trem._r;if(w.x>=r.x&&w.x<r.x+r.w&&w.y>=r.y-4&&w.y<r.y+r.h+10){enqueue(XS.trem.x+4,2,function(){transporte('trem')},8,8);return true}}
 if(SCENE==='serra'&&XS&&XS.trem&&XS.trem._r){var r2=XS.trem._r;if(w.x>=r2.x&&w.x<r2.x+r2.w&&w.y>=r2.y&&w.y<r2.y+r2.h){enqueue(SER.ponto[0],SER.ponto[1],function(){transporte('trem')},8,8);return true}}
 if(SCENE==='floresta'&&XS&&XS.bus&&XS.bus._r){var B=XS.bus,r3=B._r;if(w.x>=r3.x&&w.x<r3.x+r3.w&&w.y>=r3.y&&w.y<r3.y+r3.h){enqueue(B.x-1,B.y,function(){transporte('onibus')},8,8);return true}}
 if(SCENE==='cidade'){var tx=Math.floor(w.x/TS),ty=Math.floor(w.y/TS);if(tx<=3&&ty>=19&&ty<=23){enqueue(2,21,function(){transporte('onibus')},8,10);return true}}
 return _xtTr.apply(this,arguments)};
/* Minas Frutt Atacado e Hortifruti Carinho da Terra com as cores e as placas da marca (verde, lima, laranja e amarelo) */
(function(){var bg=XBG.cidade;if(!bg||!CID)return;var b=CID.bld.filter(function(q){return q.id==='minas'})[0],h=CID.bld.filter(function(q){return q.id==='horti'})[0];if(!b||!h)return;
 var L=[[45,74,30],[67,109,51],[92,122,54],[168,205,56],[214,236,122]],G=[[45,74,30],[67,109,51],[92,122,54],[130,168,58]],OR=[[110,40,4],[150,58,6],[190,76,4],[222,92,1],[240,128,32]];
 function pinta(x,R,teto){var d=x.getImageData(R[0],R[1],R[2],R[3]),p=d.data;
  for(var i=0;i<p.length;i+=4){if(p[i+3]<10)continue;var r=p[i],g=p[i+1],bl=p[i+2],lum=(r*.3+g*.59+bl*.11)/255,yy=(i/4/R[2])|0,xx=(i/4)%R[2],cc=null;
   if(bl>r+35&&g>r+35&&r<70)cc=L[Math.max(2,Math.min(4,1+Math.floor(lum*4.5)))];/* parede azul-piscina vira lima */
   else if(teto(xx,yy)&&r>g+18&&g>=bl-6&&r>70)cc=(teto===tMF?G[Math.min(3,Math.floor(lum*6))]:OR[Math.min(4,Math.floor(lum*7))]);/* telhado marrom: verde no Atacado, laranja no Hortifruti */
   if(cc){p[i]=cc[0];p[i+1]=cc[1];p[i+2]=cc[2]}}
  x.putImageData(d,R[0],R[1])}
 function tMF(xx,yy){return yy<b.px[3]*.62&&xx<b.px[2]*.95}
 function tCT(xx,yy){return (xx<110&&yy<55)||(xx>=108&&yy>=30&&yy<62)}
 function vai(){if(!bg.naturalWidth)return;var pl=new Image(),pc=new Image(),n=0;function ok(){if(++n<2)return;var c=document.createElement('canvas');c.width=bg.naturalWidth;c.height=bg.naturalHeight;var x=c.getContext('2d');x.drawImage(bg,0,0);
  pinta(x,b.px,tMF);pinta(x,h.px,tCT);x.imageSmoothingEnabled=false;var R=b.px;x.drawImage(pl,Math.round(R[0]+R[2]/2-pl.width/2),Math.round(R[1]+R[3]*.36));
  x.drawImage(pc,h.px[0]+55-pc.width/2|0,h.px[1]+24);c.complete=true;XBG.cidade=c;BAIRRO_OK=false;try{bairroMonta()}catch(e){}}
  pl.onload=ok;pc.onload=ok;pl.src=asrc('/assets/img/fz/ui/placa_mf.png?v=1');pc.src=asrc('/assets/img/fz/ui/placa_ct.png?v=1')}
 if(bg.complete&&bg.naturalWidth)vai();else bg.addEventListener('load',vai)})();
/* ================= VILA: moradores dentro das casas e lojas, telhados e postes respeitados, lojas por dentro ================= */
cidAberta=(function(o){return function(id){var h=gHr();if(id==='horti')return h>=6&&h<20;if(id==='minas')return h>=7&&h<20;return o(id)}})(cidAberta);
LOJAH.horti='das 6h às 20h';LOJAH.minas='das 7h às 20h';
/* só uns poucos passeiam pela praça e pela rua; o resto fica em casa ou no trabalho */
var _crV=cidRotina;cidRotina=function(k,h){var a=_crV(k,h);if((a==='praca'||a==='ronda')&&hshS('pas'+k)%3!==0)a=CNPC[k].r[0][1];return a};
function cidPredio(a){return a&&a!=='praca'&&a!=='ronda'&&a!=='ponto'}
var _csV=cidStep;cidStep=function(dt){_csV.apply(this,arguments);XS.npc.forEach(function(n){if(!n.mv&&cidPredio(n.alvo))n.dentro=true;else if(n.mv)n.dentro=false})};
var _cmV=cidMonta;cidMonta=function(){_cmV.apply(this,arguments);
 /* telhados e paredes inteiros bloqueados (não só o chão do prédio) */
 CID.bld.forEach(function(b){var P=b.px;if(!P)return;var x0=Math.floor(P[0]/TS),x1=Math.floor((P[0]+P[2]-1)/TS),y0=Math.floor(P[1]/TS),y1=b.r[1]+b.r[3]-1;for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++)if(!(x===b.porta[0]&&y===b.porta[1]))XB[x+','+y]=1});
 /* postes, árvores e enfeites: ninguém fica atrás deles (parecia em cima) */
 CID.postes.forEach(function(p){XB[p[0]+','+(p[1]-1)]=1});CID.arv.forEach(function(a){XB[a[0]+','+(a[1]-1)]=1;XB[a[0]+','+(a[1]-2)]=1});if(typeof BAIRROARV!=='undefined')BAIRROARV.forEach(function(a){for(var i=0;i<(a[2]===5?2:3);i++)XB[a[0]+','+(a[1]-i)]=1});
 /* mural de recados: não dá mais para andar por cima da placa */
 var M=CID.mural;if(M)for(var dx=-1;dx<=1;dx++){XB[(M[0]+dx)+','+M[1]]=1;XB[(M[0]+dx)+','+(M[1]-1)]=1}
 XS.npc.forEach(function(n){var tx=Math.floor(n.x/TS),ty=Math.floor((n.y-4)/TS);if(XB[tx+','+ty]){var pt=cidPonto(n,n.alvo);n.x=n.tx=pt[0]*TS+8;n.y=n.ty=pt[1]*TS+12;n.path=[]}if(cidPredio(n.alvo))n.dentro=true})};
/* mural: toque na placa (agora bloqueada) continua abrindo a história */
var _ctMur=cidTap;cidTap=function(w){var M=CID.mural,tx=Math.floor(w.x/TS),ty=Math.floor(w.y/TS);if(M&&Math.abs(tx-M[0])<=1&&(ty===M[1]||ty===M[1]-1)){enqueue(M[0],M[1]+1,historia,8,8);return true}return _ctMur.apply(this,arguments)};
/* ---------- lojas por dentro: Hortifruti e Minas Frutt Atacado, com o vendedor no balcão ---------- */
var DENTRO=null;
function lojaDentro(id){var b=CID.bld.filter(function(q){return q.id===id})[0];if(!b)return;var vend=Object.keys(CNPC).filter(function(k){return CNPC[k].loja===id})[0]||(id==='minas'?'luis':'brenda');
 var o=$('fzDentro');if(!o){o=document.createElement('div');o.id='fzDentro';o.className='fz-dentro';root.appendChild(o)}
 var mf=id==='minas';o.innerHTML='<div class="fz-dcx"><b class="fz-dtt">'+esc(b.n)+'</b><canvas width="192" height="120"></canvas><div class="fz-dbt">'+(mf?'<button class="fz-btn" data-d="v">Vender colheita</button>':'<button class="fz-btn" data-d="c">Comprar sementes</button>')+'<button class="fz-btn ghost" data-d="s">Sair da loja</button></div></div>';o.classList.add('on');
 o.onclick=function(e){var t=e.target.closest('[data-d]');if(!t)return;var d=t.dataset.d;if(d==='s'){fechaDentro();return}fechaDentro();_clDentro(id)};
 DENTRO={id:id,k:vend,c:o.querySelector('canvas'),t0:performance.now()};requestAnimationFrame(dentroDraw)}
function fechaDentro(){var o=$('fzDentro');if(o)o.classList.remove('on');DENTRO=null}
function dentroDraw(){if(!DENTRO)return;var D=DENTRO,c=D.c,x=c.getContext('2d'),t=performance.now()-D.t0,mf=D.id==='minas',W=192,H=120;x.imageSmoothingEnabled=false;
 /* parede e rodapé nas cores da marca */
 var pa=mf?['#5c7a36','#436d33','#a8cd38']:['#f2e5db','#de5c01','#f9c719'];x.fillStyle=pa[0];x.fillRect(0,0,W,62);for(var i=0;i<W;i+=12){x.fillStyle=pa[1];x.fillRect(i,0,1,62)}x.fillStyle=pa[2];x.fillRect(0,56,W,3);x.fillStyle='#3b2412';x.fillRect(0,59,W,3);
 /* piso de tábuas */
 for(var y=62;y<H;y+=6){x.fillStyle=((y/6)&1)?'#a8763f':'#9a6a3a';x.fillRect(0,y,W,6);x.fillStyle='#6b4220';x.fillRect(0,y+5,W,1);for(var k=((y/6)&1)*24;k<W;k+=48)x.fillRect(k,y,1,5)}
 /* prateleiras com caixas de produtos */
 var prod=mf?['laranja','maca','banana','tomate','abobora','melancia','milho','cenoura']:['morango','cenoura','tomate','batata','repolho','milho','pimentao','abobora'];
 [[8,14],[8,36]].forEach(function(r,ri){x.fillStyle='#6b4220';x.fillRect(r[0],r[1]+14,176,3);x.fillStyle='#3b2412';x.fillRect(r[0],r[1]+17,176,1);for(var j=0;j<8;j++){if(ri===0&&(j===3||j===4||(!mf&&(j===2||j===5))))continue;var px=r[0]+4+j*22,it=ITEMS[prod[(j+ri*3)%prod.length]],im=it&&aget(it.ic);x.fillStyle='#8a4f24';x.fillRect(px,r[1]+6,18,8);x.fillStyle='#c07c3c';x.fillRect(px,r[1]+6,18,1);if(im)x.drawImage(im,px+1,r[1]-4,16,16)}});
 /* placa da marca na parede */
 if(!D.pl){D.pl=new Image();D.pl.src=asrc(mf?'/assets/img/fz/ui/placa_mf.png?v=1':'/assets/img/fz/ui/placa_ct.png?v=1')}if(D.pl.complete&&D.pl.naturalWidth)x.drawImage(D.pl,96-D.pl.width/2|0,mf?4:2);
 /* vendedor atrás do balcão */
 var im=xaf('p_'+D.k+'_i',Math.floor(t/260)%4);if(im)x.drawImage(im,Math.round(96-im.width),Math.round(100-im.height*2),im.width*2,im.height*2);
 x.fillStyle='#3b2412';x.fillRect(46,86,100,22);x.fillStyle='#8a4f24';x.fillRect(47,87,98,20);x.fillStyle='#c07c3c';x.fillRect(47,87,98,3);x.fillStyle='#6b4220';for(var q=58;q<146;q+=14)x.fillRect(q,91,1,15);
 x.fillStyle='rgba(0,0,0,.25)';x.fillRect(46,108,100,2);
 requestAnimationFrame(dentroDraw)}
var _clDentro=cidLoja;cidLoja=function(id){if((id==='horti'||id==='minas')&&cidAberta(id)&&!DENTRO){lojaDentro(id);return}return _clDentro(id)};
var _xxDentro=xExit;xExit=function(){fechaDentro();return _xxDentro.apply(this,arguments)};
/* casas da vila por dentro: quem está em casa aparece e dá para conversar */
function casaDentro(id){var b=CID.bld.filter(function(q){return q.id===id})[0];if(!b)return;var em=XS.npc.filter(function(n){return n.alvo===id&&n.dentro});
 var mora=Object.keys(CNPC).filter(function(q){return CNPC[q].r[0][1]===id}).map(function(q){return CNPC[q].n});
 var o=$('fzDentro');if(!o){o=document.createElement('div');o.id='fzDentro';o.className='fz-dentro';root.appendChild(o)}
 var nm=b.n||('Casa '+(mora.length?'de '+mora.slice(0,2).join(' e '):'da vila'));
 o.innerHTML='<div class="fz-dcx"><b class="fz-dtt">'+esc(nm)+'</b><canvas width="192" height="120"></canvas><div class="fz-dbt" style="flex-wrap:wrap">'+em.slice(0,3).map(function(n,i){return'<button class="fz-btn" data-d="n'+i+'">Conversar com '+esc(CNPC[n.k].n)+'</button>'}).join('')+'<button class="fz-btn ghost" data-d="s">Sair</button></div>'+(em.length?'':'<small class="fz-dvz">Ninguém em casa agora.</small>')+'</div>';o.classList.add('on');
 o.onclick=function(e){var t=e.target.closest('[data-d]');if(!t)return;var d=t.dataset.d;fechaDentro();if(d[0]==='n'){var n=em[+d.slice(1)];if(n)cidConversa(n)}};
 DENTRO={id:id,casa:1,em:em.slice(0,3),c:o.querySelector('canvas'),t0:performance.now()};requestAnimationFrame(casaDraw)}
function casaDraw(){if(!DENTRO||!DENTRO.casa)return;var D=DENTRO,x=D.c.getContext('2d'),t=performance.now()-D.t0,W=192,H=120;x.imageSmoothingEnabled=false;
 x.fillStyle='#e8d2b0';x.fillRect(0,0,W,60);for(var i=0;i<W;i+=8){x.fillStyle='#d9bb82';x.fillRect(i,0,4,60)}x.fillStyle='#8a4f24';x.fillRect(0,56,W,4);x.fillStyle='#3b2412';x.fillRect(0,60,W,2);
 for(var y=62;y<H;y+=6){x.fillStyle=((y/6)&1)?'#b07a44':'#a06c3a';x.fillRect(0,y,W,6);x.fillStyle='#6b4220';x.fillRect(0,y+5,W,1)}
 /* janela, quadro, mesa e tapete */
 x.fillStyle='#3b2412';x.fillRect(22,12,34,26);x.fillStyle='#8ecff0';x.fillRect(24,14,30,22);x.fillStyle='#fff';x.fillRect(26,16,8,3);x.fillStyle='#3b2412';x.fillRect(38,14,2,22);x.fillRect(24,24,30,2);
 x.fillStyle='#6b4220';x.fillRect(140,14,30,22);x.fillStyle='#78c04a';x.fillRect(142,16,26,18);x.fillStyle='#f5cf3a';x.fillRect(150,20,6,6);
 x.fillStyle='#c8323c';x.fillRect(50,96,92,16);x.fillStyle='#f0645a';x.fillRect(54,99,84,10);
 D.em.forEach(function(n,i){var im=xaf('p_'+n.k+'_i',Math.floor(t/260+i)%4);if(im){var cx=96+(i-(D.em.length-1)/2)*44;x.drawImage(im,Math.round(cx-im.width),Math.round(108-im.height*2),im.width*2,im.height*2)}});
 requestAnimationFrame(casaDraw)}
var _clCasa=cidLoja;cidLoja=function(id){if((id.indexOf('casa')===0||id==='mago')&&!DENTRO){casaDentro(id);return}return _clCasa(id)};
/* ================= CASA: muitos pisos e paredes novos (do pacote), comprados com moedas ================= */
var FLN=48,WLN=27,CXOK=false;
(function(){var im=new Image();im.onload=function(){for(var i=0;i<FLN;i++){var c=document.createElement('canvas');c.width=32;c.height=32;c.getContext('2d').drawImage(im,i*32,0,32,32,0,0,32,32);A['floor_'+(6+i)]=c}
 for(var j=0;j<WLN;j++){var d=document.createElement('canvas');d.width=48;d.height=48;d.getContext('2d').drawImage(im,j*48,32,48,48,0,0,48,48);A['wall_'+(12+j)]=d}CXOK=true;
 for(var k in ICON)if(/^(floor|wall)_/.test(k))delete ICON[k];try{if(SCENE==='casa'&&typeof inBuild==='function')inBuild()}catch(e){}};im.src=asrc('/assets/img/fz/ui/casa_extra.png?v=1')})();
function casaPreco(t,i){return t==='fl'?(i<6?0:900+((i*37)%7)*250):(i<12?0:1200+((i*53)%6)*300)}
function cxTem(t,i){if(t==='fl'?i<6:i<12)return true;var o=(S.casa&&S.casa.own)||{};return!!o[t+i]}
function cxLista(t){var n=t==='fl'?6+FLN:12+WLN,cur=((S.casa||{})[t==='fl'?'fl':'wl'])||0,h='';for(var i=0;i<n;i++){if(!CXOK&&i>=(t==='fl'?6:12))break;var tem=cxTem(t,i);h+='<button class="fz-sw pet'+(cur===i?' on':'')+(tem?'':' fz-cxlk')+'" data-a="'+(t==='fl'?'flr':'wal')+'" data-v="'+i+'"><img src="'+ic((t==='fl'?'floor_':'wall_')+i)+'" alt="">'+(tem?'':'<em class="fz-cxp">'+casaPreco(t,i)+'</em>')+'</button>'}return h}
var _daCx=doAction;doAction=function(d){if((d.a==='flr'||d.a==='wal')&&d.v!=null){var t=d.a==='flr'?'fl':'wl',i=+d.v;if(!cxTem(t,i)){var pr=casaPreco(t,i);if(S.coins<pr){toast('Faltam moedas: custa '+pr+'.');return}S.coins-=pr;S.casa=S.casa||{place:[]};S.casa.own=S.casa.own||{};S.casa.own[t+i]=1;try{SFX.coin()}catch(e){}hud();toast((t==='fl'?'Piso':'Parede')+' novo comprado por '+pr+' moedas!')}}return _daCx.apply(this,arguments)};

/* ================= CASAS DOS MORADORES POR DENTRO: entra andando, cada casa decorada com o pack ================= */
var MLAY={"casa1":{"W":26,"H":10,"fl":2,"wl":1,"door":[7,9],"rooms":[[0,0,15,10],[17,0,9,8,13,4]],"cor":[[15,6,2,2]],"f":[[0,20,40,"w"],[0,184,40,"w"],[208,72,138,"r"],[215,105,62],[230,113,58],[1,64,62],[2,140,62],[12,12,64],["372L",68,112],["372L",148,112,"f"],[337,107,106],[40,10,110],[4,14,154],[94,200,156],[56,172,152],[27,330,36,"w"],[202,290,124,"r"],[490,312,90],[641,280,76],[41,384,76],[21,350,76]]},"casa6":{"W":24,"H":11,"fl":10,"wl":3,"door":[6,10],"rooms":[[0,0,13,11],[15,0,9,9,8,7]],"cor":[[13,7,2,2]],"f":[[0,56,40,"w"],[92,8,62],[92,150,62],[95,96,66],[94,14,174],[94,180,174],[199,74,140,"r"],[328,90,122],[633,74,122],[633,124,122,"f"],[42,180,110],[82,28,112],[38,166,72],[211,284,128,"r"],[492,300,90],[647,254,74],[94,350,74],[27,320,36,"w"],[55,360,130]]},"casa3":{"W":28,"H":14,"fl":7,"wl":6,"door":[8,13],"rooms":[[0,0,17,14],[19,0,9,7,11,10],[19,7,9,7,14,9]],"cor":[[17,4,2,2],[17,11,2,2]],"f":[[0,30,40,"w"],[216,124,62],[231,132,57],[3,60,62],[3,170,62],[204,112,140,"r"],[318,112,128],[603,96,126],[604,168,126],[351,24,200],[364,200,200],[94,10,72],[94,252,72],[40,236,150],[56,120,200],[496,330,90],[634,310,72],[41,410,80],[436,330,186],[56,365,188],[209,326,214,"r"],[27,350,140,"w"],[55,410,190]]},"casa2":{"W":20,"H":9,"fl":10,"wl":3,"door":[5,8],"rooms":[[0,0,11,9],[13,0,7,8,13,10]],"cor":[[11,5,2,2]],"f":[[199,36,126,"r"],[356,114,138],[94,146,64],[21,58,100],[1007,10,62],[92,40,62],[1007,150,150],[42,12,128],[0,124,40,"w"],[436,250,92],[647,214,78],[42,296,80],[213,240,118,"r"],[27,270,36,"w"],[94,292,118]]},"casa4":{"W":20,"H":9,"fl":2,"wl":1,"door":[5,8],"rooms":[[0,0,11,9],[13,0,7,8,5,8]],"cor":[[11,5,2,2]],"f":[[203,36,126,"r"],[360,114,138],[94,146,64],[21,58,100],[427,60,90],[1,10,62],[1002,120,36,"w"],[41,12,128],[0,124,40,"w"],[434,250,92],[641,214,78],[41,296,80],[209,240,118,"r"],[27,270,36,"w"],[94,292,118]]},"casa5":{"W":20,"H":9,"fl":3,"wl":11,"door":[5,8],"rooms":[[0,0,11,9],[13,0,7,8,6,18]],"cor":[[11,5,2,2]],"f":[[210,36,126,"r"],[351,114,138],[94,146,64],[21,58,100],[142,10,58],[342,70,118],[600,52,116],[602,96,116],[1007,150,150],[0,124,40,"w"],[436,250,92],[647,214,78],[41,296,80],[213,240,118,"r"],[27,270,36,"w"],[94,292,118]]},"mago":{"W":22,"H":12,"fl":1,"wl":10,"door":[10,11],"rooms":[[2,0,18,12]],"cor":[],"f":[[1,40,62],[2,80,62],[225,152,58],[233,159,51],[3,196,62],[1,236,62],[207,120,150,"r"],[339,152,128],[387,124,130],[387,186,130,"f"],[6,44,176],[12,276,180],[504,250,110],[647,40,120],[55,290,120],[94,46,140],[56,220,176],[21,120,62],[21,188,62]]},"casa7":{"W":20,"H":9,"fl":4,"wl":2,"door":[5,8],"rooms":[[0,0,11,9],[13,0,7,8,7,9]],"cor":[[11,5,2,2]],"f":[[204,36,126,"r"],[354,114,138],[94,146,64],[21,58,100],[427,60,90],[2,10,62],[1003,110,40,"w"],[40,12,128],[0,124,40,"w"],[440,250,92],[641,214,78],[41,296,80],[209,240,118,"r"],[27,270,36,"w"],[94,292,118]]},"casa8":{"W":20,"H":9,"fl":7,"wl":5,"door":[5,8],"rooms":[[0,0,11,9],[13,0,7,8,10,12]],"cor":[[11,5,2,2]],"f":[[209,36,126,"r"],[352,114,138],[94,146,64],[21,58,100],[428,60,90],[1005,110,40,"w"],[94,10,150],[94,150,150],[0,124,40,"w"],[452,250,92],[647,214,78],[41,296,80],[213,240,118,"r"],[27,270,36,"w"],[94,292,118]]},"casa9":{"W":20,"H":9,"fl":1,"wl":10,"door":[5,8],"rooms":[[0,0,11,9],[13,0,7,8,4,17]],"cor":[[11,5,2,2]],"f":[[199,36,126,"r"],[358,114,138],[94,146,64],[21,58,100],[1006,12,66],[1051,60,48,"w"],[1051,90,48,"w"],[1007,150,150],[92,100,62],[0,124,40,"w"],[454,250,92],[641,214,78],[42,296,80],[209,240,118,"r"],[27,270,36,"w"],[94,292,118]]},"casa10":{"W":20,"H":9,"fl":8,"wl":4,"door":[5,8],"rooms":[[0,0,11,9],[13,0,7,8,11,11]],"cor":[[11,5,2,2]],"f":[[202,36,126,"r"],[352,114,138],[94,146,64],[21,58,100],[386,60,96],[387,104,96],[94,10,150],[55,12,128],[0,124,40,"w"],[450,250,92],[647,214,78],[41,296,80],[213,240,118,"r"],[27,270,36,"w"],[94,292,118]]},"casa11":{"W":20,"H":9,"fl":4,"wl":8,"door":[5,8],"rooms":[[0,0,11,9],[13,0,7,8,7,15]],"cor":[[11,5,2,2]],"f":[[201,36,126,"r"],[364,114,138],[94,146,64],[21,58,100],[124,40,62],[127,104,66],[82,10,150],[95,140,62],[0,124,40,"w"],[446,250,92],[647,214,78],[42,296,80],[213,240,118,"r"],[27,270,36,"w"],[94,292,118]]},"casa12":{"W":20,"H":9,"fl":2,"wl":0,"door":[5,8],"rooms":[[0,0,11,9],[13,0,7,8,5,7]],"cor":[[11,5,2,2]],"f":[[206,36,126,"r"],[356,114,138],[94,146,64],[21,58,100],[215,64,62],[230,72,57],[318,50,120],[603,36,118],[604,104,118],[0,124,40,"w"],[458,250,92],[641,214,78],[41,296,80],[209,240,118,"r"],[27,270,36,"w"],[94,292,118]]},"casa13":{"W":20,"H":9,"fl":3,"wl":6,"door":[5,8],"rooms":[[0,0,11,9],[13,0,7,8,6,13]],"cor":[[11,5,2,2]],"f":[[211,36,126,"r"],[366,114,138],[94,146,64],[21,58,100],[138,8,58],[331,70,120],[600,50,118],[602,96,118],[0,124,40,"w"],[440,250,92],[647,214,78],[41,296,80],[213,240,118,"r"],[27,270,36,"w"],[94,292,118]]},"casa14":{"W":20,"H":9,"fl":11,"wl":9,"door":[5,8],"rooms":[[0,0,11,9],[13,0,7,8,14,16]],"cor":[[11,5,2,2]],"f":[[207,36,126,"r"],[354,114,138],[94,146,64],[21,58,100],[3,10,62],[427,70,96],[1002,130,36,"w"],[42,12,128],[0,124,40,"w"],[462,250,92],[641,214,78],[42,296,80],[209,240,118,"r"],[27,270,36,"w"],[94,292,118]]},"casa15":{"W":20,"H":9,"fl":4,"wl":0,"door":[5,8],"rooms":[[0,0,11,9],[13,0,7,8,7,7]],"cor":[[11,5,2,2]],"f":[[212,36,126,"r"],[364,114,138],[94,146,64],[21,58,100],[2,10,62],[1003,90,40,"w"],[398,60,100],[40,12,128],[0,124,40,"w"],[440,250,92],[641,214,78],[41,296,80],[209,240,118,"r"],[27,270,36,"w"],[94,292,118]]},"casa16":{"W":20,"H":9,"fl":2,"wl":3,"door":[5,8],"rooms":[[0,0,11,9],[13,0,7,8,5,10]],"cor":[[11,5,2,2]],"f":[[213,36,126,"r"],[360,114,138],[94,146,64],[21,58,100],[12,12,64],[69,60,96],[21,64,82],[94,150,150],[0,124,40,"w"],[452,250,92],[647,214,78],[42,296,80],[213,240,118,"r"],[27,270,36,"w"],[94,292,118]]},"casa17":{"W":20,"H":9,"fl":3,"wl":7,"door":[5,8],"rooms":[[0,0,11,9],[13,0,7,8,6,14]],"cor":[[11,5,2,2]],"f":[[206,36,126,"r"],[358,114,138],[94,146,64],[21,58,100],[138,8,58],[142,110,58],[318,40,124],[603,26,122],[604,94,122],[0,124,40,"w"],[446,250,92],[641,214,78],[41,296,80],[209,240,118,"r"],[27,270,36,"w"],[94,292,118]]},"casa18":{"W":20,"H":9,"fl":7,"wl":1,"door":[5,8],"rooms":[[0,0,11,9],[13,0,7,8,10,8]],"cor":[[11,5,2,2]],"f":[[208,36,126,"r"],[356,114,138],[94,146,64],[21,58,100],[1,10,62],[427,80,96],[1002,130,36,"w"],[40,12,128],[0,124,40,"w"],[458,250,92],[647,214,78],[41,296,80],[213,240,118,"r"],[27,270,36,"w"],[94,292,118]]},"templo":{"W":16,"H":19,"fl":2,"wl":"WT","door":[8,18],"rooms":[[0,0,16,19]],"cor":[],"f":[[994,110,94,"r"],[994,110,140,"r"],[994,110,186,"r"],[994,110,232,"r"],[994,110,278,"r"],[0,16,40,"w"],[0,192,40,"w"],[998,88,40,"w"],[998,154,40,"w"],[992,104,64],[1047,72,62],[1047,168,62],[996,108,84],[997,111,104],["993L",24,124],["993L",62,124],["993L",162,124],["993L",200,124],["993L",24,158],["993L",62,158],["993L",162,158],["993L",200,158],["993L",24,192],["993L",62,192],["993L",162,192],["993L",200,192],["993L",24,226],["993L",62,226],["993L",162,226],["993L",200,226],[4,6,262],[1007,226,262],[1007,10,94],[1007,226,94],[1003,200,40,"w"]]}},MMAP={"0":[0,0,48,27],"1":[49,0,36,37],"2":[86,0,32,36],"3":[119,0,32,34],"4":[152,0,31,22],"6":[184,0,31,20],"8":[216,0,15,15],"12":[232,0,15,31],"21":[248,0,13,18],"27":[262,0,15,15],"38":[278,0,15,25],"40":[294,0,13,24],"41":[308,0,13,24],"42":[322,0,13,24],"43":[336,0,18,72],"55":[355,0,13,24],"56":[369,0,19,24],"61":[389,0,14,13],"69":[404,0,20,14],"82":[425,0,11,23],"92":[437,0,50,23],"94":[488,0,17,21],"95":[506,0,33,35],"120":[540,0,14,16],"121":[555,0,14,16],"124":[570,0,50,24],"125":[621,0,25,70],"127":[647,0,33,49],"134":[681,0,177,112],"135":[859,0,146,65],"136":[0,113,178,81],"137":[179,113,145,65],"138":[325,113,97,41],"139":[423,113,98,41],"142":[522,113,50,29],"143":[573,113,21,33],"144":[595,113,22,33],"154":[618,113,12,18],"157":[631,113,28,27],"194":[660,113,29,23],"195":[690,113,29,23],"196":[720,113,29,23],"199":[750,113,29,23],"201":[780,113,29,23],"202":[810,113,72,42],"203":[883,113,72,42],"204":[956,113,35,20],"206":[0,195,35,20],"207":[36,195,72,42],"208":[109,195,72,42],"209":[182,195,32,19],"210":[215,195,32,19],"211":[248,195,32,19],"212":[281,195,35,20],"213":[317,195,35,20],"215":[353,195,30,44],"216":[384,195,30,44],"219":[415,195,30,32],"220":[446,195,30,32],"222":[477,195,30,30],"224":[508,195,26,31],"225":[535,195,26,31],"227":[562,195,28,30],"230":[591,195,13,9],"231":[605,195,12,9],"232":[618,195,11,9],"233":[630,195,12,9],"318":[643,195,53,22],"324":[697,195,97,72],"325":[795,195,24,22],"328":[820,195,24,23],"337":[845,195,26,25],"338":[872,195,26,25],"339":[899,195,26,25],"342":[926,195,24,24],"344":[951,195,24,24],"346":[976,195,24,24],"351":[0,268,31,22],"352":[32,268,31,22],"354":[64,268,31,22],"356":[96,268,31,22],"358":[128,268,31,22],"360":[160,268,31,22],"364":[192,268,31,20],"366":[224,268,31,20],"372":[256,268,30,31],"373":[287,268,30,31],"376":[318,268,30,31],"377":[349,268,30,31],"386":[380,268,19,22],"387":[400,268,19,22],"395":[420,268,19,20],"396":[440,268,19,20],"398":[460,268,19,20],"399":[480,268,19,20],"414":[500,268,29,14],"415":[530,268,29,14],"427":[560,268,29,31],"428":[590,268,29,31],"434":[620,268,20,36],"436":[641,268,20,36],"440":[662,268,20,36],"446":[683,268,20,36],"450":[704,268,20,36],"452":[725,268,20,36],"454":[746,268,20,36],"458":[767,268,20,36],"462":[788,268,20,36],"488":[809,268,35,36],"490":[845,268,35,36],"492":[881,268,35,36],"494":[917,268,35,36],"496":[953,268,35,36],"500":[989,268,35,36],"504":[0,305,35,36],"508":[36,305,35,36],"520":[72,305,34,39],"521":[107,305,34,39],"600":[142,305,13,20],"602":[156,305,13,20],"603":[170,305,12,20],"604":[183,305,12,20],"629":[196,305,13,20],"630":[210,305,13,20],"632":[224,305,12,20],"633":[237,305,12,20],"634":[250,305,13,20],"641":[264,305,37,40],"647":[302,305,27,38],"846":[330,305,46,49],"847":[377,305,15,15],"848":[393,305,15,15],"849":[409,305,15,15],"851":[425,305,65,98],"855":[491,305,15,14],"856":[507,305,15,14],"857":[523,305,15,14],"859":[539,305,15,15],"862":[555,305,17,30],"870":[573,305,19,13],"905":[593,305,22,24],"906":[616,305,21,23],"907":[638,305,21,23],"991":[660,305,12,32],"992":[673,305,47,57],"993":[721,305,65,20],"994":[787,305,36,46],"995":[824,305,9,25],"996":[834,305,40,21],"997":[875,305,34,28],"998":[910,305,14,17],"999":[0,404,110,46],"1002":[111,404,19,23],"1003":[131,404,32,22],"1005":[164,404,32,22],"1006":[197,404,28,43],"1007":[226,404,17,25],"1016":[244,404,22,14],"1017":[267,404,20,22],"1018":[288,404,34,28],"1022":[323,404,32,19],"1039":[356,404,30,32],"1047":[387,404,16,21],"1048":[404,404,17,21],"1049":[422,404,17,21],"1050":[440,404,17,21],"1051":[458,404,10,16],"1052":[469,404,10,16],"1053":[480,404,10,16],"1054":[491,404,10,16],"WT":[0,452,48,48]},MOR=null,MOIMG=new Image(),MPC={};
/* famílias e casais na mesma casa; colegas dividem as outras */
(function(){var CASA={herculano:'casa1',rita:'casa1',luciano:'casa6',leila:'casa6',gustavo:'casa3',ana:'casa3',olivia:'casa3',izador:'casa2',iago:'casa7',karla:'casa8',jordania:'casa9',brenda:'casa10',jhonathan:'casa4',thiago:'casa11',ingrid:'casa12',kleyson:'casa13',daniel:'casa14',luis:'casa5',waiton:'casa15',elder:'casa16',henrique:'casa17',amarildo:'casa18',sonia:'mago',isabela:'mago',gabriel:'ferraria'};
 for(var k in CASA){var N=CNPC[k];if(!N||!N.r)continue;N.r.forEach(function(e){if(/^casa|^mago$/.test(e[1]))e[1]=CASA[k]})}})();
function mPreload(){if(!MOIMG.src)MOIMG.src=asrc('/assets/img/fz/ui/morada.png?v=2')}
function mPiece(k){k=String(k);if(MPC[k])return MPC[k];if(k.indexOf('A:')===0)return A[k.slice(2)]||null;if(!MOIMG.complete||!MOIMG.naturalWidth)return null;var hf=null,kk=k;if(/[LR]$/.test(kk)){hf=kk.slice(-1);kk=kk.slice(0,-1)}var r=MMAP[kk];if(!r)return null;var x=r[0],w=r[2];if(hf==='L')w=Math.floor(w/2);else if(hf==='R'){x+=Math.floor(r[2]/2);w=r[2]-Math.floor(r[2]/2)}
 var c=document.createElement('canvas');c.width=w;c.height=r[3];c.getContext('2d').drawImage(MOIMG,x,r[1],w,r[3],0,0,w,r[3]);MPC[k]=c;return c}
function mFlip(im){var c=document.createElement('canvas');c.width=im.width;c.height=im.height;var x=c.getContext('2d');x.translate(im.width,0);x.scale(-1,1);x.drawImage(im,0,0);return c}
/* desenha cômodos: paredes de 3 blocos, piso, contorno laranja e o vazio escuro em volta (estilo das casas do Stardew) */
function salasBuild(L,mx,my,extra){var W=L.W+mx*2,H=L.H+my*2,TS_=TS,mask={},walk=[],y,x;
 var c=document.createElement('canvas');c.width=W*TS_;c.height=H*TS_;var g=c.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#140c08';g.fillRect(0,0,c.width,c.height);
 function tile(im,X0,Y0,X1,Y1){if(!im)return;for(var yy=Y0;yy<Y1;yy+=im.height)for(var xx=X0;xx<X1;xx+=im.width){var w=Math.min(im.width,X1-xx),h=Math.min(im.height,Y1-yy);g.drawImage(im,0,0,w,h,xx,yy,w,h)}}
 L.rooms.forEach(function(r){var X0=(r[0]+mx)*TS_,Y0=(r[1]+my)*TS_,X1=X0+r[2]*TS_,Y1=Y0+r[3]*TS_;tile(A['floor_'+(r[4]!=null?r[4]:L.fl)]||A.floor_0,X0,Y0+48,X1,Y1);tile(A['wall_'+(r[5]!=null?r[5]:L.wl)]||A.wall_0,X0,Y0,X1,Y0+48);g.fillStyle='#3b2412';g.fillRect(X0,Y0+48,X1-X0,2);g.fillStyle='rgba(0,0,0,.16)';g.fillRect(X0,Y0+50,X1-X0,3);
  for(y=r[1];y<r[1]+r[3];y++)for(x=r[0];x<r[0]+r[2];x++)mask[x+','+y]=y>=r[1]+3?1:2});
 (L.cor||[]).forEach(function(r){for(y=r[1];y<r[1]+r[3];y++)for(x=r[0];x<r[0]+r[2];x++){var was=mask[x+','+y];mask[x+','+y]=1;var fl=A['floor_'+L.fl]||A.floor_0;g.drawImage(fl,0,0,16,16,(x+mx)*TS_,(y+my)*TS_,16,16);if(was===2){g.fillStyle='rgba(59,36,18,.35)';g.fillRect((x+mx)*TS_,(y+my)*TS_+12,16,2)}}});
 var O='#f0a040',I='#7a3c14';for(var k in mask){var p=k.split(','),tx=+p[0],ty=+p[1],X0=(tx+mx)*TS_,Y0=(ty+my)*TS_;
  if(!mask[(tx-1)+','+ty]){g.fillStyle=O;g.fillRect(X0,Y0,3,16);g.fillStyle=I;g.fillRect(X0+3,Y0,1,16)}if(!mask[(tx+1)+','+ty]){g.fillStyle=O;g.fillRect(X0+13,Y0,3,16);g.fillStyle=I;g.fillRect(X0+12,Y0,1,16)}
  if(!mask[tx+','+(ty-1)]){g.fillStyle=O;g.fillRect(X0,Y0,16,3)}if(!mask[tx+','+(ty+1)]){g.fillStyle=O;g.fillRect(X0,Y0+13,16,3);g.fillStyle=I;g.fillRect(X0,Y0+12,16,1)}}
 for(y=0;y<H;y++){var row='';for(x=0;x<W;x++)row+=mask[(x-mx)+','+(y-my)]===1?'.':'#';walk.push(row)}
 return{c:c,walk:walk,W:W,H:H,mx:mx,my:my,mask:mask}}
function mObjs(L,B){var objs=[],blk={},livre={};(L.cor||[]).forEach(function(r){for(var y=r[1]-1;y<=r[1]+r[3];y++)for(var x=r[0]-1;x<=r[0]+r[2];x++)livre[(x+B.mx)+','+(y+B.my)]=1});if(L.door){for(var dy=-2;dy<=0;dy++)livre[(L.door[0]+B.mx)+','+(L.door[1]+B.my+dy)]=1}(L.f||[]).forEach(function(f){var im=mPiece(f[0]);if(!im)return;var fl=f[3]||'';if(fl.indexOf('f')>=0)im=mFlip(im);var px=f[1]+B.mx*TS,py=f[2]+B.my*TS,o={im:im,x:px,y:py-im.height,b:py};
  if(fl.indexOf('w')>=0||fl.indexOf('r')>=0){o.fundo=1}else{var rows=Math.max(1,Math.min(3,Math.ceil((im.height-6)/16)));for(var yy=Math.floor((py-1)/TS)-rows+1;yy<=Math.floor((py-1)/TS);yy++)for(var xx=Math.floor((px+2)/TS);xx<=Math.floor((px+im.width-3)/TS);xx++)if(!livre[xx+','+yy])blk[xx+','+yy]=1}objs.push(o)});return{objs:objs,blk:blk}}
function mEnter(id){var L=MLAY[id];if(!L||MOR)return;mPreload();if(!MOIMG.complete||!MOIMG.naturalWidth){MOIMG.onload=function(){MOIMG.onload=null;mEnter(id)};toast('Abrindo a porta...',900);return}
 var B=salasBuild(L,10,8),O=mObjs(L,B),g=B.c.getContext('2d');O.objs.filter(function(o){return o.fundo}).forEach(function(o){g.drawImage(o.im,o.x,o.y)});
 var dx=(L.door[0]+B.mx)*TS,dy=(L.door[1]+B.my)*TS;g.fillStyle='#6b4220';g.fillRect(dx,dy+6,16,10);g.fillStyle='#a8763f';g.fillRect(dx+1,dy+7,14,8);g.fillStyle='#c8955a';g.fillRect(dx+1,dy+7,14,1);
 MOR={id:id,L:L,B:B,objs:O.objs.filter(function(o){return!o.fundo}),blk:O.blk,door:[L.door[0]+B.mx,L.door[1]+B.my],save:{MW:MW,MH:MH,WW:WW,WH:WH,WALK0:WALK0,XB:XB,bg:XBG.cidade,fx:F.x,fy:F.y,npc:XS.npc,z:cam.z}};
 /* quem mora e está em casa aparece lá dentro */
 var gente=XS.npc.filter(function(n){return n.alvo===id&&n.dentro});var livres=[];for(var yy=0;yy<B.H;yy++)for(var xx=0;xx<B.W;xx++)if(B.walk[yy].charAt(xx)==='.'&&!O.blk[xx+','+yy]&&!(xx===MOR.door[0]&&yy===MOR.door[1]))livres.push([xx,yy]);
 var res=gente.map(function(n,i){var p=livres[(hshS(n.k+id)+i*37)%livres.length];return{k:n.k,i:n.i,alvo:id,x:p[0]*TS+8,y:p[1]*TS+12,tx:p[0]*TS+8,ty:p[1]*TS+12,mv:false,w:2+Math.random()*4,fl:false,dentro:false,casa:1,orig:n}});
 res.forEach(function(r){O.blk[Math.floor(r.x/TS)+','+Math.floor((r.y-4)/TS)]=0});MOR.livres=livres;
 MW=B.W;MH=B.H;WW=MW*TS;WH=MH*TS;WALK0=B.walk;XB=O.blk;XBG.cidade=B.c;B.c.complete=true;XS.npc=res;F.q=[];F.t=null;QEND=null;F.x=MOR.door[0]*TS+8;F.y=MOR.door[1]*TS+8;F.dir='up';
 root.classList.add('fz-morada');resize();cam.z=Math.max(cam.minZ,3);centerOn(F.x,F.y-40);SFX.plant&&SFX.plant();
 var nm=(CID.bld.filter(function(b){return b.id===id})[0]||{}).n;toast(res.length?(nm?nm+': ':'')+res.map(function(r){return CNPC[r.k].n}).join(', ')+(res.length>1?' estão':' está')+' em casa.':'Ninguém em casa agora.',2400)}
function mExit(){if(!MOR)return;var s=MOR.save;MW=s.MW;MH=s.MH;WW=s.WW;WH=s.WH;WALK0=s.WALK0;XB=s.XB;XBG.cidade=s.bg;XS.npc=s.npc;var b=CID.bld.filter(function(q){return q.id===MOR.id})[0];F.x=b?b.porta[0]*TS+8:s.fx;F.y=b?(b.porta[1]+1)*TS+4:s.fy;F.q=[];F.t=null;QEND=null;F.dir='down';MOR=null;root.classList.remove('fz-morada');resize();cam.z=s.z;centerOn(F.x,F.y)}
var _cdMor=cidDraw;cidDraw=function(objs,t,at){if(!MOR)return _cdMor.apply(this,arguments);MOR.objs.forEach(function(o){objs.push({b:o.b,f:function(){X.drawImage(o.im,o.x,o.y)}})});
 XS.npc.forEach(function(n){objs.push({b:n.y,f:function(){var fr=Math.floor(t/120)%6,im=n.mv?xaf('p_'+n.k+'_'+(n.dir==='n'?'n':n.dir==='e'?'e':'w'),fr):xaf('p_'+n.k+'_i',Math.floor(t/260)%4);n._r=at(im,n.x,n.y+6,n.dir==='e'&&n.fl);if(Math.abs(n.x-F.x)<88&&Math.abs(n.y-F.y)<64)xNome(CNPC[n.k].n,n.x,n._r.y+2)}})});
 objs.push({b:-1e4,f:function(){xNome('Sair',MOR.door[0]*TS+8,MOR.door[1]*TS+26)}})};
/* dentro de casa os moradores andam um pouquinho pela sala */
var _csMor=cidStep;cidStep=function(dt){if(!MOR)return _csMor.apply(this,arguments);XS.npc.forEach(function(n){n.w-=dt;if(!n.mv&&n.w<=0&&MOR.livres.length){var p=MOR.livres[Math.floor(Math.random()*MOR.livres.length)];if(Math.abs(p[0]*TS+8-n.x)+Math.abs(p[1]*TS+12-n.y)<80){var pa=findPath(Math.floor(n.x/TS),Math.floor((n.y-4)/TS),p[0],p[1]);if(pa&&pa.length&&pa.length<9){n.path=pa;n.mv=true}}n.w=4+Math.random()*6}
 if(n.mv&&n.path&&n.path.length){var q=n.path[0],gx=q[0]*TS+8,gy=q[1]*TS+12,dx=gx-n.x,dy=gy-n.y,sp=18*dt;if(Math.abs(dx)>.8){n.x+=Math.sign(dx)*Math.min(Math.abs(dx),sp);n.fl=dx<0;n.dir='e'}else if(Math.abs(dy)>.8){n.y+=Math.sign(dy)*Math.min(Math.abs(dy),sp);n.dir=dy<0?'n':'w'}else n.path.shift()}else n.mv=false})};
var _ceMor=cidEscuro;cidEscuro=function(){return MOR?0:_ceMor()};
var _blMor=blocked;blocked=function(x,y){if(MOR){if(x<0||y<0||x>=MW||y>=MH)return true;return WALK0[y].charAt(x)==='#'||!!XB[x+','+y]}return _blMor(x,y)};
var _xtMor=xTap;xTap=function(w){if(!MOR)return _xtMor.apply(this,arguments);var tx=Math.floor(w.x/TS),ty=Math.floor(w.y/TS);
 for(var i=0;i<XS.npc.length;i++){var n=XS.npc[i];if(n._r&&(xHit(n._r,w,8)||Math.hypot(w.x-n.x,w.y-(n.y-8))<16)){(function(n){var fn=function(){n.mv=false;n.path=null;cidConversa(n.orig||n)};if(Math.hypot(F.x-n.x,F.y-n.y)<40){F.q=[];F.t=null;fn()}else enqueue(Math.floor(n.x/TS),Math.floor(n.y/TS)+1,fn,8,10)})(n);return true}}
 if(Math.abs(tx-MOR.door[0])<=0&&(ty===MOR.door[1]||ty===MOR.door[1]+1)){enqueue(MOR.door[0],MOR.door[1],mExit,8,8);return true}
 enqueue(tx,ty,null,8,12);return true};
var _clMor=cidLoja;cidLoja=function(id){if(MLAY[id]&&!MOR){mEnter(id);return}return _clMor(id)};
var _xxMor=xExit;xExit=function(){if(MOR)mExit();return _xxMor.apply(this,arguments)};
var _cmMor=cidMonta;cidMonta=function(){MOR=null;root.classList.remove('fz-morada');mPreload();return _cmMor.apply(this,arguments)};

/* ================= CASA DA FAZENDA: ao reformar, ganha cômodos ligados por corredores e escadas (vazios para o jogador decorar) ================= */
var HLAY=[{W:9,H:7,door:[4,6],rooms:[[0,0,9,7]]},
 {W:21,H:8,door:[6,7],rooms:[[0,0,12,8],[14,0,7,7]],cor:[[12,4,2,2]]},
 {W:27,H:10,door:[21,9],rooms:[[0,0,13,10],[15,0,12,10]],cor:[[13,5,2,2]]},
 {W:37,H:26,door:[5,25],rooms:[[5,0,10,8],[0,9,13,8],[15,9,13,8],[30,9,7,8],[0,18,10,8],[12,18,8,8],[22,18,15,8]],cor:[[9,8,2,4],[13,13,2,2],[28,13,2,2],[4,17,2,4],[16,17,2,4],[25,17,2,4]]}];
function casaComodos(lv){var L=HLAY[Math.max(0,Math.min(HLAY.length-1,lv-1))];var n=L.rooms.length;return n>1?n+' cômodos ligados':'1 cômodo de '+L.rooms[0][2]+'×'+(L.rooms[0][3]-3)}
inBuild=function(){var lv=hLv(),st=VISIT?VISIT.S:S;st.casa=st.casa||{place:[],fl:0,wl:0};var L=Object.assign({fl:st.casa.fl||0,wl:st.casa.wl||0},HLAY[Math.max(0,Math.min(HLAY.length-1,lv-1))]);
 var B=salasBuild(L,0,0),g=B.c.getContext('2d'),dx=L.door[0]*TS,dy=L.door[1]*TS;g.fillStyle='#7a4a24';g.fillRect(dx-6,dy+6,28,10);g.fillStyle='#a8743a';g.fillRect(dx-4,dy+8,24,6);g.fillStyle='#fbeccc';g.font='8px FzPixel,monospace';g.textAlign='center';g.fillText('SAIR',dx+8,dy+15);
 IN.W=B.W;IN.H=B.H;IN.bg=B.c;IN.walk=B.walk;IN.exit=L.door.slice();
 /* decorações que ficaram fora dos cômodos novos voltam para a mochila */
 if(!VISIT&&st.casa.place&&st.casa.place.length){var fora=0;st.casa.place=st.casa.place.filter(function(p){var ok=p.y>=0&&p.y<B.H&&p.x>=0&&p.x<B.W&&B.walk[p.y].charAt(p.x)==='.';if(!ok){S.dinv=S.dinv||{};S.dinv[p.k]=(S.dinv[p.k]||0)+1;fora++}return ok});if(fora){toast(fora+(fora>1?' decorações voltaram':' decoração voltou')+' para a mochila: a casa mudou de formato.',3200);try{save()}catch(e){}}}};

/* ================= BAIRRO NOVO À DIREITA DA VILA: 12 casas do pack, uma para cada morador que dividia casa ================= */
var BAIRRO=[[1357,0,128,112,46],[1486,0,80,112,44],[1567,0,128,96,22],[1696,0,128,112,46],[372, 0, 128, 112, 46], [501, 0, 80, 112, 44], [582, 0, 128, 96, 22], [711, 0, 128, 112, 22], [1825,0,80,112,44], [969, 0, 128, 112, 46], [1098, 0, 128, 128, 28], [1227, 0, 128, 96, 22]],BAIRROX=48,BAIRROIMG=new Image(),BAIRRO_OK=false;
(function(){if(!CID||CID.W>48)return;var C=[1,10,19,28],R=[{b:10,ids:['casa7','casa8','casa9','casa10']},{b:19,ids:['casa11','casa12','casa13','casa14']},{b:32,ids:['casa15','casa16','casa17','casa18']}],n=0;
 R.forEach(function(row){row.ids.forEach(function(id,i){var M=BAIRRO[n++],px=(BAIRROX+C[i])*TS,py=(row.b+1)*TS-M[3];var tx=Math.floor(px/TS),tw=Math.ceil(M[2]/TS),ty=Math.floor(py/TS);
  CID.bld.push({id:id,n:'',r:[tx,ty,tw,row.b-ty+1],px:[px,py,M[2],M[3]],porta:[Math.floor((px+M[4])/TS),row.b+1],bair:M})})});
 CID.W=BAIRROX+38})();
/* verde do bairro novo: [coluna, linha do tronco, tipo]. Copa tem 48 px: não planta logo abaixo de rua, nem na frente de porta, obra ou banca */
var BAIRROTV=['tree_v0_verao','tree_v1_verao','tree_v2_verao','tree_v3_verao','cherry_primavera','treem_verao'],BAIRROARV=[
 [49,2,1],[51,1,0],[53,2,3],[56,2,1],[58,1,2],[60,2,0],[63,2,3],[65,1,1],[67,2,2],[70,1,0],[72,2,1],[75,2,3],[77,1,2],[79,2,0],[82,2,1],[84,1,3],
 [50,5,3],[54,5,2],[57,6,4],[62,5,1],[64,5,0],[66,6,3],[70,5,1],[74,6,2],[75,4,0],[79,5,4],[82,6,3],
 [57,9,0],[63,8,3],[65,9,1],[75,9,3],[57,18,3],[63,17,1],[65,18,4],[75,18,0],
 [50,26,1],[52,25,3],[54,26,0],[56,27,4],[59,26,3],[61,25,1],[64,26,0],[66,27,2],[69,25,3],[72,25,0],[75,26,1],[77,26,3],[80,25,4],[82,26,0],
 [55,30,3],[56,32,5],[66,31,0],[75,31,3],
 [57,36,0],[59,37,1],[63,36,4],[64,37,3],[68,36,1],[69,37,0],[73,36,2],[78,36,3],[79,37,1],[83,36,4],[49,38,3],
 [30,1,1],[32,3,2],[34,1,0],[38,2,3],[42,2,4],[44,1,1],[47,4,0]];
function bairroVerde(g,W,H,casas){var x0=BAIRROX*TS,L=[],T=TREMC,ry=T?T.ry*TS-8:H;function im(k){return A[k]||xa(k)}function h(s){return hshS(s)>>>0}
 function rua(x,y){return y>=174&&y<210||y>=318&&y<370||y>=526&&y<546&&x<x0+37*TS||y>=ry-2&&y<ry+42||y>=192&&y<546&&(x<x0+18||x>=x0+36*TS-2&&x<x0+37*TS+2)}
 /* planta inteira fora da rua: base, topo e lados */
 function pisa(x,y){return rua(x-7,y)||rua(x+7,y)||rua(x-7,y-13)||rua(x+7,y-13)}
 function casa(x,y){return casas.some(function(b){var p=b.px;return x>p[0]-6&&x<p[0]+p[2]+6&&y>p[1]+10&&y<p[1]+p[3]+4||x>b.porta[0]*TS-14&&x<b.porta[0]*TS+30&&y>=p[1]+p[3]-24&&y<p[1]+p[3]+20})}
 function poe(k,x,y){var i=im(k);if(i)L.push([y,i,Math.round(x-i.width/2),Math.round(y-i.height)])}
 casas.forEach(function(b){L.push([b.px[1]+b.px[3],b])});
 BAIRROARV.forEach(function(a){var cx=a[0]*TS+8,by=(a[1]+1)*TS,q=h('va'+a);poe(BAIRROTV[a[2]],cx,by);[-13,12].forEach(function(d,i){var x=cx+d,y=by+1+(q>>>i*3)%3;if((q>>>i)%3&&!pisa(x,y)&&!casa(x,y))poe(['fern','bushT','bush_f','g_fern2'][(q>>>i*4+5)%4],x,y)})});
 /* canteiro encostado na parede, com a porta e o degrau livres */
 casas.forEach(function(b){var p=b.px,dx=b.porta[0]*TS+8,q=h('vc'+b.id);for(var x=p[0]+10,i=0;x<p[0]+p[2]-8;i++){q=h('vc'+b.id+i);if(Math.abs(x-dx)>21&&q%8<6)poe(['fern','bushT','fl_pk','bush_f','flower4','fern','fl_or','bushT','flower0','fl_v'][(q>>>5)%10],x,p[1]+p[3]-(q>>>9)%3);x+=11+(q>>>12)%5}});
 /* mato solto no gramado, sem cair em rua, casa, trilho nem na faixa das obras */
 for(var y=20;y<H;y+=16)for(var x=x0+8;x<W;x+=16){var q=h('vm'+x+','+y),px=x+(q>>>4)%7-3,py=y+(q>>>8)%7-3;if(q%100>=24||pisa(px,py)||casa(px,py)||py>600&&py<664)continue;poe(['fern','g_fern2','tallgrass','bushT','g_fern','bush_f','fl_y','fern','fl_w','tallgrass','mush_r','bush_f'][(q>>>12)%12],px,py)}
 /* vila antiga: só onde o fundo é gramado liso, sem prédio, rua, árvore nem enfeite */
 try{var D=g.getImageData(0,0,x0,H).data;for(y=20;y<H;y+=16)for(x=8;x<x0;x+=16){var q=h('vm'+x+','+y);if(q%100>=26||y>ry-60)continue;var n=0,ruim=0;for(var j=-20;j<4;j+=2)for(var i=-10;i<=10;i+=2){var yy=y+j,k=(Math.max(0,yy)*x0+Math.max(0,x+i))*4;if(D[k]===126&&D[k+1]===196&&D[k+2]===51)n++;else if(D[k+1]<=D[k]||D[k+1]<D[k+2]+25)ruim++}if(n>90&&ruim<5)poe(['fern','g_fern2','tallgrass','bushT','g_fern','bush_f','fl_y','fern','fl_w','tallgrass','mush_r','bush_f'][(q>>>12)%12],x,y)}}catch(e){}
 L.sort(function(a,b){return a[0]-b[0]});L.forEach(function(o){if(o.length===2){var M=o[1].bair;g.drawImage(BAIRROIMG,M[0],M[1],M[2],M[3],o[1].px[0],o[1].px[1],M[2],M[3])}else g.drawImage(o[1],o[2],o[3])})}
function cidExtende(src){if(!src||src._bairro)return src;var W=CID.W*TS,H=(src.naturalHeight||src.height),c=document.createElement('canvas');c.width=W;c.height=H;var g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(src,0,0);
 var x0=BAIRROX*TS,y,x;g.fillStyle='rgb(126,196,51)';g.fillRect(x0,0,W-x0,H);
 for(y=0;y<H;y+=TS)for(x=x0;x<W;x+=TS){var hh=hshS('bq'+x+','+y)>>>0;if(hh%100<85){var gi=xa('gd_verao'+GDV[(hh>>>7)%GDV.length]);if(gi)g.drawImage(gi,x,y)}if(hh%100<6){var fi=xa(['bluefl','orfl','flower1','flower4'][(hh>>>9)%4])||A[['bluefl','orfl','flower1','flower4'][(hh>>>9)%4]];if(fi)g.drawImage(fi,x,y+16-fi.height)}}
 for(x=x0-16;x<W;x+=48)g.drawImage(src,640,320,48,48,x,320,48,48);for(x=720;x<W;x+=48)g.drawImage(src,640,321,48,32,x,176,48,32);/* rua principal continua */
 var T=TREMC;if(T)for(x=x0;x<W;x+=48)g.drawImage(src,720,T.ry*TS-8,48,40,x,T.ry*TS-8,48,40);/* trilho continua */
 pisoLimpo(g,src,W,x0);
 function cal(X0,Y0,X1,Y1){for(var yy=Y0;yy<=Y1;yy++)for(var xx=X0;xx<=X1;xx++)g.drawImage(src,656,336,16,16,xx*TS,yy*TS,16,16)}
 cal(BAIRROX+36,13,BAIRROX+36,19);cal(BAIRROX,33,BAIRROX+36,33);cal(BAIRROX+36,23,BAIRROX+36,33);cal(BAIRROX,12,BAIRROX,19);cal(BAIRROX,23,BAIRROX,33);/* a rua de baixo sobe dos dois lados até a principal: sem ponta solta na grama */
 /* estátua e poste da esquina inteiros: a rua nova não cobre a estátua e o poste ganha a lanterna da direita (espelho da esquerda) */
 g.drawImage(src,724,280,40,72,724,280,40,72);g.drawImage(src,764,280,4,26,764,280,4,26);
 try{var lp=g.getImageData(748,282,5,22),ld=lp.data,lo=g.getImageData(768,282,5,22),od=lo.data;for(var ly=0;ly<22;ly++)for(var lx=0;lx<5;lx++){var si=(ly*5+lx)*4,R_=ld[si],G_=ld[si+1],B_=ld[si+2];if(G_>R_+8)continue;if(R_>200&&G_>150&&B_<90)continue;var di=(ly*5+(4-lx))*4;od[di]=R_;od[di+1]=G_;od[di+2]=B_;od[di+3]=255}g.putImageData(lo,768,282)}catch(e){}
 var casas=CID.bld.filter(function(b){return b.bair});casas.forEach(function(b){cal(b.porta[0],b.porta[1],b.porta[0],b.porta[1])});bairroVerde(g,W,H,casas);
 g.fillStyle='rgb(217,171,145)';g.fillRect(224,472,16,24);g.drawImage(src,222,441,20,21,222,472,20,21);
 g.fillStyle='#542a12';g.fillRect(451,496,15,20);g.fillStyle='#8a4f24';g.fillRect(452,497,13,19);g.fillStyle='#6b3a1c';g.fillRect(454,499,4,6);g.fillRect(459,499,4,6);g.fillRect(454,507,4,7);g.fillRect(459,507,4,7);g.fillStyle='#a8673a';g.fillRect(452,497,13,1);g.fillStyle='#e8c060';g.fillRect(462,506,2,2);
 c.complete=true;c._bairro=1;BAIRRO_OK=true;return c}
var BAIRROT=0;function bairroMonta(){if(BAIRRO_OK)return;if(!(AOK&&XOK)&&BAIRROT<60){BAIRROT++;setTimeout(bairroMonta,300);return}var bg=XBG.cidade;if(!bg||!BAIRROIMG.complete||!BAIRROIMG.naturalWidth)return;if(bg.tagName==='IMG'&&!(bg.complete&&bg.naturalWidth))return;XBG.cidade=cidExtende(bg)}
BAIRROIMG.onload=function(){bairroMonta()};BAIRROIMG.src=asrc('/assets/img/fz/ui/bairro.png?v=2');
var _cmBair=cidMonta;cidMonta=function(){bairroMonta();return _cmBair.apply(this,arguments)};
/* à noite o bairro novo escurece junto com a vila em cidLuz, que cobre a tela toda: outra camada aqui deixava uma emenda */

/* viagens: barra com as paradas (de onde sai, para onde vai) e o trem/ônibus andando entre elas */
var _vgDe=viagem;viagem=function(v,dest,preco){var de=SCENE==='fora'?'fazenda':SCENE,r=_vgDe.apply(this,arguments);if(VIAG&&!VIAG.de)VIAG.de=de;return r};
var RIC={fazenda:11,cidade:12,floresta:60,praia:62,serra:78},RNM={fazenda:'Fazenda',cidade:'Vila',floresta:'Floresta',praia:'Praia',serra:'Serra'};
function rotaIc(i,x,y,s){if(!PXIMG.complete||!PXIMG.naturalWidth)return;X.drawImage(PXIMG,(i%8)*16,Math.floor(i/8)*16,16,16,Math.round(x-8*s),Math.round(y-8*s),16*s,16*s)}
function rotaDraw(T,D){if(!VIAG)return;var de=VIAG.de||(VIAG.volta?(SCENE==='fora'?'cidade':SCENE):'fazenda'),pa=VIAG.volta?'fazenda':VIAG.dest;if(de===pa)de='fazenda';
 var y=(VH*.06|0)+62,x0=Math.round(VW*.2),x1=Math.round(VW*.8),k=Math.max(0,Math.min(1,(T-1)/(D-2)));
 X.fillStyle='rgba(46,26,16,.6)';X.fillRect(x0-34,y-26,x1-x0+68,60);X.fillStyle='#f3dfb2';for(var x=x0+20;x<x1-20;x+=8)X.fillRect(x,y-1,4,2);
 X.fillStyle='#ffd23a';X.fillRect(x0+20,y-1,Math.round((x1-x0-40)*k),2);
 rotaIc(RIC[de]||11,x0,y,2);rotaIc(RIC[pa]||11,x1,y,2);rotaIc(VIAG.v==='trem'?65:(VIAG.v==='carro'||(S.lux&&S.lux.carro))?90:64,x0+20+(x1-x0-40)*k,y-14,2);
 X.font='12px FzPixel,monospace';X.textAlign='center';X.fillStyle='#fff';X.fillText(RNM[de]||'',x0,y+28);X.fillText(RNM[pa]||'',x1,y+28)}

/* orla da praia ondulada: a areia entra e sai do mar em curvas, nada de linha reta */
var ORLC=null;function orlaCor(P){if(ORLC)return ORLC;ORLC={a:'#ffd9b3',m:'#0092dd'};try{var b=XBG.praia,c=document.createElement('canvas');c.width=1;c.height=2;var x=c.getContext('2d');x.drawImage(b,40,P[2]*TS-6,1,1,0,0,1,1);x.drawImage(b,40,P[2]*TS+28,1,1,0,1,1,1);var d=x.getImageData(0,0,1,2).data;ORLC={a:'rgb('+d[0]+','+d[1]+','+d[2]+')',m:'rgb('+d[4]+','+d[5]+','+d[6]+')'}}catch(e){}return ORLC}
function orlaOnda(ol,P){var C=orlaCor(P),y0=P[2]*TS,W_=P[0]*TS,t=performance.now()/1400;for(var px=0;px<W_;px+=4){var dy=Math.round(3.2*Math.sin(px/41)+2*Math.sin(px/17+1.3)+Math.sin(t+px/29));
 if(dy>0){X.fillStyle=C.a;X.fillRect(px,y0-1,4,dy+2)}else if(dy<0){X.fillStyle=C.m;X.fillRect(px,y0+dy,4,2-dy)}X.drawImage(ol,px%ol.width,0,4,ol.height,px,y0+dy,4,ol.height)}}
/* ---------- economia mais difícil: sementes custam cerca de 55% do que a colheita paga no Armazém e as máquinas demoram mais ---------- */
(function(){for(var k in CROPS){var c=CROPS[k],it=ITEMS[k],pv=it?(it.p0!=null?it.p0:it.p):c.p;c.seed=Math.max(c.seed,Math.round(pv*.55))}
 var FM={prensa:1.5,tacho:1.5,barrilf:1.5,minhocario:3,bancada:3,serraria:3};
 for(var m in MACH){var M=MACH[m];if(!M||!M.r||M._lento)continue;var f=FM[m]||6;M.r.forEach(function(r){r.t=Math.round(r.t*f)});M._lento=1}})();
/* ================= NEGÓCIOS: banco, barraca na vila, mercado da semana, encomendas, bens de luxo, títulos, ranking e manutenção ================= */
var NGSUB='banco',NGIGN=0,NGLC=null,NGRK=null,NGRKT=0,NGENV=0;
function ngSem(t){var d=new Date(t||Date.now());d.setHours(12,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function ngFmt(n){return fmtMoeda(Math.floor(n))}
var NGIC={};function ngIc(i){if(NGIC[i])return NGIC[i];if(!PXIMG.complete||!PXIMG.naturalWidth)return'';var c=document.createElement('canvas');c.width=16;c.height=16;var x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(PXIMG,(i%8)*16,Math.floor(i/8)*16,16,16,0,0,16,16);return NGIC[i]=c.toDataURL()}

/* ---------- sprites de luxo (pack): estátuas, caminhão-feira e troféus ---------- */
var LUXR={lux_est:[0,0,32,48],lux_ouro:[33,0,32,48],lux_truck:[66,0,96,64],lux_tro1:[163,0,16,28],lux_tro2:[180,0,16,28],lux_tro3:[197,0,16,28]},LUXIMG=new Image();
LUXIMG.onload=function(){for(var k in LUXR){var r=LUXR[k],c=document.createElement('canvas');c.width=r[2];c.height=r[3];var x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(LUXIMG,r[0],r[1],r[2],r[3],0,0,r[2],r[3]);SP[k]=c;delete ICON[k]}CGIC={}};
LUXIMG.src=asrc('/assets/img/fz/ui/luxo.png?v=2');
CATG.push(['luxo','Luxo']);
[{k:'x_fontelux',n:'Fonte de luxo',g:'luxo',c:30000,lv:8,fw:3,spr:'x_fonte',anim:4},{k:'lux_est',n:'Estátua de pedra',g:'luxo',c:9000,lv:6,fw:2},{k:'lux_ouro',n:'Estátua dourada',g:'luxo',c:75000,lv:10,fw:2}].forEach(function(c){if(!CATK[c.k]){CATK[c.k]=c;CATL.push(c)}});
/* prêmios e bens: ficam guardados em "Minhas decorações", não aparecem à venda */
[{k:'lux_truck',n:'Caminhão-feira Minas Frutt',g:'luxo',c:0,lv:1,fw:6},{k:'lux_tro1',n:'Troféu de ouro da semana',g:'luxo',c:0,lv:1},{k:'lux_tro2',n:'Troféu de prata da semana',g:'luxo',c:0,lv:1},{k:'lux_tro3',n:'Troféu de bronze da semana',g:'luxo',c:0,lv:1},{k:'lux_placa',n:'Placa do seu título',g:'luxo',c:0,lv:1,fw:2}].forEach(function(c){if(!CATK[c.k])CATK[c.k]=c});

/* ---------- títulos de riqueza e a placa da fazenda ---------- */
var TITR=[['Feirante',0],['Comerciante',5000],['Atacadista',25000],['Empresário',100000],['Magnata',500000]];
function ngPat(){var b=bcoValor(),bar=S.bar?S.bar.cx||0:0;return Math.floor((S.coins||0)+b.v+bar)}
function ngTit(){var m=(S.riq&&S.riq.max)||0,i=0;TITR.forEach(function(t,j){if(m>=t[1])i=j});return i}
function placaFaz(){var t=TITR[ngTit()][0],c=document.createElement('canvas');c.width=40;c.height=30;var x=c.getContext('2d');x.imageSmoothingEnabled=false;
 x.fillStyle='#2e1a10';x.fillRect(8,14,3,16);x.fillRect(29,14,3,16);x.fillStyle='#8a4f24';x.fillRect(9,14,1,16);x.fillRect(30,14,1,16);
 x.fillStyle='#2e1a10';x.fillRect(0,0,40,17);x.fillStyle='#de5c01';x.fillRect(1,1,38,15);x.fillStyle='#5c7a36';x.fillRect(2,2,36,13);x.fillStyle='#a8cd38';x.fillRect(2,2,36,1);x.fillStyle='#f9c719';x.fillRect(2,14,36,1);
 x.font='8px FzPixel,monospace';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(t,20,9);SP.lux_placa=c;delete ICON.lux_placa}
function ngRiq(){if(!S||VISIT)return;S.riq=S.riq||{max:0,t:0};var p=ngPat();if(p>S.riq.max)S.riq.max=p;var i=ngTit();if(i>S.riq.t){S.riq.t=i;placaFaz();if(i>=1){S.dinv=S.dinv||{};if(!S.riq.placa){S.riq.placa=1;S.dinv.lux_placa=(S.dinv.lux_placa||0)+1}}SFX.up();toast('Novo título: '+TITR[i][0]+'! Sua placa na fazenda foi atualizada. Veja em Negócios.',5000);save()}}

/* ---------- banco Minas Frutt: rende 1,5% ao dia; antes de 3 dias só devolve o que foi aplicado ---------- */
var BCO={tx:.015,prazo:3,max:30};
function bcoDias(){return S.bco&&S.bco.v>0?Math.floor((now()-S.bco.t)/864e5):0}
function bcoValor(){if(!S||!S.bco||!(S.bco.v>0))return{v:0,j:0,ok:false};var d=Math.min(BCO.max,bcoDias()),ok=d>=BCO.prazo,v=ok?Math.floor(S.bco.v*Math.pow(1+BCO.tx,d)):S.bco.v;return{v:v,j:v-S.bco.v,ok:ok,d:d}}
function bcoAplica(q){q=Math.floor(q);if(!(q>0)||S.coins<q)return;var b=bcoValor();S.coins-=q;S.bco={v:(b.ok?b.v:(S.bco&&S.bco.v)||0)+q,t:now()};NGLC=S.coins;SFX.coin();toast('Aplicado no Banco Minas Frutt. Rende 1,5% ao dia a partir do 3º dia.',3800);save();hud();renderPanel()}
function bcoSaca(){var b=bcoValor();if(!b.v)return;S.coins+=b.v;NGIGN+=b.v-b.j;S.bco=null;SFX.coin();toast(b.ok?'Você sacou '+ngFmt(b.v)+' moedas, com '+ngFmt(b.j)+' de rendimento!':'Saque antes do prazo: voltaram só as '+ngFmt(b.v)+' moedas aplicadas.',4200);save();hud();renderPanel()}

/* ---------- mercado da semana: um produto em alta (paga o dobro) e um em baixa ---------- */
var MKT={w:''};
function mktCalc(){var w=ngSem();if(MKT.w===w)return;var ks=Object.keys(CROPS),h=hshS('mkt'+w)>>>0,lv=function(k){return CNEW[k]?CNEW[k][0]:CROPS[k].lv};
 var a=ks.filter(function(k){return lv(k)<=7}),b=ks.filter(function(k){return lv(k)>=8});
 MKT={w:w,alta:[a[h%a.length],b[(h>>>5)%b.length]]};var r=ks.filter(function(k){return MKT.alta.indexOf(k)<0});MKT.baixa=r[(h>>>11)%r.length];
 ks.forEach(function(k){var it=ITEMS[k];if(!it)return;if(it.p0==null)it.p0=it.p;it.p=it.p0});
 MKT.alta.forEach(function(k){ITEMS[k].p=Math.round(ITEMS[k].p0*2)});ITEMS[MKT.baixa].p=Math.max(1,Math.round(ITEMS[MKT.baixa].p0*.6))}
function mktAviso(){if(!S||VISIT)return;if(S.mktV===MKT.w)return;S.mktV=MKT.w;save();setTimeout(function(){toast('Mercado da semana: '+MKT.alta.map(function(k){return ITEMS[k].n}).join(' e ')+' pagam o DOBRO! '+ITEMS[MKT.baixa].n+' está em baixa.',6500)},9000)}

/* ---------- encomendas especiais com prazo ---------- */
var ENCL=['Loja Carinho da Terra de Arcos','Minas Frutt Atacado','Cozinha ABC','Pousada da Praia','Mercado da Serra','Restaurante da Praça','Feira de Formiga'];
function encNova(){var ks=Object.keys(CROPS).filter(function(k){return CROPS[k].lv<=S.lv});if(!ks.length)return;var k=ks[Math.floor(Math.random()*ks.length)],c=CROPS[k],n=Math.max(8,Math.min(60,Math.round(72000/c.t)));
 S.enc={k:k,n:n,c:Math.round(n*(ITEMS[k].p0||ITEMS[k].p)*2.5),xp:Math.round(n*c.xp*.5),e:now()+3*864e5,de:ENCL[Math.floor(Math.random()*ENCL.length)]}}
function encTick(){if(!S||VISIT)return;var t=now();if(S.enc&&t>S.enc.e){toast('A encomenda da '+S.enc.de+' venceu. Outra chega em breve.',4000);S.enc=null;S.encN=t+6*36e5;save()}if(!S.enc&&(!S.encN||t>S.encN)&&S.lv>=3){encNova();S.encN=0;save()}}
function encEntrega(){var E=S.enc;if(!E||(S.inv[E.k]||0)<E.n)return;S.inv[E.k]-=E.n;S.coins+=E.c;gain(E.xp,0);S.enc=null;S.encN=now()+4*36e5;SFX.coin();toast('Encomenda entregue para a '+E.de+'! +'+ngFmt(E.c)+' moedas.',4200);save();hud();renderPanel()}

/* ---------- barraca própria na vila: vende sozinha, até enquanto você está fora ---------- */
var BARL=[null,{c:8000,lv:5,cap:40,iv:90,m:1.2,n:'Barraca'},{c:20000,lv:8,cap:100,iv:60,m:1.3,n:'Banca grande'},{c:50000,lv:11,cap:250,iv:40,m:1.5,n:'Franquia Carinho da Terra'}],BARX=BAIRROX+3,BARY=36;
function barEst(){var n=0;if(S.bar)for(var k in S.bar.e)n+=S.bar.e[k];return n}
function barTick(){var B=S&&S.bar;if(!B||VISIT)return;var L=BARL[B.lv],t=now(),n=Math.floor((t-B.t)/(L.iv*1000));if(n<=0)return;var vend=0,ks;
 while(n>0&&(ks=Object.keys(B.e).filter(function(k){return B.e[k]>0})).length){var k=ks[Math.floor(Math.random()*ks.length)];B.e[k]--;if(!B.e[k])delete B.e[k];var v=Math.round((ITEMS[k]?ITEMS[k].p:1)*L.m);B.cx=(B.cx||0)+v;B.vd=(B.vd||0)+1;vend+=v;n--}
 B.t=n>0?t:B.t+Math.floor((t-B.t)/(L.iv*1000))*L.iv*1000;if(vend)save()}
function barPoe(k,q){var B=S.bar,L=BARL[B.lv],liv=L.cap-barEst();q=Math.min(q,S.inv[k]||0,liv);if(q<=0){if(liv<=0)toast('A barraca está cheia.');return}if(!barEst())B.t=now();S.inv[k]-=q;B.e[k]=(B.e[k]||0)+q;SFX.plant();save();renderPanel()}
function barRecolhe(){var B=S.bar;if(!B||!B.cx)return;var v=B.cx;B.cx=0;S.coins+=v;SFX.coin();toast('Você recolheu '+ngFmt(v)+' moedas da barraca!',3200);save();hud();renderPanel()}
function barCompra(){var nx=S.bar?S.bar.lv+1:1,L=BARL[nx];if(!L||S.coins<L.c||S.lv<L.lv)return;S.coins-=L.c;if(!S.bar)S.bar={lv:1,e:{},cx:0,t:now(),vd:0};else S.bar.lv=nx;SFX.up();toast(nx===1?'Barraca comprada! Ela fica na vila, no bairro novo, perto dos trilhos. Abasteça com a sua colheita.':'Agora você tem: '+L.n+'!',5000);save();hud();renderPanel()}

/* ---------- bens caros ---------- */
var BENS=[{k:'carro',n:'Caminhão-feira Minas Frutt',c:35000,lv:8,ic:90,d:'Viagens de ônibus de graça e mais rápidas. Estacione na fazenda.'},{k:'pura',n:'Cavalo puro-sangue',c:22000,lv:7,ic:68,d:'Cavalo preto 30% mais rápido.',req:function(){return S.mont&&S.mont.cavalo},rq:'Precisa ter cavalo'}];
function bemCompra(k){var b=BENS.filter(function(x){return x.k===k})[0];S.lux=S.lux||{};if(!b||S.lux[k]||S.coins<b.c||S.lv<b.lv||(b.req&&!b.req()))return;S.coins-=b.c;S.lux[k]=1;if(k==='carro'){S.dinv=S.dinv||{};S.dinv.lux_truck=(S.dinv.lux_truck||0)+1}if(k==='pura')cavPura();SFX.up();toast(k==='carro'?'Caminhão-feira comprado! As viagens de ônibus agora são de graça. Estacione o caminhão na fazenda em Decorar › Minhas decorações.':'Seu cavalo agora é um puro-sangue!',5500);save();hud();renderPanel()}
function cavPura(){if(!S||!S.lux||!S.lux.pura)return;for(var k in A){if(k.indexOf('x_cav_')!==0||k.slice(-2)==='_o'||A[k+'_o'])continue;var s=A[k];if(!s||!s.getContext)continue;var c=document.createElement('canvas');c.width=s.width;c.height=s.height;var x=c.getContext('2d');x.drawImage(s,0,0);var d=x.getImageData(0,0,c.width,c.height),p=d.data;
 for(var i=0;i<p.length;i+=4){if(p[i+3]<10)continue;var r=p[i],g=p[i+1],b=p[i+2];if(r>g+12&&g>=b-4&&r>60){var l=(r*.3+g*.59+b*.11)/255,v=Math.round(22+l*95);p[i]=v;p[i+1]=v;p[i+2]=Math.round(v*1.18)}}x.putImageData(d,0,0);A[k+'_o']=s;A[k]=c}}
var _mmLux=montMul;montMul=function(){var m=_mmLux();return MONT==='cavalo'&&S&&S.lux&&S.lux.pura?m*1.3:m};
var _vgLux=viagem;viagem=function(v,dest,preco){if(S&&S.lux&&S.lux.carro&&v==='onibus'&&!VIAG){_vgLux.call(this,'carro',dest,0);if(VIAG){VIAG.dur=Math.min(VIAG.dur||10,6);toast('Indo de caminhão-feira: viagem de graça!',2200)}return}return _vgLux.apply(this,arguments)};

/* ---------- manutenção leve das máquinas: a cada 7 dias; sem ela a máquina fica 50% mais lenta ---------- */
function mtPreco(m){return Math.round((MACH[m.k].c0||MACH[m.k].c)*.08*machUp(m))}
function mtVence(m){if(!m.mt)m.mt=now();return now()-m.mt>7*864e5}
var _mtT=machTime;machTime=function(m,r){var t=_mtT(m,r);return m&&MACH[m.k]&&mtVence(m)?Math.round(t*1.5):t};

/* ---------- ganhos da semana (para o ranking): conta toda moeda que entra ---------- */
function ngPoll(){if(!S||VISIT||typeof S.coins!=='number')return;var w=ngSem();S.gs=S.gs||{w:w,v:0};if(S.gs.w!==w){S.gs={w:w,v:0}}if(NGLC==null){NGLC=S.coins;return}var d=S.coins-NGLC-NGIGN;NGIGN=0;if(d>0&&d<5e6)S.gs.v+=d;NGLC=S.coins}
function rkEnvia(forca){if(!AUTH||ajLocal()||VISIT)return;var t=Date.now();if(!forca&&t-NGENV<300000)return;NGENV=t;api({act:'rank_enviar',usuario:AUTH.u,token:AUTH.tok,ganho:Math.floor((S.gs&&S.gs.v)||0),pat:ngPat(),tit:TITR[ngTit()][0]}).catch(function(){})}
function rkVer(cb){if(!AUTH||ajLocal()){cb({ok:false,local:true});return}if(NGRK&&Date.now()-NGRKT<60000){cb(NGRK);return}rkEnvia(true);api({act:'rank_ver',usuario:AUTH.u,token:AUTH.tok}).then(function(j){if(j&&j.ok){NGRK=j;NGRKT=Date.now()}cb(j||{ok:false})}).catch(function(){cb({ok:false,erro:'Sem conexão.'})})}
var RKP=[0,5000,3000,2000,800,800,800,800,800,800,800];
function rkPremios(){if(!AUTH||ajLocal()||VISIT)return;api({act:'rank_premio',usuario:AUTH.u,token:AUTH.tok}).then(function(j){if(!j||!j.ok||!j.premios||!j.premios.length)return;var tot=0,tx=[];j.premios.forEach(function(p){var v=RKP[p.pos]||0;tot+=v;S.dinv=S.dinv||{};if(p.pos<=3)S.dinv['lux_tro'+p.pos]=(S.dinv['lux_tro'+p.pos]||0)+1;tx.push(p.pos+'º lugar')});S.coins+=tot;NGIGN+=tot;SFX.up();save();hud();setTimeout(function(){toast('Ranking da semana: você ficou em '+tx.join(', ')+'! +'+ngFmt(tot)+' moedas'+(j.premios.some(function(p){return p.pos<=3})?' e um troféu para a fazenda':'')+'.',7000)},4000)}).catch(function(){})}

/* ---------- relógio dos negócios ---------- */
setInterval(function(){try{if(!S||VISIT)return;mktCalc();ngPoll();barTick();encTick();ngRiq();rkEnvia(false)}catch(e){}},1000);
var _btNeg=boot;boot=function(){var r=_btNeg.apply(this,arguments);try{mktCalc();NGLC=null;placaFaz();cavPura();mktAviso();setTimeout(rkPremios,6000)}catch(e){}return r};
try{mktCalc()}catch(e){}

/* ---------- botão Negócios no menu ---------- */
(function(){var mn=document.querySelector('.fz-menu');if(!mn||$('fzNeg'))return;var b=document.createElement('button');b.className='fz-mb';b.id='fzNeg';b.title='Negócios';b.innerHTML='<img alt="" id="fzNegIc"><span>Negócios</span><em id="fzNegN" style="display:none"></em>';var ref=$('fzInv');if(ref&&ref.nextSibling)mn.insertBefore(b,ref.nextSibling);else mn.appendChild(b);
 b.onclick=function(){openPanel('negocios')};function ic_(){var s=ngIc(32);if(s)$('fzNegIc').src=s;else setTimeout(ic_,500)}ic_()})();
setInterval(function(){var e=$('fzNegN');if(!e||!S)return;var n=(S.bar&&S.bar.cx>0?1:0)+(S.enc&&(S.inv[S.enc.k]||0)>=S.enc.n?1:0)+(bcoValor().ok&&bcoDias()>=BCO.max?1:0);e.textContent=n;e.style.display=n?'':'none'},2000);

/* ---------- painel Negócios ---------- */
function ngTabs(){return[['banco','Banco',ngIc(88)],['barraca','Barraca',ngIc(89)],['mercado','Mercado',ngIc(91)],['encomendas','Encomendas',ngIc(15)],['bens','Bens',ngIc(90)],['riqueza','Riqueza',ngIc(43)]]}
function renderNeg(){var T=$('fzPTitle'),h='',st=S.coins;T.textContent='Negócios';h=tiraIcones(ngTabs(),NGSUB,'ngtab','t','fz-lt');
 var ti=ngTit();h+='<p class="fz-p small fz-ngtop">Título: <b>'+TITR[ti][0]+'</b> · patrimônio '+ngFmt(ngPat())+' moedas</p>';
 if(NGSUB==='banco'){var b=bcoValor();h+='<p class="fz-p">Guarde moedas no <b>Banco Minas Frutt</b>: rendem <b>1,5% ao dia</b> (até 30 dias). Sacando antes de <b>3 dias</b>, você recebe só o que aplicou.</p><ul class="fz-list">';
  if(b.v){h+=line(ngIc(88),'Aplicado: '+ngFmt(S.bco.v)+' moedas',b.ok?'Rendeu '+ngFmt(b.j)+' em '+b.d+' dia'+(b.d>1?'s':'')+' · vale '+ngFmt(b.v)+(b.d>=BCO.max?' · chegou no máximo de 30 dias':''):'Faltam '+fmt((BCO.prazo*864e5-(now()-S.bco.t))/1000)+' para começar a render','<button class="fz-btn sm'+(b.ok?'':' ghost')+'" data-a="bcosaca">Sacar '+ngFmt(b.v)+'</button>')}
  else h+=line(ngIc(88),'Nada aplicado','Aplique e deixe render','');
  h+='</ul><p class="fz-p small">Aplicar mais junta tudo numa aplicação nova (o prazo de 3 dias recomeça).</p><div class="fz-bb fz-ngbt">'+[[.25,'25%'],[.5,'Metade'],[1,'Tudo']].map(function(o){var q=Math.floor(st*o[0]);return'<button class="fz-btn sm" data-a="bcoapl" data-q="'+q+'" '+(q<100?'disabled':'')+'>Aplicar '+o[1]+'<small> '+ngFmt(q)+'</small></button>'}).join('')+'</div>'}
 else if(NGSUB==='barraca'){var B=S.bar,nx=BARL[B?B.lv+1:1];
  if(!B)h+='<p class="fz-p">Compre um ponto na vila e tenha a sua <b>barraca</b>. Você abastece com a colheita e ela <b>vende sozinha</b>, mesmo com o jogo fechado, pagando mais que o Armazém.</p>';
  else{var L=BARL[B.lv];h+='<p class="fz-p"><b>'+L.n+'</b> · vende 1 item a cada '+L.iv+'s pagando <b>'+Math.round((L.m-1)*100)+'% a mais</b>. Já vendeu '+(B.vd||0)+' itens.</p><ul class="fz-list">'+line(ngIc(32),'Caixa: '+ngFmt(B.cx||0)+' moedas','Estoque: '+barEst()+' de '+L.cap+' itens','<button class="fz-btn sm" data-a="barrec" '+(B.cx?'':'disabled')+'>Recolher</button>')+'</ul>';
   var es=Object.keys(B.e).filter(function(k){return B.e[k]>0});if(es.length)h+='<p class="fz-p small">Na barraca: '+es.map(function(k){return ITEMS[k].n+' ×'+B.e[k]}).join(', ')+'</p>';
   var iv=Object.keys(S.inv).filter(function(k){return S.inv[k]>0&&ITEMS[k]&&ITEMS[k].p>0});h+='<p class="fz-p"><b>Abastecer com o Armazém</b></p>';
   if(!iv.length)h+='<p class="fz-empty">Sem colheita no Armazém.</p>';else{h+='<ul class="fz-list">';iv.forEach(function(k){h+=line(ic(k),ITEMS[k].n+' ×'+S.inv[k],'Vende por '+Math.round(ITEMS[k].p*L.m)+' cada','<span class="fz-bb"><button class="fz-btn sm ghost" data-a="barpoe" data-k="'+k+'" data-q="10">Pôr 10</button><button class="fz-btn sm" data-a="barpoe" data-k="'+k+'" data-q="9999">Pôr tudo</button></span>')});h+='</ul>'}}
  if(nx)h+='<ul class="fz-list">'+line(ngIc(89),(B?'Melhorar para ':'Comprar ')+nx.n,S.lv<nx.lv?'Libera no nível '+nx.lv:'Até '+nx.cap+' itens · 1 venda a cada '+nx.iv+'s · +'+Math.round((nx.m-1)*100)+'% no preço',S.lv<nx.lv?'<em>Nível '+nx.lv+'</em>':'<button class="fz-btn sm" data-a="barbuy" '+(st<nx.c?'disabled':'')+'>'+ngFmt(nx.c)+' moedas</button>')+'</ul>'}
 else if(NGSUB==='mercado'){h+='<p class="fz-p">Os preços mudam toda segunda-feira, como o encarte das lojas. Aproveite o que está em alta!</p><ul class="fz-list">';
  MKT.alta.forEach(function(k){var it=ITEMS[k];h+=line(ic(k),it.n+' · EM ALTA','Paga o dobro esta semana: '+it.p+' moedas (normal '+it.p0+')'+(CROPS[k].lv>S.lv?' · libera no nível '+CROPS[k].lv:''),'<em class="fz-up">×2</em>')});
  var bx=ITEMS[MKT.baixa];h+=line(ic(MKT.baixa),bx.n+' · em baixa','Paga menos esta semana: '+bx.p+' moedas (normal '+bx.p0+')','<em class="fz-dn">−40%</em>')+'</ul><p class="fz-p small">Os preços valem no Armazém, na Minas Frutt Atacado, na barraca e nos pedidos.</p>'}
 else if(NGSUB==='encomendas'){var E=S.enc;if(!E)h+='<p class="fz-empty">'+(S.lv<3?'Encomendas especiais liberam no nível 3.':'Nenhuma encomenda agora. A próxima chega em '+fmt(Math.max(0,(S.encN||now())-now())/1000)+'.')+'</p>';
  else{var tem=S.inv[E.k]||0;h+='<p class="fz-p">Uma encomenda grande paga muito mais que a venda comum, mas tem prazo.</p><ul class="fz-ord"><li><div class="fz-oh"><b>'+E.de+'</b><small>'+ngFmt(E.c)+' moedas · '+E.xp+' xp · vence em '+fmt(Math.max(0,E.e-now())/1000)+'</small></div><div class="fz-items"><span class="fz-need'+(tem>=E.n?' ok':'')+'"><img src="'+ic(E.k)+'" alt="">'+Math.min(tem,E.n)+'/'+E.n+' '+ITEMS[E.k].n.toLowerCase()+'</span></div><div class="fz-ob"><button class="fz-btn" data-a="encent" '+(tem>=E.n?'':'disabled')+'>Entregar</button></div></li></ul>'}}
 else if(NGSUB==='bens'){S.lux=S.lux||{};h+='<p class="fz-p">Coisas caras que todo mundo vê quando visita a sua fazenda.</p><ul class="fz-list">';
  BENS.forEach(function(b){var tem=S.lux[b.k],l=b.lv>S.lv,rq=b.req&&!b.req();h+=line(ngIc(b.ic),b.n,tem?'Seu':l?'Libera no nível '+b.lv:b.d,tem?'<em>Seu</em>':l?'<em>Nível '+b.lv+'</em>':rq?'<em>'+b.rq+'</em>':'<button class="fz-btn sm" data-a="bembuy" data-k="'+b.k+'" '+(st<b.c?'disabled':'')+'>'+ngFmt(b.c)+' moedas</button>')});
  h+='</ul><button class="fz-btn ghost wide" data-a="ngdeco">Ver decorações de luxo (fonte, estátua dourada…)</button>'}
 else if(NGSUB==='riqueza'){h+='<p class="fz-p"><b>Títulos</b> (pelo maior patrimônio que você já teve)</p><ul class="fz-list">';TITR.forEach(function(t,i){h+=line(ngIc(i<=ti?42:38),t[0],t[1]?'A partir de '+ngFmt(t[1])+' moedas':'Para começar',i<=ti?'<em>Conquistado</em>':'')});
  h+='</ul><p class="fz-p"><b>Ranking da semana</b> · quem mais ganhou moedas de segunda a domingo. Você ganhou <b>'+ngFmt((S.gs&&S.gs.v)||0)+'</b> esta semana.</p><div id="fzRank"><p class="fz-p small">Carregando o ranking…</p></div><p class="fz-p small">Prêmios toda segunda-feira: 1º 5.000 moedas e troféu de ouro, 2º 3.000 e troféu de prata, 3º 2.000 e troféu de bronze, do 4º ao 10º 800 moedas. O ranking também fica no mural da vila.</p>'}
 $('fzBody').innerHTML=h;$('fzPCoins').textContent=fmtMoeda(S.coins);$('fzBody').querySelectorAll('[data-a]').forEach(function(x){x.onclick=function(){doAction(x.dataset)}});setTimeout(function(){try{lojaCentra()}catch(e){}},0);
 if(NGSUB==='riqueza')rkVer(function(j){var el=$('fzRank');if(!el)return;el.innerHTML=rkHTML(j)})}
function rkHTML(j){if(j.local)return'<p class="fz-empty">O ranking aparece quando você joga com a sua conta.</p>';if(!j.ok)return'<p class="fz-empty">'+esc(j.erro||'Não deu para carregar o ranking agora.')+'</p>';if(!j.top||!j.top.length)return'<p class="fz-empty">Ninguém no ranking ainda esta semana. Seja o primeiro!</p>';
 var h='<ol class="fz-rank">';j.top.forEach(function(r,i){h+='<li class="'+(AUTH&&r.u===AUTH.u?'eu':'')+'"><b>'+(i+1)+'º</b><span>'+esc(r.u)+(r.t?' <small>'+esc(r.t)+'</small>':'')+'</span><em>'+ngFmt(r.g)+'</em></li>'});h+='</ol>';if(j.pos>10)h+='<p class="fz-p small">Você está em '+j.pos+'º lugar de '+j.total+'.</p>';return h}
var _rpNeg=renderPanel;renderPanel=function(){if(panel==='negocios'){renderNeg();return}_rpNeg.apply(this,arguments);try{
 if(panel==='armazem'&&MKT.alta){var bd=$('fzBody');if(bd&&!bd.querySelector('.fz-ngmk'))bd.insertAdjacentHTML('afterbegin','<p class="fz-p small fz-ngmk">Em alta esta semana: <b>'+MKT.alta.map(function(k){return ITEMS[k].n}).join(' e ')+'</b> (pagam o dobro). Em baixa: '+ITEMS[MKT.baixa].n+'.</p>')}
 if(panel==='maquina'&&curMach&&MACH[curMach.k]){var m=curMach,vz=mtVence(m),bd2=$('fzBody'),pr=mtPreco(m);if(bd2){bd2.insertAdjacentHTML('afterbegin','<div class="fz-mup"><span>'+(vz?'Precisa de manutenção: está 50% mais lenta.':'Manutenção em dia por mais '+fmt(Math.max(0,7*864e5-(now()-m.mt))/1000)+'.')+'</span>'+(vz?'<button class="fz-btn sm" data-a="mant" '+(S.coins<pr?'disabled':'')+'>Manutenção · '+ngFmt(pr)+' moedas</button>':'')+'</div>');var mb=bd2.querySelector('[data-a="mant"]');if(mb)mb.onclick=function(){doAction(mb.dataset)}}}}catch(e){}};
var _daNeg=doAction;doAction=function(d){var a=d.a;
 if(a==='ngtab'){NGSUB=d.t;renderPanel();return}
 if(a==='bcoapl'){bcoAplica(+d.q);return}if(a==='bcosaca'){bcoSaca();return}
 if(a==='barbuy'){barCompra();return}if(a==='barrec'){barRecolhe();return}if(a==='barpoe'){barPoe(d.k,+d.q);return}
 if(a==='encent'){encEntrega();return}if(a==='bembuy'){bemCompra(d.k);return}
 if(a==='ngdeco'){sub='deco';CATF='luxo';openPanel('loja','deco');return}
 if(a==='mant'){var m=curMach,pr=mtPreco(m);if(!m||S.coins<pr)return;S.coins-=pr;m.mt=now();SFX.up();toast('Manutenção feita! A máquina voltou à velocidade normal por 7 dias.',3500);save();hud();renderPanel();return}
 return _daNeg(d)};

/* ---------- barraca na vila (bairro novo, perto dos trilhos) e ranking no mural ---------- */
var _cmBar=cidMonta;cidMonta=function(){var r=_cmBar.apply(this,arguments);try{if(!MOR)for(var i=0;i<3;i++)XB[(BARX+i)+','+BARY]=1}catch(e){}return r};
var _cdBar=cidDraw;cidDraw=function(objs,t,at){_cdBar.apply(this,arguments);if(MOR||!S||VISIT)return;var x=(BARX+1.5)*TS,y=(BARY+1)*TS,B=S.bar;
 objs.push({b:y,f:function(){var im=xa('banca');if(B&&im){at(im,x,y);xNome(BARL[B.lv].n+(B.cx?' · '+ngFmt(B.cx)+' no caixa':''),x,y-im.height-2)}else{X.fillStyle='#2e1a10';X.fillRect(x-1,y-14,3,14);X.fillRect(x-12,y-26,24,13);X.fillStyle='#e8b878';X.fillRect(x-11,y-25,22,11);X.fillStyle='#8a4f24';X.fillRect(x-11,y-15,22,1);xNome('Ponto à venda',x,y-30)}}})};
var _ctBar=cidTap;cidTap=function(w){if(!MOR&&S&&!VISIT){var tx=Math.floor(w.x/TS),ty=Math.floor(w.y/TS);
  if(tx>=BARX&&tx<=BARX+2&&(ty===BARY||ty===BARY-1||ty===BARY-2)){enqueue(BARX+1,BARY+1,function(){if(S.bar){NGSUB='barraca';openPanel('negocios')}else{var L=BARL[1];dlg('luis','Ponto à venda','Este ponto é perfeito para uma barraca! Você abastece com a sua colheita e ela vende sozinha, pagando 20% a mais. Custa '+ngFmt(L.c)+' moedas'+(S.lv<L.lv?' e libera no nível '+L.lv:'')+'.',[['Ver em Negócios',function(){NGSUB='barraca';openPanel('negocios')}],['Agora não',null]])}},8,10);return true}
  if(CID.mural&&tx===CID.mural[0]&&ty===CID.mural[1]){dlg('elder','Mural da vila','Aqui ficam a história da Minas Frutt e o ranking da semana: quem mais ganhou moedas leva prêmio toda segunda-feira!',[['Ranking da semana',function(){NGSUB='riqueza';openPanel('negocios')}],['História da Minas Frutt',function(){historia()}],['Fechar',null]]);return true}}
 return _ctBar(w)};
/* ================= ENTRADA DA MINA ILUMINADA À NOITE: tochas nos pilares e brilho saindo do túnel ================= */
var MINAL=[[642.5,47],[680.5,47],[717.5,47]];
var _llMina=lightsList;lightsList=function(night){var L=_llMina.apply(this,arguments);if(night&&SCENE==='fora'){MINAL.forEach(function(p){L.push({x:p[0],y:p[1]-3,r:46})});L.push({x:701,y:60,r:36})}return L};
var _nlMina=nightLayer;nightLayer=function(t){_nlMina.apply(this,arguments);if(SCENE!=='fora')return;var hr=gHr();if(!(hr>=17.5||hr<6.5))return;var z=cam.z*DPR,k=hr>=19||hr<5.5?1:hr>=17.5&&hr<19?(hr-17.5)/1.5:(6.5-hr);
 X.setTransform(1,0,0,1,0,0);X.globalAlpha=Math.max(0,Math.min(1,k));
 MINAL.forEach(function(p,i){var sx=(p[0]-cam.x)*z,sy=(p[1]-cam.y)*z;if(sx<-60||sy<-60||sx>cv.width+60||sy>cv.height+60)return;var u=z,fl=Math.sin(t/90+i*2)>0?1:0,fl2=Math.sin(t/140+i)>.3?1:0;
  X.fillStyle='#2e1a10';X.fillRect(sx-2*u,sy-2*u,4*u,9*u);X.fillStyle='#8a4f24';X.fillRect(sx-1*u,sy-1*u,2*u,7*u);
  X.fillStyle='#2e1a10';X.fillRect(sx-3*u,sy-3*u,6*u,2*u);
  X.fillStyle='#de5c01';X.fillRect(sx-2*u,sy-8*u-fl*u,4*u,5*u+fl*u);X.fillStyle='#f9c719';X.fillRect(sx-1*u,sy-7*u-fl2*u,2*u,4*u+fl2*u);X.fillStyle='#fff2a0';X.fillRect(sx-.5*u,sy-5*u,1*u,2*u)});
 var ex=(701-cam.x)*z,ey=(60-cam.y)*z;X.globalCompositeOperation='lighter';X.globalAlpha=.18*Math.max(0,Math.min(1,k))*(0.85+.15*Math.sin(t/200));var gr=30*z;X.drawImage(GLOWSP,ex-gr,ey-gr,gr*2,gr*2);X.globalCompositeOperation='source-over';X.globalAlpha=1};
/* ================= CHOCAR / CRIA COM ANIMAÇÃO: mostra o filhote que nasceu e a raridade; bichos raros com cor própria ================= */
var RARTINT=[null,[176,112,64],[90,110,170],[150,90,210],[240,190,50]];
function rarIm(im,ra,bb){var key='_rar'+ra+(bb?'b':'');if(im[key])return im[key];var c=document.createElement('canvas');c.width=im.width;c.height=im.height;var x=c.getContext('2d');x.drawImage(im,0,0);
 try{var d=x.getImageData(0,0,c.width,c.height),p=d.data,T=RARTINT[ra],sl=0,nl=0;for(var j=0;j<p.length;j+=4)if(p[j+3]>10){sl+=(p[j]*.3+p[j+1]*.59+p[j+2]*.11)/255;nl++}var esc_=nl&&sl/nl<.42;for(var i=0;i<p.length;i+=4){if(p[i+3]<10)continue;var r=p[i],g=p[i+1],b=p[i+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(r*.3+g*.59+b*.11)/255;
  if(l<.1||(r>200&&g<80&&b<80))continue;var f=esc_?Math.min(1.3,.38+l*1.1):Math.min(1.4,.12+l*1.3),m=ra===4?.9:.82;p[i]=Math.min(255,Math.round(r*(1-m)+T[0]*f*m));p[i+1]=Math.min(255,Math.round(g*(1-m)+T[1]*f*m));p[i+2]=Math.min(255,Math.round(b*(1-m)+T[2]*f*m))}x.putImageData(d,0,0)}catch(e){}
 try{im[key]=c}catch(e){}return c}
var _aiRar=animIm;animIm=function(a){var im=_aiRar.apply(this,arguments);return im&&a&&a.ra>0?rarIm(im,a.ra):im};

/* cria: mesma chance de antes, mas depois de 5 crias sem melhorar a próxima melhora com certeza */
anCruzar=function(k){var msg=anPodeCruzar(k);if(msg){toast(msg,3200);return}
 var ad=S.animals.filter(function(a){return a.k===k&&!a.bb}).sort(function(x,y){return(y.ra||0)-(x.ra||0)}),pa=ad[0],pb=ad[1],n0=S.animals.length,tt=toast;
 toast=function(){};try{_acR(k)}finally{toast=tt}
 if(S.animals.length<=n0)return;var f=S.animals[S.animals.length-1],base=Math.max(pa.ra||0,pb.ra||0),ra=rarCruza(pa.ra||0,pb.ra||0);S.criaP=S.criaP||{};
 if(ra<=base&&base<4){S.criaP[k]=(S.criaP[k]||0)+1;if(S.criaP[k]>=5)ra=base+1}if(ra>base)S.criaP[k]=0;
 f.ra=ra;save();renderPanel();chocaAnim(k,f,ra>base)};
function chocaAnim(k,f,up){var ave=k==='galinha'||k==='pato',o=$('fzChoca');if(!o){o=document.createElement('div');o.id='fzChoca';o.className='fz-choca';root.appendChild(o)}
 o.innerHTML='<div class="fz-chocac"><canvas width="96" height="96"></canvas><div class="fz-chocat"><b>'+(ave?'Chocando o ovo…':'Vem aí um filhote…')+'</b></div><button class="fz-btn" style="visibility:hidden">Que lindo!</button></div>';o.classList.add('on');
 var cv2=o.querySelector('canvas'),x=cv2.getContext('2d'),t0=performance.now(),ovo=aget(ITEMS[ANIMALS[k].out].ic),bt=o.querySelector('button'),txt=o.querySelector('.fz-chocat'),fim=false,cor=RARC[f.ra||0],fa=Object.assign({},f),pr=[];fa.bb=now()-anCresce(k)*.1;var sp=animIm(fa,0,false);if(!sp){delete fa.bb;sp=animIm(fa,0,false)}
 bt.onclick=function(){fim=true;o.classList.remove('on')};x.imageSmoothingEnabled=false;try{SFX.plant()}catch(e){}
 function heart(cx,cy,s){var H=[".##.##.","#######","#######",".#####.","..###..","...#..."];x.fillStyle='#e84a6a';H.forEach(function(r,j){for(var i=0;i<7;i++)if(r[i]==='#')x.fillRect(Math.round(cx+(i-3.5)*s),Math.round(cy+(j-3)*s),Math.ceil(s),Math.ceil(s))})}
 function frame(){if(fim)return;var t=(performance.now()-t0)/1000;x.clearRect(0,0,96,96);
  if(t<1.6){var a=Math.sin(t*22)*Math.min(1,t*.9)*.35;x.save();x.translate(48,60);
   if(ave&&ovo){x.rotate(a);x.drawImage(ovo,-16,-28,32,32);if(t>1){x.fillStyle='#2e1a10';x.fillRect(-6,-16,3,1);x.fillRect(-3,-15,3,1);x.fillRect(0,-16,3,1);x.fillRect(3,-15,3,1)}}
   else{var s=3+Math.sin(t*10)*.4+t*.6;x.restore();x.save();heart(48,48,s)}x.restore()}
  else{var q=Math.min(1,(t-1.6)/.35);if(q<1){x.fillStyle='rgba(255,255,255,'+(1-q)+')';x.fillRect(0,0,96,96)}
   x.save();x.translate(48,52);x.rotate(t*.6);x.fillStyle=cor;x.globalAlpha=.35;for(var i=0;i<8;i++){x.rotate(Math.PI/4);x.beginPath();x.moveTo(0,0);x.lineTo(-7,-60);x.lineTo(7,-60);x.closePath();x.fill()}x.restore();x.globalAlpha=1;
   if(sp){var sc=Math.max(2,Math.floor(48/Math.max(sp.width,sp.height))),w=sp.width*sc,h=sp.height*sc,by=Math.round(Math.abs(Math.sin(t*4))*-3);x.drawImage(sp,Math.round(48-w/2),Math.round(66-h+by),w,h)}
   if(f.ra>=2&&Math.random()<.3)pr.push({x:20+Math.random()*56,y:70,v:-20-Math.random()*20,a:1});pr.forEach(function(p){p.y+=p.v/60;p.a-=.015;x.globalAlpha=Math.max(0,p.a);x.fillStyle=f.ra===4?'#ffe27a':'#fff';x.fillRect(Math.round(p.x),Math.round(p.y),2,2)});x.globalAlpha=1;pr=pr.filter(function(p){return p.a>0});
   if(!txt.dataset.ok){txt.dataset.ok=1;txt.innerHTML=(up?'<em class="fz-chup">Raridade nova!</em>':'')+'<b>'+(ave?'Nasceu: ':'Nasceu: ')+esc(anEsp(f))+'</b><span style="color:'+cor+'">'+RARN[f.ra||0]+'</span><small>'+(f.ra?'Quanto mais raro, mais '+ITEMS[ANIMALS[k].out].n.toLowerCase()+' e mais valor na venda.':'Cruze os mais raros para ter chance de uma espécie melhor.')+'</small>';bt.style.visibility='visible';try{(up?SFX.up:SFX.coin)()}catch(e){}if(up&&typeof confetti==='function')try{confetti()}catch(e){}}}
  requestAnimationFrame(frame)}requestAnimationFrame(frame)}
var _rpCh=renderPen;renderPen=function(){var h=_rpCh(),k=curPen;if(k==='galinha'||k==='pato'){h=h.replace('>Ter um filhote</button>','>Chocar um ovo</button>').replace('Cria de filhotes','Chocar ovos')}
 if(ESPEC[k]){var P=(S.criaP||{})[k]||0;h=h.replace('Os raros dão mais produto e valem mais na venda.','Os raros dão mais produto, valem mais na venda e têm cor diferente. Depois de 5 crias sem melhorar, a próxima melhora com certeza ('+Math.min(P,4)+'/5).')}return h};
/* ================= BICHOS MAIS LENTOS (os raros produzem mais rápido) ================= */
(function(){var NT={galinha:900,pato:1080,ovelha:2100,vaca:1800,cabra:2100,porco:3000};for(var k in NT)if(ANIMALS[k]){ANIMALS[k].t0=ANIMALS[k].t0||ANIMALS[k].t;ANIMALS[k].t=NT[k]}})();
anCresce=function(k){return(ANIMALS[k].t0||ANIMALS[k].t)*20*1000};
var RARVEL=[1,.9,.8,.7,.6];
function anVel(){if(!S||!S.animals)return;S.animals.forEach(function(a){if(!a.r||a.bb||!(a.ra>0)||a._rr===a.r)return;var D=ANIMALS[a.k];if(!D)return;var falta=a.r-now();if(falta>0&&falta<=D.t*1000+5000)a.r=Math.round(a.r-D.t*1000*(1-RARVEL[a.ra]));a._rr=a.r})}
var _wdVel=wander;wander=function(dt){_wdVel(dt);try{anVel()}catch(e){}};
var _asVel=animStatus;animStatus=function(a){var s=_asVel(a);if(a.ra>0)s=[s[0],s[1]+' · produz '+Math.round((1-RARVEL[a.ra])*100)+'% mais rápido'];return s};

/* ================= REVELAÇÃO GENÉRICA (rainha da colmeia) ================= */
function revelaAnim(o){var w=$('fzChoca');if(!w){w=document.createElement('div');w.id='fzChoca';w.className='fz-choca';root.appendChild(w)}
 w.innerHTML='<div class="fz-chocac"><canvas width="96" height="96"></canvas><div class="fz-chocat"><b>'+o.tit+'</b></div><button class="fz-btn" style="visibility:hidden">Que lindo!</button></div>';w.classList.add('on');
 var c=w.querySelector('canvas'),x=c.getContext('2d'),t0=performance.now(),bt=w.querySelector('button'),tx=w.querySelector('.fz-chocat'),fim=false,cor=RARC[o.ra||0],pr=[];x.imageSmoothingEnabled=false;bt.onclick=function(){fim=true;w.classList.remove('on')};
 function hexa(cx,cy,r,cl){x.fillStyle=cl;x.beginPath();for(var i=0;i<6;i++){var a=Math.PI/3*i+Math.PI/6;x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}x.closePath();x.fill()}
 function fr(){if(fim)return;var t=(performance.now()-t0)/1000;x.clearRect(0,0,96,96);
  if(t<1.6){var s=1+Math.sin(t*14)*.08*Math.min(1,t);hexa(48,50,26*s,'#2e1a10');hexa(48,50,23*s,'#e8a018');hexa(48,50,15*s,'#f9c719');if(t>1){x.fillStyle='#2e1a10';x.fillRect(40,46,4,1);x.fillRect(46,52,5,1);x.fillRect(52,44,3,1)}}
  else{var q=Math.min(1,(t-1.6)/.35);if(q<1){x.fillStyle='rgba(255,255,255,'+(1-q)+')';x.fillRect(0,0,96,96)}x.save();x.translate(48,50);x.rotate(t*.6);x.fillStyle=cor;x.globalAlpha=.35;for(var i=0;i<8;i++){x.rotate(Math.PI/4);x.beginPath();x.moveTo(0,0);x.lineTo(-7,-60);x.lineTo(7,-60);x.closePath();x.fill()}x.restore();x.globalAlpha=1;
   var im=o.img;if(im){var sc=Math.max(2,Math.floor(44/Math.max(im.width,im.height))),w2=im.width*sc,h2=im.height*sc,by=Math.round(Math.sin(t*6)*2);x.drawImage(im,Math.round(48-w2/2),Math.round(50-h2/2+by),w2,h2)}
   if(o.ra>=2&&Math.random()<.3)pr.push({x:20+Math.random()*56,y:70,v:-20-Math.random()*20,a:1});pr.forEach(function(p){p.y+=p.v/60;p.a-=.015;x.globalAlpha=Math.max(0,p.a);x.fillStyle=o.ra===4?'#ffe27a':'#fff';x.fillRect(Math.round(p.x),Math.round(p.y),2,2)});x.globalAlpha=1;pr=pr.filter(function(p){return p.a>0});
   if(!tx.dataset.ok){tx.dataset.ok=1;tx.innerHTML=(o.up?'<em class="fz-chup">Raridade nova!</em>':'')+'<b>'+esc(o.nome)+'</b><span style="color:'+cor+'">'+RARN[o.ra||0]+'</span><small>'+esc(o.dica||'')+'</small>';bt.style.visibility='visible';try{(o.up?SFX.up:SFX.coin)()}catch(e){}if(o.up&&typeof confetti==='function')try{confetti()}catch(e){}}}
  requestAnimationFrame(fr)}requestAnimationFrame(fr)}

/* ================= COLMEIA: cruzamento com revelação, garantia de melhora e abelha da cor da raridade ================= */
function abelhaIm(e){var b=xa('beeic');if(!b)return null;return e>0?rarIm(b,e):b}
var _vaApR=vidaAct;vidaAct=function(d){if(d&&d.a==='apcruza'){var p=S.place[APX],o=S.place[+d.i],Q=(S.api=S.api||{q:[]}).q;if(!p||!p.ab||!o||!o.ab||S.coins<APCR)return true;var t=now();if((p.ab.cz||0)>t||(o.ab.cz||0)>t)return true;
  S.coins-=APCR;var base=Math.max(p.ab.e,o.ab.e),e=rarCruza(p.ab.e,o.ab.e);S.apP=S.apP||0;if(e<=base&&base<4){S.apP++;if(S.apP>=5)e=base+1}if(e>base)S.apP=0;var up=e>base;
  p.ab.cz=t+APCD;o.ab.cz=t+APCD;Q.push({e:e});gain(10+e*6,0);save();hud();renderPanel();
  revelaAnim({tit:'A nova rainha está nascendo…',img:abelhaIm(e),nome:'Nasceu: rainha '+BEES[e].n.toLowerCase(),ra:e,up:up,dica:'Ela foi para as rainhas guardadas. '+(e>=2?'Faz mel especial: '+ITEMS[BEES[e].out].n.toLowerCase()+'.':'Cruze as mais raras para ter mel especial.')});return true}
 return _vaApR(d)};
var _rpApR=renderPanel;renderPanel=function(){_rpApR.apply(this,arguments);if(panel!=='api')return;try{var B=$('fzBody');if(B&&!B.querySelector('.fz-appity'))B.insertAdjacentHTML('beforeend','<p class="fz-p small fz-appity">Cruzar rainhas pode dar uma espécie mais rara. Depois de 5 cruzamentos sem melhorar, o próximo melhora com certeza ('+Math.min(S.apP||0,4)+'/5). Use o mel nas receitas do forno, da panela, do tacho, da prensa e do barril.</p>')}catch(e){}};

/* ================= RECEITAS COM MEL ================= */
(function(){var N={bolomel:['Bolo de mel',420,'x_fd_vanilla_cake'],paomel:['Pão de mel',480,'x_fd_banana_bread'],biscmel:['Biscoitos de mel',430,'x_fd_cookies'],panqmel:['Panquecas com mel',380,'x_fd_pancakes'],chamel:['Chá de laranja com mel',230,'x_fd_fruit_tea'],granmel:['Granola com mel',290,'x_fd_honey'],vitmel:['Vitamina com mel',280,'x_fi_vitamina'],docemel:['Doce de leite com mel',360,'x_fi_doce'],hidromel:['Hidromel',640,'vinhoI'],hidrojat:['Hidromel de jataí',950,'vinhoI'],licorur:['Licor de mel de uruçu',1200,'vinhoI']};
 for(var k in N)if(!ITEMS[k])ITEMS[k]={n:N[k][0],p:N[k][1],ic:N[k][2]};
 function add_(m,r){if(MACH[m]&&!MACH[m].r.some(function(q){return q.out===r.out}))MACH[m].r.push(r)}
 add_('forno',{out:'bolomel',in:{mel:1,ovo:2,farinha:1},t:2400});add_('forno',{out:'paomel',in:{mel:1,farinha:2,leite:1},t:2700});add_('forno',{out:'biscmel',in:{mel:1,farinha:1,manteiga:1},t:2100});
 add_('panela',{out:'panqmel',in:{farinha:1,ovo:2,mel:1},t:1500});add_('panela',{out:'chamel',in:{mel:1,laranja:3},t:900});add_('panela',{out:'granmel',in:{trigo:3,mel:1},t:1200});
 add_('prensa',{out:'vitmel',in:{banana:2,leite:1,mel:1},t:1500});add_('tacho',{out:'docemel',in:{leite:3,mel:1},t:2700});
 add_('barrilf',{out:'hidromel',in:{mel:3},t:5400});add_('barrilf',{out:'hidrojat',in:{meljatai:3},t:7200});add_('barrilf',{out:'licorur',in:{melurucu:2},t:9000});
 if(typeof EAT==='object'){EAT.bolomel=40;EAT.paomel=36;EAT.biscmel=28;EAT.panqmel=34;EAT.chamel=18;EAT.granmel=26;EAT.vitmel=30;EAT.docemel=30}})();
/* ================= RECEITAS COM INGREDIENTES QUE FAZEM SENTIDO ================= */
(function(){function R(m,out){return MACH[m]?MACH[m].r.filter(function(r){return r.out===out}):[]}
 function nome(k,n){if(ITEMS[k])ITEMS[k].n=n}
 /* pó de café para vender no mercadinho */
 if(!ITEMS.po_cafe){SP.i_pocafe=mk(16,16,function(x){rc(x,4,3,8,12,'#6b3a1c');rc(x,4,3,8,2,'#8a4f24');rc(x,3,2,1,13,C.o);rc(x,12,2,1,13,C.o);rc(x,4,15,8,1,C.o);rc(x,4,2,8,1,C.o);rc(x,6,7,4,4,'#f2e5db');rc(x,7,8,2,2,'#3b2412')});ITEMS.po_cafe={n:'Pó de café',p:18,ic:'i_pocafe'};if(ING.indexOf('po_cafe')<0)ING.push('po_cafe')}
 /* goiabada sem goiaba não existe: vira compota de maçã */
 nome('goiabada','Compota de maçã');R('tacho','goiabada').forEach(function(r){r.in={maca:3,fd_sugar:1}});
 /* tacho de doces fazia sopa: agora é cocada */
 nome('doce','Cocada');R('tacho','doce').forEach(function(r){r.in={fd_coconut:2,leite:1}});
 R('forno','torta').forEach(function(r){r.in={maca:3,farinha:1,ovo:1}});
 /* café precisa de pó de café */
 R('panela','fd_coffee').forEach(function(r){r.in={po_cafe:1,leite:1}});R('fogao','fd_coffee').forEach(function(r){r.in={po_cafe:1,fd_sugar:1}});R('fogao','fd_espresso').forEach(function(r){r.in={po_cafe:2}});
 /* peixe certo em cada prato e arroz no sushi */
 nome('fd_fried_calamari','Iscas de peixe fritas');R('panela','fd_rice_bowl').forEach(function(r){r.in={m_albacore:1,fd_rice:1}});R('panela','fd_maki_sushi').forEach(function(r){r.in={m_tuna:1,fd_rice:1,pepino:1}});
 R('panela','fd_tom_kha_soup').forEach(function(r){r.in={m_red_snapper:1,leite:1,pimentao:1}});
 nome('fd_chamomile_tea','Chá de flores');nome('fd_adzuki_bean','Feijão');
 /* mandioca: pão de queijo, farofa, bolo e escondidinho */
 if(CROPS.mandioquinha)CROPS.mandioquinha.n='Mandioca';nome('mandioquinha','Mandioca');nome('fd_parsnip_soup','Caldo de mandioca');
 ICON={}})();
/* ================= GOIABEIRA E PÉ DE CAFÉ: grão → café torrado → xícara de café ================= */
var GCIMG=new Image();GCIMG.onload=function(){['i_goiaba','i_graocafe','i_cafetorr','i_xicara'].forEach(function(k,i){var c=document.createElement('canvas');c.width=16;c.height=16;var x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(GCIMG,i*16,0,16,16,0,0,16,16);SP[k]=c;delete ICON[k];delete ICON[k.slice(2)]})};GCIMG.src=asrc('/assets/img/fz/ui/goicafe.png?v=1');
(function(){var N={goiaba:['Goiaba',14,'i_goiaba'],graocafe:['Grão de café',10,'i_graocafe'],cafetorr:['Café torrado',55,'i_cafetorr'],xicara:['Xícara de café',90,'i_xicara'],sucogoiaba:['Suco de goiaba',70,ITEMS.suco?ITEMS.suco.ic:'i_suco'],compota:['Compota de maçã',90,ITEMS.geleia?ITEMS.geleia.ic:'i_geleia']};
 for(var k in N)if(!ITEMS[k])ITEMS[k]={n:N[k][0],p:N[k][1],ic:N[k][2]};
 if(!TREES.goiabeira)TREES.goiabeira={n:'Goiabeira',c:480,lv:5,t:9000,out:'goiaba',q:6,fr:'goiaba'};
 function R(m,out){return MACH[m]?MACH[m].r.filter(function(r){return r.out===out}):[]}
 function add_(m,r){if(MACH[m]&&!MACH[m].r.some(function(q){return q.out===r.out}))MACH[m].r.push(r)}
 /* goiabada volta a ser de goiaba; a compota de maçã fica como receita própria */
 if(ITEMS.goiabada)ITEMS.goiabada.n='Goiabada';R('tacho','goiabada').forEach(function(r){r.in={goiaba:3,fd_sugar:1}});add_('tacho',{out:'compota',in:{maca:3,fd_sugar:1},t:2400});
 add_('prensa',{out:'sucogoiaba',in:{goiaba:3},t:1350});
 /* café: torra no forno ou no fogão, xícara na panela ou no fogão */
 add_('forno',{out:'cafetorr',in:{graocafe:4},t:1800});add_('fogao',{out:'cafetorr',in:{graocafe:4},t:1800});
 add_('panela',{out:'xicara',in:{cafetorr:1,leite:1},t:600});add_('fogao',{out:'xicara',in:{cafetorr:1,fd_sugar:1},t:600});
 R('panela','fd_coffee').forEach(function(r){r.in={cafetorr:1,leite:1}});R('fogao','fd_coffee').forEach(function(r){r.in={cafetorr:1,fd_sugar:1}});R('fogao','fd_espresso').forEach(function(r){r.in={cafetorr:2}});
 var ip=ING.indexOf('po_cafe');if(ip>=0)ING.splice(ip,1);delete ITEMS.po_cafe;
 if(typeof EAT==='object'){EAT.goiaba=7;EAT.sucogoiaba=20;EAT.xicara=60;EAT.compota=18}
 if(typeof BCOK!=='undefined')BCOK=null})();
/* árvore: a goiabeira nasce das cores da laranjeira do pack */
var GCTREE=0;function gcArvores(){if(GCTREE||!A.laranjeira_g||!A.laranjeira_r)return;GCTREE=1;
 function tinge(src,fruta,folha){var c=document.createElement('canvas');c.width=src.width;c.height=src.height;var x=c.getContext('2d');x.drawImage(src,0,0);var d=x.getImageData(0,0,c.width,c.height),p=d.data;
  for(var i=0;i<p.length;i+=4){if(p[i+3]<10)continue;var r=p[i],g=p[i+1],b=p[i+2],key=r+','+g+','+b;if(fruta[key]){var f=fruta[key];p[i]=f[0];p[i+1]=f[1];p[i+2]=f[2]}else if(folha&&g>r+20&&g>b){p[i]=Math.round(r*folha[0]);p[i+1]=Math.round(g*folha[1]);p[i+2]=Math.round(b*folha[2])}}x.putImageData(d,0,0);return c}
 var GO={'242,82,0':[150,186,30],'255,114,0':[206,232,70],'255,157,0':[246,252,170]},CF={'242,82,0':[150,22,30],'255,114,0':[208,44,46],'255,157,0':[244,108,92]};
 A.goiabeira_g=tinge(A.laranjeira_g,{},[1.05,1.02,.85]);A.goiabeira_r=tinge(A.laranjeira_r,GO,[1.05,1.02,.85]);
 delete ICON.goiabeira_r}
try{gcArvores()}catch(e){}setTimeout(function(){try{gcArvores()}catch(e){}},1500);
var _btGc=boot;boot=function(){var r=_btGc.apply(this,arguments);try{gcArvores()}catch(e){}return r};
/* ================= PÉ DE CAFÉ NA HORTA: um pezinho verde que enche de bolinhas vermelhas e dá muitos grãos ================= */
if(!CROPS.graocafe){CROPS.graocafe={n:'Pé de café',seed:40,t:14400,p:10,xp:30,lv:7,leaf:'#3f8a35'};COLD.graocafe=7}
var CAFEIMG=new Image();CAFEIMG.onload=function(){for(var i=0;i<7;i++){var c=document.createElement('canvas');c.width=16;c.height=16;var x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(CAFEIMG,i*16,0,16,16,0,0,16,16);if(i<6)A['c_graocafe'+i]=c;else{SP.r_graocafe=c;A.r_graocafe=c}}delete ICON.r_graocafe;try{if(typeof renderSeeds==='function')renderSeeds()}catch(e){}};CAFEIMG.src=asrc('/assets/img/fz/ui/cafe_pe.png?v=1');
var CAFEQ=6;var _hvCafe=harvest;harvest=function(k,c,wx,wy){if(!c||c.c!=='graocafe')return _hvCafe.apply(this,arguments);var _cx=cxAdd,_fl=float;cxAdd=function(kk,q){return _cx(kk,q*CAFEQ)};float=function(x,y,ic,t){if(typeof t==='string')t=t.replace(/^\+(\d+) Pé de café/,function(m,n){return '+'+(n*CAFEQ)+' grãos de café'});return _fl.apply(this,[x,y,ic,t])};try{return _hvCafe.apply(this,arguments)}finally{cxAdd=_cx;float=_fl}};
/* telescópio: foco (muda com o zoom e um pouquinho a cada noite) */
var CFOC=null;
function cFocoAlvo(){var zmin=CV.zmin||1,z=Math.max(zmin,CV.z),t=.2+.6*Math.log(z/zmin)/Math.log(14/zmin),off=(((hshS('foco'+today())>>>0)%21)-10)/100;return Math.max(.05,Math.min(.95,t+off))}
function cDesfoco(){if(!CV)return 0;if(CV.foco==null)CV.foco=.5;var d=Math.abs(CV.foco-cFocoAlvo());return Math.min(1,Math.max(0,d-.1)/.35)}
setInterval(function(){try{var cvs=$('fzCeuC');if(!CV||!cvs||!cvs.offsetParent)return;var bt=$('fzCeuB');if(!bt||$('fzCeuFoco'))return;var w=document.createElement('label');w.id='fzCeuFoco';w.className='fz-ceufoco';w.innerHTML='<span>Foco</span><input type="range" min="0" max="100" step="1" value="'+Math.round((CV.foco==null?.5:CV.foco)*100)+'" aria-label="Foco do telescópio">';bt.appendChild(w);var r=w.querySelector('input');r.addEventListener('input',function(){CV.foco=r.value/100});r.addEventListener('pointerdown',function(e){e.stopPropagation()});
 var CS=ceuS();if(!CS.focoV){CS.focoV=1;save();setTimeout(function(){cMsg('Novo: o <b>foco</b>! Quando a imagem ficar borrada, arraste o Foco até ficar nítida. Mudou o zoom, ajuste de novo.',5)},1500)}}catch(e){}},400);
/* constelações: dicas no Diário (formato + região do céu) e brilho de leve quando a ocular passa perto */
var CDICA={c_cruzeiro:'Uma pipa pequena de 4 estrelas, com uma quinta mais fraquinha ao lado.',c_orion:'Três estrelas bem alinhadas, como um cinto, cercadas por quatro mais fortes.',c_escorpiao:'Uma fileira curva de estrelas que termina num gancho, como um rabo.',c_ursa:'Sete estrelas: quatro fazem uma panela e três fazem o cabo.',c_lira:'Pequenininha: um losango de estrelas com uma bem brilhante na ponta.',c_touro:'Um V de estrelas, como dois chifres.',c_gemeos:'Duas fileiras de estrelas lado a lado, como dois irmãos.',c_leao:'Um gancho de estrelas na frente e um triângulo atrás, como um leão deitado.',c_sagitario:'Oito estrelas que lembram um bule de chá.',c_pegaso:'Um quadrado grande de estrelas com pernas saindo de um canto.'};
function cDicaC(c){var t=CDICA[c.id]||'Um desenho de estrelas.';try{if(typeof CEU==='object'&&CEU.W&&c.x!=null){var v=c.y<CEU.H/3?'na parte alta':c.y<CEU.H*2/3?'no meio':'na parte baixa',hz=c.x<CEU.W/3?'mais para a esquerda':c.x<CEU.W*2/3?'mais para o centro':'mais para a direita';t+=' Fica '+v+' do céu, '+hz+'.'}}catch(e){}return t+' Quando achar, toque numa estrela dela.'}
function cPerto(cn){if(!CV)return false;var mr=cn._mr||(cn._mr=Math.max.apply(null,cn.p.map(function(q){return Math.hypot(q[0],q[1])})));return Math.hypot(CV.x-cn.x,CV.y-cn.y)<mr*CK*1.8&&CV.z>=.8}
/* fases da Lua: fotografar a Lua registra a fase da noite; o Diário mostra as 8 com o lado escuro */
var LFASE=[0,4.2,7.4,11,14.8,18.5,22.1,25.6],LFN=['Lua nova','Lua crescente','Quarto crescente','Crescente gibosa','Lua cheia','Minguante gibosa','Quarto minguante','Lua minguante'];
function lfThumb(i){var k='_lft'+i;if(CSPR[k])return CSPR[k];var b=_cSpr3('lua');if(!b)return'';var s=cSombraLua(b,LFASE[i]),c=document.createElement('canvas');c.width=48;c.height=48;var x=c.getContext('2d');x.fillStyle='#0b1028';x.fillRect(0,0,48,48);x.imageSmoothingEnabled=false;x.drawImage(s,4,4,40,40);return CSPR[k]=c.toDataURL()}
var _cfFase=cFoto;cFoto=function(){var b=null;try{b=cMelhor()}catch(e){}_cfFase.apply(this,arguments);try{if(b&&b.id==='lua'){var CS=ceuS(),f=luaFase().i;CS.fases=CS.fases||{};if(!CS.fases[f]){CS.fases[f]=now();S.coins+=60;var n=Object.keys(CS.fases).length;setTimeout(function(){cMsg('Nova fase registrada: <b>'+LFN[f]+'</b> ('+n+'/8)! +60 moedas.'+(n===8?' Você completou todas as fases da Lua!':''),4)},2600);if(n===8){S.coins+=500;add('poeira',3)}save();hud()}}}catch(e){}};
var _cdFase=cDiario;cDiario=function(){_cdFase.apply(this,arguments);try{var D=$('fzCeuD');if(!D||D.style.display!=='block'||D.querySelector('.fz-lfases'))return;var CS=ceuS(),F=CS.fases||{},hj=luaFase().i,h='<h4 class="fz-lfases">Fases da Lua <em>'+Object.keys(F).length+'/8</em></h4><p class="fz-cwp">Fotografe a Lua em noites diferentes para registrar cada fase. Hoje: <b>'+LFN[hj]+'</b>.</p><div class="fz-lfg">';
 for(var i=0;i<8;i++){var ok=!!F[i];h+='<div class="fz-lfi'+(ok?'':' no')+(i===hj?' hoje':'')+'"><img src="'+lfThumb(i)+'" alt=""><small>'+(ok?LFN[i]:'???')+'</small></div>'}h+='</div>';
 var h4=D.querySelector('h4');if(h4)h4.insertAdjacentHTML('beforebegin',h);else D.insertAdjacentHTML('beforeend',h)}catch(e){}};
/* telescópio: dica ao vivo de enquadramento em cima do botão da câmera */
setInterval(function(){try{var cvs=$('fzCeuC');if(!CV||!cvs||!cvs.offsetParent){var d0=$('fzCeuDica');if(d0)d0.style.display='none';return}var fb=document.querySelector('[data-b="foto"]');if(!fb)return;var d=$('fzCeuDica');if(!d){d=document.createElement('div');d.id='fzCeuDica';d.className='fz-ceudica';fb.parentNode.appendChild(d)}d.style.display='';
 var b=cMelhor(),t;if(!b)t='Mire na Lua, num planeta ou numa constelação';else{var st='';for(var si=0;si<3;si++)st+=pxiHTML(si<b.st?0:1);t=esc(b.n)+' · '+st+(b.st===3?' · pronto!':!b.cen?' · centralize':!b.foco?' · ajuste o foco':b.peq?' · aproxime (+)':' · afaste (−)')}if(d._t!==t){d._t=t;d.innerHTML=t}}catch(e){}},300);
/* ---- céu: mais constelações e artes novas do céu profundo ---- */
(function(){
var NC=[
{id:'c_caomaior',n:'Cão Maior',m:[12,4],d:'O cachorro do caçador Órion. Tem Sírius, a estrela mais brilhante do céu noturno.',p:[[0,-40],[-10,-20],[6,-6],[-24,10],[20,14],[-36,36],[34,40],[0,60]],l:[[0,1],[1,2],[2,3],[2,4],[3,5],[4,6],[2,7]],dc:'Uma estrela muito, muito brilhante na cabeça de um cachorro de pé.'},
{id:'c_caomenor',n:'Cão Menor',m:[1,4],d:'Só duas estrelas: Prócion e Gomeisa. É o cachorrinho do caçador.',p:[[-26,10],[26,-10]],l:[[0,1]],dc:'Só duas estrelas juntinhas, uma bem forte e outra fraca.'},
{id:'c_quilha',n:'Quilha (Carina)',m:[12,5],d:'O fundo de um navio antigo. Canopo, a segunda estrela mais brilhante, fica nela.',p:[[-64,-20],[-30,-10],[0,-6],[26,10],[50,20],[30,36],[0,24],[64,-4]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,2],[4,7]],dc:'Uma linha longa como a quilha de um barco, com uma estrela fortíssima na ponta.'},
{id:'c_centauro',n:'Centauro',m:[3,7],d:'Metade homem, metade cavalo. Alfa Centauri, a estrela mais perto do Sol, é a pata dele.',p:[[-50,40],[-36,46],[-20,20],[0,0],[20,-16],[40,-30],[10,-40],[36,10],[60,-50]],l:[[0,2],[1,2],[2,3],[3,4],[4,5],[4,6],[3,7],[5,8]],dc:'Duas estrelas fortes coladinhas embaixo de um corpo grande de cavalo.'},
{id:'c_triaustral',n:'Triângulo Austral',m:[3,9],d:'Um triângulo de três estrelas bem visível perto do Cruzeiro do Sul.',p:[[-30,24],[30,20],[0,-30]],l:[[0,1],[1,2],[2,0]],dc:'Três estrelas que formam um triângulo quase perfeito.'},
{id:'c_tucano',n:'Tucano',m:[8,12],d:'Uma ave de bico grande, homenagem ao tucano das nossas matas.',p:[[-40,-20],[-20,-12],[0,-4],[20,10],[36,26],[14,30],[-4,16]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,2]],dc:'Um bico comprido de estrelas e um corpinho redondo.'},
{id:'c_grou',n:'Grou',m:[8,12],d:'Uma ave pernalta de pescoço comprido.',p:[[0,-50],[4,-24],[8,0],[-20,16],[-34,36],[30,18],[44,40]],l:[[0,1],[1,2],[2,3],[3,4],[2,5],[5,6]],dc:'Um pescoço longo de estrelas que se abre em duas pernas.'},
{id:'c_fenix',n:'Fênix',m:[10,1],d:'O pássaro de fogo que renasce das cinzas.',p:[[0,-30],[-30,-6],[30,-6],[-16,20],[16,20],[0,40]],l:[[0,1],[0,2],[1,3],[2,4],[3,5],[4,5],[1,2]],dc:'Asas abertas de estrelas em volta de um corpo curto.'},
{id:'c_pavao',n:'Pavão',m:[7,10],d:'Uma ave vaidosa. A estrela Pavão brilha na ponta da cauda.',p:[[-44,-30],[-20,-14],[0,0],[24,10],[10,30],[40,-10],[-10,40]],l:[[0,1],[1,2],[2,3],[2,4],[3,5],[4,6]],dc:'Uma estrela forte numa ponta, de onde sai uma cauda aberta.'},
{id:'c_coroaaustral',n:'Coroa Austral',m:[6,9],d:'Um arco pequeno de estrelas, como uma coroa de folhas.',p:[[-36,0],[-26,-16],[-10,-26],[10,-28],[26,-20],[36,-6]],l:[[0,1],[1,2],[2,3],[3,4],[4,5]],dc:'Um arco fininho de estrelas, como meia coroa.'},
{id:'c_capricornio',n:'Capricórnio',m:[8,10],d:'Uma cabra com rabo de peixe. Parece um sorriso torto no céu.',p:[[-44,-24],[-30,0],[-10,24],[20,20],[44,0],[40,-20],[0,-6]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0]],dc:'Um triângulo fino que parece um sorriso de lado.'},
{id:'c_aquario',n:'Aquário',m:[8,11],d:'O carregador de água, derramando um jarro de estrelas.',p:[[-50,-30],[-24,-24],[0,-30],[10,-10],[-6,10],[20,24],[0,44],[34,40]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[5,7]],dc:'Uma linha de estrelas que desce em zigue-zague, como água caindo.'},
{id:'c_virgem',n:'Virgem',m:[4,7],d:'A moça da colheita, segurando uma espiga. Espiga é a estrela mais forte dela.',p:[[-50,-20],[-24,-14],[0,0],[20,-20],[30,10],[10,30],[48,40],[-10,-40]],l:[[0,1],[1,2],[2,3],[2,4],[4,5],[4,6],[1,7]],dc:'Uma forma de Y comprido com uma estrela azulada forte embaixo.'},
{id:'c_corvo',n:'Corvo',m:[3,6],d:'Quatro estrelas formam uma vela de barco ou um corvo pousado.',p:[[-24,-20],[22,-26],[30,18],[-20,20],[-40,-34]],l:[[0,1],[1,2],[2,3],[3,0],[0,4]],dc:'Um quadrilátero torto de quatro estrelas, como uma vela.'},
{id:'c_hidra',n:'Hidra',m:[2,6],d:'A maior constelação do céu: uma cobra d’água comprida.',p:[[-70,-30],[-60,-40],[-50,-28],[-30,-10],[-10,0],[10,10],[30,6],[50,20],[70,30]],l:[[0,1],[1,2],[2,0],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8]],dc:'Uma cabeça pequena de estrelas e um corpo enorme que se arrasta.'},
{id:'c_cisne',n:'Cisne',m:[7,10],d:'Uma ave em voo formando uma grande cruz. Deneb é a cauda.',p:[[0,-50],[0,-24],[0,0],[0,40],[-40,-6],[-60,10],[40,-6],[60,10]],l:[[0,1],[1,2],[2,3],[2,4],[4,5],[2,6],[6,7]],dc:'Uma cruz grande, maior que o Cruzeiro, com asas compridas.'},
{id:'c_cassiopeia',n:'Cassiopeia',m:[10,12],d:'A rainha vaidosa. Cinco estrelas formam um W, baixinho no Norte.',p:[[-50,-10],[-26,14],[0,-4],[24,16],[50,-12]],l:[[0,1],[1,2],[2,3],[3,4]],dc:'Cinco estrelas em forma de W.'},
{id:'c_andromeda',n:'Andrômeda',m:[10,12],d:'A princesa acorrentada, ao lado de Pégaso. A galáxia de Andrômeda fica aqui.',p:[[-50,0],[-24,-6],[0,-14],[30,-22],[0,10],[30,20]],l:[[0,1],[1,2],[2,3],[1,4],[4,5]],dc:'Duas fileiras de estrelas que saem de um mesmo ponto, como um V deitado.'},
{id:'c_aries',n:'Áries',m:[11,1],d:'O carneiro de lã dourada. Só três estrelas fáceis de ver.',p:[[-30,10],[0,0],[16,-8],[40,-30]],l:[[0,1],[1,2],[2,3]],dc:'Uma curva curtinha de três ou quatro estrelas, como um chifre.'},
{id:'c_peixes',n:'Peixes',m:[10,12],d:'Dois peixes amarrados por uma fita de estrelas.',p:[[-60,-40],[-50,-20],[-30,0],[0,20],[30,6],[50,-6],[60,-24],[44,-34],[36,-16]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,5]],dc:'Uma fita longa de estrelas com um anelzinho numa ponta.'},
{id:'c_lebre',n:'Lebre',m:[12,3],d:'O coelho que se esconde aos pés de Órion.',p:[[-30,-10],[-10,-20],[10,-16],[30,-6],[16,14],[-20,16],[24,-36]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[2,6]],dc:'Um corpinho de estrelas com orelhas compridas para cima.'},
{id:'c_pomba',n:'Pomba',m:[12,3],d:'A pomba que voa ao lado da Lebre.',p:[[-40,0],[-14,-6],[10,0],[34,10],[0,22]],l:[[0,1],[1,2],[2,3],[2,4]],dc:'Uma linha curta de estrelas com uma asa caindo.'}
];
NC.forEach(function(c){CONST.push({id:c.id,n:c.n,m:c.m,d:c.d,p:c.p,l:c.l});CDICA[c.id]=c.dc});
/* artes novas */
var CPI=new Image(),CPM={gal_andromeda:0,gal_sombrero:1,gal_magalhaes:2,neb_orion:3,neb_carang:4,neb_olho:5};
CPI.onload=function(){for(var k in CPM)delete CSPR[k]};CPI.src='/assets/img/fz/ui/ceuprof.png?v=1';var CPI2=new Image(),CPM2={neb_veu:0,neb_saco:1,gal_rodamoinho:2,agl_omega:3};CPI2.onload=function(){for(var k in CPM2)delete CSPR[k]};CPI2.src='/assets/img/fz/ui/ceuprof2.png?v=1';
var _cs=cSpr;cSpr=function(k){if(CPM[k]!=null&&CPI.complete&&CPI.naturalWidth){if(CSPR[k])return CSPR[k];var s=document.createElement('canvas');s.width=96;s.height=96;var g=s.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(CPI,CPM[k]*64,0,64,64,0,0,96,96);return CSPR[k]=s}if(CPM2[k]!=null&&CPI2.complete&&CPI2.naturalWidth){if(CSPR[k])return CSPR[k];var s2=document.createElement('canvas');s2.width=96;s2.height=96;var g2=s2.getContext('2d');g2.imageSmoothingEnabled=false;g2.drawImage(CPI2,CPM2[k]*64,0,64,64,0,0,96,96);return CSPR[k]=s2}return _cs(k)};
})();
/* ---- meteoros mais fáceis: aviso, rastro tocável e poeira que fica ---- */
function cMetPerto(m,sx,sy){var sp=Math.hypot(m.vx,m.vy)||1,ux=m.vx/sp,uy=m.vy/sp,L=Math.min(m.len*3.2,sp*m.t),dx=sx-m.sx,dy=sy-m.sy,pr=-(dx*ux+dy*uy);pr=Math.max(0,Math.min(L,pr));return Math.hypot(dx+ux*pr,dy+uy*pr)<34}
function cPzAdd(px,py,o){CV.pz=CV.pz||[];if(CV.pz.length>=6)return;var dx=px-o.cx,dy=py-o.cy,d=Math.hypot(dx,dy),mx=o.R*.72;if(d>mx){px=o.cx+dx/d*mx;py=o.cy+dy/d*mx}if(py>o.cy+o.R*.4)py=o.cy+o.R*.4;if(CV.pz.some(function(q){return Math.hypot(q.sx-px,q.sy-py)<26}))return;CV.pz.push({sx:px,sy:py,t:0})}
function cPzDraw(x,dt,T){if(!CV.pz||!CV.pz.length)return;CV.pz=CV.pz.filter(function(p){p.t+=dt;if(p.t>7)return false;var a=p.t>6?7-p.t:1,px=Math.round(p.sx),py=Math.round(p.sy),b=.6+.4*Math.sin(T*6+p.sx),r=Math.round(3+2*b);x.globalAlpha=a*.22;x.fillStyle='#ffd23a';x.fillRect(px-5,py-2,11,5);x.fillRect(px-2,py-5,5,11);x.fillRect(px-4,py-4,9,9);x.globalAlpha=a;x.fillStyle='#ffd23a';x.fillRect(px-r,py,2*r+1,1);x.fillRect(px,py-r,1,2*r+1);x.fillStyle='#fff6b0';x.fillRect(px-1,py-1,3,3);x.fillStyle='#ffffff';x.fillRect(px,py,1,1);x.globalAlpha=1;return true});}
function cPzTap(sx,sy){if(!CV||!CV.pz)return false;for(var i=0;i<CV.pz.length;i++){var p=CV.pz[i];if(Math.hypot(sx-p.sx,sy-p.sy)<30){CV.pz.splice(i,1);if(Math.random()<.15){add('meteorito',1);cMsg('Você achou um fragmento de meteorito no rastro!',2.5)}else{add('poeira',1);cMsg('+1 poeira estelar do rastro do meteoro!',2.5)}SFX.coin&&SFX.coin();save();return true}}return false}
function cMetAviso(x){try{if(!CV||!isNight())return;var o=ocular(),txt=null,blink=(now()/400|0)%2;if(CV.chuva!=null&&CV.chuva>0&&CV.chuva<10)txt='Chuva de meteoros em '+Math.ceil(CV.chuva)+'s! Prepare-se';else if(CV.burst>0)txt='Chuva de meteoros! Toque nos riscos';else if(CV.pz&&CV.pz.length)txt='Toque nos brilhos dourados: poeira estelar!';if(!txt)return;x.save();x.font='16px FzPixel,monospace';x.textAlign='center';var w=x.measureText(txt).width,yy=Math.round(o.cy-o.R+26);x.fillStyle='rgba(20,14,40,.78)';x.fillRect(Math.round(o.cx-w/2-8),yy-15,Math.round(w+16),21);x.fillStyle=CV.burst>0&&blink?'#ffffff':'#ffd23a';x.fillText(txt,o.cx,yy);x.restore()}catch(e){}}
/* ================= ECONOMIA 2: tudo mais caro, colmeia de verdade na loja de animais, insetos e decorações novas ================= */
(function(){
 function bom(v){return v<1000?Math.round(v/10)*10:v<10000?Math.round(v/50)*50:Math.round(v/500)*500}
 function mul(o,f){if(!o||o._px||!o.c)return;o.c0=o.c;o.c=bom(o.c*f);o._px=1}
 var GM={cercas:4,fliperama:3,luxo:1,espantalho:4};
 CATL.forEach(function(c){if(c.k==='x_api')return;mul(c,GM[c.g]||6)});
 for(var k in ANIMALS)mul(ANIMALS[k],4);for(k in PENC)mul(PENC[k],4);for(k in TREES)mul(TREES[k],4);for(k in MACH)mul(MACH[k],4);
 HATS.forEach(function(h){mul(h,6)});if(typeof SKINS!=='undefined')SKINS.forEach(function(h){mul(h,6)});
 for(k in PETP)mul(PETP[k],4);HL.forEach(function(h){mul(h,3)});EXP.forEach(function(e){mul(e,3)});
 DADOS.ferr.forEach(function(f){mul(f,3)});mul(DADOS.aspersor,3);if(DADOS.auto)for(k in DADOS.auto)mul(DADOS.auto[k],3);
 BEES.forEach(function(b){mul(b,4)});if(typeof MELH!=='undefined')MELH.forEach(function(m){mul(m,3)});
 if(typeof CERCAC!=='undefined')CERCAC=bom(CERCAC*4);if(typeof REMC!=='undefined'&&typeof REMC==='number')REMC=60;
 /* colmeia funcional: vendida na loja de animais */
 var CA=CATK.x_api;if(CA){CA.c=2500;CA.c0=250;CA.g='_animal';CA.lv=4;CA._px=1}
 var CE=CATK.beehive2;if(CE){CE.g='_old'}
})();
/* a colmeia fixa do mapa saiu: libera também o chão que ela ocupava */
FZ_MAP.obj.forEach(function(o){if(o.n!=='beehive2')return;var x=Math.floor(o.x/TS),y=Math.floor((o.y+o.h)/TS)-1,l=WALK0[y];if(l)WALK0[y]=l.slice(0,x)+'.'+l.slice(x+1)});
var _upCx2=cxPreco;cxPreco=function(){return _upCx2.apply(this,arguments)*3};
var _migApi=migrate;migrate=function(){_migApi.apply(this,arguments);try{(S.place||[]).forEach(function(p){if(p.k==='beehive2')p.k='x_api'});if(S.dinv&&S.dinv.beehive2){S.dinv.x_api=(S.dinv.x_api||0)+S.dinv.beehive2;delete S.dinv.beehive2}}catch(e){}};
var _rpCol=renderPanel;renderPanel=function(){_rpCol.apply(this,arguments);try{if(panel!=='loja'||sub!=='animais')return;var B=$('fzBody'),G=B&&B.querySelector('.fz-grid');if(!G||G.querySelector('[data-k="x_api"]'))return;var c=CATK.x_api,l=c.lv>S.lv,inv=(S.dinv||{}).x_api||0,n=decoCount('x_api');
 var h=card(ic('x_bh0')||catIcon(c),'Colmeia'+(inv?' · '+inv+' guardada'+(inv>1?'s':''):''),l?'Libera no nível '+c.lv:'Toque nela para pôr a rainha, colher mel e cruzar. Tem '+n+'.',l?'<em>Nível '+c.lv+'</em>':'<span class="fz-bb">'+(inv?'<button class="fz-btn sm" data-a="dplace" data-k="x_api">Colocar</button>':'')+'<button class="fz-btn sm'+(inv?' ghost':'')+'" data-a="dbuy" data-k="x_api" '+(S.coins<c.c?'disabled':'')+'>'+c.c+' moedas</button></span>');
 G.insertAdjacentHTML('beforeend',h);G.querySelectorAll('[data-k="x_api"]').forEach(function(b){b.onclick=function(){doAction(b.dataset)}})}catch(e){}};
/* insetos: as borboletas que voam pela fazenda também podem ser pegas com a rede */
function insBfVira(b){var L=INS.filter(function(i){return i.anim.indexOf('bf_')===0&&insPode(i,'fora')});if(!L.length)L=INS.filter(function(i){return i.anim.indexOf('bf_')===0&&i.quando!=='noite'});var tot=0;L.forEach(function(i){tot+=[0,10,5,2,.6][i.rar]});var r=Math.random()*tot,I=L[0];for(var q=0;q<L.length;q++){r-=[0,10,5,2,.6][L[q].rar];if(r<=0){I=L[q];break}}
 var o={i:I,x:b.x,y:b.y,bx:b.x,by:b.y,t:0,ph:b.p||0,life:30,a:1,fl:false,mv:true,pouso:3};INSV.push(o);var sp=randGrass();b.x=sp.x;b.y=sp.y;b.tx=undefined;return o}
var _tapBf=tap;tap=function(cx,cy){if(tool==='rede'&&SCENE==='fora'&&!VISIT&&!MODE&&!(typeof VIAG!=='undefined'&&VIAG)&&AMB&&AMB.bf&&!isNight()){var w=toWorld(cx,cy);if(!insAcha(w)){for(var i=0;i<AMB.bf.length;i++){var b=AMB.bf[i];if(Math.hypot(w.x-b.x,w.y-b.y)<18){var o=insBfVira(b);popClose();insPega(o);return}}}}return _tapBf.apply(this,arguments)};
var _insAcha2=insAcha;insAcha=function(w){var b=_insAcha2(w);if(b)return b;for(var i=INSV.length-1;i>=0;i--){var q=INSV[i];if(!q.fuga&&Math.hypot(w.x-q.x,w.y-(q.y-(q.i.voa?4:0)))<24)return q}return null};
/* decorações novas do pacote */
(function(){var D=[[0, 0, 11, 18, "Caixa de correio cinza", "jardim", 1], [12, 0, 11, 18, "Caixa de correio branca", "jardim", 1], [24, 0, 30, 27, "Quadro de avisos", "placas", 2], [55, 0, 30, 27, "Mural de recados", "placas", 3], [86, 0, 29, 35, "Banca de jornal", "lazer", 5], [116, 0, 31, 31, "Rochas altas", "cercas", 3], [148, 0, 15, 12, "Ruínas de pedra", "cercas", 4], [164, 0, 17, 49, "Coluna de pedra", "jardim", 5], [182, 0, 17, 49, "Coluna quebrada", "jardim", 5], [200, 0, 17, 29, "Pilar antigo", "jardim", 7], [218, 0, 61, 28, "Cacho de balões", "lazer", 3], [280, 0, 11, 27, "Balão vermelho", "lazer", 2], [292, 0, 11, 27, "Balão amarelo", "lazer", 2], [304, 0, 15, 17, "Barril de vinho", "fazenda", 3], [320, 0, 15, 17, "Barril escuro", "fazenda", 3], [336, 0, 15, 18, "Barril grande", "fazenda", 4], [352, 0, 12, 10, "Placa de madeira torta", "placas", 2], [365, 0, 14, 12, "Ferradura da sorte", "fazenda", 4], [380, 0, 14, 12, "Ferradura de ouro", "fazenda", 6], [395, 0, 34, 35, "Estante colorida", "casa", 4], [430, 0, 30, 34, "Armário de livros", "casa", 5], [461, 0, 30, 32, "Cristaleira", "casa", 5], [492, 0, 20, 22, "Toca de gato tropical", "pets", 4], [513, 0, 20, 22, "Toca de gato estrelada", "pets", 5], [534, 0, 20, 22, "Toca de gato laranja", "pets", 5], [555, 0, 20, 22, "Toca de gato natalina", "pets", 6], [576, 0, 40, 22, "Cesta de basquete", "lazer", 4], [617, 0, 8, 8, "Bola de basquete", "lazer", 2], [626, 0, 18, 22, "Quadro ABC", "casa", 2], [645, 0, 15, 16, "Quadro colorido", "casa", 2], [661, 0, 18, 18, "Quadro de maçã", "casa", 3], [680, 0, 17, 17, "Quadro de borboleta", "casa", 3], [698, 0, 11, 18, "Cadeira escura", "casa", 2], [710, 0, 16, 18, "Vaso de planta", "casa", 2], [727, 0, 16, 18, "Vaso de planta florida", "casa", 3], [744, 0, 16, 32, "Armário azul", "casa", 4], [761, 0, 24, 26, "Estante baixa colorida", "casa", 3], [786, 0, 24, 26, "Estante baixa azul", "casa", 3], [811, 0, 52, 46, "Mesa de jantar", "casa", 5], [864, 0, 64, 24, "Lousa", "casa", 4], [929, 0, 13, 17, "Pia", "casa", 3], [943, 0, 16, 18, "Espelho de parede", "casa", 3], [960, 0, 20, 30, "Espreguiçadeira amarela", "praia", 3], [981, 0, 20, 30, "Espreguiçadeira vermelha", "praia", 3], [1002, 0, 20, 30, "Espreguiçadeira azul", "praia", 3], [1023, 0, 20, 30, "Espreguiçadeira lilás", "praia", 4], [1044, 0, 30, 45, "Troféu de peixe azul", "lazer", 5], [1075, 0, 30, 45, "Troféu de peixe rosa", "lazer", 6], [1106, 0, 30, 45, "Troféu de peixe roxo", "lazer", 7], [1137, 0, 30, 45, "Troféu de peixe dourado", "lazer", 9], [1168, 0, 43, 38, "Pilha de barris", "fazenda", 4], [1212, 0, 13, 10, "Bebedouro de pedra", "fazenda", 3], [1226, 0, 11, 27, "Braseiro", "luz", 4], [1238, 0, 11, 22, "Braseiro grande", "luz", 6], [1250, 0, 7, 10, "Lampião pendurado", "luz", 3]];var im=new Image();im.onload=function(){D.forEach(function(d,i){var c=document.createElement('canvas');c.width=d[2];c.height=d[3];c.getContext('2d').drawImage(im,d[0],d[1],d[2],d[3],0,0,d[2],d[3]);A['dz_'+i]=c;delete ICON['dz_'+i]})};im.src=asrc('/assets/img/fz/ui/decos2.png?v=1');
 var PR={'Troféu de peixe dourado':12000,'Troféu de peixe roxo':7000,'Troféu de peixe rosa':5000,'Troféu de peixe azul':3500,'Pilar antigo':4500,'Banca de jornal':3000,'Ferradura de ouro':6000,'Toca de gato natalina':3200,'Cristaleira':3000,'Armário de livros':2800,'Mesa de jantar':2600,'Braseiro grande':2500};
 D.forEach(function(d,i){var k='dz_'+i;if(CATK[k])return;var c={k:k,n:d[4],g:d[5],lv:d[6],c:PR[d[4]]||bomP(300+d[6]*d[6]*90),c0:Math.round((PR[d[4]]||bomP(300+d[6]*d[6]*90))/6),_px:1};if(d[2]>20)c.fw=Math.ceil(d[2]/16);CATK[k]=c;CATL.push(c)})
 function bomP(v){return v<1000?Math.round(v/10)*10:Math.round(v/50)*50}})();
/* ---- revisão: com o silo cheio, o que está pronto espera em vez de sumir ---- */
function siloSem(){if(VISIT||!S||invTot()<siloCap())return false;SFX.bad&&SFX.bad();toast('O silo está cheio. Venda, use ou melhore o silo no Armazém: isto continua pronto, esperando você.',3800);return true}
var _ttSilo=treeTap;treeTap=function(tr){if(now()>=tr.r&&siloSem())return;return _ttSilo.apply(this,arguments)};
var _atSilo=animalTap;animalTap=function(a){if(!a.bb&&a.r&&now()>=a.r&&siloSem())return;return _atSilo.apply(this,arguments)};
var _mtSilo=machTap;machTap=function(m){if(m&&!m.up&&m.j&&now()>=m.j.e&&siloSem())return;return _mtSilo.apply(this,arguments)};
var _acSilo=apColher;apColher=function(p){if(p&&p.ab&&apFrac(p)>=1&&siloSem())return 0;return _acSilo.apply(this,arguments)};
/* ---- vender tudo pede confirmação: um toque errado levava junto os ingredientes ---- */
var _daVt=doAction;doAction=function(d){if(d&&d.a==='sellall'&&!d.ok){var n=invTot();if(!n)return;relConfirma('Vender os '+n+' itens do Armazém? Ingredientes e comida vão junto.','Sim, vender tudo',function(){_daVt({a:'sellall',ok:1})});return}if(d&&d.a==='mup'&&curMach&&curMach.j&&!curMach.up){toast('Espere a máquina terminar o que está fazendo para melhorar.',3000);return}return _daVt.apply(this,arguments)};
/* ---- aparelho sem espaço: avisa em vez de perder o progresso calado ---- */
var LSAV=0;lsSet=function(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);return true}catch(e){if(/^fz-save/.test(k)&&Date.now()-LSAV>6e5){LSAV=Date.now();try{toast('Este aparelho está sem espaço para guardar o jogo. Apague fotos do seu álbum ou libere memória.',6000)}catch(_e){}}return false}};
/* ---- preços com ponto de milhar em toda parte, igual ao placar de moedas ---- */
function milhar(t){return String(t).replace(/(^|[^\d.,])(\d{4,})(?=(?: ou mais)? moedas)/g,function(_,a,n){return a+(+n).toLocaleString('pt-BR')})}
var _rpMil=renderPanel;renderPanel=function(){var r_=_rpMil.apply(this,arguments);try{var W=document.createTreeWalker($('fzBody'),4),n;while(n=W.nextNode())if(/\d{4,} moedas/.test(n.nodeValue))n.nodeValue=milhar(n.nodeValue)}catch(e){}return r_};
var _toMil=toast;toast=function(t){var a=[].slice.call(arguments);if(typeof t==='string')a[0]=milhar(t);return _toMil.apply(this,a)};
/* ================= ÍCONES DE RARIDADE NO CERCADO (folha raridades.png, 5 células de 16 px, feita no Pixelwright) ================= */
function rarIco(r){r=Math.max(0,Math.min(4,r||0));return'<i class="fz-rarico" role="img" aria-label="'+RARN[r]+'" style="display:inline-block;width:16px;height:16px;margin-right:5px;vertical-align:-3px;background:url('+asrc('/assets/img/fz/ui/raridades.png?v=1')+') -'+r*16+'px 0/80px 16px no-repeat;image-rendering:pixelated"></i>'}
(new Image()).src=asrc('/assets/img/fz/ui/raridades.png?v=1');
var _rpRar=renderPen;renderPen=function(){var h=_rpRar.apply(this,arguments);if(penState(curPen)!=='ok')return h;
 h=h.split('<li>').map(function(p){var m=/data-a="anedit" data-i="(\d+)"/.exec(p),a=m&&S.animals[+m[1]];return a?p.replace('<span><b>',function(t){return t+rarIco(a.ra)}):p}).join('<li>');
 (ESPEC[curPen]||[]).forEach(function(n,r){h=h.replace('<span style="color:'+RARC[r]+';font-weight:700">'+n+'</span>',function(t){return rarIco(r)+t})});return h};
/* ================= EFEITOS E ANIMAÇÕES: confete, brilho, água, poeira, folhas, sombra de nuvem, fumaça, braseiros e fogos =================
   Folhas fx_confete e fx_brilho geradas com pixelfx (licença MIT, aviso em assets/img/fz/ui/fx_licenca.txt). O resto é desenhado aqui, em pixels inteiros. */
var FXA={L:[],P:[],folhas:[],im:{},ult:0,sc:'',passo:0,ft:0,fogos:[],fgT:0,
 confete:{n:50,w:153,h:82,c:13,fps:15},brilho:{n:20,w:70,h:77,c:20,ox:32,oy:46,fps:18}};
var FXCALMO=false;try{var fxMq_=matchMedia('(prefers-reduced-motion:reduce)');FXCALMO=fxMq_.matches;if(fxMq_.addEventListener)fxMq_.addEventListener('change',function(e){FXCALMO=e.matches})}catch(e){}
['confete','brilho'].forEach(function(k){var i=new Image();i.src=asrc('/assets/img/fz/ui/fx_'+k+'.png?v=1');FXA.im[k]=i});
function fxPronta(k){var i=FXA.im[k];return i&&i.complete&&i.naturalWidth?i:null}
function fxBrilho(x,y){if(FXCALMO||!fxPronta('brilho'))return;if(FXA.L.length>11)FXA.L.shift();FXA.L.push({k:'brilho',x:Math.round(x),y:Math.round(y),t:performance.now()})}
function fxAgua(x,y){if(FXCALMO)return;if(FXA.L.length>11)FXA.L.shift();FXA.L.push({k:'agua',x:Math.round(x),y:Math.round(y),t:performance.now()})}
function fxPx(c,x,y,w,h){X.fillStyle=c;X.fillRect(x,y,w,h)}
/* confete por cima das janelas: a tela do jogo fica quase parada quando um painel está aberto */
var _cfFx=confetti;confetti=function(){var im=fxPronta('confete');if(FXCALMO)return;if(!im)return _cfFx.apply(this,arguments);
 var D=FXA.confete,o=$('fzConfete'),lv=$('fzLevel'),ca=lv&&lv.classList.contains('on')?lv.querySelector('.fz-card'):null,es=Math.max(1,Math.min(4,Math.floor((ca||root).clientWidth/D.w)));if(!o){o=document.createElement('canvas');o.id='fzConfete';o.className='fz-confete';o.width=D.w;o.height=D.h;o.setAttribute('aria-hidden','true');}if(o.parentNode!==(ca||root))(ca||root).appendChild(o);o.classList.toggle('no-cartao',!!ca);
 o.style.width=D.w*es+'px';o.style.height=D.h*es+'px';o.style.marginLeft=-Math.round(D.w*es/2)+'px';o.style.display='block';var x=o.getContext('2d'),t0=performance.now(),ses=o._s=(o._s||0)+1,uq=-1;x.imageSmoothingEnabled=false;
 (function q(){if(o._s!==ses)return;var f=Math.floor((performance.now()-t0)/1000*D.fps);if(f>=D.n){x.clearRect(0,0,D.w,D.h);o.style.display='none';return}if(f!==uq){uq=f;x.clearRect(0,0,D.w,D.h);x.drawImage(im,f%D.c*D.w,Math.floor(f/D.c)*D.h,D.w,D.h,0,0,D.w,D.h)}requestAnimationFrame(q)})()};
/* onde o brilho e a água aparecem */
var _hvFx=harvest;harvest=function(k,c,wx,wy){var au=c&&c.au&&!c.gi;var r=_hvFx.apply(this,arguments);if(au)fxBrilho(wx,wy+2);return r};
var _igFx=insGanha;insGanha=function(I,x,y){var novo=!(S.ins&&S.ins[I.id]);var r=_igFx.apply(this,arguments);if(novo||I.rar>=3)fxBrilho(x,y);return r};
var _fcFx=fishCatch;fishCatch=function(k,perf){var r=_fcFx.apply(this,arguments);if(perf)fxBrilho(F.x,F.y-24);return r};
function fxBoia(G){return G.dir==='s'?[F.x,F.y+20]:G.dir==='n'?[F.x,F.y-28]:[F.x+(G.flip?-19:19),F.y+6]}
var _fsFx=fishStep;fishStep=function(dt){var a=FISHING&&FISHING.st,r=_fsFx.apply(this,arguments),G=FISHING;if(G&&G.st!==a&&(G.st==='wait'||G.st==='bite')){var p=fxBoia(G);fxAgua(p[0],p[1])}return r};
var _sdFx=swDive;swDive=function(){var r=_sdFx.apply(this,arguments);fxAgua(F.x,F.y-2);return r};
/* planta pronta dá um pulinho de vez em quando, cada uma na sua hora */
var FXPL=typeof WeakMap==='function'?new WeakMap():null;
var _ssFx=sqScale;sqScale=function(o){var r=_ssFx.apply(this,arguments);if(r||FXCALMO||!FXPL||!o||!o.c||!CROPS[o.c]||o.gi||o.p||o.e||o.g<CROPS[o.c].t*1000)return r;var f=FXPL.get(o);if(f===undefined){f=Math.random()*4600;FXPL.set(o,f)}var e=((performance.now()+f)%4600)/420;if(e>=1)return r;var s=Math.sin(e*Math.PI*2)*(1-e)*.2;return[1-s*.6,1+s]};
/* partículas: mesmas de antes, mas em pixels inteiros */
function fxPartes(dt){if(parts.length){for(var i=0;i<parts.length;i++)FXA.P.push(parts[i]);parts=[]}if(FXA.P.length>260)FXA.P.splice(0,FXA.P.length-260);
 FXA.P=FXA.P.filter(function(p){p.a-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=120*dt;if(p.a<=0)return false;if(p._g===undefined)p._g=Math.random()<.55?2:1;var g=p.a<.18?1:p._g;fxPx(p.c,Math.round(p.x),Math.round(p.y),g,g);return true})}
function fxLista(t){FXA.L=FXA.L.filter(function(f){var e=(t-f.t)/1000;if(f.k==='brilho'){var D=FXA.brilho,n=Math.floor(e*D.fps),im=fxPronta('brilho');if(n>=D.n||!im)return false;X.drawImage(im,n%D.c*D.w,0,D.w,D.h,f.x-D.ox,f.y-D.oy,D.w,D.h);return true}
  if(e>.8)return false;var x=f.x,y=f.y;if(e<.36){var s=Math.floor(e/.06),h=[3,6,8,8,6,3][s],a=[2,3,5,6,7,8][s];fxPx('#ffffff',x-1,y-h,2,s<3?h:2);fxPx('#8fd8f8',x-a,y-h+2,1,2);fxPx('#8fd8f8',x+a-1,y-h+2,1,2);fxPx('#ffffff',x-a+2,y-h,1,1);fxPx('#ffffff',x+a-3,y-h+1,1,1)}
  var w=4+Math.floor(e/.1)*2,q=e<.5?'#e4f6ff':'#8fd0f0',v=Math.max(2,Math.round(w*.38));for(var k=-w;k<=w;k++){var u=Math.round(v*Math.sqrt(1-k*k/(w*w)));if(((k+w)>>1)%4===3)continue;fxPx(q,x+k,y+1+u,1,1);if(u)fxPx(q,x+k,y+1-u,1,1)}return true})}
/* sombra das nuvens passando no chão, só em dia de sol */
var FXNUV=null;function fxNuvens(t){if(isNight()||climaHoje()!=='sol'||S.rain>now()||QDESC>0||FXCALMO)return;var h=gHr();if(h<7||h>=17.5)return;
 if(!FXNUV)FXNUV=[[[22,34,17],[46,24,22],[76,28,20],[98,38,13],[60,40,17]],[[16,26,13],[38,18,17],[62,24,15],[40,30,14]]].map(function(B){return mk(116,60,function(x){x.fillStyle='#1d3a2a';for(var yy=0;yy<60;yy++)for(var xx=0;xx<116;xx++)if(B.some(function(b){var a=(xx-b[0])/b[2],c=(yy-b[1])/b[2]*1.35;return a*a+c*c<1}))x.fillRect(xx,yy,1,1)})});
 X.globalAlpha=.13;for(var i=0;i<4;i++){var im=FXNUV[i%2],L=WW+300,x=Math.round((t/1000*(7+i%2*2)+i*L/4)%L)-150,y=Math.round((i*.27+.06)*WH);if(x>cam.x+VW/cam.z||x+im.width<cam.x||y>cam.y+VH/cam.z||y+im.height<cam.y)continue;X.drawImage(im,x,y)}X.globalAlpha=1}
/* fumaça na chaminé da casa */
var FXCHA={house_l1:[15,13],house_l2:[56,13],house_l3:[102,3]};
function fxFumaca(t){if(FXCALMO||MODE==='place')return;var st=VISIT?VISIT.S:S,q=FXCHA[HL[hLv()-1].sp];if(!q||(st.house&&st.house.up))return;var r=houseRect();if(!r)return;var cx=r.x+q[0],cy=r.y+q[1];if(cx<cam.x-20||cx>cam.x+VW/cam.z+20||cy<cam.y-10||cy>cam.y+VH/cam.z+50)return;
 for(var i=0;i<5;i++){var f=(t/4200+i/5)%1,g=f<.12?2:f<.35?4:f<.7?5:f<.88?4:2,x=Math.round(cx+Math.sin(f*5+i)*2+f*9-g/2),y=Math.round(cy-2-f*30-g/2);X.globalAlpha=f<.6?.8:.5;fxPx('#c9c4c0',x,y+1,g,Math.max(1,g-2));fxPx('#c9c4c0',x+1,y,Math.max(1,g-2),g);fxPx('#f4efe8',x+1,y+1,Math.max(1,g-3),Math.max(1,g-3))}X.globalAlpha=1}
/* folhas e pétalas caindo das árvores também no zoom normal */
function fxFolhas(t,dt){if(FXCALMO||isNight()||cam.z>2.7||QDESC>0){FXA.folhas=[];return}FXA.ft-=dt;if(FXA.ft<=0){FXA.ft=.7+Math.random()*1.1;var x1=cam.x+VW/cam.z,y1=cam.y+VH/cam.z,A_=STATIC.filter(function(o){return/^(tree_|cherry_)/.test(o.n)&&o.x+o.w>cam.x&&o.x<x1&&o.y+o.h>cam.y&&o.y<y1});if(A_.length&&FXA.folhas.length<9){var o=A_[Math.floor(Math.random()*A_.length)],ce=o.n.indexOf('cherry_')===0,ou=ASEA==='outono';FXA.folhas.push({x:o.x+4+Math.random()*(o.w-8),y:o.y+o.h*.35,ch:o.y+o.h+Math.random()*8,p:Math.random()*7,c:ce?['#f7a8c8','#c9608c']:ou?['#f2952b','#a8441c']:['#a8cd38','#4f7a22'],d:0})}}
 FXA.folhas=FXA.folhas.filter(function(f){if(f.y<f.ch){f.y+=11*dt;f.x+=(Math.sin(t/420+f.p)*9+4)*dt}else f.d+=dt;var x=Math.round(f.x),y=Math.round(f.y),v=f.d?0:Math.floor(t/210+f.p)%4;if(v===0||v===2){fxPx(f.c[0],x,y,2,1);fxPx(f.c[1],x+(v?1:0),y+1,2,1)}else{fxPx(f.c[0],x,y,1,2);fxPx(f.c[1],x+1,y+(v===1?1:0),1,1)}return f.d<2.5})}
/* poeirinha nos passos */
function fxPassos(dt){if(!F.moving||F.swim||SCENE!=='fora')return;FXA.passo-=dt;if(FXA.passo>0)return;FXA.passo=MONT?.13:.24;var g=terr(Math.floor(F.x/TS),Math.floor(F.y/TS))==='g',m=molhado(now())>.4;for(var i=0;i<2;i++)FXA.P.push({x:F.x+(Math.random()-.5)*6,y:F.y,vx:(Math.random()-.5)*16,vy:-16-Math.random()*8,c:m?'#bfe3fa':g?(i?'#4f8f30':'#a6dc6a'):(i?'#c98a4e':'#f3cd98'),a:.26,_g:g||i?1:2})}
function fxDt(){var t=performance.now(),d=FXA.ult?Math.min(.1,(t-FXA.ult)/1000):0;FXA.ult=t;if(FXA.sc!==SCENE){FXA.sc=SCENE;FXA.P=[];FXA.L=[];FXA.folhas=[]}return d}
var _jdFx=juiceDraw;juiceDraw=function(){var t=performance.now(),dt=fxDt();fxNuvens(t);fxFumaca(t);fxFolhas(t,dt);fxPassos(dt);var r=_jdFx.apply(this,arguments);fxPartes(dt);fxLista(t);return r};
function fxDepois(fn,s,a){fxDt();var tk=performance.now(),dt=Math.min(.1,FXA.u2?(tk-FXA.u2)/1000:0);FXA.u2=tk;if(parts.length){FXA.P=FXA.P.concat(parts);parts=[]}var r=fn.apply(s,a);if(!FXA.P.length&&!FXA.L.length)return r;var z=cam.z*DPR;X.save();X.setTransform(z,0,0,z,-Math.round(cam.x*z),-Math.round(cam.y*z));fxPartes(dt);fxLista(tk);X.restore();return r}
var _xdFx=xDraw;xDraw=function(){return fxDepois(_xdFx,this,arguments)};
var _diFx=drawInside;drawInside=function(){return fxDepois(_diFx,this,arguments)};
/* pingos da chuva batendo no chão */
var _vgFx=vidaGround;vidaGround=function(t){var r=_vgFx.apply(this,arguments);if(SCENE!=='fora'||FXCALMO)return r;var ci=chuvaI(now());if(ci<=.05)return r;var G=QDESC>0?56:36,tp=performance.now(),x0=Math.floor(cam.x/G),y0=Math.floor(cam.y/G),x1=Math.floor((cam.x+VW/cam.z)/G),y1=Math.floor((cam.y+VH/cam.z)/G);
 for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){var h0=hsh(x,y),u=tp/620+(h0%97)/97,n=Math.floor(u),f=u-n;if(f>.5)continue;var h=hsh(x*31+n,y*17+n*7);if((h%100)/100>ci)continue;var px=x*G+(h>>>7)%G,py=y*G+(h>>>15)%G;if(f<.14){fxPx('#ffffff',px,py-2,1,2)}else if(f<.3){fxPx('#e4f6ff',px-2,py-1,1,1);fxPx('#e4f6ff',px+2,py-1,1,1);fxPx('#bfe3fa',px-1,py,3,1)}else{fxPx('#bfe3fa',px-3,py,2,1);fxPx('#bfe3fa',px+2,py,2,1)}}return r};
/* braseiros com chama viva e luz à noite */
[['dz_52',48],['dz_53',44],['dz_54',28]].forEach(function(q){if(CATK[q[0]])CATK[q[0]].light=q[1]});
var FXBR={};function fxBrasa(k,t){var b=A[k]||SP[k],fh=k==='dz_52'?13:9;if(!b||!b.width)return b;var L=FXBR[k];if(!L||L.b!==b){L=FXBR[k]={b:b,q:[0,1,2,3].map(function(f){return mk(b.width+2,b.height+1,function(x){x.drawImage(b,0,fh,b.width,b.height-fh,1,fh+1,b.width,b.height-fh);for(var y=0;y<fh;y++){var k_=1-y/fh,dx=Math.round(Math.sin(f*Math.PI/2+y*.55)*1.3*k_),dy=(f%2&&y<fh*.5)?0:1;x.drawImage(b,0,y,b.width,1,1+dx,y+dy,b.width,1)}})})}}return L.q[Math.floor(t/130)%4]}
var _dsFx=decoSprite;decoSprite=function(p,t,n){var r=_dsFx.apply(this,arguments);if(!FXCALMO&&(p.k==='dz_52'||p.k==='dz_53')&&r)return fxBrasa(p.k,performance.now()+(p.x||0)*97)||r;return r};
/* depois da noite: fagulhas dos braseiros e fogos do Ano Novo */
var FXFC=[['#ffffff','#f9c719','#de5c01'],['#ffffff','#f7a8c8','#e8343a'],['#ffffff','#bfe3fa','#4aa3d9'],['#ffffff','#d6f08a','#5fa83a']];
var _nlFx=nightLayer;nightLayer=function(t){var r=_nlFx.apply(this,arguments);if(SCENE!=='fora'||FXCALMO||!isNight())return r;var z=cam.z*DPR,tp=performance.now(),u=Math.max(1,Math.round(z));X.setTransform(1,0,0,1,0,0);
 ((VISIT?VISIT.S:S).place||[]).forEach(function(p){if((p.k!=='dz_52'&&p.k!=='dz_53'&&p.k!=='fogo')||!p._r)return;var bx=p._r.x+p._r.w/2,by=p._r.y+3;if(bx<cam.x-10||bx>cam.x+VW/cam.z+10||by<cam.y-10||by>cam.y+VH/cam.z+40)return;for(var i=0;i<3;i++){var f=(tp/1500+i/3+(p.x*.37))%1;fxPx(f<.5?'#f9c719':'#de5c01',Math.round((Math.round(bx+Math.sin(f*7+i*2)*4)-cam.x)*z),Math.round((Math.round(by-f*20)-cam.y)*z),u,u)}});
 var fe=festaHoje();if(fe&&fe.k==='anonovo'&&!VISIT)fxFogos(tp,u);return r};
function fxFogos(t,u){if(t>FXA.fgT&&FXA.fogos.length<2){FXA.fgT=t+1400+Math.random()*2200;FXA.fogos.push({x:.15+Math.random()*.7,y:.2+Math.random()*.22,t:t,c:FXFC[Math.floor(Math.random()*FXFC.length)],s:Math.random()*7})}
 FXA.fogos=FXA.fogos.filter(function(f){var e=(t-f.t)/1000,cx=Math.round(f.x*cv.width/u)*u,cy=Math.round(f.y*cv.height/u)*u;if(e<.5){var y=cy+Math.round((1-e/.5)*70)*u;fxPx('#fff6b0',cx,y,u,u*2);fxPx('#de5c01',cx,y+u*2,u,u*2);return true}e-=.5;if(e>1.5)return false;
  if(e<.07)fxPx('#ffffff',cx-u*2,cy-u*2,u*5,u*5);var k=1-Math.pow(1-Math.min(1,e/.8),3);for(var i=0;i<30;i++){var a=i*2.3999+f.s,r=(i%3===0?15:i%3===1?25:32)*k;if(e>.9&&(i+Math.floor(e*14))%3===0)continue;if(e>1.2&&i%2)continue;var c=f.c[e<.25?0:e<.8?1:2],px=cx+Math.round(Math.cos(a)*r)*u,py=cy+Math.round(Math.sin(a)*r*.9+e*e*9)*u;fxPx(c,px,py,e<.75?u*2:u,e<.75?u*2:u);if(e>.12&&e<.9)fxPx(f.c[2],px-Math.round(Math.cos(a)*2)*u,py-Math.round(Math.sin(a)*2)*u,u,u)}return true})}
/* moedas: o contador dá um pulinho quando sobe */
var FXMO=null;var _hnFx=hudNow;hudNow=function(){var r=_hnFx.apply(this,arguments);var v=S.coins,b=$('fzCoins');if(b&&FXMO!==null&&v>FXMO){b.classList.remove('fz-ganhou');void b.offsetWidth;b.classList.add('fz-ganhou')}FXMO=v;return r};
/* ================= MECÂNICAS NOVAS: obras da vila, equipe da roça e casa com mais dois níveis ================= */
/* ---------- preços e bônus: tudo fica aqui ---------- */
var OBV=[
 {k:'agua',n:"Caixa d'água da vila",lv:4,c:15000,h:2,x:916,it:{batata:40,cebola:30,madeira:20},b:'Regar gasta metade da energia.',sp:function(){return A.dc173}},
 {k:'parque',n:'Parquinho das crianças',lv:7,c:50000,h:6,x:982,it:{milho:40,tomate:40,madeira:40},b:'+10% de experiência em tudo.',sp:function(){return A.dc97}},
 {k:'entrega',n:'Caminhão de entregas',lv:9,c:100000,h:12,x:1078,it:{beterraba:50,milho:60,ovo:40},b:'Pedidos das lojas pagam +10%.',sp:function(){return A.dc163}},
 {k:'moinho',n:'Moinho da cooperativa',lv:12,c:200000,h:24,x:1150,it:{trigo:120,brocolis:60,madeira:80},b:'Máquinas 10% mais rápidas.',sp:function(t){return A['mill'+(Math.floor(t/180)%4)]}},
 {k:'praca',n:'Praça das flores',lv:15,c:350000,h:36,x:1208,it:{girassol:80,abobora:60,leite:40},b:'+40 de energia máxima.',sp:function(t){return A['fonta'+(Math.floor(t/180)%4)]}},
 {k:'coop',n:'Cooperativa agrícola',lv:18,c:600000,h:48,x:1290,it:{melancia:100,uva:100,mirtilo:100},b:'A Feira da fazenda paga +10%.',sp:function(){return xa('estabulo')}}];
var OBVY=39,EQT={lv:6,plot:25,up:[0,0,10000,40000]},EQG={nair:{n:'Nair',s:'fazendeira'},beto:{n:'Beto',s:'mercador'}},EQNV=['','Colhe as plantas prontas','Colhe e planta de novo a mesma semente','Colhe, replanta, arranca o mato e espanta os passarinhos'];
[{n:'Sobrado',sp:'house_l5',c:180000,w:400,t:172800,room:[19,12],mach:13,pets:6,_px:1},{n:'Sede mineira',sp:'house_l6',c:500000,w:800,t:259200,room:[19,12],mach:14,pets:8,_px:1}].forEach(function(h){HL.push(h)});

/* ---------- obras da vila: o jogador entrega produtos e moedas; pronta, a obra aparece na vila e dá um bônus para sempre ---------- */
function obvDono(){return VISIT?VISIT.own:S}
function obvDe(k){return OBV.filter(function(o){return o.k===k})[0]}
function obvSt(k,cria){var st=obvDono();if(!st)return{it:{},c:0};var T=st.obv||(cria?(st.obv={}):{});return T[k]||(cria?(T[k]={it:{},c:0}):{it:{},c:0})}
function obvOk(k){var q=obvSt(k);return!!q.e&&now()>=q.e}
function obvFalta(o){var q=obvSt(o.k),L=[];for(var i in o.it){var f=o.it[i]-((q.it||{})[i]||0);if(f>0)L.push([i,f])}return L}
function obvComeca(o){var q=obvSt(o.k,true);if(q.e||q.c<o.c||obvFalta(o).length)return;q.e=now()+o.h*36e5;SFX.up();confetti();toast('A obra começou: '+o.n+'! Fica pronta em '+fmt(o.h*3600)+'.',4500)}
function obvItens(k){var o=obvDe(k);if(!o||VISIT||S.lv<o.lv||obvSt(k).e)return;var q=obvSt(k,true),n=0;obvFalta(o).forEach(function(f){var m=Math.min(f[1],S.inv[f[0]]||0);if(m>0){S.inv[f[0]]-=m;q.it[f[0]]=(q.it[f[0]]||0)+m;n+=m}});if(!n)return;SFX.harvest();toast(n+(n>1?' produtos entregues':' produto entregue')+' para a obra.',2600);obvComeca(o);save();hud();renderPanel()}
function obvMoeda(k,q0){var o=obvDe(k);if(!o||VISIT||S.lv<o.lv||obvSt(k).e)return;var q=obvSt(k,true),v=Math.min(Math.floor(q0),o.c-q.c);if(!(v>0)||S.coins<v)return;S.coins-=v;q.c+=v;SFX.coin();obvComeca(o);save();hud();renderPanel()}
function obvTick(){if(!S||VISIT||!S.obv)return;OBV.forEach(function(o){var q=S.obv[o.k];if(!q||!q.e||q.ok||now()<q.e)return;q.ok=1;SFX.up();confetti();gain(Math.round(o.c/100),0);toast('Obra pronta: '+o.n+'! '+o.b+' Veja na vila.',5500);save();if(panel==='negocios')renderPanel()})}
setInterval(function(){try{obvTick()}catch(e){}},1500);
/* bônus das obras */
var _enObv=useEn;useEn=function(n,w){return _enObv(w==='regar'&&obvOk('agua')?n/2:n,w)};
var _gnObv=gain;gain=function(xp,coins,wx,wy,icn){if(xp>0&&obvOk('parque')){var e=xp*.1,f=Math.floor(e);xp+=f+(Math.random()<e-f?1:0)}return _gnObv(xp,coins,wx,wy,icn)};
var _obObv=ordBonus;ordBonus=function(){return _obObv()+(obvOk('entrega')?.1:0)};
var _mtObv=machTime;machTime=function(m,r){var t=_mtObv(m,r);return obvOk('moinho')?Math.round(t*.9):t};
var _emObv=enMax;enMax=function(){return _emObv()+(obvOk('praca')?40:0)};
var _cvObv=cxVal;cxVal=function(c){var v=_cvObv(c);return obvOk('coop')?Math.round(v*1.1):v};
/* na vila: gramado das obras, embaixo do bairro novo */
function obvLarg(o){var im=obvSt(o.k).e&&!obvOk(o.k)?A.obra:obvOk(o.k)?o.sp(0):null;return im?im.width:28}
var _cmObv=cidMonta;cidMonta=function(){var r=_cmObv.apply(this,arguments);try{if(!MOR)OBV.forEach(function(o){var w=obvLarg(o)-8;for(var x=Math.floor((o.x-w/2)/TS);x<=Math.floor((o.x+w/2-1)/TS);x++)XB[x+','+OBVY]=1})}catch(e){}return r};
var _cdObv=cidDraw;cidDraw=function(objs,t,at){_cdObv.apply(this,arguments);if(MOR||!S||VISIT)return;var y=(OBVY+1)*TS;
 OBV.forEach(function(o){objs.push({b:y,f:function(){var q=obvSt(o.k),pr=obvOk(o.k),im=pr?o.sp(t):q.e?A.obra:null;if(im){at(im,o.x,y);if(!pr){var p=1-(q.e-now())/(o.h*36e5);X.fillStyle='#3b2412';X.fillRect(o.x-20,y+2,40,4);X.fillStyle='#f6c445';X.fillRect(o.x-19,y+3,Math.round(38*Math.max(0,Math.min(1,p))),2)}xNome(o.n,o.x,y+(pr?9:15));return}
  X.fillStyle='#2e1a10';X.fillRect(o.x-1,y-14,3,14);X.fillRect(o.x-13,y-27,27,15);X.fillStyle='#e8b878';X.fillRect(o.x-12,y-26,25,13);X.fillStyle='#8a4f24';X.fillRect(o.x-12,y-15,25,2);var h=A.obra;if(h)X.drawImage(h,24,2,34,18,o.x-9,y-25,19,10);xNome(o.n,o.x,y+9)}})})};
var _ctObv=cidTap;cidTap=function(w){if(!MOR&&S&&!VISIT){var y=(OBVY+1)*TS;for(var i=0;i<OBV.length;i++){var o=OBV[i],im=obvOk(o.k)?o.sp(0):null,hw=Math.max(20,obvLarg(o)/2);if(Math.abs(w.x-o.x)<=hw&&w.y<=y+12&&w.y>=y-(im?im.height:34)){enqueue(Math.floor(o.x/TS),OBVY+1,function(){NGSUB='obras';openPanel('negocios')},8,8);return true}}}return _ctObv.apply(this,arguments)};
function obvHTML(){var h='<p class="fz-p">Ajude a vila com <b>produtos e moedas</b>. Cada obra pronta aparece no gramado perto do bairro novo e dá um <b>bônus para sempre</b>.</p><ul class="fz-ord">';
 OBV.forEach(function(o){var q=obvSt(o.k),pr=obvOk(o.k),st=pr?'Pronta':q.e?'Pronta em '+fmt((q.e-now())/1000):S.lv<o.lv?'Libera no nível '+o.lv:ngFmt(q.c)+' de '+ngFmt(o.c)+' moedas';
  h+='<li><div class="fz-oh"><b>'+o.n+'</b><small>'+st+'</small></div><p class="fz-p small" style="margin:6px 0 0">'+o.b+'</p>';
  if(!pr&&!q.e&&S.lv>=o.lv){var F_=obvFalta(o),tem=F_.some(function(f){return(S.inv[f[0]]||0)>0}),ft=o.c-q.c,dz=Math.min(ft,Math.ceil(o.c/10));h+='<div class="fz-items">';for(var i in o.it){var d=(q.it||{})[i]||0;h+='<span class="fz-need'+(d>=o.it[i]?' ok':'')+'"><img src="'+ic(ITEMS[i].ic)+'" alt="">'+d+'/'+o.it[i]+' '+ITEMS[i].n.toLowerCase()+'</span>'}
   h+='</div><span class="fz-mbar"><i style="width:'+Math.floor(q.c/o.c*100)+'%"></i></span><div class="fz-bb" style="margin-top:8px;flex-wrap:wrap">'+(F_.length?'<button class="fz-btn sm" data-a="obvit" data-k="'+o.k+'" '+(tem?'':'disabled')+'>Entregar produtos</button>':'')+(ft>0?'<button class="fz-btn sm ghost" data-a="obvmo" data-k="'+o.k+'" data-q="'+dz+'" '+(S.coins<dz?'disabled':'')+'>Pôr '+ngFmt(dz)+'</button>'+(ft>dz?'<button class="fz-btn sm" data-a="obvmo" data-k="'+o.k+'" data-q="'+ft+'" '+(S.coins<ft?'disabled':'')+'>Pôr '+ngFmt(ft)+'</button>':''):'')+'</div>'}
  h+='</li>'});return h+'</ul>'}

/* ---------- equipe da roça: ajudante contratado por dia, trabalha enquanto o jogo está aberto ---------- */
var EQP=null;
function eqOn(){return!!(S&&S.eqp&&S.eqp.e>now())}
function eqDiaria(){var z=fieldSize();return z[0]*z[1]*EQT.plot}
function eqContrata(g){if(VISIT||eqOn()||S.lv<EQT.lv)return;var c=eqDiaria();if(S.coins<c)return;S.coins-=c;S.eqp=S.eqp||{lv:1,n:0,auto:0};if(EQG[g])S.eqp.g=g;S.eqp.g=S.eqp.g||'nair';S.eqp.e=now()+864e5;EQP=null;SFX.coin();toast(EQG[S.eqp.g].n+' começou a trabalhar na sua horta por 1 dia!',3500);save();hud();renderPanel()}
function eqTreina(){var q=S.eqp,nx=q&&q.lv+1,c=EQT.up[nx];if(VISIT||!q||!c||S.coins<c)return;S.coins-=c;q.lv=nx;SFX.up();toast(EQG[q.g].n+' aprendeu: '+EQNV[nx].toLowerCase()+'.',4200);save();hud();renderPanel()}
/* a diária só é cobrada de novo com o jogo aberto: dias fora não custam nada */
function eqVence(){var q=S&&S.eqp;if(!q||VISIT||!q.e||now()<q.e)return;var nm=EQG[q.g].n,c=eqDiaria();if(q.auto&&S.coins>=c){S.coins-=c;q.e=now()+864e5;toast(nm+' continua por mais 1 dia: -'+ngFmt(c)+' moedas.',3500);hud()}else{q.e=0;EQP=null;toast('O dia de '+nm+' acabou. Contrate de novo em Negócios, na aba Equipe.',4500)}save()}
setInterval(function(){try{eqVence()}catch(e){}},3000);
/* o ajudante deixa para o jogador as colheitas douradas e as gigantes */
function eqAlvo(){var q=S.eqp,best=null,bd=1e9;for(var k in S.crops){var c=S.crops[k],p=k.split(','),x=p[0]*TS+8,y=p[1]*TS+12,ok=q.lv>=3&&(c.p||c.e)||cropState(c).ready&&!c.p&&!c.e&&!c.gi&&!c.au&&(c.giR||S.lv<3);if(!ok)continue;var d=Math.abs(x-EQP.x)+Math.abs(y-EQP.y)-(c.p?999:0);if(d<bd){bd=d;best={k:k,x:x,y:y}}}return best}
function eqFaz(k){var c=S.crops[k],q=S.eqp;if(!c)return;var p=k.split(','),wx=p[0]*TS+8,wy=p[1]*TS,ve=SCENE==='fora';
 if(c.p){if(q.lv<3)return;c.p=0;c.pt=0;if(ve)SHOO.push({x:wx,y:wy,vx:70,vy:-60,t:2})}
 else if(c.e){if(q.lv<3)return;c.e=0;if(ve)particles(wx,wy+6,'#4f8f2b',7)}
 else if(cropState(c).ready&&!c.gi&&!c.au){var cr=CROPS[c.c],n=Math.max(1,stars(c)-1)*(c.c==='graocafe'?CAFEQ:1);delete S.crops[k];S.till[k]=1;cxAdd(c.c,n);q.n=(q.n||0)+1;if(ve){popItem(ITEMS[c.c].ic,wx,wy);particles(wx,wy+6,'#7fc04a',5);float(wx,wy-8,null,'+'+n)}gain(Math.ceil(cr.xp/2),0);
  if(q.lv>=2&&S.seeds[c.c]>0){S.seeds[c.c]--;S.crops[k]={c:c.c,g:0,w:S.rain>now()?nextW({c:c.c,g:0}):0,p:0};renderSeeds()}}
 save()}
function eqStep(dt){if(VISIT||!eqOn()){EQP=null;return}var cx=(FIELD.x+2)*TS,cy=(FIELD.y-1)*TS+8;if(!EQP)EQP={x:cx,y:cy,w:0,d:'s',mv:false,a:null};var E=EQP;E.w-=dt;
 if(E.w>0){E.mv=false;return}
 if(E.a&&E.faz){eqFaz(E.a.k);E.a=null;E.faz=0;E.w=.15;return}
 if(!E.a||!S.crops[E.a.k])E.a=eqAlvo();var g=E.a||{x:cx,y:cy},dx=g.x-E.x,dy=g.y-E.y,s=48*dt;
 if(Math.abs(dx)<1&&Math.abs(dy)<1){E.mv=false;if(E.a){E.faz=1;E.w=.45}else{E.d='s';E.w=1}return}
 E.mv=true;if(Math.abs(dx)>=1){E.x+=Math.sign(dx)*Math.min(Math.abs(dx),s);E.d='e';E.fl=dx<0}else{E.y+=Math.sign(dy)*Math.min(Math.abs(dy),s);E.d=dy<0?'n':'w'}}
var _twEq=tickWorld;tickWorld=function(dt){_twEq(dt);if(dt<=1)try{eqStep(dt)}catch(e){}};
var _voEq=vidaObjs;vidaObjs=function(objs){_voEq(objs);if(SCENE!=='fora'||VISIT||!EQP||!eqOn())return;objs.push({b:EQP.y+4,vida:function(t,at){var E=EQP;if(!E)return;var G=EQG[S.eqp.g],pre='n_'+G.s+'_',im=E.mv?xaf(pre+E.d,Math.floor(t/110)%6):xaf(pre+'i',Math.floor(t/260)%4);if(!im)return;var x=Math.round(E.x),y=Math.round(E.y);X.fillStyle='rgba(0,0,0,.18)';X.fillRect(x-5,y+3,10,2);var r=at(im,x,y+6+(E.faz?1:0),E.d==='e'&&E.fl);if(Math.hypot(F.x-E.x,F.y-E.y)<70)xNome(G.n,x,r.y+6);CLICK.push({r:{x:x-9,y:y-20,w:18,h:26},o:{st:'eqp'}})}})};
var _cxEq=cxStTap;cxStTap=function(st){if(st==='eqp'&&eqOn()){var q=S.eqp,G=EQG[q.g];dlg(G.s,G.n+' · ajudante da roça','Já colhi '+ngFmt(q.n||0)+(q.n===1?' planta':' plantas')+' para você. Fico até daqui a '+fmt((q.e-now())/1000)+'. As douradas e as gigantes eu deixo para você colher!',[['Ver a equipe',function(){NGSUB='equipe';openPanel('negocios')}],['Bom trabalho!',null]]);return true}return _cxEq(st)};
function eqRosto(g){var im=xa('pt_'+EQG[g].s+'0')||xaf('n_'+EQG[g].s+'_i',0);return im?im.toDataURL():''}
function eqHTML(){var q=S.eqp,c=eqDiaria(),on=eqOn(),z=fieldSize(),h='<p class="fz-p">Contrate um ajudante por <b>1 dia</b>. Ele trabalha na horta enquanto o jogo está aberto e põe a colheita nos caixotes. Colhe com <b>uma estrela a menos</b> que você, com metade da experiência, e não conta para missões nem maestria.</p>';
 if(S.lv<EQT.lv)return h+'<p class="fz-empty">Libera no nível '+EQT.lv+'.</p>';h+='<ul class="fz-list">';
 if(on){var G=EQG[q.g];h+=line(eqRosto(q.g),G.n+' está trabalhando','Fica por mais '+fmt((q.e-now())/1000)+' · já colheu '+ngFmt(q.n||0),'<button class="fz-btn sm'+(q.auto?'':' ghost')+'" data-a="eqauto">Renovar: '+(q.auto?'sim':'não')+'</button>')}
 else for(var g in EQG)h+=line(eqRosto(g),EQG[g].n,'Diária para '+z[0]+'×'+z[1]+' canteiros','<button class="fz-btn sm" data-a="eqhire" data-g="'+g+'" '+(S.coins<c?'disabled':'')+'>'+ngFmt(c)+' moedas</button>');
 h+='</ul>';if(on)h+='<p class="fz-p small">Com Renovar em sim, a diária de '+ngFmt(c)+' moedas é cobrada quando o dia acabar, só com o jogo aberto.</p>';
 h+='<p class="fz-p"><b>Treino da equipe</b></p><ul class="fz-list">';var lv=q?q.lv:1;for(var i=1;i<=3;i++)h+=line(ngIc(i<=lv?42:38),'Nível '+i,EQNV[i],i<=lv?'<em>Aprendido</em>':!q?'<em>Contrate primeiro</em>':i===lv+1?'<button class="fz-btn sm" data-a="eqtrein" '+(S.coins<EQT.up[i]?'disabled':'')+'>'+ngFmt(EQT.up[i])+' moedas</button>':'<em>Depois do nível '+(i-1)+'</em>');
 return h+'</ul><p class="fz-p small">O treino vale para os dois ajudantes e não se perde.</p>'}

/* ---------- abas novas em Negócios ---------- */
var _ntMec=ngTabs;ngTabs=function(){return _ntMec().concat([['obras','Obras',ngIc(73)],['equipe','Equipe',ngIc(83)]])};
var _rnMec=renderNeg;renderNeg=function(){if(NGSUB!=='obras'&&NGSUB!=='equipe')return _rnMec.apply(this,arguments);$('fzPTitle').textContent='Negócios';var B=$('fzBody'),sc=B.scrollTop;B.innerHTML=tiraIcones(ngTabs(),NGSUB,'ngtab','t','fz-lt')+(NGSUB==='obras'?obvHTML():eqHTML());$('fzPCoins').textContent=fmtMoeda(S.coins);B.scrollTop=sc;B.querySelectorAll('[data-a]').forEach(function(x){x.onclick=function(){doAction(x.dataset)}});setTimeout(function(){try{lojaCentra()}catch(e){}},0);setTimeout(function(){if(panel==='negocios'&&(NGSUB==='obras'||NGSUB==='equipe'))tutAbrir(NGSUB)},250)};
var _daMec=doAction;doAction=function(d){var a=d.a;if(a==='obvit'){obvItens(d.k);return}if(a==='obvmo'){obvMoeda(d.k,+d.q);return}if(a==='eqhire'){eqContrata(d.g);return}if(a==='eqtrein'){eqTreina();return}if(a==='eqauto'){if(S.eqp){S.eqp.auto=S.eqp.auto?0:1;save();renderPanel()}return}return _daMec.apply(this,arguments)};
TUTS.obras={t:'Obras da vila',ic:'',p:[['🔧','Construa com a vila','Cada obra pede produtos da fazenda e moedas. Dá para entregar aos poucos.'],['🎁','Bônus para sempre','Quando a obra fica pronta, ela aparece na vila e o bônus vale para sempre.']]};
TUTS.equipe={t:'Equipe da roça',ic:'',p:[['🤝','Contrate por dia','O ajudante colhe a horta enquanto o jogo está aberto. A diária depende do tamanho da horta.'],['🌱','Treine a equipe','Com treino, ele também planta de novo com as suas sementes, arranca o mato e espanta os passarinhos.']]};
TUTS.casa56={t:'Casa maior',ic:'',p:[['🏡','Sobrado e Sede mineira','Depois do Casarão, a casa ganha mais dois níveis, com mais cômodos, máquinas e pets. O que você já decorou fica no lugar.']]};
NOVS.unshift(['obras','','Obras da vila','Seis obras para construir com produtos e moedas. Cada uma dá um bônus para sempre.','Menu → Negócios → Obras'],['equipe','','Equipe da roça','Contrate um ajudante por dia para colher a horta e treine para ele fazer mais.','Menu → Negócios → Equipe'],['casa56','','Casa maior','Sobrado e Sede mineira: dois níveis novos depois do Casarão.','Toque na casa']);NOVV='2026-12-22';

/* ---------- casa níveis 5 e 6: os cômodos do Casarão ficam iguais e os novos entram em volta ---------- */
(function(){var L4=HLAY[3],L5={W:51,H:26,door:L4.door,rooms:L4.rooms.concat([[39,9,12,8],[39,18,12,8]]),cor:L4.cor.concat([[37,13,2,2],[37,22,2,2]])};
 HLAY.push(L5,{W:51,H:26,door:L4.door,rooms:L5.rooms.concat([[17,0,16,8],[39,0,12,8]]),cor:L5.cor.concat([[22,8,2,4],[44,8,2,4]])})})();
/* fachadas: montadas a partir da arte do Casarão (pack), com mais um andar */
function casaAndar(b){return mk(128,133,function(x){function p(sx,sy,w,h,dx,dy){x.drawImage(b,sx,sy,w,h,dx,dy,w,h)}
 p(0,57,9,52,0,81);p(124,57,4,52,124,81);p(9,61,60,48,9,85);p(69,51,55,58,69,75);p(75,51,1,12,69,75);for(var i=70;i<75;i++)p(75,51,1,12,i,75);
 p(0,0,69,61,0,0);p(69,0,59,57,69,0);p(69,57,55,18,69,57);p(9,61,60,24,9,61);
 for(i=15;i<34;i++)p(36,61,1,24,i,61);p(42,64,15,16,17,64)})}
function casaMineira(b){return mk(b.width,b.height,function(x){x.drawImage(b,0,0);var d=x.getImageData(0,0,b.width,b.height),D=d.data,W=b.width;
 function jan(X0,Y0){return[[32,39,46,54],[17,64,57,80],[42,88,57,104],[77,53,92,70],[97,53,112,70],[77,77,92,94],[97,77,112,94]].some(function(r){return X0>=r[0]&&X0<r[2]&&Y0>=r[1]&&Y0<r[3]})}
 for(var y=36;y<110;y++)for(var q=9;q<124;q++){var i=(y*W+q)*4;if(D[i+3]<10)continue;var h=rgb2hsl(D[i],D[i+1],D[i+2]);if(h[2]>.6&&D[i]>200&&D[i]>D[i+2]+30){var cl=h[2]>.66;D[i]=cl?250:226;D[i+1]=cl?244:216;D[i+2]=cl?228:196}else if(jan(q,y)&&D[i]>D[i+2]+20&&h[2]>.12){var l=h[2]<.3?0:1;D[i]=l?58:36;D[i+1]=l?110:72;D[i+2]=l?190:130}}
 x.putImageData(d,0,0);
 /* jardineiras embaixo das janelas de cima */
 [[17,81,15],[42,81,15],[77,71,15],[97,71,15]].forEach(function(r){rc(x,r[0],r[1],r[2],3,'#2e1a10');rc(x,r[0]+1,r[1],r[2]-2,2,'#8a4f24');for(var k=1;k<r[2]-1;k+=2){px(x,r[0]+k,r[1]-1,'#4f9a32');px(x,r[0]+k+1,r[1]-1-(k%4===1?1:0),k%4===1?'#ec5f8a':'#f9c719')}})})}
function casaMonta(){var b=A.house_l4;if(!b||A.house_l5)return;A.house_l5=casaAndar(b);A.house_l5._b=[b,casaAndar];A.house_l6=casaMineira(A.house_l5);A.house_l6._b=[b,function(q){return casaMineira(casaAndar(q))}];delete ICON.house_l5;delete ICON.house_l6}
var _hiAlta=houseIm;houseIm=function(){casaMonta();return _hiAlta.apply(this,arguments)};
/* cor do telhado: pinta a arte de base e monta o andar depois, para não pintar as paredes de cima */
var _riAlta=roofIm;roofIm=function(im,i){if(!im||!im._b||!i||!ROOFS[i])return _riAlta.apply(this,arguments);im._roof=im._roof||{};return im._roof[i]||(im._roof[i]=im._b[1](_riAlta(im._b[0],i)))};
/* ---- caixotes e silo cheios: a planta madura fica na horta, para o jogador e para o ajudante ---- */
function semLugarColheita(){if(VISIT||!S)return false;var v=siloCap()-invTot();if(v>0)return false;return!cxList().some(function(c,i){return i!==S.carry&&cxTot(c)<CXCAP})}
var CHEIOAV=0,_hvCheio=harvest;harvest=function(k,c,wx,wy){if(c&&!c.gi&&semLugarColheita()){if(now()-CHEIOAV>4000){CHEIOAV=now();toast('Caixotes e silo cheios. A planta espera: venda ou guarde a colheita primeiro.',3600)}return}return _hvCheio.apply(this,arguments)};
if(typeof eqAlvo==='function'){var _eaCheio=eqAlvo;eqAlvo=function(){return semLugarColheita()?null:_eaCheio.apply(this,arguments)}}
/* ================= VIAGENS DE CINEMA: camadas iluminadas (assets/img/fz/viagem/c/), sem pular ================= */
var VC_M={'ceu':[[0,62,-62,0.012,'',[]],[62,79,-79,0.028,'',[]]],'montanha':[[0,190,-190,0.05,'',[]],[190,137,-137,0.13,'',[]],[327,195,-85,0.36,'',[595,104,214,88,610,106,258,97,329,-1,315,-2,230,100,338,18,512,42,303,-31,80,84,187,91,45,70,96,103,60,100,254,-43,81,91,23,63,256,1,626,44,611,45,30,31,461,15,494,36,31,52,212,-46,329,89,291,68,267,70,442,28,477,20,216,103,25,29,437,96,102,107,40,45,209,73,20,55,172,94,213,60,268,62,216,93,5,42,630,32,290,62,278,-40,181,82,428,29,347,103,8,35,503,27,122,109,217,74,61,55,625,26,437,87,232,85,605,37,210,68,473,45,221,90,55,99,97,70,222,67,225,64,297,84,335,59,317,108,429,93,181,74]],[522,144,-14,1,'',[]]],'vila':[[0,124,-124,0.05,'',[]],[124,95,-95,0.13,'',[]],[219,170,-150,0.34,'',[]],[389,109,-89,0.66,'',[]],[498,127,-7,1,'',[]],[625,100,42,1.6,'',[]]],'floresta':[[0,186,-186,0.05,'',[]],[186,121,-121,0.13,'',[]],[307,148,-138,0.32,'',[]],[455,250,-236,0.68,'sobe',[]],[705,70,0,0.68,'topo',[]],[775,127,-7,1,'',[]],[902,96,44,1.6,'',[]]],'praia':[[0,158,-133,0.035,'',[459,15,557,-59,595,20,287,-42,396,-9,427,3,139,-53,214,8,38,-64,88,-11,610,22,463,19,363,12,293,-42,192,-26,258,15,131,-32,329,-61,315,-62,541,-60,230,17,104,-57,364,-37,569,14,338,-47,630,13,17,-62,315,-31,72,-65,512,-28,113,-14,509,18,80,5,336,-20,187,10,208,-54,45,-6,96,20,401,-61,60,17,543,8,2,-8,576,3,81,10,23,-12,155,-40,256,-59,626,-26,218,-56,611,-26,30,-36,351,-61,345,-38,461,-49,370,-41,547,-64,494,-32,483,-63,339,-60,369,-44,2,13,353,-45,331,-28,390,-17,11,-59,31,-20,329,9,291,-7,267,-6,442,-38]],[158,107,-113,0.1,'',[]],[265,136,-86,0.36,'',[]],[401,150,-136,0.7,'',[]],[551,134,-14,1,'',[]],[685,99,41,1.6,'',[]]],'serra':[[0,200,-200,0.05,'',[]],[200,131,-131,0.13,'',[]],[331,111,-91,0.34,'',[459,12,557,-44,595,16,287,-32,396,-6,427,3,139,-40,214,7,38,-48,568,-55,610,17,463,15,363,10,293,-31,258,12,541,-45,230,14,104,-43,364,-27,338,-35,17,-47,315,-23,72,-49,512,-20,509,15,21,-61,336,-14,187,8,208,-41,96,16,61,-55,401,-46,543,7,90,-59,114,-60,218,-42,30,-27,345,-28,461,-37,370,-30,547,-48,483,-47,369,-33,353,-34,331,-20,390,-12,11,-44,31,-14,329,7,291,-5,267,-4,442,-28,444,-45,248,-39,477,-33,554,-42,407,-29,413,-47,216,16,383,-2,25,-28,156,-41,471,-2,102,18,209,-2,475,-60,213,-10,268,-9,216,10,5,-20]],[442,146,-132,0.68,'',[]],[588,134,-14,1,'',[]],[722,122,20,1.6,'',[]]],'campo':[[0,123,-123,0.05,'',[]],[123,108,-98,0.14,'',[]],[231,105,-85,0.4,'',[]],[336,114,-98,0.72,'',[]],[450,127,-7,1,'',[]],[577,121,23,1.6,'',[]]]},VC_V=1,VCI={},VCB={};
function vcImg(c,p){var k=c+'_'+p,o=VCI[k];if(!o||(o.er&&now()-o.er>4000)){o=VCI[k]={im:new Image(),er:0};o.im.onerror=function(){o.er=now()};o.im.src=asrc('/assets/img/fz/viagem/c/'+k+'.png?v='+VC_V)}return o.im.complete&&o.im.naturalWidth?o.im:null}
function vcCenas(dest,volta){var a=vCena(dest,volta),b=volta?'campo':dest==='praia'?'praia':null;return[a,b]}
vPreload=function(dest){var c=vcCenas(dest,dest==='fazenda'),p=vPer();vcImg('ceu',p);vcImg(c[0],p);if(c[1])vcImg(c[1],p)};
function vcBuf(n,w,h){var b=VCB[n];if(!b){b=VCB[n]=document.createElement('canvas');b.x=b.getContext('2d')}if(b.width!==w||b.height!==h){b.width=w;b.height=h}b.x.imageSmoothingEnabled=false;return b}
function vcH(a,b){var h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
var VCBAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
/* trama 4x4: n de 0 a 16 pixels cheios em cada bloco */
function vcTrama(n,cor){var k=n+cor,p=VCB['t'+k];if(p)return p;var c=document.createElement('canvas');c.width=c.height=4;var x=c.getContext('2d');x.fillStyle=cor;for(var i=0;i<16;i++)if(VCBAY[i]<n)x.fillRect(i%4,i>>2,1,1);return VCB['t'+k]=x.createPattern(c,'repeat')}
var VCCOR={manha:['#2f6ed0','#58a8f0','#7cbcf4','#9fd0f8','#bfe6ff','#e2f4fc'],tarde:['#36285e','#6a4ab0','#a8508e','#e06a44','#f39a4c','#f9c719','#fff2a0'],noite:['#0b1026','#121a36','#1b2650','#24326a','#33498a','#3e5aa0']};
function vcMis(a,b,k){function v(c,i){return parseInt(c.substr(i,2),16)}return'#'+[1,3,5].map(function(i){return('0'+Math.round(v(a,i)*(1-k)+v(b,i)*k).toString(16)).slice(-2)}).join('')}
/* céu em faixas com trama entre as cores, sol ou lua com clarão em degraus */
function vcCeu(per,w,h,hz,pl){var k='ceu',b=vcBuf(k,w,h),id=per+w+'x'+h+'x'+hz+'x'+pl;if(b.id===id)return b;b.id=id;var x=b.x,cs=VCCOR[per],n=cs.length-1;x.fillStyle=cs[n];x.fillRect(0,0,w,h);
 for(var i=0;i<n;i++){var y0=Math.round(hz*i/n),y1=Math.round(hz*(i+1)/n);x.fillStyle=cs[i];x.fillRect(0,y0,w,y1-y0);for(var s=1;s<6;s++){x.fillStyle=vcMis(cs[i],cs[i+1],s/6);x.fillRect(0,Math.round(y0+(y1-y0)*s/6),w,y1-y0);x.fillStyle=vcTrama(8,x.fillStyle);x.fillRect(0,Math.round(y0+(y1-y0)*s/6)-2,w,2)}}
 var r=per==='tarde'?21:per==='manha'?13:14,sx=Math.round(w*(w>360?.17:.27)),sy=per==='tarde'?hz-46:w>360?Math.round(hz*.3):Math.min(hz-40,pl+r+14);b.sol=[sx,sy,r];
 function disco(rr,f){x.fillStyle=f;for(var yy=-rr;yy<=rr;yy++){var ww=Math.round(Math.sqrt(rr*rr-yy*yy));x.fillRect(sx-ww,sy+yy,ww*2+1,1)}}
 var an=per==='tarde'?[[5.4,'rgba(249,199,25,.13)'],[3.9,'rgba(249,199,25,.17)'],[2.7,'rgba(255,242,160,.26)'],[1.7,'rgba(255,242,160,.45)']]:per==='manha'?[[5,'rgba(255,255,255,.1)'],[3.4,'rgba(255,255,255,.16)'],[2.1,'rgba(255,242,160,.32)']]:[[4.4,'rgba(113,134,187,.12)'],[3,'rgba(113,134,187,.17)'],[1.9,'rgba(159,180,220,.24)']];
 an.forEach(function(a){disco(Math.round(r*a[0]),a[1])});
 if(per==='noite'){disco(r,'#eef3f8');x.fillStyle='#c2d8ee';[[-5,-4,4,3],[3,2,5,4],[-3,5,3,2],[5,-6,2,2],[-8,1,2,3]].forEach(function(q){x.fillRect(sx+q[0],sy+q[1],q[2],q[3])})}else{disco(r,per==='tarde'?'#fff2a0':'#fff3d6');disco(r-3,'#ffffff')}
 return b}
/* desenha uma camada repetida, sempre em pixel inteiro */
function vcCam(x,im,m,off,R,w){var y=m[4]==='topo'?0:R+m[2],dx=-(((Math.round(off*m[3])%640)+640)%640);for(;dx<w;dx+=640){if(m[4]==='sobe'&&y>0)x.drawImage(im,0,m[0],640,1,dx,0,640,y);x.drawImage(im,0,m[0],640,m[1],dx,y,640,m[1])}}
function vcBrilho(x,m,off,R,w,T,cor){var g=m[5];if(!g.length)return;var o=((Math.round(off*m[3])%640)+640)%640,t=Math.floor(T*7);x.fillStyle=cor;for(var i=0;i<g.length;i+=2){var f=(t+(vcH(i,7)*24|0))%24;if(f>5)continue;var l=f<1||f>4?2:f<2||f>3?4:6,px=g[i]-o;for(px=((px%640)+640)%640;px<w;px+=640)x.fillRect(px+(6-l>>1),R+g[i+1],l,1)}}
/* aves, estrelas, aurora: tudo por conta do tempo da viagem, em poses seguradas */
function vcVida(x,c,per,T,w,R,seed){var i;
 if(per==='noite'){for(i=0;i<70;i++){var ex=vcH(i,1)*w|0,ey=vcH(i,2)*(R-90)|0,tw=(Math.floor(T*4)+i)%11;x.fillStyle=i%5?'#c2d8ee':'#ffffff';if(tw===0)continue;x.fillRect(ex,ey,1,1);if(i%9===0&&tw>3){x.fillRect(ex-1,ey,3,1);x.fillRect(ex,ey-1,1,3)}}
  var ca=(T+1.5)%4.5;if(ca<.5){var k=Math.floor(ca*24),cx=Math.round(w*(.45+.35*vcH(seed,3)))+k*5,cy=Math.round(R*.28)+k*2;for(i=0;i<14;i++){x.fillStyle=i<3?'#ffffff':i<8?'#bfe6ff':'#7186bb';x.fillRect(cx-i*3,cy-Math.round(i*1.2),3,1)}}
  if(c==='serra')for(i=0;i<w;i+=2){for(var a=0;a<2;a++){var on=Math.sin(i/31+a*2.1+Math.floor(T*6)*.09)+Math.sin(i/13-a+Math.floor(T*6)*.05)*.5,b0=Math.round(R*.5-a*30+on*11),hh=Math.round(30+on*13+vcH(i>>1,a)*10);var ca_=a?'rgba(168,138,232,':'rgba(142,224,214,',cb_=a?'rgba(106,74,176,':'rgba(108,192,74,';x.fillStyle=ca_+'.16)';x.fillRect(i,b0-hh,2,hh);x.fillStyle=ca_+'.2)';x.fillRect(i,b0-(hh*.62|0),2,hh*.62|0);x.fillStyle=cb_+'.42)';x.fillRect(i,b0-(hh*.28|0),2,hh*.28|0);x.fillStyle=a?'#a88ae8':'#b8e86c';if(vcH(i>>1,a+5)<.4)x.fillRect(i,b0,2,1)}}}}
function vcAves(x,c,per,T,w,R){if(per==='noite')return;var n=c==='praia'?6:7,cor=c==='praia'?'#ffffff':per==='tarde'?'#36285e':'#363b48',bx=Math.round(w*1.05-T*w*.1),by=Math.round(R-126);x.fillStyle=cor;for(var i=0;i<n;i++){var px=bx+(i+1>>1)*9*(1)+(i%2)*3,py=by+(i%2?1:-1)*(i+1>>1)*5+(c==='praia'?(vcH(i,4)*22|0):0),f=(Math.floor(T*6)+i)%4;x.fillRect(px,py,2,1);if(f===0){x.fillRect(px-2,py-1,2,1);x.fillRect(px+2,py-1,2,1);x.fillRect(px-3,py-2,1,1);x.fillRect(px+4,py-2,1,1)}else if(f===2){x.fillRect(px-2,py+1,2,1);x.fillRect(px+2,py+1,2,1)}else{x.fillRect(px-3,py,3,1);x.fillRect(px+2,py,3,1)}}}
/* raios de sol em trama e névoa baixa que passa entre os planos */
function vcRaios(x,b,per,T,w,R,forte){if(per==='noite')return;x.fillStyle=per==='tarde'?'rgba(249,199,25,'+(forte?.15:.09)+')':'rgba(255,243,214,'+(forte?.17:.1)+')';for(var i=0;i<5;i++){var l=8+i%3*7,x0=-w*.35+i*w*.3+Math.sin(T*.35+i*1.7)*5;for(var y=0;y<R+8;y+=2)x.fillRect(Math.round(x0+y*.55),y,Math.round(l+y*.12),2)}}
function vcNevoa(x,per,off,y,w,h,n){x.fillStyle=(per==='tarde'?'rgba(255,170,154,':per==='noite'?'rgba(62,90,160,':'rgba(226,236,248,')+n/22+')';var o=Math.round(off);for(var i=-((o%4)+4)%4;i<w;i+=4){var c=(i+o)/8,t=Math.round(h*(.45+.35*Math.sin(c/5)+.2*Math.sin(c/2.3)));x.fillRect(i,y-t,4,t+Math.round(h*.25));x.fillRect(i,y-(t>>1),4,(t>>1)+Math.round(h*.25))}}
/* o que cai ou voa perto da câmera */
function vcPart(x,c,per,T,w,h,R,off,ch){var i,n,t=T+20;function ps(i,vx,vy,ba){var a=(vcH(i,11)*w*1.4+t*vx-off*ba)%(w+20);return[(a<0?a+w+20:a)-10|0,((vcH(i,12)*h+t*vy)%(h+10))-5|0]}
 if(c==='serra'){for(i=0;i<70;i++){var q=ps(i,-9-i%3*6,20+i%4*9,.35+(i%3)*.2);x.fillStyle=i%4?'#ffffff':'#b9c9e6';x.fillRect(q[0]+Math.round(Math.sin(t*1.5+i)*3),q[1],i%5?1:2,i%5?1:2)}}
 else if(per==='noite'&&c!=='praia'&&!ch){for(i=0;i<20;i++){var a=ps(i,5,0,.7),fy=R-6-vcH(i,13)*58+Math.round(Math.sin(t*1.1+i*2)*5),p=(Math.floor(t*5)+i*3)%14;if(p>7)continue;if(p>1&&p<6){x.fillStyle='rgba(184,232,108,.35)';x.fillRect(a[0]-1,(fy|0)-2,3,5);x.fillRect(a[0]-2,(fy|0)-1,5,3)}x.fillStyle='#fff2a0';x.fillRect(a[0],fy|0,1,1)}}
 else if((c==='vila'||c==='campo'||c==='floresta')&&!ch){var cs=c==='floresta'?['#6cc04a','#b8e86c','#3f8a35']:['#f5cf3a','#ff9ac6','#fff2a0'];for(i=0;i<16;i++){var q=ps(i,-14-i%3*5,11+i%4*4,.6),f=(Math.floor(t*6)+i)%4;x.fillStyle=cs[i%3];x.fillRect(q[0]+Math.round(Math.sin(t*2+i)*4),q[1],f<2?2:1,f<2?1:2)}}
 if(ch&&c!=='serra'){for(n=0;n<90;n++){var ry=((vcH(n,21)*h+t*(230+n%3*50))%(h+16))-16|0,rx=((vcH(n,22)*w*1.3-t*70-off)%(w+30)+w+30)%(w+30)-10|0;x.fillStyle=n%3?'#7fa2c8':'#bfe6ff';x.fillRect(rx,ry,1,5);x.fillRect(rx-1,ry+5,1,3)}}}
/* veículo em tamanho de pixel inteiro; o trem é comprido, então a câmera passeia da locomotiva até o último vagão */
function vcVeic(x,T,D,dir,w,R,noite,dt){var tr=VIAG.v==='trem',im=((VIAG.v==='carro'||(VIAG.v==='onibus'&&S.lux&&S.lux.carro))&&SP.lux_truck)||xa(tr?'trem':'onibus');if(!im||!im.width)return;
 var L=im.width,hb=vBase(im),ap=tr?R+1:R+25,e=Math.min(1,Math.max(0,(T-.3)/1.5)),sa=Math.max(0,(T-(D-1.5))/1.5),ea=1-(1-e)*(1-e)*(1-e),f;
 if(L>w*.8){var p=Math.max(0,Math.min(1,(T-3)/(D-4.6)));p=p*p*(3-2*p);f=w*.8+p*Math.max(0,L-w*.72)}else f=(w+L)/2;f=f*ea-(1-ea)*6+sa*sa*(w+L);
 var xl=Math.round(dir>0?f-L:w-f),y=ap-hb+(Math.floor(T*8)%(tr?9:5)===0?-1:0);
 x.fillStyle='rgba(18,26,54,.38)';x.fillRect(xl+4,ap-1,L-8,2);x.fillRect(xl+10,ap+1,L-20,1);
 x.save();if(dir<0){x.translate(xl+L,y);x.scale(-1,1)}else x.translate(xl,y);x.drawImage(im,0,0);if(noite){var jn=vJanelas(im);if(jn)x.drawImage(jn,0,0);
  var fx=L-3,fy=Math.round(hb*.76);[[64,.12],[46,.14],[28,.2]].forEach(function(q){x.fillStyle='rgba(255,242,160,'+q[1]+')';for(var i=0;i<q[0];i+=2)x.fillRect(fx+i,Math.round(fy-2-i*.09),2,Math.round(5+i*.3))})}x.restore();
 var F=VIAG.fx;if(tr){VIAG.sm=(VIAG.sm||0)+dt;while(VIAG.sm>.045){VIAG.sm-=.045;if(F.length<90)F.push({x:(dir>0?xl+L-19:xl+19)-dir*62*VIAG.sm,y:y+8-20*VIAG.sm,r:2,t:VIAG.sm,g:Math.random()})}}else if((VIAG.sm=(VIAG.sm||0)+dt)>.14){VIAG.sm=0;if(F.length<70)F.push({x:dir>0?xl+3:xl+L-3,y:ap-3,r:1,t:0,g:Math.random(),p:1})}}
function vcFum(x,dt,dir,per){var c=per==='tarde'?['#fff3d6','#ffaa9a','#a88ae8']:per==='noite'?['#9fb4dc','#4f5f94','#36406e']:['#ffffff','#e2ecf8','#b9c9e6'];VIAG.fx=VIAG.fx.filter(function(p){p.t+=dt;if(p.t>(p.p?.6:2.1))return false;p.x-=dir*dt*(p.p?70:58+p.g*16);p.y-=dt*(p.p?5:(20-p.t*6)+p.g*7);var r=Math.round(p.p?1+p.t*4:2+p.t*4.2+p.g*2),k=Math.round(p.x),y=Math.round(p.y),f=p.t/(p.p?.6:2.1);x.fillStyle=f<.45?c[p.g<.5?0:1]:f<.72?c[2]:vcTrama(6,c[2]);var u=r>3?2:r>1?1:0;x.fillRect(k-r,y-r+u,r*2,r*2-u*2);x.fillRect(k-r+u,y-r,r*2-u*2,r*2);if(r>3)x.fillRect(k-r+1,y-r+1,r*2-2,r*2-2);return true})}
/* placa de madeira com o destino e o caminho percorrido */
function vcTab(x,y,w,h){X.fillStyle='#2e1a10';X.fillRect(x+2,y,w-4,h);X.fillRect(x,y+2,w,h-4);X.fillStyle='#c07c3c';X.fillRect(x+2,y+2,w-4,h-4);X.fillStyle='#e8b878';X.fillRect(x+2,y+2,w-4,2);X.fillStyle='#8a4f24';X.fillRect(x+2,y+h-4,w-4,2);for(var j=y+18;j<y+h-8;j+=16)X.fillRect(x+2,j,w-4,2);X.fillStyle='#542a12';[[6,7],[w-8,7],[6,h-9],[w-8,h-9]].forEach(function(q){X.fillRect(x+q[0],y+q[1],2,2)})}
function vcPlaca(T,D){var w=Math.min(VW-24,360),x=Math.round((VW-w)/2),de=VIAG.de||(VIAG.volta?(SCENE==='fora'?'cidade':SCENE):'fazenda'),pa=VIAG.volta?'fazenda':VIAG.dest;if(de===pa)de='fazenda';
 var baixo=VH<460,y=Math.round(baixo?8:Math.max(14,VH*.05)),h=baixo?74:104;vcTab(x,y,w,h);X.textAlign='center';X.fillStyle='#2e1a10';X.font='16px FzPixel,monospace';var tx=VIAG.volta?'De volta para casa':(VDEST[VIAG.dest]||'Viajando…');X.fillText(tx,x+(w>>1),y+24);
 var ly=y+(baixo?48:58),x0=x+44,x1=x+w-44,a=x0+24,b=x1-24,k=Math.max(0,Math.min(1,(T-1)/(D-2))),i;X.fillStyle='#542a12';for(i=a;i<b;i+=8)X.fillRect(i,ly,4,2);X.fillStyle='#fff2a0';X.fillRect(a,ly,Math.round((b-a)*k),2);
 rotaIc(RIC[de]||11,x0,ly,2);rotaIc(RIC[pa]||11,x1,ly,2);rotaIc(VIAG.v==='trem'?65:(VIAG.v==='carro'||(S.lux&&S.lux.carro))?90:64,Math.round(a+(b-a)*k),ly-(baixo?8:14),2);
 if(!baixo){X.font='12px FzPixel,monospace';X.fillStyle='#2e1a10';X.fillText(RNM[de]||'',x0,y+h-12);X.fillText(RNM[pa]||'',x1,y+h-12)}}
function vcCenario(x,c,im,ini,fim,off,R,w,T,per){var M=VC_M[c];for(var i=ini;i<fim;i++){vcCam(x,im,M[i],off,R,w);if(M[i][5].length)vcBrilho(x,M[i],off,R,w,T,per==='tarde'?'#fff2a0':per==='noite'?'#bfe6ff':'#ffffff');
  if(i===1&&c!=='praia')vcNevoa(x,per,off*.2+T*4,R-(c==='floresta'?26:34),w,c==='floresta'?26:14,c==='floresta'?5:3)}}
/* dt de verdade: a viagem dura o mesmo em celular lento e não fica presa se a tela engasgar */
function vcFim(){var d=VIAG.dest,vo=VIAG.volta;VIAG=null;root.classList.remove('fz-viag');if(S&&S.vgPg)delete S.vgPg;if(vo)_xxVolta(true);else xEnter(d);save()}
var _vdCine=viagemDraw;
viagemDraw=function(dt){root.classList.toggle('fz-viag',!!VIAG);if(!VIAG)return;var V=VIAG,ag=performance.now(),rl=V.rl?Math.min(.5,(ag-V.rl)/1000):dt;V.rl=ag;var t0=V.t;
 try{var per=V.per||(V.per=vPer()),cs=V.cs||(V.cs=vcCenas(V.dest,V.volta)),ceu=vcImg('ceu',per),a=vcImg(cs[0],per),b=cs[1]?vcImg(cs[1],per):null;
  /* espera as imagens no escuro por até 3 s; sem elas a viagem segue mais simples */
  if(!V.ok){V.esp=(V.esp||0)+rl;if((ceu&&a&&(b||!cs[1]))||V.esp>3)V.ok=1;else{X.setTransform(DPR,0,0,DPR,0,0);X.globalAlpha=1;X.fillStyle='#121a36';X.fillRect(0,0,VW,VH);X.textAlign='center';X.fillStyle='#fff3d6';X.font='16px FzPixel,monospace';X.fillText('Todos a bordo!',VW/2,VH/2);return}}
  if(!a){V.t+=Math.max(0,rl-dt);return _vdCine(dt)}
  V.t+=rl;var T=V.t,D=V.dur,tr=V.v==='trem',noite=per==='noite',dir=V.volta?-1:1,s=Math.max(2,Math.floor(VH/300)),w=Math.ceil(VW/s),h=Math.ceil(VH/s),R=Math.round(h*(h<230?.78:.76)),off=T*(tr?112:96)*dir+(V.volta?1900:0),q=T<1?0:1;
  var mx=b?Math.max(0,Math.min(16,Math.round((T-D*.52)/1.3*16))):0,A=vcBuf('a',w,h),x=A.x,hz=R-40,cb=vcCeu(per,w,h,hz,Math.ceil((VH<460?82:Math.max(14,VH*.05)+104)/s)),ch=S.rain>now();x.globalAlpha=1;x.drawImage(cb,0,0);
  var cc=mx>8?cs[1]:cs[0];vcVida(x,cc,per,T,w,R,V.dur);if(ceu){var MC=VC_M.ceu;[[0,-86],[1,-60]].forEach(function(z){vcCam(x,ceu,MC[z[0]],off+T*60,R+z[1],w)})}
  vcAves(x,cc,per,T,w,R);var na=VC_M[cs[0]].length,fa=cs[0]==='montanha'?na:na-1,nb=b?VC_M[cs[1]].length:0;
  function grupo(i0,i1,j0,j1){if(mx<16)vcCenario(x,cs[0],a,i0,i1,off,R,w,T,per);if(mx>0){if(mx<16){var B=vcBuf('b',w,h),y=B.x;y.globalCompositeOperation='source-over';y.clearRect(0,0,w,h);if(j0===0){y.drawImage(cb,0,0);if(ceu)[[0,-86],[1,-60]].forEach(function(z){vcCam(y,ceu,VC_M.ceu[z[0]],off+T*60,R+z[1],w)})}vcCenario(y,cs[1],b,j0,j1,off,R,w,T,per);y.globalCompositeOperation='destination-in';y.fillStyle=vcTrama(mx,'#ffffff');y.fillRect(0,0,w,h);y.globalCompositeOperation='source-over';x.drawImage(B,0,0)}else vcCenario(x,cs[1],b,j0,j1,off,R,w,T,per)}}
  grupo(0,fa,0,nb-1);if(ch&&per!=='noite'){x.fillStyle='rgba(54,64,110,.28)';x.fillRect(0,0,w,R+6)}else if(!ch)vcRaios(x,cb,per,T,w,R,cc==='floresta');
  vcVeic(x,T,D,dir,w,R,noite,rl);vcFum(x,rl,dir,per);grupo(fa,na,nb-1,nb);vcPart(x,cc,per,T,w,h,R,off,ch);
  X.setTransform(DPR,0,0,DPR,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';X.imageSmoothingEnabled=false;X.drawImage(A,0,0,w*s,h*s);
  vcPlaca(T,D);
  /* abre e fecha em trama, como cortina de cinema */
  var es=T<.7?16-Math.round(T/.7*16):T>D-.7?Math.round((T-(D-.7))/.7*16):0;if(es>0){var C=vcBuf('f',w,h);C.x.clearRect(0,0,w,h);C.x.fillStyle=vcTrama(Math.min(16,es),'#121a36');C.x.fillRect(0,0,w,h);X.drawImage(C,0,0,w*s,h*s)}
 }catch(e){V.t=t0+rl;V.falha=(V.falha||0)+1}
 if(VIAG===V&&V.t>=V.dur)vcFim()};
/* passagem guardada até chegar: se o jogo fechar no meio do caminho, o dinheiro volta */
var _vgCine=viagem;viagem=function(){if(VIAG)return;var c0=S.coins,r=_vgCine.apply(this,arguments);if(VIAG&&c0>S.coins){S.vgPg=c0-S.coins;save()}return r};
var _migCine=migrate;migrate=function(){_migCine.apply(this,arguments);if(S.vgPg>0&&!VIAG){S.coins+=S.vgPg;delete S.vgPg;setTimeout(function(){try{toast('A viagem foi interrompida. Sua passagem foi devolvida!',4000)}catch(e){}},3500)}};
setTimeout(function(){try{if(!S||VISIT)return;if(SCENE==='fora')vPreload('cidade');else vPreload('fazenda')}catch(e){}},9000);

/* ================= PADRÃO DOS EFEITOS =================
   Um pixel só (o da arte), cores tiradas de 8 rampas, 15 passos por segundo nas ações e 8 no cenário, sem linha lisa nem degradê.
   Regras completas: arquivo "Regras Fazendinha", seção "Padrão dos efeitos". */
var FXP={acao:15,cena:8,rampa:{ouro:['#ffffff','#fff6b0','#f9c719','#de5c01'],agua:['#ffffff','#e4f6ff','#8fd0f0','#4aa3d9'],folha:['#d6f08a','#a8cd38','#5fa83a','#2f6b2a'],terra:['#f3cd98','#c98a4e','#8a5a2a','#3b2412'],pedra:['#f4efe8','#c9c4c0','#8d8a94','#5b5866'],amor:['#ffd9e4','#f7a8c8','#e84a6a','#a8283f'],outono:['#f9c719','#f2952b','#c8541a','#7a2f12'],magia:['#ffffff','#bfe3fa','#a98be0','#5b3f9a']}};
var FXPAL=[],FXPC={};(function(){for(var k in FXP.rampa)FXP.rampa[k].forEach(function(c){if(FXPAL.indexOf(c)<0)FXPAL.push(c)})})();
function fxRgb(c){return[parseInt(c.substr(1,2),16),parseInt(c.substr(3,2),16),parseInt(c.substr(5,2),16)]}
/* leva qualquer cor de partícula para a cor mais próxima das rampas */
function fxCor(c){if(FXPC[c])return FXPC[c];var h=c;if(/^#[0-9a-f]{3}$/i.test(h))h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];if(!/^#[0-9a-f]{6}$/i.test(h))return FXPC[c]=c;var a=fxRgb(h),m=1e9,r=h;FXPAL.forEach(function(p){var b=fxRgb(p),u=(a[0]+b[0])/2,x=a[0]-b[0],y=a[1]-b[1],z=a[2]-b[2],d=(2+u/256)*x*x+4*y*y+(2+(255-u)/256)*z*z;if(d<m){m=d;r=p}});return FXPC[c]=r}
/* lápis de pixel: elipses, polígonos e linhas saem na grade da arte, sem borda lisa. Formas muito grandes seguem como antes */
function fxLapis(x,grade){if(!x||x._lap||!x.getTransform)return x;x._lap=1;var N={},P=[],bom=true;['beginPath','moveTo','lineTo','ellipse','arc','closePath','fill','stroke','rect','quadraticCurveTo','bezierCurveTo','arcTo'].forEach(function(k){N[k]=x[k]});
 function pt(a,b){var m=x.getTransform();return[m.a*a+m.c*b+m.e,m.b*a+m.d*b+m.f]}
 function curva(cx,cy,rx,ry,ro,a0,a1){if(!P.length||P[P.length-1].fim)P.push({p:[]});var L=P[P.length-1].p,n=28,d=a1-a0,co=Math.cos(ro||0),si=Math.sin(ro||0);if(Math.abs(d)>Math.PI*2){d=Math.PI*2*(d<0?-1:1)}for(var i=0;i<=n;i++){var a=a0+d*i/n,u=Math.cos(a)*rx,v=Math.sin(a)*ry;L.push(pt(cx+u*co-v*si,cy+u*si+v*co))}}
 x.beginPath=function(){P=[];bom=true;return N.beginPath.call(x)};
 x.moveTo=function(a,b){P.push({p:[pt(a,b)]});return N.moveTo.call(x,a,b)};
 x.lineTo=function(a,b){if(!P.length)P.push({p:[]});P[P.length-1].p.push(pt(a,b));return N.lineTo.call(x,a,b)};
 x.closePath=function(){var q=P[P.length-1];if(q&&q.p.length){q.p.push(q.p[0]);q.fim=1}return N.closePath.call(x)};
 x.ellipse=function(a,b,c,d,e,f,g,h){if(h)bom=false;else curva(a,b,c,d,e,f,g);return N.ellipse.apply(x,arguments)};
 x.arc=function(a,b,r,f,g,h){if(h)bom=false;else curva(a,b,r,r,0,f,g);return N.arc.apply(x,arguments)};
 ['rect','quadraticCurveTo','bezierCurveTo','arcTo'].forEach(function(k){x[k]=function(){bom=false;return N[k].apply(x,arguments)}});
 function caixa(G){var a=1e9,b=1e9,c=-1e9,d=-1e9;P.forEach(function(s){s.p.forEach(function(q){a=Math.min(a,q[0]);c=Math.max(c,q[0]);b=Math.min(b,q[1]);d=Math.max(d,q[1])})});return[a,b,c,d,(c-a)/G,(d-b)/G]}
 function solto(m,fn){x.setTransform(1,0,0,1,0,0);try{fn()}finally{x.setTransform(m)}}
 x.fill=function(){if(arguments.length||!bom||!P.length||typeof x.fillStyle!=='string')return N.fill.apply(x,arguments);var m=x.getTransform(),g=grade(m),G=g[0],ox=g[1],oy=g[2],B=caixa(G);if(!(B[4]<=260&&B[5]<=90))return N.fill.call(x);
  solto(m,function(){var j0=Math.floor((B[1]-oy)/G),j1=Math.ceil((B[3]-oy)/G),n=0;for(var j=j0;j<=j1;j++){var y=oy+(j+.5)*G,C=[];P.forEach(function(s){var L=s.p;for(var i=0;i<L.length;i++){var a=L[i],b=L[(i+1)%L.length];if((a[1]>y)!==(b[1]>y))C.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]))}});C.sort(function(a,b){return a-b});var y0=Math.round(oy+j*G),y1=Math.round(oy+(j+1)*G);for(var i=0;i+1<C.length;i+=2){var i0=Math.ceil((C[i]-ox)/G-.5),i1=Math.ceil((C[i+1]-ox)/G-.5);if(i1>i0){var x0=Math.round(ox+i0*G);x.fillRect(x0,y0,Math.round(ox+i1*G)-x0,y1-y0);n++}}}
   if(!n){var a=Math.round(ox+Math.floor(((B[0]+B[2])/2-ox)/G)*G),b=Math.round(oy+Math.floor(((B[1]+B[3])/2-oy)/G)*G);x.fillRect(a,b,Math.round(G),Math.round(G))}})};
 x.stroke=function(){if(arguments.length||!bom||!P.length||typeof x.strokeStyle!=='string')return N.stroke.apply(x,arguments);var m=x.getTransform(),g=grade(m),G=g[0],ox=g[1],oy=g[2],B=caixa(G);if(!(B[4]<=500&&B[5]<=500))return N.stroke.call(x);
  var es=Math.hypot(m.a,m.b),e=Math.max(1,Math.round(x.lineWidth*es/G)),D=(x.getLineDash()||[]).map(function(v){return Math.max(1,Math.round(v*es/G))}),tot=D.reduce(function(a,b){return a+b},0),n=tot?Math.round(-x.lineDashOffset*es/G):0,ve={},fs=x.fillStyle;x.fillStyle=x.strokeStyle;
  solto(m,function(){function poe(i,j){n++;if(tot){var r=(((n%tot)+tot)%tot),k=0;while(r>=D[k]){r-=D[k];k++}if(k%2)return}for(var u=0;u<e;u++)for(var v=0;v<e;v++){var a=i+u-(e>>1),b=j+v-(e>>1),c=a+'_'+b;if(ve[c])continue;ve[c]=1;var x0=Math.round(ox+a*G),y0=Math.round(oy+b*G);x.fillRect(x0,y0,Math.round(ox+(a+1)*G)-x0,Math.round(oy+(b+1)*G)-y0)}}
   P.forEach(function(s){for(var q=0;q+1<s.p.length;q++){var i=Math.floor((s.p[q][0]-ox)/G),j=Math.floor((s.p[q][1]-oy)/G),i1=Math.floor((s.p[q+1][0]-ox)/G),j1=Math.floor((s.p[q+1][1]-oy)/G),dx=Math.abs(i1-i),dy=-Math.abs(j1-j),sx=i<i1?1:-1,sy=j<j1?1:-1,er=dx+dy;for(;;){if(i===i1&&j===j1){if(q+2>=s.p.length)poe(i,j);break}poe(i,j);var e2=2*er;if(e2>=dy){er+=dy;i+=sx}if(e2<=dx){er+=dx;j+=sy}}}})});x.fillStyle=fs};
 return x}
function fxUn(){return Math.max(2,Math.round(cam.z))}
fxLapis(X,function(m){var z=cam.z*DPR;if(Math.abs(Math.hypot(m.a,m.b)-z)<.02)return[z,-Math.round(cam.x*z),-Math.round(cam.y*z)];return[fxUn()*DPR,0,0]});
function fxLapisEm(c,u){if(c)fxLapis(c.getContext('2d'),function(){return[u,0,0]})}
var _caPd=chocaAnim;chocaAnim=function(){var r=_caPd.apply(this,arguments);fxLapisEm(document.querySelector('#fzChoca canvas'),1);return r};
var _rvPd=revelaAnim;revelaAnim=function(){var r=_rvPd.apply(this,arguments);fxLapisEm(document.querySelector('#fzChoca canvas'),1);return r};
/* luzes em degraus: 5 níveis, sem degradê liso */
function fxLuz(n,cor,f){return mk(n,n,function(x){x.fillStyle=cor;for(var j=0;j<n;j++)for(var i=0;i<n;i++){var r=Math.hypot(i+.5-n/2,j+.5-n/2)/(n/2),a=r>=1?0:Math.round(f(r)*5)/5;if(a>0){x.globalAlpha=a;x.fillRect(i,j,1,1)}}})}
/* partículas: 15 passos por segundo, 1 ou 2 pixels, cores das rampas */
FXA.brilho.fps=FXP.acao;FXA.pt=0;
fxPartes=function(dt){if(parts.length){for(var i=0;i<parts.length;i++){var q=parts[i];q.c=fxCor(q.c);q.a=Math.max(.5,Math.min(1.1,q.a));FXA.P.push(q)}parts=[]}if(FXA.P.length>260)FXA.P.splice(0,FXA.P.length-260);
 FXA.pt+=dt;var s=1/FXP.acao,n=0;while(FXA.pt>=s&&n<3){FXA.pt-=s;n++;FXA.P.forEach(function(p){p.a-=s;p.x+=p.vx*s;p.y+=p.vy*s;p.vy+=120*s})}if(n===3)FXA.pt=0;
 FXA.P=FXA.P.filter(function(p){if(p.a<=0)return false;if(p._g===undefined)p._g=Math.random()<.55?2:1;var g=p.a<.18?1:p._g;fxPx(fxCor(p.c),Math.round(p.x),Math.round(p.y),g,g);return true})};
/* anel de pixels: usado no toque, nas ferramentas e na água */
function fxAnel(x,y,w,cor,falha){x=Math.round(x);y=Math.round(y);var v=Math.max(1,Math.round(w*.5));X.fillStyle=cor;for(var k=-w;k<=w;k++){if(falha&&((k+w)>>1)%4===3)continue;var u=Math.round(v*Math.sqrt(1-k*k/(w*w)));X.fillRect(x+k,y+u,1,1);if(u)X.fillRect(x+k,y-u,1,1)}}
/* anel das ferramentas e item colhido que pula: tempo real, pixels inteiros, ícone sempre no tamanho certo */
var _jdPd=juiceDraw;juiceDraw=function(){var t=Date.now(),O=FXP.rampa.ouro;
 RINGS=RINGS.filter(function(r){var e=Math.floor((t-r.t)/1000*FXP.acao)/6;if(e>=1)return false;fxAnel(r.x,r.y,Math.max(3,Math.round(r.r*(e+.17))),O[Math.min(3,1+Math.floor(e*3))],e>.5);return true});
 HPOP=HPOP.filter(function(p){if(p._x===undefined){p._x=p.x;p._y=p.y;p._v=p.vy}var s=Math.floor((t-p.t)/1000*FXP.acao)/FXP.acao;if(s>=.7)return false;if(s>.55&&Math.floor(s*FXP.acao)%2)return true;var im=SP[p.ic]||A[p.ic];if(im)X.drawImage(im,Math.round(p._x+p.vx*s)-8,Math.round(p._y+p._v*s+110*s*s)-8,16,16);return true});
 var g=RINGS,h=HPOP;RINGS=[];HPOP=[];try{return _jdPd.apply(this,arguments)}finally{RINGS=g.concat(RINGS);HPOP=h.concat(HPOP)}};
/* caminho e lugar tocado */
var SETAFX=mk(9,8,function(x){[[0,9],[0,9],[1,7],[1,7],[2,5],[3,3],[4,1]].forEach(function(r,i){x.fillStyle='#3b2412';x.fillRect(r[0],i,r[1],1)});[[1,7],[2,5],[2,5],[3,3],[4,1]].forEach(function(r,i){x.fillStyle=i?'#f9c719':'#fff6b0';x.fillRect(r[0],i+1,r[1],1)})});
pathDraw=function(t){var tn=Date.now();if(TAPFX&&tn-TAPFX.t<400){var k=Math.floor((tn-TAPFX.t)/1000*FXP.acao);fxAnel(TAPFX.x,TAPFX.y,3+k,k<4?'#ffffff':'#fff6b0',k>3)}
 if(!F.t||FISHING)return;var q=[[F.x,F.y],[F.t.x,F.t.y]];F.q.forEach(function(p){q.push([p.x,p.y])});var L=q[q.length-1],n=-Math.floor(tn/1000*FXP.cena)%6;X.fillStyle='#ffffff';
 for(var i=0;i+1<q.length;i++){var a=q[i],b=q[i+1],d=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.round(d));for(var j=0;j<m;j++){n++;if(((n%6)+6)%6<2)X.fillRect(Math.round(a[0]+(b[0]-a[0])*j/m),Math.round(a[1]+(b[1]-a[1])*j/m),1,1)}}
 var pu=Math.floor(tn/1000*FXP.cena/2)%2;fxAnel(L[0],L[1],5+pu,'#f9c719');X.drawImage(SETAFX,Math.round(L[0])-4,Math.round(L[1])-13-[0,1,2,1][Math.floor(tn/1000*FXP.cena)%4])};
/* água do aspersor */
var _spPd=sprDraw;sprDraw=function(k,t){var ini=SPRT[k]||0,on=t-ini<1400;if(on)SPRT[k]=0;var r=_spPd.apply(this,arguments);if(on)SPRT[k]=ini;if(!on)return r;var p=k.split(','),x=+p[0]*TS+8,y=+p[1]*TS+6,G=FXP.rampa.agua;
 for(var i=0;i<16;i++){var e=((t-ini)/700+i*.37)%1;e=Math.floor(e*10)/10;var a=i/16*Math.PI*2+Math.floor((t-ini)/1000*FXP.acao)*.12,d=3+e*17,px=Math.round(x+Math.cos(a)*d),py=Math.round(y+Math.sin(a)*d*.6-Math.sin(e*Math.PI)*7);X.fillStyle=G[e<.3?1:2];X.fillRect(px,py,1,e>.6?2:1);if(e>.85){X.fillStyle=G[0];X.fillRect(px-1,py+1,3,1)}}return r};
/* fumaça padrão: bolinha de pixel que cresce e some encolhendo */
function fxBolota(x,y,f){var g=f<.15?2:f<.4?3:f<.7?4:f<.88?3:1;x=Math.round(x);y=Math.round(y);X.fillStyle='#c9c4c0';X.fillRect(x-(g>>1),y-(g>>1),g,g);if(g>2){X.fillStyle='#f4efe8';X.fillRect(x-(g>>1),y-(g>>1),g-1,g-1)}}
mfDraw=function(m,t){var cx=m.x*TS+8,cy=m.y*TS+11;X.fillStyle='#4a2f1c';X.beginPath();X.ellipse(cx,cy,9,3.5,0,0,7);X.fill();X.fillStyle='#6e4826';X.beginPath();X.ellipse(cx,cy,6.5,2.3,0,0,7);X.fill();var im=SP.i_meteorito;if(im)X.drawImage(im,cx-8,cy-14);var f=Math.floor(t/1000*FXP.cena)%4,O=FXP.rampa.ouro;X.fillStyle=O[f%2?3:2];X.fillRect(cx+2,cy-9,2,2);if(f<2){X.fillStyle=O[1];X.fillRect(cx-6,cy-15,1,3);X.fillRect(cx-7,cy-14,3,1)}for(var i=0;i<3;i++){var p=(Math.floor(t/1000*FXP.cena)/12+i/3)%1;fxBolota(cx-2+Math.sin(p*6+i)*2,cy-14-p*14,p)}};
/* chuva em pixels da arte */
function fxGota(x,y){var u=fxUn();X.fillRect(Math.round(x/u)*u,Math.round(y/u)*u,u,u*3)}
/* neblina em faixas, vento com folhas e geada com cristais: tudo no desenho do jogo, sem emoji do navegador */
var FXVE=[],FXFO=[['.11.','1122','.22.'],['.1.','112','122','.2.'],['11..','1122','..22'],['..1','112','122','2..']];
var _coPd=climaOverlay;climaOverlay=function(t){if(SCENE!=='fora')return _coPd.apply(this,arguments);var u=fxUn(),i;
 if(climaHoje()==='neblina'){for(i=0;i<6;i++){X.fillStyle='rgba(235,240,245,'+(.2+i*.05)+')';var y0=Math.round(VH*i/6/u)*u;X.fillRect(0,y0,VW,Math.round(VH*(i+1)/6/u)*u-y0)}X.fillStyle='rgba(255,255,255,.14)';for(i=0;i<5;i++){X.beginPath();X.ellipse(((t/40+i*VW/2.5)%(VW+300))-150,VH*(.2+i*.15),140,26,0,0,7);X.fill()}}else _coPd.apply(this,arguments);
 var e=$('fzClFx'),k=e?e.className:'',fr=/ prot/.test(k)?.5:1,tp=performance.now();if(/ vento/.test(k)&&!FXCALMO){if(!FXVE.length)for(i=0;i<18;i++)FXVE.push([Math.random(),Math.random(),Math.random()]);var C=ASEA==='outono'?FXP.rampa.outono:FXP.rampa.folha;for(i=0;i<Math.round(18*fr);i++){var q=FXVE[i],s=Math.floor(tp/1000*FXP.acao)/FXP.acao,x=((q[0]+s*(.12+q[2]*.1))%1.2-.1)*VW,y=(q[1]*VH+Math.sin(s*2+q[2]*9)*18),f=Math.floor(tp/1000*FXP.cena+q[2]*9)%4;x=Math.round(x/u)*u;y=Math.round(y/u)*u;var FM=FXFO[f];for(var j=0;j<FM.length;j++)for(var c=0;c<FM[j].length;c++)if(FM[j][c]!=='.'){X.fillStyle=C[+FM[j][c]];X.fillRect(x+c*u,y+j*u,u,u)}}}
 if(/ geada/.test(k)){for(i=0;i<4;i++){X.fillStyle='rgba(215,238,255,'+[.5,.36,.22,.12][i]*fr+')';var m=i*u*4,w=u*4;X.fillRect(m,m,VW-m*2,w);X.fillRect(m,VH-m-w,VW-m*2,w);X.fillRect(m,m+w,w,VH-m*2-w*2);X.fillRect(VW-m-w,m+w,w,VH-m*2-w*2)}var fl=["...#...",".#.#.#.","..###..","#######","..###..",".#.#.#.","...#..."];[[.07,.2],[.9,.32],[.1,.76],[.86,.82]].forEach(function(p,n){var bx=Math.round(p[0]*VW/u)*u,by=Math.round(p[1]*VH/u)*u,br=Math.floor(tp/1000*FXP.cena/4+n)%4===0;X.fillStyle=br?'#ffffff':'#e4f6ff';fl.forEach(function(l,j){for(var c=0;c<7;c++)if(l[c]==='#')X.fillRect(bx+c*u,by+j*u,u,u)})})}};
var _cfPd=clFx;clFx=function(){var r=_cfPd.apply(this,arguments),e=$('fzClFx');if(e&&e.firstChild)e.innerHTML='';return r};
/* moedas: descem um pixel quando você compra, sobem quando ganha */
var FXMO2=null,_hnPd=hudNow;hudNow=function(){var r=_hnPd.apply(this,arguments),v=S.coins,b=$('fzCoins');if(b&&FXMO2!==null&&v<FXMO2){b.classList.remove('fz-gastou');void b.offsetWidth;b.classList.add('fz-gastou')}FXMO2=v;return r};
/* piso inicial da casa: tábuas deitadas, para não se confundir com o rodapé listrado da parede */
function fxPiso(){return mk(32,32,function(x){[18,30,24,17].forEach(function(e,j){var y=j*8;x.fillStyle=j%2?'#c4864b':'#c98a4e';x.fillRect(0,y,32,8);x.fillStyle='#d99c5e';x.fillRect(0,y,32,1);x.fillStyle='#b87a42';x.fillRect((e+6)%32,y+3,7,1);x.fillRect((e+17)%32,y+5,5,1);x.fillStyle='#9a6532';x.fillRect(0,y+7,32,1);x.fillRect(e,y,1,8)})})}
/* ================= PROPORÇÕES: uma régua só para o mundo (pessoa = 20 px, porta = altura de uma pessoa) ================= */
/* artes na escala certa: as chaves que já existem são trocadas, as que começam com v são só das obras da vila */
var PROPR={vmoinho0:[0,0,88,124],vmoinho1:[89,0,88,124],vmoinho2:[178,0,88,124],vmoinho3:[267,0,88,124],vmoinho4:[356,0,88,124],vmoinho5:[445,0,88,124],vagua:[0,125,30,115],vcoop:[31,125,116,96],x_b_coqueiro:[148,125,80,60],lux_truck:[229,125,96,57],dc163:[326,125,90,54],ci148:[417,125,32,48],mill0:[450,125,24,32],mill1:[475,125,24,32],mill2:[500,125,24,32],mill3:[0,241,24,32],x_b_churrasco:[25,241,26,24],x_b_bola:[52,241,16,16]},PROPIMG=new Image(),PROPC={};
function propAplica(){if(!PROPIMG.naturalWidth)return false;var falta=false;for(var k in PROPR){var c=PROPC[k];if(!c){var r=PROPR[k];c=PROPC[k]=(function(r){return mk(r[2],r[3],function(x){x.drawImage(PROPIMG,r[0],r[1],r[2],r[3],0,0,r[2],r[3])})})(r)}
  var T=k==='lux_truck'?SP:A;if(k.charAt(0)!=='v'&&!T[k]){falta=true;continue}if(T[k]!==c){T[k]=c;if(SP[k]&&T!==SP)SP[k]=c;delete ICON[k];CGIC={}}}
 return!falta&&AOK&&XOK}
/* os pacotes de arte chegam em ordem diferente a cada visita: repete até todos estarem no lugar */
function propTenta(n){var ok=false;try{ok=propAplica()}catch(e){}if(!ok&&n<120)setTimeout(function(){propTenta(n+1)},n<20?150:1000);}
PROPIMG.onload=function(){propTenta(0)};PROPIMG.src=asrc('/assets/img/fz/ui/proporcao.png?v=1');
/* obras da vila: arte nova e espaço entre elas para nada ficar em cima do vizinho. b = largura da base, para a colisão e o toque */
var OBVP={agua:{x:904,sp:function(){return A.vagua||A.dc173}},parque:{x:976},entrega:{x:1058},moinho:{x:1147,b:56,sp:function(t){return A['vmoinho'+(Math.floor(t/150)%6)]||A.mill0}},praca:{x:1214},coop:{x:1296,sp:function(){return A.vcoop||xa('estabulo')}}};
OBV.forEach(function(o){var p=OBVP[o.k];if(!p)return;o.x=p.x;if(p.sp)o.sp=p.sp});
var _olProp=obvLarg;obvLarg=function(o){var p=OBVP[o.k];return p&&p.b&&obvOk(o.k)?p.b:_olProp(o)};
/* ================= RETRATO DO PEIXE PESCADO: cada espécie com o seu desenho e a sua característica real ================= */
/* nome científico, tamanho máximo, fundo, característica */
var PXR={p_carpa:['Cyprinus carpio','1,2 m','lago','Escamas grandes com brilho dourado e dois pares de barbilhões na boca.'],
 p_perca:['Perca fluviatilis','60 cm','lago','De cinco a oito faixas escuras no corpo e nadadeiras vermelhas.'],
 p_bagre:['Rhamdia quelen','61 cm','lago','Não tem escamas. Os barbilhões compridos ajudam a achar comida.'],
 p_truta:['Oncorhynchus mykiss','1,2 m','lago','Faixa rosada do lado e pintas pretas até na cauda.'],
 p_robalo:['Centropomus undecimalis','1,4 m','lago','Uma linha preta atravessa o corpo todo até a cauda.'],
 p_lucio:['Esox lucius','1,5 m','lago','Focinho achatado e manchas claras no corpo verde.'],
 p_dourado:['Salminus brasiliensis','1 m','lago','Corpo cor de ouro e uma faixa preta no meio da cauda.'],
 p_esturjao:['Huso huso','7,2 m','lago','Fileiras de placas de osso nas costas e dos lados.'],
 p_peixeouro:['Carassius auratus','48 cm','lago','Parente da carpa, mas sem barbilhões. Vive mais de 10 anos.'],
 m_sardine:['Sardinella brasiliensis','27 cm','mar','Costas verde-azuladas e barriga prateada. Vive em cardume.'],
 m_anchovy:['Engraulis encrasicolus','21 cm','mar','A boca é tão comprida que termina atrás do olho.'],
 m_herring:['Clupea harengus','45 cm','mar','Costas azuis e escamas grandes, que soltam com facilidade.'],
 m_goby:['Bathygobius soporator','15 cm','mar','Olhos e bochechas grandes, e cor de pedra para se esconder.'],
 m_bream:['Diplodus sargus','45 cm','mar','Listras escuras no corpo e uma mancha preta antes da cauda.'],
 m_flounder:['Paralichthys brasiliensis','1 m','mar','Peixe achatado: os dois olhos ficam do lado esquerdo.'],
 m_red_mullet:['Mullus surmuletus','40 cm','mar','Dois barbilhões no queixo e a primeira nadadeira listrada.'],
 m_clownfish:['Amphiprion ocellaris','11 cm','recife','Três faixas brancas com borda preta. Mora nas anêmonas.'],
 m_halibut:['Hippoglossus hippoglossus','4,7 m','mar','Gigante achatado: os dois olhos ficam do lado direito.'],
 m_albacore:['Thunnus alalunga','1,4 m','mar','A nadadeira do peito chega a quase um terço do corpo.'],
 m_red_snapper:['Lutjanus purpureus','1 m','mar','Costas vermelhas, barriga rosada e olhos grandes.'],
 m_crimson_snapper:['Pagrus pagrus','91 cm','mar','Rosa prateado, com pintinhas azuis nas costas.'],
 m_lingcod:['Mycteroperca bonaci','1,5 m','mar','Manchas escuras nas costas e pintas cor de bronze na cabeça.'],
 m_salmon:['Salmo salar','1,6 m','mar','Pintas pretas nas costas. Nasce no rio e cresce no mar.'],
 m_lionfish:['Pterois volitans','47 cm','recife','Treze espinhos com veneno nas costas. Lindo, mas não encoste!'],
 m_regal_blue_tang:['Paracanthurus hepatus','31 cm','recife','Azul vivo, cauda amarela e um espinho afiado de cada lado dela.'],
 m_tuna:['Thunnus thynnus','4,6 m','mar','Corpo de torpedo e nadadeirinhas amarelas perto da cauda.'],
 m_anglerfish:['Melanocetus johnsonii','15 cm','abismo','A isca na cabeça brilha no escuro para atrair a comida.'],
 m_devil_fish:['Scorpaenopsis diabolus','30 cm','recife','Parece uma pedra. Tem doze espinhos com veneno nas costas.'],
 m_blobfish:['Psychrolutes marcidus','30 cm','abismo','Corpo mole como gelatina. Vive no fundo, quase sem luz.'],
 m_glacier_fish:['Chaenocephalus aceratus','72 cm','gelo','Sem escamas e com o sangue transparente. Vive no mar gelado.']};
PXR.glacial=PXR.m_glacier_fish;
function pxrUrl(n){return asrc('/assets/img/fz/peixes/'+n+'.png?v=1')}
function pxrArq(k){return k==='glacial'?'m_glacier_fish':k}
/* baixa só o peixe que mordeu, enquanto o jogador puxa a rede */
function pxrPre(k){var d=PXR[k];if(!d)return;[pxrArq(k),'fundo_'+d[2]].forEach(function(n){var i=new Image();i.src=pxrUrl(n)})}
var PXRF=[];
function pxrEl(){var o=$('fzPeixe');if(o)return o;o=document.createElement('div');o.id='fzPeixe';o.className='fz-ov fz-pxr';
 o.innerHTML='<div class="fz-card center"><h2></h2><div class="fz-pxf"><img class="fz-pxi" alt=""><i></i><i></i><i></i></div><div class="fz-pxt"><p class="fz-pxs"></p><p class="fz-pxc"></p><p class="fz-pxv"></p><button class="btn lar" type="button">Guardar</button></div></div>';root.appendChild(o);
 /* o dedo ainda está na tela quando a rede enche: só fecha com um toque novo, depois de um instante */
 o.addEventListener('click',function(){if(Date.now()-(o._t||0)>450)pxrFecha()});
 addEventListener('keydown',function(e){if(o.classList.contains('on')&&!e.repeat&&(e.key==='Enter'||e.key==='Escape'||e.key===' ')){e.preventDefault();e.stopImmediatePropagation();if(Date.now()-o._t>450)pxrFecha()}},true);
 return o}
function pxrFecha(){var o=$('fzPeixe');if(o)o.classList.remove('on');if(PXRF.length)setTimeout(pxrTenta,250)}
/* espera a animação do peixe saindo da água e qualquer outra janela (como a de subir de nível) */
function pxrTenta(){if(!PXRF.length)return;if(Date.now()-PXRF[0].t>20000){PXRF.shift();return pxrTenta()}
 if(REEL||VIAG||root.querySelector('.fz-ov.on')){setTimeout(pxrTenta,300);return}
 var f=PXRF.shift(),d=PXR[f.k],it=ITEMS[f.k],o=pxrEl(),im=o.querySelector('.fz-pxi');
 o.querySelector('h2').textContent=it.n;im.src=pxrUrl(pxrArq(f.k));im.alt=it.n;var q=o.querySelector('.fz-pxf');q.style.backgroundImage='url('+pxrUrl('fundo_'+d[2])+')';
 o.querySelector('.fz-pxs').textContent=d[0]+' · até '+d[1];o.querySelector('.fz-pxc').textContent=d[3];
 o.querySelector('.fz-pxv').textContent=(f.q>1?'Pesca perfeita: vieram '+f.q+'! ':'')+'Vale '+Math.round(it.p)+' moedas'+(f.q>1?' cada.':'.');
 o._t=Date.now();o.classList.add('on')}
function pxrMostra(k,q){if(!PXR[k]||!ITEMS[k])return;PXRF.push({k:k,q:q||1,t:Date.now()});setTimeout(pxrTenta,850)}
/* o retrato já diz o nome: o aviso repetido não aparece */
function pxrSemAviso(f){var t=toast;toast=function(m){if(typeof m==='string'&&/^(Você pescou:|🎣 Pegou uma|❄️ Uau! Um peixe)/.test(m))return;return t.apply(this,arguments)};try{return f()}finally{toast=t}}
var _fcPxr=fishCatch;fishCatch=function(k,perf){var a=this,b=arguments;if(!PXR[k])return _fcPxr.apply(a,b);var r=pxrSemAviso(function(){return _fcPxr.apply(a,b)});pxrMostra(k,perf?2:1);return r};
var _rsPxr=reelStart;reelStart=function(k){pxrPre(k);return _rsPxr.apply(this,arguments)};
var _stPxr=serraTap;serraTap=function(){var a=this,b=arguments,P=XS&&XS.pesca;if(!P||P.st!=='fisgou')return _stPxr.apply(a,b);var n={},ks=['glacial','p_truta'];ks.forEach(function(k){n[k]=S.inv[k]||0});var r=pxrSemAviso(function(){return _stPxr.apply(a,b)});ks.forEach(function(k){if((S.inv[k]||0)>n[k]){pxrPre(k);pxrMostra(k,1)}});return r};

/* caixote não vai para outras cenas */
var _xeC=xEnter;xEnter=function(k,a){if(S.carry!=null)cxDrop('Você deixou o caixote ao lado da horta antes de sair.');_xeC(k,a)};
/* velocidade: a pé é devagar; bicicleta e cavalo fazem diferença */
function SPD(){return .85*(S&&S.carry!=null?.9:1)}
/* câmera presa no personagem; arrastar solta; tocar para andar prende de novo */
var FOLLOW=true;function camFollow(dt){if(!FOLLOW||pinch||(drag&&drag.moved&&!drag.paint)||(MODE==='place'))return;var tx=F.x-VW/cam.z/2,ty=F.y-10-VH/cam.z/2,k=Math.min(1,dt*6);cam.x+=(tx-cam.x)*k;cam.y+=(ty-cam.y)*k;clampCam()}
var _teC=tipEnd;tipEnd=function(){_teC();FOLLOW=true};var _coC=centerOn;centerOn=function(wx,wy){_coC(wx,wy);FOLLOW=Math.hypot(wx-F.x,wy-F.y)<80};
/* mercadinho 24h na vila */
if(CID&&!CID.bld.some(function(b){return b.id==='merc'}))CID.bld.push({id:'merc',r:[33,13,3,2],porta:[34,15],n:'Mercadinho 24h',px:[528,192,48,48]});
var _cdM=cidDraw;cidDraw=function(objs,t,at){_cdM(objs,t,at);if(typeof MOR!=='undefined'&&MOR)return;objs.push({b:15*TS,f:function(){var im=xa('b_tenda2');if(im)X.drawImage(im,33*TS,15*TS-im.height);cxDrawOne({paodequeijo:12},33*TS+8,14*TS-2);cxDrawOne({cenoura:6},33*TS+24,14*TS-2);var cf=xa('cx_t'),cv_=xa('cx_v');if(cf){X.drawImage(cf,32*TS+2,14*TS);X.drawImage(cf,36*TS-2,14*TS)}if(cv_)X.drawImage(cv_,36*TS-2,13*TS+4)}})};
var _clM=cidLoja;cidLoja=function(id){if(id==='merc'){LOJA='merc';openPanel('cidloja');return}_clM(id)};
var MERCF=['paodequeijo','suco','bolo','leite'];
var _rcM=renderCidLoja;renderCidLoja=function(){if(LOJA!=='merc'){_rcM();return}var T=$('fzPTitle'),h='';T.textContent='Mercadinho 24h';
 h='<p class="fz-p">Aberto <b>dia e noite</b>, com o básico para não parar a roça. Os preços são um pouco maiores que no Hortifruti.</p><p class="fz-p"><b>Sementes básicas</b></p><ul class="fz-list">';
 Object.keys(CROPS).filter(function(k){return CROPS[k].lv<=4}).forEach(function(k){var c=CROPS[k],pr=Math.ceil(c.seed*1.4),l=c.lv>S.lv;h+=line(ic('r_'+k),c.n+(S.seeds[k]?' · tem '+S.seeds[k]:''),l?'Libera no nível '+c.lv:'Semente: '+pr+' · cresce em '+fmt(c.t),l?'<em>Nível '+c.lv+'</em>':'<span class="fz-bb">'+buyBtn('data-a="mseed" data-k="'+k+'" data-q="1"',1,pr)+buyBtn('data-a="mseed" data-k="'+k+'" data-q="5"',5,pr*5)+'</span>')});
 var ap=Math.ceil(ADC*1.4);h+=line(adSp().toDataURL(),'Adubo · tem '+(S.adubo||0),'Cada um custa '+ap+' moedas.',buyBtn('data-a="madubo"',1,ap))+'</ul><p class="fz-p"><b>Lanchinho</b> (energia)</p><ul class="fz-list">';
 MERCF.forEach(function(k){if(!ITEMS[k])return;var pr=Math.ceil(ITEMS[k].p*1.5);h+=line(ic(k),ITEMS[k].n+(S.inv[k]?' · tem '+S.inv[k]:''),EAT[k]?'Comer dá +'+EAT[k]+' de energia':'',buyBtn('data-a="mfood" data-k="'+k+'" data-p="'+pr+'"',1,pr))});h+='</ul>';
 $('fzBody').innerHTML=h;$('fzPCoins').textContent=fmtMoeda(S.coins);$('fzBody').querySelectorAll('[data-a]').forEach(function(b){b.onclick=function(){doAction(b.dataset)}})};
var _vaM=vidaAct;vidaAct=function(d){
 if(d.a==='mseed'){var c=CROPS[d.k],q=+d.q,pr=Math.ceil(c.seed*1.4)*q;if(S.coins<pr){toast('Faltam moedas.');return true}S.coins-=pr;S.seeds[d.k]=(S.seeds[d.k]||0)+q;seed=d.k;SFX.coin();tutDone('compra');renderSeeds();save();hud();renderPanel();return true}
 if(d.a==='madubo'){var ap=Math.ceil(ADC*1.4);if(S.coins<ap){toast('Faltam moedas.');return true}S.coins-=ap;S.adubo=(S.adubo||0)+1;SFX.coin();save();hud();renderPanel();return true}
 if(d.a==='mfood'){var p=+d.p;if(S.coins<p){toast('Faltam moedas.');return true}S.coins-=p;add(d.k,1);SFX.coin();save();hud();renderPanel();return true}
 if(d.a==='cxbuy'){var pc=cxPreco();if(cxN()>=CXMAX||S.coins<pc)return true;S.coins-=pc;S.cxN=cxN()+1;cxList();SFX.up();save();hud();renderPanel();toast('Caixote novo ao lado da horta!');return true}
 return _vaM(d)};
function cxPreco(){return 200*(cxN()-2)}

/* ================= ANIMAIS COMEM DA HORTA + CRIA DE FILHOTES ================= */
var ANCOME={galinha:['milho','trigo'],pato:['trigo','milho'],ovelha:['repolho','cenoura'],vaca:['trigo','milho'],cabra:['repolho','beterraba'],porco:['cenoura','batata','abobora']};
function anPorcoes(crop,k){return Math.max(1,Math.floor(ITEMS[crop].p/ANIMALS[k].feed))}
function anComida(k){var L=ANCOME[k]||[];for(var i=0;i<L.length;i++)if((S.inv[L[i]]||0)>0)return L[i];return L[0]}
function anComidaIc(k){var c=anComida(k);return c&&ITEMS[c]?ITEMS[c].ic:'feed'}
function anNomes(k){return(ANCOME[k]||[]).map(function(c){return ITEMS[c].n.toLowerCase()}).join(' ou ')}
/* comedouro de cada cercado guarda porções; uma colheita vira várias refeições */
function anCocho(k){S.cocho=S.cocho||{};return S.cocho[k]||0}
function anEncher(k){var L=ANCOME[k]||[];for(var i=0;i<L.length;i++){var c=L[i];if((S.inv[c]||0)>0){S.inv[c]--;S.cocho=S.cocho||{};var p=anPorcoes(c,k);S.cocho[k]=(S.cocho[k]||0)+p;return{c:c,p:p}}}return null}
function anDarComida(a,quiet){var D=ANIMALS[a.k];if(anCocho(a.k)<1){var e=anEncher(a.k);if(!e)return false;if(!quiet)float(a.x,a.y-26,ITEMS[e.c].ic,'+'+e.p+' porções')}S.cocho[a.k]--;a.r=now()+D.t*1000;mprog('alimentar');return true}
function anRacao(a){var D=ANIMALS[a.k],pr=D.feed*2;if(S.coins<pr)return false;S.coins-=pr;a.r=now()+D.t*1000;mprog('alimentar');return true}
/* filhotes */
function anCresce(k){return ANIMALS[k].t*20*1000}
function anBabyLeft(a){return Math.max(0,a.bb+anCresce(a.k)-now())}
var _aiB=animIm;animIm=function(a,fr,mv){if(a.bb){var sm=a.k==='galinha'||a.k==='pato';if(sm&&now()-a.bb<anCresce(a.k)*.08)return xa('bb_ovo'+Math.min(3,Math.floor((now()-a.bb)/(anCresce(a.k)*.02))));return xa('bb_'+a.k+'_'+(mv?'w':'i')+(fr%4))}return _aiB(a,fr,mv)};
/* filhotes raros também com a cor da raridade (o ovo continua branco) */
var _aiRarB=animIm;animIm=function(a,fr,mv){var im=_aiRarB.apply(this,arguments);if(im&&a&&a.bb&&a.ra>0&&!(now()-a.bb<anCresce(a.k)*.08&&(a.k==='galinha'||a.k==='pato')))return rarIm(im,a.ra,1);return im};
var _asB=animStatus;animStatus=function(a){if(a.bb)return['filhote','Filhote · vira adulto em '+fmt(anBabyLeft(a)/1000)];var s=_asB(a);if(s[0]==='fome')s[1]='Com fome · come '+anNomes(a.k);return s};
var _atB=animalTap;animalTap=function(a){var D=ANIMALS[a.k];
 if(a.bb){toast((a.n||'Filhote de '+D.n.toLowerCase())+': vira adulto em '+fmt(anBabyLeft(a)/1000)+'.');for(var i=0;i<3;i++)parts.push({x:a.x,y:a.y-12,vx:(Math.random()-.5)*30,vy:-30-Math.random()*20,c:'#f7a8c8',a:.8});return}
 if(!a.r){if(anDarComida(a)){SFX.plant();hud();save();return}
  if(anRacao(a)){SFX.plant();float(a.x,a.y-8,null,'-'+D.feed*2+' ração');toast('Sem '+anNomes(a.k)+' no Armazém: comprou ração por '+D.feed*2+' moedas. Plantar sai mais barato!',3600);hud();save();return}
  toast(D.n+' quer '+anNomes(a.k)+'. Plante na horta ou junte moedas para ração.',3200);return}
 _atB(a)};
function anGrowTick(){var t=now(),mud=false;S.animals.forEach(function(a){if(a.bb&&t>=a.bb+anCresce(a.k)){delete a.bb;mud=true;toast('Seu filhote de '+ANIMALS[a.k].n.toLowerCase()+' cresceu! Agora já dá '+ITEMS[ANIMALS[a.k].out].n.toLowerCase()+'.',3500)}});if(mud)save()}
var _wdB=wander,_wdT=0;wander=function(dt){_wdB(dt);_wdT+=dt;if(_wdT>2){_wdT=0;anGrowTick()}};
function anPodeCruzar(k){var L=S.animals.filter(function(a){return a.k===k}),ad=L.filter(function(a){return!a.bb});var cd=(S.criaT||{})[k]||0;
 if(ad.length<2)return'Precisa de 2 adultos para ter filhote.';if(L.length>=penMax(k))return'Cercado cheio. Melhore a casa para ter mais espaço.';if(now()<cd)return'O casal está descansando. Nova cria em '+fmt((cd-now())/1000)+'.';
 if(ad.filter(function(a){return a.r}).length<2)return'Alimente 2 adultos primeiro: bicho feliz é bicho que cria.';return''}
function anCruzar(k){var msg=anPodeCruzar(k);if(msg){toast(msg,3200);return}var D=ANIMALS[k],ad=S.animals.filter(function(a){return a.k===k&&!a.bb}),pai=ad[rnd(0,ad.length-1)],sp=freeSpot(k);
 S.animals.push({k:k,x:sp.x,y:sp.y,v:pai.v||0,bb:now(),ph:Math.random(),n:''});S.criaT=S.criaT||{};S.criaT[k]=now()+D.t*10*1000;SFX.up();
 toast((k==='galinha'||k==='pato'?'Um ovo está chocando no '+PENS[k].n.toLowerCase()+'!':'Nasceu um filhote de '+D.n.toLowerCase()+'!')+' Vira adulto em '+fmt(anCresce(k)/1000)+'.',4000);gain(D.xp*3,0,sp.x,sp.y-10);save();renderPanel();hud()}
/* painel do cercado: comedouro e cria */
var _rpB=renderPen;renderPen=function(){var h=_rpB(),k=curPen;if(penState(k)!=='ok')return h;var D=ANIMALS[k],c=anComida(k),tem=(ANCOME[k]||[]).reduce(function(a,q){return a+(S.inv[q]||0)},0),msg=anPodeCruzar(k);
 var top='<div class="fz-hc ok" style="margin-bottom:10px"><b><img src="'+ic(c)+'" alt="" style="width:16px;vertical-align:-3px;image-rendering:pixelated"> Comedouro: '+anCocho(k)+' porções</b><p>'+D.n+' come <span style="font-weight:700">'+anNomes(k)+'</span> da horta. Cada '+ITEMS[c].n.toLowerCase()+' rende '+anPorcoes(c,k)+' refeições. No Armazém: '+tem+'. Sem comida da horta, a ração comprada custa '+D.feed*2+' moedas.</p></div>';
 var cria='<div class="fz-hc'+(msg?'':' ok')+'" style="margin-top:10px"><b>💞 Cria de filhotes</b><p>'+(msg||'O casal está pronto! O filhote nasce agora e vira adulto em '+fmt(anCresce(k)/1000)+'.')+'</p><button class="fz-btn sm" data-a="ancria" style="margin-top:6px" '+(msg?'disabled':'')+'>Ter um filhote</button></div>';
 return top+h+cria};
var _vaB=vidaAct;vidaAct=function(d){
 if(d.a==='ancria'){anCruzar(curPen);return true}
 if(d.a==='anfeed'){var af=S.animals[+d.i];if(af&&!af.r&&!af.bb){if(!anDarComida(af,true)&&!anRacao(af)){toast('Sem comida da horta e sem moedas para ração.');return true}SFX.plant()}save();renderPanel();hud();return true}
 if(d.a==='penfeed'){var n=0,f=0;S.animals.forEach(function(x){if(x.k===curPen&&!x.r&&!x.bb){if(anDarComida(x,true)||anRacao(x))n++;else f++}});if(n)SFX.plant();if(f)toast(f+' ficaram com fome: falta comida da horta ou moedas.');save();renderPanel();hud();return true}
 return _vaB(d)};
/* comedouro automático usa a comida da horta primeiro */
var _atkB=autoTick;autoTick=function(t){var A_=S.auto||{};if(A_.com)S.animals.forEach(function(a){if(!a.r&&!a.bb)anDarComida(a,true)});_atkB(t)};
/* ================= LUZES DA VILA À NOITE ================= */
var XBGN=new Image();if(FZ_M&&FZ_M.bgCidadeN)XBGN.src=FZ_M.bgCidadeN;
var LUZSP=mk(64,64,function(x){var g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.45,'rgba(0,0,0,.75)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
var FFSP=mk(32,32,function(x){var g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(220,255,120,.7)');g.addColorStop(1,'rgba(180,255,80,0)');x.fillStyle=g;x.fillRect(0,0,32,32)});
var GLOWSP=mk(64,64,function(x){var g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,200,110,.9)');g.addColorStop(.4,'rgba(255,160,70,.35)');g.addColorStop(1,'rgba(255,140,60,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
LUZSP=fxLuz(96,'#000000',function(r){return r<.4?1:(1-r)/.6});GLOWSP=fxLuz(64,'#ffb45a',function(r){return(1-r)*(1-r)*.95});FFSP=fxLuz(10,'#d2ff78',function(r){return(1-r)*.9});
var LB=null;
function cidEscuro(){var h=gHr();if(h>=6.5&&h<17.5)return 0;if(h>=17.5&&h<19.5)return(h-17.5)/2*.74;if(h>=5&&h<6.5)return(6.5-h)/1.5*.74;return .74}
function cidLuz(t){var a=cidEscuro();if(a<=0.01)return;var W=Math.ceil(cv.width/2),H=Math.ceil(cv.height/2);if(!LB||LB.width!==W||LB.height!==H)LB=mk(W,H,function(){});var L=LB.getContext('2d'),k=cam.z*DPR/2;
 L.globalCompositeOperation='source-over';L.clearRect(0,0,W,H);L.fillStyle='rgba(10,14,48,'+a+')';L.fillRect(0,0,W,H);L.globalCompositeOperation='destination-out';
 var lz=(CID.luzes||[]).concat([[34.5*TS,13.5*TS,44],[F.x,F.y-8,34]]),fl=1+Math.sin(t/160)*.03;
 lz.forEach(function(l){var r=l[2]*k*fl,sx=(l[0]-cam.x)*k,sy=(l[1]-cam.y)*k;if(sx<-r||sy<-r||sx>W+r||sy>H+r)return;L.drawImage(LUZSP,sx-r,sy-r,r*2,r*2)});
 X.setTransform(1,0,0,1,0,0);X.drawImage(LB,0,0,cv.width,cv.height);
 var z=cam.z*DPR;X.setTransform(z,0,0,z,-Math.round(cam.x*z),-Math.round(cam.y*z));
 X.globalCompositeOperation='lighter';X.globalAlpha=Math.min(1,a/.74)*.6;(CID.postes||[]).forEach(function(p){var gx=p[0]*TS+8,gy=p[1]*TS-18;if(gx<cam.x-40||gx>cam.x+VW/cam.z+40||gy<cam.y-40||gy>cam.y+VH/cam.z+40)return;X.drawImage(GLOWSP,gx-22,gy-22,44,44)});
 X.globalCompositeOperation='source-over';X.globalAlpha=1}

/* desempenho: baixa a resolução se o aparelho estiver sofrendo, e sobe de novo se sobrar fôlego */
function viagemOn(){return typeof VIAG!=='undefined'&&!!VIAG}
var QDESC=0;function qualidade(ms,dt){if(!GVIS||document.hidden||QDESC>=2)return;PEMA=PEMA*.95+ms*.05;if(PEMA>18){PSLOW+=dt}else PSLOW=Math.max(0,PSLOW-dt*2);if(PSLOW>4){QDESC++;QDPR=QDESC===1?1.5:1.25;PSLOW=0;PEMA=8;resize()}return;var dev=window.devicePixelRatio||1;
 if(PEMA>16||dt>.06){PSLOW+=dt;PFAST=0}else if(PEMA<5){PFAST+=dt;PSLOW=0}else{PSLOW=Math.max(0,PSLOW-dt);PFAST=0}
 if(PSLOW>2.5&&QDPR>1){QDPR=QDPR>1.5?1.5:1;PSLOW=0;PEMA=6;resize()}
 else if(PFAST>20&&QDPR<2&&dev>QDPR){QDPR=QDPR<1.5?1.5:2;PFAST=0;resize()}}
var KXY={};function kxy(k){return KXY[k]||(KXY[k]=k.split(',').map(Number))}
var _vtH=vidaTap;vidaTap=function(w){if(SCENE==='fora'&&tool!=='mao'&&inFieldAll(Math.floor(w.x/TS),Math.floor(w.y/TS)))return false;return _vtH(w)};
/* ================= IR PARA: o fazendeiro vai sozinho até o lugar escolhido ================= */
function irLugares(){var L=[],sz=fieldSize(),hp=housePos(),st=function(c){return STATIC.filter(function(o){return o.c===c})[0]};
 L.push(['🌱','Horta',FIELD.x+Math.floor(sz[0]/2),FIELD.y+sz[1]]);
 var c0=cxSl(0);L.push(['🧺','Caixotes',c0[0],c0[1]+1]);
 L.push(['⛺','Feira da fazenda',FEIRA.x+1,FEIRA.y+1]);
 L.push(['🏠','Casa',hp[0]+1,hp[1]+2]);
 var sl=st('silo');if(sl)L.push(['📦','Armazém',Math.floor((sl.x+sl.w/2)/TS),Math.floor((sl.y+sl.h)/TS)]);
 var bd=st('board');if(bd)L.push(['📋','Pedidos',Math.floor((bd.x+bd.w/2)/TS),Math.floor((bd.y+bd.h)/TS)]);
 Object.keys(PENS).forEach(function(k){if(penState(k)!=='ok')return;var P=PENS[k];L.push(['🐾',P.n||'Cercado',P.x+Math.floor(P.w/2),P.y+P.h+1])});
 L.push(['⛏','Mina',PONTE.x,PONTE.y0]);
 L.push(['🎣','Lago',POND.x+Math.floor((POND.w||4)/2),POND.y+(POND.h||3)+1]);

 L.push(['🚌','Estação (vila e praia)',66,13,function(){estacao()}]);
 return L}
function irPara(i){var l=irLugares()[i];if(!l)return;irFecha();if(DORME||F.swim){toast('Levante primeiro para poder andar.');return}F.q=[];F.t=null;QEND=null;FOLLOW=true;enqueue(l[2],l[3],l[4]||null);float(F.x,F.y-30,null,'Indo para: '+l[1]);beep(620,.04)}
function irFecha(){var p=$('fzGoP');if(p)p.style.display='none'}
function irBtn(){var b=$('fzGoB');if(!b){b=document.createElement('button');b.id='fzGoB';b.className='fz-gob';b.innerHTML='🧭 Ir para';root.appendChild(b);
  var p=document.createElement('div');p.id='fzGoP';p.className='fz-gop';root.appendChild(p);
  b.onclick=function(){var vis=p.style.display==='grid';if(vis){irFecha();return}p.innerHTML=irLugares().map(function(l,i){return'<button data-i="'+i+'"><span>'+l[0]+'</span>'+esc(l[1])+'</button>'}).join('');p.style.display='grid'};
  p.addEventListener('click',function(e){var x=e.target.closest('[data-i]');if(x)irPara(+x.dataset.i)})}
 var mostra=SCENE==='fora'&&!VISIT&&!MODE;b.style.display=mostra?'':'none';if(!mostra)irFecha()}
var _hdG=hudNow;hudNow=function(){_hdG();irBtn()};

function chuvaI(t){if(!(S.rain>t))return 0;var ini=S.rainIni||(S.rain-300000);return Math.max(0,Math.min(1,(t-ini)/25000,(S.rain-t)/20000))}
function chuvaNuvem(t){if(S.rain>t)return 0;var n=S.rainNext||0;if(n>t&&n-t<25000)return 1-(n-t)/25000;return 0}
/* ---------- montarias ---------- */
var MONT=null;function montMul(){return MONT==='cavalo'?1.9:MONT==='bici'?1.5:1}
function montar(k){if(SCENE==='casa'||SCENE==='mina'){toast('Aqui não dá para montar.');return}if(F.swim){toast('Saia da água primeiro.');return}MONT=MONT===k?null:k;closePanel();toast(MONT?(k==='cavalo'?'Montou no cavalo!':'Subiu na bicicleta!'):'Desmontou.');montBtn()}
function montBtn(){var b=$('fzMontB'),M=S.mont||{};if(!b){b=document.createElement('button');b.id='fzMontB';b.className='fz-montb';root.appendChild(b);b.onclick=function(){var M=S.mont||{};montar(M.cavalo?'cavalo':'bici')}}var tem=M.cavalo||M.bici;b.style.display=tem&&SCENE!=='casa'&&SCENE!=='mina'?'':'none';b.textContent=MONT?'Desmontar':(M.cavalo?'🐴 Montar':'🚲 Pedalar')}
function montDraw(at,t,x,y,dir,flip,moving){if(!MONT)return 0;var d=dir==='down'?'s':dir==='up'?'n':'e';if(MONT==='cavalo'){var im=moving?xa('cav_'+d+(Math.floor(t/90)%6)):xa('cav_i'+({s:0,n:2,e:4}[d]+Math.floor(t/400)%2));if(im)at(im,x,y+10,d==='e'?flip:false);return 9}var bi=moving?xa('bic'+({s:0,n:8,e:16}[d]+Math.floor(t/85)%8)):xa('biq'+({s:0,n:4,e:8}[d]+Math.floor(t/320)%4));if(bi)at(bi,x,y+7,flip);return 0}
/* ---------- nadar só nos lagos ---------- */
function lagoAgua(x,y){var P=POND;if(x>=P.x&&x<P.x+P.w&&y>=P.y&&y<P.y+P.h&&terr(x,y)==='w')return true;var L=PENS.pato&&PENS.pato.water;return!!(L&&penState('pato')==='ok'&&x>=L.x&&x<L.x+L.w&&y>=L.y&&y<L.y+L.h)}
function ehPonte(x,y){return x>=PONTE.x&&x<PONTE.x+2&&y>=PONTE.y0&&y<=PONTE.y1}
var _blk1=blocked;blocked=function(x,y){if(SCENE==='fora'&&!F.swim&&ehPonte(x,y))return false;if(F.swim&&SCENE==='fora')return!lagoAgua(x,y);return _blk1(x,y)};
var NADO=0;function nadoStep(dt){if(!F.swim)return;NADO+=dt;if(NADO>=4){NADO=0;S.en.v=Math.min(enMax(),enNow()+1)}}
function nadoTap(tx,ty){if(SCENE!=='fora')return false;if(F.swim){if(lagoAgua(tx,ty)){enqueue(tx,ty,null,8,10);return true}var best=null,bd=1e9;[[0,1],[1,0],[-1,0],[0,-1]].forEach(function(o){var wx=tx+o[0],wy=ty+o[1];if(lagoAgua(wx,wy)){var d=Math.abs(wx*16-F.x)+Math.abs(wy*16-F.y);if(d<bd){bd=d;best=[wx,wy]}}});if(best){enqueue(best[0],best[1],function(){F.swim=false;F.x=tx*TS+8;F.y=ty*TS+12;F.q=[];toast('Saiu da água. Que refrescante!')},8,10)}else toast('Nade até a margem para sair.');return true}
 if(lagoAgua(tx,ty)&&tool!=='vara'){var sf=standFor(tx,ty);if(!sf)return false;enqueue(sf.x,sf.y,function(){if(MONT){MONT=null;montBtn()}F.swim=true;var dx={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]}[sf.d];F.x=(sf.x+dx[0])*TS+8;F.y=(sf.y+dx[1])*TS+12;F.q=[];toast('Nadando! Recupera um pouquinho de energia. Toque na margem para sair.',3500);diaReg('nadar')},8,10);return true}return false}
/* ---------- cama: deitar para descansar ---------- */
var CAMAS={ci0:1,ci1:1,ci3:1,ci4:1,ci5:1,ci12:1,ci13:1,ci15:1,ci16:1},DORME=null;
function camaTap(pp){enqueue(pp.x,Math.min(MH-1,pp.y+1),function(){DORME={x:(pp.x+(CATK[pp.k].fw||1)/2)*TS,y:pp.y*TS+10,t:0,pp:pp,dk:0};F.q=[];S.dorme={i:PL().indexOf(pp),t:Date.now()};save();toast('Deitou para descansar. Recupera energia devagar. Toque na tela para levantar.',3500)},8,6)}
function dormeStep(dt){if(!DORME)return;if(SCENE!=='casa'||VISIT){DORME=null;delete S.dorme;return}DORME.dk=Math.min(1,(DORME.dk||0)+dt/1.4);DORME.t+=dt;if(DORME.t>=3){DORME.t=0;S.en.v=Math.min(enMax(),enNow()+1);if(S.dorme)S.dorme.t=Date.now()}}
function dormeEscuro(t){if(!DORME||SCENE!=='casa')return;var k=DORME.dk||0;X.fillStyle='rgba(6,8,26,'+(.8*k).toFixed(3)+')';X.fillRect(-400,-400,WW+800,WH+800);if(k>.5&&DORME.pp){var bw=(CATK[DORME.pp.k].fw||1)*TS,bx=DORME.pp.x*TS+bw/2,by=DORME.pp.y*TS;X.globalAlpha=Math.min(1,(k-.5)*2)*(.55+.45*Math.sin(t/700));X.fillStyle='#dfe6ff';X.font='bold 7px sans-serif';X.fillText('z',bx+6,by-4-((t/90)%8));X.fillText('Z',bx+11,by-12-((t/110)%8));X.globalAlpha=1}}
function dormeRestaura(){if(!S||!S.dorme||VISIT)return;var d=S.dorme;enterHouse();var pp=PL()[d.i];if(!pp||!CAMAS[pp.k]){delete S.dorme;return}var ganho=Math.max(0,Math.floor((Date.now()-(d.t||Date.now()))/3000)),antes=enNow();S.en.v=Math.min(enMax(),antes+ganho);var rec=Math.round(S.en.v-antes);d.t=Date.now();F.x=(pp.x+.5)*TS;F.y=Math.min(MH-1,pp.y+1)*TS+8;F.q=[];F.t=null;DORME={x:(pp.x+(CATK[pp.k].fw||1)/2)*TS,y:pp.y*TS+10,t:0,pp:pp,dk:1};hud();toast(rec>0?'Você dormiu e recuperou '+rec+' de energia. Toque na tela para levantar.':'Você continua deitado descansando. Toque na tela para levantar.',4200)}
var _btS=boot;boot=function(st){_btS.apply(this,arguments);try{dormeRestaura()}catch(e){}};
/* ---------- história da empresa por nível ---------- */
var HIST=[[1,'1994 · A Fazenda Minas Frutt','Tudo começou numa fazenda: a Fazenda Minas Frutt, no campo. A origem de tudo.'],[2,'1998 · Primeira loja em Formiga','Do campo para a cidade: em 1998 abre a primeira loja da família, em Formiga. A Minas Frutt ganha as prateleiras.'],[3,'2000 · Prêmio Mérito Lojista','O trabalho sério com o comércio da cidade é reconhecido com o Prêmio Mérito Lojista.'],[4,'2001 · Loja Engenho','A família cresce em Formiga: abre a Loja Engenho, mais perto de quem já era cliente.'],
 [5,'2003 · Loja Arcos I','Chegamos a Arcos, onde hoje a Carinho da Terra leva tudo fresquinho para o dia a dia das famílias.'],[6,'2018 · Loja Betânia','A primeira loja em Belo Horizonte. O mesmo jeito de família, agora na capital.'],[7,'2019 · Loja BH II','Mais uma loja em Belo Horizonte, mais perto de quem mora na capital.'],[8,'2024 · Ribeirão das Neves','Nasce a ABC San Marino, no bairro San Marino, em Ribeirão das Neves: a casa mais nova da família.'],
 [9,'Nosso propósito','Ser referência no ramo de hortifruti, como uma empresa familiar que busca a excelência em qualidade, variedade e atendimento com preço justo.'],[10,'Nossa razão de ser','Oferecer a melhor qualidade, variedade e preço justo em hortifruti, laticínios, doces, condimentos e processados, com um excelente atendimento, levando saúde e bem-estar a todos os clientes.'],
 [11,'Visão de futuro','Crescer de forma sustentável e responsável, gerando oportunidades para quem está com a gente, por um mundo mais natural, com mais saúde e qualidade de vida.'],[12,'Nossos valores','Respeito, humildade, limpeza, legitimidade, disposição, adaptação, vitalidade, resultados, conquistas, igualdade, engajamento e pessoas.'],[13,'Três nomes, o mesmo carinho','Carinho da Terra em Arcos e em Belo Horizonte, Minas Frutt onde tudo começou, em Formiga, e ABC San Marino em Ribeirão das Neves. Cada loja tem a sua cara, e o cuidado com você é o mesmo em todas.']];
function historia(){closeDlg();openPanel('historia')}
function renderHistoria(){var T=$('fzPTitle');T.textContent='Museu da nossa história';var n=HIST.filter(function(c){return c[0]<=S.lv}).length,h='<p class="fz-p">Cada nível que você sobe abre um novo capítulo da história da família. <b>'+n+' de '+HIST.length+'</b> capítulos abertos.</p><div class="fz-hist">';
 HIST.forEach(function(c){var ok=c[0]<=S.lv;h+='<div class="fz-hc'+(ok?' ok':'')+'"><b>'+(ok?c[1]:'Capítulo trancado')+'</b><p>'+(ok?c[2]:'Libera no nível '+c[0]+'.')+'</p></div>'});$('fzBody').innerHTML=h+'</div>';$('fzPCoins').textContent=S.coins}
(function(){var mn=document.querySelector('.fz-menu');if(mn&&!$('fzHist')){var m=document.createElement('button');m.className='fz-mb';m.id='fzHist';m.title='Nossa história';m.innerHTML='<img src="/assets/img/fz/i_box.png" alt=""><span>História</span>';mn.appendChild(m);m.onclick=historia}})();
var _lvUp0=levelUp;levelUp=function(){_lvUp0();var c=HIST.filter(function(c){return c[0]===S.lv})[0];if(c)setTimeout(function(){toast('📜 Novo capítulo da nossa história: '+c[1]+'. Veja no Museu da vila ou no botão História.',5000)},2500)};
[{k:'fonte',n:'Fonte da praça',d:'Jogue uma moedinha na fonte da vila',r:20,ic:'x_fonte0'},{k:'nadar',n:'Mergulho no lago',d:'Nade no lago da fazenda',r:25,ic:'x_mar0'}].forEach(function(e){if(!DIAK[e.k]){DIA.push(e);DIAK[e.k]=e}});
/* ================= PRAÇA VIVA: fonte de três taças, bancos para sentar, canteiros e borboletas ================= */
/* folha praca.png: 8 quadros da fonte (92x98) em cima; embaixo canteiro comprido, canteiro curto e vaso */
var PRACAIMG=new Image(),PRF=[],PRMOEDA=0;PRACAIMG.src=asrc('/assets/img/fz/ui/praca.png?v=1');
function pracaFonte(t){if(!PRACAIMG.complete||!PRACAIMG.naturalWidth)return null;var n=FXCALMO?0:Math.floor(t/100)%8;return PRF[n]||(PRF[n]=mk(92,98,function(x){x.drawImage(PRACAIMG,92*n,0,92,98,0,0,92,98)}))}
/* [centro x, base y, já está no fundo?] */
var VBANCO=[[316,223,1],[316,287,1],[436,287],[152,287],[264,583],[984,575],[1208,575]];
/* [tipo, esquerda x, base y, flores]: 0 comprido (64), 1 curto (40), 2 vaso (18) */
var VCANT=[[2,329,228,'v0'],[2,405,228,'v1'],[1,424,175,'a'],[1,476,400,'b'],[1,556,400,'c'],[1,636,400,'a'],[2,850,206,'v0'],[2,890,206,'v2'],[2,1138,206,'v1'],[2,1178,206,'v3'],[1,584,241,'c'],[2,472,256,'v0'],[1,404,599,'d'],
 [2,232,583,'v0'],[2,278,583,'v1'],[2,677,503,'v3'],[2,750,503,'v0'],[2,952,575,'v1'],[2,998,575,'v2'],[2,1176,575,'v0'],[2,1222,575,'v3'],[2,498,177,'v1'],[2,538,177,'v2']];
/* piso limpo: planta em cima de rua ou praça só em vaso. Tira a flor vermelha pintada no calçamento, a folha que passa da grama na placa e as pontas de flor na beira da rua principal */
function pisoLimpo(g,src,W,x0){g.drawImage(src,438,236,22,22,470,236,22,22);for(var x=x0-16;x<W;x+=48)g.drawImage(src,552,363,48,5,x,363,48,5);
 g.fillStyle='#8a3625';g.fillRect(32,312,2,2);g.fillStyle='#1c0a18';g.fillRect(32,314,1,1)}
var VFLOR={a:['flower1','fl_y','flower2'],b:['flower0','fl_w','flower5'],c:['flower3','fl_p','flower4'],d:['flower2','fl_b','flower1'],v0:['flower1'],v1:['flower0'],v2:['flower4'],v3:['flower2']},VCS=[[0,64],[66,40],[108,18]],VCC={};
/* monta o canteiro com as flores do pacote; no segundo quadro a metade de cima balança 1 px */
function vcant(c,n){var k=c[0]+c[3]+n,o=VCC[k];if(o)return o;if(!PRACAIMG.complete||!PRACAIMG.naturalWidth)return null;var L=VFLOR[c[3]],s=VCS[c[0]];if(L.some(function(f){return!A[f]}))return null;
 function flor(x,f,cx,by){var i=A[f],m=Math.round(i.height*.55),X0=Math.round(cx-i.width/2),Y0=by-i.height;x.drawImage(i,0,0,i.width,m,X0+n,Y0,i.width,m);x.drawImage(i,0,m,i.width,i.height-m,X0,Y0+m,i.width,i.height-m)}
 return VCC[k]=mk(s[1]+2,46,function(x){x.fillStyle='rgba(20,14,10,.3)';x.fillRect(2,c[0]===2?44:42,s[1]-2,2);x.drawImage(PRACAIMG,s[0],99,s[1],32,0,13,s[1],32);
  if(c[0]===2)flor(x,L[0],9,30);else{var w=s[1],i=0,q;for(q=11;q<=w-10;q+=10,i++)flor(x,L[i%3],q,28);for(q=8,i=1;q<=w-7;q+=8,i++)flor(x,['fl_pk','fl_or','fl_cy','fl_v','fl_mg'][(i*2+w+L[0].charCodeAt(6))%5],q,34)}})}
function vbancoPos(b){return{x:b[0],y:b[1]+1}}
/* onde a pessoa para antes de sentar e quando levanta: na frente do banco */
function vbancoChao(b){var x=Math.floor(b[0]/TS),y=Math.floor((b[1]-1)/TS)+1;return blocked(x,y)?nearFree(x,y):[x,y]}
function vbancoSenta(b){var p=vbancoPos(b);USO={k:'senta',pp:{k:'x_b_banco',vila:b},t:0,mont:MONT};MONT=null;F.x=p.x;F.y=p.y;F.dir='down';F.q=[];F.t=null;F.moving=false;toast('Sentou no banco da vila. A energia volta um pouco mais rápido. Toque na tela para levantar.',3000);diaReg('banco')}
var _usVila=usoStep;usoStep=function(dt){if(!USO||!USO.pp||!USO.pp.vila)return _usVila.apply(this,arguments);if(SCENE!=='cidade'||MOR||VIAG){if(USO.mont)MONT=USO.mont;USO=null;return}USO.t+=dt;F.q=[];F.t=null;if(S&&S.en&&USO.t%4<dt)S.en.v=Math.min(enMax(),enNow()+1)};
var _uxVila=usoSai;usoSai=function(){if(!USO||!USO.pp||!USO.pp.vila)return _uxVila.apply(this,arguments);var st=vbancoChao(USO.pp.vila);F.x=st[0]*TS+8;F.y=st[1]*TS+10;if(USO.mont)MONT=USO.mont;USO=null;F.q=[];F.t=null};
/* moedinha: voa da mão até a água e faz anel */
function fonteMoeda(){PRMOEDA=performance.now();if(!FXCALMO)setTimeout(function(){try{beep(900,.05,'sine',.03)}catch(e){}},520)}
var _ctPra=cidTap;cidTap=function(w){if(!MOR&&S&&!VISIT){var perto=XS.npc.some(function(n){return n._r&&!n.dentro&&Math.hypot(w.x-n.x,w.y-(n.y-8))<13});if(!perto)for(var i=0;i<VBANCO.length;i++){var b=VBANCO[i];if(Math.abs(w.x-b[0])<=15&&w.y>=b[1]-24&&w.y<=b[1]+4){(function(b){var st=vbancoChao(b);enqueue(st[0],st[1],function(){vbancoSenta(b)},8,10)})(b);return true}}
  /* a fonte é maior que a antiga: a pedra e as taças inteiras respondem ao toque */
  if(!perto&&w.x>=334&&w.x<=418&&w.y>=180&&w.y<=273)w={x:(CID.fonte[0]+1.5)*TS,y:(CID.fonte[1]+1.5)*TS}}return _ctPra.call(this,w)};
var _cmPra=cidMonta;cidMonta=function(){var r=_cmPra.apply(this,arguments);if(MOR)return r;var fo=CID.fonte,x,y;for(y=fo[1];y<fo[1]+3;y++)XB[(fo[0]-1)+','+y]=XB[(fo[0]+3)+','+y]=1;
 VBANCO.forEach(function(b){if(b[2])return;for(x=Math.floor((b[0]-11)/TS);x<=Math.floor((b[0]+10)/TS);x++)XB[x+','+Math.floor((b[1]-1)/TS)]=1});
 VCANT.forEach(function(c){var w=VCS[c[0]][1];for(x=Math.floor((c[1]+3)/TS);x<=Math.floor((c[1]+w-4)/TS);x++)for(y=Math.floor((c[2]-(c[0]===2?6:18))/TS);y<=Math.floor((c[2]-2)/TS);y++)XB[x+','+y]=1});
 XS.npc.forEach(function(n){if(XB[Math.floor(n.x/TS)+','+Math.floor((n.y-4)/TS)]&&!n.dentro){var p=cidPonto(n,n.alvo);n.x=n.tx=p[0]*TS+8;n.y=n.ty=p[1]*TS+12;n.path=[]}});
 var L=CID.luzes||(CID.luzes=[]);if(!L._fonte){L._fonte=1;L.push([(fo[0]+1.5)*TS,(fo[1]+3)*TS-44,58])}return r};
var VBORB=['monarch','ulysses','birdwing','azure','emperor','morpho'];
var _cdPra=cidDraw;cidDraw=function(objs,t,at){_cdPra.apply(this,arguments);if(MOR)return;var x0=cam.x-70,x1=cam.x+VW/cam.z+70,y0=cam.y-10,y1=cam.y+VH/cam.z+60;function ve(x,y){return x>x0&&x<x1&&y>y0&&y<y1}
 VBANCO.forEach(function(b){if(!b[2]&&ve(b[0],b[1]))objs.push({b:b[1],f:function(){at(xa('b_banco'),b[0],b[1]+5)}})});
 VCANT.forEach(function(c){if(!ve(c[1],c[2]))return;var im=vcant(c,!FXCALMO&&Math.sin(t/900+c[1]*.021+c[2]*.01)>.35?1:0);if(im)objs.push({b:c[2],f:function(){X.drawImage(im,c[1],c[2]-44)}})});
 var fx=(CID.fonte[0]+1.5)*TS,fy=(CID.fonte[1]+3)*TS;if(!FXCALMO&&ve(fx,fy)&&PRF.length)objs.push({b:fy+.1,f:function(){
  /* gotas soltas que pulam das taças e respingam: posição só depende do tempo */
  for(var i=0;i<18;i++){var p=(t/900+i*.618)%1,l=i%2?-1:1,a=i%3,sx=a?20+i%5:8,sy=a?56:74,x=fx+l*(sx+p*(7+i%4*2)),y=fy-sy-26*p*(1-p)*(a?.8:1)*2+p*(a?28:18);X.fillStyle=i%3?'#bfe6ff':'#ffffff';X.fillRect(Math.round(x),Math.round(y),1,p>.55?2:1)}
  for(i=0;i<4;i++){var q=Math.floor(t/260+i*7)%16;if(q<3){var ex=fx+[-27,-12,16,29][i],ey=fy-[24,16,17,27][i];X.fillStyle='#ffffff';X.fillRect(ex,ey,1,1);if(q===1){X.fillRect(ex-2,ey,5,1);X.fillRect(ex,ey-2,1,5)}}}
  var m=(performance.now()-PRMOEDA)/520;if(PRMOEDA&&m<1){X.fillStyle='#82520e';var mx=Math.round(fx-4+m*2),my=Math.round(fy-6-m*12-70*m*(1-m));X.fillRect(mx-1,my-1,4,4);X.fillStyle='#f5cf3a';X.fillRect(mx,my,2,2)}
  else if(PRMOEDA&&m<2.2){var r=2+(m-1)*8;X.fillStyle='#ffffff';for(var g=0;g<14;g++)X.fillRect(Math.round(fx-2+Math.cos(g*.449)*r),Math.round(fy-18+Math.sin(g*.449)*r*.36),1,1)}}});
 /* borboletas nos canteiros, só de dia e sem chuva */
 if(!isNight()&&!(S&&S.rain>now())&&!FXCALMO)VCANT.forEach(function(c,i){if(i%3!==1||!ve(c[1],c[2]))return;var im=xa('bf_'+VBORB[(i/3|0)%6]+(Math.floor(t/110+i)%4));if(!im)return;var w=VCS[c[0]][1],bx=Math.round(c[1]+w/2+Math.sin(t/1700+i*2)*(w/2+9)),by=Math.round(c[2]-32+Math.sin(t/760+i)*6);objs.push({b:c[2]+20,f:function(){at(im,bx,by)}})})};
[{k:'banco',n:'Descanso na praça',d:'Sente num banco da vila',r:20,ic:'x_b_banco'}].forEach(function(e){if(!DIAK[e.k]){DIA.push(e);DIAK[e.k]=e}});
Object.keys(CNPC).forEach(function(k){var e={k:'vila_'+k,n:'Na vila: '+CNPC[k].n,d:'Converse com '+CNPC[k].n+' ('+CNPC[k].papel+')',r:15,ic:'x_p_'+k+'_i0'};if(!DIAK[e.k]){DIA.push(e);DIAK[e.k]=e}});
/* ---------- texturas novas da fazenda: árvores e detalhes na grama ---------- */
function texturasNovas(){['primavera','verao','outono'].forEach(function(s){for(var v=0;v<4;v++){var im=xa('tv'+v+'_'+s);if(im)A['tree_v'+v+'_'+s]=im}if(xa('tv0_'+s))A['tree_'+s]=xa('tv0_'+s)});
 (FZ_MAP.nat||[]).forEach(function(n){if(n[0]==='t'&&n[1]==='tree_{s}')n[1]='tree_v'+[0,1,3,0][hshS(n[2]+'t'+n[3])%4]+'_{s}'});drawBG()}
var GDV=[1,5,1,5,1,5,2,6,3,7];
function gramaDetalhe(){if(!XOK||!AOK)return;for(var y=1;y<MH;y++)for(var x=0;x<MW;x++){if(terr(x,y)!=='g')continue;var h=hshS('gd'+x+','+y)>>>0,borda=terr(x+1,y)!=='g'||terr(x-1,y)!=='g'||terr(x,y+1)!=='g'||terr(x,y-1)!=='g';if(1){var im=xa('gd_'+ASEA+GDV[(h>>>7)%GDV.length]);if(im)B.drawImage(im,x*TS,y*TS)}};caminhoDetalhe()}
var PDV=[0,1,2,5,6,0,1,5];
function caminhoDetalhe(){var cor=['#c97f45','#d98c4e','#f6c08a','#b8703e'];for(var y=0;y<MH;y++)for(var x=0;x<MW;x++){if(terr(x,y)!=='d'||(typeof inFieldAll!=='undefined'&&inFieldAll(x,y)))continue;var h=hshS('pd'+x+','+y)>>>0;
 for(var k=0;k<6;k++){var hh=((h>>>(k*5))^(h>>>(k*3+7)))&63;B.fillStyle=cor[(hh>>4)&3];B.fillRect(x*TS+(hh&15),y*TS+(((h>>>(k*4+2))^(k*7))&15),k%3?1:2,1)}
 if(h%100<13){var im=xa('pd_'+PDV[(h>>>9)%PDV.length]);if(im)B.drawImage(im,x*TS,y*TS)}}}
/* ---------- semente: escolher num painel grande, não no cantinho ---------- */
function sementeUI(){var tl=document.querySelector('.fz-tools'),sb=$('fzSeedBar');if(!tl||!sb||$('fzSemB'))return;var b=document.createElement('button');b.className='fz-tool fz-semb';b.id='fzSemB';b.dataset.t='semente';b.innerHTML='<img alt=""><span>Sementes</span><em></em>';tl.appendChild(b);
 root.appendChild(sb);sb.classList.add('fz-seedpick');b.onclick=function(){var on=!sb.classList.contains('aberto');sb.classList.toggle('aberto',on);if(on&&!(tool==='semente')){}};
 sb.addEventListener('click',function(e){if(e.target.closest('.fz-sd'))setTimeout(function(){sb.classList.remove('aberto')},120)});semBUpd()}
function semBUpd(){var b=$('fzSemB');if(!b)return;var k=seed||'cenoura';b.querySelector('img').src=ic('r_'+k);b.querySelector('em').textContent=S&&S.seeds?(S.seeds[k]||0):'';b.setAttribute('aria-pressed',tool==='semente');var sb=$('fzSeedBar');if(sb)sb.classList.toggle('tut',!!(S&&S.coach!==99&&S.lv<2&&tool!=='semente'&&!(S.till&&Object.keys(S.crops||{}).length)))}
var _rs0=renderSeeds;renderSeeds=function(){_rs0();semBUpd();var el=$('fzSeedBar');if(el)el.querySelectorAll('.fz-sd').forEach(function(b){var o=b.onclick;b.onclick=function(){var k=b.dataset.k;if(!(S.seeds[k]>0)&&S.lv>=2){seed=k;setTool('semente');toast('Sem sementes de '+CROPS[k].n.toLowerCase()+'. Compre no Hortifruti Carinho da Terra, na vila (pegue o ônibus na estação). Abre das 6h às 20h.',5000);return}o&&o()}})};
var _rsF=renderSeeds;renderSeeds=function(){var el=$('fzSeedBar');var ks=Object.keys(CROPS).filter(function(k){return CROPS[k].lv<=S.lv+1}),sig=ks.map(function(k){return k+(CROPS[k].lv>S.lv?'L':'')}).join(',');
 if(el&&el._sig===sig){var bs=el.querySelectorAll('.fz-sd');for(var i=0;i<bs.length;i++){var b=bs[i],k=b.dataset.k,cr=CROPS[k],lock=cr.lv>S.lv,t=lock?'Nív. '+cr.lv:String(S.seeds[k]||0),bb=b.querySelector('b');if(bb&&bb.textContent!==t)bb.textContent=t;var pr=String(tool==='semente'&&seed===k);if(b.getAttribute('aria-pressed')!==pr)b.setAttribute('aria-pressed',pr)}semBUpd();return}
 _rsF();if(el)el._sig=sig};
sementeUI();
var _rp1=renderPanel;renderPanel=function(){_rp1();if(panel==='armazem'&&S.mont&&(S.mont.cavalo||S.mont.bici)){var bd=$('fzBody'),dv=document.createElement('div');dv.className='fz-montl';dv.innerHTML='<b>Montarias</b>'+(S.mont.cavalo?'<button class="fz-btn sm" data-m="cavalo">'+(MONT==='cavalo'?'Desmontar do cavalo':'🐴 Montar no cavalo')+'</button>':'')+(S.mont.bici?'<button class="fz-btn sm" data-m="bici">'+(MONT==='bici'?'Descer da bicicleta':'🚲 Pedalar')+'</button>':'');bd.insertBefore(dv,bd.firstChild);dv.querySelectorAll('[data-m]').forEach(function(b){b.onclick=function(){montar(b.dataset.m)}})}};
/* ================= MENU SIMPLES: só o essencial na tela, o resto no botão Menu ================= */
function moreInit(){var ctl=root.querySelector('.fz-mini-ctl');if(!ctl||$('fzMore'))return;
 var MV=['fzCad','fzDia','fzGame','fzDecor','fzVis','fzGoField','fzSeason','fzSnd','fzFull','fzHelp','fzAcct','fzMaster'];
 MV.forEach(function(id){var e=$(id);if(e)e.setAttribute('data-more','')});
 var b=document.createElement('button');b.id='fzMore';b.className='fz-morebtn';b.setAttribute('aria-label','Menu');b.innerHTML=pxiHTML(85);ctl.insertBefore(b,ctl.firstChild);
 var P=document.createElement('div');P.id='fzMoreP';P.className='fz-more';root.appendChild(P);
 var lab={fzGoField:'Ir para a horta',fzSeason:'Estação',fzSnd:'Som',fzFull:'Tela cheia',fzHelp:'Guia do jogo',fzAcct:'Sua conta',fzMaster:'Master'};
 function open(){var h='<div class="fz-morec"><b>Menu</b><div class="fz-moreg">';MV.forEach(function(id){var e=$(id);if(!e)return;if(id==='fzMaster'&&!(AUTH&&AUTH.master))return;var sp=e.querySelector('span'),t=lab[id]||(sp?sp.textContent:e.getAttribute('aria-label')||''),icn=e.querySelector('img,svg');var PXM={fzSnd:e.getAttribute('aria-pressed')==='false'?81:80,fzFull:82,fzAcct:83,fzSeason:86,fzHelp:87};if(PXM[id]!=null)icn={outerHTML:pxiHTML(PXM[id])};if(id==='fzSnd')t=e.getAttribute('aria-pressed')==='false'?'Som: desligado':'Som: ligado';h+='<button data-p="'+id+'"><i>'+(icn?icn.outerHTML:esc(e.textContent))+'</i><span>'+esc(t)+'</span></button>'});P.innerHTML=h+'<button data-p=\"__shk\"><i>'+pxiHTML(84)+'</i><span>Tremor: '+(S.noShake?'desligado':'ligado')+'</span></button></div></div>';P.classList.add('on')}
 b.onclick=function(e){e.stopPropagation();if(P.classList.contains('on'))P.classList.remove('on');else open()};
 P.addEventListener('click',function(e){var x=e.target.closest('[data-p]');P.classList.remove('on');if(x&&x.dataset.p==='__shk'){S.noShake=!S.noShake;save();toast(S.noShake?'Tremor da tela desligado.':'Tremor da tela ligado.');return}if(x){var o=$(x.dataset.p);if(o)o.click()}});
 root.classList.add('fz-simple')}
function moreTarget(e){return e&&e.hasAttribute&&e.hasAttribute('data-more')&&$('fzMore')?$('fzMore'):e}
moreInit();setTimeout(instUI,1500);
authInit();
/* ================= RECEITAS QUE DAVAM PREJUÍZO: o produto passa a valer 20% mais que os ingredientes ================= */
var RECSUB={};(function(){function pr(k){var it=ITEMS[k];return it?(it.p0!=null?it.p0:it.p):0}
 function bom(v){return v<100?Math.ceil(v):v<1000?Math.ceil(v/5)*5:Math.ceil(v/50)*50}
 for(var volta=0,mudou=true;mudou&&volta<8;volta++){mudou=false;for(var m in MACH)MACH[m].r.forEach(function(r){var it=ITEMS[r.out],c=0;if(!it)return;for(var i in r.in){if(!ITEMS[i])return;c+=pr(i)*r.in[i]}
  if(pr(r.out)*(r.q||1)>=c)return;var v=bom(c*1.2/(r.q||1));if(RECSUB[r.out]==null)RECSUB[r.out]=pr(r.out);it.p=v;if(it.p0!=null)it.p0=v;mudou=true})}})();
requestAnimationFrame(loop);
})();
