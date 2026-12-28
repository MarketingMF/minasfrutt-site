/* Cena do pedido enviado: as frutas do carrinho caem no caixote, o WhatsApp abre e a tela fica com os próximos passos.
   O pedido só vale quando a pessoa toca em enviar no WhatsApp, e o texto diz isso. */
(function(){
'use strict';
var A=window.MFA,D=null,T3=[[5,9],[33,4],[61,9]],
 /* lugar de cada fruta no caixote, conforme quantas são; as três primeiras ficam atrás */
 LG=[[],[[33,19]],[[15,18],[51,18]],[[5,21],[33,16],[61,21]],[[17,8],[50,8],[8,24],[58,24]],T3.concat([[17,25],[50,25]]),T3.concat([[4,26],[62,26],[33,24]])],ab=0;
var TRAS='<svg viewBox="0 0 320 250" aria-hidden="true"><path fill="#8a5a2b" d="M22 112h276v118H22z"/><path fill="#6f4520" d="M22 112h276v14H22zM22 160h276v8H22z"/></svg>',
 FRENTE='<svg viewBox="0 0 320 250" aria-hidden="true"><g fill="#d99e58"><rect x="12" y="136" width="296" height="32" rx="4"/><rect x="12" y="174" width="296" height="32" rx="4"/><rect x="12" y="212" width="296" height="32" rx="4"/></g><g fill="#eebc78"><rect x="12" y="136" width="296" height="6" rx="3"/><rect x="12" y="174" width="296" height="6" rx="3"/><rect x="12" y="212" width="296" height="6" rx="3"/></g><g fill="#bb8448"><rect x="12" y="104" width="24" height="142" rx="4"/><rect x="284" y="104" width="24" height="142" rx="4"/></g><g fill="#6f4520"><circle cx="24" cy="152" r="3"/><circle cx="24" cy="190" r="3"/><circle cx="24" cy="228" r="3"/><circle cx="296" cy="152" r="3"/><circle cx="296" cy="190" r="3"/><circle cx="296" cy="228" r="3"/></g></svg>';
function logo(n){return /^Minas/.test(n)?'<img src="/assets/img/minasfrutt-cor.svg" alt="">':/^ABC/.test(n)?'<img class="abc" src="/assets/img/abc-sanmarino-preto.svg" alt="">':'<img src="/assets/img/carinho-cor.svg" alt="">'}
function acha(s){return D.querySelector(s)}
function pula(){A.faz(acha('.ce-cx'),[{transform:'none'},{transform:'scale(1.05,.93)',offset:.2},{transform:'translateY(-22px) scale(.98,1.04)',offset:.5},{transform:'scale(1.03,.96)',offset:.8},{transform:'none'}],{duration:520,easing:'ease-out',fill:'none'});A.onda(D.querySelectorAll('.ce-fr .fru'),18)}
window.MFE={envia:function(o){if(D&&D.open)return;
 if(!D){D=document.createElement('dialog');D.className='ct-env';D.setAttribute('aria-labelledby','ceT');document.body.appendChild(D);
  D.addEventListener('click',function(e){if(e.target.closest('[data-e=volta]')){D.close();D.volta()}else if(e.target.closest('.ce-cx')){pula();A.festa(acha('.ce-ok'))}});
  /* voltou do WhatsApp: o caixote responde */
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&D.open&&Date.now()-ab>1200){pula();A.festa(acha('.ce-ok'))}})}
 D.volta=o.volta;ab=Date.now();var L=LG[o.fotos.length];
 D.innerHTML='<div class="ce-cx" aria-hidden="true">'+TRAS+'<div class="ce-fr">'+o.fotos.map(function(h,i){return '<span style="left:'+L[i][0]+'%;top:'+L[i][1]+'%">'+h+'</span>'}).join('')+'</div>'+FRENTE+'<div class="ce-lg">'+logo(o.loja)+'</div><div class="ce-ok"><svg viewBox="0 0 24 24" width="40" height="40"><path d="M5 12.500l4.700 4.600L19 7.500" fill="none" stroke="currentColor" stroke-width="3.200"/></svg></div></div>'+
  '<div class="ce-tx" role="status"><h2 id="ceT" tabindex="-1">Pedido montado!</h2><p id="ceP">Abrindo o WhatsApp da loja…</p></div><div class="ce-bt"><a class="btn" id="ceWa" target="_blank" rel="noopener">Abrir o WhatsApp</a><a class="btn out" id="ceAc" target="_blank" rel="noopener" hidden>Acompanhar meu pedido</a><button type="button" class="ct-link" data-e="volta">Continuar comprando</button></div>';
 acha('#ceWa').href=o.url;if(o.sp){acha('#ceAc').href=o.sp;acha('#ceAc').hidden=false}
 D.showModal();acha('#ceT').focus({preventScroll:true});
 var alto=Math.round(acha('.ce-cx').getBoundingClientRect().top+140),F=D.querySelectorAll('.ce-fr>span'),n=F.length;
 A.faz(acha('.ce-cx'),[{transform:'translateY(60px)',opacity:0},{transform:'none',opacity:1}],{duration:220});
 [].forEach.call(F,function(f,i){A.faz(f,[{transform:'translateY(-'+alto+'px) rotate('+(i%2?70:-70)+'deg)',opacity:1,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:'none',offset:.66,easing:'ease-out'},{transform:'translateY(-12px) rotate('+(i%2?-5:5)+'deg)',offset:.82,easing:'ease-in'},{transform:'none',opacity:1}],{duration:430,delay:40+i*45,easing:'linear'})});
 var t=40+n*45+290;
 A.faz(acha('.ce-ok'),[{transform:'scale(0) rotate(-40deg)'},{transform:'scale(1.2)',offset:.6},{transform:'none'}],{duration:340,delay:Math.min(t,560)});setTimeout(function(){if(D.open)A.festa(acha('.ce-ok'))},Math.min(t+80,640));
 [].forEach.call(D.querySelectorAll('.ce-tx,.ce-bt'),function(e,i){A.sobe(e,i+1)});
 /* o iPhone só deixa abrir janela até 1 segundo depois do toque, contando o tempo que o aparelho levou para montar a cena */
 var saiu=false,foi=function(){if(saiu||!D.open)return;saiu=true;acha('#ceP').innerHTML='Abrimos o WhatsApp da loja com o seu pedido. <b>É só tocar em enviar.</b> A loja confirma o total e o horário.';acha('#ceWa').textContent='Abrir o WhatsApp de novo'},ve=function(){if(document.hidden)foi()};
 setTimeout(function(){document.addEventListener('visibilitychange',ve);addEventListener('blur',foi,{once:true});o.vai();
  setTimeout(function(){document.removeEventListener('visibilitychange',ve);removeEventListener('blur',foi);if(!saiu&&D.open)acha('#ceP').innerHTML='<b>Falta enviar.</b> Se o WhatsApp não abriu, toque no botão abaixo e depois em enviar.'},1800)},Math.max(0,620-(performance.now()-o.t)))}};
})();
