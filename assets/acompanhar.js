/* Acompanhar o pedido. O código vem depois do # (não vai para nenhum servidor de página) e o Apps Script do catálogo
   devolve só a etapa, a loja, a quantidade de produtos e o total. Quem avança a etapa é o separador, em /separar/. */
(function(){
'use strict';
var LOJAS=[{"slug":"rosario","nome":"Carinho da Terra - Arcos","end":"Rua do Rosário, 395 · Arcos","whatsapp":"553734052508"},{"slug":"barreiro","nome":"Carinho da Terra - Barreiro","end":"Av. Afonso Vaz de Melo, 799, Barreiro · Belo Horizonte","whatsapp":"5531994834019"},{"slug":"betania","nome":"Carinho da Terra - Betânia","end":"Rua Antônio Gravatá, 60, Cinquentenário · Belo Horizonte","whatsapp":"5531998615307"},{"slug":"grajau","nome":"Carinho da Terra - Grajaú","end":"R. Paula Cândido, 474, Grajaú · Belo Horizonte","whatsapp":"553184923575"},{"slug":"centro","nome":"Minas Frutt - Centro","end":"Praça Cristóvão Faria, 8, Centro · Formiga","whatsapp":"553733214178"},{"slug":"sagrado-coracao","nome":"Minas Frutt - Sagrado Coração","end":"Av. Abílio Machado, 184, Sagrado Coração de Jesus · Formiga","whatsapp":"553733222461"},{"slug":"ribeirao-das-neves","nome":"ABC San Marino - Ribeirão das Neves","end":"Rua 37, 143, San Marino · Ribeirão das Neves","whatsapp":"5531971781139"}],$=function(s){return document.getElementById(s)},id='',P=null,visto='',erros=0,tm=0,vez=0;
function pega(){id=(location.hash.match(/^#(P[A-Z2-9]{10})$/)||[])[1]||''}
var fd=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit'}),fh=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit'});
function hora(h){return h?(fd.format(h)===fd.format(Date.now())?'':fd.format(h)+', ')+fh.format(h):''}
function marcada(r){var m=/^\d{4}-(\d\d)-(\d\d) (\d\d:\d\d)$/.exec(r||'');return m?m[2]+'/'+m[1]+' às '+m[3]:''}
function botao(t,u,fora){var a=document.createElement('a');a.className='btn'+(fora?'':' out');a.textContent=t;a.href=u;if(fora){a.target='_blank';a.rel='noopener noreferrer'}return a}
/* cada etapa tem a cor de uma fruta, como o resto do site */
var COR={novo:['#a6e06a','#17380f'],separando:['#ffc526','#4a2a00'],pronto:['#b9ecd0','#0d3b2a'],saiu:['#ff9e6d','#4d1400'],entregue:['#a6e06a','#17380f'],cancelado:['#e4e7dc','#1d1d1b']};
function fala(p,l){var e=p.ent;return {novo:['Pedido enviado','A loja ainda não começou a separar. O pedido só vale depois que você toca em enviar no WhatsApp.'],
 separando:['Estamos separando','A equipe da loja está escolhendo os seus produtos.'],
 pronto:e?['Tudo separado','Seu pedido está pronto e logo sai para entrega.']:['Pronto para retirar','Pode vir buscar na loja'+(l?': '+l.end.replace(/ · /g,', '):'')+'.'],
 saiu:['Saiu para entrega','Seu pedido está a caminho.'],
 entregue:e?['Pedido entregue','Obrigado por comprar com a gente. Bom proveito!']:['Pedido retirado','Obrigado por comprar com a gente. Bom proveito!'],
 cancelado:['Pedido parado','Este pedido não está em andamento. Fale com a loja para saber o que aconteceu.']}[p.st]||['Pedido na loja','Fale com a loja para saber mais.']}
function cor(k){var c=COR[k]||COR.novo,s=document.body.style;s.setProperty('--b',c[0]);s.setProperty('--t',c[1]);document.querySelector('meta[name=theme-color]').content=c[0]}
function txt(k,t){if($(k).textContent!==t)$(k).textContent=t}
function pinta(){var p=P,l=LOJAS.filter(function(x){return x.slug===p.l})[0],f=fala(p,l),E=[['novo','Pedido enviado',p.h],['separando','Separando os produtos',p.ini],['pronto',p.ent?'Tudo separado':'Pronto para retirar',p.fim]];
 if(p.ent)E.push(['saiu','Saiu para entrega',p.saiu]);E.push(['entregue',p.ent?'Entregue':'Retirado',p.entregue]);
 cor(p.st);txt('acCod','Pedido #'+id.slice(1,5)+(l?' · '+l.nome:''));txt('acT',f[0]);txt('acX',f[1]+(!p.ent&&marcada(p.ret)&&/novo|separando|pronto/.test(p.st)?' Retirada marcada para '+marcada(p.ret)+'.':''));document.title=f[0]+' · Pedido #'+id.slice(1,5);
 var n=E.map(function(e){return e[0]}).indexOf(p.st),o=$('acE');o.hidden=n<0;o.textContent='';
 E.forEach(function(e,i){var li=document.createElement('li'),c=document.createElement('i'),b=document.createElement('b'),t=document.createElement('time'),u=i===E.length-1;
  li.className=i<n?'foi':i===n?'aqui'+(u?' fim':''):'';if(i===n)li.setAttribute('aria-current','step');c.setAttribute('aria-hidden','true');if(i<n||i===n&&u)c.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 12.500l4.700 4.600L19 7.500" fill="none" stroke="currentColor" stroke-width="3.200"/></svg>';
  b.textContent=e[1];t.textContent=i<=n?hora(e[2]):'';li.append(c,b,t);o.appendChild(li)});
 $('acR').hidden=!p.t;if(p.t)txt('acR',p.ni+(p.ni>1?' produtos':' produto')+', total de '+MFP.brl(p.t)+(p.ent&&!acabou()?'. A taxa de entrega, se houver, é combinada à parte.':'.'));
 var B=$('acB');B.textContent='';if(l&&l.whatsapp)B.appendChild(botao('Falar com a loja','https://wa.me/'+l.whatsapp+'?text='+encodeURIComponent('Olá! É sobre o meu pedido #'+id.slice(1,5)+' do site.'),1));B.appendChild(botao('Ir para o catálogo','/catalogo/'));
 acabou()?txt('acN',''):nota();if(visto!==p.st)mudou(p.st)}
/* chegou uma etapa nova: o título sobe, o caminho aparece passo a passo e o pedido entregue ganha festa */
function mudou(s){var A=window.MFA,pr=!visto;visto=s;if(!A)return;A.palavras($('acT'));A.sobe($('acX'),1);var L=$('acE').children,q=$('acE').querySelector('.aqui i');if(pr)[].forEach.call(L,function(l,i){A.sobe(l,i+1)});if(q)A.faz(q,[{transform:'scale(.2)'},{transform:'scale(1.25)',offset:.6},{transform:'none'}],{duration:460,delay:pr?420:0});if(s==='entregue')setTimeout(function(){A.festa(q)},pr?700:200)}
function acabou(){return P&&P.st==='entregue'}
function nota(){txt('acN',erros?'Sem conexão agora. Tentamos de novo sozinhos.':'Esta página se atualiza sozinha. Última atualização às '+fh.format(Date.now())+'.')}
function some(t,x){P=null;cor('cancelado');txt('acCod','');txt('acT',t);txt('acX',x);$('acE').hidden=$('acR').hidden=true;var B=$('acB');B.textContent='';B.appendChild(botao('Ir para o catálogo','/catalogo/'));txt('acN','')}
/* pergunta de novo a cada 45 segundos com a página à vista; sem conexão, vai espaçando */
function marca(){clearTimeout(tm);if(id&&!acabou())tm=setTimeout(busca,erros?Math.min(3e5,2e4*erros):45e3)}
function busca(){clearTimeout(tm);if(!id){some('Falta o código do pedido','Abra o link que foi na mensagem do seu pedido, no WhatsApp.');return}if(document.hidden)return;
 var q=id,v=++vez;fetch(MFP.fonte,{method:'POST',body:JSON.stringify({acao:'acompanha',id:id})}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){if(q!==id||v!==vez)return;
  if(j.ok){erros=0;P=j.p;pinta()}else if(j.erro==='nao'){erros=0;some('Não achamos esse pedido','Se você acabou de enviar, espere um minuto: esta página procura de novo sozinha. Os pedidos ficam aqui por 30 dias.')}else throw 0;marca()})
 .catch(function(){if(q!==id||v!==vez)return;erros++;if(P)nota();else{txt('acT','Sem conexão agora');txt('acX','Tentamos de novo sozinhos em alguns segundos.')}marca()})}
document.addEventListener('visibilitychange',function(){if(!document.hidden&&!acabou())busca()});window.addEventListener('online',function(){if(!acabou())busca()});
window.addEventListener('hashchange',function(){pega();P=null;busca()});
pega();busca();
})();
