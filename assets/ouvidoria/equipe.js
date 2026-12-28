/* Painel de quem recebe os relatos */
(function () {
  var S = '', D = null, sel = '', filtro = 'abertos', loja = '', rasc = {}, ult = 0;
  var PAPEL = { comigo: 'Aconteceu com a pessoa', vi: 'A pessoa viu acontecer', contaram: 'Contaram para a pessoa' };
  function entra(m) {
    S = ''; D = null; sel = ''; loja = ''; rasc = {};
    A.innerHTML = '<main class="eq-porta"><form id="eE" autocomplete="off">' + objeto('codigo') + '<h1>Painel da ouvidoria</h1><p>Do outro lado de cada relato tem alguém que confiou em você.</p><label for="eU">Usuário</label><input id="eU" autocapitalize="none" autocomplete="username"><label for="eS">Senha</label><input id="eS" type="password" autocomplete="current-password"><p class="erro" role="alert"' + (m ? '' : ' hidden') + '>' + h(m) + '</p><button class="b">Entrar</button>' + (window.DEMO ? '<p class="dica">No teste: usuário <b>ouvidoria</b>, senha <b>' + h(DEMO.senha) + '</b></p>' : '') + '</form></main>';
  }
  function desenha() {
    var l = D.relatos.filter(function (r) { return (!loja || (loja === '-' ? !r.loja : r.loja === loja)) && (filtro === 'todos' || (filtro === 'concluidos') === (r.status === 'concluido')); }).sort(function (a, b) { return b.novidade - a.novidade || (a.dia < b.dia ? 1 : -1); });
    var r = D.relatos.filter(function (x) { return x.id === sel; })[0], n = function (f) { return D.relatos.filter(f).length; };
    A.innerHTML = '<header class="eq-topo"><h1>Painel</h1><span>' + h(D.nome) + '</span><button data-e="senha">Trocar senha</button><button data-e="sair">Sair</button></header><main class="eq' + (r ? ' lendo' : '') + '"><aside><div class="filtros" role="group" aria-label="Mostrar">'
      + [['abertos', 'Em aberto', n(function (x) { return x.status !== 'concluido'; })], ['concluidos', 'Concluídos', n(function (x) { return x.status === 'concluido'; })], ['todos', 'Todos', D.relatos.length]].map(function (x) { return '<button data-f="' + x[0] + '" aria-pressed="' + (filtro === x[0]) + '">' + x[1] + ' <b>' + x[2] + '</b></button>'; }).join('') + '</div><label class="qual" for="eL">Loja</label><select id="eL">' + [['', 'Todas']].concat(LOJAS.map(function (x) { return [x, x]; }), [['-', 'Não informada']]).map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === loja ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select><ul class="lista">'
      + (l.map(function (x) { return '<li><button data-id="' + x.id + '"' + (x.id === sel ? ' aria-current="true"' : '') + '><b>' + (x.novidade ? '<i>Novo</i> ' : '') + h(ASSUNTOS[x.tipo]) + '</b><span>' + h((x.mensagens[0] || {}).texto) + '</span><small>' + dia(x.dia) + ', ' + h(x.loja || 'loja não informada') + '</small></button></li>'; }).join('') || '<li class="vazio">Nenhum relato aqui.</li>') + '</ul></aside><article>' + (r ? ficha(r) : '<div class="espera">' + objeto('sinto') + '<p>Escolha um relato para ler.</p></div>') + '</article></main>';
  }
  function ficha(r) {
    var linhas = [['Quem é', r.nome ? h(r.nome) + (r.contato ? ', ' + h(r.contato) : '') : 'Preferiu ficar anônimo'], ['Relação', PAPEL[r.papel]], ['Loja', h(r.loja)], ['Quando', h(r.quando)], ['Pessoas citadas', h(r.pessoas)]].filter(function (x) { return x[1]; });
    return '<button class="volta" data-e="fecha">Todos os relatos</button><h2>' + h(ASSUNTOS[r.tipo]) + '</h2><div class="filtros" role="group" aria-label="Situação que a pessoa vê">' + ['lido', 'apurando', 'concluido'].map(function (k) { return '<button data-st="' + k + '" aria-pressed="' + (r.status === k) + '">' + SITUACOES[k] + '</button>'; }).join('') + '</div><dl>' + linhas.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>'
      + '<div class="falas">' + r.mensagens.map(function (m) { return '<div class="fala ' + (m.de === 'equipe' ? 'minha' : 'dela') + '"><b>' + (m.de === 'equipe' ? 'Ouvidoria' : 'Quem escreveu') + '</b><p>' + h(m.texto) + '</p><small>' + dia(m.dia) + '</small></div>'; }).join('') + '</div>'
      + '<form id="eM"><label for="eT">Responder</label><textarea id="eT" rows="4" maxlength="8000">' + h(rasc[r.id] || '') + '</textarea><p class="dica">Acolha primeiro, pergunte depois. Não peça dados que revelem quem escreveu.</p><p class="erro" role="alert" hidden></p><button class="b">Enviar resposta</button></form>'
      + '<form id="eN"><label for="eA">Anotação interna</label><textarea id="eA" rows="3" maxlength="4000">' + h(r.nota) + '</textarea><p class="dica">Quem escreveu não vê esta parte.</p><p class="erro" role="alert" hidden></p><button class="b claro">Salvar anotação</button></form>';
  }
  function faz(acao, d, f) {
    var b = f && f.querySelector('button.b'); if (b) b.disabled = true;
    return chama(acao, Object.assign({ s: S }, d)).then(function (r) { if (r.relatos) D = r; return r; }).catch(function (x) {
      if (x.message === 'sessao') { entra('A entrada venceu por segurança. Entre de novo.'); throw x; }
      if (b) b.disabled = false; var e = f && f.querySelector('.erro'); if (e) { e.textContent = x.message; e.hidden = false; } else alerta(x.message); throw x;
    });
  }
  function alerta(t) { var a = document.getElementById('aviso'); a.textContent = t; a.hidden = false; setTimeout(function () { a.hidden = true; }, 4000); }
  var nada = function () {};
  A.addEventListener('click', function (e) {
    if (window.OUV) return; var b = e.target.closest('button'); if (!b) return; var x = b.dataset;
    if (x.f) { filtro = x.f; return desenha(); }
    if (x.id) { sel = x.id; return faz('eq_abrir', { id: sel }).then(function () { desenha(); window.scrollTo(0, 0); }).catch(nada); }
    if (x.st) return faz('eq_status', { id: sel, status: x.st }).then(function () { desenha(); alerta('A pessoa agora vê: ' + SITUACOES[x.st]); }).catch(nada);
    if (x.e === 'fecha') { sel = ''; return desenha(); }
    if (x.e === 'sair') { chama('sair', { s: S }).catch(nada); return entra(''); }
    if (x.e === 'senha') { sel = ''; desenha(); A.querySelector('main').className = 'eq lendo'; A.querySelector('article').innerHTML = '<button class="volta" data-e="fecha">Todos os relatos</button><form id="eP"><h2>Trocar senha</h2><label for="p1">Senha atual</label><input id="p1" type="password" autocomplete="current-password"><label for="p2">Senha nova, com 10 ou mais caracteres</label><input id="p2" type="password" autocomplete="new-password"><p class="erro" role="alert" hidden></p><button class="b">Trocar senha</button></form>'; }
  });
  A.addEventListener('change', function (e) { if (e.target.id === 'eL') { loja = e.target.value; desenha(); document.getElementById('eL').focus(); } });
  A.addEventListener('input', function (e) { if (e.target.id === 'eT') rasc[sel] = e.target.value; });
  A.addEventListener('submit', function (e) {
    if (window.OUV) return; e.preventDefault(); var f = e.target, v = function (i) { return document.getElementById(i).value; };
    if (f.id === 'eE') { var b = f.querySelector('button'); b.disabled = true; ult = Date.now(); return chama('entrar', { usuario: v('eU'), senha: v('eS') }).then(function (r) { S = r.s; return faz('eq_lista'); }).then(desenha).catch(function (x) { if (x.message !== 'sessao') entra(x.message); }); }
    if (f.id === 'eM') { if (!v('eT').trim()) return; return faz('eq_responder', { id: sel, texto: v('eT') }, f).then(function () { rasc[sel] = ''; desenha(); alerta('Resposta enviada'); }).catch(nada); }
    if (f.id === 'eN') return faz('eq_nota', { id: sel, texto: v('eA') }, f).then(function () { desenha(); alerta('Anotação salva'); }).catch(nada);
    if (f.id === 'eP') return faz('eq_senha', { atual: v('p1'), nova: v('p2') }, f).then(function (r) { S = r.s; desenha(); alerta('Senha trocada'); }).catch(nada);
  });
  /* 15 minutos sem mexer e a tela se fecha */
  ['pointerdown', 'keydown'].forEach(function (k) { document.addEventListener(k, function () { ult = Date.now(); }, true); });
  setInterval(function () { if (S && Date.now() - ult > 9e5) entra('A tela foi fechada por segurança. Entre de novo.'); }, 5000);
  window.abreEquipe = function () { window.OUV = false; document.body.className = ''; entra(''); };
  if (!window.DEMO) abreEquipe();
})();
