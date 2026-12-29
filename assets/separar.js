/* Painel de separação de pedidos (uso da equipe da loja).
   Fala com o Apps Script do catálogo. Quem decide o que cada pessoa vê é o servidor; aqui não há nenhuma senha.
   As marcações entram numa fila no aparelho (F) e são mandadas aos poucos: se a internet cair, nada se perde. */
(function(){
'use strict';
if(window.top!==window.self){document.documentElement.innerHTML='';return}
var API=MFP.fonte,esc=MFP.esc,brl=MFP.brl,$=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var KS='mf-sep-s',KF='mf-sep-f',LOJA={rosario:'Carinho da Terra - Arcos',barreiro:'Carinho da Terra - Barreiro',betania:'Carinho da Terra - Betânia',grajau:'Carinho da Terra - Grajaú',centro:'Minas Frutt - Centro','sagrado-coracao':'Minas Frutt - Sagrado Coração','ribeirao-das-neves':'ABC San Marino - Ribeirão das Neves'};
/* quem acompanha a rede tem a loja 'todas'; FL é a loja escolhida no filtro */
function rede7(){return S&&S.l==='todas'}
function nLoja(l){return l==='todas'?'Todas as lojas':LOJA[l]||l}
function le(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
function poe(k,v){try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var S=le(KS),F=le(KF)||{},L=null,O=null,aba='fazer',so=false,ruim='',TR=null,RAS={},FL='',LINK=/^#P[A-Z2-9]{10}$/.test(location.hash);
var D=$('#spDlg'),C=$('#spCorpo'),T=$('#spTopo');

function api(o){var s=S&&S.s;if(o.acao!=='sep_login')o.sep=s;
 return fetch(API,{method:'POST',body:JSON.stringify(o)}).then(function(r){if(!r.ok)throw 0;return r.json()}).catch(function(){var e=new Error('Sem conexão agora. Tente de novo.');e.rede=true;throw e}).then(function(j){
  if(j.ok)return j;
  if(j.erro==='sessao'&&S&&S.s===s){sai();$('#spErro').textContent='Entre de novo para continuar.'}
  var e=new Error(j.erro==='sessao'?'Entre de novo para continuar.':j.erro||'Não deu certo. Tente de novo.');e.j=j;throw e})}
function aviso(t){var a=$('#spAviso');a.textContent=t;a.hidden=false;clearTimeout(aviso.t);aviso.t=setTimeout(function(){a.hidden=true},3200)}

/* ---------- entrada ---------- */
function tela(){$('#spLogin').hidden=!!S;$('#spApp').hidden=!S;if(S)rota();else{D.close();$('#spU').focus()}}
function sai(){S=null;L=null;O=null;TR=null;FL='';aba='fazer';poe(KS,null);T.innerHTML=C.innerHTML='';tela()}
$('#spForm').addEventListener('submit',function(e){e.preventDefault();var b=$('#spEntrar'),u=$('#spU').value.trim().toLowerCase();b.disabled=true;b.textContent='Entrando…';$('#spErro').textContent='';
 api({acao:'sep_login',usuario:u,senha:$('#spS').value}).then(function(j){if(F.u!==u){F={u:u};poe(KF,F)}S={s:j.sep,n:j.nome,l:j.loja};if(rede7())aba='lojas';poe(KS,S);$('#spS').value='';tela();manda()})
 .catch(function(x){$('#spErro').textContent=x.message}).then(function(){b.disabled=false;b.textContent='Entrar'})});

/* ---------- números e datas ---------- */
function n3(v,c){return v.toLocaleString('pt-BR',{minimumFractionDigits:c||0,maximumFractionDigits:3})}
function qt(u,q){return u==='kg'?n3(q)+' kg':q+' un'}
/* pedir por unidade: x[7] = quantas unidades o cliente pediu de um produto vendido por kg */
function qtp(p){return p.un?MFP.unTxt(p,p.un):qt(p.u,p.q)}
function pesado(u,q){return u==='kg'?n3(q,3)+' kg':q+' un'}
function ar(v){return Math.round(v*100)/100}
/* aceita 1,48  1.48  e também a balança em gramas: 1480 */
function peso(t){t=String(t).trim().replace(/\s|kg/gi,'');if(!t)return null;var g=/^\d{3,5}$/.test(t),v=g?+t/1000:/^\d{0,3}([.,]\d{1,3})?$/.test(t)?parseFloat(t.replace(',','.')):NaN;return v>0&&v<=99?Math.round(v*1000)/1000:NaN}
var fd=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit'}),fh=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit'});
function quando(h){var d=fd.format(h),n=Date.now();return (d===fd.format(n)?'Hoje':d===fd.format(n-864e5)?'Ontem':d)+', '+fh.format(h)}
function cod(id){return '#'+id.slice(1,5)}
function vezes(n,a,b){return n+' '+(n===1?a:b)}
var OK='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#2f6b12"/><path d="M6.500 12.500l3.700 3.600 7.300-7.700" fill="none" stroke="#fff" stroke-width="2.600"/></svg>',
 NAO='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#a3180f"/><path d="M8 8l8 8M16 8l-8 8" fill="none" stroke="#fff" stroke-width="2.600"/></svg>';
function vazio(t,x,b){return '<div class="sp-vazio"><b>'+esc(t)+'</b>'+esc(x||'')+(b||'')+'</div>'}
var DENOVO='<br><button type="button" class="sp-b" data-a="denovo">Tentar de novo</button>';

/* ---------- lista ---------- */
function rota(){D.close();var id=location.hash.slice(1);if(/^P[A-Z2-9]{10}$/.test(id))abre(id);else{O=null;LINK=false;lista()}}
window.addEventListener('hashchange',function(){if(S)rota()});
function daLoja(p){return !FL||p.l===FL}
function topoLista(){if(!rede7()){FL='';if(aba==='lojas')aba='fazer'}var n=function(f){return L?L.filter(daLoja).filter(f).length:0},A=(rede7()?[['lojas','Lojas',function(){return false}]]:[]).concat([['fazer','Para separar',aFazer],['pronto','Prontos',function(p){return etp(p)==='pronto'}]],abasE(),[['cancelado','Descartados',function(p){return p.st==='cancelado'}]]);
 T.innerHTML='<div class="sp-l1"><div><b>'+esc(nLoja(S.l))+'</b><small>'+esc(S.n)+'</small></div><button type="button" data-a="sair">Sair</button></div><div class="sp-abas">'+A.map(function(a){var q=n(a[2]);return '<button type="button" data-aba="'+a[0]+'" aria-pressed="'+(aba===a[0])+'">'+a[1]+(q?' ('+q+')':'')+'</button>'}).join('')+'</div>'}
function aFazer(p){return p.st==='novo'||p.st==='separando'}
function lista(quieto){if(!L){topoLista();C.innerHTML=vazio('Carregando os pedidos…')}else if(!quieto)pLista();
 return api({acao:'lista'}).then(function(j){L=j.pedidos;ENT=!!j.ent;S.n=j.nome;S.l=j.loja;poe(KS,S);ruim='';if(!O)pLista()}).catch(function(x){if(!S||O)return;if(L){ruim=x.message;pLista()}else C.innerHTML=vazio('Não conseguimos abrir a lista.',x.message,DENOVO)})}
/* quem agendou a retirada entra na fila pela hora de começar a separar; os outros, pela hora do pedido */
function vez(p){return MFH.comeca(p.r.ret,p.l||S.l)||p.h}
function retira(r,feito){var t=MFH.curto(r);return t?(!feito&&MFH.passou(r)?'Passou do horário de retirar: ':'Retirar ')+t:''}
function resumo(r){var q=[];if(r.kg)q.push(qt('kg',r.kg));if(r.un)q.push(r.un+(r.un>1?' unidades':' unidade'));return vezes(r.ni,'produto','produtos')+': '+q.join(' e ')}
/* uma linha por loja, a que tem pedido esperando há mais tempo primeiro */
function pLojas(){var hoje=fd.format(Date.now()),R=Object.keys(LOJA).map(function(k){var P=L.filter(function(p){return p.l===k}),H=P.filter(function(p){return fd.format(p.h)===hoje&&p.st!=='cancelado'}),f=P.filter(aFazer);
  return{k:k,n:f.filter(function(p){return p.st==='novo'}).length,s:f.filter(function(p){return p.st==='separando'}).length,v:f.reduce(function(m,p){return Math.min(m,p.h)},Infinity),h:H.length,pr:H.filter(function(p){return p.st==='pronto'}).length,t:ar(H.reduce(function(t,p){return t+(p.st==='pronto'?p.r.t:p.r.v)||t},0))}});
 R.sort(function(a,b){return a.v===b.v?b.h-a.h:a.v-b.v});var s=function(c){return R.reduce(function(t,r){return t+r[c]},0)};
 return '<p class="sp-dia"><b>Hoje: '+vezes(s('h'),'pedido','pedidos')+'</b>'+(s('h')?vezes(s('pr'),'pronto','prontos')+', '+brl(ar(s('t'))):'Somando as sete lojas')+'</p><div class="sp-peds">'+R.map(function(r){var e=[];if(r.n)e.push(r.n+' para separar');if(r.s)e.push(r.s+' em separação');
  return '<button type="button" class="sp-ped" data-l="'+r.k+'"><b class="lj">'+esc(LOJA[r.k])+'</b><span class="q">'+(e.join(', ')||'Nada esperando')+'</span>'+(e.length?'<span class="d">Mais antigo: '+quando(r.v)+'</span>':'')+'<span class="d">'+(r.h?'Hoje: '+vezes(r.h,'pedido','pedidos')+', '+vezes(r.pr,'pronto','prontos')+', '+brl(r.t):'Nenhum pedido hoje')+'</span></button>'}).join('')+'</div>'}
function filtro(){return rede7()?'<label class="sp-lj">Loja<select id="spLj"><option value="">Todas as lojas</option>'+Object.keys(LOJA).map(function(k){return '<option value="'+k+'"'+(FL===k?' selected':'')+'>'+esc(LOJA[k])+'</option>'}).join('')+'</select></label>':''}
function pLista(){topoLista();if(aba==='lojas'){C.innerHTML=(ruim?'<p class="sp-rede" role="status">'+esc(ruim)+' Os números podem estar desatualizados.</p>':'')+pLojas();return}
 var M=L.filter(daLoja).filter(aba==='fazer'?aFazer:function(p){return etp(p)===aba});if(aba==='fazer')M.sort(function(a,b){return vez(a)-vez(b)||a.h-b.h});
 C.innerHTML=(ruim?'<p class="sp-rede" role="status">'+esc(ruim)+' A lista pode estar desatualizada.</p>':'')+filtro()+(M.length?'<div class="sp-peds">'+M.map(function(p){var r=p.r;
  return '<div class="sp-cx"><button type="button" class="sp-ped" data-p="'+esc(p.id)+'"><b>'+esc(r.n||'Sem nome')+'</b><span class="hr">'+quando(p.h)+'</span>'+(rede7()&&!FL?'<span class="d lj">'+esc(nLoja(p.l))+'</span>':'')+'<span class="q">'+resumo(r)+'</span>'+(r.ret?'<span class="ret'+(p.st!=='pronto'&&MFH.passou(r.ret)?' tarde':'')+'">'+esc(retira(r.ret,p.st==='pronto'))+'</span>':'')+'<span class="d">'+cod(p.id)+' · '+esc(r.r)+(r.b?' · '+esc(r.b):'')+(p.st==='pronto'?' · '+brl(r.t||0):'')+'</span>'+
  (p.st==='separando'?'<span class="d">'+esc(r.q||'')+': '+r.f+' de '+r.ni+'</span><span class="sp-barra"><i style="width:'+r.f/r.ni*100+'%"></i></span>':'')+(p.st==='novo'&&!r.w?'<span class="z">Confira se a mensagem chegou no WhatsApp</span>':'')+'</button>'+avB(p)+'</div>'}).join('')+'</div>':
  aba==='fazer'?vazio('Nenhum pedido para separar.','Os pedidos do site aparecem aqui assim que o cliente envia.'):vazio(EN[aba],'Os pedidos ficam guardados por 30 dias.'))}

/* ---------- pedido ---------- */
function abre(id,quieto){if(!quieto){O=null;RAS={};so=false;T.innerHTML=cab('Pedido '+cod(id),'');C.innerHTML=vazio('Abrindo o pedido…');scrollTo(0,0)}
 var l=LINK;return api({acao:'abre',id:id,link:l?1:0}).then(function(j){if(location.hash.slice(1)!==id)return;LINK=false;recebe(j.pedido,quieto)}).catch(function(x){if(!S||quieto||location.hash.slice(1)!==id)return;C.innerHTML=vazio('Não abrimos esse pedido.',x.message,x.rede?DENOVO:'')})}
/* junta o que veio do servidor com o que ainda está na fila deste aparelho */
function recebe(p,quieto){if('e' in p)ENT=true;var velho=O;p.s.it=p.s.it||{};var m=F[p.id]||{};if(p.st==='pronto'||p.st==='cancelado'){delete F[p.id];poe(KF,F)}else Object.keys(m).forEach(function(i){aplica(p,i,m[i])});O=p;
 if(!quieto||!velho||velho.st!==p.st){pinta();return}
 p.p.it.forEach(function(_,i){if(JSON.stringify(velho.s.it[i])!==JSON.stringify(p.s.it[i]))pItem(i)});conta()}
function aplica(p,i,y){if(y.s)p.s.it[i]=y;else delete p.s.it[i]}
function cab(t,s){return '<div class="sp-l1"><button type="button" class="sp-volta" data-a="volta" aria-label="Voltar para a lista"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3"/></svg></button><div><b>'+esc(t)+'</b><small>'+esc(s)+'</small></div></div>'}
function prod(i){var x=O.p.it[i];return{id:x[0],n:MFP.nome(x[1]),u:x[2],q:x[3],p:x[4],f:MFP.foto(x[5]),c:x[6]||'Outros',un:x[7]||0}}
function prodT(y){return{id:y.c,n:MFP.nome(y.n),u:y.u,p:y.p,f:MFP.foto(y.f)}}
function foto(p,g){return p.f?MFP.img(p,'',true,g):'<span class="fru sem"></span>'}
function valor(i){var x=O.p.it[i],y=O.s.it[i]||{s:'ok'};return y.s==='falta'?0:ar((y.s==='troca'?y.p:x[4])*(y.q||x[3]))}
function total(){return ar(O.p.it.reduce(function(s,_,i){return s+valor(i)},0))}
function feitos(){return O.p.it.filter(function(_,i){return O.s.it[i]}).length}

function pinta(){var p=O.p,kg=0,un=0,G=[];T.innerHTML=cab(p.nome||'Sem nome',(rede7()?nLoja(O.l)+' · ':'Pedido ')+cod(O.id)+' · '+quando(O.h))+'<div class="sp-barra"><i id="spBar"></i></div>';
 if(O.st==='pronto'||O.st==='cancelado'){fim();return}
 p.it.forEach(function(x,i){if(x[2]==='kg')kg+=x[3];else un+=x[3];if(G.indexOf(prod(i).c)<0)G.push(prod(i).c)});
 C.innerHTML='<div id="spRede"></div><div class="sp-info"><p class="t">'+resumo({ni:p.it.length,kg:Math.round(kg*10)/10,un:un})+'</p><p>'+esc(p.receber)+(p.bairro||p.cidade?' · '+esc([p.bairro,p.cidade].filter(Boolean).join(', ')):'')+'</p>'+(p.ret?'<p class="ret">'+esc(retira(p.ret))+'</p>':'')+(p.sub?'<p>Se faltar: <b>'+esc(p.sub.toLowerCase())+'</b></p>':'')+'</div>'+
  (p.obs?'<div class="sp-obs"><b>O cliente pediu</b><p>'+esc(p.obs)+'</p></div>':'')+(p.fora?'<div class="sp-obs"><b>Atenção</b><p>'+vezes(p.fora,'produto deste pedido não veio','produtos deste pedido não vieram')+' para o painel. Confira na mensagem do WhatsApp.</p></div>':'')+
  IMPB+'<div class="sp-fil"><label><input type="checkbox" id="spSo"'+(so?' checked':'')+'>Mostrar só o que falta</label><button type="button" class="sp-link" data-a="descarta">Descartar</button></div>'+
  G.map(function(c){return '<section><h2 class="sp-sec">'+esc(c)+'</h2><div class="sp-its">'+p.it.map(function(_,i){return prod(i).c===c?'<article class="sp-it" id="spI'+i+'" data-i="'+i+'"></article>':''}).join('')+'</div></section>'}).join('')+
  '<div class="sp-pe"><div><small id="spFalta"></small><b id="spTot"></b></div><button type="button" class="sp-b cheio" id="spFecha" data-a="fecha">Fechar pedido</button></div>';
 p.it.forEach(function(_,i){pItem(i)});conta();rede()}
function pItem(i){var e=$('#spI'+i);if(!e)return;var p=prod(i),y=O.s.it[i],h,r=RAS[i];e.style.cssText=MFP.estilo(p);e.className='sp-it'+(y?y.s==='falta'?' nao':' feito':'');
 if(!y)h='<p class="sp-qt">'+qtp(p)+'<small>'+(p.un?'cerca de '+MFP.kg(p.q)+'<br>':'')+brl(p.p)+'/'+p.u+'</small></p>'+(p.u==='kg'?
   '<div class="sp-peso"><label>Peso na balança<input inputmode="decimal" autocomplete="off" maxlength="8" placeholder="'+n3(p.q,3)+'" value="'+esc(r||'')+'" data-peso></label><button type="button" class="sp-b cheio" data-a="ok">Separei</button><p class="eco" aria-live="polite" hidden></p></div>':
   '<div class="sp-un"><div class="sp-qn"><button type="button" data-a="-" aria-label="Diminuir">−</button><span>'+(r||p.q)+'</span><button type="button" data-a="+" aria-label="Aumentar">+</button></div><button type="button" class="sp-b cheio" data-a="ok">Separei</button></div>')+
   '<div class="sp-ac"><button type="button" class="sp-link" data-a="falta">Faltou</button><button type="button" class="sp-link" data-a="troca">Trocar</button></div>';
 else{var t=y.s==='troca'?prodT(y):null;h='<p class="sp-res">'+(y.s==='falta'?NAO+'<span>Faltou<small>Pedido: '+qtp(p)+'</small></span>':OK+'<span>'+(t?'Trocado por '+esc(t.n)+' (código '+esc(t.id)+'), '+pesado(t.u,y.q):y.q?pesado(p.u,y.q):qtp(p))+'<small>'+(p.u==='kg'&&!t&&!y.q?'Sem peso da balança. ':'')+(t||y.q&&y.q!==p.q?'Pedido: '+qtp(p)+'. ':'')+brl(valor(i))+'</small></span>')+'</p><div class="sp-ac"><button type="button" class="sp-link" data-a="desfaz">Desfazer</button></div>'}
 e.innerHTML='<button type="button" class="sp-ft" data-a="foto" aria-label="Ver a foto grande: '+esc(p.n)+'">'+foto(p)+'</button><div class="sp-tx"><h3>'+esc(p.n)+'<small class="cod">Código '+esc(p.id)+'</small></h3>'+h+'</div>';eco(i);filtra()}
function filtra(){$$('.sp-it').forEach(function(e){e.hidden=so&&!!O.s.it[e.dataset.i]});$$('#spCorpo section').forEach(function(s){s.hidden=!$('.sp-it:not([hidden])',s)})}
function conta(){if(!$('#spTot'))return;var f=feitos(),n=O.p.it.length;$('#spBar').style.width=f/n*100+'%';$('#spTot').textContent=brl(total());$('#spFalta').textContent=f<n?(n-f>1?'Faltam ':'Falta ')+(n-f)+' de '+n:'Tudo marcado';$('#spFecha').disabled=f<n}
function eco(i){var e=$('#spI'+i),c=e&&$('[data-peso]',e),x=c&&$('.eco',e);if(!c)return;var v=peso(c.value),p=prod(i),m='',r=false;if(v!==null&&isNaN(v)){m='Confira o peso. Exemplo: 1,480';r=true}else if(v){m=pesado('kg',v)+' = '+brl(ar(v*p.p));if(v>p.q*2||v<p.q/2)m+='. Bem diferente do pedido, confira.'}x.textContent=m;x.hidden=!m;x.classList.toggle('ruim',r)}

/* ---------- imprimir ---------- */
/* a lista vai para uma folha própria (#spImp), sem fotos; serve para A4 e para a bobina de 80 mm */
var IMPB='<button type="button" class="sp-b sp-imp" data-a="imprime"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 9V3h10v6M7 17H3V9h18v8h-4M7 14h10v7H7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>Imprimir lista</button>';
function folha(){var e=$('#spImp'),tem=!!(S&&O&&O.p);document.body.classList.toggle('imp',tem);if(!tem){e.innerHTML='';return}
 var p=O.p,G=[],kg=0,un=0;p.it.forEach(function(x,i){if(x[2]==='kg')kg+=x[3];else un+=x[3];if(G.indexOf(prod(i).c)<0)G.push(prod(i).c)});
 e.innerHTML='<h1>'+esc(p.nome||'Sem nome')+'</h1><p><b>Pedido '+cod(O.id)+'</b> · '+quando(O.h)+' · '+esc(nLoja(O.l||S.l))+'</p><p>'+esc(p.receber)+(p.bairro||p.cidade?' · '+esc([p.bairro,p.cidade].filter(Boolean).join(', ')):'')+''+(window.MFH&&p.ret?' · <b>'+esc(MFH.texto(p.ret))+'</b>':'')+'</p>'+(p.sub?'<p>Na falta de item: <b>'+esc(p.sub.toLowerCase())+'</b></p>':'')+(p.obs?'<p class="ob"><b>O cliente pediu:</b> '+esc(p.obs)+'</p>':'')+(p.fora?'<p class="ob"><b>Atenção:</b> '+vezes(p.fora,'produto não veio','produtos não vieram')+' para o painel. Confira no WhatsApp.</p>':'')+
 '<table><thead><tr><th>Código</th><th>Produto</th><th>Pedido</th><th>Separado</th></tr></thead>'+G.map(function(c){return '<tbody><tr><th colspan="4" class="g">'+esc(c)+'</th></tr>'+p.it.map(function(_,i){var x=prod(i),y=O.s.it[i],t;if(x.c!==c)return '';t=y&&y.s==='troca'?prodT(y):null;
  return '<tr><td>'+esc(x.id)+'</td><td>'+esc(x.n)+(t?'<br><b>Trocado por '+esc(t.id)+' '+esc(t.n)+'</b>':'')+'</td><td class="n">'+qtp(x)+(x.un?'<br>cerca de '+MFP.kg(x.q):'')+'</td><td class="n">'+(!y?'<i></i>':y.s==='falta'?'Faltou':t?pesado(t.u,y.q):y.q?pesado(x.u,y.q):'Sim')+'</td></tr>'}).join('')+'</tbody>'}).join('')+'</table>'+
 '<p class="tt"><b>'+resumo({ni:p.it.length,kg:Math.round(kg*10)/10,un:un})+'</b><br>'+(O.st==='pronto'?'Total: ':'Total até agora: ')+brl(total())+'</p><p class="as">Separado por:'+(O.s.quem&&O.s.quem.length?' '+esc(O.s.quem.join(', ')):' ______________________')+'</p>'}
window.addEventListener('beforeprint',folha);

/* ---------- marcar e mandar ---------- */
function marca(i,y){if(!O)return;var id=O.id;aplica(O,i,y);delete RAS[i];F[id]=F[id]||{};F[id][i]=y;poe(KF,F);if(O.st==='novo')O.st='separando';pItem(i);conta();acorda();clearTimeout(marca.t);marca.t=setTimeout(manda,500)}
var indo=null,caiu=false;
function manda(){if(indo)return indo.then(manda);if(!S)return Promise.resolve();var id=Object.keys(F).filter(function(k){return k!=='u'&&Object.keys(F[k]).length})[0];if(!id)return Promise.resolve();var m=JSON.parse(JSON.stringify(F[id]));
 indo=api({acao:'salva',id:id,m:m}).then(function(j){solta(id,m);caiu=false;if(O&&O.id===id)recebe(j.pedido,true)},function(x){
  if(x.j&&x.j.erro==='sessao')return;
  /* sem internet ou servidor ocupado: guarda e tenta de novo. Pedido fechado ou que não existe mais: não insiste */
  if(x.rede||!/^(fechado$|Esse pedido)/.test(x.j.erro)){caiu=true;return}{solta(id,m);if(O&&O.id===id){aviso(x.j&&x.j.erro==='fechado'?'Esse pedido já foi fechado por outra pessoa.':x.message);if(x.j&&x.j.pedido)recebe(x.j.pedido,true)}}})
 .then(function(){indo=null;rede();if(!caiu&&S)return manda()});return indo}
function solta(id,m){var f=F[id]||{};Object.keys(m).forEach(function(i){if(JSON.stringify(f[i])===JSON.stringify(m[i]))delete f[i]});if(!Object.keys(f).length)delete F[id];poe(KF,F)}
function rede(){var e=$('#spRede');if(e)e.innerHTML=caiu?'<p class="sp-rede" role="status">Sem conexão agora. Pode continuar: suas marcações estão guardadas neste aparelho e vão quando a conexão voltar.</p>':''}
setInterval(function(){if(caiu)manda()},8000);window.addEventListener('online',function(){manda()});
/* de tempos em tempos busca o que mudou, sem atrapalhar quem está digitando ou com janela aberta */
function atualiza(){if(!S||document.hidden||D.open||indo||caiu)return;if(!O){if(!location.hash.slice(1))lista(true)}else if(O.st==='novo'||O.st==='separando'){if(!/INPUT|TEXTAREA/.test((document.activeElement||{}).tagName||''))abre(O.id,true)}}
setInterval(atualiza,45000);document.addEventListener('visibilitychange',function(){atualiza();if(!document.hidden&&acorda.on){acorda.on=false;acorda()}});
/* a tela não apaga no meio da separação */
function acorda(){if(acorda.on||!navigator.wakeLock)return;acorda.on=true;navigator.wakeLock.request('screen').catch(function(){acorda.on=false})}

/* ---------- janelas ---------- */
var X='<button type="button" class="sp-x" data-a="x" aria-label="Fechar">×</button>';
function janela(h,cls,est){D.className='sp-dlg '+(cls||'');D.style.cssText=est||'';D.innerHTML=X+h;if(!D.open)D.showModal();D.scrollTop=0}
function jFoto(i){var p=prod(i),d=MFP.dica(p);janela('<h2>'+esc(p.n)+'</h2>'+foto(p,true)+'<p class="sp-qt">'+qt(p.u,p.q)+'<small>código '+esc(p.id)+'</small></p>'+(d?'<dl><dt>Como escolher</dt><dd>'+esc(d.esc)+'</dd></dl>':''),'foto',MFP.estilo(p))}
var TI=0,TS=null;
function jTroca(i){TI=i;TS=null;var p=prod(i);janela('<h2>Trocar '+esc(p.n)+' por</h2>'+(O.p.sub?'<p class="sp-nota">O cliente escolheu: '+esc(O.p.sub.toLowerCase())+'.</p>':'')+'<div class="sp-tr"><input type="search" id="spBu" placeholder="Buscar por nome ou código" aria-label="Buscar por nome ou código" autocomplete="off"></div><div class="sp-tr" id="spTr"><p class="sp-nota">Carregando os produtos…</p></div>');
 var lj=O.l||S.l;(TR&&TR.l===lj?Promise.resolve():api({acao:'produtos',loja:lj}).then(function(j){TR=j.produtos.map(function(x){return{id:x[0],n:MFP.nome(x[1]),u:x[2],p:x[3],f:MFP.foto(x[4]),c:x[5]}});TR.l=lj})).then(lTroca).catch(function(x){var e=$('#spTr');if(e)e.innerHTML='<p class="sp-erro">'+esc(x.message)+'</p>'})}
/* sem busca, mostra primeiro os do mesmo tipo (outra uva no lugar da uva) e depois os da mesma parte da loja */
function lTroca(){var e=$('#spTr');if(!e)return;var p=prod(TI),q=MFP.norm($('#spBu').value).trim(),w=MFP.norm(p.n).split(' ')[0],M=TR.filter(function(x){return x.id!==p.id&&(q?MFP.norm(x.n).indexOf(q)>=0||x.id===q:x.c===p.c)});
 M.sort(function(a,b){var A=MFP.norm(a.n).split(' ')[0]===w,B=MFP.norm(b.n).split(' ')[0]===w;return B-A||a.n.localeCompare(b.n,'pt')});
 e.innerHTML=M.length?M.slice(0,30).map(function(x){return '<button type="button" data-t="'+esc(x.id)+'" style="'+MFP.estilo(x)+'">'+(x.f?MFP.img(x,''):'<span class="fru sem"></span>')+'<span>'+esc(x.n)+'<small class="cod">Código '+esc(x.id)+'</small></span><small>'+brl(x.p)+'/'+x.u+'</small></button>'}).join(''):'<p class="sp-nota">Nenhum produto com esse nome nesta loja.</p>'}
function cTroca(id){var x=TR.filter(function(t){return t.id===id})[0],p=prod(TI);if(!x)return;TS=x;var q=x.u===p.u?x.u==='kg'?n3(p.q,3):p.q:x.u==='kg'?'':1;
 janela('<h2>'+esc(x.n)+'</h2><p class="sp-nota">No lugar de '+esc(p.n)+', '+qtp(p)+'</p><form class="sp-conf" id="spCf" style="'+MFP.estilo(x)+'">'+foto(x)+'<label>'+(x.u==='kg'?'Peso na balança (kg)':'Quantas unidades')+'<input id="spCq" inputmode="'+(x.u==='kg'?'decimal':'numeric')+'" autocomplete="off" maxlength="8" value="'+q+'"></label><p class="sp-erro" id="spCe" role="alert"></p><button class="sp-b cheio">Confirmar troca</button></form>')}
D.addEventListener('submit',function(e){e.preventDefault();var t=$('#spCq').value,v=TS.u==='kg'?peso(t):/^\d{1,3}$/.test(t.trim())&&+t>0?+t:NaN;if(!v){$('#spCe').textContent=TS.u==='kg'?'Escreva o peso. Exemplo: 1,480':'Escreva a quantidade.';return}
 marca(TI,{s:'troca',c:TS.id,n:TS.n,u:TS.u,p:TS.p,f:TS.f,q:v});D.close()});
D.addEventListener('input',function(e){if(e.target.id==='spBu')lTroca()});
D.addEventListener('click',function(e){if(e.target===D)D.close()});

/* ---------- entrega: depois de fechado, o separador avança a etapa e o cliente vê em /acompanhar/ ---------- */
/* ENT só liga quando o servidor sabe guardar a etapa (campo "ent" da lista ou "e" do pedido) */
var ENT=false,EN={fazer:'',pronto:'Nenhum pedido pronto.',saiu:'Nenhum pedido em entrega.',entregue:'Nenhum pedido concluído.',cancelado:'Nenhum pedido descartado.'};
function etp(p){return p.st==='pronto'?p.r.e||'pronto':p.st}
function abasE(){return ENT?[['saiu','Em entrega',function(p){return etp(p)==='saiu'}],['entregue','Concluídos',function(p){return etp(p)==='entregue'}]]:[]}
/* próxima etapa: [valor, texto do botão, aviso] */
function prox(e,ent){return e==='entregue'?null:e==='saiu'||!ent?['entregue',ent?'Marcar como entregue':'Cliente já retirou',ent?'entregue':'retirado']:['saiu','Saiu para entrega','saiu para entrega']}
function avB(p){var x=ENT&&p.st==='pronto'&&prox(p.r.e||'',p.r.r==='Entrega');return x?'<button type="button" class="sp-b cheio" data-av="'+esc(p.id)+'">'+x[1]+'</button>':''}
function etapaH(){if(!ENT)return '';var ent=O.p.receber==='Entrega',x=prox(O.e||'',ent),s=O.s;
 return '<div class="sp-etp"><p><b>'+(O.e==='saiu'?'Saiu para entrega':O.e==='entregue'?ent?'Entregue':'Retirado pelo cliente':ent?'Esperando sair para entrega':'Esperando o cliente buscar')+'</b>'+(O.e?quando(O.e==='saiu'?s.saiu:s.entregue)+(s.levou?', por '+esc(s.levou):'')+'. ':'')+'O cliente vê essa etapa no link dele.</p>'+
  (x?'<button type="button" class="sp-b cheio" data-a="avanca">'+x[1]+'</button>':'')+(O.e?'<button type="button" class="sp-link" data-a="recua">Voltar uma etapa</button>':'')+'</div>'}
function linkCli(){return location.origin+'/acompanhar/#'+O.id}
function vai(id,de,para,b,msg){var t=b.textContent;b.disabled=true;b.textContent='Salvando…';
 return api({acao:'entrega',id:id,de:de,e:para}).then(function(j){depois(j.pedido);aviso(msg)},function(x){if(!S)return;aviso(x.message);if(x.j&&x.j.pedido)depois(x.j.pedido);else{b.disabled=false;b.textContent=t}});
 function depois(p){(L||[]).forEach(function(q){if(q.id===id){q.st=p.st;q.r.e=p.e}});if(O&&O.id===id){recebe(p);scrollTo(0,0)}else if(!O&&!location.hash.slice(1))pLista()}}
function avL(b){var p=L.filter(function(q){return q.id===b.dataset.av})[0],x=p&&prox(p.r.e||'',p.r.r==='Entrega');if(x)vai(p.id,p.r.e||'',x[0],b,(p.r.n||'Pedido '+cod(p.id))+': '+x[2])}
function avO(b,volta){var ent=O.p.receber==='Entrega',e=O.e||'',x=volta?[e==='entregue'&&ent?'saiu':'','','voltou uma etapa']:prox(e,ent);if(x)vai(O.id,e,x[0],b,'Pedido '+cod(O.id)+': '+x[2])}

/* ---------- fechar e responder ---------- */
function st(novo,b){var id=O.id;if(b){b.disabled=true;b.textContent='Salvando…'}
 return manda().then(function(){if(caiu){var e=new Error('Sem internet. Tente de novo quando a conexão voltar.');e.rede=true;throw e}return api({acao:'salva',id:id,st:novo})}).then(function(j){D.close();L=null;if(O&&O.id===id){recebe(j.pedido);scrollTo(0,0)}},function(x){aviso(x.message);if(x.j&&x.j.pedido&&O&&O.id===id)recebe(x.j.pedido);else if(b){b.disabled=false;b.textContent=b.dataset.n}})}
function fecha(){var s=O.p.it.filter(function(x,i){var y=O.s.it[i];return x[2]==='kg'&&y.s==='ok'&&!y.q}).length,b=$('#spFecha');if(!s){b.dataset.n='Fechar pedido';st('pronto',b);return}
 janela('<h2>'+(s>1?s+' produtos estão sem o peso da balança':'1 produto está sem o peso da balança')+'</h2><p>'+(s>1?'Eles entram':'Ele entra')+' no total com o peso que o cliente pediu.</p><div class="sp-duo" style="margin-top:18px"><button type="button" class="sp-b" data-a="x">Voltar e pesar</button><button type="button" class="sp-b cheio" data-a="fechasim" data-n="Fechar assim">Fechar assim</button></div>')}
function resposta(){var p=O.p,A=[];if(O.e==='saiu')return 'Olá'+(p.nome?', '+p.nome.split(' ')[0]:'')+'! Seu pedido '+cod(O.id)+' na '+(LOJA[O.l||S.l]||'loja')+' saiu para entrega.\nAcompanhe aqui: '+linkCli();A.push('Olá'+(p.nome?', '+p.nome.split(' ')[0]:'')+'! Seu pedido '+cod(O.id)+' na '+(LOJA[O.l||S.l]||'loja')+' está separado.','','*Itens*');
 p.it.forEach(function(_,i){var x=prod(i),y=O.s.it[i]||{s:'ok'};if(y.s==='falta')return;var t=y.s==='troca'?prodT(y):x;A.push('• '+(y.q?pesado(t.u,y.q):qt(x.u,x.q))+' de '+t.n+(y.s==='troca'?' (no lugar de '+x.n+')':'')+' = '+brl(valor(i)))});
 var f=p.it.map(function(_,i){return O.s.it[i]&&O.s.it[i].s==='falta'?prod(i).n:''}).filter(Boolean);if(f.length)A.push('','*Não tinha hoje:* '+f.join(', '));
 A.push('','*Total dos produtos:* '+brl(total()));if(p.receber==='Entrega'){A.push('A taxa de entrega, se houver, é combinada à parte.');if(ENT)A.push('','Acompanhe a entrega: '+linkCli())}else A.push(p.ret?'A retirada está marcada para '+MFH.texto(p.ret)+'.':'Já pode vir buscar na loja.');return A.join('\n')}
function fim(){$('#spBar').parentNode.hidden=true;var s=O.s,q=(s.fechou?' por '+s.fechou:'')+(s.fim?', '+quando(s.fim).toLowerCase():'');
 if(O.st==='cancelado'){C.innerHTML='<div class="sp-fim"><h2>Pedido descartado</h2><p>Descartado'+esc(q)+'.</p><button type="button" class="sp-b" data-a="reabre" data-n="Voltar para a separação">Voltar para a separação</button></div>';return}
 if(O.e==='entregue'){C.innerHTML='<div class="sp-fim"><h2>'+(O.p.receber==='Entrega'?'Pedido entregue: ':'Pedido retirado: ')+brl(total())+'</h2><p>Separado'+esc(q)+'.</p>'+etapaH()+'</div>';return}
 C.innerHTML='<div class="sp-fim"><h2>Pedido separado: '+brl(total())+'</h2><p>Fechado'+esc(q)+'.</p>'+etapaH()+'<p>Copie a resposta e cole na conversa do cliente no WhatsApp. Se precisar, mude o texto antes.</p><textarea id="spTxt" aria-label="Resposta para o cliente" spellcheck="false"></textarea><div class="sp-duo"><button type="button" class="sp-b cheio" data-a="copia">Copiar resposta</button>'+(navigator.share?'<button type="button" class="sp-b" data-a="manda">Compartilhar</button>':'')+'</div>'+(O.e?'':'<button type="button" class="sp-link" data-a="reabre" data-n="Reabrir para corrigir">Reabrir para corrigir</button>')+''+IMPB+'</div>';
 var t=$('#spTxt');t.value=resposta();t.style.height=Math.min(t.scrollHeight+8,620)+'px'}
function copia(){var t=$('#spTxt'),ok=function(){aviso('Resposta copiada. Cole na conversa do cliente.')},na=function(){t.focus();t.select();var c=false;try{c=document.execCommand('copy')}catch(e){}if(c)ok();else aviso('Segure o dedo no texto e toque em Copiar.')};if(navigator.clipboard)navigator.clipboard.writeText(t.value).then(ok,na);else na()}

/* ---------- toques ---------- */
document.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!S&&b.id!=='spEntrar')return;var a=b.dataset.a,it=b.closest('.sp-it'),i=it&&+it.dataset.i,p;
 if(b.dataset.p){location.hash=b.dataset.p;return}
 if(b.dataset.l){FL=b.dataset.l;aba='fazer';pLista();scrollTo(0,0);return}
 if(b.dataset.av){avL(b);return}
 if(b.dataset.aba){if(b.dataset.aba==='lojas')FL='';aba=b.dataset.aba;pLista();return}
 if(b.dataset.t){cTroca(b.dataset.t);return}
 if(a==='x')D.close();else if(a==='volta')location.hash='';else if(a==='denovo')rota();
 else if(a==='sair'){if(Object.keys(F).some(function(k){return k!=='u'})&&caiu){aviso('Ainda há marcações para enviar. Espere a internet voltar.');return}api({acao:'sair'}).catch(function(){});sai()}
 else if(a==='foto')jFoto(i);else if(a==='troca')jTroca(i);else if(a==='falta')marca(i,{s:'falta'});else if(a==='desfaz')marca(i,{});
 else if(a==='-'||a==='+'){p=prod(i);RAS[i]=Math.max(1,Math.min(999,(RAS[i]||p.q)+(a==='+'?1:-1)));$('.sp-qn span',it).textContent=RAS[i]}
 else if(a==='ok')separei(i);
 else if(a==='imprime'){folha();window.print()}
 else if(a==='fecha')fecha();else if(a==='fechasim')st('pronto',b);else if(a==='avanca')avO(b);else if(a==='recua')avO(b,true);else if(a==='reabre')st('separando',b);else if(a==='copia')copia();
 else if(a==='manda')navigator.share({text:$('#spTxt').value}).catch(function(){});
 else if(a==='descarta')janela('<h2>Descartar este pedido?</h2><p>Use quando o cliente desistiu ou a mensagem não chegou no WhatsApp. Ele vai para "Descartados" e pode voltar.</p><div class="sp-duo" style="margin-top:18px"><button type="button" class="sp-b" data-a="x">Manter</button><button type="button" class="sp-b cheio" data-a="cancela" data-n="Descartar">Descartar</button></div>');
 else if(a==='cancela')st('cancelado',b)});
function separei(i){var p=prod(i),y={s:'ok'};if(p.u==='kg'){var c=$('#spI'+i+' [data-peso]'),v=peso(c.value);if(v!==null&&isNaN(v)){eco(i);c.focus();return}if(v)y.q=v}else y.q=+RAS[i]||p.q;marca(i,y)}
C.addEventListener('input',function(e){var it=e.target.closest('.sp-it');if(it&&e.target.dataset.peso!=null){RAS[it.dataset.i]=e.target.value;eco(+it.dataset.i)}});
C.addEventListener('change',function(e){if(e.target.id==='spSo'){so=e.target.checked;filtra()}if(e.target.id==='spLj'){FL=e.target.value;pLista();$('#spLj').focus()}});
C.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.dataset.peso!=null){e.preventDefault();e.target.blur();separei(+e.target.closest('.sp-it').dataset.i)}});
if(F.u==null)F={};if(rede7())aba='lojas';
tela();if(S)manda();
})();
