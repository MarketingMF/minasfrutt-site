
/* métricas anônimas (painel master). Sem dados pessoais: só um código aleatório do navegador. */
(function(){var API='https://script.google.com/macros/s/AKfycbzSZsWPFuo4hlWmSHAdlY61sbSFkjT_eGMxfelh20xjgQ_xafBt82FSHpp33ozx3luJOQ/exec';
 window.MF_EV=function(){};
 if(!API||navigator.webdriver||/^\/master\//.test(location.pathname))return;
 try{if(localStorage.getItem('mf-notrack'))return}catch(e){}
 function rid(){return (Math.random().toString(36).slice(2)+Date.now().toString(36)).slice(0,16)}
 var v,s;try{v=localStorage.getItem('mf-vid');if(!v){v=rid();localStorage.setItem('mf-vid',v)}s=sessionStorage.getItem('mf-sid');if(!s){s=rid();sessionStorage.setItem('mf-sid',s)}}catch(e){v=v||rid();s=s||rid()}
 var d=matchMedia('(max-width:820px)').matches||/Mobi|Android/i.test(navigator.userAgent)?'cel':'pc',Q=[],pg=location.pathname;
 function flush(){if(!Q.length)return;var b=JSON.stringify({acao:'ev',v:v,s:s,d:d,e:Q.splice(0,50)});
  if(!(navigator.sendBeacon&&navigator.sendBeacon(API,b)))fetch(API,{method:'POST',body:b,keepalive:true,mode:'no-cors'}).catch(function(){})}
 window.MF_EV=function(t,alvo,valor,extra){Q.push([t,pg,alvo||'',valor==null?'':String(valor),extra||''])};
 addEventListener('visibilitychange',function(){if(document.hidden)flush()});addEventListener('pagehide',flush);setInterval(flush,20000);
 /* origem: só na primeira página da visita */
 var o='';try{if(!sessionStorage.getItem('mf-o')){sessionStorage.setItem('mf-o','1');var u=new URLSearchParams(location.search),us=u.get('utm_source'),r=document.referrer;
  if(us)o=us.toLowerCase();else if(u.get('fbclid'))o='facebook';else if(u.get('gclid'))o='google ads';else if(r){var h=new URL(r).hostname.replace(/^www\.|^m\.|^l\./,'');if(h!==location.hostname)o=/google\./.test(h)?'google':/instagram/.test(h)?'instagram':/facebook|fb\./.test(h)?'facebook':/whatsapp|wa\.me/.test(h)?'whatsapp':h}
  if(!o)o='direto'}}catch(e){}
 MF_EV('pv','','',o);
 document.addEventListener('click',function(e){var a=e.target.closest('a,[data-p]');if(!a)return;
  var lj=a.closest('[data-loja]'),l=lj?lj.getAttribute('data-loja'):'',h=a.getAttribute('href')||'',t='';
  if(a.dataset&&a.dataset.p){MF_EV('ficha',a.dataset.p);return}
  if(/maplink/.test(a.className))t='mapa';else if(/^tel:/.test(h))t='ligar';else if(/linktr|chat\.whatsapp/.test(h)||h==='#vip'||h==='/#vip')t='vip';
  else if(/wa\.me|whatsapp/.test(h))t='whatsapp';else if(/^\/catalogo\/$/.test(h))t='peça agora';else if(/^\/catalogo\/\?c=/.test(h))t='categoria: '+h.split('c=')[1];else if(/^\/fazendinha\/$/.test(h))t='fazendinha (botão)';
  else if(/^\/receitas\/[^\/]+\/$/.test(h))t='receita: '+h.split('/')[2];else if(l&&/^\/[a-z-]+\/$/.test(h))t='ver loja';
  else if(/^https?:/.test(h)&&a.hostname!==location.hostname)t='saída: '+a.hostname.replace(/^www\./,'');
  if(t)MF_EV('clique',t,l)});
 /* tempo na fazendinha: conta só com a aba visível */
 if(/^\/fazendinha\//.test(pg)){var acc=0,last=Date.now();setInterval(function(){var n=Date.now();if(!document.hidden)acc+=(n-last)/1000;last=n;if(acc>=60){MF_EV('fz','','',Math.round(acc));acc=0}},5000);
  addEventListener('visibilitychange',function(){if(document.hidden){acc+=(Date.now()-last)/1000;last=Date.now();if(acc>=3){Q.push(['fz',pg,'',String(Math.round(acc)),'']);acc=0}flush()}else last=Date.now()})}
})();

/* ficha dos produtos */
(function(){var d=document.getElementById('pdlg');if(!d||!window.PROD)return;var G={frutas:'Fruta',legumes:'Legume',verduras:'Verdura'};
 function open(k){var p=PROD[k];if(!p)return;var src=document.querySelector('[data-p="'+k+'"] img');d.querySelector('.pdimg').innerHTML=src?'<img src="'+(src.currentSrc||src.src)+'" alt="">':'';d.querySelector('.pdg').textContent=G[p.g]||'';d.querySelector('.pdn').textContent=p.n;d.querySelector('.pds').textContent='Época: '+p.safra;d.querySelector('.pde').textContent=p.esc;d.querySelector('.pdgu').textContent=p.guarda;d.querySelector('.pddi').textContent=p.dica;var cp=d.querySelector('.pdcomp');if(cp)cp.href=p.k==='verduras'?'/catalogo/?c=Verduras':'/catalogo/?q='+encodeURIComponent(p.n.toLowerCase());var r=d.querySelector('.pdrec');if(p.rec){r.href='/receitas/'+p.rec+'/';r.style.display=''}else r.style.display='none';
  if(d.showModal)d.showModal();else d.setAttribute('open','')}
 document.addEventListener('click',function(e){var t=e.target.closest('[data-p]');if(t&&PROD[t.dataset.p]){e.preventDefault();open(t.dataset.p)}});
 d.querySelector('.pdx').onclick=function(){d.close()};d.addEventListener('click',function(e){if(e.target===d)d.close()});d.querySelector('a[href="#vip"]').addEventListener('click',function(){d.close()});
 var fl=document.querySelector('.pfil');if(fl)fl.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;fl.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});document.querySelectorAll('.pcard').forEach(function(c){c.hidden=b.dataset.g!=='todos'&&c.dataset.g!==b.dataset.g})})})();

(function(){
 var b=document.body,sp=document.getElementById('splash');
 function ready(){b.classList.add('ready')}
 function seen(){try{return sessionStorage.getItem('intro')}catch(e){return null}}
 function mark(){try{sessionStorage.setItem('intro','1')}catch(e){}}
 if(sp){
  var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(rm||seen()){sp.remove();ready()}
  else{b.style.overflow='hidden';var done=false;function close(){if(done)return;done=true;mark();sp.classList.add('out');b.style.overflow='';setTimeout(ready,250);setTimeout(function(){sp.remove()},900)}
   setTimeout(close,2000);sp.querySelector('.skip').onclick=close;sp.addEventListener('click',close)}
 }else ready();
 var nav=document.getElementById('nav');addEventListener('scroll',function(){nav.classList.toggle('sc',scrollY>10)},{passive:true});
 var bu=document.getElementById('burger'),mn=document.getElementById('menu');
 if(bu){bu.onclick=function(){var o=mn.classList.toggle('open');bu.setAttribute('aria-expanded',o)};mn.querySelectorAll('a').forEach(function(a){a.onclick=function(){mn.classList.remove('open');bu.setAttribute('aria-expanded',false)}})}
 var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('vis');io.unobserve(en.target)}})},{threshold:.15});
 document.querySelectorAll('.rv,.vipbox,.tline,.tl').forEach(function(el){io.observe(el)});
 document.querySelectorAll('.rv').forEach(function(el,i){el.style.transitionDelay=((el.dataset.d||0)*0.1)+'s'});
 var pb=document.getElementById('pbg');if(pb&&!matchMedia('(prefers-reduced-motion: reduce)').matches){addEventListener('scroll',function(){var r=pb.parentNode.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)pb.style.transform='translateY('+(r.top*-0.15)+'px)'},{passive:true})}
 var ap=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)||/Macintosh/.test(navigator.userAgent);
 if(ap)document.querySelectorAll('a.maplink[data-apple]').forEach(function(a){a.href=a.dataset.apple});

 // split headings into words
 function split(el){var n=0;(function walk(node){[].slice.call(node.childNodes).forEach(function(c){
   if(c.nodeType===3){var parts=c.textContent.split(/(\s+)/),f=document.createDocumentFragment();parts.forEach(function(p){if(!p)return;if(/^\s+$/.test(p)){f.appendChild(document.createTextNode(p));return}var w=document.createElement('span');w.className='wd';var i=document.createElement('span');i.style.setProperty('--i',n++);i.textContent=p;w.appendChild(i);f.appendChild(w)});node.replaceChild(f,c)}
   else if(c.nodeType===1&&c.tagName!=='BR'){if(c.children.length===0){var w=document.createElement('span');w.className='wd';c.style.setProperty('--i',n++);c.style.display='inline-block';c.style.transform='';node.replaceChild(w,c);w.appendChild(c);c.classList.add('wdi')}else walk(c)}});})(el);el.classList.add('split')}
 document.querySelectorAll('.h2,.band h2,.vipbox h2,.cc h3').forEach(function(h){split(h);io.observe(h)});
 if(window.MFA){var A=MFA;A.chega(document.querySelectorAll('.h2,.rp .cartaz'),A.titulo);document.querySelectorAll('.rc-top .cartaz,.rhero h1').forEach(A.titulo);
  A.chega(document.querySelectorAll('.rp .prato img,.lpg .fg'),A.fruta);document.querySelectorAll('.rc-top .prato img').forEach(function(x,i){if(i)A.fruta(x,i+2)});
  A.chega(document.querySelectorAll('.loja,.tline li,.crer article,.mgrid>div,.phone .msg,.duo>picture,.passos li,.ing li'),A.sobe)}
 // sections on + scrollspy
 var links={};document.querySelectorAll('#menu a').forEach(function(a){var id=(a.getAttribute('href')||'').split('#')[1];if(id)links[id]=a});
 var so=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('on');var a=links[en.target.id];if(a){for(var k in links)links[k].classList.remove('act');a.classList.add('act')}}})},{rootMargin:'-35% 0px -55% 0px'});
 document.querySelectorAll('main section').forEach(function(s){so.observe(s)});
 // progress + light parallax
 var pr=document.getElementById('prog'),p2=document.querySelector('.sobre .p2'),tk=false;
 function onS(){tk=false;var h=document.documentElement.scrollHeight-innerHeight;if(pr)pr.style.transform='scaleX('+(h>0?scrollY/h:0)+')';
   if(p2&&!rmq){var r=p2.getBoundingClientRect();p2.style.translate='0 '+((r.top-innerHeight/2)*-0.08).toFixed(1)+'px'}}
 var rmq=matchMedia('(prefers-reduced-motion: reduce)').matches;
 addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(onS)}},{passive:true});onS();
 // count up
 var cu=new IntersectionObserver(function(es){es.forEach(function(en){if(!en.isIntersecting)return;cu.unobserve(en.target);var b=en.target,t=+b.dataset.n,st=performance.now();(function f(now){var k=Math.min(1,(now-st)/1200);b.textContent=Math.round(t*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)})(st)})});
 document.querySelectorAll('[data-n]').forEach(function(b){if(!rmq){b.textContent='0';cu.observe(b)}});
 var rch=document.querySelectorAll('.rchip');rch.forEach(function(c){c.onclick=function(){rch.forEach(function(x){x.setAttribute('aria-pressed',x===c)});var f=c.dataset.f;document.querySelectorAll('.rcard').forEach(function(r){r.classList.toggle('hide',f!=='all'&&r.dataset.cat!==f)})}});
 var chips=document.querySelectorAll('.chip:not(.rchip)');chips.forEach(function(c){c.onclick=function(){chips.forEach(function(x){x.setAttribute('aria-pressed',x===c)});var f=c.dataset.f;document.querySelectorAll('.loja').forEach(function(l){l.classList.toggle('hide',f!=='all'&&!l.classList.contains(f))})}});
})();

/* topo: loja do aparelho e quantos itens há no pedido (no catálogo, quem cuida disso é catalogo.js) */
(function(){var L={rosario:['Carinho da Terra','Arcos'],barreiro:['Carinho da Terra','Barreiro'],betania:['Carinho da Terra','Betânia'],grajau:['Carinho da Terra','Grajaú'],centro:['Minas Frutt','Centro'],'sagrado-coracao':['Minas Frutt','Sagrado Coração'],'ribeirao-das-neves':['ABC San Marino','Neves']};
 var a=document.getElementById('naLoja'),p=document.getElementById('ped');if(!a||!p)return;
 window.MF_topo=function(){var s={};try{s=JSON.parse(localStorage.getItem('mf-cat-v1')||'{}')||{}}catch(e){}var l=Object.prototype.hasOwnProperty.call(L,s.loja)&&L[s.loja],n=Object.keys(s.cart||{}).length,b=p.querySelector('.ped-n');
  if(l){a.href='/'+s.loja+'/';a.firstChild.textContent=l[0];a.lastChild.textContent=l[1]}b.textContent=n;b.hidden=!n;p.setAttribute('aria-label','Meu pedido'+(n?', '+n+(n>1?' itens':' item'):''))};
 MF_topo();addEventListener('pageshow',MF_topo);addEventListener('storage',MF_topo);document.addEventListener('click',function(){setTimeout(MF_topo,0)});document.addEventListener('change',function(){setTimeout(MF_topo,0)})})();
