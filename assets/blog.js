/* Blog: botão de mandar para alguém (abre o compartilhar do celular, que tem o WhatsApp) */
(function(){
'use strict';
var a=document.querySelector('.bp'),b=document.getElementById('manda');if(!a||!b||!(navigator.share||navigator.clipboard))return;
b.hidden=false;
b.addEventListener('click',function(){var u=location.origin+location.pathname,n=a.dataset.nome;
 if(navigator.share){navigator.share({title:n,text:n,url:u}).catch(function(){});return}
 navigator.clipboard.writeText(u).then(function(){b.textContent='Link copiado';setTimeout(function(){b.textContent='Mandar para alguém'},2200)},function(){b.textContent='Não deu para copiar'})});
})();
