/* Impede que outro site abra esta página dentro de um quadro para enganar quem usa.
   O jogo deitado (/fazendinha/deitado/) abre o jogo num quadro do próprio site, e isso continua valendo. */
(function(){if(window.top===window.self)return;
 try{if(window.top.location.origin===location.origin)return}catch(e){}
 document.documentElement.style.display='none';
 try{window.top.location=location.href}catch(e){}
})();
