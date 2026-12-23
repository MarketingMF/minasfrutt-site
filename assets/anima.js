/* Animações do site. Três regras:
   1. nada fica escondido esperando animação: sem JavaScript, ou com "reduzir movimento" ligado no aparelho, tudo aparece pronto;
   2. só transform e opacity, que o celular desenha sem engasgar;
   3. nada se mexe sozinho sem parar: cada movimento responde a um toque ou à chegada na tela. */
(function(){
'use strict';
var A=window.MFA={},rm=matchMedia('(prefers-reduced-motion: reduce)'),SAI='cubic-bezier(.2,.8,.2,1)',PULO='cubic-bezier(.2,1.5,.4,1)';
A.pode=function(){return !rm.matches&&!!document.body.animate};
A.faz=function(e,k,o){if(!e||!A.pode())return null;return e.animate(k,Object.assign({duration:450,easing:SAI,fill:'backwards'},o||{}))};
/* título: cada palavra sobe para o lugar */
A.titulo=function(t){var P=t.querySelectorAll('.lin>span');if(!P.length)P=t.querySelectorAll('.wd>span');[].forEach.call(P,function(s,i){A.faz(s,[{transform:'translateY(105%) rotate(4deg)'},{transform:'none'}],{duration:620,delay:i*55})})};
/* fruta: chega girando de leve e assenta */
A.fruta=function(e,i){A.faz(e,[{transform:'translateY(26px) rotate(-10deg) scale(.72)',opacity:0},{transform:'none',opacity:1}],{duration:560,easing:'cubic-bezier(.2,1.25,.4,1)',delay:(i||0)*55})};
A.sobe=function(e,i){A.faz(e,[{transform:'translateY(28px)',opacity:0},{transform:'none',opacity:1}],{duration:520,delay:(i||0)*60})};
/* quem está fora da tela anima quando chega nela; quem já está visível não pisca */
var io='IntersectionObserver' in window?new IntersectionObserver(function(L){var n=0;L.forEach(function(x){if(!x.isIntersecting)return;io.unobserve(x.target);var f=x.target.__mfa;if(f)f(x.target,n++%6)})},{threshold:.01,rootMargin:'0px 0px -4% 0px'}):null;
A.chega=function(els,f){if(!io||!A.pode())return;[].forEach.call(els,function(e){if(e.__mfa)return;var r=e.getBoundingClientRect();if(!r.height||r.top<innerHeight&&r.bottom>0)return;e.__mfa=f;io.observe(e)})};
/* a fruta voa do cartão para o carrinho, e o carrinho responde */
A.voa=function(img,alvo){var fim=function(){A.pulo(alvo)};if(!img||!alvo||!A.pode()){return}
 var a=img.getBoundingClientRect(),b=alvo.getBoundingClientRect();if(!a.width||!b.width||a.bottom<0||a.top>innerHeight){fim();return}
 var c=img.cloneNode(),lado=Math.min(a.width,a.height,190),x=a.left+a.width/2-lado/2,y=a.top+a.height/2-lado/2,dx=b.left+Math.min(b.width/2,60)-lado/2-x,dy=b.top+b.height/2-lado/2-y,cx=document.createElement('div');
 c.removeAttribute('loading');c.style.cssText='width:100%;height:100%;object-fit:contain;display:block;opacity:1;transform:none';cx.setAttribute('aria-hidden','true');
 cx.style.cssText='position:fixed;z-index:90;pointer-events:none;left:'+x+'px;top:'+y+'px;width:'+lado+'px;height:'+lado+'px';cx.appendChild(c);
 var D=img.closest('dialog[open]')||document.body;D.appendChild(cx);
 /* dentro da janela do produto o ponto zero é outro */
 var r=cx.getBoundingClientRect();if(Math.abs(r.left-x)>1||Math.abs(r.top-y)>1){cx.style.left=x-(r.left-x)+'px';cx.style.top=y-(r.top-y)+'px'}
 cx.animate([{transform:'none',opacity:1},{transform:'translate('+dx*.35+'px,'+(Math.min(dy*.2,0)-60)+'px) scale(.8) rotate(-14deg)',opacity:1,offset:.38},{transform:'translate('+dx+'px,'+dy+'px) scale(.12) rotate(20deg)',opacity:.9}],{duration:560,easing:'cubic-bezier(.45,.05,.55,1)'}).onfinish=function(){cx.remove();fim()};
 setTimeout(function(){cx.remove()},900)};
A.pulo=function(e){A.faz(e,[{transform:'scale(1)'},{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:320,easing:PULO,fill:'none'})};
/* o total sobe ou desce contando até o valor novo */
A.conta=function(e,v,fmt){var de=e.__v;e.__v=v;clearInterval(e.__t);if(de==null||de===v||!A.pode()){e.textContent=fmt(v);return}
 var t0=performance.now();e.textContent=fmt(de);e.__t=setInterval(function(){var k=Math.min(1,(performance.now()-t0)/350);e.textContent=fmt(Math.round((de+(v-de)*(1-Math.pow(1-k,3)))*100)/100);if(k===1)clearInterval(e.__t)},32)};
/* receita: a fruta do cartão tocado vira a fruta da página que abre (navegador que não sabe fazer isso só troca de página) */
document.addEventListener('click',function(e){var a=e.target.closest('a.rp');if(!a||!A.pode())return;var f=a.querySelector('.prato');[].forEach.call(document.querySelectorAll('.prato'),function(x){x.style.viewTransitionName='none'});if(f)f.style.viewTransitionName='prato'});
addEventListener('pageshow',function(e){if(e.persisted)[].forEach.call(document.querySelectorAll('.rp .prato'),function(x){x.style.viewTransitionName=''})});
})();
