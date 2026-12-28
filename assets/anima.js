/* Animações do site. Três regras:
   1. nada fica escondido esperando animação: sem JavaScript, ou com "reduzir movimento" ligado no aparelho, tudo aparece pronto;
   2. só transform e opacity, que o celular desenha sem engasgar;
   3. nada se mexe sozinho sem parar: cada movimento responde a um toque ou à chegada na tela;
   4. rápido: a resposta ao toque começa na hora e nenhuma faz a pessoa esperar para o próximo toque. */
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
/* camada por cima de tudo (inclusive da janela aberta). ox e oy corrigem quando o ponto zero da janela é outro */
function camada(){var D=document.querySelectorAll('dialog[open]'),c=document.createElement('div');c.className='mv';c.setAttribute('aria-hidden','true');(D[D.length-1]||document.body).appendChild(c);var r=c.getBoundingClientRect();c.ox=-r.left;c.oy=-r.top;return c}
function meio(e){var r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}}
/* respingo: gotas e folhinhas saem do ponto tocado. o: n (quantas), r (até onde vão), cores */
A.gotas=function(x,y,o){if(!A.pode())return;o=o||{};var n=o.n||9,R=o.r||74,C=o.cores||['#177d3f','#ff6b4a','#ffc526','#a6e06a'],c=camada(),fim=0;
 for(var i=0;i<n;i++){var g=document.createElement('i'),a=Math.PI*2*(i+Math.random()*.7)/n,d=R*(.55+Math.random()*.55),t=9+Math.random()*9,vx=Math.cos(a)*d,vy=Math.sin(a)*d-R*.3,m=420+Math.random()*220,folha=i%3===2;
  g.className=folha?'f':'g';g.style.cssText='left:'+(x+c.ox-t/2)+'px;top:'+(y+c.oy-t/2)+'px;width:'+t+'px;height:'+t+'px;background:'+(folha?(o.folha||'#2f8f3c'):C[i%C.length]);c.appendChild(g);
  var gi=folha?Math.random()*360:a*180/Math.PI+135;
  g.animate([{transform:'translate(0,0) rotate('+gi+'deg) scale(.3)',opacity:1},{transform:'translate('+vx*.8+'px,'+vy+'px) rotate('+(gi+(folha?120:0))+'deg) scale(1)',opacity:1,offset:.55,easing:'ease-in'},{transform:'translate('+vx+'px,'+(vy+R*.55)+'px) rotate('+(gi+(folha?220:0))+'deg) scale(.5)',opacity:0}],{duration:m,easing:'cubic-bezier(.1,.8,.3,1)',fill:'forwards'});fim=Math.max(fim,m)}
 setTimeout(function(){c.remove()},fim+40)};
/* as cores do lugar tocado (cada cartão tem as suas) */
A.cores=function(e){var s=getComputedStyle(e),t=s.getPropertyValue('--t').trim();return['#fff',t||'#17380f','#ffc526']};
A.respinga=function(e,ev,o){if(!e||!A.pode())return;var p=ev&&(ev.clientX||ev.clientY)?{x:ev.clientX,y:ev.clientY}:meio(e);A.gotas(p.x,p.y,Object.assign({cores:A.cores(e)},o||{}))};
/* fruta apertada: amassa, pula e assenta */
A.aperta=function(e){return A.faz(e,[{transform:'none'},{transform:'scale(1.1,.86)',offset:.2},{transform:'translateY(-9%) scale(.94,1.08) rotate(-7deg)',offset:.5},{transform:'scale(1.05,.95) rotate(3deg)',offset:.78},{transform:'none'}],{duration:520,easing:'ease-out',fill:'none'})};
/* a foto do cartão cresce até virar a foto grande da ficha */
A.pega=function(im){if(!im||!im.naturalWidth||!A.pode()||im.closest('.int,.nova'))return null;var r=im.getBoundingClientRect();return r.width?{x:r.left+r.width/2,y:r.top+r.height/2,k:Math.min(r.width/im.naturalWidth,r.height/im.naturalHeight),w:im.naturalWidth,h:im.naturalHeight,s:im.currentSrc||im.src}:null};
A.cresce=function(de,im){if(!de||!im||im.closest('.int,.nova'))return false;var r=meio(im);if(!r.w||!r.h)return false;
 var k=Math.min(r.w/de.w,r.h/de.h),w=de.w*k,h=de.h*k,c=camada(),f=document.createElement('img'),solto=false;f.src=de.s;f.alt='';f.style.cssText='left:'+(r.x+c.ox-w/2)+'px;top:'+(r.y+c.oy-h/2)+'px;width:'+w+'px;height:'+h+'px';c.appendChild(f);im.style.opacity=0;
 function solta(){if(solto)return;solto=true;im.style.opacity='';c.remove()}
 f.animate([{transform:'translate('+(de.x-r.x)+'px,'+(de.y-r.y)+'px) scale('+de.k/k+')'},{transform:'translate('+(de.x-r.x)*.3+'px,'+((de.y-r.y)*.3-18)+'px) scale('+(1+(de.k/k-1)*.25)+') rotate(-7deg)',offset:.5},{transform:'none'}],{duration:440,easing:'cubic-bezier(.3,.7,.2,1)'}).onfinish=function(){if(im.complete)solta();else{im.addEventListener('load',solta);im.addEventListener('error',solta);setTimeout(solta,2500)}};
 setTimeout(solta,3200);return true};
/* a fruta voa em arco do cartão para o carrinho. id = produto: cai no lugar dela na cesta */
A.voa=function(img,alvo,id){if(!img||!alvo||!A.pode())return;var W=alvo.parentNode&&alvo.parentNode.querySelector('.cesta'),v=W&&id!=null&&W.querySelector('[data-k="'+CSS.escape(id)+'"]');
 var fim=function(){A.pulo(alvo);if(v&&v.isConnected){A.faz(v.firstElementChild,[{transform:'translateY(0)'},{transform:'translateY(-14px) rotate(-10deg)'},{transform:'none'}],{duration:340,easing:'ease-out',fill:'none'});if(!document.querySelector('dialog[open]')){var m=meio(v);A.gotas(m.x,m.y,{n:6,r:34})}}};
 var a=img.getBoundingClientRect(),b=alvo.getBoundingClientRect();if(!a.width||!b.width||a.bottom<0||a.top>innerHeight){fim();return}
 var lado=Math.min(a.width,a.height,190),ax=a.left+a.width/2,ay=a.top+a.height/2,q=v&&meio(v),bx=q&&q.w?q.x:b.left+Math.min(b.width/2,60),by=q&&q.w?q.y:b.top+b.height/2,c=camada(),x=document.createElement('div'),y=img.cloneNode(),dx=bx-ax,dy=by-ay,cima=Math.min(dy*.15,0)-64;
 x.style.cssText='left:'+(ax+c.ox-lado/2)+'px;top:'+(ay+c.oy-lado/2)+'px;width:'+lado+'px;height:'+lado+'px';y.removeAttribute('loading');y.alt='';y.style.cssText='width:100%;height:100%;object-fit:contain;opacity:1'+(img.closest('.int')?';border-radius:50%':'');x.appendChild(y);c.appendChild(x);
 x.animate([{transform:'none'},{transform:'translateX('+dx+'px)'}],{duration:560,easing:'cubic-bezier(.35,.1,.75,.9)',fill:'forwards'});
 y.animate([{transform:'none',easing:'cubic-bezier(.2,.7,.5,1)'},{transform:'translateY('+cima+'px) scale(.82) rotate(-16deg)',offset:.36,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:'translateY('+dy+'px) scale('+Math.max(.14,(q&&q.w||26)/lado)+') rotate(18deg)'}],{duration:560,fill:'forwards'}).onfinish=function(){c.remove();fim()};
 setTimeout(function(){c.remove()},900)};
/* cesta: as últimas frutas escolhidas espiam por trás da barra do carrinho. L = [{id,h}], h = a foto */
A.cesta=function(B,L){var W=B.querySelector('.cesta'),pr=!W,no={},n=0;if(!W){W=document.createElement('div');W.className='cesta';W.setAttribute('aria-hidden','true');W.o=[];B.appendChild(W)}
 L.forEach(function(x){no[x.id]=x});var novos=L.filter(function(x){return W.o.indexOf(x.id)<0}).map(function(x){return x.id});W.o=W.o.filter(function(i){return no[i]}).concat(novos);var V=W.o.slice(-4);
 [].slice.call(W.children).forEach(function(e){if(e.sai||V.indexOf(e.dataset.k)>=0)return;e.sai=1;e.removeAttribute('data-k');var a=A.faz(e.firstElementChild,no[e.k]?[{transform:'none',opacity:1},{transform:'translateY(34px)',opacity:0}]:[{transform:'none',opacity:1},{transform:'translateY(-44px) rotate(-30deg)',opacity:0}],{duration:240,fill:'forwards'});if(a)a.onfinish=function(){e.remove()};else e.remove()});
 V.forEach(function(id,i){var e=W.querySelector('[data-k="'+CSS.escape(id)+'"]');if(!e){e=document.createElement('span');e.dataset.k=e.k=id;e.innerHTML=no[id].h;W.appendChild(e);
   A.faz(e.firstElementChild,[{transform:'translateY(-56px) rotate(-24deg)',opacity:0},{transform:'translateY(5px) rotate(4deg)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:380,easing:'ease-in',delay:pr&&L.length>1||novos.length>1?n++*90:440})}
  e.style.transform='translateX('+i*33+'px)'})};
/* onda: as frutas pulam uma depois da outra */
A.onda=function(els,alto){[].forEach.call(els,function(e,i){A.faz(e,[{transform:'none'},{transform:'translateY(-'+(alto||12)+'px) rotate('+(i%2?7:-7)+'deg)',offset:.4},{transform:'none'}],{duration:460,delay:i*70,easing:'ease-out',fill:'none'})})};
/* "+1 kg" que sobe do botão */
A.mais=function(e,t){if(!e||!A.pode())return;var m=meio(e),c=camada(),b=document.createElement('b');b.textContent=t;b.style.cssText='left:'+(m.x+c.ox)+'px;top:'+(m.y+c.oy-m.h/2-12)+'px';c.appendChild(b);
 b.animate([{transform:'translate(-50%,-10%) scale(.6)',opacity:0},{transform:'translate(-50%,-90%) scale(1.08)',opacity:1,offset:.3},{transform:'translate(-50%,-110%)',opacity:1,offset:.65},{transform:'translate(-50%,-170%)',opacity:0}],{duration:760,easing:'ease-out',fill:'forwards'});setTimeout(function(){c.remove()},800)};
/* título trocado pelo programa: separa em palavras para elas subirem uma a uma */
A.palavras=function(h){if(!A.pode())return;var t=h.textContent;h.textContent='';t.split(' ').forEach(function(p,i){if(i)h.appendChild(document.createTextNode(' '));var w=document.createElement('span'),s=document.createElement('span');w.className='wd';s.textContent=p;w.appendChild(s);h.appendChild(w)});A.titulo(h)};
/* parede de produtos: os cartões à vista chegam em sequência, do lado para onde a pessoa foi */
A.parede=function(C,lado){if(!A.pode())return;var n=0;[].slice.call(C,0,24).map(function(c){return[c,c.getBoundingClientRect()]}).forEach(function(x){var c=x[0],r=x[1];if(r.top>innerHeight||r.bottom<0||n>13)return;var d=n++*24;
 A.faz(c,[{transform:'translateX('+(lado||0)*70+'px) scale(.9)',opacity:.35},{transform:'none',opacity:1}],{duration:380,delay:d});
 A.faz(c.querySelector('.fru'),[{transform:'translate('+(lado||0)*40+'px,34px) rotate('+(lado<0?-1:1)*22+'deg) scale(.6)'},{transform:'none'}],{duration:620,delay:d+60,easing:'cubic-bezier(.2,1.35,.4,1)'})})};
/* lista que muda: o que saiu escorrega para fora e o resto sobe para o lugar. muda() troca o conteúdo */
A.lista=function(U,muda){if(!A.pode()){muda();return}var V={},S=[];[].forEach.call(U.children,function(e){if(e.dataset.id)V[e.dataset.id]={y:e.offsetTop,h:e.offsetHeight,e:e}});muda();
 [].forEach.call(U.children,function(e){var v=V[e.dataset.id];if(!v)return;delete V[e.dataset.id];var d=v.y-e.offsetTop;if(d)A.faz(e,[{transform:'translateY('+d+'px)'},{transform:'none'}],{duration:280,delay:110})});
 Object.keys(V).forEach(function(k){S.push(V[k])});S.sort(function(a,b){return a.y-b.y}).forEach(function(v,i){var e=v.e;e.removeAttribute('data-id');e.inert=true;e.setAttribute('aria-hidden','true');e.style.cssText+=';position:absolute;left:0;right:0;top:'+v.y+'px;height:'+v.h+'px;pointer-events:none';U.appendChild(e);A.faz(e,[{transform:'none',opacity:1},{transform:'translateX(-60%) rotate(-4deg)',opacity:0}],{duration:200,delay:i*45,easing:'ease-in',fill:'both'});setTimeout(function(){e.remove()},300+i*45)})};
/* não deu: balança de leve */
A.treme=function(e){A.faz(e,[0,-7,6,-4,2,0].map(function(x){return{transform:'translateX('+x+'px)'}}),{duration:340,easing:'linear',fill:'none'})};
/* festa: três respingos grandes em volta do ponto */
A.festa=function(e){if(!e||!A.pode())return;var m=meio(e);[[0,0],[-70,20],[70,10]].forEach(function(d,i){setTimeout(function(){A.gotas(m.x+d[0],m.y+d[1],{n:12,r:120})},i*130)})};
A.pulo=function(e){A.faz(e,[{transform:'scale(1)'},{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:320,easing:PULO,fill:'none'})};
/* o total sobe ou desce contando até o valor novo */
A.conta=function(e,v,fmt){var de=e.__v;e.__v=v;clearInterval(e.__t);if(de==null||de===v||!A.pode()){e.textContent=fmt(v);return}
 var t0=performance.now();e.textContent=fmt(de);e.__t=setInterval(function(){var k=Math.min(1,(performance.now()-t0)/350);e.textContent=fmt(Math.round((de+(v-de)*(1-Math.pow(1-k,3)))*100)/100);if(k===1)clearInterval(e.__t)},32)};
/* resposta ao toque nas páginas que não são o catálogo (lá quem cuida é catalogo.js). O link abre na hora, sem esperar */
document.addEventListener('click',function(e){if(e.defaultPrevented||!A.pode())return;var a=e.target.closest('a,button,summary');if(!a)return;var p;
 if(a.matches('a.ct-abre,a.fr')){A.aperta(a.querySelector('img'));A.respinga(a,e)}
 else if(a.matches('a.rp')){A.onda(a.querySelectorAll('.prato'),16);A.respinga(a,e)}
 else if(a.matches('.ct-cats a')){A.onda([a.firstElementChild||a],8);A.respinga(a,e,{n:7,r:44})}
 else if(a.matches('.ped')){p=a.querySelector('svg')||a.firstElementChild;A.faz(p,[{transform:'none'},{transform:'rotate(-16deg) translateY(-3px)'},{transform:'rotate(10deg)'},{transform:'none'}],{duration:380,fill:'none'})}
 else if(a.matches('.brand'))A.onda(a.querySelectorAll('img'),6);
 else if(a.matches('.chip'))A.respinga(a,e,{n:6,r:40});
 else if(a.matches('#burger')){if(a.getAttribute('aria-expanded')==='true')[].forEach.call(document.querySelectorAll('#menu li'),function(l,i){A.faz(l,[{transform:'translateX(28px)',opacity:0},{transform:'none',opacity:1}],{duration:300,delay:i*35})})}
 else if(a.matches('a.btn,a.tudo'))A.respinga(a,e,{n:7,r:52})});
/* ingrediente riscado da lista */
document.addEventListener('change',function(e){if(e.target.checked&&e.target.closest('.ing')){var m=meio(e.target);A.gotas(m.x,m.y,{n:6,r:30})}});
/* receita: a fruta do cartão tocado vira a fruta da página que abre (navegador que não sabe fazer isso só troca de página) */
document.addEventListener('click',function(e){var a=e.target.closest('a.rp');if(!a||!A.pode())return;var f=a.querySelector('.prato');[].forEach.call(document.querySelectorAll('.prato'),function(x){x.style.viewTransitionName='none'});if(f)f.style.viewTransitionName='prato'});
addEventListener('pageshow',function(e){if(e.persisted)[].forEach.call(document.querySelectorAll('.rp .prato'),function(x){x.style.viewTransitionName=''})});
})();
