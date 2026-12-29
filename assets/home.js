/* Página inicial: uma fruta por vez na abertura, a parede de cores e o mesmo carrinho do catálogo. */
(function(){
'use strict';
var $=function(s){return document.querySelector(s)},esc=MFP.esc,brl=MFP.brl;
/* ordem da vitrine: a primeira já vem no HTML, depois entram as ofertas programadas no sistema e o resto da lista. Os códigos são os da planilha. */
/* ABRE: os mais procurados, contados nas métricas do site por pessoa. Só entra foto grande. */
var ABRE=['1090','1274','1380','932','1472','1335','24'],PAREDE=['1090','1250','1571','17','1311','215','1144','819','246','2424','406'];
var C=MFP.carrinho(),st=C.st,P={},A=[],G=[],k=0,H=$('#h');
/* pedir por unidade: contas em produtos.js */
var qt=C.qtd,preco=C.preco,save=C.save;
/* de = a foto que voa para o carrinho */
function some(id,s,de){var p=P[id];if(!p)return;C.poe(p,s*C.passo(p));parede();botao();barra();if(s>0&&de)MFA.voa(de,$('#hbar').firstChild,id);numero(id,s)}

/* o número do cartão responde ao toque */
function numero(id,s){var q=$('#parede [data-id="'+CSS.escape(id)+'"] .ct-q'),p=P[id];if(!q)return;if(s>0&&st.cart[id]===C.passo(p))MFA.faz(q,[{transform:'scale(.4)',opacity:0},{transform:'none',opacity:1}],{duration:300,easing:'cubic-bezier(.2,1.4,.4,1)'});MFA.faz(q.children[1],[{transform:'translateY('+s*12+'px)',opacity:0},{transform:'none',opacity:1}],{duration:220})}

/* ---------- abertura ---------- */
/* o nome enche a largura, até um limite de altura */
function cabe(){var e=$('#hn'),L=innerWidth-(innerWidth>1180?80:32),alto=innerWidth>1180?Math.min(380,H.offsetHeight*.52):Math.min(170,innerWidth*.4,innerHeight*.26);e.classList.toggle('desce',/[çgjpqy]/.test(e.textContent));e.style.fontSize='100px';e.style.fontSize=Math.min(alto,100*L/e.offsetWidth)+'px'}
function curto(p){return p.n.split(' ')[0]}
function botao(){var p=A[k],b=$('#had');if(!p)return;b.textContent=!st.loja?'Ver preço':!preco(p)?'Ver no catálogo':st.cart[p.id]?qt(p)+' no carrinho':'Adicionar'}
/* lado: 1 vai para a próxima (a fruta sai pela esquerda), -1 volta */
function mostra(i,ja,lado){var n=(i+A.length)%A.length;lado=lado||(n<k?-1:1);k=n;var p=A[k],c=MFP.cor(p),F=$('#hf'),anda=!ja&&MFA.pode();clearTimeout(mostra.t);
 if(anda){MFA.faz(F.firstChild,[{transform:'none',opacity:1},{transform:'translateX('+-60*lado+'%) rotate('+-26*lado+'deg) scale(.7)',opacity:0}],{duration:190,easing:'ease-in',fill:'forwards'});MFA.faz($('#hn'),[{transform:'none',opacity:1},{transform:'translateX('+-9*lado+'%)',opacity:0}],{duration:170,easing:'ease-in',fill:'forwards'})}
 mostra.t=setTimeout(function(){document.body.style.setProperty('--b',c[0]);document.body.style.setProperty('--t',c[1]);var tc=$('meta[name=theme-color]');if(tc)tc.content=c[0];
  $('#hn').getAnimations&&$('#hn').getAnimations().forEach(function(x){x.cancel()});$('#hn').textContent=curto(p);cabe();F.style.transform='';F.innerHTML=MFP.img(p,'',true,true);F.href='/catalogo/?p='+encodeURIComponent(p.id);F.setAttribute('aria-label','Ver '+p.n);
  if(anda){MFA.faz(F.firstChild,[{transform:'translateX('+55*lado+'%) rotate('+24*lado+'deg) scale(.7)',opacity:0},{transform:'none',opacity:1}],{duration:560,easing:'cubic-bezier(.2,1.2,.4,1)'});MFA.faz($('#hn'),[{transform:'translateX('+9*lado+'%) scaleX(.86)',opacity:0},{transform:'none',opacity:1}],{duration:420})}
  var d=MFP.dica(p),v=preco(p);$('#hd').textContent=(p.d?'Em oferta. ':'')+(d?'Época: '+d.safra.charAt(0).toLowerCase()+d.safra.slice(1):'');
  $('#hp').className='pr'+(v?p.a?' com':'':' sem');$('#hp').innerHTML=v?MFP.risca(p.a)+MFP.placa(v,p.u):'';botao();
  var R=$('#hr'),B=[].slice.call(R.children);B.forEach(function(x,j){x.classList.toggle('on',j===k);x.setAttribute('aria-pressed',j===k)});var o=B[k];if(o&&R.scrollTo)R.scrollTo({left:o.offsetLeft-R.offsetLeft-R.clientWidth/2+o.offsetWidth/2,behavior:ja?'auto':'smooth'})},anda?180:0)}
function abertura(){$('#hr').innerHTML=A.map(function(p,i){return '<button type="button" data-i="'+i+'" aria-label="Mostrar '+esc(p.n)+'">'+MFP.img(p,'',true)+'</button>'}).join('');mostra(0,true)}
$('#hr').addEventListener('click',function(e){var b=e.target.closest('button');if(b)mostra(+b.dataset.i)});
$('#had').addEventListener('click',function(){var p=A[k];if(p&&!st.loja){S.scrollIntoView({block:'center'});S.focus({preventScroll:true});try{S.showPicker()}catch(e){}}else if(p&&preco(p))some(p.id,1,$('#hf img'));else location.href=p?'/catalogo/?p='+encodeURIComponent(p.id):'/catalogo/'});
/* a fruta acompanha o dedo; passou de 40 px, troca */
var x0=null,andou=false;H.addEventListener('pointerdown',function(e){andou=false;x0=e.target.closest('button')?null:e.clientX});
addEventListener('pointermove',function(e){if(x0==null||!A.length)return;var d=e.clientX-x0;if(Math.abs(d)>6)andou=true;if(MFA.pode())$('#hf').style.transform='translateX('+d*.6+'px) rotate('+d*.05+'deg)'},{passive:true});
function solta(){var F=$('#hf'),t=F.style.transform;F.style.transform='';if(t)MFA.faz(F,[{transform:t},{transform:'none'}],{duration:380,easing:'cubic-bezier(.2,1.4,.4,1)'})}
addEventListener('pointerup',function(e){if(x0!=null&&A.length&&Math.abs(e.clientX-x0)>40){andou=true;var s=e.clientX<x0?1:-1;mostra(k+s,false,s)}else if(x0!=null)solta();x0=null});
addEventListener('pointercancel',function(){if(x0!=null)solta();x0=null});
$('#hf').addEventListener('click',function(e){if(andou)e.preventDefault()});$('#hf').addEventListener('dragstart',function(e){e.preventDefault()});

/* ---------- parede ---------- */
function cartao(p){var v=preco(p),c=st.cart[p.id];return '<article class="ct-card" style="'+MFP.estilo(p)+'" data-id="'+esc(p.id)+'"><a class="ct-abre" href="/catalogo/?p='+encodeURIComponent(p.id)+'" aria-label="Ver '+esc(p.n)+'">'+MFP.img(p)+'</a>'+(p.d?'<span class="ct-tag">Em oferta</span>':'')+
 '<h3>'+esc(p.n)+'</h3>'+(v?'<div class="ct-pr'+(p.a?' com':'')+'">'+MFP.risca(p.a)+MFP.placa(v,p.u)+'</div>'+(c?''+MFP.chave(st,p)+'<div class="ct-q"><button type="button" data-a="-" aria-label="Diminuir '+esc(p.n)+'">−</button><span>'+C.qtdH(p)+'</span><button type="button" data-a="+" aria-label="Aumentar '+esc(p.n)+'">+</button></div>':'<button type="button" class="ct-add" data-a="+" aria-label="Adicionar '+esc(p.n)+'">+</button>'):'')+'</article>'}
/* troca só o cartão que mudou, para as fotos não piscarem */
function parede(tudo){var W=$('#parede');if(tudo){W.innerHTML=G.map(cartao).join('')+'<a class="tudo" href="/catalogo/">Tem muito mais na banca<span>Ver os '+Object.keys(P).length+' produtos</span></a>';return}
 G.forEach(function(p){var e=W.querySelector('[data-id="'+CSS.escape(p.id)+'"]'),t=document.createElement('div');if(!e)return;t.innerHTML=cartao(p);var a=e.querySelector('.ct-q,.ct-add'),n=t.querySelector('.ct-q,.ct-add'),m=e.querySelector('.ct-md'),k=t.querySelector('.ct-md');if(a&&n&&a.outerHTML!==n.outerHTML){if(m)m.remove();if(k)a.before(k);a.replaceWith(n)}})}
$('#parede').addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b)return;var id=b.closest('[data-id]').dataset.id,a=b.dataset.a;if(a==='kg'||a==='un'){C.modo(P[id],a==='un');parede();botao();barra();var fm=$('#parede [data-id="'+CSS.escape(id)+'"] [data-a="'+a+'"]');if(fm)fm.focus({preventScroll:true});return}some(id,a==='+'?1:-1,b.closest('.ct-card').querySelector('.fru img'));var f=$('#parede [data-id="'+CSS.escape(id)+'"] [data-a="'+a+'"]')||$('#parede [data-id="'+CSS.escape(id)+'"] [data-a]');if(f)f.focus({preventScroll:true})});

/* ---------- carrinho e loja ---------- */
function barra(){C.barra($('#hbar'),P);if(window.MF_topo)MF_topo()}
var S=$('#qual');var PR=!!MFP.fixa&&MFP.parada(MFP.fixa);if(MFP.fixa&&!PR)$('.qual').hidden=true;
if(PR){$('.qual .wrap').style.flexWrap='wrap';$('.qual label').style.flex='0 1 auto';$('.qual label').textContent='Pedimos desculpas! Sua loja fez uma pausa nos pedidos pelo site. Outra loja nossa pode cuidar da sua feira com o mesmo carinho:'}
if(st.loja)S.value=st.loja;if(S.value!==(st.loja||''))S.value='';
S.addEventListener('change',function(){if(PR){if(S.value)location.href='/catalogo/?loja='+encodeURIComponent(S.value);return}st.loja=S.value||null;save();if(window.MF_EV)MF_EV('loja_cat',S.value);if(st.loja&&MFP.escolhe)MFP.escolhe(st.loja);$('.qual').hidden=!!MFP.fixa;chegou=1;monta(true);busca()});
function monta(fica){if(!TODOS.length)return;P={};TODOS.forEach(function(p){if(!st.loja||preco(p))P[p.id]=p});var at=A[k]&&A[k].id,L=Object.keys(P).map(function(i){return P[i]}).filter(MFP.recortada);
 var of=L.filter(function(p){return p.d}),pega=function(c){return P[c]};
 function junta(a,b,n){var v={};return a.concat(b).filter(function(p){return p&&!v[p.id]&&(v[p.id]=1)}).slice(0,n)}
 var ab=junta(ABRE.map(pega),[],7);if(ab.length<3)ab=L.slice(0,7);if(!ab.length)return;A=ab;var na={};A.forEach(function(p){na[p.id]=1});
 G=junta(of,PAREDE.map(pega).concat(L),40).filter(function(p){return !na[p.id]}).slice(0,11);
 var i=0;if(fica)A.forEach(function(p,j){if(p.id===at)i=j});abertura();if(i)mostra(i,true);parede(true);MFA.chega(document.querySelectorAll('#parede .fru'),MFA.fruta);barra();
 /* escolheu a loja: os preços sobem para o lugar */
 if(chegou&&st.loja){chegou=0;MFA.sobe($('#hp'));[].slice.call(document.querySelectorAll('#parede .ct-pr'),0,8).forEach(MFA.sobe)}}
var TODOS=[],chegou=0;cabe();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(cabe);addEventListener('resize',cabe);
/* lê a planilha na abertura e de novo quando a loja muda, para os preços serem sempre os da loja escolhida */
function busca(){var l=st.loja;MFP.carrega().then(function(L){if(l!==st.loja)return;var pr=!TODOS.length;TODOS=L;monta(!pr)}).catch(function(){if(!TODOS.length){$('#hp').className='pr sem';$('#hp').textContent='Veja preços e produtos no catálogo'}})}
busca();MFP.vigia(function(L){TODOS=L;monta(true)});
addEventListener('pageshow',function(e){if(!e.persisted)return;st=C.le();S.value=st.loja||'';monta(true)});
})();
