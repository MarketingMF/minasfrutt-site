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
function tela(){$('#msLogin').hidden=!!SES;$('#msApp').hidden=!SES;if(SES)aba(location.hash==='#produtos'?'produtos':'metricas')}
$('#msForm').addEventListener('submit',function(e){e.preventDefault();var b=$('#msEntrar');b.disabled=true;$('#msErro').textContent='';
 api({acao:'login',usuario:$('#msU').value,senha:$('#msS').value,nav:navigator.userAgent}).then(function(j){SES=j.sessao;sessionStorage.setItem('mf-master',SES);$('#msS').value='';tela()})
 .catch(function(x){$('#msErro').textContent=x.message}).then(function(){b.disabled=false})});
$('#msSair').onclick=function(){api({acao:'sair',sessao:SES}).catch(function(){});SES='';sessionStorage.removeItem('mf-master');tela()};
function aba(n){$$('.ms-tab').forEach(function(t){t.setAttribute('aria-selected',t.dataset.t===n)});$('#msMet').hidden=n!=='metricas';$('#msProd').hidden=n!=='produtos';
 history.replaceState(null,'','#'+n);if(n==='metricas')metricas();else produtos()}
$$('.ms-tab').forEach(function(t){t.onclick=function(){aba(t.dataset.t)}});

/* ---------- métricas ---------- */
$$('#msDias button').forEach(function(b){b.onclick=function(){dias=+b.dataset.d;$$('#msDias button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});metricas()}});
function metricas(){var M=$('#msMetBody');M.innerHTML='<p class="ms-load">Carregando…</p>';
 api({acao:'metricas',sessao:SES,dias:dias}).then(function(j){M.innerHTML=painel(j);dicas(M)}).catch(function(x){M.innerHTML='<p class="ms-load">'+esc(x.message)+'</p>'})}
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
function produtos(force){if(PROD&&!force){lp();return}$('#msLista').innerHTML='<p class="ms-load">Carregando produtos…</p>';
 api({acao:'produtos',sessao:SES}).then(function(j){PROD=j.todos.map(function(p){var a=j.ajustes[p.codigo]||{},pr=j.lojas.map(function(s){return +p['preco_'+s]||0}).filter(Boolean);
  return{c:p.codigo,n0:p.nome,cat:p.categoria,u:p.unidade,a:a,min:Math.min.apply(null,pr),max:Math.max.apply(null,pr),nl:pr.length}});
  var cs=['Todas'];PROD.forEach(function(p){if(cs.indexOf(p.cat)<0)cs.push(p.cat)});$('#msCat').innerHTML=cs.map(function(c){return '<option>'+esc(c)+'</option>'}).join('');lp()})
 .catch(function(x){$('#msLista').innerHTML='<p class="ms-load">'+esc(x.message)+'</p>'})}
function vis(p){return p.a.visivel==='1'&&!!p.a.foto}
function lp(){var q=busca.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
 var L=PROD.filter(function(p){if(filtro==='site'&&!vis(p))return false;if(filtro==='fora'&&vis(p))return false;if(filtro==='oferta'&&p.a.oferta!=='1')return false;
  if(cat!=='Todas'&&p.cat!==cat)return false;return !q||((p.a.nome||p.n0)+' '+p.n0+' '+p.c).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().indexOf(q)>=0});
 L.sort(function(a,b){return (a.a.nome||a.n0).localeCompare(b.a.nome||b.n0,'pt')});
 var nv=PROD.filter(vis).length;$('#msConta').textContent=nv+' no site · '+(PROD.length-nv)+' fora do site · mostrando '+L.length;
 $('#msLista').innerHTML=L.length?L.slice(0,300).map(function(p){var f=p.prev||foto(p.a.foto);
  return '<article class="ms-p'+(vis(p)?'':' off')+'" data-c="'+esc(p.c)+'">'+(f?'<img src="'+esc(f)+'" alt="" loading="lazy">':'<div class="ms-sem">sem foto</div>')+
  '<div class="ms-pb"><b>'+esc(p.a.nome||p.n0)+'</b><small>'+esc(p.cat)+' · cód. '+esc(p.c)+'</small><small>'+(p.min===p.max?brl(p.min):brl(p.min)+' a '+brl(p.max))+'/'+p.u+' · '+p.nl+' loja'+(p.nl>1?'s':'')+'</small>'+
  '<span class="ms-tags">'+(vis(p)?'<i class="ok">No site</i>':'<i>Fora do site</i>')+(p.a.oferta==='1'?'<i class="of">Oferta</i>':'')+'</span></div><button class="ms-btn" data-ed="'+esc(p.c)+'">Editar</button></article>'}).join('')+(L.length>300?'<p class="ms-sub">Mostrando 300. Use a busca para achar os outros.</p>':''):'<p class="ms-vazio">Nenhum produto.</p>'}
$$('#msFiltro button').forEach(function(b){b.onclick=function(){filtro=b.dataset.f;$$('#msFiltro button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});lp()}});
$('#msBusca').addEventListener('input',function(){busca=this.value;lp()});
$('#msCat').addEventListener('change',function(){cat=this.value;lp()});
$('#msLista').addEventListener('click',function(e){var b=e.target.closest('[data-ed]');if(b)editar(b.dataset.ed)});

/* ---------- edição ---------- */
var ED=null,CR=null,D=$('#msDlg');
function editar(c){var p=PROD.filter(function(x){return x.c===c})[0];if(!p)return;ED=p;CR=null;
 $('#edT').textContent=p.n0+' (cód. '+p.c+')';$('#edNome').value=p.a.nome||'';$('#edNome').placeholder=p.n0;$('#edDesc').value=p.a.descricao||'';
 $('#edVis').checked=p.a.visivel==='1';$('#edOf').checked=p.a.oferta==='1';var f=p.prev||foto(p.a.foto);$('#edFoto').innerHTML=f?'<img src="'+esc(f)+'" alt="">':'<div class="ms-sem">sem foto</div>';
 $('#edCrop').hidden=true;$('#edArq').value='';$('#edErro').textContent='';D.showModal()}
$('#edFechar').onclick=function(){D.close()};
$('#edArq').addEventListener('change',function(){var fl=this.files[0];if(!fl)return;var im=new Image();im.onload=function(){CR={im:im,z:1,ox:0,oy:0};$('#edZoom').value=1;$('#edCrop').hidden=false;desenha()};
 im.onerror=function(){$('#edErro').textContent='Não consegui abrir essa imagem. Use JPG ou PNG.'};im.src=URL.createObjectURL(fl)});
var CW=640,CH=853,cv=$('#edCanvas'),cx=cv.getContext('2d');
function limita(){var im=CR.im,s=Math.max(CW/im.width,CH/im.height)*CR.z,dw=im.width*s,dh=im.height*s,mx=(dw-CW)/2,my=(dh-CH)/2;
 CR.ox=Math.max(-mx,Math.min(mx,CR.ox));CR.oy=Math.max(-my,Math.min(my,CR.oy));return{s:s,dw:dw,dh:dh}}
function desenha(){if(!CR)return;var g=limita();cx.fillStyle='#fff';cx.fillRect(0,0,CW,CH);cx.imageSmoothingQuality='high';
 cx.drawImage(CR.im,(CW-g.dw)/2+CR.ox,(CH-g.dh)/2+CR.oy,g.dw,g.dh)}
/* recorte final em qualidade maior que a prévia (até 960×1280), sem inventar pixel em foto pequena */
function corte(maxH){var g=limita(),k=Math.max(1,Math.min(maxH/CH,1/g.s)),c=document.createElement('canvas'),x=c.getContext('2d');c.width=Math.round(CW*k);c.height=Math.round(CH*k);
 x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';x.drawImage(CR.im,((CW-g.dw)/2+CR.ox)*k,((CH-g.dh)/2+CR.oy)*k,g.dw*k,g.dh*k);return c.toDataURL('image/jpeg',0.88)}
$('#edZoom').addEventListener('input',function(){CR.z=+this.value;desenha()});
var arr=null;cv.addEventListener('pointerdown',function(e){if(!CR)return;arr={x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',function(e){if(!arr)return;var k=CW/cv.clientWidth;CR.ox+=(e.clientX-arr.x)*k;CR.oy+=(e.clientY-arr.y)*k;arr={x:e.clientX,y:e.clientY};desenha()});
cv.addEventListener('pointerup',function(){arr=null});cv.addEventListener('pointercancel',function(){arr=null});
$('#edSalvar').onclick=function(){var p=ED,b=this,campos={nome:$('#edNome').value.trim(),descricao:$('#edDesc').value.trim(),visivel:$('#edVis').checked,oferta:$('#edOf').checked};
 b.disabled=true;$('#edErro').textContent='';b.textContent=CR?'Enviando a foto…':'Salvando…';
 var du=CR?corte(1280):'',envia=function(){return api({acao:'foto',sessao:SES,codigo:p.c,jpg:du})},passo=CR?envia().catch(function(x){
  /* se o servidor recusar a foto grande, manda no tamanho antigo */
  if(!SES)throw x;du=cv.toDataURL('image/jpeg',0.85);return envia()}).then(function(j){p.a=j.ajuste;p.prev=du}):Promise.resolve();
 passo.then(function(){b.textContent='Salvando…';return api({acao:'salvar',sessao:SES,codigo:p.c,campos:campos})}).then(function(j){p.a=j.ajuste;D.close();lp();
  aviso('Salvo! O site atualiza em até 5 minutos. '+j.publicados+' produtos no site.',true)})
 .catch(function(x){$('#edErro').textContent=x.message}).then(function(){b.disabled=false;b.textContent='Salvar'})};

tela();
})();
