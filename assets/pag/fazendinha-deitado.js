/* O iPhone não deixa um site travar a tela deitada. Esta página abre o jogo dentro de um quadro e gira o quadro.
   Quando o próprio aparelho vira, o quadro volta ao normal sozinho. O jogo conversa com ela por parent.fzShell. */
(function(){var cx=document.getElementById('cx'),jg=document.getElementById('jg'),md=document.getElementById('md');
var Z=window.fzShell={deit:true,esc:false,g:false,sa:!!(navigator.standalone||matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches),
 girado:function(){return Z.g},set:function(d){Z.deit=!!d;lay()},escreve:function(e){if(Z.esc!==!!e){Z.esc=!!e;lay()}},margens:function(){try{var s=jg.contentDocument.documentElement.style;['--sat','--sar','--sab','--sal'].forEach(function(k,i){s.setProperty(k,Z.m[i]+'px')})}catch(e){}},m:[0,0,0,0]};
function lay(){var r=cx.getBoundingClientRect(),W=Math.round(r.width),H=Math.round(r.height),c=getComputedStyle(md),t=parseFloat(c.paddingTop)||0,d=parseFloat(c.paddingRight)||0,b=parseFloat(c.paddingBottom)||0,e=parseFloat(c.paddingLeft)||0;
 Z.g=Z.deit&&!Z.esc&&H>W;Z.m=Z.g?[d,b,e,t]:[t,d,b,e];Z.margens();
 jg.style.width=(Z.g?H:W)+'px';jg.style.height=(Z.g?W:H)+'px';jg.style.transform=Z.g?'translate('+W+'px,0) rotate(90deg)':'none'}
lay();jg.onload=lay;jg.src='/fazendinha/?deitado=1';
addEventListener('resize',function(){lay();setTimeout(lay,250);setTimeout(lay,700)});addEventListener('orientationchange',function(){setTimeout(lay,120)})})()
