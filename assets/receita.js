/* Receitas: filtro da lista, ingredientes ligados ao catálogo, tempo de cada passo e o modo de cozinhar passo a passo. */
(function(){
'use strict';
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};

/* ---------- lista de receitas: tipo e busca ficam no endereço (?tipo=Bebidas, ?q=banana) ---------- */
var L=$('#rLista');
if(L){var B=$$('.chip[data-r]'),Q=$('#rBusca'),tipo='',esp=0,nr=function(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()},
 CS=$$('.rp',L).map(function(c){return{c:c,t:nr(c.textContent+' '+(c.dataset.i||''))}}),
 /* "bananas" acha banana; cada palavra precisa existir na receita, e a palavra pequena é ignorada */
 pal=function(s){return nr(s).split(/[^a-z0-9]+/).filter(function(p){return p.length>2||/\d/.test(p)}).filter(function(p){return !/^(com|sem|para|dos|das|receitas?)$/.test(p)}).map(function(p){return p.length>4?p.replace(/(oes|aes|s)$/,''):p})},
 filtra=function(anda){var n=0,P=pal(Q.value);B.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.r===tipo)});L.classList.toggle('filtrada',!!(tipo||P.length));
  CS.forEach(function(x){var v=(!tipo||x.c.dataset.cat===tipo)&&P.every(function(p){return(' '+x.t).search(new RegExp('[^a-z0-9]'+p))>=0});x.c.hidden=!v;if(v){if(anda)MFA.sobe(x.c,n);n++}});
  $('#rN').textContent=tipo||P.length?(n?n+(n>1?' receitas':' receita'):''):'';$('#rNada').hidden=!!n;
  var u=new URLSearchParams();if(tipo)u.set('tipo',tipo);if(Q.value.trim())u.set('q',Q.value.trim());history.replaceState(null,'',location.pathname+(String(u)?'?'+u:''))};
 B.forEach(function(b){b.addEventListener('click',function(){tipo=b.dataset.r;filtra(true)})});
 Q.addEventListener('input',function(){clearTimeout(esp);esp=setTimeout(filtra,140)});
 Q.form.addEventListener('submit',function(e){e.preventDefault();clearTimeout(esp);filtra(true);Q.blur();if(window.MF_EV&&Q.value.trim())MF_EV('busca_rec',Q.value.trim().slice(0,40))});
 $('#rTodas').addEventListener('click',function(){tipo='';Q.value='';filtra(true);Q.focus()});
 var u0=new URLSearchParams(location.search),t0=u0.get('tipo');if(B.some(function(b){return b.dataset.r===t0}))tipo=t0;Q.value=u0.get('q')||Q.value;if(tipo||Q.value)filtra();return}

var R=$('.rc');if(!R)return;
var nome=R.dataset.nome,esc=MFP.esc,brl=MFP.brl;

/* ---------- mandar para alguém ---------- */
var bm=$('#manda');
if(navigator.share||navigator.clipboard){bm.hidden=false;bm.addEventListener('click',function(){var u=location.origin+location.pathname;if(navigator.share)navigator.share({title:nome,text:nome,url:u}).catch(function(){});
 else navigator.clipboard.writeText(u).then(function(){bm.textContent='Link copiado';setTimeout(function(){bm.textContent='Mandar para alguém'},2200)},function(){bm.textContent='Não deu para copiar'})})}

/* ---------- marcados: continuam marcados se a página recarregar ---------- */
var KM='mf-rec:'+location.pathname,mk={};try{mk=JSON.parse(sessionStorage.getItem(KM)||'{}')||{}}catch(e){}
$$('.ing input').forEach(function(x,i){x.checked=!!mk[i];x.addEventListener('change',function(){mk[i]=x.checked;try{sessionStorage.setItem(KM,JSON.stringify(mk))}catch(e){}})});

/* ---------- ingredientes que a loja vende ---------- */
var C=MFP.carrinho(),P={},F=$('#feira'),I=$$('.ing li[data-p]'),bar=$('#hbar');
/* pedir por unidade: contas em produtos.js */
function item(li){return P[li.dataset.p]}
function linhas(){I.forEach(function(li){var p=item(li),v=p&&C.preco(p),h=$('.ing-c',li);li.style.cssText=p?MFP.estilo(p):'';var q=+C.st.cart[li.dataset.p]||0,b=$('.ing-v',li);if(!b){b=document.createElement('div');b.className='ing-v';h.after(b)}
  b.innerHTML=!v?(p&&C.st.loja?'<small>Não está nesta loja agora</small>':''):'<small>'+esc(p.n)+', '+MFP.risca(p.a)+'<b>'+brl(v)+'/'+p.u+'</b></small>'+(q?'<div class="ct-q sm"><button type="button" data-a="-" aria-label="Diminuir '+esc(p.n)+'">−</button><span>'+C.qtdH(p)+'</span><button type="button" data-a="+" aria-label="Aumentar '+esc(p.n)+'">+</button></div>':'<button type="button" class="mais" data-a="+" aria-label="Colocar '+esc(p.n)+' no carrinho">Colocar '+C.qtd(p,+li.dataset.q)+'</button>')})}
/* o quadro muda com a situação: sem loja, faltando itens ou tudo no carrinho */
function quadro(){var tem=I.filter(function(li){var p=item(li);return p&&C.preco(p)}),fal=tem.filter(function(li){return!C.st.cart[li.dataset.p]}),s=0;F.hidden=false;
 fal.forEach(function(li){s+=C.preco(item(li))*li.dataset.q});
 var sel='<select id="qual"><option value="">Escolha sua loja</option>'+LJ.filter(function(l){return !MFP.parada(l[0])}).map(function(l){return '<option value="'+l[0]+'"'+(l[0]===C.st.loja?' selected':'')+'>'+l[1]+'</option>'}).join('')+'</select>';
 /* quem só quer a receita não precisa escolher loja: a compra fica recolhida até a pessoa pedir */
 if(!C.st.loja&&!quer1){F.classList.add('leve');F.innerHTML='<button type="button" id="verPreco">Ver o preço dos ingredientes nas nossas lojas</button>';return}F.classList.remove('leve');
 var par=!!MFP.fixa&&MFP.parada(MFP.fixa);
 if(par){F.innerHTML='<label for="qual">Pedimos desculpas! Sua loja fez uma pausa nos pedidos pelo site. Para receber os ingredientes, conte com outra loja nossa:</label>'+sel;return}
 F.innerHTML=(MFP.fixa?'<h3>Comprar os ingredientes</h3>':'<label for="qual">'+(C.st.loja?'Comprar na loja':'Escolha a loja para ver o preço dos ingredientes')+'</label>'+sel)+
  (!C.st.loja?'':!tem.length?'<p>Essa loja não tem os ingredientes desta receita no catálogo agora.</p>':!fal.length?'<p id="pronto" tabindex="-1"><b>Já está tudo no carrinho.</b></p>':
  '<button type="button" class="btn" id="todos">'+(fal.length>1?'Colocar os '+fal.length+' no carrinho':'Colocar no carrinho')+'<span>'+brl(Math.round(s*100)/100)+'</span></button><p class="nota">Quantidade aproximada. Você ajusta no carrinho e a loja confere o peso.</p>')}
var quer1=false;
var LJ=[['rosario','Carinho da Terra - Arcos'],['barreiro','Carinho da Terra - Barreiro'],['betania','Carinho da Terra - Betânia'],['grajau','Carinho da Terra - Grajaú'],['centro','Minas Frutt - Centro'],['sagrado-coracao','Minas Frutt - Sagrado Coração'],['ribeirao-das-neves','ABC San Marino - Ribeirão das Neves']];
function pinta(){linhas();quadro();C.barra(bar,P)}
function voa(li){MFA.voa($('.ing-c img',li),bar.firstChild,li.dataset.p)}
F.addEventListener('change',function(e){if(e.target.id!=='qual')return;if(MFP.fixa&&MFP.parada(MFP.fixa)){if(!e.target.value)return;try{sessionStorage.setItem('mf-veio',MFP.fixa)}catch(x){}}C.st.loja=e.target.value||null;C.save();if(window.MF_EV)MF_EV('loja_cat',e.target.value);if(C.st.loja&&MFP.escolhe)MFP.escolhe(C.st.loja);pinta();busca();var q=$('#qual');if(q)q.focus()});
F.addEventListener('click',function(e){if(e.target.id==='verPreco'){quer1=true;quadro();$('#qual').focus();return}if(!e.target.closest('#todos'))return;var n=0;I.forEach(function(li){var p=item(li);if(p&&C.preco(p)&&!C.st.cart[p.id]){C.poe(p,+li.dataset.q);setTimeout(voa,n++*110,li)}});pinta();var b=$('#pronto');if(b)b.focus({preventScroll:true})});
$('.ing').addEventListener('click',function(e){var b=e.target.closest('[data-a]'),li=b&&b.closest('li[data-p]');if(!li)return;var p=item(li),m=b.dataset.a==='+',tinha=C.st.cart[p.id];C.poe(p,m?(tinha?C.passo(p):+li.dataset.q):-C.passo(p));pinta();if(m)voa(li);var f=$('[data-a="'+b.dataset.a+'"]',li)||$('[data-a]',li);if(f)f.focus({preventScroll:true})});
function busca(){var l=C.st.loja;MFP.carrega().then(function(T){if(l!==C.st.loja)return;poe(T)}).catch(function(){})}
function poe(T){P={};T.forEach(function(p){P[p.id]=p});var f=document.activeElement&&document.activeElement.id==='qual';pinta();if(f&&$('#qual'))$('#qual').focus()}
if(I.length){busca();MFP.vigia(poe)}
addEventListener('pageshow',function(e){if(e.persisted){C.le();if(Object.keys(P).length)pinta()}});

/* ---------- tempo: um relógio por vez, continua contando ao trocar de passo ---------- */
var rel=null,som=null;
function mmss(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function bipe(){if(navigator.vibrate)navigator.vibrate([250,120,250,120,400]);if(!som)return;[0,.35,.7].forEach(function(t){var o=som.createOscillator(),g=som.createGain(),a=som.currentTime+t;o.frequency.value=880;g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(.3,a+.02);g.gain.exponentialRampToValueAtTime(.0001,a+.28);o.connect(g).connect(som.destination);o.start(a);o.stop(a+.3)})}
function marca(passo,min){try{som=som||new (window.AudioContext||window.webkitAudioContext)();som.resume()}catch(e){}if(rel)clearInterval(rel.i);rel={p:passo,m:min,ate:Date.now()+min*60000};rel.i=setInterval(tique,250);acorda();tique()}
function para(){if(rel)clearInterval(rel.i);rel=null;tique();if(!M.open)dorme()}
function tique(){var s=rel?(rel.ate-Date.now())/1000:0;if(rel&&s<=0&&!rel.fim){rel.fim=true;clearInterval(rel.i);bipe();setTimeout(function(){$$('.tempo.on',M.open?M:document).forEach(function(b){MFA.festa(b)})},0);$('#rVoz').textContent='Terminou o tempo do passo '+rel.p}
 $$('.tempo').forEach(function(b){var e=rel&&+b.dataset.passo===rel.p;b.classList.toggle('on',!!e);b.innerHTML=!e?'Marcar '+b.dataset.min+'&nbsp;min':rel.fim?'Pronto! Toque para parar':'<b>'+mmss(s)+'</b> Parar'});
 var a=$('#cTempo');if(a){a.hidden=!rel||rel.p===pas;if(rel)a.textContent='Passo '+rel.p+': '+(rel.fim?'pronto!':mmss(s))}}
$$('.passos .tempo').forEach(function(b){b.dataset.passo=b.closest('li').id.split('-')[1];b.hidden=false});
document.addEventListener('click',function(e){var b=e.target.closest('.tempo');if(!b)return;if(rel&&rel.p===+b.dataset.passo)para();else marca(+b.dataset.passo,+b.dataset.min)});

/* ---------- modo cozinhar: um passo por tela, letra grande e tela acesa ---------- */
var M=document.createElement('dialog'),PS=$$('.passos ol>li').map(function(li){var t=$('.tempo',li);return{t:$('p',li).textContent,m:t?t.dataset.min:0}}),pas=1,trava=null,quer=false;
M.className='coz';M.setAttribute('aria-labelledby','cT');document.body.appendChild(M);
var voz=document.createElement('p');voz.id='rVoz';voz.className='so';voz.setAttribute('aria-live','assertive');M.after(voz);
function acorda(){quer=true;if(navigator.wakeLock&&!trava)navigator.wakeLock.request('screen').then(function(w){trava=w;w.addEventListener('release',function(){trava=null})}).catch(function(){})}
function dorme(){quer=false;if(trava)trava.release().catch(function(){});trava=null}
document.addEventListener('visibilitychange',function(){if(!document.hidden&&quer)acorda()});
function passo(n,lado){pas=n;var p=PS[n-1],fim=n===PS.length;M.innerHTML='<div class="coz-t"><h2 id="cT">'+esc(nome)+'</h2><button type="button" class="ct-x" data-c="x" aria-label="Sair do passo a passo">×</button></div><div class="coz-b" aria-hidden="true">'+PS.map(function(x,i){return '<i'+(i<n?' class="on"':'')+'></i>'}).join('')+'</div>'+
 '<div class="coz-p" aria-live="polite"><p class="coz-n">Passo '+n+' de '+PS.length+'</p><p class="coz-x">'+esc(p.t)+'</p>'+(p.m?'<button type="button" class="tempo" data-passo="'+n+'" data-min="'+p.m+'"></button>':'')+'</div><button type="button" class="coz-a" id="cTempo" data-c="t" hidden></button>'+
 '<div class="coz-r"><button type="button" class="btn out" data-c="-"'+(n===1?' disabled':'')+'>Voltar</button><button type="button" class="btn" data-c="'+(fim?'x':'+')+'">'+(fim?'Terminei':'Próximo')+'</button></div>';
 tique();var k=(lado||0)*40;MFA.faz($('.coz-p',M),[{transform:'translateX('+k+'px)',opacity:0},{transform:'none',opacity:1}],{duration:340})}
function anda(d){var n=pas+d;if(n<1||n>PS.length)return;passo(n,d);$('.coz-r [data-c="'+(d>0?'+':'-')+'"]:not([disabled])',M)&&$('.coz-r [data-c="'+(d>0?'+':'-')+'"]',M).focus()||$('.coz-r .btn:last-child',M).focus()}
M.addEventListener('click',function(e){var b=e.target.closest('[data-c]');if(!b)return;var c=b.dataset.c;if(c==='x'){var acabou=pas===PS.length&&b.closest('.coz-r');M.close();if(acabou)MFA.festa($('.rc-g .prato'))}else if(c==='t'){if(rel)passo(rel.p,rel.p<pas?-1:1)}else anda(c==='+'?1:-1)});
M.addEventListener('keydown',function(e){if(e.key==='ArrowRight')anda(1);else if(e.key==='ArrowLeft')anda(-1)});
var x0=null;M.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});M.addEventListener('touchend',function(e){var d=e.changedTouches[0].clientX-x0;if(x0!=null&&Math.abs(d)>60)anda(d<0?1:-1);x0=null});
M.addEventListener('close',function(){if(!rel)dorme();document.body.style.overflow='';$('#cozinhar').focus({preventScroll:true})});
var bc=$('#cozinhar');if(M.showModal){bc.hidden=false;bc.addEventListener('click',function(){passo(rel?rel.p:1);M.showModal();document.body.style.overflow='hidden';acorda();$('.coz-r .btn:last-child',M).focus();if(window.MF_EV)MF_EV('clique','cozinhar: '+location.pathname.split('/')[2])})}
})();
