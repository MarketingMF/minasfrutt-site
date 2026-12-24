/* Foto do prato pronto. MF_PRATOS (assets/pratos-fotos.js) é gravado pelo painel master; receita sem foto continua com o desenho dos ingredientes. */
(function(){
'use strict';
var D=window.MF_PRATOS||{},B='/assets/img/pratos/',K=Object.keys(D).filter(function(k){return /^[a-z0-9-]+$/.test(k)&&D[k]&&/^[a-z0-9-]+$/.test(D[k].f)});if(!K.length)return;
var eu=(/^\/receitas\/([a-z0-9-]+)\//.exec(location.pathname)||[])[1],H=document.head,s=document.createElement('style'),t=document.createElement('style');if(K.indexOf(eu)<0)eu='';
s.textContent='.prato.foto{filter:none}.prato.foto img:not(.f){display:none}.prato.foto img.f{left:0;top:0;width:100%;height:100%;object-fit:cover;border-radius:14px}@media(hover:hover){.rp:hover .prato.foto img.f{transform:scale(1.025)}}';
/* enquanto a página monta, o desenho dos ingredientes não pisca antes da foto */
t.textContent=K.map(function(k){return '.rp[href="/receitas/'+k+'/"] .prato'}).concat(eu?['.rc-top .prato']:[]).join(',')+'{visibility:hidden}';
H.appendChild(s);H.appendChild(t);
function poe(p,k,capa,nome){var i=new Image(),f=B+D[k].f;i.className='f';i.alt=capa?'Foto do prato pronto: '+nome:'';i.decoding='async';
 if(capa){i.fetchPriority='high';i.sizes='(max-width:900px) 94vw, 45vw';i.srcset=f+'-p.jpg 720w, '+f+'.jpg 1344w';p.removeAttribute('aria-hidden')}else i.loading='lazy';
 i.onerror=function(){p.classList.remove('foto');i.remove();if(capa)p.setAttribute('aria-hidden','true')};
 p.classList.add('foto');p.appendChild(i);i.src=f+(capa?'.jpg':'-p.jpg')}
function monta(){K.forEach(function(k){document.querySelectorAll('.rp[href="/receitas/'+k+'/"] .prato').forEach(function(p){poe(p,k)})});
 if(eu){var p=document.querySelector('.rc-top .prato'),r=document.querySelector('.rc');if(p&&r)poe(p,eu,true,r.dataset.nome);
  /* o Google recebe a foto de verdade primeiro */
  document.querySelectorAll('script[type="application/ld+json"]').forEach(function(x){try{var j=JSON.parse(x.textContent);if(j['@type']!=='Recipe')return;j.image=[location.origin+B+D[eu].f+'.jpg'].concat(j.image||[]);x.textContent=JSON.stringify(j)}catch(e){}})}
 t.remove()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',monta);else monta();
})();
