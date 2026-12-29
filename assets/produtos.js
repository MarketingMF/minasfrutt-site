/* Base comum do catálogo e da página inicial: leitura da planilha, nomes com acento,
   recorte e cor das fotos e dicas de cada produto. */
(function(){
'use strict';
var M=window.MFP={};
/* se M.fixa e M.escolhe existirem (uma loja por cliente), a página inicial e as receitas chamam M.escolhe(loja) e somem com a escolha */
M.fonte='https://script.google.com/macros/s/AKfycbzSZsWPFuo4hlWmSHAdlY61sbSFkjT_eGMxfelh20xjgQ_xafBt82FSHpp33ozx3luJOQ/exec';
/* ---------- uma loja por cliente ----------
   A loja escolhida fica presa ao aparelho em M.fixa, sem botão de trocar no catálogo.
   Só um link com ?loja=barreiro troca: o "Pedir aqui" das lojas, o QR ou um link de fora. M.trocou guarda a loja anterior e M.antes a lista dela, para o aviso. */
var LJ=['rosario','barreiro','betania','grajau','centro','sagrado-coracao','ribeirao-das-neves'],KL='mf-cat-v1';
/* lojas que não recebem pedido pelo site: os preços continuam à vista, a loja some das escolhas e o carrinho pede outra loja.
   Para pausar ou religar, usar o aplica.py da pasta pausa-pedidos, que também acerta os botões das páginas. */
M.semPedido=['barreiro'];
M.parada=function(l){return M.semPedido.indexOf(l)>=0};
M.fixa='';M.trocou='';
function guardado(){try{return JSON.parse(localStorage.getItem(KL)||'{}')||{}}catch(e){return{}}}
M.escolhe=function(l){if(LJ.indexOf(l)<0)return;M.fixa=l;var o=guardado();o.loja=l;try{localStorage.setItem(KL,JSON.stringify(o))}catch(e){}};
(function(){var l=guardado().loja;if(LJ.indexOf(l)>=0)M.fixa=l;
 var u=new URLSearchParams(location.search),q=u.get('loja');if(q==null)return;
 if(LJ.indexOf(q)>=0&&q!==M.fixa){M.trocou=M.fixa;try{M.antes=(JSON.parse(sessionStorage.getItem('mf-precos')||'{}')||{}).t||''}catch(e){}M.escolhe(q)}
 u.delete('loja');try{history.replaceState(history.state,'',location.pathname+(String(u)?'?'+u:'')+location.hash)}catch(e){}})();
/* a loja mudou em outra aba, ou a pessoa voltou para uma página guardada pelo navegador: abre de novo, para não misturar preço de duas lojas */
function confere(){var l=guardado().loja;if(M.fixa&&l!==M.fixa&&LJ.indexOf(l)>=0)location.reload()}
addEventListener('pageshow',function(e){if(e.persisted)confere()});addEventListener('storage',confere);
document.addEventListener('visibilitychange',function(){if(!document.hidden)confere()});
M.esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
M.brl=function(v){return v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})};
/* preço como na placa da banca: os centavos menores, em cima */
M.placa=function(v,u){var t=v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}).split(',');return '<span class="placa'+(v>=1000?' c4':v>=100?' c3':'')+'"><i>R$ </i><b>'+t[0]+'<span>,</span><sup>'+t[1]+'</sup></b><small>/'+u+'</small></span>'};
/* preço antigo riscado: só existe quando o sistema da loja mandou uma oferta programada que ainda vale */
M.risca=function(v){return v?'<s class="antes"><span class="so-voz">De </span>'+M.brl(v)+'<span class="so-voz"> por</span></s>':''};
M.norm=function(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()};

/* ---------- planilha ---------- */
M.csv=function(t){var R=[],r=[],f='',q=false;for(var i=0;i<t.length;i++){var c=t[i];
 if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
 else if(c==='"')q=true;else if(c===','||c===';'){r.push(f);f=''}else if(c==='\n'){r.push(f);R.push(r);r=[];f=''}else if(c!=='\r')f+=c}
 if(f||r.length){r.push(f);R.push(r)}var h=(R.shift()||[]).map(function(x){return x.trim().toLowerCase()});
 return R.filter(function(x){return x.join('').trim()}).map(function(x){var o={};h.forEach(function(k,j){o[k]=(x[j]||'').trim()});return o})};
M.num=function(v){v=String(v||'').replace(/[R$\s]/g,'');if(v.indexOf(',')>=0)v=v.replace(/\./g,'').replace(',','.');return parseFloat(v)||0};
M.foto=function(f){if(!f)return'';if(/^https:\/\//.test(f))return f;if(/\.(jpe?g|png|webp)$/i.test(f))return '/assets/img/catalogo/'+f.replace(/[^a-z0-9.-]/gi,'');return '/assets/img/nossas/'+f.replace(/[^a-z0-9-]/gi,'')+'-640.jpg'};
/* oferta programada: "antes" é o preço normal e "fim" o último dia dela (AAAA-MM-DD, com ou sem HH:MM, hora de Brasília).
   Passou do fim, o preço normal volta sozinho, mesmo com a página guardada. */
function oferta(v,antes,fim){if(!(v>0&&antes>v))return{v:v,a:0};fim=String(fim||'').trim();if(!fim)return{v:v,a:antes};
 if(!/^\d{4}-\d\d-\d\d( \d\d:\d\d)?$/.test(fim))return{v:v,a:0};
 var agora=new Date(Date.now()-108e5).toISOString().slice(0,16).replace('T',' ');return agora>(fim.length===10?fim+' 23:59':fim)?{v:antes,a:0}:{v:v,a:antes}}
/* baixa só a loja do aparelho; sem loja, os produtos vêm sem preço. Guarda por menos de 3 min para a próxima página abrir na hora. */
function baixa(l,novo){var k='mf-precos',g;try{g=JSON.parse(sessionStorage.getItem(k)||'null')}catch(e){}
 if(!novo&&g&&g.l===l&&Date.now()-g.h<17e4)return Promise.resolve(g.t);
 return fetch(M.fonte+'?loja='+encodeURIComponent(l),{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('planilha');return r.text()}).then(function(t){if(!/^codigo,nome/.test(t))throw new Error('planilha');try{sessionStorage.setItem(k,JSON.stringify({l:l,h:Date.now(),t:t}))}catch(e){}return t})}
/* preços sempre em dia: com a página à vista, busca de novo a cada 3 minutos e assim que a pessoa volta para ela.
   Só chama muda(lista) quando algo mudou, para a tela não piscar à toa. Sem internet, fica o que já estava. */
var VOLTA=18e4,ultimo=0,visto='';
M.vigia=function(muda){function vai(){if(document.hidden||Date.now()-ultimo<VOLTA-5e3)return;var antes=visto,lj=M.fixa;ultimo=Date.now();
  M.carrega(true).then(function(L){if(lj===M.fixa&&antes&&visto!==antes)muda(L)}).catch(function(){})}
 setInterval(vai,VOLTA);document.addEventListener('visibilitychange',vai);addEventListener('pageshow',function(e){if(e.persisted)vai()})};
M.carrega=function(novo){var lj=M.fixa;return baixa(lj,novo).then(function(t){
 return M.csv(t).filter(function(p){return p.nome&&!/^n(ã|a)o$/i.test(p.ativo||'sim')&&p.foto}).map(function(p){var pr={};
  var of=oferta(M.num(p.preco),M.num(p.antes),p.fim);if(lj&&of.v>0)pr[lj]=of.v;
  return{id:String(p.codigo||p.nome),n0:p.nome,n:M.nome(p.nome),c:p.categoria||'Outros',u:/kg/i.test(p.unidade)?'kg':'un',pr:pr,geral:0,f:M.foto(p.foto),a:lj?of.a:0,d:!!lj&&of.a>0,ds:p.descricao||''}})}).then(function(L){if(lj===M.fixa){visto=JSON.stringify(L);if(!ultimo||novo)ultimo=Date.now()}return L})};

/* ---------- nomes: o sistema da loja exporta sem acento ---------- */
var AC={maca:'Maçã',mamao:'Mamão',limao:'Limão',melao:'Melão',pessego:'Pêssego',maracuja:'Maracujá',roma:'Romã',pinhao:'Pinhão',nespera:'Nêspera',uba:'Ubá',hawai:'Havaí',hadem:'Haden',
 dagua:"d'Água",italia:'Itália',vitoria:'Vitória',perola:'Pérola',asiatica:'Asiática',crisson:'Crimson',physsalis:'Physalis',jaboticaba:'Jabuticaba',pokan:'Poncã',murgot:'Murcott',abobora:'Abóbora',agriao:'Agrião',hidroponico:'Hidropônico',hidroponica:'Hidropônica',
 hortela:'Hortelã',manjericao:'Manjericão',salsao:'Salsão',feijao:'Feijão',poro:'Poró',pimentao:'Pimentão',graudo:'Graúdo',grauda:'Graúda',miudo:'Miúdo',miuda:'Miúda',media:'Média',medio:'Médio',holandes:'Holandês',duzia:'Dúzia',cabeca:'Cabeça',bdj:'Bandeja',und:'',brocolis:'Brócolis',rucula:'Rúcula',oregano:'Orégano',organico:'Orgânico',organica:'Orgânica',japones:'Japonês',basilico:'Basílico',amar:'Amarelo',jilo:'Jiló',moca:'Moça',chines:'Chinês',limoes:'Limões',macas:'Maçãs'};
M.nome=function(n){return String(n).split(/\s+/).map(function(w){var a=/^[A-Za-z]+$/.test(w)?AC[w.toLowerCase()]:null;return a==null?w:a}).filter(Boolean).join(' ')};

/* ---------- fotos e cores ----------
   Cada produto tem a sua cor. As fotos já recortadas ficam em assets/img/recorte (lista em recortes.js).
   Foto enviada depois pelo painel ainda não está na lista: o navegador tira o fundo branco e escolhe a cor na hora. */
var CORES=[['#ff93a4','#4a0714'],['#ffc7cf','#5a0f22'],['#ffc526','#5a2200'],['#f2ea6b','#1c3a12'],['#a6e06a','#17380f'],['#b9ecd0','#0d3b2a'],['#8fd3f4','#0c2f4d'],['#a9c8ff','#12245c'],['#c4a8f5','#2b0b3d'],['#ffd9a8','#6b1206'],['#ff9e6d','#4d1400'],['#f7b4d8','#4f0a35']];
var PALIDA=['#f1f6d3','#1c3a12'],FEITO={},REC=window.MFR||{};
function nomeF(f){return String(f||'').split('/').pop().replace(/\.\w+$/,'')}
M.recortada=function(p){return REC[nomeF(p.f)]>=0};
M.cor=function(p){var c=REC[nomeF(p.f)];if(c>=0)return CORES[c];if(c===-1)return PALIDA;var s=0;String(p.id).split('').forEach(function(x){s=(s*31+x.charCodeAt(0))%997});return CORES[s%12]};
M.estilo=function(p){var c=M.cor(p);return '--b:'+c[0]+';--t:'+c[1]};
/* grande=true usa o arquivo de 1400 px, para a tela cheia; sem ele vai o de 560 px */
M.img=function(p,cls,ansiosa,grande){var n=nomeF(p.f),c=REC[n],a=' alt="" decoding="async"'+(ansiosa?'':' loading="lazy"')+'>',k=cls?' '+cls:'';
 if(c>=0)return '<span class="fru'+k+'"><img src="/assets/img/recorte/'+M.esc(n)+(grande?'':'-p')+'.webp"'+a+'</span>';
 if(c===-1)return '<span class="fru int'+k+'"><img src="/assets/img/recorte/'+M.esc(n)+(grande?'':'-p')+'.webp"'+a+'</span>';
 if(FEITO[p.f])return '<span class="fru'+(FEITO[p.f]===1?' int':'')+k+'"><img src="'+(FEITO[p.f]===1?M.esc(p.f):FEITO[p.f])+'"'+a+'</span>';
 return '<span class="fru nova'+k+'"><img data-f="'+M.esc(p.f)+'" src="'+M.esc(p.f)+'"'+a+'</span>'};
/* tira o branco ligado à borda da foto; se a foto não tem fundo branco, devolve 1 (aparece inteira) */
function recorta(im){var w=Math.min(960,im.naturalWidth),h=Math.round(w*im.naturalHeight/im.naturalWidth),c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true}),n=w*h,i,q=[],V=new Uint8Array(n),tot=0;
 c.width=w;c.height=h;x.drawImage(im,0,0,w,h);var D=x.getImageData(0,0,w,h),d=D.data;
 function claro(i){var r=d[i*4],g=d[i*4+1],b=d[i*4+2],m=Math.min(r,g,b);return m>230&&Math.max(r,g,b)-m<18}
 function poe(i){if(!V[i]&&claro(i)){V[i]=1;tot++;q.push(i)}}
 for(i=0;i<w;i++){poe(i);poe(n-w+i)}for(i=0;i<h;i++){poe(i*w);poe(i*w+w-1)}
 if(tot<(w+h)*1.2)return 1;
 while(q.length){i=q.pop();var X=i%w;if(X)poe(i-1);if(X<w-1)poe(i+1);if(i>=w)poe(i-w);if(i<n-w)poe(i+w)}
 if(tot<n*.12||tot>n*.98)return 1;
 var x0=w,x1=0,y0=h,y1=0;for(i=0;i<n;i++){if(V[i]){d[i*4+3]=0;continue}var cx=i%w,cy=(i/w)|0,viz=(cx&&V[i-1]||0)+(cx<w-1&&V[i+1]||0)+(cy&&V[i-w]||0)+(cy<h-1&&V[i+w]||0);
  if(viz)d[i*4+3]=viz>1?40:120;if(cx<x0)x0=cx;if(cx>x1)x1=cx;if(cy<y0)y0=cy;if(cy>y1)y1=cy}
 x.putImageData(D,0,0);var o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(c,-x0,-y0);return o.toDataURL('image/webp',.86)}
document.addEventListener('load',function(e){var i=e.target,f=i.dataset&&i.dataset.f;if(!f)return;var r=FEITO[f];if(!r){try{r=recorta(i)}catch(x){r=1}FEITO[f]=r}
 i.removeAttribute('data-f');if(r===1)i.parentNode.classList.add('int');else i.src=r;i.parentNode.classList.remove('nova')},true);
document.addEventListener('error',function(e){var i=e.target;if(i.tagName==='IMG'&&i.parentNode&&i.parentNode.classList.contains('fru')){i.parentNode.classList.add('sem');i.remove()}},true);

/* ---------- carrinho: o mesmo no catálogo, na página inicial e nas receitas ---------- */
M.carrinho=function(){var K='mf-cat-v1',C={};
 C.le=function(){var s={};try{s=JSON.parse(localStorage.getItem(K)||'{}')||{}}catch(e){}if(!s.cart||typeof s.cart!=='object')s.cart={};if(M.fixa)s.loja=M.fixa;C.st=s;return s};
 C.save=function(){try{localStorage.setItem(K,JSON.stringify(C.st))}catch(e){}};
 C.passo=function(p){return p.u==='kg'?.5:1};
 C.qtd=function(p,q){q=q==null?+C.st.cart[p.id]||0:q;return p.u==='kg'?String(q).replace('.',',')+' kg':q+' un'};
 C.preco=function(p){return C.st.loja?p.pr[C.st.loja]||p.geral||0:0};
 C.poe=function(p,d){if(!C.preco(p))return;if(!C.st.cart[p.id]&&d>0&&window.MF_EV)MF_EV('add',p.n0,p.id,C.st.loja);var q=Math.round(((+C.st.cart[p.id]||0)+d)*10)/10;if(q<=0)delete C.st.cart[p.id];else C.st.cart[p.id]=Math.min(q,p.u==='kg'?30:50);C.save()};
 /* barra de baixo: itens, total e o atalho para fechar o pedido */
 C.barra=function(B,P){var n=0,s=0,L=[];Object.keys(C.st.cart).forEach(function(id){var p=P[id],v=p&&C.preco(p);if(v){n++;s+=v*C.st.cart[id];if(p.f)L.push({id:id,h:M.img(p,'',true)})}});document.body.classList.toggle('tem-bar',!!n);
  if(!n){B.hidden=true;B.innerHTML='';return}var nova=B.hidden||!B.firstChild;if(nova)B.innerHTML='<a href="/catalogo/?carrinho=1"><span></span><strong></strong><i>Fechar pedido</i></a>';B.hidden=false;
  B.querySelector('span').textContent=n+(n>1?' itens':' item');s=Math.round(s*100)/100;if(window.MFA){MFA.conta(B.querySelector('strong'),s,M.brl);if(nova)MFA.sobe(B.firstChild);/* nas receitas a cesta ficaria em cima do texto */if(MFA.cesta&&!document.querySelector('.rc'))MFA.cesta(B,L)}else B.querySelector('strong').textContent=M.brl(s)};
 C.le();return C};

/* ---------- dicas (as mesmas fichas da página inicial) ---------- */
window.PROD={"uvas": {"k": "uvas", "n": "Uvas", "g": "frutas", "safra": "O ano todo, mais docinhas no verão", "esc": "Cachos firmes, bagos grudados no talo e sem partes murchas. O pozinho branco na casca é natural e mostra que a uva é fresca.", "guarda": "Na geladeira, sem lavar, dentro de um saco de papel. Lave só na hora de comer.", "dica": "Congele os bagos lavados e secos: viram um picolé natural."}, "morangos": {"k": "morangos", "n": "Morangos", "g": "frutas", "safra": "Mais doces de maio a outubro", "esc": "Vermelho por inteiro até perto do cabinho, brilhantes e com a folhinha verde e viçosa.", "guarda": "Na geladeira, numa travessa forrada com papel toalha, sem lavar. Duram de 2 a 3 dias.", "dica": "Lave com o cabinho ainda preso, assim ele não absorve água e perde o sabor.", "rec": "geleia-rapida-de-morango"}, "macas": {"k": "macas", "n": "Maçãs", "g": "frutas", "safra": "O ano todo, colheita de janeiro a maio", "esc": "Firmes ao apertar de leve, casca lisa e sem manchas escuras. O cheirinho doce indica que estão no ponto.", "guarda": "Na gaveta da geladeira duram semanas. Guarde longe de outras frutas, porque a maçã acelera o amadurecimento delas.", "dica": "Pingue umas gotas de limão na maçã cortada para ela não escurecer.", "rec": "maca-assada-com-canela"}, "bananas": {"k": "bananas", "n": "Bananas", "g": "frutas", "safra": "O ano todo", "esc": "Para comer logo, escolha as amarelinhas. Para a semana, leve algumas ainda esverdeadas.", "guarda": "Fora da geladeira, em lugar fresco. Pendurar o cacho ajuda a durar mais.", "dica": "Banana bem madura, com pintinhas, é a melhor para vitamina e bolo.", "rec": "vitamina-de-banana-e-mirtilo"}, "limoes": {"k": "limoes", "n": "Limões", "g": "frutas", "safra": "O ano todo", "esc": "Casca fina, lisa e brilhante, pesado para o tamanho: sinal de muito suco.", "guarda": "Na geladeira, dentro de um pote ou saco fechado, duram até 3 semanas.", "dica": "Role o limão na pia apertando com a mão antes de cortar: rende mais suco.", "rec": "limonada-suica"}, "laranjas": {"k": "laranjas", "n": "Laranjas", "g": "frutas", "safra": "O ano todo, com várias variedades", "esc": "Pesadas, firmes e com a casca lisa. A cor verde não quer dizer que está azeda.", "guarda": "Fora da geladeira por até uma semana, ou na geladeira por até três.", "dica": "Suco de laranja perde vitamina C rápido: o ideal é tomar logo depois de espremer.", "rec": "salada-de-beterraba-com-laranja"}, "tangerinas": {"k": "tangerinas", "n": "Tangerinas", "g": "frutas", "safra": "De abril a julho", "esc": "Casca brilhante e bem colada nos gomos, sem partes moles ou ressecadas.", "guarda": "Em lugar fresco e arejado por alguns dias, ou na geladeira por até duas semanas.", "dica": "Ótima para a lancheira das crianças: descasca fácil e não precisa de faca."}, "mamao": {"k": "mamao", "n": "Mamão", "g": "frutas", "safra": "O ano todo", "esc": "Para comer hoje, casca amarela que cede um pouco ao apertar. Com listras verdes, amadurece em 2 ou 3 dias.", "guarda": "Amadureça fora da geladeira. Depois de maduro, vai para a geladeira.", "dica": "Embrulhar em jornal acelera o amadurecimento.", "rec": "salada-de-frutas-da-casa"}, "melancia": {"k": "melancia", "n": "Melancia", "g": "frutas", "safra": "De setembro a março", "esc": "Dê umas batidinhas: som oco indica que está madura. A manchinha amarela embaixo também é um bom sinal.", "guarda": "Inteira, fora da geladeira. Cortada, coberta com filme na geladeira por até 4 dias.", "dica": "Bate muito bem com hortelã num suco refrescante.", "rec": "sorbet-de-melancia"}, "abacaxis": {"k": "abacaxis", "n": "Abacaxi", "g": "frutas", "safra": "Mais doce de novembro a fevereiro", "esc": "Cheiro doce na base e pesado para o tamanho.", "guarda": "Fora da geladeira por 1 ou 2 dias. Descascado, em pote fechado na geladeira.", "dica": "Guarde a casca para fazer um chá ou um refresco caseiro.", "rec": "suco-de-abacaxi-com-hortela"}, "manga": {"k": "manga", "n": "Manga", "g": "frutas", "safra": "De outubro a janeiro", "esc": "Cheirosa perto do cabinho e cedendo levemente ao toque. A cor varia conforme a variedade.", "guarda": "Amadureça fora da geladeira. Madura, guarde na geladeira por até 5 dias.", "dica": "Corte em cubinhos na própria casca, em formato de xadrez, e vire do avesso.", "rec": "salada-de-folhas-com-manga"}, "abacate": {"k": "abacate", "n": "Abacate", "g": "frutas", "safra": "De fevereiro a setembro", "esc": "Cede um pouco quando apertado com a palma da mão. Muito mole pode estar passado.", "guarda": "Amadureça fora da geladeira. Cortado, guarde com o caroço e um pouco de limão.", "dica": "Vai bem doce, com açúcar e limão, ou salgado, no guacamole.", "rec": "guacamole"}, "mirtilo": {"k": "mirtilo", "n": "Mirtilo", "g": "frutas", "safra": "Mais fresquinho de outubro a janeiro", "esc": "Frutinhas firmes, azuladas e com o pozinho branco por cima.", "guarda": "Na geladeira, sem lavar, na embalagem original por até uma semana.", "dica": "Congela muito bem e vai direto na vitamina.", "rec": "vitamina-de-banana-e-mirtilo"}, "abobora": {"k": "abobora", "n": "Abóbora", "g": "legumes", "safra": "O ano todo", "esc": "Inteira, pesada e com a casca dura. Em pedaços, a polpa deve estar firme e com cor viva.", "guarda": "Inteira dura semanas em lugar fresco. Cortada, na geladeira sem as sementes.", "dica": "As sementes torradas com sal viram um petisco delicioso.", "rec": "doce-de-abobora-cremoso"}, "tomate": {"k": "tomate", "n": "Tomate", "g": "legumes", "safra": "O ano todo", "esc": "Para salada, firmes e vermelhinhos. Para molho, os mais maduros dão mais sabor.", "guarda": "Fora da geladeira até amadurecer. Na geladeira perdem um pouco do sabor.", "dica": "Um pouquinho de açúcar no molho corta a acidez.", "rec": "molho-de-tomate-caseiro"}, "cenoura": {"k": "cenoura", "n": "Cenoura", "g": "legumes", "safra": "O ano todo", "esc": "Firmes, lisas e com a cor laranja forte, sem rachaduras.", "guarda": "Na gaveta da geladeira, sem as folhas, dentro de um saco.", "dica": "Ralada crua na salada guarda mais vitaminas.", "rec": "bolo-de-cenoura"}, "batata": {"k": "batata", "n": "Batata", "g": "legumes", "safra": "O ano todo", "esc": "Firmes, sem brotos e sem partes verdes.", "guarda": "Em lugar escuro, seco e arejado, fora da geladeira e longe da cebola.", "dica": "Cozinhe com casca: a batata absorve menos água e fica mais saborosa.", "rec": "batata-rustica-com-alecrim"}, "pimentao": {"k": "pimentao", "n": "Pimentão", "g": "legumes", "safra": "O ano todo", "esc": "Casca lisa, brilhante e firme. O amarelo e o vermelho são mais docinhos que o verde.", "guarda": "Na gaveta da geladeira por até uma semana.", "dica": "Assado na chama e descascado fica com sabor defumado.", "rec": "pimentao-recheado"}, "brocolis": {"k": "brocolis", "n": "Brócolis", "g": "verduras", "safra": "Melhor no inverno", "esc": "Floretes bem fechados e verde-escuros, sem partes amareladas.", "guarda": "Na geladeira, embrulhado em papel toalha, por até 4 dias.", "dica": "Cozinhe no vapor por poucos minutos para manter a cor e a crocância."}, "verduras": {"k": "verduras", "n": "Folhas e verduras", "g": "verduras", "safra": "O ano todo, mais viçosas no inverno", "esc": "Folhas firmes, sem partes murchas, amareladas ou com manchas.", "guarda": "Lave, seque bem e guarde em pote com papel toalha. Duram até 5 dias.", "dica": "Deixar de molho em água gelada por 10 minutos devolve a crocância.", "rec": "salada-de-folhas-com-manga"}};
var RX=[[/^uva\b/,'uvas'],[/^morango\b/,'morangos'],[/^maca\b/,'macas'],[/^banana\b/,'bananas'],[/^limao\b/,'limoes'],[/^laranja\b/,'laranjas'],[/^(mexerica|tangerina)\b/,'tangerinas'],[/^mamao\b/,'mamao'],[/^melancia\b/,'melancia'],[/^abacaxi\b/,'abacaxis'],[/^manga\b/,'manga'],[/^(abacate|avocado)\b/,'abacate'],[/^mirtilo\b/,'mirtilo'],[/^(abobora|moranga)\b/,'abobora'],[/^tomate\b/,'tomate'],[/^cenoura\b/,'cenoura'],[/^batata\b/,'batata'],[/^pimentao\b/,'pimentao'],[/^brocolis\b/,'brocolis'],[/^(alface|agriao|espinafre|rucula|couve(?! (flor|de bruxelas)))\b/,'verduras']];
M.dica=function(p){var n=M.norm(p.n);for(var i=0;i<RX.length;i++)if(RX[i][0].test(n))return window.PROD[RX[i][1]];return null};
})();
