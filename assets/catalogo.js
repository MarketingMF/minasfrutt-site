/* Catálogo FLV — carrinho e pedido pelo WhatsApp da loja escolhida.
   Os produtos vêm de MFP.carrega(), que baixa só os preços da loja presa ao aparelho (MFP.fixa).
   Colunas: codigo,nome,categoria,unidade(kg|un),foto,destaque,descricao,preco,antes,fim (antes e fim só em oferta programada no sistema)
   ("ativo"=não esconde). Só entra produto com foto.
   Sem loja escolhida, a vitrine não mostra preço. Os preços se recarregam a cada 3 minutos (MFP.vigia). */
(function(){
'use strict';
var CFG=window.CAT_CFG||{},LOJAS=CFG.lojas||[],K='mf-cat-v1';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var brl=MFP.brl,esc=MFP.esc,norm=MFP.norm;
var st={loja:null,cart:{},cat:'Todas',fam:'',q:''},P=[],PI={},nBusca=0,tBusca=0;var EV=function(){if(window.MF_EV)MF_EV.apply(null,arguments)};
try{var sv=JSON.parse(localStorage.getItem(K)||'{}');st.loja=MFP.fixa||null;st.cart=sv.cart||{};st.form=sv.form||{};st.ped=sv.ped||null;/* pedir por unidade: contas em produtos.js */st.un=MFP.limpaUn(sv.un);st.pun=MFP.limpaUn(sv.pun);[st.cart,st.ped||{}].forEach(function(o){Object.keys(o).forEach(function(k){var q=+o[k];if(!(q>0)||q>999)delete o[k];else o[k]=q})})}catch(e){st.form={};st.cart={}}if(!st.un)st.un={};if(!st.pun)st.pun={};
function save(){try{localStorage.setItem(K,JSON.stringify({loja:st.loja,cart:st.cart,form:st.form,ped:st.ped,un:st.un,pun:st.pun}))}catch(e){}}
/* a loja recebe pedido pelo site? */
function aceita(l){return !!l&&!!l.whatsapp&&!MFP.parada(l.slug)}
function loja(){for(var i=0;i<LOJAS.length;i++)if(LOJAS[i].slug===st.loja)return LOJAS[i];return null}

/* link direto: ?carrinho=1, ?loja=grajau (tratado em produtos.js), ?p=codigo, ?c=Frutas, ?q=manga */
var U=new URLSearchParams(location.search),abrirP=U.get('p'),abrirC=U.get('carrinho');
if(U.get('q'))st.q=U.get('q').slice(0,60);
try{var veio=sessionStorage.getItem('mf-veio');sessionStorage.removeItem('mf-veio');if(veio&&veio!==MFP.fixa&&!MFP.trocou)MFP.trocou=veio}catch(e){}
var ALL=[],primeira=1;
/* o que mudou no carrinho com a página aberta: MUD = preço que a pessoa tinha visto, FOI = nomes que saíram da loja */
var MUD={},FOI=[];
function esqueleto(){var h='';for(var i=0;i<6;i++)h+='<div class="ct-card ct-esq" aria-hidden="true"><i></i><u></u><u></u></div>';return '<p class="ct-carr">Carregando produtos…</p><div class="ct-grid">'+h+'</div>'}
function poeLista(L){ALL=L.map(function(p){p.b=busca(p);return p})}
function load(){if(!ALL.length)$('#ctGrid').innerHTML=esqueleto();var lj=MFP.fixa;
 MFP.carrega().then(function(L){if(lj!==MFP.fixa)return;
 poeLista(L);if(U.get('c')==='Ofertas'||U.get('c')&&ALL.some(function(p){return p.c===U.get('c')}))st.cat=U.get('c');U=new URLSearchParams();aplica();
 if(abrirP){var id=abrirP;abrirP=null;if(PI[id])ficha(id);else{if($('#ctProd').open)$('#ctProd').close();aviso('Esse produto não está disponível nesta loja agora.')}}
 if(primeira){primeira=0;if(!abrirP)entra(0)}
 if(abrirC){abrirC=null;if(st.loja&&Object.keys(st.cart).length)abre()}
 }).catch(function(){if(lj===MFP.fixa&&!ALL.length)$('#ctGrid').innerHTML='<div class="ct-empty"><p>Não conseguimos carregar os produtos agora.</p><button type="button" class="ct-add" data-a="recarregar">Tentar de novo</button></div>'})}
/* busca: ignora acento e plural, e conhece outros nomes do mesmo produto */
var OUTROS=[[/^mexerica|^tangerina/,'mexerica tangerina bergamota ponkan'],[/^mirtilo/,'blueberry'],[/^moyashi/,'broto feijao'],[/^salsao/,'aipo'],[/^moranga|^abobora/,'abobora moranga cabotia jerimum'],[/^cogumelo/,'champignon shimeji'],[/^pitaia/,'pitaya'],[/^grapefruit/,'toranja'],[/^milho/,'espiga'],[/^pinha$/,'fruta do conde ata'],[/^inhame/,'cara'],[/^ovo/,'ovos'],[/^jaboticaba|^jabuticaba/,'jaboticaba jabuticaba'],[/^mexerica poncan/,'pokan']];
function sing(w){return w.replace(/(o|a)es$/,'ao').replace(/([aeiou])s$/,'$1')}
function busca(p){var n=norm(p.n),x=n+' '+norm(p.n0)+' '+norm(p.c);OUTROS.forEach(function(o){if(o[0].test(n))x+=' '+o[1]});return ' '+x.split(/[^a-z0-9]+/).map(sing).join(' ')}
function termos(q){return norm(q).split(/[^a-z0-9]+/).filter(function(w){return w&&!/^(de|da|do|e)$/.test(w)}).map(sing)}
function bate(p,T){return T.every(function(t){return p.b.indexOf(' '+t)>=0})}
/* monta a vitrine da loja escolhida (sem loja: produtos sem preço) */
function aplica(){P=ALL.filter(function(p){return !st.loja||p.pr[st.loja]}).map(function(p){var o={};for(var k in p)o[k]=p[k];o.p=st.loja?p.pr[st.loja]:0;return o});
 PI={};P.forEach(function(p){PI[p.id]=p});MFP.acerta(st,P);
 if(st.loja){var fora=Object.keys(st.cart).filter(function(id){return !PI[id]});if(MFP.trocou&&P.length&&!mudou.ok){mudou.ok=true;mudou(fora)}fora.forEach(function(id){delete st.cart[id]})}save();
 var dc=$('#ctDica');if(dc)dc.hidden=!!loja();
 fams();cats();grid();bar();repetir();if($('#ctDrawer').classList.contains('open'))drawer()}
/* preço novo com a página aberta: o carrinho recalcula e a pessoa é avisada do que mudou */
MFP.vigia(function(L){var velho=PI,n=0,foi=[];poeLista(L);
 var no={};ALL.forEach(function(p){no[p.id]=st.loja?p.pr[st.loja]:0});
 if(st.loja)Object.keys(st.cart).forEach(function(id){var v=velho[id];if(!v)return;if(!no[id])foi.push(v.n);else if(no[id]!==v.p){n++;if(!MUD[id])MUD[id]=v.p}});
 FOI=FOI.concat(foi);aplica();var D=$('#ctProd'),x=D.open&&$('.ct-pin',D);if(x){if(PI[x.dataset.id])ficha(x.dataset.id,true);else D.close()}
 if(n||foi.length)aviso((n?'O preço de '+n+(n>1?' itens':' item')+' do carrinho mudou. ':'')+(foi.length?foi.join(', ')+(foi.length>1?' saíram do carrinho: não estão':' saiu do carrinho: não está')+' mais na loja.':''),false,6000)});

/* ---------- vitrine ---------- */
var FAM={};
/* tipos (Banana, Maçã, Uva…): primeira palavra do nome que aparece em 3 produtos ou mais */
function fams(){FAM={};P.forEach(function(p){var w=p.n.split(' ')[0];(FAM[p.c]=FAM[p.c]||{})[w]=(FAM[p.c][w]||0)+1})}
function cats(){var C=['Todas'];if(st.cat==='Ofertas'||P.some(function(p){return p.d}))C.push('Ofertas');P.forEach(function(p){if(C.indexOf(p.c)<0)C.push(p.c)});
 if(C.indexOf(st.cat)<0){st.cat='Todas';st.fam=''}
 var bt=function(k,v,on,n){return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" data-'+k+'="'+esc(v)+'">'+esc(n||v)+'</button>'};
 $('#ctCats').innerHTML=C.map(function(c){var on=!st.q.trim()&&c===st.cat;return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" data-c="'+esc(c)+'">'+fotoCat(c)+'<span>'+esc(c==='Todas'?'Tudo':c)+'</span></button>'}).join('');lugar();
 var F=FAM[st.cat]||{},fs=Object.keys(F).filter(function(w){return F[w]>=3}).sort(function(a,b){return F[b]-F[a]||a.localeCompare(b,'pt')}),W=$('#ctFamW');
 W.hidden=!fs.length||!!st.q;if(fs.indexOf(st.fam)<0)st.fam='';
 $('#ctFam').innerHTML=fs.length?bt('f','',!st.fam,'Tudo')+fs.map(function(w){return bt('f',w,w===st.fam)}).join(''):''}
/* cada categoria aparece com um produto dela, e a página pega a cor */
var CAPA={Todas:['1090','#a6e06a','#17380f'],Ofertas:['1380','#ffc526','#5a2200'],Frutas:['1274','#ff93a4','#4a0714'],Legumes:['406','#ff9e6d','#4d1400'],Verduras:['17','#b9ecd0','#0d3b2a']};
function fotoCat(c){var i=(CAPA[c]||[])[0],of=c==='Ofertas'&&P.filter(function(p){return p.d})[0],p=of||PI[i]||P.filter(function(p){return p.c===c})[0];return p?MFP.img(p,'',true):''}
function lugar(){var c=st.cat,q=!!st.q.trim(),k=!q&&CAPA[c]||['','#a6e06a','#17380f'],B=document.body.style;B.setProperty('--b',k[1]);B.setProperty('--t',k[2]);var m=$('meta[name=theme-color]');if(m)m.content=k[1];
 $('#ctHero').hidden=q;$('#ctH1').textContent=c==='Todas'?'Monte sua feira sem sair de casa':c==='Ofertas'?'Ofertas':(st.fam||c);$('#ctIntro').hidden=c!=='Todas'}
function step(p){return MFP.passo(st,p)}
function qtxt(p){return MFP.qtd(st,p)}
function preco(p){return '<div class="ct-pr'+(p.a?' com':'')+'">'+MFP.risca(p.a)+MFP.placa(p.p,p.u)+'</div>'}
function acoes(p,mini){if(!st.loja)return '<button type="button" class="ct-add ct-ver" data-a="loja">Ver preço</button>';var c=st.cart[p.id]||0;
 return preco(p)+(c||!mini?MFP.chave(st,p):'')+(c?'<div class="ct-q"><button type="button" data-a="-" aria-label="Diminuir '+esc(p.n)+'">−</button><span>'+MFP.qtdH(st,p)+'</span><button type="button" data-a="+" aria-label="Aumentar '+esc(p.n)+'">+</button></div>':'<button type="button" class="ct-add" data-a="+" aria-label="Adicionar '+esc(p.n)+'">'+(mini?'+':'Adicionar')+'</button>')}
function card(p,i){return '<article class="ct-card'+(st.cart[p.id]&&st.loja?' tem':'')+'" style="'+MFP.estilo(p)+'" data-id="'+esc(p.id)+'"><button type="button" class="ct-abre" data-a="ficha" aria-label="Ver detalhes: '+esc(p.n)+'">'+(p.f?MFP.img(p,'',i<4):'<span class="fru sem"></span>')+'</button>'+
 (p.d?'<span class="ct-tag">Em oferta</span>':'')+'<div class="ct-b"><h3>'+esc(p.n)+'</h3>'+(p.ds?'<p>'+esc(p.ds)+'</p>':'')+'<div class="ct-ac">'+acoes(p,1)+'</div></div></article>'}
function seg(t,L,i0,of){return L.length?(t?'<h2 class="ct-sec">'+esc(t)+'</h2>':'')+'<div class="ct-grid'+(of?' of':'')+'">'+L.map(function(p,i){return card(p,i0+i)}).join('')+'</div>':''}
function grid(){var T=termos(st.q),h='',G=$('#ctGrid');G.setAttribute('aria-busy','false');
 /* com busca, procura em tudo: quem está em "Frutas" e digita "alface" acha a alface */
 var L=P.filter(function(p){return st.q.trim()?bate(p,T):st.cat==='Todas'||(st.cat==='Ofertas'?p.d:p.c===st.cat&&(!st.fam||p.n.split(' ')[0]===st.fam))});
 nBusca=L.length;$('#ctX').hidden=!st.q;
 if(!L.length)h=vazio();
 else if(st.q.trim())h=seg(L.length+(L.length>1?' resultados':' resultado')+' para “'+st.q.trim()+'”',L,0);
 else if(st.cat==='Todas'){h=seg('Ofertas',L.filter(function(p){return p.d}),0,1);var C=[];L.forEach(function(p){if(C.indexOf(p.c)<0)C.push(p.c)});C.forEach(function(c){h+=seg(c,L.filter(function(p){return p.c===c&&!p.d}),9)})}
 else h=seg('',L,0,st.cat==='Ofertas');
 G.innerHTML=h;MFA.chega($$('.ct-card .fru',G),MFA.fruta)}
/* trocou a categoria: as primeiras frutas entram uma a uma */
function entra(lado){MFA.parede($$('#ctGrid .ct-card'),lado)}
/* tocou na categoria ou no tipo: a foto dela pula, o título sobe e os produtos chegam do lado certo */
function toque(antes,sel,e){var B=$$(sel+' button'),i=0;B.forEach(function(b,j){if(b.classList.contains('on'))i=j});sobe();entra(i<antes?-1:1);var b=B[i];if(!b)return;MFA.aperta($('.fru',b)||b);MFA.respinga(b,e,{n:8,r:46});MFA.palavras($('#ctH1'));MFA.sobe($('#ctFamW .on')||$('#ctIntro'),1)}
function qual(sel){var n=0;$$(sel+' button').forEach(function(b,j){if(b.classList.contains('on'))n=j});return n}
function vazio(){var q=st.q.trim(),l=loja();if(!q&&st.cat==='Ofertas')return '<div class="ct-empty"><p>'+(l?'<b>Nenhuma oferta na sua loja agora.</b><br>As próximas aparecem aqui assim que começarem.':'<b>As ofertas mudam de uma loja para outra.</b><br>Escolha a sua para ver as de hoje.')+'</p><button type="button" class="ct-add" data-a="'+(l?'tudo':'loja')+'">'+(l?'Ver todos os produtos':'Escolher minha loja')+'</button></div>';
 if(!q)return '<div class="ct-empty"><p>Nenhum produto aqui agora.</p></div>';
 return '<div class="ct-empty"><p><b>Não achamos “'+esc(q)+'” no catálogo.</b><br>A loja pode ter mesmo assim. Vale perguntar.</p>'+
  (aceita(l)?'<a class="ct-add ct-perg" target="_blank" rel="noopener" href="https://wa.me/'+l.whatsapp+'?text='+encodeURIComponent('Olá! Vi o catálogo no site. Vocês têm '+q+' hoje?')+'">Perguntar à loja no WhatsApp</a>':'')+'<button type="button" class="ct-link" data-a="limpabusca">Ver todos os produtos</button></div>'}
/* muda só o produto tocado, para as fotos não piscarem */
function pinta(id){var p=PI[id];if(!p)return;$$('[data-id]').forEach(function(e){if(e.dataset.id!==id)return;var a=$('.ct-ac',e);if(a)a.innerHTML=acoes(p,e.classList.contains('ct-card'));if(e.classList.contains('ct-card'))e.classList.toggle('tem',!!st.cart[id])})}
function aviso(t,mudo,ms){var v=$('#ctVivo');v.textContent=t;v.classList.toggle('on',!mudo);clearTimeout(aviso.t);aviso.t=setTimeout(function(){v.classList.remove('on')},ms||2200)}

/* ---------- ficha do produto ---------- */
function ficha(id,fica,de){var p=PI[id],D=$('#ctProd');if(!p)return;var d=MFP.dica(p),w=p.n.split(' ')[0],R=P.filter(function(x){return x.id!==id&&x.n.split(' ')[0]===w}).slice(0,8);
 D.style.cssText=MFP.estilo(p);D.innerHTML='<button type="button" class="ct-x" data-a="fechaficha" aria-label="Fechar">×</button><div class="ct-pin" data-id="'+esc(id)+'">'+(p.f?MFP.img(p,'g',true,true):'')+'<div class="ct-ptx">'+(p.d?'<span class="ct-tag est">Em oferta</span>':'')+'<h2 id="ctProdN">'+esc(p.n)+'</h2>'+(p.ds?'<p>'+esc(p.ds)+'</p>':'')+
  '<div class="ct-ac">'+acoes(p)+'</div>'+(st.loja&&p.u==='kg'?'<p class="ct-note">'+(MFP.peso(p)?'1 '+MFP.unTxt(p,1,true).slice(2)+' pesa cerca de '+MFP.kg(MFP.peso(p))+'. ':'')+'O valor final sai na pesagem, na loja.</p>':'')+
  (d?'<dl><dt>Época</dt><dd>'+esc(d.safra)+'</dd><dt>Como escolher</dt><dd>'+esc(d.esc)+'</dd><dt>Como guardar</dt><dd>'+esc(d.guarda)+'</dd><dt>Dica da casa</dt><dd>'+esc(d.dica)+'</dd></dl>'+(d.rec?'<a class="ct-link" href="/receitas/'+esc(d.rec)+'/">Ver receita com '+esc(d.n.toLowerCase())+'</a>':''):'')+
  '<button type="button" class="ct-link" data-a="manda">Mandar para alguém</button></div></div>'+
  (R.length?'<h3 class="ct-par">Parecidos</h3><ul class="ct-parl">'+R.map(function(x){return '<li style="'+MFP.estilo(x)+'" data-id="'+esc(x.id)+'"><button type="button" data-a="ficha">'+MFP.img(x)+'<b>'+esc(x.n)+'</b>'+(st.loja?'<small>'+MFP.risca(x.a)+brl(x.p)+'/'+x.u+'</small>':'')+'</button></li>'}).join('')+'</ul>':'');
 if(fica)return;var ab=D.open;D.classList.toggle('voo',!!de);if(!ab)D.showModal();D.scrollTop=0;
 /* a foto tocada cresce até o lugar da foto grande; sem foto recortada, a grande só chega */
 if(!MFA.cresce(de,$('.fru.g img',D)))MFA.fruta($('.fru.g',D));$$('.ct-ptx>*',D).slice(0,7).forEach(function(x,i){MFA.sobe(x,i+1)});EV('ficha',p.n0)}
function manda(id){var p=PI[id],u=location.origin+'/catalogo/?p='+encodeURIComponent(id);if(navigator.share)navigator.share({title:p.n,text:p.n+' no hortifruti',url:u}).catch(function(){});
 else if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){aviso('Link copiado')},function(){aviso('Não deu para copiar o link')})}

/* ---------- repetir o último pedido ---------- */
function repetir(){var b=$('#ctRep'),n=st.ped&&st.loja&&!Object.keys(st.cart).length?Object.keys(st.ped).filter(function(id){return PI[id]}).length:0;b.hidden=!n;if(n)b.innerHTML='<b>Repetir meu último pedido</b><small>'+n+(n>1?' itens':' item')+', com os preços de hoje</small>'}
function refaz(){var f=0;Object.keys(st.ped||{}).forEach(function(id){if(PI[id]){st.cart[id]=st.ped[id];if(st.pun[id])st.un[id]=st.pun[id];else delete st.un[id]}else f++});MFP.acerta(st,P);save();grid();bar();repetir();aviso(f?'Pedido no carrinho. '+f+(f>1?' itens não estão':' item não está')+' na loja hoje':'Pedido no carrinho')}
function add(id,dir){var p=PI[id];if(!p)return;if(!st.cart[id]&&dir>0)EV('add',p.n0,p.id,st.loja);var antes=st.cart[id]||0;MFP.soma(st,p,dir*step(p));save();pinta(id);bar();repetir();numero(p,dir,antes);aviso(st.cart[id]?p.n+': '+qtxt(p)+' no carrinho':p.n+' saiu do carrinho',true);if($('#ctDrawer').classList.contains('open'))drawer()}
/* escolheu quilo ou unidade */
function modo(id,un,b){var p=PI[id];if(!p)return;var li=b.closest('#ctItens'),f=b.closest('#ctProd'),r=li?'#ctItens':f?'#ctProd':'#ctGrid';MFP.modo(st,p,un);save();pinta(id);bar();if($('#ctDrawer').classList.contains('open'))drawer();if(st.cart[id])aviso(p.n+': '+qtxt(p)+' no carrinho',true);
 var n=$(r+' [data-id="'+CSS.escape(id)+'"] [data-a="'+(un?'un':'kg')+'"]');if(n)n.focus({preventScroll:true})}
/* o número responde ao toque; na primeira vez, o botão se abre no contador */
function numero(p,dir,antes){$$('[data-id]').forEach(function(e){if(e.dataset.id!==p.id||e.closest('#ctItens'))return;var q=$('.ct-q',e);if(!q){MFA.faz($('.ct-add',e),[{transform:'scale(.5)'},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,1.5,.4,1)'});return}
 if(antes<=0)MFA.faz(q,[{transform:'scale(.4)',opacity:0},{transform:'none',opacity:1}],{duration:300,easing:'cubic-bezier(.2,1.4,.4,1)'});MFA.faz($('span',q),[{transform:'translateY('+dir*12+'px)',opacity:0},{transform:'none',opacity:1}],{duration:220})})}
function tot(){var s=0,n=0;Object.keys(st.cart).forEach(function(id){var p=PI[id];if(p){s+=p.p*st.cart[id];n++}});return{s:s,n:n}}
function bar(){var t=tot(),b=$('#ctBar');var some=b.hidden;b.hidden=!t.n||!st.loja;if(!b.hidden){if(some)MFA.sobe($('#ctBarBtn'));MFA.cesta(b,Object.keys(st.cart).filter(function(id){return PI[id]&&PI[id].f}).map(function(id){return{id:id,h:MFP.img(PI[id],'',true)}}))}else{var ce=$('.cesta',b);if(ce)ce.remove()}$('#ctBarN').textContent=t.n+(t.n>1?' itens':' item');MFA.conta($('#ctBarV'),Math.round(t.s*100)/100,brl);$('#ctBadge').textContent=t.n;$('#ctBadge').hidden=!t.n}

/* ---------- loja ---------- */
function lojaUI(){var l=loja(),trava=!!l&&!MFP.parada(l.slug),LV=LOJAS.filter(function(x){return !MFP.parada(x.slug)}),C=[],B=$('#ctLojaBtn'),n=l?l.nome.split(' - '):[];$('#ctLojaM').textContent=l?n[0]:'Sua loja';$('#ctLojaN').textContent=l?(n[1]||l.end.split(' · ').pop()).replace('Ribeirão das ',''):'Escolher';
 /* com a loja definida não há troca: o botão vira só um letreiro. Loja sem pedido pelo site pode ser trocada */
 B.disabled=trava;B.classList.toggle('fixa',trava);$('#ctTrocaLoja').hidden=trava;
 var pa=$('#ctPara'),pc=$('#ctParaC');pa.hidden=pc.hidden=!l||trava;if(!pa.hidden)pa.innerHTML=pc.innerHTML='<p><b>Pedimos desculpas! A loja '+esc(l.nome)+' fez uma pausa nos pedidos pelo site.</b></p><p>Venha nos visitar: suas frutas e verduras fresquinhas esperam por você na loja, com os preços daqui. Se preferir pedir pelo site, outra loja nossa pode cuidar da sua feira com o mesmo carinho.</p><button type="button" class="ct-add" data-a="loja">Escolher outra loja</button>';$('#ctForm').hidden=!pc.hidden;
 LV.forEach(function(x){var i=x.end.split(' · '),c=i[i.length-1];if(C.indexOf(c)<0)C.push(c)});
 $('#ctLojas').innerHTML=C.map(function(c){return '<h3>'+esc(c)+'</h3>'+LV.filter(function(x){return x.end.slice(-c.length-3)===' · '+c}).map(function(x){return '<button type="button" class="ct-lj'+(x.slug===st.loja?' on':'')+'" aria-pressed="'+(x.slug===st.loja)+'" data-l="'+esc(x.slug)+'"><b>'+esc(x.nome)+'</b><small>'+esc(x.end.slice(0,-c.length-3))+(x.whatsapp?'':' · pedidos pelo site em breve')+'</small></button>'}).join('')}).join('')}
/* veio de um "Pedir aqui" de outra loja: conta que a loja mudou e o que aconteceu com o carrinho */
function mudou(fora){var l=loja(),A=$('#ctOutra'),n=Object.keys(st.cart).length-fora.length,V={},N,F,r;MFP.csv(MFP.antes||'').forEach(function(p){V[p.codigo||p.nome]=MFP.nome(p.nome)});ALL.forEach(function(p){V[p.id]=p.n});N=fora.map(function(id){return V[id]}).filter(Boolean),F=N.slice(0,3),r=fora.length-F.length;if(!l)return;
 A.innerHTML='Agora você está '+(MFP.parada(l.slug)?'vendo os preços da':'comprando na')+' loja <b>'+esc(l.nome)+'</b>.'+(n?' Seu carrinho veio junto, com os preços dessa loja.':'')+
  (fora.length?' '+(F.length?(fora.length>1?'Saíram':'Saiu')+' do carrinho, porque essa loja não tem hoje: <b>'+esc(F.join(', '))+(r?' e mais '+r:'')+'</b>.':(r>1?r+' itens saíram':'1 item saiu')+' do carrinho, porque essa loja não tem hoje.'):'');
 A.hidden=false;EV('loja_cat',l.slug)}
function abreLoja(){if(loja()&&!MFP.parada(st.loja))return;lojaUI();var D=$('#ctLojaDlg');if(!D.open){D.showModal();$$('#ctLojas>*').forEach(function(x,i){MFA.sobe(x,Math.min(i,9)*.6)})}}

/* ---------- carrinho e pedido ---------- */
function drawer(){var t=tot(),ids=Object.keys(st.cart).filter(function(id){return PI[id]});
 MFA.lista($('#ctItens'),function(){$('#ctItens').innerHTML=(FOI.length?'<li class="ct-foi">'+esc(FOI.join(', '))+(FOI.length>1?' saíram do carrinho porque não estão':' saiu do carrinho porque não está')+' mais na loja.</li>':'')+(ids.length?ids.map(function(id){var p=PI[id],q=st.cart[id];return '<li style="'+MFP.estilo(p)+'" data-id="'+esc(id)+'">'+(p.f?MFP.img(p,'mini'):'<span class="fru sem mini"></span>')+'<div><b>'+esc(p.n)+'</b><small>'+MFP.risca(p.a)+brl(p.p)+'/'+p.u+'</small>'+(MUD[id]&&MUD[id]!==p.p?'<small class="ct-mud">O preço mudou agora. Era '+brl(MUD[id])+'.</small>':'')+'</div><div class="ct-q sm"><button type="button" data-a="-" aria-label="Diminuir '+esc(p.n)+'">−</button><span>'+MFP.qtdH(st,p)+'</span><button type="button" data-a="+" aria-label="Aumentar '+esc(p.n)+'">+</button></div>'+MFP.chave(st,p)+'<em>'+brl(p.p*q)+'</em></li>'}).join(''):'<li class="ct-empty">Seu carrinho está vazio.</li>')});
 MFA.conta($('#ctSub'),Math.round(t.s*100)/100,brl);$('#ctKgNote').hidden=!ids.some(function(id){return PI[id].u==='kg'});
 var l=loja(),tx=$('#ctTaxa');tx.textContent=l&&l.taxa?'Taxa de entrega: '+brl(l.taxa)+(l.gratis?' (grátis acima de '+brl(l.gratis)+')':''):'A loja confirma a taxa de entrega pelo WhatsApp.';
 var sw=$('#ctSemWa');if(sw)sw.hidden=!l||!!l.whatsapp;
 $('#ctEnviar').disabled=!ids.length||!aceita(l)}
var foco=null;
function abre(){$('#ctVivo').classList.remove('on');EV('carrinho');spLojas();drawer();var F=$('#ctForm');Object.keys(st.form).forEach(function(k){var el=F.elements[k];if(!el)return;if(el.length&&el[0]&&el[0].type==='radio'){$$('input[name="'+k+'"]',F).forEach(function(r){r.checked=r.value===st.form[k]})}else el.value=st.form[k]});cidades();cepBusca();toggles();var D=$('#ctDrawer');foco=document.activeElement;D.inert=false;D.classList.add('open');$$('#ctItens li').slice(0,9).forEach(function(l,i){MFA.faz(l,[{transform:'translateX(46px)',opacity:0},{transform:'none',opacity:1}],{duration:360,delay:90+i*45})});document.body.classList.add('ct-lock');$('#ctFecha').focus()}
function fecha(){MUD={};FOI=[];var D=$('#ctDrawer');D.classList.remove('open');D.inert=true;if(foco&&foco.isConnected)foco.focus();document.body.classList.remove('ct-lock')}
/* continuar comprando: as frutas da cesta e as da vitrine acenam */
function volta(){fecha();setTimeout(function(){MFA.onda($$('#ctBar .cesta .fru'),16);MFA.onda($$('#ctGrid .ct-card .fru').filter(function(f){var r=f.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}).slice(0,10),14)},180)}
function val(n){var F=$('#ctForm'),el=F.elements[n];if(!el)return'';if(el.length&&el[0]&&el[0].type==='radio'){var r=$('input[name="'+n+'"]:checked',F);return r?r.value:''}return String(el.value||'').trim()}
/* cidade do cliente: vem marcada a da loja; quem marcou outra continua com a dele, mesmo trocando de loja */
var OUTRA='Outra cidade';
function cidLoja(x){return x.end.split(' · ').pop()}
function cidades(){var s=$('#ctForm').elements.cidade,l=loja(),f=st.form,c=l?cidLoja(l):'',C=['Contagem'];LOJAS.forEach(function(x){if(C.indexOf(cidLoja(x))<0)C.push(cidLoja(x))});C.sort(function(a,b){return a.localeCompare(b,'pt')});C.push(OUTRA);
 s.innerHTML=C.map(function(x){return '<option>'+esc(x)+'</option>'}).join('');s.value=C.indexOf(f.cidade)>=0&&f.cidade!==f.cidadel?f.cidade:c}
function cidade(){return val('cidade')===OUTRA?val('cidadeq'):val('cidade')}
/* entrega só até o raio da loja (6 km em linha reta). Cada loja tem uma tabela pronta em /assets/cep/, então o CEP não sai do aparelho.
   Tabela: prefixo de 5 dígitos -> 3 do final do CEP + 2 da distância em centenas de metros (base 36). "--" = não deu para medir, a loja confere.
   Prefixo fora da tabela = longe. Estados: vazio, curto, carrega, ok, longe, conferir, erro */
var CEPT={};
function cepBusca(){var l=loja(),s=l&&l.slug;if(!s||CEPT[s]&&CEPT[s]!=='erro')return;CEPT[s]='carrega';
 var c=window.AbortController?new AbortController():null,t=setTimeout(function(){if(c)c.abort()},9000);
 fetch('/assets/cep/'+s+'.json?v=202612241354',c?{signal:c.signal}:{}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){CEPT[s]=j}).catch(function(){CEPT[s]='erro'}).then(function(){clearTimeout(t);cepTela()})}
function cepVe(){var n=val('cep').replace(/\D/g,''),l=loja(),T=l&&CEPT[l.slug],r=T&&T.raio||6;if(!n)return {t:'vazio',r:r};if(n.length<8)return {t:'curto',r:r};
 if(T==='erro')return {t:'erro',r:r};if(!T||T==='carrega')return {t:'carrega',r:r};
 var e=T.p[n.slice(0,5)],f=n.slice(5),i;if(e==null)return {t:'longe',r:r};
 for(i=0;i<e.length;i+=5)if(e.substr(i,3)===f){var d=e.substr(i+3,2);if(d==='--')break;d=parseInt(d,36)/10;return {t:d<=r?'ok':'longe',km:d,r:r}}
 return {t:'conferir',r:r}}
function kmT(v){return v<1?Math.max(100,Math.round(v*1000))+' m':String(v).replace('.',',')+' km'}
function cepTela(){var i=$('#ctForm').elements.cep,e=val('receber')==='Entrega',c=cepVe(),longe=c.t==='longe',M=$('#ctCepMsg'),l=loja(),h='';
 if(c.t==='ok')h='<p class="sim"><b>Entregamos no seu CEP.</b> Fica a cerca de '+kmT(c.km)+' da loja.</p>';
 else if(longe)h='<div class="nao"><p class="tit">Poxa, ainda não chegamos aí</p><p>Pedimos desculpas! '+(c.km?'Seu CEP fica a cerca de '+kmT(c.km)+' da loja, e por enquanto':'Por enquanto')+' a nossa entrega vai só até '+c.r+' km.</p><p>Se puder vir até a loja, separamos tudo com carinho para você.</p><button type="button" class="ct-add" data-a="retirar">Retirar na loja</button><p class="err">Digitou errado? É só corrigir o CEP.</p></div>';
 else if(c.t==='conferir')h='<p>Não deu para medir a distância desse CEP. Confira o número. Se estiver certo, pode enviar, e a loja confirma se entrega aí. A entrega vai até '+c.r+' km.</p>';
 else if(c.t==='erro')h='<p>Não deu para medir a distância agora. A loja confirma se entrega no seu endereço. A entrega vai até '+c.r+' km.</p>';
 else if(c.t==='carrega')h='<p>Conferindo a distância…</p>';
 else h='<p>Entregamos até '+c.r+' km da loja'+(l?' '+esc(l.nome):'')+'.</p>';
 if(M.dataset.h!==h){M.dataset.h=h;M.innerHTML=h;if(c.t==='ok'||longe)MFA.faz(M.firstElementChild,[{transform:'scale(.92)',opacity:0},{transform:'none',opacity:1}],{duration:320,easing:'cubic-bezier(.2,1.4,.4,1)'})}
 $('#ctRua').hidden=longe;$$('#ctRua [data-req]').forEach(function(x){x.required=e&&!longe});i.required=e;
 i.setCustomValidity(!e?'':c.t==='curto'?'O CEP tem 8 números':c.t==='carrega'?'Conferindo a distância. Toque de novo em um instante.':'')}
function cepDigita(){var i=this,n=i.value.replace(/\D/g,'').slice(0,8),v=n.length>5?n.slice(0,5)+'-'+n.slice(5):n;if(i.value!==v&&(i.selectionStart===i.value.length||n.length===8))i.value=v;cepBusca();cepTela();if(n.length===8)guardaForm()}
/* tocou em Enviar com CEP longe: mostra a resposta e o botão de retirar, sem o balão do navegador por cima */
function cepBarra(){if(val('receber')!=='Entrega'||cepVe().t!=='longe')return false;var b=$('#ctCepMsg button');b.focus({preventScroll:true});$('#ctCepMsg').scrollIntoView({block:'center'});return true}
function cepLinha(){var c=cepVe(),n=val('cep').replace(/\D/g,'');return n.slice(0,5)+'-'+n.slice(5)+(c.t==='ok'?' (cerca de '+kmT(c.km)+' da loja)':' (conferir a distância, entrega até '+c.r+' km)')}
function toggles(){retirada();var oc=val('cidade')===OUTRA;$('#ctOutraCid').hidden=!oc;var e=val('receber')==='Entrega';$('#ctEnd').hidden=!e;cepTela();var d=val('pagamento')==='Dinheiro';$('#ctTroco').hidden=!d}
function guardaForm(){var F=$('#ctForm'),o={};['nome','fone','cidade','cidadeq','receber','cep','rua','num','bairro','comp','ref','pagamento','substituir'].forEach(function(k){o[k]=val(k)});var l=loja();o.cidadel=l?cidLoja(l):'';st.form=o;save()}
function pedido(e){e.preventDefault();var l=loja();if(!aceita(l)){abreLoja();return}
 var F=$('#ctForm'),fo=F.elements.fone;retirada();fo.setCustomValidity(val('fone').replace(/\D/g,'').length<10?'Informe o WhatsApp com DDD':'');F.elements.cidadeq.setCustomValidity(cidade()?'':'Informe a cidade');cepTela();if(cepBarra()){MFA.treme($('#ctCepMsg'));return}if(!F.reportValidity()){MFA.treme($('#ctEnviar'));return}guardaForm();
 var t=tot(),ids=Object.keys(st.cart).filter(function(id){return PI[id]}),L=[];
 L.push('*Novo pedido pelo site*','Loja: '+l.nome,'');
 L.push('*Itens*');ids.forEach(function(id){var p=PI[id],q=st.cart[id];L.push('• '+(MFP.porUn(st,p)?MFP.unTxt(p,st.un[id],true)+' (cerca de '+MFP.kg(q)+')':qtxt(p))+' — '+p.n+' · código '+id+' ('+brl(p.p)+'/'+p.u+') = '+brl(p.p*q))});
 L.push('','*Subtotal:* '+brl(t.s));if(ids.some(function(id){return PI[id].u==='kg'}))L.push('_Itens por peso: valor final conforme a pesagem._');
 if(ids.some(function(id){return MFP.porUn(st,PI[id])}))L.push('_Itens por unidade: peso médio. Separe a quantidade de unidades._');
L.push('_Preços e itens conferidos pela loja antes de confirmar o pedido._');
 L.push('','*Cliente:* '+val('nome'),'*WhatsApp:* '+val('fone'),'*Cidade:* '+cidade());
 if(val('receber')==='Entrega'){L.push('*Receber:* Entrega','*CEP:* '+cepLinha(),'*Endereço:* '+val('rua')+', '+val('num')+(val('comp')?' — '+val('comp'):'')+' — '+val('bairro'));if(val('ref'))L.push('*Referência:* '+val('ref'))}else L.push('*Receber:* Retirada na loja','*Retirar:* '+MFH.texto(rtVal()));
 var pg=val('pagamento');L.push('*Pagamento:* '+pg+(pg==='Dinheiro'&&val('troco')?' (troco para R$ '+val('troco')+')':''));
 L.push('*Se faltar algum item:* '+val('substituir'));if(val('obs'))L.push('*Observação:* '+val('obs'));
 var sp=spPedido(l,ids);if(sp)L.push('',sp);
 var url='https://wa.me/'+l.whatsapp+'?text='+encodeURIComponent(L.join('\n'));
 st.ped=JSON.parse(JSON.stringify(st.cart));st.pun=JSON.parse(JSON.stringify(st.un));save();
 EV('pedido',l.slug,t.s.toFixed(2),ids.map(function(id){return PI[id].n0+'~'+st.cart[id]}).join('|'));var vai=function(){window.open(url,'_blank','noopener');$('#ctOk').hidden=false;spAco()};
 /* a cena do caixote dura 0,6 s antes do WhatsApp abrir: passando de 1 segundo, o iPhone bloqueia a janela */
 if(window.MFE&&MFA.pode())MFE.envia({t:e.timeStamp,vai:vai,url:url,loja:l.nome,sp:spU,fotos:ids.map(function(id){return PI[id]}).filter(function(p){return p.f}).slice(0,6).map(function(p){return MFP.img(p,'',true)}),n:ids.length,volta:volta});else vai()}

/* ---------- cópia do pedido para a equipe separar ----------
   Só para lojas que têm separador (o servidor diz quais). Vai sem telefone, rua nem número. O pedido continua sendo o do WhatsApp. */
var SPK='mf-sep-ped',SPL='mf-sep-lojas',SPA='mf-sep-acomp',spH=0;
function spLe(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
function spPoe(k,v){try{if(v)localStorage.setItem(k,JSON.stringify(v));else localStorage.removeItem(k)}catch(e){}}
function spPost(o){return fetch(MFP.fonte,{method:'POST',keepalive:true,body:JSON.stringify(o)}).then(function(r){return r.json()})}
function spLojas(){if(Date.now()-spH<3e5)return;spH=Date.now();spPost({acao:'sep_tem'}).then(function(j){spPoe(SPL,j.ok&&j.lojas&&j.lojas.length?j.lojas:null);spPoe(SPA,j.ok&&j.acomp||null);spPoe('mf-sep-un',j.ok&&j.un||null)}).catch(function(){spH=0})}
function spManda(x){return spPost(Object.assign({acao:'pedido',id:x.id},x.o)).then(function(){var a=spLe(SPK);if(a&&a.id===x.id){a.ok=1;delete a.o;spPoe(SPK,a)}}).catch(function(){})}
/* servidor que ainda não guarda as unidades: elas vão escritas no recado do pedido */
function SPUN(){return spLe('mf-sep-un')}
function spObs(ids){var u=ids.filter(function(id){return MFP.porUn(st,PI[id])}).map(function(id){return MFP.unTxt(PI[id],st.un[id])+' de '+PI[id].n});return [val('obs'),u.length?'Por unidade: '+u.join(', '):''].filter(Boolean).join(' | ')}
/* devolve a linha do link para a mensagem; tocar de novo em Enviar com o mesmo pedido usa o mesmo link */
var spU='';
function spPedido(l,ids){spU='';if((spLe(SPL)||[]).indexOf(l.slug)<0||!window.crypto)return '';
 var o={loja:l.slug,itens:ids.map(function(id){var q=st.cart[id];if(!MFP.porUn(st,PI[id]))return [id,q];return SPUN()?[id,q,st.un[id]]:[id,Math.max(.1,q)]}),nome:val('nome'),cidade:typeof cidade==='function'?cidade():'',bairro:val('receber')==='Entrega'?val('bairro'):'',receber:val('receber'),ret:rtVal(),substituir:val('substituir'),obs:SPUN()?val('obs'):spObs(ids)},k=JSON.stringify(o),h=0,i,a=spLe(SPK);
 for(i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))|0;
 if(!a||a.k!==h||Date.now()-a.h>36e5){var A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',id='P';[].forEach.call(crypto.getRandomValues(new Uint8Array(10)),function(x){id+=A[x%32]});a={id:id,k:h,h:Date.now(),o:o};spPoe(SPK,a)}
 if(!a.ok)spManda(a);
 spU=spLe(SPA)?location.origin+'/acompanhar/#'+a.id:'';
 return (spU?'*Acompanhe seu pedido:* '+spU+'\n\n':'')+'Separação (uso da loja): '+location.origin+'/separar/#'+a.id}
/* depois do envio, o mesmo link aparece aqui embaixo do aviso */
function spAco(){var a=$('#ctAco');if(!a){a=document.createElement('a');a.id='ctAco';a.className='ct-aco';a.target='_blank';a.rel='noopener';a.textContent='Acompanhar meu pedido';$('#ctOk').insertAdjacentElement('afterend',a)}a.hidden=!spU;if(spU)a.href=spU}
/* a internet caiu bem na hora: manda a cópia na próxima vez que o catálogo abrir, até 1 hora depois */
(function(){var a=spLe(SPK);if(a&&!a.ok&&a.o){if(Date.now()-a.h<36e5)spManda(a);else spPoe(SPK,null)}})();

/* ---------- horário da retirada ----------
   As regras (prazo, funcionamento, feriados) ficam em retirada.js. Aqui só se monta a escolha e se confere de novo ao enviar. */
var rtD=[],rtFoi=false;
function rtVal(){return val('receber')==='Entrega'||!val('retdia')||!val('rethora')?'':val('retdia')+' '+val('rethora')}
function rtPoe(s,h){if(s.__h!==h){var v=s.value;s.innerHTML=h;s.__h=h;s.value=v;if(s.selectedIndex<0)s.selectedIndex=0}}
function retirada(){var F=$('#ctForm').elements,s=F.retdia,q=F.rethora,l=loja(),on=!!l&&val('receber')!=='Entrega',a;$('#ctRet').hidden=!on;q.required=on;q.setCustomValidity('');if(!on)return;
 rtD=MFH.dias(l.slug);a=q.value&&s.value+' '+q.value;
 rtPoe(s,rtD.map(function(x){return '<option value="'+x.d+'">'+esc(x.r.charAt(0).toUpperCase()+x.r.slice(1))+'</option>'}).join(''));
 var x=rtD.filter(function(d){return d.d===s.value})[0]||rtD[0];
 if(s.__d&&s.__d!==s.value&&!s.__u)q.value='';s.__d=s.value;s.__u=0;
 rtPoe(q,'<option value="">Escolha</option>'+x.h.map(function(h){return '<option value="'+h+'">'+MFH.hora(h)+'</option>'}).join(''));
 if(q.value)rtFoi=false;else if(a)rtFoi=true;
 q.setCustomValidity(q.value?'':'Escolha o horário da retirada');
 $('#ctRetN').innerHTML=(rtFoi?'<b>O horário que você tinha escolhido não está mais disponível. Escolha outro.</b> ':'')+(x.festa?esc(x.festa.charAt(0).toUpperCase()+x.festa.slice(1))+': a loja precisa de '+MFH.tempo(x.pz)+' para separar o pedido.':'A loja precisa de '+MFH.tempo(x.pz)+' para separar o pedido.')}
/* só a pessoa pode levar a mesma hora para outro dia; se o dia venceu sozinho, ela escolhe de novo */
$('#ctForm').elements.retdia.addEventListener('change',function(){this.__u=1});
/* o tempo passa com o carrinho aberto: tira os horários vencidos, sem mexer em lista que a pessoa está usando */
setInterval(function(){if($('#ctDrawer').classList.contains('open')&&!/^SELECT$/.test((document.activeElement||{}).tagName||''))retirada()},3e4);

/* ---------- eventos ---------- */
document.addEventListener('click',function(e){var b=e.target.closest('button,[data-open]');if(!b)return;
 var a=b.dataset.a;if(a==='loja'){abreLoja();return}
 if(a==='tudo'){st.cat='Todas';cats();grid();sobe();return}
 if(a==='retirar'){$('#ctForm [name=receber][value="Retirada na loja"]').checked=true;toggles();guardaForm();$('#ctForm [name=receber]:checked').focus();return}
 if(a==='recarregar'){load();return}
 if(a==='limpabusca'){limpaBusca();return}
 if(a==='fechaficha'){$('#ctProd').close();return}
 var card=b.closest('[data-id]');if(card&&a==='ficha'){var de=MFA.pega($('.fru img',card));ficha(card.dataset.id,false,de);MFA.respinga($('#ctProd'),e);return}if(card&&(a==='kg'||a==='un')){modo(card.dataset.id,a==='un',b);return}if(card&&a==='manda'){manda(card.dataset.id);return}
 if(card&&(a==='+'||a==='-')){var ft=a==='+'&&!card.closest('#ctItens')&&card.querySelector('.fru img');var pd=PI[card.dataset.id],tinha=st.cart[card.dataset.id]||0;add(card.dataset.id,a==='+'?1:-1);if(a==='+'&&pd&&(st.cart[pd.id]||0)>tinha){MFA.voa(ft,$('#ctBar').hidden?$('#ctCartBtn'):$('#ctBarBtn'),pd.id);if(ft)MFA.mais($('.ct-ac .ct-q',card),'+'+(MFP.porUn(st,pd)?MFP.unTxt(pd,1):MFP.qtd(st,pd,step(pd))))}return}
 if(b.dataset.c!=null&&b.closest('#ctCats')){var ia=qual('#ctCats');st.cat=b.dataset.c;st.fam='';st.q='';$('#ctBusca').value='';cats();grid();toque(ia,'#ctCats',e);return}
 if(b.dataset.f!=null&&b.closest('#ctFam')){var fa=qual('#ctFam');st.fam=b.dataset.f;cats();grid();toque(fa,'#ctFam',e);return}
 if(b.id==='ctRep'){MFA.respinga(b,e,{n:12});refaz();return}
 if(b.id==='ctX'){limpaBusca();$('#ctBusca').focus();return}
 if(b.dataset.l){if(loja()){if(MFP.parada(st.loja))location.href='/catalogo/?loja='+encodeURIComponent(b.dataset.l);return}MFP.escolhe(b.dataset.l);st.loja=MFP.fixa;EV('loja_cat',st.loja);lojaUI();$('#ctLojaDlg').close();primeira=1;var D=$('#ctProd'),x=D.open&&$('[data-id]',D);if(x)abrirP=x.dataset.id;ALL=[];load();return}
 if(b.id==='ctLojaBtn'||b.id==='ctTrocaLoja'){abreLoja();return}
 if(b.id==='ctBarBtn'||b.id==='ctCartBtn'){if(!st.loja){abreLoja();return}abre();return}
 if(b.id==='ctFecha'){fecha();return}if(b.id==='ctContinuar'){volta();return}
 if(b.id==='ctLimpar'){var velho=st.cart;desfaz.u=st.un;st.un={};st.cart={};save();grid();bar();repetir();drawer();desfaz(velho);return}
 if(b.id==='ctDesf'){st.cart=desfaz.v||{};st.un=desfaz.u||{};save();grid();bar();repetir();drawer();return}
 if(b.id==='ctLojaX'){$('#ctLojaDlg').close()}});
/* limpar o carrinho pode ser desfeito */
function desfaz(v){desfaz.v=v;if(Object.keys(v).length)$('#ctItens').insertAdjacentHTML('beforeend','<li class="ct-empty"><button type="button" class="ct-link" id="ctDesf">Desfazer</button></li>')}
function limpaBusca(){st.q='';$('#ctBusca').value='';cats();grid()}
/* troca de categoria no meio da lista: volta para o começo dos produtos */
function sobe(){var y=$('#ctHero').offsetTop-$('#nav').offsetHeight;if(scrollY>y)scrollTo({top:y,behavior:'instant'})}
$('#ctBusca').value=st.q;
/* cutucar a fruta grande da ficha */
$('#ctProd').addEventListener('click',function(e){var f=e.target.closest('.fru.g');if(f){MFA.aperta(f.firstElementChild);MFA.respinga(f,e,{n:12,r:96})}});
$('#ctBusca').addEventListener('input',function(){st.q=this.value;cats();grid();clearTimeout(tBusca);var q=st.q.trim().toLowerCase();if(q.length>=2)tBusca=setTimeout(function(){EV('busca',q,nBusca)},1500)});
$('#ctForm').addEventListener('change',function(){toggles();guardaForm()});
$('#ctForm').addEventListener('submit',pedido);
$('#ctForm').elements.cep.addEventListener('input',cepDigita);
$('#ctDrawer').addEventListener('click',function(e){if(e.target===this)fecha()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&$('#ctDrawer').classList.contains('open')&&!$('dialog[open]'))fecha()});
['#ctProd','#ctLojaDlg'].forEach(function(q){$(q).addEventListener('click',function(e){if(e.target===this)this.close()})});
lojaUI();bar();load();if(!loja()&&!abrirP)setTimeout(abreLoja,400);
})();
