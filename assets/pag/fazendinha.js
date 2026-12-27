/* modo escuro forçado: o navegador da Samsung ignora o "only light", clareia a letra e deixa o papel (que é imagem) claro. A folha extra troca o papel por cor de fundo igual, que escurece junto. */
(function(){try{var u=navigator.userAgent;if(!/SamsungBrowser/i.test(u)&&!(/Android/i.test(u)&&window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches))return;
var p=document.querySelector('link[href*="fz-estilo.css"]'),l=document.createElement('link');l.rel='stylesheet';l.href='/assets/fz-escuro.css'+(p&&p.href.indexOf('?')>0?p.href.slice(p.href.indexOf('?')):'');document.head.appendChild(l)}catch(e){}})();
/* fim do modo escuro */
(function(){var cv=document.getElementById('fzSpCv');if(!cv)return;var x=cv.getContext('2d'),bg=new Image(),ch=new Image(),t0=0;bg.src='/assets/img/fz-icone3-bg.png';ch.src='/assets/img/fz/galinha.png';
var ST=[[9,8,2],[52,6,1],[44,15,2],[6,22,1],[58,24,1],[20,4,1],[33,9,1]];
function fr(t){var sp=document.getElementById('fzSplash');if(sp&&sp.classList.contains('off'))return;if(!t0)t0=t;var e=t-t0;
 if(bg.complete&&bg.naturalWidth){x.imageSmoothingEnabled=true;x.drawImage(bg,0,0,256,256)}else{x.fillStyle='#4f8fe0';x.fillRect(0,0,256,256)}
 x.imageSmoothingEnabled=false;for(var i=0;i<ST.length;i++){var s=ST[i],a=.35+.65*Math.abs(Math.sin(e/650+i*1.7));x.fillStyle='rgba(255,250,220,'+a.toFixed(2)+')';x.fillRect(s[0]*4,s[1]*4,4,4);if(s[2]>1){x.fillStyle='rgba(255,244,200,'+(a*.7).toFixed(2)+')';x.fillRect(s[0]*4-4,s[1]*4,4,4);x.fillRect(s[0]*4+4,s[1]*4,4,4);x.fillRect(s[0]*4,s[1]*4-4,4,4);x.fillRect(s[0]*4,s[1]*4+4,4,4)}}
 x.fillStyle='rgba(30,40,20,.35)';x.beginPath();x.ellipse(128,208,52,8,0,0,7);x.fill();
 if(ch.complete&&ch.naturalWidth){var cyc=e%4200,row=0,col=Math.floor(e/220)%4,hop=0;if(cyc>2600&&cyc<3500){row=6;col=Math.floor((cyc-2600)/110)%4}else if(cyc>3700){hop=Math.sin((cyc-3700)/500*Math.PI)*14}
  x.drawImage(ch,col*16,row*16,16,16,32,24-Math.round(hop/4)*4,192,192)}
 requestAnimationFrame(fr)}requestAnimationFrame(fr)})();
