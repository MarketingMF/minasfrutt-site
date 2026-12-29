/* Relatório das métricas em PDF. O arquivo é montado aqui mesmo no aparelho, sem mandar nada para fora.
   MF_REL.carrega() busca as letras e as marcas (assets/relatorio.json); MF_REL.pdf(dados,opções) devolve o PDF pronto. */
(function(){
'use strict';
var D=null,PED=null,LW=595,AH=842,MG=40,UTIL=LW-MG*2,PE=AH-46;
var ESC='2d332a',VD='436d33',MUTE='5f6658',LN='e7dccf',CR='f9f9ea',TR='f1efe6',LAR='de5c01';
var W1252='€\u0000‚ƒ„…†‡ˆ‰Š‹Œ\u0000Ž\u0000\u0000‘’“”•–—˜™š›œ\u0000žŸ';
function carrega(){return PED||(PED=fetch('/assets/relatorio.json?v=202612291').then(function(r){if(!r.ok)throw new Error('Não deu para carregar o relatório. Tente de novo.');return r.json()}).then(function(j){D=j;return j}).catch(function(e){PED=null;throw e}))}
/* texto do jeito que o PDF entende: um byte por letra; o que a letra não tem (emoji) sai */
function cod(s){var o=[],i,c,k;s=String(s==null?'':s);if(s.normalize)s=s.normalize('NFC');s=s.replace(/[\u00a0\u202f\s]+/g,' ');
 for(i=0;i<s.length;i++){c=s.charCodeAt(i);if(c>=32&&c<127||c>=161&&c<256)o.push(c);else if(c>255&&(k=W1252.indexOf(s[i]))>=0)o.push(128+k)}return o}
function aspas(s){s=String(s).split('').filter(function(c){return cod(c).length}).join('').trim();return '"'+(s||'(símbolos)')+'"'}
function larg(b,f,t){var w=D.f[f].w,n=0;for(var i=0;i<b.length;i++)n+=w[b[i]-32]||0;return n*t/1000}
function n2(v){return String(Math.round(v*100)/100)}
function int(v){return (+v||0).toLocaleString('pt-BR')}
function brl(v){return (+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
function dec(v){return String(v).replace('.',',')}
function dm(d){var p=d.split('-');return p[2]+'/'+p[1]}
function periodo(d){return d===1?'Últimas 24 horas':d===365?'Último ano':'Últimos '+d+' dias'}
function cor(h){return [0,2,4].map(function(i){return n2(parseInt(h.substr(i,2),16)/255)}).join(' ')}

function pdf(j,o){
 if(!D)throw new Error('O relatório ainda está carregando. Tente de novo.');
 o=o||{};var LJ=o.lojas||{},em=o.em||new Date(),pags=[],P,y;
 var nomeLoja=function(s){return LJ[s]||s};
 /* ---------- desenho (y conta de cima para baixo) ---------- */
 function ret(x,y0,w,h,c){P.push(cor(c)+' rg '+n2(x)+' '+n2(AH-y0-h)+' '+n2(w)+' '+n2(h)+' re f')}
 function arr(x,y0,w,h,r,c,borda,q){q=q||[1,1,1,1];var b=AH-y0-h,t=AH-y0,k=.4477,s=[];r=Math.min(r,w/2,h/2);var a=r*k;
  function m(){s.push([].slice.call(arguments,0,-1).map(n2).join(' ')+' '+arguments[arguments.length-1])}
  var A=q[0]?r:0,B=q[1]?r:0,C=q[2]?r:0,E=q[3]?r:0;
  m(x+A,t,'m');m(x+w-B,t,'l');if(B)m(x+w-a,t,x+w,t-a,x+w,t-r,'c');m(x+w,b+C,'l');if(C)m(x+w,b+a,x+w-a,b,x+w-r,b,'c');
  m(x+E,b,'l');if(E)m(x+a,b,x,b+a,x,b+r,'c');m(x,t-A,'l');if(A)m(x,t-a,x+a,t,x+r,t,'c');
  P.push(cor(c)+' rg '+(borda?cor(borda)+' RG .8 w ':'')+s.join(' ')+(borda?' h B':' h f'))}
 function linha(x1,x2,y0,c){P.push(cor(c)+' RG .6 w '+n2(x1)+' '+n2(AH-y0)+' m '+n2(x2)+' '+n2(AH-y0)+' l S')}
 function txt(s,x,y0,f,t,c,al,mx){var b=cod(s);if(!b.some(function(v){return v!==32}))b=cod('(símbolos)');var w=larg(b,f,t);
  if(mx&&w>mx){var r=larg([133],f,t);while(b.length&&larg(b,f,t)+r>mx)b.pop();while(b.length&&b[b.length-1]===32)b.pop();b.push(133);w=larg(b,f,t)}
  if(al==='d')x-=w;else if(al==='m')x-=w/2;
  P.push('BT '+cor(c)+' rg /'+f+' '+n2(t)+' Tf '+n2(x)+' '+n2(AH-y0)+' Td <'+b.map(function(v){return (v<16?'0':'')+v.toString(16)}).join('')+'> Tj ET');return w}
 function quebra(s,f,t,mx){var l=[],a='';String(s).split(' ').forEach(function(p){var n=a?a+' '+p:p;if(a&&larg(cod(n),f,t)>mx){l.push(a);a=p}else a=n});if(a)l.push(a);return l}
 function pagina(){P=[];pags.push(P);ret(0,0,LW,6,VD);y=MG;
  if(pags.length>1){txt('Relatório do site',MG,y-4,'b',9,ESC);txt(periodo(j.dias),LW-MG,y-4,'n',9,MUTE,'d');y+=10}}
 function cartao(x,y0,w,h){arr(x,y0,w,h,9,'ffffff',LN)}

 /* ---------- gráfico de barras ---------- */
 function teto(m){if(m<=2)return 2;var p=Math.pow(10,Math.floor(Math.log(m)/Math.LN10)),k=[1,2,4,6,8,10].filter(function(q){return q*p>=m})[0]||10;return Math.max(2,k*p)}
 function graf(x,y0,w,h,v,rot,todos){var mx=Math.max.apply(null,v.concat([0])),tt=teto(mx),e=larg(cod(int(tt)),'n',7.5)+6,gx=x+e,gw=w-e,base=y0+h-13,top=y0+10,n=v.length,bw=gw/n,pico=v.indexOf(mx);
  [1,.5,0].forEach(function(k){var ly=base-(base-top)*k;linha(gx,gx+gw,ly,LN);txt(int(tt*k),gx-5,ly+2.6,'n',7.5,MUTE,'d')});
  v.forEach(function(q,i){var bh=(base-top)*q/tt,fo=bw>5?2:bw>2.5?.8:.2,l=Math.min(bw-fo,34);if(bh>0)arr(gx+i*bw+(bw-l)/2,base-bh,l,bh,Math.min(3,bh),VD,null,[1,1,0,0])});
  if(mx>0){var px=gx+(pico+.5)*bw,pw=larg(cod(int(mx)),'b',8)/2;txt(int(mx),Math.min(Math.max(px,gx+pw),gx+gw-pw),base-(base-top)*mx/tt-3,'b',8,ESC,'m')}
  rot.forEach(function(r,i){if(!todos&&i!==0&&i!==n-1&&i!==Math.floor(n/2))return;var rx=gx+(i+.5)*bw,rw=larg(cod(r),'n',7.5)/2;txt(r,Math.min(Math.max(rx,gx+rw),gx+gw-rw),base+10,'n',7.5,MUTE,'m')})}

 /* ---------- primeira página: o resumo ---------- */
 pagina();var r=j.resumo,S=j.serie||[],L=D.logo,lh=34,lw=lh*L.w/L.h;
 P.push('q '+n2(lw)+' 0 0 '+lh+' '+n2(LW-MG-lw)+' '+n2(AH-MG-lh+6)+' cm /L Do Q');
 txt('Relatório do site',MG,y+22,'t',30,ESC);txt('minasfrutt.com.br',MG,y+37,'n',9.5,MUTE);y+=56;
 var quando=em.toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'})+' às '+em.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'});
 arr(MG,y,UTIL,24,7,VD);txt(periodo(j.dias),MG+12,y+16,'b',10.5,'ffffff');txt('Gerado em '+quando,LW-MG-12,y+15.8,'n',9,'ffffff','d');y+=34;
 var T=[['Visitantes',int(r.visitantes),'pessoas diferentes'],['Visitas',int(r.sessoes),int(r.pv)+' páginas vistas'],['Pedidos no WhatsApp',int(r.pedidos),'enviados pelo catálogo'],
  ['Valor dos pedidos',brl(r.valor),r.pedidos?'média '+brl(r.valor/r.pedidos):'estimado no carrinho'],['Fazendinha',int(r.fz_min)+' min','jogados por '+int(r.fz_jog)+' pessoa'+(r.fz_jog===1?'':'s')],['Tempo médio de jogo',dec(r.fz_media_min)+' min','por visita à Fazendinha']];
 var tw=(UTIL-20)/3;T.forEach(function(t,i){var x=MG+(i%3)*(tw+10),ty=y+Math.floor(i/3)*70,f=25;cartao(x,ty,tw,62);txt(t[0],x+12,ty+16,'b',8.5,MUTE,0,tw-24);
  while(larg(cod(t[1]),'t',f)>tw-24&&f>10)f--;txt(t[1],x+12,ty+40,'t',f,ESC);txt(t[2],x+12,ty+53,'n',8.5,MUTE,0,tw-24)});y+=142;
 var h24=j.horas.map(function(v,i){return i+'h'});
 cartao(MG,y,UTIL,146);
 if(j.dias===1){txt('Páginas vistas por horário',MG+14,y+19,'b',11,ESC);graf(MG+14,y+24,UTIL-28,114,j.horas,h24)}
 else{txt('Visitantes por dia',MG+14,y+19,'b',11,ESC);graf(MG+14,y+24,UTIL-28,114,S.map(function(x){return x[1]}),S.map(function(x){return dm(x[0])}))}
 y+=156;
 var F=j.funil||[],f0=F.length&&F[0][1]||1,fh=38+F.length*17+8,fw=Math.max.apply(null,F.map(function(x){return larg(cod(int(x[1])),'b',9)}).concat([24]));cartao(MG,y,UTIL,fh);txt('Do catálogo ao pedido',MG+14,y+19,'b',11,ESC);txt('Visitas que chegaram em cada etapa. Onde a barra cai muito é onde o cliente desiste.',MG+14,y+32,'n',8.5,MUTE);
 F.forEach(function(x,i){var ly=y+50+i*17,bx=MG+150,bl=UTIL-150-14-40-fw,pc=x[1]/f0*100;txt(x[0],MG+14,ly,'n',9,ESC,0,130);arr(bx,ly-7.5,bl,9,4.5,TR);
  if(x[1]>0)arr(bx,ly-7.5,Math.max(3,bl*Math.min(pc,100)/100),9,4,VD,null,[0,1,1,0]);txt(int(x[1]),LW-MG-46,ly,'b',9,ESC,'d');if(i)txt(pc.toFixed(0)+'%',LW-MG-14,ly,'n',9,MUTE,'d')});y+=fh+10;
 /* destaques: só frases que saem direto dos números */
 var Q=[],dia=S.slice().sort(function(a,b){return b[1]-a[1]})[0],ph=Math.max.apply(null,j.horas),hi=j.horas.indexOf(ph),ped=(F[F.length-1]||[])[1]||0,pl=(j.pedidos_loja||[])[0],bs=(j.buscas_sem||[])[0],bq=(j.buscas||[])[0];
 if(j.dias>1&&dia&&dia[1])Q.push('O dia com mais gente foi '+dm(dia[0])+', com '+int(dia[1])+(dia[1]===1?' visitante.':' visitantes.'));
 if(ph)Q.push('O horário mais movimentado foi das '+hi+'h às '+(hi+1)+'h. Vale postar e mandar ofertas um pouco antes.');
 if(F.length&&F[0][1])Q.push('De '+int(F[0][1])+(F[0][1]===1?' visita':' visitas')+' ao catálogo, '+int(ped)+(ped===1?' terminou':' terminaram')+' em pedido ('+dec((ped/F[0][1]*100).toFixed(1))+'%).');
 if(pl)Q.push('A loja com mais pedidos foi '+nomeLoja(pl[0])+', com '+int(pl[1])+'.');
 if(bq)Q.push('O mais procurado no catálogo foi '+aspas(bq[0])+', com '+int(bq[1])+(bq[1]===1?' busca.':' buscas.'));
 if(bs)Q.push('O mais procurado sem resultado foi '+aspas(bs[0])+', com '+int(bs[1])+(bs[1]===1?' busca.':' buscas.'));
 if(Q.length){var ls=Q.map(function(q){return quebra(q,'n',9.5,UTIL-42).slice(0,2)}),qh=30+ls.reduce(function(a,l){return a+l.length*12+3},0)+5;
  arr(MG,y,UTIL,qh,9,CR,LN);txt('Destaques do período',MG+14,y+19,'b',11,ESC);var qy=y+35;
  ls.forEach(function(l){arr(MG+15,qy-5.6,4.5,4.5,2.25,LAR);l.forEach(function(t){txt(t,MG+27,qy,'n',9.5,ESC,0,UTIL-40);qy+=12});qy+=3})}

 /* ---------- páginas seguintes: todas as listas ---------- */
 if(!o.resumo){
  pagina();var cw=(UTIL-12)/2,col=[y,y],MAX=20;
  var cabe=function(h){var c=col[0]<=col[1]?0:1;if(col[c]+h>PE){pagina();col=[y,y];c=0}var p=[MG+c*(cw+12),col[c]];col[c]+=h+10;return p};
  var lista=function(t,a,op){op=op||{};a=a||[];var sub=op.sub?quebra(op.sub,'n',8.5,cw-28):[],vz=a.length?[]:quebra(op.vazio||'Sem dados no período.','n',9,cw-28),A=a.slice(0,MAX),so=a.length-A.length;
   var h=26+sub.length*11+(A.length?A.length*15+6:vz.length*12+6)+(so>0?13:0),p=cabe(h),x=p[0],ly=p[1];cartao(x,ly,cw,h);txt(t,x+14,ly+18,'b',10.5,ESC,0,cw-28);ly+=30;
   sub.forEach(function(s){txt(s,x+14,ly,'n',8.5,MUTE);ly+=11});ly+=5;vz.forEach(function(s){txt(s,x+14,ly,'n',9,MUTE);ly+=12});
   var mx=Math.max.apply(null,A.map(function(q){return q[1]}).concat([1])),vw=Math.max.apply(null,A.map(function(q){return larg(cod(int(q[1])),'b',9)}).concat([12])),nw=op.largo?166:122,bx=x+14+nw+6,bl=cw-28-nw-12-vw;
   A.forEach(function(q){txt(op.nome?op.nome(q[0]):q[0],x+14,ly,'n',9,ESC,0,nw);arr(bx,ly-6.8,bl,8,4,TR);if(q[1]>0)arr(bx,ly-6.8,Math.max(3,bl*q[1]/mx),8,3.5,VD,null,[0,1,1,0]);txt(int(q[1]),x+cw-14,ly,'b',9,ESC,'d');ly+=15});
   if(so>0)txt('e mais '+so,x+14,ly,'n',8.5,MUTE)};
  var barra=function(t,v,rot,todos,sub){var s=sub?quebra(sub,'n',8.5,cw-28):[],h=132+s.length*11,p=cabe(h);cartao(p[0],p[1],cw,h);txt(t,p[0]+14,p[1]+18,'b',10.5,ESC);s.forEach(function(l,i){txt(l,p[0]+14,p[1]+30+i*11,'n',8.5,MUTE)});graf(p[0]+14,p[1]+22+s.length*11,cw-28,102,v,rot,todos)};
  var lj={nome:function(k){return nomeLoja(k).replace('ABC San Marino','ABC')},largo:1};
  lista('O que procuram no catálogo',j.buscas,{sub:'Termos digitados na busca.'});
  lista('Procuraram e não acharam',j.buscas_sem,{sub:'Produtos que o cliente quer e o catálogo não mostra.',vazio:'Nenhuma busca sem resultado. Ótimo!'});
  lista('Mais adicionados ao carrinho',j.adds);lista('Mais presentes nos pedidos',j.prod_pedidos);
  lista('Pedidos por loja',j.pedidos_loja,lj);lista('Loja escolhida no catálogo',j.loja_cat,lj);
  lista('Cliques nas lojas',j.cliques_loja,{sub:'Como chegar, ligar, ver loja.',largo:1,nome:function(k){var p=k.split('|');return nomeLoja(p[0]).replace(/^.* - /,'')+' · '+p[1]}});
  lista('Cliques no site',j.cliques,{sub:'Botões e links mais usados.'});
  lista('Receitas mais vistas',j.receitas,{nome:function(k){k=k.replace(/-/g,' ');return k.charAt(0).toUpperCase()+k.slice(1)}});
  lista('Produtos abertos na página inicial',j.fichas);
  lista('Páginas mais vistas',j.paginas,{nome:function(k){return k==='/'?'Página inicial':k}});
  lista('De onde vêm os visitantes',j.origens,{sub:'Primeira página de cada visita.'});
  lista('Celular ou computador',j.disp,{nome:function(k){return k==='cel'?'Celular':'Computador'}});
  barra('Dia da semana',j.semana,['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'],1,'Páginas vistas em cada dia.');
  if(j.dias!==1)barra('Horário de acesso',j.horas,h24,0,'Páginas vistas em cada hora.');
 }
 pags.forEach(function(p,i){P=p;linha(MG,LW-MG,AH-36,LN);txt('Métricas anônimas: não guardamos nome, telefone nem endereço de quem visita.',MG,AH-23,'n',8,MUTE);txt('Página '+(i+1)+' de '+pags.length,LW-MG,AH-23,'n',8,MUTE,'d')});

 /* ---------- arquivo ---------- */
 var parte=[],off=[],tam=0,N=0;
 function bin(s){var b=new Uint8Array(s.length);for(var i=0;i<s.length;i++)b[i]=s.charCodeAt(i)&255;return b}
 function poe(s){var b=bin(s);parte.push(b);tam+=b.length}
 function obj(n,s,dado){off[n]=tam;N=Math.max(N,n);poe(n+' 0 obj\n'+s);if(dado!=null){poe('\nstream\n');poe(dado);poe('\nendstream')}poe('\nendobj\n')}
 function u16(s){var o='FEFF';for(var i=0;i<s.length;i++)o+=('000'+s.charCodeAt(i).toString(16)).slice(-4);return '<'+o+'>'}
 poe('%PDF-1.5\n%\xe2\xe3\xcf\xd3\n');
 var FN={t:'BebasNeue',n:'Montserrat-Medium',b:'Montserrat-Bold'},id=4,res='';
 ['t','n','b'].forEach(function(k){var f=D.f[k],z=atob(f.z),nm='MFRELA+'+FN[k];
  obj(id,'<</Type/Font/Subtype/TrueType/BaseFont/'+nm+'/Encoding/WinAnsiEncoding/FirstChar 32/LastChar 255/Widths['+f.w.join(' ')+']/FontDescriptor '+(id+1)+' 0 R>>');
  obj(id+1,'<</Type/FontDescriptor/FontName/'+nm+'/Flags 32/FontBBox['+f.bb.join(' ')+']/ItalicAngle 0/Ascent '+f.asc+'/Descent '+f.desc+'/CapHeight '+f.cap+'/StemV '+(k==='n'?90:140)+'/FontFile2 '+(id+2)+' 0 R>>');
  obj(id+2,'<</Filter/FlateDecode/Length '+z.length+'/Length1 '+f.n+'>>',z);res+='/'+k+' '+id+' 0 R';id+=3});
 var jp=atob(L.j);obj(id,'<</Type/XObject/Subtype/Image/Width '+L.w+'/Height '+L.h+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+jp.length+'>>',jp);
 obj(3,'<</Font<<'+res+'>>/XObject<</L '+id+' 0 R>>>>');id++;var kids=[];
 pags.forEach(function(p){var c=p.join('\n');obj(id,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+LW+' '+AH+']/Resources 3 0 R/Contents '+(id+1)+' 0 R>>');obj(id+1,'<</Length '+c.length+'>>',c);kids.push(id+' 0 R');id+=2});
 obj(2,'<</Type/Pages/Count '+kids.length+'/Kids['+kids.join(' ')+']>>');obj(1,'<</Type/Catalog/Pages 2 0 R/Lang(pt-BR)/ViewerPreferences<</DisplayDocTitle true>>>>');
 obj(id,'<</Title '+u16('Relatório do site, '+periodo(j.dias).toLowerCase())+'/Author '+u16('Minas Frutt')+'>>');
 var xr=tam,s='xref\n0 '+(N+1)+'\n0000000000 65535 f \n';for(var i=1;i<=N;i++)s+=('000000000'+off[i]).slice(-10)+' 00000 n \n';
 poe(s+'trailer\n<</Size '+(N+1)+'/Root 1 0 R/Info '+id+' 0 R>>\nstartxref\n'+xr+'\n%%EOF');
 return new Blob(parte,{type:'application/pdf'})}
window.MF_REL={carrega:carrega,pdf:pdf,periodo:periodo};
})();
