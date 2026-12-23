/* Catálogo FLV — carrinho e pedido pelo WhatsApp da loja escolhida.
   Os produtos vêm do servidor de preços, que entrega só a loja presa ao aparelho.
   Colunas: codigo,nome,categoria,unidade(kg|un),foto,destaque,descricao,preco
   ("ativo"=não esconde). Só entra produto com foto.
   Sem loja escolhida, a vitrine não mostra preço. Os preços se recarregam a cada 10 minutos. */
(function(){
'use strict';
var CFG=window.CAT_CFG||{},LOJAS=CFG.lojas||[],K='mf-cat-v1';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var brl=function(v){return v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var st={loja:null,cart:{},cat:'Todas',q:''},P=[],PI={},nBusca=0,tBusca=0;var EV=function(){if(window.MF_EV)MF_EV.apply(null,arguments)};
try{var sv=JSON.parse(localStorage.getItem(K)||'{}');st.loja=sv.loja||null;st.cart=sv.cart||{};st.form=sv.form||{};Object.keys(st.cart).forEach(function(k){var q=+st.cart[k];if(!(q>0)||q>999)delete st.cart[k];else st.cart[k]=q})}catch(e){st.form={};st.cart={}}
function save(){try{localStorage.setItem(K,JSON.stringify({loja:st.loja,cart:st.cart,form:st.form}))}catch(e){}}
/* uma loja por cliente: a primeira escolha, ou a do link/QR (?loja=barreiro), fica presa ao aparelho */
(function(){var ha=function(s){return LOJAS.some(function(l){return l.slug===s})};if(st.loja&&!ha(st.loja))st.loja=null;
 var u=new URLSearchParams(location.search),q=u.get('loja'),dentro=false;if(q==null)return;
 try{dentro=!!document.referrer&&new URL(document.referrer).host===location.host}catch(e){}
 if(ha(q)&&(!st.loja||!dentro)){st.loja=q;save()}
 u.delete('loja');try{history.replaceState(history.state,'',location.pathname+(String(u)?'?'+u:'')+location.hash)}catch(e){}})();
function loja(){for(var i=0;i<LOJAS.length;i++)if(LOJAS[i].slug===st.loja)return LOJAS[i];return null}

/* ---------- leitura do CSV ---------- */
function csv(t){var R=[],r=[],f='',q=false;for(var i=0;i<t.length;i++){var c=t[i];
 if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
 else if(c==='"')q=true;else if(c===','||c===';'){r.push(f);f=''}else if(c==='\n'){r.push(f);R.push(r);r=[];f=''}else if(c!=='\r')f+=c}
 if(f||r.length){r.push(f);R.push(r)}var h=R.shift().map(function(x){return x.trim().toLowerCase()});
 return R.filter(function(x){return x.join('').trim()}).map(function(x){var o={};h.forEach(function(k,j){o[k]=(x[j]||'').trim()});return o})}
function num(v){v=String(v||'').replace(/[R$\s]/g,'');if(v.indexOf(',')>=0)v=v.replace(/\./g,'').replace(',','.');return parseFloat(v)||0}
function foto(f){if(!f)return'';if(/^https:\/\//.test(f))return f;if(/\.(jpe?g|png|webp)$/i.test(f))return '/assets/img/catalogo/'+f.replace(/[^a-z0-9.-]/gi,'');return '/assets/img/nossas/'+f.replace(/[^a-z0-9-]/gi,'')+'-640'}
/* baixa só a loja do aparelho; sem loja, os produtos vêm sem preço */
var FONTE='https://script.google.com/macros/s/AKfycbzSZsWPFuo4hlWmSHAdlY61sbSFkjT_eGMxfelh20xjgQ_xafBt82FSHpp33ozx3luJOQ/exec';
var ALL=[],ult=0,REFRESH=10*60*1000;
function load(){var lj=st.loja||'';fetch(FONTE+'?loja='+encodeURIComponent(lj),{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){
 if(!/^codigo,nome/.test(t))throw 0;if(lj!==(st.loja||''))return;
 ALL=csv(t).filter(function(p){return p.nome&&!/^n(ã|a)o$/i.test(p.ativo||'sim')&&p.foto}).map(function(p){var pr={};
  var v=num(p.preco);if(lj&&v>0)pr[lj]=v;
  return{id:String(p.codigo||p.nome),n:p.nome,c:p.categoria||'Outros',u:/kg/i.test(p.unidade)?'kg':'un',pr:pr,f:foto(p.foto),d:/^s/i.test(p.destaque||''),ds:p.descricao||''}});
 ult=Date.now();aplica()}).catch(function(){if(lj===(st.loja||'')&&!ALL.length)$('#ctGrid').innerHTML='<p class="ct-empty">Não conseguimos carregar os produtos agora. Tente de novo em instantes.</p>'})}
/* monta a vitrine da loja escolhida (sem loja: produtos sem preço) */
function aplica(){P=ALL.filter(function(p){return !st.loja||p.pr[st.loja]}).map(function(p){var o={};for(var k in p)o[k]=p[k];o.p=st.loja?p.pr[st.loja]:0;return o});
 PI={};P.forEach(function(p){PI[p.id]=p});
 if(st.loja)Object.keys(st.cart).forEach(function(id){if(!PI[id])delete st.cart[id]});save();
 var dc=$('#ctDica');if(dc)dc.hidden=!!loja();
 cats();grid();bar();if($('#ctDrawer').classList.contains('open'))drawer()}
setInterval(load,REFRESH);
document.addEventListener('visibilitychange',function(){if(!document.hidden&&Date.now()-ult>REFRESH)load()});

/* ---------- vitrine ---------- */
function cats(){var C=['Todas'];P.forEach(function(p){if(C.indexOf(p.c)<0)C.push(p.c)});
 $('#ctCats').innerHTML=C.map(function(c){return '<button class="'+(c===st.cat?'on':'')+'" data-c="'+esc(c)+'">'+esc(c)+'</button>'}).join('')}
function step(p){return p.u==='kg'?0.5:1}
function qtxt(p,q){return p.u==='kg'?(q%1?q.toFixed(1).replace('.',','):q)+' kg':q+(q>1?' un':' un')}
function grid(){var q=st.q.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 var L=P.filter(function(p){return (st.cat==='Todas'||p.c===st.cat)&&(!q||p.n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().indexOf(q)>=0)});
 nBusca=L.length;if(st.cat==='Todas'&&!q)L.sort(function(a,b){return (b.d-a.d)});
 $('#ctGrid').innerHTML=L.length?L.map(function(p){var c=st.cart[p.id]||0;return '<article class="ct-card" data-id="'+esc(p.id)+'">'+
  (p.f?(/\.(jpe?g|png|webp)$/i.test(p.f)||/^https:/.test(p.f)?'<img src="'+esc(p.f)+'" alt="" loading="lazy" width="320" height="427">':'<picture><source type="image/webp" srcset="'+esc(p.f)+'.webp"><img src="'+esc(p.f)+'.jpg" alt="" loading="lazy" width="320" height="427"></picture>'):'<div class="ct-noimg"></div>')+
  (p.d?'<span class="ct-tag">Oferta</span>':'')+'<div class="ct-b"><h3>'+esc(p.n)+'</h3>'+(p.ds?'<p>'+esc(p.ds)+'</p>':'')+
  (!st.loja?'<button class="ct-add" data-a="loja">Ver preço</button></div></article>':'<div class="ct-pr"><b>'+brl(p.p)+'</b><small>/'+(p.u==='kg'?'kg':'un')+'</small></div>'+
  (c?'<div class="ct-q"><button data-a="-" aria-label="Diminuir">−</button><span>'+qtxt(p,c)+'</span><button data-a="+" aria-label="Aumentar">+</button></div>':'<button class="ct-add" data-a="+">Adicionar</button>')+'</div></article>')}).join(''):'<p class="ct-empty">Nenhum produto encontrado.</p>'}
function add(id,dir){var p=PI[id];if(!p)return;if(!st.cart[id]&&dir>0)EV('add',p.n,p.id);var q=(st.cart[id]||0)+dir*step(p);q=Math.round(q*10)/10;if(q<=0)delete st.cart[id];else st.cart[id]=Math.min(q,p.u==='kg'?30:50);save();grid();bar();if($('#ctDrawer').classList.contains('open'))drawer()}
function tot(){var s=0,n=0;Object.keys(st.cart).forEach(function(id){var p=PI[id];if(p){s+=p.p*st.cart[id];n++}});return{s:s,n:n}}
function bar(){var t=tot(),b=$('#ctBar');b.hidden=!t.n||!st.loja;$('#ctBarN').textContent=t.n+(t.n>1?' itens':' item');$('#ctBarV').textContent=brl(t.s);$('#ctBadge').textContent=t.n;$('#ctBadge').hidden=!t.n}

/* ---------- loja ---------- */
function lojaUI(){var l=loja(),B=$('#ctLojaBtn'),T=$('#ctTrocaLoja');B.disabled=!!l;B.classList.toggle('fixa',!!l);if(T)T.hidden=!!l;$('#ctLojaN').textContent=l?l.nome:'Escolha sua loja';
 $('#ctLojas').innerHTML=LOJAS.map(function(x){return '<button class="ct-lj'+(x.slug===st.loja?' on':'')+'" data-l="'+esc(x.slug)+'"><b>'+esc(x.nome)+'</b><small>'+esc(x.end)+(x.whatsapp?'':' · pedidos pelo site em breve')+'</small></button>'}).join('')}
function abreLoja(){if(loja())return;lojaUI();$('#ctLojaDlg').showModal()}

/* ---------- carrinho e pedido ---------- */
function drawer(){var t=tot(),ids=Object.keys(st.cart).filter(function(id){return PI[id]});
 $('#ctItens').innerHTML=ids.length?ids.map(function(id){var p=PI[id],q=st.cart[id];return '<li data-id="'+esc(id)+'"><div><b>'+esc(p.n)+'</b><small>'+brl(p.p)+'/'+p.u+'</small></div><div class="ct-q sm"><button data-a="-">−</button><span>'+qtxt(p,q)+'</span><button data-a="+">+</button></div><em>'+brl(p.p*q)+'</em></li>'}).join(''):'<li class="ct-empty">Seu carrinho está vazio.</li>';
 $('#ctSub').textContent=brl(t.s);$('#ctKgNote').hidden=!ids.some(function(id){return PI[id].u==='kg'});
 var l=loja(),tx=$('#ctTaxa');tx.textContent=l&&l.taxa?'Taxa de entrega: '+brl(l.taxa)+(l.gratis?' (grátis acima de '+brl(l.gratis)+')':''):'A loja confirma a taxa de entrega pelo WhatsApp.';
 var sw=$('#ctSemWa');if(sw)sw.hidden=!l||!!l.whatsapp;
 $('#ctEnviar').disabled=!ids.length||!l||!l.whatsapp}
function abre(){EV('carrinho');drawer();var F=$('#ctForm');Object.keys(st.form).forEach(function(k){var el=F.elements[k];if(!el)return;if(el.length&&el[0]&&el[0].type==='radio'){$$('input[name="'+k+'"]',F).forEach(function(r){r.checked=r.value===st.form[k]})}else el.value=st.form[k]});toggles();$('#ctDrawer').classList.add('open');document.body.classList.add('ct-lock')}
function fecha(){$('#ctDrawer').classList.remove('open');document.body.classList.remove('ct-lock')}
function val(n){var F=$('#ctForm'),el=F.elements[n];if(!el)return'';if(el.length&&el[0]&&el[0].type==='radio'){var r=$('input[name="'+n+'"]:checked',F);return r?r.value:''}return String(el.value||'').trim()}
function toggles(){var e=val('receber')==='Entrega';$('#ctEnd').hidden=!e;$$('#ctEnd [data-req]').forEach(function(i){i.required=e});var d=val('pagamento')==='Dinheiro';$('#ctTroco').hidden=!d}
function guardaForm(){var F=$('#ctForm'),o={};['nome','fone','receber','rua','num','bairro','comp','ref','pagamento','substituir'].forEach(function(k){o[k]=val(k)});st.form=o;save()}
function pedido(e){e.preventDefault();var l=loja();if(!l||!l.whatsapp){abreLoja();return}
 var F=$('#ctForm'),fo=F.elements.fone;fo.setCustomValidity(val('fone').replace(/\D/g,'').length<10?'Informe o WhatsApp com DDD':'');if(!F.reportValidity())return;guardaForm();
 var t=tot(),ids=Object.keys(st.cart).filter(function(id){return PI[id]}),L=[];
 L.push('*Novo pedido pelo site*','Loja: '+l.nome,'');
 L.push('*Itens*');ids.forEach(function(id){var p=PI[id],q=st.cart[id];L.push('• '+qtxt(p,q)+' — '+p.n+' ('+brl(p.p)+'/'+p.u+') = '+brl(p.p*q))});
 L.push('','*Subtotal:* '+brl(t.s));if(ids.some(function(id){return PI[id].u==='kg'}))L.push('_Itens por peso: valor final conforme a pesagem._');
L.push('_Preços e itens conferidos pela loja antes de confirmar o pedido._');
 L.push('','*Cliente:* '+val('nome'),'*WhatsApp:* '+val('fone'));
 if(val('receber')==='Entrega'){L.push('*Receber:* Entrega','*Endereço:* '+val('rua')+', '+val('num')+(val('comp')?' — '+val('comp'):'')+' — '+val('bairro'));if(val('ref'))L.push('*Referência:* '+val('ref'))}else L.push('*Receber:* Retirada na loja');
 var pg=val('pagamento');L.push('*Pagamento:* '+pg+(pg==='Dinheiro'&&val('troco')?' (troco para R$ '+val('troco')+')':''));
 L.push('*Se faltar algum item:* '+val('substituir'));if(val('obs'))L.push('*Observação:* '+val('obs'));
 var url='https://wa.me/'+l.whatsapp+'?text='+encodeURIComponent(L.join('\n'));
 EV('pedido',l.slug,t.s.toFixed(2),ids.map(function(id){return PI[id].n+'~'+st.cart[id]}).join('|'));window.open(url,'_blank','noopener');$('#ctOk').hidden=false}

/* ---------- eventos ---------- */
document.addEventListener('click',function(e){var b=e.target.closest('button,[data-open]');if(!b)return;
 if(b.dataset.a==='loja'){abreLoja();return}
 var card=b.closest('[data-id]');if(card&&b.dataset.a){add(card.dataset.id,b.dataset.a==='+'?1:-1);return}
 if(b.dataset.c!=null&&b.closest('#ctCats')){st.cat=b.dataset.c;cats();grid();return}
 if(b.dataset.l){if(loja())return;st.loja=b.dataset.l;save();EV('loja_cat',st.loja);lojaUI();$('#ctLojaDlg').close();ALL=[];$('#ctGrid').innerHTML='<p class="ct-empty">Carregando produtos...</p>';load();return}
 if(b.id==='ctLojaBtn'||b.id==='ctTrocaLoja'){abreLoja();return}
 if(b.id==='ctBarBtn'||b.id==='ctCartBtn'){if(!st.loja){abreLoja();return}abre();return}
 if(b.id==='ctFecha'||b.id==='ctContinuar'){fecha();return}
 if(b.id==='ctLimpar'){st.cart={};save();grid();bar();drawer();return}
 if(b.id==='ctLojaX'){$('#ctLojaDlg').close()}});
$('#ctBusca').addEventListener('input',function(){st.q=this.value;grid();clearTimeout(tBusca);var q=st.q.trim().toLowerCase();if(q.length>=2)tBusca=setTimeout(function(){EV('busca',q,nBusca)},1500)});
$('#ctForm').addEventListener('change',function(){toggles();guardaForm()});
$('#ctForm').addEventListener('submit',pedido);
$('#ctDrawer').addEventListener('click',function(e){if(e.target===this)fecha()});
lojaUI();bar();load();if(!loja())setTimeout(abreLoja,400);
})();
