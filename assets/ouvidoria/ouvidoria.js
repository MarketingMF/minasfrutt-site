/* Página de quem precisa falar. Nada do que a pessoa digita é guardado no aparelho. */
(function () {
  var R, passo, conv, tempo, veio = 0;
  function limpo() { return { tipo: '', texto: '', quando: '', pessoas: '', papel: '', loja: '', anonimo: true, nome: '', contato: '', caixa: 'ouvidoria' }; }
  R = limpo();
  /* palavras que pedem colo antes de qualquer formulário */
  var ALERTA = /suic[ií]d|me matar|tirar (a )?minha (pr[oó]pria )?vida|(quero|queria|vontade de) (morrer|sumir)|n[aã]o (quero|aguento) mais viver|acabar com (a )?minha vida|me cortar|me machucar/i;

  function saudacao() { var n = new Date().getHours(); return n < 5 ? 'Boa noite.' : n < 12 ? 'Bom dia.' : n < 18 ? 'Boa tarde.' : 'Boa noite.'; }
  function topo() {
    return '<header class="topo"><div class="faixa"><button class="casa" data-ir="inicio" aria-label="Início da ouvidoria"><svg viewBox="0 0 60 56" aria-hidden="true"><path fill="#7fb03c" d="M6 2C26 6 40 18 36 54C10 46-4 28 6 2Z"/><path fill="#b7d634" d="M58 22C40 22 32 32 34 54C52 50 60 38 58 22Z"/></svg><span>Ouvidoria</span></button>'
      + '<button class="sair" data-a="sair">Sair rápido</button></div></header>';
  }
  function volta(t) { return '<button class="volta" data-a="volta">' + (t || 'Voltar') + '</button>'; }

  var T = {
    inicio: function () {
      function lista(g) { return '<ul class="guias">' + GUIAS.filter(function (x) { return x.g === g; }).map(function (x) { return '<li><button data-ir="guia/' + x.id + '"><b>' + x.t + '</b><span>' + x.c + '</span></button></li>'; }).join('') + '</ul>'; }
      return '<section class="abre"><div class="faixa"><h1>' + saudacao() + ' Entre, a casa é sua.</h1><p>Agora, a pessoa mais importante daqui é você. Fale do que aconteceu ou só descanse um pouco. Não precisa dizer seu nome.</p></div>' + cena('', innerWidth > 700) + '</section>'
        + '<section class="mesa"><nav class="faixa" aria-label="Do que você precisa agora"><h2>Onde você quer sentar?</h2><div class="objs">' + [['mal', 'agora', 'Não estou bem', 'Ajuda para crise, agora'], ['contar', 'relato', 'Quero contar o que aconteceu', 'Comigo ou com outra pessoa'], ['sinto', 'relato/bem', 'Quero dizer como me sinto', 'Ou dar uma sugestão'], ['codigo', 'codigo', 'Já escrevi antes', 'Ver a resposta com o meu código']].map(function (p) { return '<button data-ir="' + p[1] + '">' + objeto(p[0]) + '<span><b>' + p[2] + '</b>' + p[3] + '</span></button>'; }).join('') + '</div></nav></section>'
        + '<section class="seguro"><div class="faixa"><h2>Desta porta para dentro, você está em segurança</h2><div class="promessas">'
        + '<div><h3>Seu nome só aparece se você quiser</h3><p>Não tem cadastro, login nem senha. Você escreve e pronto.</p></div>'
        + '<div><h3>Sua loja não recebe o relato</h3><p>Ele vai direto para a ouvidoria. Se for sobre quem cuida dela, outra pessoa lê.</p></div>'
        + '<div><h3>Não sabemos de qual celular veio</h3><p>Quem lê vê o dia, a loja e o que você escreveu. Quando o relato chega, a ouvidoria recebe um e-mail que só avisa que chegou.</p></div>'
        + '<div><h3>A conversa continua, sem revelar você</h3><p>Um código que só você tem mostra a resposta e deixa você escrever de novo.</p></div></div>'
        + '<details><summary>Como se proteger ainda mais</summary><ul><li>Escreva do seu celular, com a sua internet, e não do computador ou do Wi-Fi da loja.</li><li>O aviso chega para a ouvidoria na hora em que você envia. Se isso preocupa você, escreva fora do seu expediente.</li><li>Se quer ficar anônimo, evite detalhes que só você saberia.</li><li>O botão “Sair rápido”, no topo, troca esta tela pela página de ofertas.</li><li>Seu navegador guarda no histórico que você visitou esta página. Para não deixar rastro, abra em uma aba anônima ou apague depois.</li><li>Como em qualquer site, a mensagem passa pelos servidores do Google. A ouvidoria não recebe nenhum dado de conexão seu.</li></ul></details></div></section>'
        + '<section class="ajudas" id="ajudas"><div class="faixa"><h2>Para cada situação, um cuidado</h2><div class="grupos"><div><h3>Está acontecendo agora</h3>' + lista('agora') + '</div><div><h3>No trabalho</h3>' + lista('trabalho') + '</div><div><h3>Na vida</h3>' + lista('vida') + '</div></div></div></section>'
        + '<section class="caminho"><div class="faixa"><h2>O que acontece depois que você escreve</h2><ol><li><b>Você recebe um código</b><span>Anote em um lugar só seu. É ele que abre a conversa.</span></li><li><b>A ouvidoria é avisada na hora</b><span>Quando alguém ler, seu relato aparece para você como “Foi lido”.</span></li><li><b>Cuidamos do caso</b><span>Se faltar alguma informação, a pergunta chega pelo código.</span></li><li><b>Você fica sabendo</b><span>A resposta fica esperando você na mesma conversa.</span></li></ol></div></section>'
        + '<section class="linhas"><div class="faixa"><h2>Tem alguém para atender você agora</h2><p>A ouvidoria não é plantão. Se é urgente, ligue. É de graça.</p>' + fones(['cvv', 'samu', 'pm', 'mulher', 'direitos']) + '</div></section>'
        + '<footer><div class="faixa"><p>A gente cuida da sua família. E você faz parte da nossa.</p><div class="marcas">' + ['minasfrutt-cor.svg|Minas Frutt', 'carinho-cor.svg|Carinho da Terra', 'abc-sanmarino-escuro.svg|ABC San Marino'].map(function (x) { x = x.split('|'); return '<img src="' + (A.dataset.img || '') + x[0] + '" alt="' + x[1] + '">'; }).join('') + '</div><small>As orientações desta página ajudam na hora, mas não substituem médico ou psicólogo.</small></div></footer>';
    },
    agora: function () {
      return '<section class="tela funda sentar"><div class="faixa estreita">' + volta() + '<h1>Sente aqui um pouco.</h1><p class="lide">O abajur acende quando você puxa o ar e apaga devagar quando você solta.</p>' + respira()
        + '<h2>O que está acontecendo?</h2><ul class="guias claras">' + GUIAS.filter(function (x) { return x.g === 'agora'; }).map(function (x) { return '<li><button data-ir="guia/' + x.id + '"><b>' + x.t + '</b><span>' + x.c + '</span></button></li>'; }).join('') + '</ul><h2>Quer ouvir uma voz?</h2>' + fones(['cvv', 'samu']) + '</div></section>';
    },
    guia: function (id) {
      var g = GUIAS.filter(function (x) { return x.id === id; })[0] || GUIAS[0], tel = g.tel.length ? '<div class="caixa-fone"><h2>Fale com alguém agora</h2>' + fones(g.tel) + '</div>' : '';
      return '<section class="tela funda curta"><div class="faixa estreita">' + volta() + '<h1>' + g.t + '</h1><p class="lide">' + g.p + '</p>' + ((g.f || []).indexOf('respira') >= 0 ? respira() : '') + (g.topo ? tel : '') + '</div></section>'
        + '<section class="tela"><div class="faixa estreita"><h2>O que fazer</h2><ol class="passos">' + g.s.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>'
        + ((g.f || []).indexOf('sentidos') >= 0 ? sentidos() : '')
        + (g.nao ? '<h2>O que não dizer</h2><ul class="nao">' + g.nao.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>' : '')
        + '<p class="atencao">' + g.a + '</p>' + (g.topo ? '' : tel)
        + (g.rel ? '<div class="convite"><h2>Quer contar para a ouvidoria?</h2><p>Você escreve do seu jeito e escolhe se diz o nome.</p><button class="b" data-ir="relato/' + g.rel + '">Escrever para a ouvidoria</button></div>' : '')
        + '<button class="link" data-ir="inicio" data-para="ajudas">Ver outras situações</button></div></section>';
    },
    relato: function () { return '<section class="tela form"><div class="faixa estreita">' + volta(passo ? 'Voltar uma pergunta' : 'Voltar') + '<div class="anda" role="img" aria-label="Pergunta ' + (passo + 1) + ' de 4">' + [0, 1, 2, 3].map(function (i) { return '<i' + (i <= passo ? ' class="on"' : '') + '></i>'; }).join('') + '</div><form id="fR" autocomplete="off" novalidate>' + PASSOS[passo]() + '<p class="erro" role="alert" hidden></p></form></div></section>'; },
    pronto: function (c) {
      return '<section class="tela funda"><div class="faixa estreita pronto">' + frutt() + '<h1>Obrigado por confiar na gente.</h1><p class="lide">Falar exige coragem. Seu relato chegou.</p><div class="codigo"><h2>Este é o seu código</h2><output id="cod">' + h(c) + '</output><button class="b claro" data-a="copia">Copiar código</button></div>'
        + '<p>Anote em um lugar que só você veja. Ele é a única forma de ler a resposta, e <b>não temos como recuperar</b> se perder, porque não sabemos quem você é.</p><button class="b" data-ir="inicio">Já anotei</button><button class="link" data-ir="agora">Quero respirar um pouco</button></div></section>';
    },
    codigo: function () {
      return '<section class="tela form"><div class="faixa estreita">' + volta() + objeto('codigo') + '<h1>Que bom ter você de volta.</h1><p class="lide">Digite o código que você recebeu quando escreveu.</p><form id="fC" autocomplete="off" novalidate><label for="cC">Seu código</label><input id="cC" name="codigo" maxlength="20" placeholder="abcd-efgh-jkmn" autocapitalize="none" spellcheck="false" autocomplete="off"><p class="erro" role="alert" hidden></p><button class="b">Abrir a conversa</button></form><p class="dica">Perdeu o código? Não dá para recuperar, mas você pode escrever de novo e contar que já tinha falado antes.</p></div></section>';
    },
    conversa: function () {
      if (!conv) return T.codigo();
      var ordem = Object.keys(SITUACOES), n = ordem.indexOf(conv.status);
      return '<section class="tela form"><div class="faixa estreita">' + volta('Fechar a conversa') + '<h1>Sua conversa</h1><p class="lide">' + h(ASSUNTOS[conv.tipo]) + ', em ' + dia(conv.dia) + '</p><ol class="situ">' + ordem.map(function (k, i) { return '<li class="' + (i < n ? 'foi' : i === n ? 'aqui' : '') + '"' + (i === n ? ' aria-current="step"' : '') + '>' + SITUACOES[k] + '</li>'; }).join('') + '</ol>'
        + '<div class="falas">' + conv.mensagens.map(function (m) { return '<div class="fala ' + (m.de === 'equipe' ? 'dela' : 'minha') + '"><b>' + (m.de === 'equipe' ? 'Ouvidoria' : 'Você') + '</b><p>' + h(m.texto) + '</p><small>' + dia(m.dia) + '</small></div>'; }).join('') + '</div>'
        + (conv.mensagens.some(function (m) { return m.de === 'equipe'; }) ? '' : '<p class="dica">Ainda não tem resposta. Volte com o mesmo código quando quiser.</p>')
        + '<form id="fM" autocomplete="off" novalidate><label for="mT">Escrever mais</label><textarea id="mT" rows="4" maxlength="8000"></textarea><p class="erro" role="alert" hidden></p><button class="b">Enviar mensagem</button></form></div></section>';
    }
  };
  function respira() { return '<div class="respira" id="resp"><div class="quadro">' + cena('', false, true, innerWidth <= 700) + '</div><p class="voz" aria-live="off">Respire junto com a luz</p><button class="b claro" data-a="respira" aria-pressed="false">Começar a respirar</button></div>'; }
  var SENT = [['5 coisas que você vê', 'Olhe em volta, sem pressa.'], ['4 coisas que você pode tocar', 'Sinta a textura e a temperatura.'], ['3 sons que você ouve', 'Perto ou longe.'], ['2 cheiros que você sente', 'Pode ser o da sua roupa.'], ['1 gosto na boca', 'Um gole de água serve.']];
  function sentidos() { return '<div class="sent" id="sent"><h2>Volte para o agora</h2><p>Este exercício tira a atenção do medo e traz de volta para o lugar onde você está.</p><div class="sv" aria-live="polite"><b>' + SENT[0][0] + '</b><span>' + SENT[0][1] + '</span></div><button class="b" data-a="sent" data-i="0">Já encontrei</button></div>'; }

  function opcoes(nome, o, v) { return '<div class="ops">' + Object.keys(o).map(function (k) { return '<label class="op"><input type="radio" name="' + nome + '" value="' + h(k) + '"' + (k === v ? ' checked' : '') + '><span>' + o[k] + '</span></label>'; }).join('') + '</div>'; }
  var PASSOS = [
    function () { return '<h1>Sobre o que você quer falar?</h1><p class="lide">Escolha o que chega mais perto. Se não souber, tudo bem.</p>' + opcoes('tipo', ASSUNTOS, R.tipo) + '<button class="b">Continuar</button>'; },
    function () {
      var bem = R.tipo === 'bem';
      return '<h1><label for="rT">' + (bem ? 'Como você está?' : 'Conte do seu jeito.') + '</label></h1><p class="lide">' + (bem ? 'Pode ser um desabafo, uma ideia, um pedido. Ninguém vai corrigir seu português.' : 'Não precisa escrever bonito nem na ordem certa. Vá até onde se sentir bem.') + '</p><textarea id="rT" name="texto" rows="9" maxlength="8000">' + h(R.texto) + '</textarea>'
        + '<div class="colo" id="colo"' + (ALERTA.test(R.texto) ? '' : ' hidden') + '><h2>Antes de continuar, queremos saber de você.</h2><p>Parece que está doendo muito. Você não precisa passar por isso sem companhia. Tem alguém para ouvir você agora, de graça e em sigilo.</p>' + fones(['cvv', 'samu']) + '</div>'
        + '<button class="b">Continuar</button>';
    },
    function () {
      var l = {}, bem = R.tipo === 'bem'; LOJAS.forEach(function (x) { l[x] = x; });
      return '<h1 id="lj">' + (bem ? 'Em qual loja você trabalha?' : 'Em qual loja aconteceu?') + '</h1><p class="lide">A loja ajuda a ouvidoria a cuidar do lugar certo. Seu nome só aparece se você quiser.</p>'
        + '<div class="lojas" role="group" aria-labelledby="lj">' + opcoes('loja', l, R.loja) + '</div>'
        + (bem ? '' : '<h2 class="mais">Mais alguma coisa ajuda?</h2><p class="dica">Daqui para baixo é opcional. Pode pular.</p><fieldset><legend>O que você viveu ou viu</legend>' + opcoes('papel', { comigo: 'Aconteceu comigo', vi: 'Eu vi acontecer', contaram: 'Me contaram' }, R.papel) + '</fieldset><label for="rQ">Quando foi, ou desde quando acontece</label><input id="rQ" name="quando" maxlength="200" value="' + h(R.quando) + '"><label for="rP">Quem fez, e quem mais viu</label><input id="rP" name="pessoas" maxlength="500" value="' + h(R.pessoas) + '">')
        + '<button class="b">Continuar</button>';
    },
    function () {
      return '<h1>Quer dizer quem você é?</h1><p class="lide">Os dois jeitos são levados a sério da mesma forma.</p>' + opcoes('anonimo', { sim: 'Quero ficar anônimo', nao: 'Quero me identificar' }, R.anonimo ? 'sim' : 'nao')
        + '<div id="quem"' + (R.anonimo ? ' hidden' : '') + '><label for="rN">Seu nome</label><input id="rN" name="nome" maxlength="100" value="' + h(R.nome) + '"><label for="rC">Como falar com você, se quiser</label><input id="rC" name="contato" maxlength="100" value="' + h(R.contato) + '"></div>'
        + '<label class="op chave"><input type="checkbox" name="caixa"' + (R.caixa === 'reserva' ? ' checked' : '') + '><span>O relato é sobre quem cuida da ouvidoria<small>Marque para outra pessoa receber no lugar.</small></span></label><button class="b">Enviar para a ouvidoria</button><p class="dica">Só depois deste botão a ouvidoria recebe o que você escreveu.</p>';
    }
  ];
  function colhe() { var f = document.getElementById('fR'); if (!f) return; var d = new FormData(f); d.forEach(function (v, k) { if (k !== 'anonimo' && k !== 'caixa') R[k] = String(v); }); if (passo === 3) { R.anonimo = d.get('anonimo') !== 'nao'; R.caixa = d.get('caixa') ? 'reserva' : 'ouvidoria'; } }

  /* navegação: o botão voltar do celular funciona, e o endereço nunca muda (não deixa pista de qual parte foi aberta) */
  function mostra(rota, para) {
    clearTimeout(tempo); var p = rota.split('/'), t = T[p[0]] ? p[0] : 'inicio';
    if (t === 'pronto' && !mostra.cod) t = 'inicio';
    A.innerHTML = topo() + '<main tabindex="-1">' + T[t](t === 'pronto' ? mostra.cod : p[1]) + '</main>'; mostra.rota = rota;
    var a = para && document.getElementById(para); if (a) a.scrollIntoView(); else window.scrollTo(0, A.offsetTop);
    if (veio++) A.querySelector('main').focus({ preventScroll: true });
  }
  function ir(rota, para) {
    if (rota.indexOf('relato') === 0 && mostra.rota.indexOf('relato') !== 0) { passo = 0; var tp = rota.split('/')[1]; if (tp) { R.tipo = tp; passo = 1; } }
    if (mostra.rota === 'pronto') mostra.cod = '';
    try { history.pushState({ r: rota, p: passo }, ''); } catch (e) {} mostra(rota, para);
  }
  window.addEventListener('popstate', function (e) { if (!window.OUV) return; colhe(); var s = e.state || { r: 'inicio' }; if (s.p != null) passo = s.p; if (s.r.indexOf('relato') === 0 && !R.tipo) passo = 0; if (s.r === 'conversa' && !conv) s = { r: 'codigo' }; mostra(s.r); });
  function falha(f, m) { var e = f.querySelector('.erro'); e.textContent = m; e.hidden = false; e.scrollIntoView({ block: 'center' }); }
  function ocupa(f, sim) { var b = f.querySelector('button.b'); b.disabled = sim; b.classList.toggle('indo', sim); }

  function ritmo(el, i) {
    if (!document.body.contains(el)) return;
    var v = el.querySelector('.voz'), s = el.querySelector('.cena'), abre = i % 2 === 0;
    if (i >= 12) { v.textContent = 'Muito bem. Repita se quiser.'; s.style.setProperty('--dur', '2s'); s.classList.remove('cheia'); para(el); return; }
    v.textContent = abre ? 'Puxe o ar pelo nariz' : 'Solte devagar pela boca'; s.style.setProperty('--dur', abre ? '4s' : '6s'); s.classList.toggle('cheia', abre);
    tempo = setTimeout(function () { ritmo(el, i + 1); }, abre ? 4000 : 6000);
  }
  function para(el) { clearTimeout(tempo); var b = el.querySelector('[data-a=respira]'); b.textContent = 'Respirar de novo'; b.setAttribute('aria-pressed', 'false'); }

  A.addEventListener('click', function (e) {
    if (!window.OUV) return;
    var b = e.target.closest('[data-ir],[data-a]'); if (!b) return;
    if (b.dataset.ir) return ir(b.dataset.ir, b.dataset.para);
    var a = b.dataset.a;
    if (a === 'volta') { if (mostra.rota === 'conversa') { conv = null; return ir('inicio'); } if (history.state && history.state.r) return history.back(); return ir('inicio'); }
    if (a === 'sair') { R = limpo(); conv = null; mostra.cod = ''; A.innerHTML = ''; document.title = 'Ofertas'; if (window.DEMO) return DEMO.sair(); return location.replace('/ofertas/'); }
    if (a === 'respira') { var el = b.closest('.respira'); if (b.getAttribute('aria-pressed') === 'true') { el.querySelector('.cena').classList.remove('cheia'); el.querySelector('.voz').textContent = 'Pausa. Volte quando quiser.'; return para(el); } b.setAttribute('aria-pressed', 'true'); b.textContent = 'Parar'; if (innerWidth <= 700) el.scrollIntoView({ block: 'end', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); return ritmo(el, 0); }
    if (a === 'sent') { var i = +b.dataset.i + 1, q = b.parentNode.querySelector('.sv'); if (i > SENT.length) i = 0; b.dataset.i = i; if (i === SENT.length) { q.innerHTML = '<b>Você voltou.</b><span>Repare no seu corpo. Se ainda estiver difícil, faça mais uma vez.</span>'; b.textContent = 'Fazer de novo'; } else { q.innerHTML = '<b>' + SENT[i][0] + '</b><span>' + SENT[i][1] + '</span>'; b.textContent = 'Já encontrei'; } return; }
    if (a === 'copia') { var c = document.getElementById('cod'), sel = function () { getSelection().selectAllChildren(c); b.textContent = 'Código selecionado, copie'; }; try { navigator.clipboard.writeText(c.textContent).then(function () { b.textContent = 'Copiado'; }, sel); } catch (x) { sel(); } }
  });
  A.addEventListener('input', function (e) { if (e.target.id === 'rT') document.getElementById('colo').hidden = !ALERTA.test(e.target.value); });
  A.addEventListener('change', function (e) { if (e.target.name === 'anonimo') document.getElementById('quem').hidden = e.target.value !== 'nao'; });
  A.addEventListener('submit', function (e) {
    if (!window.OUV) return; e.preventDefault(); var f = e.target; if (f.querySelector('button.b').disabled) return;
    if (f.id === 'fR') {
      colhe();
      if (passo === 0 && !R.tipo) return falha(f, 'Escolha uma das opções. Se não souber qual, marque a última.');
      if (passo === 1 && R.texto.trim().length < 2) return falha(f, 'Escreva pelo menos uma frase para a gente entender.');
      if (passo === 2 && !R.loja) return falha(f, 'Escolha a loja para continuar.');
      if (passo < 3) { passo++; return ir('relato'); }
      ocupa(f, true);
      return chama('enviar', R).then(function (r) { R = limpo(); passo = 0; mostra.cod = r.codigo; try { history.replaceState({ r: 'pronto' }, ''); } catch (x) {} mostra('pronto'); }).catch(function (x) { ocupa(f, false); falha(f, x.message); });
    }
    if (f.id === 'fC') { var c = f.codigo.value; ocupa(f, true); return chama('ver', { codigo: c }).then(function (r) { conv = r; conv.codigo = c; ir('conversa'); }).catch(function (x) { ocupa(f, false); falha(f, x.message); }); }
    if (f.id === 'fM') { var t = f.querySelector('textarea').value; if (!t.trim()) return falha(f, 'Escreva a mensagem antes de enviar.'); ocupa(f, true); return chama('responder', { codigo: conv.codigo, texto: t }).then(function (r) { r.codigo = conv.codigo; conv = r; mostra('conversa'); }).catch(function (x) { ocupa(f, false); falha(f, x.message); }); }
  });
  /* ao voltar pelo cache do navegador depois de "Sair rápido", nada do que estava na tela reaparece */
  window.addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });
  /* a chegada: uma porta que se abre sem pressa. Qualquer toque, rolagem ou tecla pula; "Sair rápido" fica sempre à mão */
  function porta() {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    var v = document.querySelector('.porta'); if (v) v.remove();
    var d = document.createElement('div'), ev = ['pointerdown', 'wheel', 'keydown'], f = '<svg viewBox="0 0 60 56"><path fill="#7fb03c" d="M6 2C26 6 40 18 36 54C10 46-4 28 6 2Z"/><path fill="#b7d634" d="M58 22C40 22 32 32 34 54C52 50 60 38 58 22Z"/></svg>';
    d.className = 'porta'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<div class="claridade"></div>' + ['esq', 'dir'].map(function (l) { return '<div class="folha-p ' + l + '"><i class="vidro"></i><i class="almofada"></i><i class="macaneta"></i></div>'; }).join('') + '<p class="recado">' + f + '<span>Pode entrar.</span><span>Sem pressa.</span></p>';
    function fim() { ev.forEach(function (e) { removeEventListener(e, pula, true); }); d.remove(); }
    function pula() { if (d.classList.contains('ja')) return; d.classList.add('ja'); setTimeout(fim, 260); }
    ev.forEach(function (e) { addEventListener(e, pula, { capture: true, passive: true }); }); setTimeout(fim, 6000);
    d.addEventListener('animationend', function (e) { if (e.target === d) fim(); });
    document.body.appendChild(d);
  }
  window.abreOuvidoria = function () { window.OUV = true; R = limpo(); conv = null; passo = 0; try { history.replaceState({ r: 'inicio' }, ''); } catch (e) {} document.body.className = ''; mostra('inicio'); porta(); };
  if (!window.DEMO) abreOuvidoria();
})();
