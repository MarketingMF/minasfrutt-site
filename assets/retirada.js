/* Horário de retirada na loja: usado no catálogo (escolher dia e hora) e no painel de separação (mostrar).
   Para mudar prazo, horário ou datas, mexa só neste começo. */
(function(){
'use strict';
/* prazo mínimo depois do pedido, em minutos com a loja aberta */
var PRAZO=90,PRAZO_FESTA=180;
/* de quanto em quanto tempo há horário, até quantos minutos antes de fechar e quantos dias à frente */
var PASSO=30,FOLGA=30,DIAS=7;
/* [abre,fecha] de segunda a sexta, sábado e domingo: os mesmos horários da página inicial */
var S=['07:00','20:00'],C=['06:00','20:00'],D13=['07:00','13:00'],D14=['07:00','14:00'];
var LOJAS={rosario:[S,S,D13],barreiro:[S,S,D13],betania:[S,S,D14],grajau:[S,S,D14],centro:[S,C,D13],'sagrado-coracao':[S,C,D13],'ribeirao-das-neves':[S,S,D13]};
/* feriado: retirada no horário de domingo. FECHA: dias sem retirada. CEDO: véspera em que a retirada termina mais cedo */
var FECHA=['12-25','01-01'],CEDO={'12-24':'18:00','12-31':'18:00'};
/* feriados nacionais e das cidades das lojas (os da cidade só valem para as lojas dela) */
var FER={'01-01':'Ano Novo','04-21':'Tiradentes','05-01':'Dia do Trabalho','09-07':'Independência','10-12':'Nossa Senhora Aparecida','11-02':'Finados','11-15':'Proclamação da República','11-20':'Consciência Negra','12-25':'Natal'};
var BH={'08-15':'feriado da cidade','12-08':'feriado da cidade'},FO={'06-06':'aniversário da cidade','08-15':'feriado da cidade'};
var CID={barreiro:BH,betania:BH,grajau:BH,centro:FO,'sagrado-coracao':FO,rosario:{'07-16':'feriado da cidade','08-15':'feriado da cidade'},'ribeirao-das-neves':{'08-05':'feriado da cidade','12-12':'aniversário da cidade'}};

/* datas em "AAAA-MM-DD" e contas em UTC como se fosse a hora de Brasília: não depende do fuso do aparelho */
var DIA=864e5,SEM=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
function ms(d,h){return Date.parse(d+'T'+(h||'00:00')+':00Z')}
function iso(t){return new Date(t).toISOString().slice(0,10)}
function hm(t){return new Date(t).toISOString().slice(11,16)}
function agora(){return Date.now()-108e5}
function pascoa(a){var g=a%19,c=a/100|0,h=(c-(c/4|0)-((8*c+13)/25|0)+19*g+15)%30,i=h-(h/28|0)*(1-(29/(h+1)|0)*((21-g)/11|0)),j=(a+(a/4|0)+i+2-c+(c/4|0))%7,l=i-j,m=3+((l+40)/44|0);return Date.UTC(a,m-1,l+28-31*(m/4|0))}
function domingo2(a,m){var s=new Date(Date.UTC(a,m,1)).getUTCDay();return Date.UTC(a,m,8+(7-s)%7)}
/* {n:nome, f:é feriado, v:a véspera também tem prazo maior} ou null */
function data(loja,d){var k=d.slice(5),a=+d.slice(0,4),t=ms(d),p=pascoa(a),n=FER[k]||(CID[loja]||{})[k];
 if(n)return{n:n,f:1,v:1};if(t===p-2*DIA)return{n:'Sexta-feira Santa',f:1,v:1};if(t===p+60*DIA)return{n:'Corpus Christi',f:1,v:1};
 if(t===p)return{n:'Páscoa',v:1};if(t===domingo2(a,4))return{n:'Dia das Mães',v:1};if(t===domingo2(a,7))return{n:'Dia dos Pais',v:1};
 if(t===p-47*DIA||t===p-48*DIA)return{n:'Carnaval'};if(k==='06-12')return{n:'Dia dos Namorados'};return null}
/* nome da data ou da véspera; vazio em dia comum */
function festa(loja,d){var x=data(loja,d);if(x)return x.n;x=data(loja,iso(ms(d)+DIA));return x&&x.v?'véspera '+(/^(Dia|aniv)/.test(x.n)?'do ':/^(Ind|Pro|Cons|Sex|Pás)/.test(x.n)?'da ':'de ')+x.n:''}
function prazo(loja,d){return festa(loja,d)?PRAZO_FESTA:PRAZO}
/* [abre,fecha] em ms, ou null se não há retirada nesse dia */
function aberta(loja,d){var L=LOJAS[loja],k=d.slice(5),x=data(loja,d),s=new Date(ms(d)).getUTCDay();if(!L||FECHA.indexOf(k)>=0)return null;
 var h=x&&x.f||s===0?L[2]:s===6?L[1]:L[0],f=CEDO[k]&&CEDO[k]<h[1]?CEDO[k]:h[1];return[ms(d,h[0]),ms(d,f)]}
/* minutos com a loja aberta entre dois momentos */
function uteis(loja,a,b){var t=0;for(var d=ms(iso(a));d<b;d+=DIA){var h=aberta(loja,iso(d));if(h)t+=Math.max(0,Math.min(b,h[1])-Math.max(a,h[0]))}return t/6e4}
function horas(loja,d,n){var h=aberta(loja,d),p=prazo(loja,d),R=[];if(h)for(var t=h[0];t<=h[1]-FOLGA*6e4;t+=PASSO*6e4)if(t>n&&uteis(loja,n,t)>=p)R.push(hm(t));return R}
function dm(d){return d.slice(8)+'/'+d.slice(5,7)}
function hora(h){return h.slice(0,2).replace(/^0/,'')+'h'+(h.slice(3)==='00'?'':h.slice(3))}
function dia(d,cur){var n=iso(agora()),x=d===n?'hoje':d===iso(ms(n)+DIA)?'amanhã':'';return x?(cur?x:x+', '+dm(d)):SEM[new Date(ms(d)).getUTCDay()]+', '+dm(d)}
function parte(r){r=String(r||'');return /^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(r)&&ms(r.slice(0,10),r.slice(11))?[r.slice(0,10),r.slice(11)]:null}
window.MFH={
 /* dias que têm horário: [{d,r:rótulo,h:[horas],festa,pz:prazo em minutos}] */
 dias:function(loja){var n=agora(),R=[];for(var i=0;i<=DIAS;i++){var d=iso(n+i*DIA),h=horas(loja,d,n);if(h.length)R.push({d:d,r:dia(d),h:h,festa:festa(loja,d),pz:prazo(loja,d)})}return R},
 hora:hora,
 tempo:function(m){return (m/60|0)+'h'+(m%60||'')},
 /* "quinta, 24/12, às 15h30": sempre com a data, porque a mensagem pode ser lida no dia seguinte */
 texto:function(r){var p=parte(r);return p?SEM[new Date(ms(p[0])).getUTCDay()]+', '+dm(p[0])+', às '+hora(p[1]):''},
 /* "hoje, às 15h30", para o painel, que se atualiza sozinho */
 curto:function(r){var p=parte(r);return p?dia(p[0],1)+', às '+hora(p[1]):''},
 passou:function(r){var p=parte(r);return !!p&&ms(p[0],p[1])<agora()},
 /* até quando começar a separar, em hora de verdade (Date.now) */
 comeca:function(r,loja){var p=parte(r);return p?ms(p[0],p[1])-prazo(loja,p[0])*6e4+108e5:0}
};
})();
