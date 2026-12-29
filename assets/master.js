/* Painel master do site: métricas e produtos do catálogo.
   Fala com o Apps Script da planilha (MF_API). A sessão dura 4 horas e fica só nesta aba. */
(function(){
'use strict';
var API=window.MF_API,LJ=window.MF_LOJAS||{},$=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var brl=function(v){return (+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})},int=function(v){return (+v||0).toLocaleString('pt-BR')};
var SES=sessionStorage.getItem('mf-master')||'',dias=30,PROD=null,filtro='site',busca='',cat='Todas';
try{localStorage.setItem('mf-notrack','1')}catch(e){}

function api(o){return fetch(API,{method:'POST',body:JSON.stringify(o)}).then(function(r){return r.json()}).then(function(j){
 if(!j.ok&&j.erro==='sessao'){SES='';sessionStorage.removeItem('mf-master');tela();throw new Error('Sua sessão expirou. Entre de novo.')}
 if(!j.ok)throw new Error(j.erro||'Erro');return j})}
function aviso(t,ok){var a=$('#msAviso');a.textContent=t;a.className='ms-aviso '+(ok?'ok':'er');a.hidden=false;clearTimeout(aviso.t);aviso.t=setTimeout(function(){a.hidden=true},5000)}

/* ---------- login ---------- */
function tela(){$('#msLogin').hidden=!!SES;$('#msApp').hidden=!SES;if(SES)aba({'#produtos':'produtos','#receitas':'receitas','#separadores':'separadores'}[location.hash]||'metricas')}
$('#msForm').addEventListener('submit',function(e){e.preventDefault();var b=$('#msEntrar');b.disabled=true;$('#msErro').textContent='';
 api({acao:'login',usuario:$('#msU').value,senha:$('#msS').value,nav:navigator.userAgent}).then(function(j){SES=j.sessao;sessionStorage.setItem('mf-master',SES);$('#msS').value='';tela()})
 .catch(function(x){$('#msErro').textContent=x.message}).then(function(){b.disabled=false})});
$('#msSair').onclick=function(){api({acao:'sair',sessao:SES}).catch(function(){});SES='';sessionStorage.removeItem('mf-master');tela()};
function aba(n){$$('.ms-tab').forEach(function(t){t.setAttribute('aria-selected',t.dataset.t===n)});$('#msMet').hidden=n!=='metricas';$('#msProd').hidden=n!=='produtos';$('#msSep').hidden=n!=='separadores';$('#msRec').hidden=n!=='receitas';
 history.replaceState(null,'','#'+n);if(n==='metricas')metricas();else if(n==='separadores')separadores();else if(n==='receitas')receitas();else produtos()}
$$('.ms-tab').forEach(function(t){t.onclick=function(){aba(t.dataset.t)}});

/* ---------- métricas ---------- */
$$('#msDias button').forEach(function(b){b.onclick=function(){dias=+b.dataset.d;$$('#msDias button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});metricas()}});
var MET=null,metVez=0,metErro='';
function metricas(){var M=$('#msMetBody'),vez=++metVez;MET=null;metErro='';relEstado();M.innerHTML='<p class="ms-load">Carregando…</p>';
 api({acao:'metricas',sessao:SES,dias:dias}).then(function(j){if(vez!==metVez)return;MET={j:j,em:new Date()};M.innerHTML=painel(j);dicas(M);relEstado()}).catch(function(x){if(vez!==metVez)return;M.innerHTML='<p class="ms-load">'+esc(x.message)+'</p>';metErro=x.message;relEstado()})}

/* relatório em PDF: montado no próprio aparelho pelo assets/relatorio.js com os números que já estão na tela */
var REL=$('#relDlg'),relLetras=false;
function relEstado(t,er){if(!t&&metErro){t=metErro;er=1}if(!t&&!MET)t='Buscando os números do período…';var ok=!t&&!!MET&&relLetras;$('#relErro').textContent=er?t:'';$('#relEsp').textContent=ok||er?'':(t||'Preparando o relatório…');$('#relBaixar').disabled=$('#relEnviar').disabled=!ok}
function relArq(){var d=MET.em,p=function(v){return ('0'+v).slice(-2)},k=MET.j.dias;return new File([MF_REL.pdf(MET.j,{lojas:LJ,em:d,resumo:$('#relTipo [aria-pressed=true]').dataset.r==='1'})],
 'relatorio-site-'+({1:'24-horas',365:'1-ano'}[k]||k+'-dias')+'-'+d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'.pdf',{type:'application/pdf'})}
$('#relAbre').onclick=function(){$('#relDias').value=String(dias);if(metErro)metricas();else relEstado();REL.showModal();
 MF_REL.carrega().then(function(){relLetras=true;relEstado()}).catch(function(){relEstado('Não deu para preparar o relatório. Confira a internet e abra de novo.',1)})};
$('#relDias').onchange=function(){$('#msDias [data-d="'+this.value+'"]').click()};
$$('#relTipo button').forEach(function(b){b.onclick=function(){$$('#relTipo button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});$('#relExp').textContent=b.dataset.x}});
$('#relDica').hidden=$('#relEnviar').hidden=!(function(){try{return navigator.canShare({files:[new File(['x'],'x.pdf',{type:'application/pdf'})]})}catch(e){return false}})();
$('#relBaixar').onclick=function(){try{var f=relArq(),u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},60000);REL.close();aviso('Relatório pronto: '+f.name,1)}catch(e){relEstado(e.message,1)}};
$('#relEnviar').onclick=function(){try{navigator.share({files:[relArq()],title:'Relatório do site'}).then(function(){REL.close()}).catch(function(e){if(e.name!=='AbortError')$('#relErro').textContent='Não deu para compartilhar. Use o botão Baixar PDF.'})}catch(e){relEstado(e.message,1)}};
function tile(n,v,s){return '<div class="ms-tile"><span>'+n+'</span><b>'+v+'</b>'+(s?'<small>'+s+'</small>':'')+'</div>'}
function nomeLoja(s){return LJ[s]||s}
function lista(t,arr,opt){opt=opt||{};if(!arr||!arr.length)return '<section class="ms-card"><h3>'+t+'</h3><p class="ms-vazio">'+(opt.vazio||'Sem dados no período.')+'</p></section>';
 var mx=Math.max.apply(null,arr.map(function(x){return x[1]}))||1;
 return '<section class="ms-card"><h3>'+t+'</h3>'+(opt.sub?'<p class="ms-sub">'+opt.sub+'</p>':'')+'<ol class="ms-bars">'+arr.map(function(x){var n=opt.nome?opt.nome(x[0]):x[0];
  return '<li data-tip="'+esc(n)+': '+int(x[1])+'"><span class="ms-bn">'+esc(n)+'</span><span class="ms-bt"><i style="width:'+Math.max(2,x[1]/mx*100).toFixed(1)+'%"></i></span><b>'+int(x[1])+'</b></li>'}).join('')+'</ol></section>'}
function barras(vals,labels,tips,h){var n=vals.length,W=Math.max(n*14,280),H=h||150,mx=Math.max.apply(null,vals)||1,bw=W/n,top=8,base=H-22;
 var nice=Math.ceil(mx/ (mx>10?5:1))*(mx>10?5:1)||1,s='<svg viewBox="0 0 '+W+' '+H+'" class="ms-svg" preserveAspectRatio="none" role="img">';
 [0,.5,1].forEach(function(k){var y=base-(base-top)*k;s+='<line x1="0" x2="'+W+'" y1="'+y+'" y2="'+y+'" class="ms-grid"/>'});
 vals.forEach(function(v,i){var bh=(base-top)*v/nice,x=i*bw+1,w=Math.max(bw-2,1),y=base-bh,r=Math.min(4,w/2,bh);
  s+='<rect x="'+(i*bw)+'" y="'+top+'" width="'+bw+'" height="'+(base-top)+'" fill="transparent" data-tip="'+esc(tips[i])+'"/>';
  if(bh>0)s+='<path pointer-events="none" class="ms-bar" d="M'+x+','+base+'V'+(y+r)+'Q'+x+','+y+' '+(x+r)+','+y+'H'+(x+w-r)+'Q'+(x+w)+','+y+' '+(x+w)+','+(y+r)+'V'+base+'Z"/>'});
 s+='</svg>';var lb=labels.map(function(l,i){return (i===0||i===n-1||i===Math.floor(n/2))?'<span style="left:'+((i+.5)/n*100)+'%">'+esc(l)+'</span>':''}).join('');
 return '<div class="ms-chart"><div class="ms-y"><span>'+int(nice)+'</span><span>'+int(nice/2)+'</span><span>0</span></div><div class="ms-plot">'+s+'<div class="ms-x">'+lb+'</div></div></div>'}
function dm(d){var p=d.split('-');return p[2]+'/'+p[1]}
function painel(j){var r=j.resumo,S=j.serie,h='';
 h+='<div class="ms-tiles">'+tile('Visitantes',int(r.visitantes),'pessoas diferentes')+tile('Visitas',int(r.sessoes),int(r.pv)+' páginas vistas')+
  tile('Pedidos no WhatsApp',int(r.pedidos),'enviados pelo catálogo')+tile('Valor dos pedidos',brl(r.valor),r.pedidos?'média '+brl(r.valor/r.pedidos):'estimado no carrinho')+
  tile('Fazendinha',int(r.fz_min)+' min','jogados por '+int(r.fz_jog)+' pessoa'+(r.fz_jog===1?'':'s'))+tile('Tempo médio na Fazendinha',String(r.fz_media_min).replace('.',',')+' min','por visita ao jogo')+'</div>';
 h+='<section class="ms-card ms-wide"><h3>Visitantes por dia</h3>'+barras(S.map(function(x){return x[1]}),S.map(function(x){return dm(x[0])}),S.map(function(x){return dm(x[0])+': '+int(x[1])+' visitantes · '+int(x[2])+' páginas · '+int(x[3])+' pedidos'}))+'</section>';
 var f=j.funil,f0=f[0][1]||1;
 h+='<section class="ms-card ms-wide"><h3>Funil do catálogo</h3><p class="ms-sub">Visitas que chegaram em cada etapa. Onde a barra cai muito é onde o cliente desiste.</p><ol class="ms-bars ms-funil">'+f.map(function(x,i){var pc=x[1]/f0*100;
  return '<li data-tip="'+esc(x[0])+': '+int(x[1])+' visitas"><span class="ms-bn">'+esc(x[0])+'</span><span class="ms-bt"><i style="width:'+Math.max(2,pc).toFixed(1)+'%"></i></span><b>'+int(x[1])+(i?' <small>'+pc.toFixed(0)+'%</small>':'')+'</b></li>'}).join('')+'</ol></section>';
 h+='<div class="ms-grid2">';
 h+=lista('O que procuram no catálogo',j.buscas,{sub:'Termos digitados na busca.'});
 h+=lista('Procuraram e não acharam',j.buscas_sem,{sub:'Oportunidade: produtos que o cliente quer e o catálogo não mostra.',vazio:'Nenhuma busca sem resultado. Ótimo!'});
 h+=lista('Produtos mais adicionados ao carrinho',j.adds);
 h+=lista('Produtos que mais aparecem nos pedidos',j.prod_pedidos);
 h+=lista('Pedidos por loja',j.pedidos_loja,{nome:nomeLoja});
 h+=lista('Loja escolhida no catálogo',j.loja_cat,{nome:nomeLoja});
 h+=lista('Cliques nas lojas',j.cliques_loja,{sub:'Como chegar, ligar, ver loja.',nome:function(k){var p=k.split('|');return nomeLoja(p[0])+' · '+p[1]}});
 h+=lista('Cliques no site',j.cliques,{sub:'Botões e links mais usados.'});
 h+=lista('Receitas mais vistas',j.receitas,{nome:function(k){return k.replace(/-/g,' ')}});
 h+=lista('Produtos abertos na página inicial',j.fichas);
 h+=lista('Páginas mais vistas',j.paginas,{nome:function(k){return k==='/'?'Página inicial':k}});
 h+=lista('De onde vêm os visitantes',j.origens,{sub:'Primeira página de cada visita.'});
 h+=lista('Celular ou computador',j.disp,{nome:function(k){return k==='cel'?'Celular':'Computador'}});
 var sem=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
 h+='<section class="ms-card"><h3>Dia da semana</h3>'+barras(j.semana,sem,j.semana.map(function(v,i){return sem[i]+': '+int(v)+' páginas'}),130).replace(/<div class="ms-x">.*?<\/div>/,'<div class="ms-x ms-xall">'+sem.map(function(s,i){return '<span style="left:'+((i+.5)/7*100)+'%">'+s+'</span>'}).join('')+'</div>')+'</section>';
 h+='<section class="ms-card"><h3>Horário de acesso</h3>'+barras(j.horas,j.horas.map(function(v,i){return i+'h'}),j.horas.map(function(v,i){return i+'h–'+(i+1)+'h: '+int(v)+' páginas'}),130)+'<p class="ms-sub">Bom horário para postar e mandar ofertas: quando o pico começa.</p></section>';
 h+='</div><p class="ms-sub">Métricas anônimas: não guardamos nome, telefone nem endereço de quem visita. '+int(j.total_eventos)+' registros na planilha (aba "eventos").</p>';
 return h}
function dicas(R){var t=$('#msTip');R.addEventListener('mousemove',function(e){var el=e.target.closest('[data-tip]');if(!el){t.hidden=true;return}t.textContent=el.getAttribute('data-tip');t.hidden=false;
 var x=Math.min(e.clientX+14,innerWidth-t.offsetWidth-8);t.style.left=x+'px';t.style.top=(e.clientY+16)+'px'});R.addEventListener('mouseleave',function(){t.hidden=true})}

/* ---------- produtos ---------- */
function foto(f){if(!f)return'';if(/^https:\/\//.test(f))return f;if(/\.(jpe?g|png|webp)$/i.test(f))return '/assets/img/catalogo/'+f.replace(/[^a-z0-9.-]/gi,'');return '/assets/img/nossas/'+f.replace(/[^a-z0-9-]/gi,'')+'-640.jpg'}
/* lojas com oferta programada no sistema valendo agora: a mesma regra de assets/produtos.js */
function ofertas(p,L){var ag=new Date(Date.now()-108e5).toISOString().slice(0,16).replace('T',' ');return L.filter(function(s){var f=p['fim_'+s]||'';return +p['preco_'+s]>0&&+p['antes_'+s]>+p['preco_'+s]&&(!f||/^\d{4}-\d\d-\d\d( \d\d:\d\d)?$/.test(f)&&ag<=(f.length===10?f+' 23:59':f))}).length}
function produtos(force){if(PROD&&!force){lp();return}$('#msLista').innerHTML='<p class="ms-load">Carregando produtos…</p>';
 api({acao:'produtos',sessao:SES}).then(function(j){PROD=j.todos.map(function(p){var a=j.ajustes[p.codigo]||{},pr=j.lojas.map(function(s){return +p['preco_'+s]||0}).filter(Boolean);
  return{c:p.codigo,of:ofertas(p,j.lojas),n0:p.nome,cat:p.categoria,u:p.unidade,a:a,min:Math.min.apply(null,pr),max:Math.max.apply(null,pr),nl:pr.length}});
  var cs=['Todas'];PROD.forEach(function(p){if(cs.indexOf(p.cat)<0)cs.push(p.cat)});$('#msCat').innerHTML=cs.map(function(c){return '<option>'+esc(c)+'</option>'}).join('');lp()})
 .catch(function(x){$('#msLista').innerHTML='<p class="ms-load">'+esc(x.message)+'</p>'})}
/* ---------- fotos prontas: produtos fora do site que já têm foto servindo (assets/fotos-prontas.js) ----------
   Coloca um produto por vez, pela mesma ação do botão Salvar. Não mexe em quem já tem foto. */
var FPD=$('#fpDlg'),FPR=false;
function prontas(){var I={};PROD.forEach(function(p){I[p.c]=p});return (window.MF_PRONTAS||[]).filter(function(x){return I[x[0]]&&!I[x[0]].a.foto}).map(function(x){return{p:I[x[0]],f:x[1],ok:x[2],m:x[3]}})}
function prontasBt(){var n=prontas().length,b=$('#fpBox');b.hidden=!n;if(n)b.innerHTML='<p><b>'+n+(n>1?' produtos sem foto já têm':' produto sem foto já tem')+' uma foto pronta.</b></p><button class="btn lar" type="button" id="fpAbre">Ver e colocar no site</button>'}
function fpMarcadas(){return $$('#fpLista input:checked')}
function fpConta(){var n=fpMarcadas().length;$('#fpVai').disabled=!n;$('#fpVai').textContent=n?'Colocar '+n+' no site':'Nenhum marcado'}
$('#fpBox').addEventListener('click',function(e){if(!e.target.closest('#fpAbre'))return;var L=prontas().sort(function(a,b){return a.p.n0.localeCompare(b.p.n0,'pt')});
 function li(x){var p=x.p;return '<label class="fp-l"><input type="checkbox" value="'+esc(p.c)+'" data-f="'+esc(x.f)+'"'+(x.ok?' checked':'')+'><img src="'+esc(foto(x.f))+'" alt="" loading="lazy"><span><b>'+esc(p.a.nome||p.n0)+'</b><small>cód. '+esc(p.c)+' · '+(p.min===p.max?brl(p.min):brl(p.min)+' a '+brl(p.max))+'/'+esc(p.u)+' · '+p.nl+' loja'+(p.nl>1?'s':'')+'</small><small class="n">'+esc(x.m)+'</small></span></label>'}
 var a=L.filter(function(x){return x.ok}),b=L.filter(function(x){return !x.ok});
 $('#fpLista').innerHTML=(a.length?'<h3>Mesmo produto ('+a.length+')</h3>'+a.map(li).join(''):'')+(b.length?'<h3>Confira antes de marcar ('+b.length+')</h3>'+b.map(li).join(''):'');
 $('#fpErro').textContent='';$('#fpBarra').hidden=true;$('#fpNada').hidden=false;fpConta();FPD.showModal();$('#fpLista').scrollTop=0});
$('#fpLista').addEventListener('change',fpConta);
$('#fpNada').onclick=function(){fpMarcadas().forEach(function(i){i.checked=false});fpConta()};
$('#fpFechar').onclick=function(){FPD.close()};
FPD.addEventListener('close',function(){FPR=false;if(PROD)lp()});
$('#fpVai').onclick=function(){var M=fpMarcadas(),n=M.length,i=0,bons=0,seg=0,bar=$('#fpBarra i');if(!n||FPR)return;FPR=true;this.disabled=true;$('#fpNada').hidden=true;$('#fpErro').textContent='';$('#fpBarra').hidden=false;bar.style.width='0';
 $$('#fpLista input').forEach(function(x){x.disabled=true});
 function fim(t){FPR=false;$('#fpNada').hidden=false;$$('#fpLista input').forEach(function(x){x.disabled=!!x.closest('.feito')});fpConta();$('#fpErro').textContent=t}
 (function vai(){if(!FPR){if(bons){lp();aviso('Parou em '+bons+' de '+n+'. Os outros continuam na lista.',true)}return}
  if(i>=n){if(bons===n){FPD.close();aviso(n+(n>1?' produtos colocados':' produto colocado')+' no site. O catálogo atualiza em até 5 minutos.',true)}else fim(bons+' de '+n+' entraram. Os que falharam continuam marcados: toque de novo para tentar.');return}
  var x=M[i],l=x.closest('.fp-l'),p=PROD.filter(function(q){return q.c===x.value})[0];$('#fpVai').textContent='Colocando '+(i+1)+' de '+n+'…';
  api({acao:'salvar',sessao:SES,codigo:x.value,campos:{foto:x.dataset.f,visivel:true}}).then(function(j){p.a=j.ajuste;bons++;seg=0;x.checked=false;l.classList.remove('erro');l.classList.add('feito');l.querySelector('.n').textContent='No site'})
  .catch(function(e){seg++;l.classList.add('erro');l.querySelector('.n').textContent='Não entrou: '+e.message})
  .then(function(){i++;bar.style.width=(i/n*100)+'%';if(!SES){FPD.close();return}if(FPR&&seg>=3){fim('Parei depois de 3 erros seguidos. '+bons+' de '+n+' entraram. Confira a internet e toque de novo.');return}vai()})})()};
function vis(p){return p.a.visivel==='1'&&!!p.a.foto}
function lp(){prontasBt();var q=busca.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
 var L=PROD.filter(function(p){if(filtro==='site'&&!vis(p))return false;if(filtro==='fora'&&vis(p))return false;if(filtro==='oferta'&&!p.of)return false;
  if(cat!=='Todas'&&p.cat!==cat)return false;return !q||((p.a.nome||p.n0)+' '+p.n0+' '+p.c).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().indexOf(q)>=0});
 L.sort(function(a,b){return (a.a.nome||a.n0).localeCompare(b.a.nome||b.n0,'pt')});
 var nv=PROD.filter(vis).length;$('#msConta').textContent=nv+' no site · '+(PROD.length-nv)+' fora do site · mostrando '+L.length;
 $('#msLista').innerHTML=L.length?L.slice(0,300).map(function(p){var f=p.prev||foto(p.a.foto);
  return '<article class="ms-p'+(vis(p)?'':' off')+'" data-c="'+esc(p.c)+'">'+(f?'<img src="'+esc(f)+'" alt="" loading="lazy">':'<div class="ms-sem">sem foto</div>')+
  '<div class="ms-pb"><b>'+esc(p.a.nome||p.n0)+'</b><small>'+esc(p.cat)+' · cód. '+esc(p.c)+'</small><small>'+(p.min===p.max?brl(p.min):brl(p.min)+' a '+brl(p.max))+'/'+p.u+' · '+p.nl+' loja'+(p.nl>1?'s':'')+'</small>'+
  '<span class="ms-tags">'+(vis(p)?'<i class="ok">No site</i>':'<i>Fora do site</i>')+(p.of?'<i class="of">Oferta em '+p.of+' loja'+(p.of>1?'s':'')+'</i>':'')+'</span></div><button class="ms-btn" data-ed="'+esc(p.c)+'">Editar</button></article>'}).join('')+(L.length>300?'<p class="ms-sub">Mostrando 300. Use a busca para achar os outros.</p>':''):'<p class="ms-vazio">Nenhum produto.</p>'}
$$('#msFiltro button').forEach(function(b){b.onclick=function(){filtro=b.dataset.f;$$('#msFiltro button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});lp()}});
$('#msBusca').addEventListener('input',function(){busca=this.value;lp()});
$('#msCat').addEventListener('change',function(){cat=this.value;lp()});
$('#msLista').addEventListener('click',function(e){var b=e.target.closest('[data-ed]');if(b)editar(b.dataset.ed)});

/* ---------- edição ---------- */
var ED=null,CR=null,D=$('#msDlg');
function editar(c){var p=PROD.filter(function(x){return x.c===c})[0];if(!p)return;ED=p;usaCorte(EP);
 $('#edT').textContent=p.n0+' (cód. '+p.c+')';$('#edNome').value=p.a.nome||'';$('#edNome').placeholder=p.n0;$('#edDesc').value=p.a.descricao||'';
 $('#edVis').checked=p.a.visivel==='1';var f=p.prev||foto(p.a.foto);$('#edFoto').innerHTML=f?'<img src="'+esc(f)+'" alt="">':'<div class="ms-sem">sem foto</div>';
 $('#edArq').value='';$('#edErro').textContent='';D.showModal()}
$('#edFechar').onclick=function(){D.close()};
var CW,CH,cv,cx,RC,EP={W:640,H:853,cv:$('#edCanvas'),zoom:$('#edZoom'),crop:$('#edCrop'),erro:$('#edErro')};
function usaCorte(o){RC=o;CW=o.W;CH=o.H;cv=o.cv;cx=cv.getContext('2d');CR=null;o.crop.hidden=true}
function limita(){var im=CR.im,s=Math.max(CW/im.width,CH/im.height)*CR.z,dw=im.width*s,dh=im.height*s,mx=(dw-CW)/2,my=(dh-CH)/2;
 CR.ox=Math.max(-mx,Math.min(mx,CR.ox));CR.oy=Math.max(-my,Math.min(my,CR.oy));return{s:s,dw:dw,dh:dh}}
function desenha(){if(!CR)return;var g=limita();cx.fillStyle='#fff';cx.fillRect(0,0,CW,CH);cx.imageSmoothingQuality='high';
 cx.drawImage(CR.im,(CW-g.dw)/2+CR.ox,(CH-g.dh)/2+CR.oy,g.dw,g.dh)}
/* recorte final em qualidade maior que a prévia, sem inventar pixel em foto pequena */
function pintaCorte(k){var g=limita(),c=document.createElement('canvas'),x=c.getContext('2d');c.width=Math.round(CW*k);c.height=Math.round(CH*k);
 x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';x.drawImage(CR.im,((CW-g.dw)/2+CR.ox)*k,((CH-g.dh)/2+CR.oy)*k,g.dw*k,g.dh*k);return c}
function corte(maxH){return pintaCorte(Math.max(1,Math.min(maxH/CH,1/limita().s))).toDataURL('image/jpeg',0.88)}
/* escolher a foto, arrastar e aproximar */
function ligaCorte(o,arq){var arr=null;
 arq.addEventListener('change',function(){var fl=this.files[0];if(!fl)return;o.erro.textContent='';var im=new Image(),u=URL.createObjectURL(fl);im.onload=function(){if(RC!==o)return;CR={im:im,z:1,ox:0,oy:0};o.zoom.value=1;o.crop.hidden=false;desenha();if(o.pronto)o.pronto()};
  im.onerror=function(){o.erro.textContent='Não consegui abrir essa imagem. Use JPG ou PNG.'};im.src=u});
 o.zoom.addEventListener('input',function(){if(!CR)return;CR.z=+this.value;desenha()});
 o.cv.addEventListener('pointerdown',function(e){if(!CR)return;arr={x:e.clientX,y:e.clientY};o.cv.setPointerCapture(e.pointerId)});
 o.cv.addEventListener('pointermove',function(e){if(!arr||!CR)return;var k=CW/o.cv.clientWidth;CR.ox+=(e.clientX-arr.x)*k;CR.oy+=(e.clientY-arr.y)*k;arr={x:e.clientX,y:e.clientY};desenha()});
 o.cv.addEventListener('pointerup',function(){arr=null});o.cv.addEventListener('pointercancel',function(){arr=null})}
ligaCorte(EP,$('#edArq'));
$('#edSalvar').onclick=function(){var p=ED,b=this,campos={nome:$('#edNome').value.trim(),descricao:$('#edDesc').value.trim(),visivel:$('#edVis').checked};
 b.disabled=true;$('#edErro').textContent='';b.textContent=CR?'Enviando a foto…':'Salvando…';
 var du=CR?corte(1280):'',envia=function(){return api({acao:'foto',sessao:SES,codigo:p.c,jpg:du})},passo=CR?envia().catch(function(x){
  /* se o servidor recusar a foto grande, manda no tamanho antigo */
  if(!SES)throw x;du=cv.toDataURL('image/jpeg',0.85);return envia()}).then(function(j){p.a=j.ajuste;p.prev=du}):Promise.resolve();
 passo.then(function(){b.textContent='Salvando…';return api({acao:'salvar',sessao:SES,codigo:p.c,campos:campos})}).then(function(j){p.a=j.ajuste;D.close();lp();
  aviso('Salvo! O site atualiza em até 5 minutos. '+j.publicados+' produtos no site.',true)})
 .catch(function(x){$('#edErro').textContent=x.message}).then(function(){b.disabled=false;b.textContent='Salvar'})};

/* ---------- receitas: foto do prato pronto ---------- */
var REC=null,rfil='todas',rbus='',RD=$('#rcDlg'),RE=null,semAc=function(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()};
function receitas(force){if(REC&&!force){lr();return}$('#rcLista').innerHTML='<p class="ms-load">Carregando receitas…</p>';
 /* a lista vem da página de receitas: receita nova aparece aqui sozinha */
 Promise.all([fetch('/receitas/').then(function(r){if(!r.ok)throw new Error('Não consegui abrir a lista de receitas.');return r.text()}),api({acao:'receitas',sessao:SES})]).then(function(a){
  var d=new DOMParser().parseFromString(a[0],'text/html'),F=a[1].fotos||{};
  REC=$$('#rLista .rp',d).map(function(x){var k=x.getAttribute('href').split('/')[2],pe=$$('.rp-pe span',x);
   return{k:k,n:$('.cartaz',x).textContent,cat:pe[0]?pe[0].textContent:'',t:pe[1]?pe[1].textContent:'',b:(/--b:\s*(#\w+)/.exec(x.getAttribute('style'))||[])[1]||'#a6e06a',c:(/--t:\s*(#\w+)/.exec(x.getAttribute('style'))||[])[1]||'#17380f',f:(F[k]||{}).f||''}});lr()})
 .catch(function(x){$('#rcConta').textContent='';$('#rcLista').innerHTML='<p class="ms-load">'+esc(erroRec(x))+'</p>'})}
function erroRec(x){return x.message==='acao'?'O painel já tem esta parte, mas falta atualizar o programa da planilha (Apps Script) para ela funcionar.':x.message}
function imgRec(r){var u=r.prev||(r.f?'/assets/img/pratos/'+r.f+'-p.jpg':'');return u?'<img src="'+esc(u)+'" alt="" loading="lazy">':'<div class="ms-sem">sem foto</div>'}
/* foto recém-enviada: o site leva alguns minutos para receber o arquivo */
document.addEventListener('error',function(e){var i=e.target;if(i.tagName!=='IMG'||!i.closest('#rcLista,#rcFoto'))return;var d=document.createElement('div');d.className='ms-sem';d.textContent='a foto está chegando ao site';i.replaceWith(d)},true);
function lr(){var q=semAc(rbus),L=REC.filter(function(r){return (rfil==='todas'||(rfil==='com')===!!r.f)&&(!q||semAc(r.n+' '+r.cat).indexOf(q)>=0)}),n=REC.filter(function(r){return r.f}).length;
 $('#rcConta').textContent=n+' com foto · '+(REC.length-n)+' sem foto · mostrando '+L.length;
 $('#rcLista').innerHTML=L.length?L.map(function(r){return '<article class="ms-p ms-r">'+imgRec(r)+'<div class="ms-pb"><b>'+esc(r.n)+'</b><small>'+esc(r.cat)+' · '+esc(r.t)+'</small></div><button class="ms-btn" data-rc="'+esc(r.k)+'" aria-label="'+(r.f?'Trocar':'Colocar')+' a foto de '+esc(r.n)+'">'+(r.f?'Trocar':'Colocar foto')+'</button></article>'}).join(''):'<p class="ms-vazio">Nenhuma receita.</p>'}
$$('#rcFiltro button').forEach(function(b){b.onclick=function(){rfil=b.dataset.f;$$('#rcFiltro button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});if(REC)lr()}});
$('#rcBusca').addEventListener('input',function(){rbus=this.value;if(REC)lr()});
$('#rcLista').addEventListener('click',function(e){var b=e.target.closest('[data-rc]');if(b)abreRec(b.dataset.rc)});
var RP={W:672,H:600,cv:$('#rcCanvas'),zoom:$('#rcZoom'),crop:$('#rcCrop'),erro:$('#rcErro'),pronto:function(){$('#rcSalvar').disabled=false;$('#rcFoto').hidden=true}};
ligaCorte(RP,$('#rcArq'));
function abreRec(k){var r=REC.filter(function(x){return x.k===k})[0];if(!r)return;RE=r;usaCorte(RP);
 $('#rcT').textContent=r.n;$('#rcVer').href='/receitas/'+k+'/';$('#rcFoto').innerHTML=imgRec(r);$('#rcFoto').hidden=false;$('#rcArq').value='';$('#rcErro').textContent='';$('#rcSalvar').disabled=true;$('#rcSalvar').textContent='Colocar no site';
 $('#rcTirar').hidden=!r.f;$('#rcTirar').textContent='Tirar a foto';RD.showModal()}
$('#rcFechar').onclick=$('#rcCancela').onclick=function(){RD.close()};
/* imagem que aparece no WhatsApp e no Google: nome da receita na cor dela e a foto ao lado */
function capaZap(r){var fam='AlegreyaMF',f=document.fonts.check('800 40px '+fam)&&capaZap.ok?Promise.resolve():Promise.all([800,700].map(function(p){return new FontFace(fam,'url(/assets/f/alegreya-800.woff2)',{weight:String(p)}).load().then(function(x){document.fonts.add(x)})})).then(function(){capaZap.ok=1},function(){});
 return f.then(function(){var c=document.createElement('canvas'),x=c.getContext('2d'),W=1200,H=630,L=600,foto=pintaCorte(H/RP.H*1.05),fw=foto.width,fh=foto.height,s=Math.max(L/fw,H/fh);c.width=W;c.height=H;
  x.fillStyle=r.b;x.fillRect(0,0,W,H);x.imageSmoothingQuality='high';x.save();x.beginPath();x.rect(W-L,0,L,H);x.clip();x.drawImage(foto,W-L+(L-fw*s)/2,(H-fh*s)/2,fw*s,fh*s);x.restore();
  x.fillStyle=r.c;x.textBaseline='alphabetic';var fam2=capaZap.ok?fam:'Montserrat',tam=94,ls,mede=function(){x.font='800 '+tam+'px '+fam2+', sans-serif';ls=[];r.n.split(' ').forEach(function(p){var u=ls.length?ls[ls.length-1]+' '+p:p;if(ls.length&&x.measureText(u).width<=500)ls[ls.length-1]=u;else ls.push(p)});
   return ls.some(function(l){return x.measureText(l).width>500})||ls.length*tam*.94>400};
  while(mede()&&tam>40)tam-=2;ls.forEach(function(l,i){x.fillText(l,50,46+tam*.82+i*tam*.94)});
  x.font='700 32px '+fam2+', sans-serif';x.fillText('Receita passo a passo',50,538);x.fillText('minasfrutt.com.br',50,577);return leve(c,250000)})}
/* baixa a qualidade só o necessário para a foto não pesar no celular de quem visita */
function leve(c,max){var q=.86,u;do{u=c.toDataURL('image/jpeg',q);q-=.06}while(u.length*.75>max&&q>.5);return u}
$('#rcSalvar').onclick=function(){var r=RE,b=this,g,p;if(!CR)return;b.disabled=true;$('#rcTirar').disabled=true;$('#rcErro').textContent='';b.textContent='Enviando a foto…';
 var z=limita();g=leve(pintaCorte(Math.max(1,Math.min(2,1/z.s))),420000);p=leve(pintaCorte(720/RP.W),130000);
 capaZap(r).then(function(w){return api({acao:'foto_receita',sessao:SES,receita:r.k,grande:g,pequena:p,capa:w})}).then(function(j){r.f=(j.foto||{}).f||'';r.prev=p;RD.close();lr();
  aviso('Foto enviada! Ela aparece no site em até 15 minutos.',true)})
 .catch(function(x){$('#rcErro').textContent=erroRec(x)}).then(function(){b.disabled=false;$('#rcTirar').disabled=false;b.textContent='Colocar no site'})};
$('#rcTirar').onclick=function(){var r=RE,b=this;if(b.textContent==='Tirar a foto'){b.textContent='Toque de novo para tirar';return}
 b.disabled=true;$('#rcErro').textContent='';b.textContent='Tirando…';api({acao:'foto_receita',sessao:SES,receita:r.k,tirar:true}).then(function(){r.f='';r.prev='';RD.close();lr();aviso('Foto tirada. A receita volta a mostrar os ingredientes em até 15 minutos.',true)})
 .catch(function(x){$('#rcErro').textContent=erroRec(x);b.textContent='Tirar a foto'}).then(function(){b.disabled=false})};

/* ---------- separadores: quem entra no painel de separação ---------- */
var SPU=null,SE=null,SD=$('#seDlg');
function separadores(){if(SPU){lSep();return}$('#seLista').innerHTML='<p class="ms-load">Carregando…</p>';
 api({acao:'sep_usuarios',sessao:SES}).then(function(j){SPU=j.usuarios;lSep()}).catch(function(x){$('#seLista').innerHTML='<p class="ms-load">'+esc(x.message==='acao'?'Falta atualizar o programa da planilha (Apps Script) para usar esta aba.':x.message)+'</p>'})}
function nSep(l){return l==='todas'?'Todas as lojas':nomeLoja(l)}
function lSep(){SPU.sort(function(a,b){return (b.l==='todas')-(a.l==='todas')||nSep(a.l).localeCompare(nSep(b.l),'pt')||a.n.localeCompare(b.n,'pt')});
 $('#seLista').innerHTML=SPU.length?SPU.map(function(u){return '<article class="ms-p ms-se'+(u.at?'':' off')+'"><div class="ms-pb"><b>'+esc(u.n)+'</b><small>'+esc(nSep(u.l))+'</small><small>Usuário: '+esc(u.u)+' · '+(u.ult?'entrou em '+new Date(u.ult).toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'}):'nunca entrou')+'</small><span class="ms-tags">'+(u.at?'<i class="ok">Ligado</i>':'<i>Desligado</i>')+'</span></div><button class="ms-btn" data-se="'+esc(u.u)+'">Editar</button></article>'}).join(''):'<p class="ms-vazio">Nenhum separador ainda. Enquanto uma loja não tiver separador ligado, os pedidos dela seguem só pelo WhatsApp.</p>'}
function eSep(u){SE=u;$('#seT').textContent=u?u.n:'Novo separador';$('#seN').value=u?u.n:'';$('#seU').value=u?u.u:'';$('#seU').disabled=!!u;$('#seL').value=u?u.l:'';$('#seS').value='';$('#seSl').textContent=u?'Senha nova':'Senha';$('#seSn').hidden=!u;$('#seA').checked=u?u.at:true;$('#seE').textContent='';$('#seX').hidden=!u;$('#seX').textContent='Apagar';SD.showModal()}
/* senha sorteada no próprio navegador, sem letras que se confundem */
function sorteia(){var A='abcdefghjkmnpqrstuvwxyz',N='23456789',s='',r=crypto.getRandomValues(new Uint32Array(10));for(var i=0;i<10;i++)s+=i%5<3?A[r[i]%23]:N[r[i]%8];return s}
$('#seL').innerHTML='<option value="">Escolha a loja</option><option value="todas">Todas as lojas</option>'+Object.keys(LJ).map(function(k){return '<option value="'+esc(k)+'">'+esc(LJ[k])+'</option>'}).join('');
$('#seNovo').onclick=function(){eSep(null)};$('#seG').onclick=function(){$('#seS').value=sorteia()};$('#seFechar').onclick=$('#seCancela').onclick=function(){SD.close()};
$('#seLista').addEventListener('click',function(e){var b=e.target.closest('[data-se]');if(b)eSep(SPU.filter(function(u){return u.u===b.dataset.se})[0])});
function gSep(b,o,t){b.disabled=true;$('#seE').textContent='';o.sessao=SES;api(o).then(function(j){SPU=j.usuarios;SD.close();lSep();aviso(t,true)}).catch(function(x){$('#seE').textContent=o.loja==='todas'&&x.message==='Escolha a loja.'?'Para usar "Todas as lojas", falta atualizar o programa da planilha (Apps Script).':x.message}).then(function(){b.disabled=false})}
$('#seForm').addEventListener('submit',function(e){e.preventDefault();gSep($('#seOk'),{acao:'sep_usuario',novo:!SE,usuario:$('#seU').value,nome:$('#seN').value,loja:$('#seL').value,senha:$('#seS').value,ativo:$('#seA').checked},$('#seA').checked?'Salvo. Essa pessoa já pode entrar com o usuário e a senha dela.':'Salvo. O acesso está desligado.')});
$('#seX').onclick=function(){if(this.textContent==='Apagar'){this.textContent='Apagar mesmo?';return}gSep(this,{acao:'sep_usuario_apaga',usuario:SE.u},'Separador apagado.')};

tela();
})();
