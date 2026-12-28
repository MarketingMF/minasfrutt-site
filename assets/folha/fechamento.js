/* Fechamento da folha: tela da loja (celular) e do RH. Fala com o Apps Script do RH.
   Quem decide o que cada pessoa vê e pode mudar é o servidor; aqui não há senha nem nome de colaborador. */
(function () {
'use strict';
if (window.top !== window.self && !window.FOLHA_TESTE) { document.documentElement.innerHTML = ''; return; }
var API = document.documentElement.getAttribute('data-api') || '', KS = 'mf-folha-s';
var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
var E = $('#app'), D = $('#dlg'), A = $('#aviso');
var S = le(), X = null, tela = '', aba = 'conferir', F = { loja: '', tipo: '', met: 'faltas', res: false }, preso = false, vez = 0, salvar = null;
var TIPOS = { falta: 'Faltas', ferias: 'Férias', rescisao: 'Rescisão', atestado: 'Atestados não lançados', feriado: 'Feriado', valor: 'Descontos e pagamentos', vale: 'Vale compras', outro: 'Outros' };
var UM = { falta: 'falta', ferias: 'férias', rescisao: 'rescisão', atestado: 'atestado', feriado: 'feriado', valor: 'valor', vale: 'vale compras', outro: 'outro assunto' };
var DICA = {
  falta: 'Quem faltou no período. O RH usa para abonar ou descontar.', ferias: 'Quem sai de férias.', rescisao: 'Quem saiu ou vai sair.',
  atestado: 'Só os que ainda não estão no Sólides. Envie também o documento pelo Portal Sólides: sem ele, os dias são descontados.',
  feriado: 'Marque todos que trabalharam, inclusive gerente, subgerente e encarregado.', valor: 'Escolha o item e preencha só quem tem. Toque no nome para ver tudo daquela pessoa.',
  vale: 'A lista já vem pronta pela regra de faltas e atestados. Confira e, se discordar, mude com o motivo.', outro: 'Qualquer outra coisa que mexe com a folha.'
};
var ORDEM = Object.keys(TIPOS), MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
var CERTO = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5l3.4 3.4L13 5"/></svg>', SETA = '<svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg>';

function ic(d) { return '<svg class="ic" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }
var IC = {
  gestao: ic('M4 19a8 8 0 1 1 16 0M12 19l4-6M4 19h2M18 19h2M12 11v1.5'),
  plan: ic('M4 5h16v14H4zM4 10h16M4 14.5h16M10 5v14'), equipe: ic('M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.4c2.1.7 3.5 2.6 3.5 5.6'),
  falta: ic('M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M10 13l4 4M14 13l-4 4'), ferias: ic('M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5'),
  rescisao: ic('M14 4H5v16h9M10 12h11M17 8l4 4-4 4'), atestado: ic('M6 3h9l4 4v14H6zM12.5 10v6M9.5 13h6'), feriado: ic('M5 21V4M5 4h13l-3 4.5L18 13H5'),
  valor: ic('M3 6h18v12H3zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM6 9v.01M18 15v.01'), vale: ic('M3 4h2.5l2 11h10.5l2-8H6.3M9 19.5v.01M17 19.5v.01'), outro: ic('M4 5h16v11H11l-5 4v-4H4zM8 9h8M8 12h5'),
  conferir: ic('M4 12.5l4.5 4.5L20 6'), lancs: ic('M4 6h16M4 12h16M4 18h10'), comparar: ic('M5 20V11M12 20V4M19 20v-6'), ajustes: ic('M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5')
};
function le() { try { return JSON.parse(sessionStorage.getItem(KS) || 'null'); } catch (e) { return null; } }
function poe(v) { S = v; try { if (v) sessionStorage.setItem(KS, JSON.stringify(v)); else sessionStorage.removeItem(KS); } catch (e) {} }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function nm(s) { return String(s || '').toLowerCase().replace(/(^|\s)(\S+)/g, function (a, b, p) { return b + (/^(da|de|do|das|dos|e)$/.test(p) ? p : p.charAt(0).toUpperCase() + p.slice(1)); }); }
function br(s) { return s ? s.slice(8, 10) + '/' + s.slice(5, 7) : ''; }
function brA(s) { return s ? br(s) + '/' + s.slice(0, 4) : ''; }
function hora(s) { return br(s) + ' às ' + s.slice(11, 16); }
function mes(id) { return MESES[id.slice(5) - 1] + ' de ' + id.slice(0, 4); }
function mais(s, n) { return new Date(Date.parse(s + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10); }
function brl(v) { return Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }
function pl(n, a, b) { return n + ' ' + (n === 1 ? a : b); }
function lj(id) { var l = (X.lojas || []).filter(function (x) { return x.id === id; })[0]; return l ? l.nome : id; }
function semana(s) { return ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][new Date(s + 'T12:00:00Z').getUTCDay()]; }

/* o Google às vezes não responde: nenhum pedido espera para sempre. Entrar e consultar tentam de novo sozinhos;
   salvar não repete sozinho, porque pode ter sido salvo. */
var SO_LE = { login: 1, loja_dados: 1, rh_dados: 1 };
var TEMPOS = [];
function pede(o, vez2) {
  var c = window.AbortController ? new AbortController() : null, le = SO_LE[o.acao], fora;
  var tempo = new Promise(function (ok, no) { fora = setTimeout(function () { no(1); if (c) c.abort(); }, le ? window.FOLHA_LIMITE || 20000 : 60000); });
  var ida = fetch(API, { method: 'POST', body: JSON.stringify(o), signal: c ? c.signal : undefined }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) { try { return JSON.parse(t); } catch (e) { throw new Error('O servidor não respondeu como esperado. Tente de novo; se continuar, avise o RH.'); } });
  var t0 = Date.now(); return Promise.race([ida, tempo]).then(function (j) { clearTimeout(fora); if (j.ms != null) { TEMPOS.push([Date.now() - t0, j.ms]); TEMPOS = TEMPOS.slice(-20); } return j; }, function (e) {
    clearTimeout(fora);
    if (e === 1 && le && !vez2) { var b = $('#fLogin .b'); if (b && b.disabled) b.textContent = 'Ainda entrando…'; return pede(o, 1); }
    if (e === 1) { e = new Error(le ? 'O servidor demorou demais para responder. Tente de novo.' : 'O servidor demorou demais. Confira se foi salvo antes de tentar de novo.'); e.rede = 1; throw e; }
    if (!e || !e.message || e instanceof TypeError) { e = new Error('Sem conexão agora. Tente de novo.'); e.rede = 1; } throw e;
  });
}
/* de onde a pessoa entrou, para o RH reconhecer um acesso estranho */
function onde() { var u = navigator.userAgent; return (/Edg/.test(u) ? 'Edge' : /OPR/.test(u) ? 'Opera' : /Firefox/.test(u) ? 'Firefox' : /Chrome|CriOS/.test(u) ? 'Chrome' : /Safari/.test(u) ? 'Safari' : 'Navegador') + (/Android/.test(u) ? ' no Android' : /iPhone|iPad/.test(u) ? ' no iPhone' : /Windows/.test(u) ? ' no Windows' : /Mac/.test(u) ? ' no Mac' : ''); }
function passes(u, v) { var m = {}; try { m = JSON.parse(localStorage.getItem('mf-folha-p') || '{}'); if (v) { m[u] = v; localStorage.setItem('mf-folha-p', JSON.stringify(m)); } } catch (e) {} return m[u] || ''; }
/* ---------- sigilo ----------
   Página nenhuma consegue proibir print ou foto. O que dá: cobrir os dados quando a janela perde o foco, não imprimir nem copiar,
   sair sozinho e marcar a tela com o usuário e a hora, para saber de onde saiu. */
var usou = Date.now(), PARADO = window.FOLHA_PARADO || 15 * 6e4, marcada = '';
function cobre(v) { document.documentElement.classList.toggle('coberto', !!(v && S)); }
function selo() {
  var t = S ? (S.nome || (S.papel === 'rh' ? 'RH' : 'Loja')) + '  ' + new Date().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '') : ''; if (t === marcada) return; marcada = t;
  document.documentElement.style.setProperty('--selo', t ? 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="330" height="190"><text x="165" y="100" text-anchor="middle" transform="rotate(-24 165 95)" font-family="sans-serif" font-size="15" fill="#7d9486" fill-opacity=".2">' + esc(t) + '</text></svg>').replace(/'/g, '%27') + '")' : 'none');
}
function sai(t) { if (S) api({ acao: 'sair' }).catch(function () {}); vez++; livre(); esquece(); poe(null); X = null; tela = ''; vendo = perdeu = false; aba = 'conferir'; novas = []; if (D.open) D.close(); D.textContent = ''; cobre(0); pinta(); if (t) avisa(t, 9000); }
setInterval(function () {
  selo(); if (!S || fila.length) return; var q = Date.now() - usou;
  if (q > PARADO) sai('Saímos por segurança, porque a tela ficou parada.'); else if (q > PARADO - 6e4 && PARADO > 6e4) avisa('A tela está parada e vai sair em instantes. Toque para continuar.', 6000);
}, window.FOLHA_PARADO ? 300 : 5000);
['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach(function (n) { addEventListener(n, function () { usou = Date.now(); }, { passive: true, capture: true }); });
addEventListener('blur', function () { var a = document.activeElement; if (a && a.matches && a.matches('select,[type=date],[type=time],[type=month],[type=file]')) { setTimeout(function () { if (document.hidden) cobre(1); }, 400); return; } cobre(1); }); addEventListener('focus', function () { cobre(0); });
document.addEventListener('visibilitychange', function () { cobre(document.hidden); });
addEventListener('pointerdown', function () { cobre(0); }, true);
function campo(e) { return e.target.closest && e.target.closest('input,textarea,.senha,.cod'); }
['copy', 'cut', 'contextmenu', 'dragstart'].forEach(function (n) { document.addEventListener(n, function (e) { if (S && !campo(e)) e.preventDefault(); }); });
function print1(e) {
  if (!S) return; var k = String(e.key).toLowerCase();
  if ((e.ctrlKey || e.metaKey) && (k === 'p' || k === 's')) { e.preventDefault(); avisa('Imprimir e salvar a página estão desligados. Use os botões de baixar.', 5000); }
  if (k === 'printscreen' || e.metaKey && e.shiftKey) { cobre(1); if (k === 'printscreen' && navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(' ').catch(function () {}); setTimeout(function () { if (document.hasFocus()) cobre(0); }, 2500); }
}
addEventListener('keydown', print1, true); addEventListener('keyup', print1, true);
function api(o) {
  if (S) o.s = S.s;
  var p = window.FOLHA_TESTE ? window.FOLHA_TESTE(o) : !API ? Promise.reject(new Error('O endereço do servidor ainda não foi configurado.')) :
    pede(o);
  return p.then(function (j) {
    if (j.ok) return j;
    if (j.erro === 'sessao') { poe(null); X = null; D.close(); pinta(); throw new Error('Entre de novo para continuar.'); }
    throw new Error(j.erro);
  });
}
/* Resposta na hora: a mudança aparece na tela e vai para uma fila, que salva um pedido por vez.
   base = o que o servidor confirmou; X = base com o que ainda está na fila. Se o servidor recusar, a mudança sai da tela e a pessoa é avisada. */
var base = null, fila = [], salvando = false, falhou = false, esperas = [], pend = 0, dedo = false;
function copiaX(x) { return JSON.parse(JSON.stringify(x)); }
function marca() { document.body.classList.toggle('salvando', !!fila.length); }
function completa(o) {
  if (X && !('periodo' in o)) o.periodo = X.loja ? X.periodo && X.periodo.id : X.periodo;
  if (peloRH() && o.acao.indexOf('loja_') === 0) o.loja = X.loja;
  return o;
}
function naHora(o, aplica, depois, q) {
  if (preso) return; completa(o);
  if (!fila.length) { base = X; X = copiaX(base); }
  var op = { o: o, aplica: aplica, volta: null, q: q };
  /* guarda a janela preenchida, para devolver se não salvar */
  if (D.open) { var caixa = document.createDocumentFragment(), fn = salvar; while (D.firstChild) caixa.appendChild(D.firstChild); D.close(); op.volta = function () { D.textContent = ''; D.appendChild(caixa); salvar = fn; D.showModal(); }; }
  fila.push(op); aplica(X); marca(); if (q) celulas(); else { ANIMA = 1; pinta(); carimba(o.op === 'barrar' ? 'nao' : o.acao === 'loja_excluir' ? 'sai' : 'ok'); } if (depois) depois(); roda(); return op;
}
function roda() {
  if (salvando || !fila.length) return; salvando = true;
  var v = vez, op = fila[0];
  /* células digitadas em seguida vão num pedido só */
  while (op.q && fila[1] && fila[1].q && fila[1].o.acao === op.o.acao && fila[1].o.periodo === op.o.periodo) (function (a, b) { op.o.linhas = op.o.linhas.concat(b.o.linhas); op.aplica = function (x) { a(x); b.aplica(x); }; })(op.aplica, fila.splice(1, 1)[0]);
  api(op.o).then(function (j) { if (v !== vez) return; base = j; base.t0 = Date.now(); passou(op); }, function (e) {
    if (v !== vez) return; if (!S || !X) return esquece();
    /* sem resposta não dá para saber se salvou: pergunta ao servidor antes de tirar da tela */
    var foi = false;
    return (e.rede ? api({ acao: S.papel === 'rh' && !peloRH() ? 'rh_dados' : 'loja_dados', periodo: op.o.periodo, loja: op.o.loja }).then(function (j) { if (v !== vez) return; var o = op.o, conta = function (x) { return x.lancs.filter(function (l) { return l.tipo === o.tipo && l.nome === o.nome; }).length; }; foi = !o.id && o.nome && (o.dados || o.lista) && conta(j) > conta(base); base = j; base.t0 = Date.now(); }, function () {}) : Promise.resolve()).then(function () { if (v !== vez || !S || !X) return; if (foi) passou(op); else recusou(op, e); });
  }).then(function () { if (v !== vez || !fila.length && !esperas.length) return; roda(); if (!fila.length) { var es = esperas, f = falhou; esperas = []; falhou = false; es.forEach(function (p) { if (f) p.no(new Error()); else p.ok(); }); } });
}
function recusou(op, e) {
    falhou = true; ANIMA = 2;
    if (/^O prazo terminou/.test(e.message) && daLoja()) { passou(op, 1); avisa('Não foi salvo. O prazo terminou.', 8000); perdeu = true; return vigia(1); }
    passou(op, 1); treme(A);
    if (op.volta && !D.open) { op.volta(); treme(D); var x = $('.erro', D); if (x) { x.textContent = 'Não foi salvo. ' + e.message; x.scrollIntoView({ block: 'nearest' }); return; } }
    avisa('Não foi salvo. ' + e.message, 8000);
}
function passou(op, recusado) { salvando = false; fila.shift(); marca(); X = copiaX(base); fila.forEach(function (f) { f.aplica(X); }); if (op.q && !recusado) celulas(); else repinta(); }
function esquece() { var es = esperas; fila = []; salvando = false; falhou = false; esperas = []; marca(); es.forEach(function (p) { p.no(new Error()); }); }
function esvazia() { return fila.length ? new Promise(function (ok, no) { esperas.push({ ok: ok, no: no }); }) : Promise.resolve(); }
/* redesenha sem atrapalhar quem está no meio de um toque ou de um formulário */
function repinta() {
  /* com uma janela aberta, a tela de trás espera: redesenhar ali atrapalha quem está preenchendo */
  if (D.open) { repinta.deve = true; return; } if (dedo) { setTimeout(repinta, 60); return; } if (!X) return;
  /* a confirmação do servidor não corta a animação no meio */
  if (!ANIMA && Date.now() - mostraMudanca.em < 750) { clearTimeout(repinta.t); repinta.t = setTimeout(repinta, 250); return; } repinta.deve = false;
  var foco = document.activeElement, ant = $$('form', E).map(function (f) { return $$('input', f).map(function (i) { return { v: i.value, c: i.checked, m: i.checked !== i.defaultChecked || i.value !== i.defaultValue, f: i === foco, s: i === foco && i.type === 'text' ? [i.selectionStart, i.selectionEnd] : null }; }); }), ab = $$('details', E).map(function (d) { return d.open; });
  pinta();
  $$('form', E).forEach(function (f, a) { $$('input', f).forEach(function (i, b) { var x = ant[a] && ant[a][b]; if (!x) return; if (x.m) { if (i.type === 'checkbox') i.checked = x.c; else i.value = x.v; } if (x.f) { i.focus({ preventScroll: true }); if (x.s) i.setSelectionRange(x.s[0], x.s[1]); } }); });
  $$('details', E).forEach(function (d, i) { if (ab[i]) d.open = true; }); quantos();
}
document.addEventListener('pointerdown', function (e) { dedo = !(e.target.matches && e.target.matches('select,option,[type=date],[type=time],[type=month]')); }, true);
D.addEventListener('close', function () { if (repinta.deve) setTimeout(repinta, 0); });
['pointerup', 'pointercancel'].forEach(function (n) { document.addEventListener(n, function () { setTimeout(function () { dedo = false; }, 30); }, true); });
addEventListener('beforeunload', function (e) { if (fila.length) { e.preventDefault(); e.returnValue = ''; } });
/* o que cada toque muda na tela antes de o servidor confirmar */
function poeLanc(o) {
  var id = '~' + ++pend;
  return function (x) {
    var ls = x.lancs, j = o.loja || x.loja, l = ls.filter(function (y) { return y.loja === j && y.tipo === o.tipo && (o.id ? y.id === o.id : o.tipo === 'feriado' ? y.dados.data === o.dados.data : o.tipo === 'vale' && y.nome === o.nome); })[0];
    if (!l) { l = { id: id, loja: j, tipo: o.tipo, status: 'ok', original: null, motivo: '' }; ls.push(l); }
    if (l.status === 'barrado') { l.status = 'ok'; l.original = null; }
    l.nome = o.nome || ''; l.dados = o.dados; l.pend = true;
    if (o.tipo === 'vale') x.vale.forEach(function (v) { if (v.nome === o.nome && (!v.loja || v.loja === j)) { v.recebe = o.dados.recebe; v.motivo = o.dados.motivo; v.id = l.id; } });
    if (!x.feitos || o.tipo === 'vale') return;
    if (x.envio.nada) delete x.envio.nada[o.tipo];
    x.feitos[o.tipo] = o.tipo !== 'feriado' || x.periodo.feriados.every(function (f) { return ls.some(function (y) { return y.tipo === 'feriado' && y.dados.data === f.data; }); });
  };
}
function salvaLanc(o, depois) { return naHora(o, poeLanc(completa(o)), depois); }
function aprova(ids) { var m = {}; ids.forEach(function (i) { m[i] = 1; }); naHora({ acao: 'rh_aprovar', ids: ids }, function (x) { x.lancs.forEach(function (l) { if (m[l.id] && l.status === 'ok') { l.status = 'aprovado'; l.pend = true; } }); }, function () { avisa(ids.length > 1 ? pl(ids.length, 'aprovado', 'aprovados') : 'Aprovado'); }); }
function trataLanc(o, dito) {
  naHora(o, function (x) {
    var l = x.lancs.filter(function (y) { return y.id === o.id; })[0]; if (!l) return; l.pend = true;
    if (o.op === 'barrar') { l.status = 'barrado'; l.motivo = o.motivo; }
    else if (o.op === 'editar') { if (!l.original) l.original = { nome: l.nome, dados: l.dados }; l.nome = o.nome; l.dados = o.dados; l.status = 'editado'; l.motivo = o.motivo; }
    else { if (l.original) { l.nome = l.original.nome; l.dados = l.original.dados; } l.original = null; l.status = 'ok'; l.motivo = ''; }
  }, function () { avisa(dito); });
}
/* para o que precisa da resposta antes de seguir (enviar, trocar de período, senhas): um pedido por vez, depois da fila */
function manda(o, ok) {
  if (preso) return; preso = true; document.body.classList.add('ocupado');
  var v = vez; /* se trocou de usuário no meio, a resposta antiga é ignorada */
  completa(o);
  return esvazia().then(function () { return api(o); }).then(function (j) { if (v !== vez) return; X = j; D.close(); pinta(); if (typeof ok === 'function') ok(j); else if (ok) { avisa(ok); carimba('ok'); } })
    .catch(function (e) { if (v !== vez || !e.message) return; var x = D.open && $('.erro', D); if (x) { x.textContent = e.message; x.scrollIntoView({ block: 'nearest' }); treme(D); } else if ($('#lErro')) $('#lErro').textContent = e.message; else if (!X) falha(e.message); else avisa(e.message); })
    .then(function () { if (v === vez) livre(); });
}
/* o RH respondendo por uma loja que é dele (Matriz): a tela é a da loja, a entrada é a do RH */
function peloRH() { return !!(S && S.papel === 'rh' && X && X.loja); }
function doRHmesmo(id) { return (X.lojas || []).some(function (l) { return l.id === id && l.rh; }); }
function livre() { preso = false; document.body.classList.remove('ocupado'); }
function avisa(t, ms) { A.textContent = t; A.hidden = false; clearTimeout(avisa.t); avisa.t = setTimeout(function () { A.hidden = true; }, ms || 3000); }
function falha(t) { E.innerHTML = '<div class="vazio" style="padding-top:20dvh"><b>Não consegui abrir</b><p>' + esc(t) + '</p><p><button class="b cheio" data-a="abre" style="margin-top:14px">Tentar de novo</button></p></div>'; }
function abre() { E.innerHTML = '<p class="vazio" style="padding-top:20dvh">Carregando…</p>'; manda({ acao: S.papel === 'rh' ? 'rh_dados' : 'loja_dados', periodo: '' }); }

/* ---------- abertura ---------- */
/* Uma cortina com uma coluna por dia. Sem nome: logos e título, uma vez por aba. Com nome: cumprimento depois do login.
   Fica fechada até os dados chegarem, no máximo 8 s; toque ou tecla abre antes. */
function abertura(nome) {
  var velha = $('.abre'); if (velha) velha.fim();
  if (CALMO) return;
  var n = innerWidth < 640 ? 15 : 30, d = document.createElement('div'), ini = 0, saiu = false, h = new Date().getHours();
  d.className = 'abre' + (nome ? ' oi' : ''); d.setAttribute('aria-hidden', 'true'); d.style.setProperty('--n', n);
  d.innerHTML = Array(n + 1).join('x').split('').map(function (x, i) { return '<div class="col" style="--i:' + i + ';--h:' + (i % 7 > 4 ? 7 : Math.round(20 + 34 * Math.abs(Math.sin(i * .55 + 1)) + 26 * Math.abs(Math.sin(i * 1.7)))) + '"><i></i></div>'; }).join('') +
    '<div class="meio">' + (nome ? '<p><span>' + (h < 5 || h > 17 ? 'Boa noite' : h < 12 ? 'Bom dia' : 'Boa tarde') + ',</span></p><strong><span>' + esc(nome) + '</span></strong>' : marcas() + '<strong><span>Fechamento</span></strong><strong><span>da folha</span></strong>') + '</div>';
  document.body.appendChild(d); document.body.classList.add('abrindo');
  function tira() { document.body.classList.remove('abrindo'); d.remove(); removeEventListener('keydown', abreJa); }
  function abreJa() { if (saiu) return; saiu = true; d.classList.add('vai'); document.body.classList.remove('abrindo'); setTimeout(tira, 720); }
  function olha() { if (saiu || !d.isConnected) return; var t = Date.now() - ini; if (t > 8000 || t > (nome ? 600 : 1600) && (!S || X || !preso)) abreJa(); else setTimeout(olha, 80); }
  function toca() { if (ini) return; ini = Date.now(); d.classList.add('toca'); olha(); }
  d.fim = function () { saiu = true; tira(); };
  d.addEventListener('click', abreJa); addEventListener('keydown', abreJa);
  /* espera os logos carregarem para não aparecerem pela metade */
  Promise.all($$('img', d).map(function (i) { return i.decode().catch(function () {}); })).then(toca); setTimeout(toca, 900);
}
/* ---------- entrada ---------- */
function marcas() {
  return '<div class="marcas">' + [['minasfrutt', 'Hortifruti Minas Frutt', 634, 548], ['carinho', 'Hortifruti Carinho da Terra', 628, 532], ['abc', 'ABC San Marino', 567, 85]].map(function (m) { return '<img class="m-' + m[0] + '" src="' + E.dataset.img + 'logo-' + m[0] + '.svg" alt="' + m[1] + '" width="' + m[2] + '" height="' + m[3] + '">'; }).join('') + '</div>';
}
function login() {
  E.innerHTML = '<main class="login"><div class="onda" aria-hidden="true">' + Array(31).join('x').split('').map(function (x, i) { return '<i style="--i:' + i + ';--h:' + Math.round(26 + 34 * Math.abs(Math.sin(i * .55)) + 30 * Math.abs(Math.sin(i * 1.7 + 1))) + '%"></i>'; }).join('') + '</div>' + marcas() + '<h1>Fechamento<br>da folha</h1>' +
    '<div class="cartao"><form id="fLogin"><label>Usuário<input id="lU" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="60" required></label><label>Senha<input id="lS" type="password" autocomplete="current-password" maxlength="100" required></label><label id="lC" hidden>Código do aplicativo no celular<input id="lN" inputmode="numeric" autocomplete="one-time-code" maxlength="7"></label><p class="erro" id="lErro" role="alert"></p><button class="b cheio">Entrar</button></form><p class="mute">Esqueceu a senha? Peça uma nova ao RH.</p></div></main>';
}
/* as animações de entrada só tocam quando a tela muda; salvar algo na mesma tela não repete */
var CALMO = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---------- animações das ações ----------
   Só mexem no que mudou e nunca seguram o toque: a tela já está pronta quando elas começam. */
var ANIMA = 0;
function chaveL(l) { var d = l.dados; return [l.loja || '', l.tipo, l.nome, d.data || d.inicio || d.item || d.texto || ''].join('|'); }
function lid(l) { return ' data-lid="' + esc(chaveL(l)) + '" data-st="' + l.status + '"'; }
function fotografa() { var m = {}; if (ANIMA && !CALMO) $$('[data-lid]', E).forEach(function (e) { m[e.dataset.lid] = { st: e.dataset.st, r: e.getBoundingClientRect(), h: e.tagName === 'TR' ? '<b>' + esc(e.cells[1].textContent) + '</b> ' + esc(e.cells[3].textContent) : e.innerHTML }; }); return m; }
function mostraMudanca(m, tipo) {
  var i = 0, vivos = {}; if (CALMO) return; mostraMudanca.em = Date.now();
  $$('[data-lid]', E).forEach(function (e) { var k = e.dataset.lid, a = m[k], c; vivos[k] = 1; c = !a ? 'chegou' : a.st !== e.dataset.st ? 'v-' + e.dataset.st : ''; if (!c) return; e.style.setProperty('--d', Math.min(i++, 14) * 28 + 'ms'); e.classList.add(c); });
  Object.keys(m).forEach(function (k) {
    var a = m[k]; if (vivos[k] || a.r.bottom < 0 || a.r.top > innerHeight) return; var f = document.createElement('div'); f.className = 'fant' + (tipo === 2 ? ' mal' : ''); f.setAttribute('aria-hidden', 'true'); f.innerHTML = a.h;
    f.style.cssText = 'left:' + a.r.left + 'px;top:' + a.r.top + 'px;width:' + a.r.width + 'px;height:' + a.r.height + 'px'; document.body.appendChild(f); setTimeout(function () { f.remove(); }, 480);
  });
}
function carimba(t) {
  if (CALMO) return; var v = $('.carimbo'); if (v) v.remove(); var c = document.createElement('div'); c.className = 'carimbo ' + t; c.setAttribute('aria-hidden', 'true');
  c.innerHTML = '<svg viewBox="0 0 60 60" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="30" cy="30" r="27"/><path pathLength="1" d="' + (t === 'ok' ? 'M18 31l8.5 8.5L43 22' : t === 'nao' ? 'M20 20l20 20M40 20L20 40' : 'M19 30h22') + '"/></svg>'; document.body.appendChild(c); setTimeout(function () { c.remove(); }, 900);
}
function treme(e) { if (CALMO || !e.animate) return; e.animate([0, -9, 8, -6, 4, 0].map(function (x) { return { translate: x + 'px 0' }; }), { duration: 340, easing: 'ease-out' }); }
function pinta() {
  var foto = fotografa(), an = ANIMA; ANIMA = 0; desenha(); if (an) mostraMudanca(foto, an);
}
function desenha() {
  var y = scrollY, k = (S ? S.papel : '') + (peloRH() ? X.loja : '') + tela + '/' + aba + (X ? fechado() && !vendo ? 'F' : '' : '?'), outra = pinta.k !== k;
  var i0 = ORDEM.indexOf(pinta.t || ''), i1 = ORDEM.indexOf(tela);
  E.className = !outra ? '' : i1 < i0 ? 'entra volta' : 'entra'; pinta.k = k; pinta.t = tela;
  selo(); if (!S) return login(); if (!X) return abre(); if (X.t0 == null) X.t0 = Date.now();
  if (S.papel === 'rh' && !X.loja) pintaRH(); else pintaLoja();
  var on = $('.abas [aria-pressed=true]');
  if (on) { on.parentNode.scrollLeft = on.offsetLeft - (on.parentNode.clientWidth - on.offsetWidth) / 2; var x = on.offsetLeft, p = $('.pino', on), de = pinta.x; if (de != null && de !== x && !CALMO && p.animate) p.animate([{ transform: 'translateX(' + (de - x) + 'px)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.9,.25,1)' }); pinta.x = x; }
  relogio(); faixa(); scrollTo(0, outra ? 0 : y);
}
/* quanto falta para o prazo, contado pelo relógio do servidor */
function relogio() {
  var r = $('#resta'); if (!r || !X) return;
  var m = Math.floor(ateQuando(r.dataset.p) / 6e4), h = Math.floor(m / 60);
  r.innerHTML = m < 0 ? 'Encerrado' : h >= 72 ? Math.floor(h / 24) + '<small>dias</small>' : h ? h + '<small>h</small> ' + ('0' + m % 60).slice(-2) + '<small>min</small>' : m + '<small>min</small>';
  r.className = m < 60 ? 'corre ja' : m < 1440 ? 'corre' : '';
}
setInterval(function () { relogio(); faixa(); vigia(); }, 5000);
/* ---------- prazo ----------
   Perto do fim: aviso animado ao entrar e faixa dentro dos itens. No fim: a tela da loja vira o aviso de prazo encerrado, que fica até o RH reabrir.
   Quem decide se encerrou é o servidor; a página só pergunta na hora certa. */
var vendo = false, perguntou = 0, perdeu = false;
function ateQuando(p) { return Date.parse(p + ':00Z') - Date.parse(X.agora + ':00Z') - (Date.now() - (X.t0 || Date.now())); }
function daLoja() { return !!(S && X && S.papel !== 'rh' && X.periodo); }
function prazoDela() { var a = X.envio.reabertoAte; return a && a > X.periodo.prazo ? a : X.periodo.prazo; }
function fechado() { return daLoja() && !X.aberto; }
function vigia(ja) {
  if (!daLoja() || !X.aberto || fila.length || preso || !ja && (ateQuando(prazoDela()) > 0 || Date.now() - perguntou < 15000)) return;
  var v = vez; perguntou = Date.now();
  api({ acao: 'loja_dados', periodo: X.periodo.id }).then(function (j) { if (v !== vez || fila.length || preso || !X) return; j.t0 = Date.now(); if (j.aberto) { X = j; return; } encerra(j); },
    function () { /* sem internet: um minuto depois do prazo trava assim mesmo */ if (v === vez && daLoja() && !fila.length && ateQuando(prazoDela()) < -6e4) { var j = copiaX(X); j.t0 = X.t0; j.aberto = false; encerra(j); } });
}
function encerra(j) { perdeu = perdeu || D.open && !!$('#fDlg', D); X = j; tela = ''; vendo = false; repinta.deve = false; if (D.open) D.close(); D.textContent = ''; pinta(); }
function cadeado() { return '<svg class="cad" viewBox="0 0 100 116" fill="none" aria-hidden="true"><path class="arco" d="M27 78V34a23 23 0 0 1 46 0v44"/><rect x="12" y="52" width="76" height="58" rx="15"/><path class="furo" d="M50 75v13"/></svg>'; }
function pintaFechado() {
  var P = X.periodo, foi = X.envio.status === 'enviado', falta = ORDEM.filter(function (t) { return !X.feitos[t]; }), fim = P.status !== 'aberto'; pintaFechado.em = Date.now();
  E.innerHTML = '<main class="fechou"><div class="grade2" aria-hidden="true">' + Array(17).join('x').split('').map(function (x, i) { return '<i style="--i:' + i + '"></i>'; }).join('') + '</div><div class="dentro">' + marcas() + cadeado() + '<h1 role="alert">' + (fim ? 'Período encerrado' : 'Prazo encerrado') + '</h1><p>' + (fim ? 'O RH encerrou a folha de ' + mes(P.id).toLowerCase() + '.' : 'O prazo para lançar terminou em ' + hora(prazoDela()) + '.') + ' Nada mais pode ser mudado.</p>' +
    '<div class="sit' + (foi ? ' bom' : '') + '"><b>' + (foi ? 'O RH recebeu o fechamento' : 'O fechamento não foi enviado') + '</b><span>' + (foi ? 'Enviado em ' + hora(X.envio.enviadoEm) + '.' : falta.length ? 'Sem resposta: ' + falta.map(function (t) { return CURTO[t]; }).join(', ') + '.' : 'Tudo foi respondido, mas faltou enviar.') + '</span></div>' +
    (perdeu ? '<p>O que você estava preenchendo não foi salvo.</p>' : '') + '<p class="mes2">' + esc(X.nome) + ', folha de ' + mes(P.id).toLowerCase() + '. Ponto de ' + br(P.inicio) + ' a ' + br(P.fim) + '.</p><p>Se precisar corrigir algo, fale com o RH.</p>' +
    '<button class="b" data-a="espia">Ver o que foi informado</button><div class="ac"><button class="link" data-a="reviu">O RH reabriu? Atualizar</button><button class="link" data-a="sair">Sair</button></div></div></main>'; perdeu = false; avisos();
}
function tempo(ms) { var m = Math.max(0, Math.ceil(ms / 6e4)), h = Math.floor(m / 60); return h ? h + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : '') : m + ' min'; }
/* faixa: dentro dos itens nas últimas 24 horas, e na consulta depois do prazo */
function faixa() {
  var f = $('.faixa', E), t = '', n = '';
  if (fechado() && vendo) { n = 'fim'; t = 'Prazo encerrado. Aqui você só consulta.'; }
  else if (daLoja() && X.aberto && tela && X.envio.status !== 'enviado') { var ms = ateQuando(prazoDela()); if (ms < 864e5) { n = ms < 9e5 ? 'n1' : ms < 36e5 ? 'n2' : 'n3'; t = ms <= 0 ? 'O prazo está terminando agora' : 'O prazo termina em ' + tempo(ms); } }
  if (!t) { if (f) f.remove(); faixa.n = ''; return; }
  if (!f) { E.insertAdjacentHTML('afterbegin', '<div class="faixa" role="status"><span></span>' + (n === 'fim' ? '<button class="link" data-a="lacre">Voltar ao aviso</button>' : '') + '</div>'); f = $('.faixa', E); }
  var s = $('span', f); if (s.textContent !== t) s.textContent = t; f.classList.remove('n1', 'n2', 'n3', 'fim'); f.classList.add(n);
  if (faixa.n !== n) { f.classList.remove('veio'); void f.offsetWidth; f.classList.add('veio'); faixa.n = n; }
}
/* um aviso por vez: primeiro o que o RH recusou, depois o prazo */
function avisos() { if (!daLoja() || tela || D.open || fila.length) return; if (!recusas()) chegando(); }
function chegando() {
  if (!X.aberto || X.envio.status === 'enviado') return; var p = prazoDela(), ms = ateQuando(p), hoje = new Date(Date.parse(X.agora + ':00Z') + Date.now() - X.t0).toISOString().slice(0, 10);
  var d = Math.round((Date.parse(p.slice(0, 10)) - Date.parse(hoje)) / 864e5); if (ms <= 0 || d > 3) return;
  var k = 'p|' + X.loja + '|' + p + '|' + (ms < 36e5 ? 'h' : d); if (vistas().indexOf(k) >= 0) return;
  if ($('.abre')) { clearTimeout(avisos.t); avisos.t = setTimeout(avisos, 120); return; }
  vistas([k]); salvar = null; var P = X.periodo, falta = ORDEM.filter(function (t) { return !X.feitos[t]; }), h = p.slice(11), num = ms < 36e5 ? Math.ceil(ms / 6e4) : d > 0 ? d : Math.floor(ms / 36e5), un = ms < 36e5 ? 'min' : d > 0 ? d > 1 ? 'dias' : 'dia' : 'h';
  D.innerHTML = '<div class="chega' + (d < 1 ? ' ja' : '') + '" style="--r:' + (ms < 36e5 ? num / 60 : d > 0 ? d / 4 : num / 24).toFixed(3) + '"><div class="rtopo"><div class="anel" aria-hidden="true"><svg viewBox="0 0 80 80" fill="none"><circle cx="40" cy="40" r="35"/><circle class="vai" cx="40" cy="40" r="35" pathLength="1" transform="rotate(-90 40 40)"/></svg><b>' + num + '<small>' + un + '</small></b></div><h2 tabindex="-1" autofocus>' +
    (ms < 36e5 ? pl(num, 'minuto', 'minutos') + ' para o prazo terminar' : d < 1 ? 'O prazo termina hoje, às ' + h : d < 2 ? 'O prazo termina amanhã, às ' + h : 'Faltam ' + d + ' dias para o prazo') + '</h2></div>' +
    '<div class="nota2"><b>Folha de ' + mes(P.id).toLowerCase() + '</b><span>Ponto de ' + brA(P.inicio) + ' a ' + brA(P.fim) + '</span><span>Responda até ' + semana(p.slice(0, 10)) + ', ' + hora(p) + '. Depois ninguém da loja consegue mexer.</span></div>' +
    (falta.length ? '<div><b>' + (falta.length > 1 ? 'Faltam ' + falta.length + ' itens' : 'Falta 1 item') + '</b><ul class="chips">' + falta.map(function (t, i) { return '<li style="--i:' + i + '">' + CURTO[t] + '</li>'; }).join('') + '</ul></div>' : '<p><b>Tudo respondido.</b> Falta tocar em Enviar ao RH.</p>') + '<button class="b cheio" data-a="fecha">Entendi</button></div>';
  D.showModal();
}
D.addEventListener('close', function () { setTimeout(avisos, 60); });
/* a régua do período: um traço por dia, que cresce com as ausências daquele dia */
function regua(P, conta) {
  var h = '', max = 3, tf = 0, ta = 0, d, n = 0, fe = {};
  (P.feriados || []).forEach(function (f) { fe[f.data] = f.nome; });
  for (d in conta) max = Math.max(max, conta[d][0] + conta[d][1]);
  for (d = P.inicio; d <= P.fim; d = mais(d, 1)) {
    var c = conta[d] || [0, 0], s = new Date(d + 'T12:00:00Z').getUTCDay(); tf += c[0]; ta += c[1];
    h += '<i style="--i:' + n++ + '" class="' + (s === 0 ? 'dom ' : '') + (fe[d] ? 'fer' : '') + '" title="' + br(d) + ', ' + semana(d) + (fe[d] ? ', ' + esc(fe[d]) : '') + (c[0] ? ', ' + pl(c[0], 'falta', 'faltas') : '') + (c[1] ? ', ' + pl(c[1], 'atestado', 'atestados') : '') + '">' + (c[1] ? '<b class="at" style="height:' + c[1] / max * 86 + '%"></b>' : '') + (c[0] ? '<b class="fa" style="height:' + c[0] / max * 86 + '%"></b>' : '') + '<u></u></i>';
  }
  return '<figure class="regua"><div role="img" aria-label="Ausências por dia no período: ' + pl(tf, 'dia', 'dias') + ' de falta e ' + pl(ta, 'dia', 'dias') + ' de atestado">' + h + '</div><figcaption><span>' + br(P.inicio) + '</span><span class="leg"><span class="fa">' + pl(tf, 'dia', 'dias') + ' de falta</span><span class="at">' + pl(ta, 'dia', 'dias') + ' de atestado</span></span><span>' + br(P.fim) + '</span></figcaption></figure>';
}
function trilha(atual) { return '<div class="trilha" aria-hidden="true">' + ORDEM.map(function (t, i) { return '<i style="--i:' + i + '" class="' + (X.feitos[t] ? 'f ' : '') + (t === atual ? 'on' : '') + '"></i>'; }).join('') + '</div>'; }
function festeja() { if (CALMO) return; var d = document.createElement('div'); d.className = 'enviou'; d.innerHTML = '<svg viewBox="0 0 100 100" width="150" height="150" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="50" cy="50" r="44" pathLength="1"/><path d="M31 52l13 13 26-29" pathLength="1"/></svg>'; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1700); }

/* ---------- como cada lançamento se lê ---------- */
function resumo(l, d) {
  d = d || l.dados;
  switch (l.tipo) {
    case 'falta': return br(d.data) + (d.dias > 1 ? ' a ' + br(mais(d.data, d.dias - 1)) + ', ' + d.dias + ' dias' : ', ' + semana(d.data)) + (d.justificada ? ', com justificativa' : ', sem justificativa');
    case 'ferias': return brA(d.inicio) + ' a ' + brA(mais(d.inicio, d.dias - 1)) + ', ' + pl(d.dias, 'dia', 'dias');
    case 'rescisao': return brA(d.data) + ', ' + d.motivo.toLowerCase() + (d.aviso === 'Não se aplica' ? '' : ', aviso ' + d.aviso.toLowerCase());
    case 'atestado': return 'A partir de ' + br(d.inicio) + ', ' + pl(d.dias, 'dia', 'dias');
    case 'feriado': return d.nomes.length ? pl(d.nomes.length, 'pessoa trabalhou', 'pessoas trabalharam') + ': ' + d.nomes.map(nm).join(', ') : 'Ninguém trabalhou';
    case 'valor': return d.item + ', ' + brl(d.valor) + (d.fixo ? ', fixo todo mês' : ', só neste mês') + (d.aprovou ? '. Aprovado por ' + d.aprovou : '. Sem aprovação informada');
    case 'vale': return (d.recebe ? 'Deve receber' : 'Não deve receber') + ': ' + d.motivo;
    default: return d.texto;
  }
}
function titulo(l, fer) { if (l.tipo === 'feriado') { var f = (fer || []).filter(function (x) { return x.data === l.dados.data; })[0]; return (f ? f.nome + ', ' : '') + br(l.dados.data); } return l.nome ? nm(l.nome) : 'Loja toda'; }
function doRH(l) {
  if (l.status === 'ok') return l.motivo ? '<div class="rh"><b>' + (S.papel === 'rh' ? 'Corrigido pela loja' : 'Corrigido, esperando o RH') + '</b><br><span class="mute">Recusado antes: ' + esc(l.motivo) + '</span></div>' : ''; if (l.status === 'aprovado') return '<span class="apr">' + ic('M5 12.5l4.5 4.5L19 7') + 'Aprovado pelo RH</span>';
  return '<div class="rh"><b class="' + (l.status === 'barrado' ? 'ruim' : '') + '">' + (l.status === 'barrado' ? 'Recusado pelo RH' : 'Editado pelo RH') + '</b><br>' + esc(l.motivo) + (l.original ? '<br><span class="mute">Antes: ' + (l.original.nome !== l.nome ? esc(nm(l.original.nome)) + ', ' : '') + esc(resumo(l, l.original.dados)) + '</span>' : '') + '</div>';
}

/* ---------- loja ---------- */
function pintaLoja() {
  var P = X.periodo;
  if (!P) { E.innerHTML = capa('', 0) + '<main class="c loja"><div class="vazio"><b>Nenhum fechamento aberto</b><p>Quando o RH abrir o período, ele aparece aqui.</p></div></main>'; return; }
  var n = ORDEM.filter(function (t) { return X.feitos[t]; }).length, enviado = X.envio.status === 'enviado', muda = X.aberto && !enviado, rh = peloRH();
  if (fechado() && !vendo) return pintaFechado();
  if (tela) return pintaPasso(muda);
  var prazo = X.envio.reabertoAte && X.envio.reabertoAte > P.prazo ? X.envio.reabertoAte : P.prazo, falta = ORDEM.filter(function (t) { return !X.feitos[t]; });
  var h = capa(rh ? (enviado ? '<h1>' + esc(X.nome) + ' concluída</h1><p>Em ' + hora(X.envio.enviadoEm) + '.' + (X.aberto ? ' Dá para corrigir enquanto o período estiver aberto.' : '') + '</p>' + (X.aberto ? '<button class="b" data-a="corrigir">Corrigir</button>' : '') :
    X.aberto ? '<h1>' + esc(X.nome) + '</h1><p>Quem responde é o RH. O prazo das lojas não vale aqui: dá para mexer até encerrar o período.</p>' : '<h1>Período encerrado</h1><p>Para mudar algo, reabra o período em Ajustes.</p>') : enviado ? '<h1>Enviado ao RH</h1><p>Recebido em ' + hora(X.envio.enviadoEm) + '.' + (X.aberto ? ' Dá para corrigir até ' + hora(prazo) + '.' : '') + '</p>' + (X.aberto ? '<button class="b" data-a="corrigir">Corrigir</button>' : '') :
    X.aberto ? '<p>Tempo para responder</p><h1 id="resta" data-p="' + prazo + '"></h1><p>Responda até ' + hora(prazo) + '. Depois o período é bloqueado.</p>' : '<h1>Fechamento bloqueado</h1><p>O prazo terminou em ' + hora(prazo) + '. Se faltou algo, fale com o RH.</p>', 1) + '<main class="c loja"><div class="anda"><b>' + n + ' de ' + ORDEM.length + ' itens respondidos</b>' + trilha() + '</div>';
  if (P.aviso && !enviado && !rh) h += '<p class="nota">' + ic('M4 10v4h3l7 4V6l-7 4zM18 9.5a4 4 0 0 1 0 5') + '<span><b>Recado do RH</b>' + esc(P.aviso) + '</span></p>';
  function linhas(ts) { return '<ul class="passos">' + ts.map(function (t, i) {
    var ls = X.lancs.filter(function (l) { return l.tipo === t; }), b = ls.filter(function (l) { return l.status === 'editado'; }).length, rc = ls.filter(function (l) { return l.status === 'barrado'; }).length, s;
    if (t === 'feriado') s = !P.feriados.length ? 'Sem feriado neste período' : X.feitos[t] ? 'Respondido' : P.feriados.map(function (f) { return esc(f.nome) + ', ' + br(f.data); }).join('; ');
    else if (t === 'vale') { var q = X.vale.filter(function (v) { return !v.recebe; }).length; s = q ? pl(q, 'pessoa não recebe', 'pessoas não recebem') : 'Todos recebem'; }
    else s = ls.length ? pl(ls.length, 'lançamento', 'lançamentos') : X.feitos[t] ? 'Nada a informar' : { falta: 'Quem faltou no período', ferias: 'Quem vai sair de férias', rescisao: 'Quem saiu ou vai sair', atestado: 'O que não está no Sólides', valor: 'Quebra de caixa, convênio, ajuda de custo', outro: 'Qualquer outro assunto' }[t];
    if (t === 'valor' && X.folha) { var qf = X.folha.filter(function (x) { return Object.keys(x.dados).length; }).length + ls.length; s = qf ? pl(qf, 'pessoa com valor', 'pessoas com valor') : X.feitos[t] ? 'Nada a informar' : s; b += X.folha.filter(function (x) { return Object.keys(x.rh).some(function (k) { return x.rh[k] !== 1; }); }).length; }
    var nov = X.feitos[t] && antes[t] === false; return '<li style="--i:' + i + '"><button data-a="passo" data-t="' + t + '" class="' + (X.feitos[t] ? 'f' : muda && t === falta[0] ? 'prox' : '') + (nov ? ' novo' : '') + '"><span class="q">' + (X.feitos[t] ? ic('M5 12.5l4.5 4.5L19 7') : IC[t]) + '</span><span><b>' + CURTO[t] + '</b><small>' + s + (rc ? '<br><span class="ruim">O RH recusou ' + rc + '</span>' : '') + (b ? '<br><span class="ruim">O RH mexeu em ' + b + '</span>' : '') + '</small></span>' + SETA + '</button></li>';
  }).join('') + '</ul>'; }
  var feitos = ORDEM.filter(function (t) { return X.feitos[t]; });
  if (falta.length) h += '<h2>' + (muda ? 'Falta responder' : 'Ficou sem resposta') + '</h2>' + linhas(falta);
  if (feitos.length) h += '<h2>' + (enviado ? rh ? 'O que foi informado' : 'O que você informou' : 'Respondido') + '</h2>' + linhas(feitos);
  h += '</main>';
  if (muda) h += '<div class="pe">' + (falta.length ? '<button class="b cheio" data-a="passo" data-t="' + falta[0] + '" id="segue">' + (n ? 'Continuar' : 'Começar') + '</button>' : '<button class="b cheio" data-a="enviar">' + (rh ? 'Concluir' : 'Enviar ao RH') + '</button>') + '</div>';
  E.innerHTML = h; ORDEM.forEach(function (t) { antes[t] = !!X.feitos[t]; }); avisos();
}
/* ---------- aviso de recusa ----------
   Abre no início da loja com o que o RH recusou e o motivo. Volta a cada entrada até a loja tocar em Entendi.
   No aparelho fica só o código do lançamento, nunca nome ou motivo. */
var mostrou = '';
function vistas(v) { var m = []; try { m = JSON.parse(localStorage.getItem('mf-folha-r') || '[]'); if (v) { m = m.concat(v).slice(-300); localStorage.setItem('mf-folha-r', JSON.stringify(m)); } } catch (e) {} return m; }
function chaveR(l) { return l.id + '|' + (l.mudadoEm || ''); }
function recusas() {
  var v = vistas(), L = X.lancs.filter(function (l) { return l.status === 'barrado' && v.indexOf(chaveR(l)) < 0; }), k = S.s + L.map(chaveR).join(); if (!L.length || mostrou === k) return false;
  /* espera a cortina do bom-dia abrir, para a animação ser vista */
  if ($('.abre') || fechado() && !CALMO && Date.now() - pintaFechado.em < 2600) { clearTimeout(avisos.t); avisos.t = setTimeout(avisos, 120); return true; }
  mostrou = k; recusas.L = L.map(chaveR); salvar = null;
  var pode = X.aberto, n = L.length;
  D.innerHTML = '<div class="recusa"><div class="rtopo"><svg viewBox="0 0 60 60" fill="none" stroke-linecap="round" aria-hidden="true"><circle cx="30" cy="30" r="27"/><path pathLength="1" d="M20 20l20 20"/><path pathLength="1" d="M40 20L20 40"/></svg><h2 tabindex="-1" autofocus>O RH recusou ' + pl(n, 'lançamento', 'lançamentos') + '</h2></div><ul>' + L.map(function (l, i) {
    return '<li style="--i:' + Math.min(i, 8) + '"><small>' + esc(CURTO[l.tipo]) + '</small><b>' + esc(titulo(l, X.periodo.feriados)) + '</b><span class="risca"><span>' + esc(resumo(l)) + '</span></span><p><b>Motivo</b>' + esc(l.motivo) + '</p><button class="link" data-a="verRecusa" data-t="' + l.tipo + '">Ver em ' + esc(CURTO[l.tipo]) + '</button></li>'; }).join('') + '</ul><p class="mute">' + (!pode ? 'O prazo já terminou. Se precisar corrigir, fale com o RH.' : !X.corrige ? 'Se precisar corrigir, fale com o RH.' : X.envio.status === 'enviado' ? 'Para corrigir, toque em Corrigir na tela inicial, acerte o lançamento e envie de novo.' : 'Para corrigir, abra o item e toque em Corrigir no lançamento.') + '</p><button class="b cheio" data-a="viRecusa">Entendi</button></div>';
  D.showModal(); return true;
}
var CURTO = { falta: 'Faltas', ferias: 'Férias', rescisao: 'Rescisão', atestado: 'Atestados', feriado: 'Feriado', valor: 'Descontos e pagamentos', vale: 'Vale compras', outro: 'Outros' };
var antes = {};
function capa(corpo, cheia) {
  return '<header class="capa">' + marcas() + '<div class="l1"><div><b>' + esc(X.nome) + '</b><small>' + (X.periodo ? 'Folha de ' + mes(X.periodo.id).toLowerCase() : 'Fechamento da folha') + '</small></div>' + (peloRH() ? '<button data-a="painel">Voltar ao painel</button>' : '<button data-a="sair">Sair</button>') + '</div>' + (cheia ? '<div class="txt">' + corpo + '</div>' + regua(X.periodo, X.porDia) : '') + '</header>';
}
function pintaPasso(muda) {
  var t = tela, ls = X.lancs.filter(function (l) { return l.tipo === t; }), P = X.periodo, h = '<header class="capa passo"><div class="l1"><button class="volta" data-a="volta" aria-label="Voltar para a lista">' + ic('M15 5l-7 7 7 7') + '</button><div><b>' + esc(X.nome) + '</b><small>Item ' + (ORDEM.indexOf(t) + 1) + ' de ' + ORDEM.length + '</small></div></div>' + trilha(t) + '<h1>' + TIPOS[t] + '</h1><p>' + DICA[t] + '</p></header><main class="c loja">';
  if (t === 'valor' && X.folha) h += porItem(muda, ls);
  else if (t === 'feriado') {
    if (!P.feriados.length) h += '<div class="vazio"><b>Sem feriado neste período</b></div>';
    P.feriados.forEach(function (f) {
      var l = ls.filter(function (x) { return x.dados.data === f.data; })[0], on = l ? l.dados.nomes : [], pode = muda && (!l || l.status === 'ok' || volta1(l));
      h += '<form data-f="feriado" data-d="' + f.data + '"><div class="cab"><div><h2>' + esc(f.nome) + '</h2><p class="mute">' + brA(f.data) + ', ' + semana(f.data) + (l ? '. <span class="ok">Salvo</span>' : '') + '</p></div>' + (pode ? '<button type="button" class="link" data-a="todos">Marcar todos</button>' : '') + '</div>' + (l ? doRH(l) : '') + '<div class="marca">' + X.pessoas.map(function (p) {
        return '<label><input type="checkbox" value="' + esc(p.nome) + '"' + (on.indexOf(p.nome) >= 0 ? ' checked' : '') + (pode ? '' : ' disabled') + '><span>' + esc(nm(p.nome)) + '</span></label>'; }).join('') + '</div>' + (pode ? '<div class="gruda"><button class="b cheio">Salvar <span class="quantos"></span></button></div>' : '') + '</form>';
    });
  } else if (t === 'vale') {
    var grupo = function (rec, tit) { var v = X.vale.filter(function (x) { return x.recebe === rec; }); return !v.length ? '' : '<h2>' + tit + ' <span class="mute">' + v.length + '</span></h2><div class="nomes">' + v.map(function (x) {
      var l = ls.filter(function (y) { return y.id === x.id; })[0];
      return '<div class="vl"><div><b>' + esc(nm(x.nome)) + '</b><small>' + [x.id ? (peloRH() ? 'Mudado pelo RH: ' : 'Mudado pela loja: ') + esc(x.motivo) : x.por ? esc(x.por.charAt(0).toUpperCase() + x.por.slice(1)) : '', x.afastado ? 'Está afastado no quadro, o RH confere' : ''].filter(Boolean).join('. ') + '</small></div>' + (l && l.pend ? '<small>Salvando…</small>' : muda && (!l || l.status === 'ok') ? '<button class="link" data-a="' + (x.id ? 'tira' : 'vale') + '" data-id="' + esc(x.id) + '" data-n="' + esc(x.nome) + '" data-r="' + (x.recebe ? '' : 1) + '">' + (x.id ? 'Desfazer' : 'Mudar') + '</button>' : '') + '</div>';
    }).join('') + '</div>'; };
    h += grupo(false, 'Não recebem') + grupo(true, 'Recebem') + ls.filter(function (l) { return l.status === 'editado' || l.status === 'barrado'; }).map(function (l) { return '<div class="lista">' + cartao(l) + '</div>'; }).join('');
    if (muda) h += '<div class="duo">' + (X.feitos.vale ? '<button class="b cheio" data-a="proximo">Próximo item</button>' : '<button class="b cheio" data-a="nada"' + (fila.length ? ' disabled>Atualizando a lista…' : '>Conferi a lista') + '</button>') + '</div>';
  } else {
    h += '<div class="lista">' + (t === 'falta' ? porPessoa(ls, muda) : ls.map(function (l) { return cartao(l, muda); }).join('')) + '</div>';
    if (!ls.length) h += X.feitos[t] ? '<div class="vazio"><b>Nada a informar</b><p>' + (peloRH() ? 'Se surgir algo, é só lançar.' : 'Foi o que você respondeu. Se lembrar de algo, é só lançar.') + '</p></div>' : muda ? '<div class="vazio"><b>' + { falta: 'Alguém faltou?', ferias: 'Alguém sai de férias?', rescisao: 'Alguém saiu ou vai sair?', atestado: 'Ficou algum atestado de fora?', valor: 'Algum valor a mais para pagar?', outro: 'Mais alguma coisa?' }[t] + '</b></div>' : '<div class="vazio"><b>Sem resposta</b><p>Este item não foi respondido no prazo.</p></div>';
    if (t === 'falta' || t === 'atestado') { if (X.solides.length) h += '<details class="mute"><summary>Já estão no Sólides (' + X.solides.length + '), não precisa lançar</summary><ul>' + X.solides.map(function (a) { return '<li>' + esc(nm(a.nome)) + ', ' + br(a.inicio) + ', ' + (a.dias ? pl(a.dias, 'dia', 'dias') : esc(a.horas || 'algumas horas')) + '</li>'; }).join('') + '</ul></details>'; }
    if (muda) h += '<div class="duo"><button class="b' + (ls.length || X.feitos[t] ? '' : ' cheio') + '" data-a="novo">' + (ls.length ? 'Lançar mais' : 'Lançar ' + UM[t]) + '</button>' + (X.feitos[t] ? '<button class="b cheio" data-a="proximo">Próximo item</button>' : '<button class="b" data-a="nada">Nada a informar</button>') + '</div>';
  }
  E.innerHTML = h + '</main>'; quantos();
}
/* faltas: um cartão por colaborador, com os dias dele em ordem */
function porPessoa(ls, muda) {
  var ns = [], g = {}; ls.forEach(function (l) { if (!g[l.nome]) { g[l.nome] = []; ns.push(l.nome); } g[l.nome].push(l); });
  return ns.map(function (n) {
    var L = g[n].sort(function (a, b) { return a.dados.data < b.dados.data ? -1 : 1; }), q = L.reduce(function (s, l) { return l.status === 'barrado' ? s : s + l.dados.dias; }, 0);
    return '<div class="it fal"><b>' + esc(nm(n)) + '<span>' + pl(q, 'dia', 'dias') + '</span></b>' + L.map(function (l) {
      return '<div class="fd s-' + l.status + '"' + lid(l) + '><div><span class="d">' + esc(resumo(l)) + '</span>' + (l.dados.obs ? '<span class="mute">' + esc(l.dados.obs) + '</span>' : '') + doRH(l) + '</div>' + (l.pend ? '<span class="mute">Salvando…</span>' : muda ? acoes(l) : '') + '</div>'; }).join('') +
      (muda ? '<button class="link" data-a="novo" data-n="' + esc(n) + '">Lançar mais dias</button>' : '') + '</div>';
  }).join('');
}
function volta1(l) { return l.status === 'barrado' && !!X.corrige; }
function acoes(l) { return l.status === 'ok' ? '<div class="ac"><button class="link" data-a="edita" data-id="' + l.id + '">Editar</button><button class="link" data-a="tira" data-id="' + l.id + '">Remover</button></div>' : volta1(l) ? '<div class="ac"><button class="link" data-a="edita" data-id="' + l.id + '">Corrigir</button></div>' : ''; }
function cartao(l, muda) { return '<div class="it s-' + l.status + (l.pend ? ' pend' : '') + '"' + lid(l) + '><b>' + esc(titulo(l)) + '</b><span class="d">' + esc(resumo(l)) + '</span>' + (l.dados.obs ? '<span class="mute">' + esc(l.dados.obs) + '</span>' : '') + doRH(l) + (l.pend ? '<span class="mute">Salvando…</span>' : muda ? acoes(l) : '') + '</div>'; }
function proximo() { var i = ORDEM.indexOf(tela), r = ORDEM.slice(i + 1).concat(ORDEM.slice(0, i)).filter(function (t) { return !X.feitos[t]; })[0]; tela = r || ''; pinta(); }

/* ---------- descontos e pagamentos por pessoa ---------- */
var GRUPOS = { d: 'Descontos', p: 'Pagamentos', i: 'Planos do titular', o: 'Outros' };
function campo(id) { return X.campos.filter(function (c) { return c.id === id; })[0]; }
function linhaDe(x, loja, nome) { return x.folha.filter(function (f) { return f.nome === nome && (!f.loja || f.loja === loja); })[0]; }
function numero(v) { v = String(v).replace(/[^\d.,]/g, ''); if (v.indexOf(',') >= 0) v = v.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, ''); return Number(v); }
function mostra(c, v) { return v == null ? '' : c.t === 'r$' ? Number(v).toFixed(2).replace('.', ',') : String(v); }
function le1(c, i) {
  if (c.t === 's') return i.checked || null; var v = i.value.trim(); if (!v) return null;
  if (c.t === 'h') { var m = /^(\d{1,3})\s*(?:[:hH]\s*(\d{1,2})?)?(?::\d\d)?$/.exec(v); if (!m || +m[2] > 59) throw new Error('Escreva horas e minutos, como 13:48.'); return +m[1] || +m[2] ? +m[1] + ':' + ('0' + (m[2] || 0)).slice(-2) : null; }
  if (c.t === 'r$' || c.t === 'n') { if (!/\d/.test(v) || /-/.test(v)) throw new Error('Confira o valor.'); v = Math.round(numero(v) * 100) / 100; if (!(v >= 0 && v <= 100000)) throw new Error('Confira o valor.'); return v || c.id === 'dsr' ? v : null; }
  return v;
}
function entradaDe(c, v, extra) {
  return c.t === 's' ? '<input type="checkbox"' + (v ? ' checked' : '') + extra + '>' : '<input ' + (c.t === 'm' ? 'type="month"' : 'type="text" autocomplete="off" inputmode="' + ({ 'r$': 'decimal', n: 'decimal' }[c.t] || 'text') + '" placeholder="' + ({ 'r$': '0,00', h: '0:00', n: '0' }[c.t] || '') + '" maxlength="' + (c.t === 't' ? 400 : 12) + '"') + ' value="' + esc(mostra(c, v)) + '"' + extra + '>';
}
function doRHcampo(r, c) { return r === 1 ? 'O RH já preencheu' : r ? 'O RH mudou, antes era ' + (c.t === 's' ? 'marcado' : r.de == null ? 'vazio' : mostra(c, r.de)) + (r.motivo ? '. ' + r.motivo : '') : ''; }
/* na loja: um item de cada vez, com a equipe inteira na lista */
function porItem(muda, ls) {
  var c = campo(F.campo) || campo('quebra'), gs = ['d', 'p', 'i', 'o'];
  function tem(id) { return X.folha.filter(function (x) { return x.dados[id] != null; }).length; }
  var h = '<label class="qual">O que você vai preencher<select id="sCampo">' + gs.map(function (g) { return '<optgroup label="' + GRUPOS[g] + '">' + X.campos.filter(function (k) { return k.g === g; }).map(function (k) { var n = tem(k.id); return '<option value="' + k.id + '"' + (k.id === c.id ? ' selected' : '') + '>' + esc(k.nome) + (n ? ' (' + n + ')' : '') + '</option>'; }).join('') + '</optgroup>'; }).join('') + '</select></label>';
  var mex = []; X.folha.forEach(function (x) { Object.keys(x.rh).forEach(function (k) { if (x.rh[k] !== 1) mex.push('<br>' + esc(nm(x.nome)) + ', ' + esc(campo(k).nome.toLowerCase()) + ': de ' + mostra(campo(k), x.rh[k].de) + ' para ' + (x.dados[k] == null ? 'vazio' : mostra(campo(k), x.dados[k])) + '. ' + esc(x.rh[k].motivo)); }); });
  if (mex.length) h = '<p class="nota"><span><b>O RH mudou</b>' + mex.join('').slice(4) + '</span></p>' + h;
  h += '<form data-f="plan" class="nomes itens t-' + (c.t === 't' ? 'txt' : c.t === 'm' ? 'mes' : 'num') + '">' + X.pessoas.map(function (p, i) {
    var x = linhaDe(X, X.loja, p.nome) || { dados: {}, rh: {} }, r = x.rh[c.id], n = Object.keys(x.dados).filter(function (k) { return k !== c.id; }).length;
    return '<div class="vl"><div><button type="button" class="nome" data-a="ficha" data-n="' + esc(p.nome) + '">' + esc(nm(p.nome)) + '</button><small data-r="' + esc(p.nome) + '">' + esc(doRHcampo(r, c) || (n ? pl(n, 'outro item preenchido', 'outros itens preenchidos') : nm(p.cargo))) + '</small></div>' + entradaDe(c, x.dados[c.id], ' data-c="' + c.id + '" data-l="' + X.loja + '" data-n="' + esc(p.nome) + '" aria-label="' + esc(c.nome + ', ' + nm(p.nome)) + '"' + (muda && !r ? '' : ' disabled')) + '</div>';
  }).join('') + '</form>' + (X.pessoas.length ? '' : '<div class="vazio"><b>A equipe da loja ainda não foi cadastrada</b><p>Fale com o RH.</p></div>');
  if (ls.length) h += '<h2>Lançados antes</h2><div class="lista">' + ls.map(function (l) { return cartao(l, muda); }).join('') + '</div>';
  if (muda) h += '<p class="mute">Cada valor é salvo sozinho quando você sai do campo.</p><div class="duo">' + (X.feitos.valor ? '<button class="b cheio" data-a="proximo">Próximo item</button>' : '<button class="b cheio" data-a="nada">Terminei este item</button>') + '</div>';
  return h;
}
/* tudo de uma pessoa, na loja e no RH */
function ficha(loja, nome) {
  var x = linhaDe(X, loja, nome) || { dados: {}, rh: {} }, rh = !X.loja, muda = rh || X.aberto && X.envio.status !== 'enviado', cs = colunas(loja);
  function um1(c) {
    var r = x.rh[c.id], tr = !muda || !rh && r, nota = rh ? r && r.motivo ? doRHcampo(r, c) : '' : doRHcampo(r, c), e = entradaDe(c, x.dados[c.id], ' name="' + c.id + '"' + (tr ? ' disabled' : ''));
    return (c.t === 's' ? '<label class="lin">' + e + esc(c.nome) + '</label>' : '<label>' + esc(c.nome) + (c.t === 'r$' ? ', R$' : c.t === 'h' ? ', horas' : c.t === 'n' && c.id === 'extraPct' ? ', %' : '') + e + '</label>') + (nota ? '<p class="mute">' + esc(nota) + '</p>' : '');
  }
  janela(esc(nm(nome)), ['d', 'p', 'i', 'o'].map(function (g) {
    var k = cs.filter(function (c) { return c.g === g; }), n = k.filter(function (c) { return x.dados[c.id] != null || x.rh[c.id]; }).length; if (!k.length) return '';
    return '<details class="gr"' + (n || g === 'd' || g === 'p' ? ' open' : '') + '><summary>' + GRUPOS[g] + (n ? ' <span class="mute">' + n + '</span>' : '') + '</summary><div class="g2">' + k.map(function (c) { return '<div' + (c.t === 't' ? ' class="tudo"' : '') + '>' + um1(c) + '</div>'; }).join('') + '</div></details>';
  }).join('') + (rh && !doRHmesmo(loja) && loja !== 'socios' ? '<label>Motivo, se mudar o que a loja informou<input name="rhMotivo" maxlength="300"></label>' : ''), muda ? 'Salvar' : '', function (f) {
    var d = {}, n = 0, er = null, pede = false, m = f.elements.rhMotivo ? f.elements.rhMotivo.value.trim() : '';
    cs.forEach(function (c) { var i = f.elements[c.id], v; if (!i || i.disabled || er) return; try { v = le1(c, i); } catch (e) { er = c.nome + ': ' + e.message; i.focus(); return; } var a = x.dados[c.id] == null ? null : x.dados[c.id]; if (v === a) return; d[c.id] = v; n++; if (precisaMotivo(loja, x, c, v)) pede = true; });
    if (!er && pede && !m) er = 'Escreva o motivo. A loja vai ver.';
    if (er) { $('.erro', f).textContent = er; return; }
    if (!n) return D.close();
    poeFolha(loja, nome, d, m, false);
  });
}
function precisaMotivo(loja, x, c, v) { if (X.loja || doRHmesmo(loja) || loja === 'socios') return false; var r = x.rh[c.id], de = r ? r.de : x.dados[c.id]; return de != null && v !== de && !(r && r.motivo); }
function poeFolha(loja, nome, dados, motivo, q) {
  var rh = !X.loja, marcaRh = rh && !doRHmesmo(loja), o = { acao: rh ? 'rh_folha' : 'loja_folha', linhas: [{ loja: loja, nome: nome, dados: dados, motivo: motivo || '' }] };
  naHora(o, function (x) {
    var l = linhaDe(x, loja, nome); if (!l) { l = { nome: nome, dados: {}, rh: {} }; if (rh) l.loja = loja; x.folha.push(l); }
    Object.keys(dados).forEach(function (k) {
      var v = dados[k], r = l.rh[k], de = r ? r.de : l.dados[k] == null ? null : l.dados[k];
      if (marcaRh) { if (v === de) delete l.rh[k]; else l.rh[k] = { de: de, motivo: motivo || r && r.motivo || '' }; }
      if (v == null) delete l.dados[k]; else l.dados[k] = v;
    });
  }, q ? null : function () { avisa('Salvo'); }, q);
}
/* saiu de um campo da lista ou da planilha */
function celula(i) {
  var c = campo(i.dataset.c), loja = i.dataset.l, nome = i.dataset.n, x = linhaDe(X, loja, nome) || { dados: {}, rh: {} }, a = x.dados[c.id] == null ? null : x.dados[c.id], v;
  if (preso) { avisa('Espere terminar e tente de novo.'); return desfaz(); }
  function desfaz() { if (c.t === 's') i.checked = !!a; else i.value = mostra(c, a); i.classList.remove('mal'); }
  try { v = le1(c, i); } catch (e) { i.classList.add('mal'); return avisa(c.nome + ': ' + e.message, 5000); }
  i.classList.remove('mal'); if (v === a) return desfaz();
  if (c.t === 's') i.defaultChecked = i.checked; else i.defaultValue = i.value;
  if (!precisaMotivo(loja, x, c, v)) i.classList.remove('salvou'), void i.offsetWidth, i.classList.add('salvou');
  if (!precisaMotivo(loja, x, c, v)) return poeFolha(loja, nome, (function (d) { d[c.id] = v; return d; })({}), '', true);
  desfaz(); if (c.t !== 's') i.defaultValue = i.value;
  janela('Mudar o que a loja informou', '<p>' + esc(nm(nome)) + ', ' + esc(c.nome.toLowerCase()) + ': de <b>' + (c.t === 's' ? 'sim' : mostra(c, a)) + '</b> para <b>' + (v == null ? 'vazio' : mostra(c, v)) + '</b>.</p>' + MOT, 'Mudar', function (f) { var d = {}; d[c.id] = v; poeFolha(loja, nome, d, f.elements.rhMotivo.value, false); });
}
/* atualiza os campos no lugar, sem tirar o cursor de quem está digitando */
function celulas() {
  $$('form[data-f=plan] [data-c]').forEach(function (i) {
    if (i === document.activeElement && i.type !== 'checkbox') return; var c = campo(i.dataset.c), x = linhaDe(X, i.dataset.l, i.dataset.n), v = x ? x.dados[c.id] : null;
    if (i.classList.contains('mal')) return;
    if (c.t === 's') i.checked = i.defaultChecked = !!v; else i.value = i.defaultValue = mostra(c, v);
    if (i.closest('td')) { var r = x && x.rh[c.id]; i.closest('td').className = r && r.motivo ? 'mex' : ''; i.title = r && r.motivo ? doRHcampo(r, c) : ''; }
  });
  $$('[data-soma]').forEach(function (e) { e.textContent = soma(e.dataset.l, campo(e.dataset.soma)); });
}

/* ---------- formulário de lançamento, usado pela loja e pelo RH ---------- */
function campos(t, l, pessoas, per) {
  var d = l ? l.dados : {}, o = '';
  function data(k, r, v) { return '<label>' + r + '<input type="date" name="' + k + '" value="' + esc(v || '') + '" required' + (t === 'falta' ? ' min="' + per.inicio + '" max="' + per.fim + '"' : '') + '></label>'; }
  function dias(v, r) { return '<label>' + (r || 'Quantos dias') + '<input type="number" name="dias" inputmode="numeric" min="1" step="1" value="' + esc(v) + '" required></label>'; }
  function escolha(k, r, op, v) { return '<label>' + r + '<select name="' + k + '" required><option value="">Escolha</option>' + op.map(function (x) { return '<option' + (x === v ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></label>'; }
  function obs(r) { return '<label>' + (r || 'Observação (se precisar)') + '<textarea name="obs" rows="2" maxlength="300">' + esc(d.obs) + '</textarea></label>'; }
  if (t === 'feriado') return '<div class="marca">' + pessoas.map(function (p) { return '<label><input type="checkbox" name="nomes" value="' + esc(p.nome) + '"' + (d.nomes && d.nomes.indexOf(p.nome) >= 0 ? ' checked' : '') + '>' + esc(nm(p.nome)) + '</label>'; }).join('') + '</div>';
  o = quem(pessoas, l ? l.nome : '', t === 'outro');
  if (t === 'falta' && !l) return o + calendario(per) + '<label class="lin"><input type="checkbox" name="justificada">Tem justificativa</label>' + obs('Justificativa ou observação') + '<p class="mute">Vale para todos os dias marcados. Se só alguns têm justificativa, salve esses primeiro e depois os outros.</p>';
  if (t === 'falta') o += '<div class="g2">' + data('data', 'Dia da falta', d.data) + dias(d.dias || 1, 'Dias seguidos') + '</div><label class="lin"><input type="checkbox" name="justificada"' + (d.justificada ? ' checked' : '') + '>Tem justificativa</label>' + obs('Justificativa ou observação');
  if (t === 'ferias') o += '<div class="g2">' + data('inicio', 'Primeiro dia', d.inicio) + dias(d.dias || 30) + '</div>' + obs();
  if (t === 'rescisao') o += data('data', 'Data da rescisão', d.data) + escolha('motivo', 'Motivo', ['Pediu demissão', 'Dispensa sem justa causa', 'Dispensa por justa causa', 'Fim de contrato', 'Acordo'], d.motivo) + escolha('aviso', 'Aviso prévio', ['Trabalhado', 'Indenizado', 'Não se aplica'], d.aviso) + obs();
  if (t === 'atestado') o += '<div class="g2">' + data('inicio', 'Primeiro dia', d.inicio) + dias(d.dias || 1) + '</div>' + obs() + '<p class="mute">Não escreva a doença nem o CID.</p>';
  if (t === 'valor') o += escolha('item', 'Tipo', ['Ajuda de custo', 'Gratificação', 'Bônus', 'Quebra de caixa'], d.item) + '<label>Valor em reais<input name="valor" inputmode="decimal" placeholder="150,00" value="' + (d.valor ? String(d.valor.toFixed(2)).replace('.', ',') : '') + '" required></label><label class="lin"><input type="checkbox" name="fixo"' + (d.fixo ? ' checked' : '') + '>É fixo, todo mês</label><label>Quem aprovou<input name="aprovou" maxlength="120" placeholder="Supervisor e diretoria" value="' + esc(d.aprovou) + '"></label>' + obs('Motivo ou observação');
  if (t === 'vale') o += '<label class="lin"><input type="checkbox" name="recebe"' + (d.recebe ? ' checked' : '') + '>Recebe o vale compras</label><label>Motivo<input name="motivoVale" maxlength="300" value="' + esc(d.motivo) + '" required></label>';
  if (t === 'outro') o += '<label>O que o RH precisa saber<textarea name="texto" rows="4" maxlength="1000" required>' + esc(d.texto) + '</textarea></label>';
  return o;
}
/* escolha do colaborador: lista na própria página, com busca, em vez da lista do navegador */
function quem(ps, v, livre) {
  var aberta = !v && !livre;
  return '<div class="campo quem"><span>Colaborador</span><input type="hidden" name="nome" value="' + esc(v) + '"' + (livre ? '' : ' data-obrig') + '><button type="button" class="esc" data-a="abreNomes" aria-expanded="' + aberta + '"><span>' + (v ? esc(nm(v)) : livre ? 'Loja toda' : 'Escolha o nome') + '</span>' + ic('M6 9l6 6 6-6') + '</button><div class="lno"' + (aberta ? '' : ' hidden') + '>' + (ps.length > 7 ? '<input type="search" class="bno" placeholder="Buscar pelo nome" aria-label="Buscar pelo nome" autocomplete="off">' : '') + '<div class="ono">' + (livre ? '<button type="button" data-a="poeNome" data-n="">Loja toda</button>' : '') + ps.map(function (p) { return '<button type="button" data-a="poeNome" data-n="' + esc(p.nome) + '"' + (p.nome === v ? ' class="on"' : '') + '>' + esc(nm(p.nome)) + '</button>'; }).join('') + '</div>' + (ps.length ? '' : '<p class="mute">Ninguém na equipe desta loja ainda.</p>') + '</div></div>';
}
function abreNomes(v) { var q = $('.quem', D); if (!q) return; var l = $('.lno', q); l.hidden = v == null ? !l.hidden : !v; $('.esc', q).setAttribute('aria-expanded', String(!l.hidden)); }
function poeNome(n) {
  var q = $('.quem', D), b = $('.bno', q); if (!q) return; $('[name=nome]', q).value = n; $('.esc span', q).textContent = n ? nm(n) : 'Loja toda'; if (b) { b.value = ''; buscaNome(b); }
  $$('.ono button', q).forEach(function (x) { x.className = x.dataset.n === n ? 'on' : ''; }); abreNomes(false); $('.erro', D).textContent = ''; marcaDias();
}
function buscaNome(b) { var t = sa(b.value).split(/\s+/); $$('.ono button', D).forEach(function (x) { var n = sa(x.dataset.n || 'loja toda'); x.hidden = !t.every(function (w) { return n.indexOf(w) >= 0; }); }); }
document.addEventListener('input', function (e) { if (e.target.className === 'bno') buscaNome(e.target); });
document.addEventListener('keydown', function (e) { if (e.target.className !== 'bno' || e.key !== 'Enter') return; e.preventDefault(); var x = $('.ono button:not([hidden])', D); if (x && e.target.value.trim()) { poeNome(x.dataset.n); $('.esc', D).focus(); } });
/* faltas novas: todos os dias do período numa folhinha, para marcar quantos precisar */
function calendario(per) {
  var h = '', v = (new Date(per.inicio + 'T12:00:00Z').getUTCDay() + 6) % 7, m = '';
  for (var i = 0; i < v; i++) h += '<i></i>';
  for (var d = per.inicio; d <= per.fim; d = mais(d, 1)) { h += '<label title="' + semana(d) + '"><input type="checkbox" data-dia="' + d + '" aria-label="' + br(d) + ', ' + semana(d) + '"><span>' + (d.slice(5, 7) !== m ? '<small>' + MESES[d.slice(5, 7) - 1].slice(0, 3).toLowerCase() + '</small>' : '') + +d.slice(8) + '</span></label>'; m = d.slice(5, 7); }
  return '<div class="campo"><span>Dias em que faltou <b class="qdias" aria-live="polite"></b></span><div class="cal"><em>seg</em><em>ter</em><em>qua</em><em>qui</em><em>sex</em><em>sáb</em><em>dom</em>' + h + '</div><p class="mute jadias"></p></div>';
}
function lojaForm() { return X.loja || F.loja; }
function jaFaltou(nome) { var r = {}; if (nome) X.lancs.forEach(function (l) { if (l.tipo === 'falta' && l.nome === nome && (!l.loja || l.loja === lojaForm())) for (var i = 0; i < l.dados.dias; i++) r[mais(l.dados.data, i)] = 1; }); return r; }
function marcaDias() {
  var f = $('#fDlg'); if (!f || !$('.cal', f)) return; var ja = jaFaltou(f.elements.nome.value), n = 0, k = 0;
  $$('[data-dia]', f).forEach(function (i) { var j = !!ja[i.dataset.dia]; i.disabled = j; if (j) { i.checked = false; k++; } if (i.checked) n++; i.parentNode.className = j ? 'ja' : ''; });
  $('.qdias', f).textContent = n ? pl(n, 'dia', 'dias') : ''; $('.jadias', f).textContent = k ? 'Os riscados já foram lançados.' : '';
}
/* dias seguidos viram um lançamento só; os separados, um para cada */
function salvaFaltas(f, base) {
  var nome = f.elements.nome.value, ds = $$('[data-dia]:checked', f).map(function (i) { return i.dataset.dia; }), ju = f.elements.justificada.checked, obs = f.elements.obs.value.trim(), er = !ds.length ? 'Marque os dias em que a pessoa faltou.' : ju && !obs ? 'Escreva a justificativa.' : '';
  if (er) { $('.erro', f).textContent = er; return; }
  var gs = []; ds.forEach(function (d) { var g = gs[gs.length - 1]; if (g && mais(g.data, g.dias) === d) g.dias++; else gs.push({ data: d, dias: 1 }); });
  if (X.varios) {
    gs.forEach(function (g) { g.justificada = ju; g.obs = obs; });
    var u = { tipo: 'falta', nome: nome, lista: gs }; Object.keys(base).forEach(function (k) { u[k] = base[k]; }); completa(u);
    var ap = gs.map(function (g) { return poeLanc({ acao: u.acao, loja: u.loja, tipo: 'falta', nome: nome, dados: g }); });
    var u1 = naHora(u, function (x) { ap.forEach(function (a) { a(x); }); }, function () { avisa(pl(ds.length, 'dia lançado', 'dias lançados') + ' para ' + nm(nome)); });
    if (u1 && u1.volta) { var v0 = u1.volta; u1.volta = function () { v0(); marcaDias(); }; } return;
  }
  var volta = null, texto = pl(ds.length, 'dia lançado', 'dias lançados') + ' para ' + nm(nome);
  gs.forEach(function (g, i) {
    var o = { tipo: 'falta', nome: nome, dados: { data: g.data, dias: g.dias, justificada: ju, obs: obs } }; Object.keys(base).forEach(function (k) { o[k] = base[k]; });
    var op = salvaLanc(o, i ? null : function () { avisa(texto); }); if (!op) return;
    /* se um deles não salvar, a janela volta com os dias que faltam */
    if (!i && op.volta) { var v = op.volta; volta = function () { v(); marcaDias(); }; } op.volta = volta;
  });
}
function colhe(f, t, l) {
  var d = {}; if (t === 'feriado') return { nome: '', dados: { data: l.dados.data, nomes: $$('[name=nomes]:checked', f).map(function (x) { return x.value; }) } };
  $$('[name]', f).forEach(function (x) { if (x.name !== 'nome' && x.name !== 'rhMotivo') d[x.name] = x.type === 'checkbox' ? x.checked : x.value; });
  if (t === 'vale') { d.motivo = d.motivoVale; delete d.motivoVale; }
  if (d.valor) d.valor = numero(d.valor); if (Number(d.dias)) d.dias = Number(d.dias);
  return { nome: f.nome ? f.elements.nome.value : '', dados: d };
}
function janela(t, corpo, botao, fn, perigo) {
  D.innerHTML = '<h2>' + t + '</h2><form id="fDlg">' + corpo + '<p class="erro" role="alert"></p><div class="duo" style="margin:0"><button type="button" class="b" data-a="fecha">' + (botao ? 'Cancelar' : 'Fechar') + '</button>' + (botao ? '<button class="b ' + (perigo ? 'perigo' : 'cheio') + '">' + botao + '</button>' : '') + '</div></form>';
  salvar = fn; if (!D.open) D.showModal();
}
function formLoja(l, nome) {
  var t = l ? l.tipo : tela;
  janela((l ? volta1(l) ? 'Corrigir ' : 'Editar ' : 'Lançar ') + UM[t], campos(t, l, X.pessoas, X.periodo), 'Salvar', function (f) { if (t === 'falta' && !l) return salvaFaltas(f, { acao: 'loja_salvar' }); var o = colhe(f, t, l); o.acao = 'loja_salvar'; o.tipo = t; if (l) o.id = l.id; salvaLanc(o, function () { avisa(l && volta1(l) ? 'Corrigido. Voltou para o RH' : 'Lançado'); }); });
  if (nome) poeNome(nome); marcaDias();
}
/* ---------- RH ---------- */
function per() { return X.periodos.filter(function (p) { return p.id === X.periodo; })[0]; }
function pintaRH() {
  var P = per(), AB = [['conferir', 'Conferir'], ['lancs', 'Lançamentos'], ['plan', 'Planilha'], ['vale', 'Vale'], ['equipe', 'Equipe'], ['gestao', 'Gestão'], ['comparar', 'Comparar'], ['ajustes', 'Ajustes']];
  if (!X.folha) AB = AB.filter(function (a) { return a[0] !== 'plan' && a[0] !== 'equipe'; });
  if (!X.gente) AB = AB.filter(function (a) { return a[0] !== 'gestao'; });
  if (!P) aba = 'ajustes';
  E.innerHTML = '<div class="painel"><header class="capa' + (aba === 'conferir' ? '' : ' curta') + '">' + marcas() + '<div class="l1"><b class="marcaf">Fechamento da folha</b>' +
    '<nav class="abas" aria-label="Telas do RH">' + AB.filter(function (a) { return P || a[0] === 'ajustes'; }).map(function (a) { return '<button data-a="aba" data-t="' + a[0] + '" aria-pressed="' + (aba === a[0]) + '">' + (aba === a[0] ? '<span class="pino"></span>' : '') + IC[a[0]] + '<span>' + a[1] + '</span></button>'; }).join('') + '</nav>' +
    (P ? '<select id="sPer" aria-label="Período">' + X.periodos.map(function (p) { return '<option value="' + p.id + '"' + (p.id === X.periodo ? ' selected' : '') + '>' + mes(p.id) + '</option>'; }).join('') + '</select>' : '') + '<button data-a="sair">Sair</button></div>' + (aba === 'conferir' ? capaRH(P) : '') + '</header><main class="c">' + { conferir: conferir, lancs: lancs, plan: planRH, equipe: equipe, gestao: gestao, vale: valeRH, comparar: comparar, ajustes: ajustes }[aba]() + '</main></div>';
}
function capaRH(P) {
  var lojas = X.envios.filter(function (e) { return !doRHmesmo(e.loja); }), ok = lojas.filter(function (e) { return e.status === 'enviado'; }).length, meu = X.envios.filter(function (e) { return doRHmesmo(e.loja) && e.status !== 'enviado'; }).map(function (e) { return esc(lj(e.loja)); });
  return '<div class="duplo"><div class="txt"><h1>' + ok + ' de ' + lojas.length + ' lojas enviaram</h1><p>Ponto de ' + br(P.inicio) + ' a ' + br(P.fim) + '.' + (meu.length && P.status === 'aberto' ? ' Falta o RH responder: ' + meu.join(', ') + '.' : '') + '</p></div><div class="txt dir">' + (P.status === 'aberto' ? '<p>Prazo das lojas, ' + hora(P.prazo) + '</p><strong id="resta" data-p="' + P.prazo + '"></strong>' : '<p>Situação do período</p><strong>Encerrado</strong>') + '</div></div>' + regua(P, X.porDia);
}
function conferir() {
  var P = per(), dv = X.divergencias, ab = dv.filter(function (d) { return !d.resolvida; });
  var CC = { falta: 'Faltas', ferias: 'Férias', rescisao: 'Rescisão', atestado: 'Atestados', feriado: 'Feriado', valor: 'Valores', vale: 'Sem vale', outro: 'Outros' };
  var h = '<section><div class="cab"><h2>O que cada loja respondeu</h2><button class="b cheio" data-a="excel">Baixar tudo em Excel</button></div><div class="mapa"><div class="mh" aria-hidden="true"><span></span>' + ORDEM.map(function (t) { return '<span>' + IC[t] + '<em>' + CC[t] + '</em></span>'; }).join('') + '<span></span></div>' + X.envios.map(function (e, li) {
    var foi = e.status === 'enviado', meu = doRHmesmo(e.loja);
    return '<div class="ml"><b>' + esc(lj(e.loja)) + '</b>' + ORDEM.map(function (t, ti) {
      var f = foi || e.passos[t], n = t === 'vale' ? X.vale.filter(function (v) { return v.loja === e.loja && !v.recebe; }).length : X.lancs.filter(function (l) { return l.loja === e.loja && l.tipo === t; }).length + (t === 'valor' && X.folha ? X.folha.filter(function (l) { return l.loja === e.loja && Object.keys(l.dados).some(function (k) { return meu || !l.rh[k] || l.rh[k].de != null; }); }).length : 0);
      return '<button data-a="mapa" data-l="' + e.loja + '" data-t="' + t + '" style="--i:' + (li + ti) + '" class="' + (!f ? '' : n ? 'n' : 'z') + '" aria-label="' + esc(lj(e.loja)) + ', ' + CC[t] + ': ' + (f ? n : 'sem resposta') + '">' + (f ? n : '') + '</button>'; }).join('') +
      '<div class="ms"><span class="st ' + (foi ? 'v' : e.aberto ? '' : 'r') + '">' + (foi ? meu ? 'Concluída' : 'Enviado' : !e.aberto ? meu ? 'Não concluída' : 'Fora do prazo' : e.feitos ? 'Em andamento' : 'Não começou') + '</span><small>' + (foi ? hora(e.enviadoEm) : e.reabertoAte && e.aberto ? 'Reaberta até ' + hora(e.reabertoAte) : e.feitos + ' de 8') + '</small>' + (meu ? '<button class="link" data-a="responder" data-l="' + e.loja + '">' + (foi || !e.aberto ? 'Abrir' : e.feitos ? 'Continuar' : 'Responder') + '</button>' : P.status === 'aberto' && !e.aberto ? '<button class="link" data-a="reabrir" data-l="' + e.loja + '">Reabrir</button>' : '') + '</div></div>';
  }).join('') + '</div><p class="mute lg">O número é a quantidade de lançamentos. Zero quer dizer nada a informar, e quadro vazio é item sem resposta. Toque para ver.</p></section>';
  h += '<section><h2>' + (ab.length ? pl(ab.length, 'divergência para conferir', 'divergências para conferir') : 'Nenhuma divergência para conferir') + '</h2><p class="mute">O que a loja informou, comparado com o Sólides. ' + fontes() + '</p>';
  var ver = F.res ? dv : ab, T = { semsolides: 'Falta no Sólides', ja: 'Já está no Sólides', faltacom: 'Falta com atestado', aprovacao: 'Sem aprovação', banco: 'Banco de horas' };
  if (ver.length) h += '<div class="cx">' + ver.map(function (d) {
    return '<div class="dv ' + (d.resolvida ? 'res' : '') + '">' + sel(d.loja) + '<div><b>' + esc(nm(d.nome)) + '</b> <span class="mute">' + T[d.tipo] + '</span><p>' + esc(d.texto) + '</p></div><div class="ac">' + (d.id && !d.resolvida ? '<button class="link" data-a="tratar" data-id="' + d.id + '">Tratar</button>' : '') + '<button class="link" data-a="resolver" data-k="' + esc(d.chave) + '" data-s="' + (d.resolvida ? '' : 1) + '">' + (d.resolvida ? 'Voltar' : 'Conferido') + '</button></div></div>'; }).join('') + '</div>';
  if (dv.length > ab.length) h += '<button class="link" data-a="verres">' + (F.res ? 'Esconder as conferidas' : 'Mostrar as conferidas (' + (dv.length - ab.length) + ')') + '</button>';
  return h + '</section>';
}
function sel(id) { return '<span class="selo">' + esc(lj(id)) + '</span>'; }
function fontes() { var f = X.fontes; return f.atestados || f.bancoDe ? 'Último atestado importado: ' + (brA(f.atestadoAte) || 'nenhum') + '. Banco de horas de ' + (brA(f.bancoDe) || 'nenhuma data') + '.' : 'Os dados do Sólides ainda não foram importados, veja em Ajustes.'; }
function filtros(tipo) { return '<div class="filtro"><select id="sLoja" aria-label="Loja"><option value="">Todas as lojas</option>' + X.lojas.map(function (l) { return '<option value="' + l.id + '"' + (F.loja === l.id ? ' selected' : '') + '>' + esc(l.nome) + '</option>'; }).join('') + '</select>' + (tipo ? '<select id="sTipo" aria-label="Tipo"><option value="">Todos os tipos</option>' + ORDEM.map(function (t) { return '<option value="' + t + '"' + (F.tipo === t ? ' selected' : '') + '>' + TIPOS[t] + '</option>'; }).join('') + '</select><button class="b" data-a="lancar">Lançar pela loja</button>' : '') + '</div>'; }
function lancs() {
  var ls = X.lancs.filter(function (l) { return (!F.loja || l.loja === F.loja) && (!F.tipo || l.tipo === F.tipo); }), esp = ls.filter(function (l) { return l.status === 'ok' && !l.pend; }).length; if (F.sit) ls = ls.filter(function (l) { return F.sit === 'ok' ? l.status === 'ok' : l.status !== 'ok'; }); ls.sort(function (a, b) { return ORDEM.indexOf(a.tipo) - ORDEM.indexOf(b.tipo) || (a.nome < b.nome ? -1 : 1); });
  return '<h1>' + pl(ls.length, 'lançamento', 'lançamentos') + '</h1>' + filtros(1) + (X.varios ? '<div class="cab apv"><p>' + (esp ? '<b>' + pl(esp, 'lançamento espera', 'lançamentos esperam') + '</b> a sua aprovação' : X.lancs.length ? 'Nada esperando aprovação aqui' : '') + '</p><select id="sSit" aria-label="Situação">' + [['', 'Todas as situações'], ['ok', 'Esperando aprovação'], ['t', 'Já tratados']].map(function (o) { return '<option value="' + o[0] + '"' + ((F.sit || '') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' + (esp > 1 ? '<button class="b" data-a="aprovaTodos">Aprovar os ' + esp + '</button>' : '') + '</div>' : '') + (ls.length ? '<div class="cx"><table class="pilha"><thead><tr><th>Loja</th><th>Colaborador</th><th>Tipo</th><th>Informação</th><th></th></tr></thead><tbody>' + ls.map(function (l) {
    return '<tr class="it2"' + lid(l) + '><td>' + sel(l.loja) + '</td><td><b>' + esc(titulo(l, per().feriados)) + '</b></td><td class="mute">' + esc(l.tipo === 'valor' ? 'Valor' : TIPOS[l.tipo]) + '</td><td>' + (l.status === 'barrado' ? '<s>' + esc(resumo(l)) + '</s>' : esc(resumo(l))) + (l.dados.obs ? '<br><span class="mute">' + esc(l.dados.obs) + '</span>' : '') + doRH(l) + '</td><td class="n">' + (l.pend ? '<small class="mute">Salvando…</small>' : (X.varios && l.status === 'ok' ? '<button class="b apro" data-a="aprovar" data-id="' + l.id + '">Aprovar</button> ' : '') + '<button class="link" data-a="tratar" data-id="' + l.id + '">' + (X.varios ? 'Mudar' : 'Tratar') + '</button>') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="vazio"><b>Nada por aqui</b><p>Nenhum lançamento com esse filtro.</p></div>');
}
/* ---------- planilha do RH ---------- */
function colunas(loja) { return X.campos.filter(function (c) { return c.id === 'salario' ? loja === 'socios' : loja !== 'socios' || c.g !== 'p' && c.id !== 'teixeira' && c.id !== 'dsr' && c.id !== 'quebra' && c.id !== 'vt'; }); }
function gente(loja) {
  var n = loja === 'socios' ? [] : pessoas(loja).map(function (p) { return { nome: p.nome, cargo: p.cargo }; });
  X.folha.forEach(function (x) { if (x.loja === loja && Object.keys(x.dados).length && !n.some(function (p) { return p.nome === x.nome; })) n.push({ nome: x.nome, cargo: x.cargo }); });
  return n.sort(function (a, b) { return a.nome < b.nome ? -1 : 1; });
}
function soma(loja, c) { var t = 0; X.folha.forEach(function (x) { if (x.loja === loja && x.dados[c.id]) t += c.t === 's' ? 1 : x.dados[c.id]; }); return !t ? '' : c.t === 's' ? String(t) : mostra(c, t); }
/* faltas sem justificativa e o descanso perdido: um por semana, de segunda a domingo, com falta */
function faltasDe(loja, nome) {
  var ds = [], sem = {}, x = linhaDe(X, loja, nome);
  X.lancs.forEach(function (l) { if (l.loja === loja && l.nome === nome && l.tipo === 'falta' && l.status !== 'barrado' && !l.dados.justificada) for (var i = 0; i < l.dados.dias; i++) ds.push(mais(l.dados.data, i)); });
  ds = ds.sort().filter(function (d, i) { return ds.indexOf(d) === i; }); ds.forEach(function (d) { sem[mais(d, -(new Date(d + 'T12:00:00Z').getUTCDay() + 6) % 7)] = 1; });
  var q = x && x.dados.dsr != null ? x.dados.dsr : Object.keys(sem).length;
  return !ds.length ? '' : ds.map(br).join(', ') + (q ? ' + ' + q + ' DSR' : '');
}
function feriadosDe(loja, nome) { return X.lancs.filter(function (l) { return l.loja === loja && l.tipo === 'feriado' && l.status !== 'barrado' && l.dados.nomes.indexOf(nome) >= 0; }).map(function (l) { return br(l.dados.data); }).join(', '); }
function planRH() {
  var j = F.plan || (F.plan = (X.lojas.filter(function (l) { return l.id === F.loja; })[0] || X.lojas[0]).id), G = gente(j), soc = j === 'socios', todas = colunas(j);
  var BASE = { quebra: 1, araujo: 1, vt: 1, ajuda: 1, extras: 1, obs: 1, saude: soc, salario: 1 }, cs = F.cols ? todas : todas.filter(function (c) { return BASE[c.id] || X.folha.some(function (x) { return x.loja === j && x.dados[c.id] != null; }); });
  cs = ['i', 'd', 'p', 'o'].reduce(function (a, g) { return a.concat(cs.filter(function (c) { return c.g === g; })); }, []);
  var h = '<div class="cab"><h1>Planilha</h1><div class="ac"><button class="b" data-a="importar">Importar planilha</button><button class="b cheio" data-a="excelPlan">Baixar planilha</button><input type="file" id="fArq" accept=".xlsx" multiple hidden></div></div><p class="mute lg">Digite direto na célula: salva sozinho. Se mudar algo que a loja informou, o app pede o motivo. A loja não vê os valores que só o RH preencheu.</p>' +
    '<div class="filtro"><select id="sPlan" aria-label="Loja">' + X.lojas.concat([{ id: 'socios', nome: 'Sócios' }]).map(function (l) { return '<option value="' + l.id + '"' + (l.id === j ? ' selected' : '') + '>' + esc(l.nome) + '</option>'; }).join('') + '</select>' + (cs.length < todas.length || F.cols ? '<button class="b" data-a="cols">' + (F.cols ? 'Esconder colunas vazias' : 'Mostrar todas as colunas') + '</button>' : '') + (soc ? '<button class="b" data-a="socio">Incluir sócio</button>' : '') + '</div>';
  if (!G.length) return h + '<div class="vazio"><b>' + (soc ? 'Nenhum sócio na planilha' : 'Ninguém nesta loja ainda') + '</b><p>' + (soc ? 'Inclua um a um ou importe a planilha de controle.' : 'Importe a planilha de controle ou inclua as pessoas em Equipe.') + '</p></div>';
  var gs = [], um = soc ? 0 : 2; cs.forEach(function (c) { var u = gs[gs.length - 1]; if (u && u.g === c.g) u.n++; else gs.push({ g: c.g, n: 1 }); });
  return h + '<form data-f="plan" class="plan"><table><thead><tr><th rowspan="2" class="fixa">Colaborador</th>' + (um ? '<th colspan="2" class="g-l">Da loja</th>' : '') + gs.map(function (g) { return '<th colspan="' + g.n + '" class="g-' + g.g + '">' + GRUPOS[g.g] + '</th>'; }).join('') + '</tr><tr>' + (um ? '<th>Falta sem justificativa</th><th>Feriado trabalhado</th>' : '') + cs.map(function (c) { return '<th>' + esc(c.nome) + '</th>'; }).join('') + '</tr></thead><tbody>' +
    G.map(function (p) { var x = linhaDe(X, j, p.nome) || { dados: {}, rh: {} }; return '<tr><th scope="row" class="fixa"><button type="button" class="nome" data-a="ficha" data-l="' + j + '" data-n="' + esc(p.nome) + '">' + esc(nm(p.nome)) + '</button><small>' + esc(nm(p.cargo)) + '</small></th>' + (um ? '<td class="so">' + faltasDe(j, p.nome) + '</td><td class="so">' + feriadosDe(j, p.nome) + '</td>' : '') +
      cs.map(function (c) { var r = x.rh[c.id], m = r && r.motivo; return '<td class="' + (m ? 'mex' : '') + '">' + entradaDe(c, x.dados[c.id], ' class="c-' + (c.t === 'r$' ? 'v' : c.t) + '" data-c="' + c.id + '" data-l="' + j + '" data-n="' + esc(p.nome) + '" aria-label="' + esc(c.nome + ', ' + nm(p.nome)) + '"' + (m ? ' title="' + esc(doRHcampo(r, c)) + '"' : '')) + '</td>'; }).join('') + '</tr>'; }).join('') +
    '</tbody><tfoot><tr><th class="fixa">Total</th>' + (um ? '<td></td><td></td>' : '') + cs.map(function (c) { return '<td' + (c.t === 'r$' || c.t === 's' ? ' data-soma="' + c.id + '" data-l="' + j + '">' + soma(j, c) : '>') + '</td>'; }).join('') + '</tr></tfoot></table></form>';
}
/* ---------- equipe ---------- */
var SIT = { ATIVO: 'Ativo', AVISO: 'Em aviso', AFASTADO: 'Afastado', DESLIGADO: 'Desligado' };
function equipe() {
  var t = X.pessoas.filter(function (p) { return !F.loja || p.loja === F.loja; }), off = t.filter(function (p) { return p.situacao === 'DESLIGADO'; }), on = t.filter(function (p) { return p.situacao !== 'DESLIGADO'; });
  function ord(a, b) { return a.loja === b.loja ? a.nome < b.nome ? -1 : 1 : X.lojas.map(function (l) { return l.id; }).indexOf(a.loja) - X.lojas.map(function (l) { return l.id; }).indexOf(b.loja); }
  function saiu(p) { return X.lancs.filter(function (l) { return l.tipo === 'rescisao' && l.status !== 'barrado' && l.loja === p.loja && l.nome === p.nome; })[0]; }
  function tab(l) { return '<div class="cx"><table class="pilha"><thead><tr><th>Loja</th><th>Colaborador</th><th>Função</th><th>Situação</th><th></th></tr></thead><tbody>' + l.sort(ord).map(function (p) {
    var d = p.situacao === 'DESLIGADO', r = !d && saiu(p), k = ' data-l="' + p.loja + '" data-n="' + esc(p.nome) + '"';
    return '<tr><td>' + sel(p.loja) + '</td><td>' + (X.gente ? '<button class="nome" data-a="hist"' + k + '>' + esc(nm(p.nome)) + '</button>' : '<b>' + esc(nm(p.nome)) + '</b>') + (p.admissao ? '<small class="mute" style="display:block">Desde ' + brA(p.admissao) + '</small>' : '') + '</td><td>' + esc(nm(p.cargo)) + '</td><td>' + (SIT[p.situacao] || 'Ativo') + (d ? ', último dia ' + brA(p.saida) : '') + (r ? '<br><span class="ruim">A loja informou rescisão em ' + br(r.dados.data) + '</span>' : '') + '</td><td class="n"><div class="ac">' + (d ? '<button class="link" data-a="reativar"' + k + '>Reativar</button>' : '<button class="link" data-a="pessoa"' + k + '>Editar</button><button class="link" data-a="desligar"' + k + (r ? ' data-d="' + r.dados.data + '"' : '') + '>Desligar</button>') + '</div></td></tr>'; }).join('') + '</tbody></table></div>'; }
  return '<div class="cab"><h1>' + pl(on.length, 'colaborador', 'colaboradores') + '</h1><button class="b cheio" data-a="pessoa">Incluir funcionário</button></div><p class="mute lg">Quem for desligado continua aparecendo para a loja até acabar o período em que saiu. A mudança vale só neste app, não altera a Arius nem o Sólides.</p>' + aConferir() + filtros() + (on.length ? tab(on) : '<div class="vazio"><b>Ninguém cadastrado</b><p>Inclua um a um ou importe o quadro em Ajustes.</p></div>') +
    (off.length ? '<details class="sep"><summary class="link">Ver desligados (' + off.length + ')</summary>' + tab(off) + '</details>' : '');
}
/* nomes da Arius sem loja confirmada: o RH escolhe o destino de cada um */
function aConferir() {
  var cs = X.conferir || [], ab = cs.filter(function (c) { return !c.destino; }), fora = cs.filter(function (c) { return c.destino === 'saiu'; }); if (!cs.length) return '';
  function pode(c) { var n = ' ' + sa(c.loja).replace(/[^A-Z]+/g, ' ') + ' '; return X.lojas.filter(function (l) { return n.indexOf(' ' + sa(l.nome) + ' ') >= 0; }); }
  ab.sort(function (a, b) { return (b.pista ? 1 : 0) - (a.pista ? 1 : 0) || (a.loja === b.loja ? a.nome < b.nome ? -1 : 1 : a.loja < b.loja ? -1 : 1); });
  return '<section class="conf"><details' + (F.conf ? ' open' : '') + '><summary data-a="abreConf"><b>' + (ab.length ? pl(ab.length, 'nome a conferir', 'nomes a conferir') : 'Nenhum nome a conferir') + '</b></summary>' + (ab.length ? '<p class="mute lg">Estão cadastrados na Arius, mas podem já ter saído. As lojas só veem quem você colocar numa loja.</p>' + ab.map(function (c) {
    var op = pode(c), k = ' data-n="' + esc(c.nome) + '" data-k="' + esc(c.codigo) + '"', da = c.pista && X.lojas.filter(function (l) { return c.pista.slice(-l.nome.length) === l.nome; })[0], um = da ? da.id : op.length === 1 ? op[0].id : '';
    return '<div class="cf"><div><b>' + esc(nm(c.nome)) + '</b><small>' + [c.cargo ? esc(nm(c.cargo)) : '', c.loja ? 'Arius: ' + esc(c.loja) : '', c.cadastro ? 'cadastro de ' + esc(c.cadastro) : ''].filter(Boolean).join(', ') + '<br>' + (c.pista ? '<span class="ok">' + esc(c.pista) + '</span>' : esc(c.motivo)) + '</small></div><select aria-label="Loja de ' + esc(nm(c.nome)) + '"><option value="">Escolha a loja</option>' + op.concat(X.lojas.filter(function (l) { return op.indexOf(l) < 0; })).map(function (l) { return '<option value="' + l.id + '"' + (l.id === um ? ' selected' : '') + '>' + esc(l.nome) + '</option>'; }).join('') + '</select><button class="b" data-a="poeLoja"' + k + '>Colocar na loja</button><button class="link" data-a="saiu"' + k + '>Não trabalha mais</button></div>'; }).join('') + '<div class="duo"><button class="b" data-a="saiuTodos">Os ' + ab.length + ' que sobraram não trabalham mais</button></div>' : '') +
    (fora.length ? '<h2 class="sep">Não trabalham mais <span class="mute">' + fora.length + '</span></h2>' + fora.map(function (c) { return '<div class="vl"><div><b>' + esc(nm(c.nome)) + '</b><small>' + esc(c.loja) + '</small></div><button class="link" data-a="voltaConf" data-n="' + esc(c.nome) + '" data-k="' + esc(c.codigo) + '">Desfazer</button></div>'; }).join('') : '') + '</details></section>';
}
function destino(itens, dito) {
  naHora({ acao: 'rh_destino', itens: itens }, function (x) { itens.forEach(function (i) {
    var c = x.conferir.filter(function (y) { return y.nome === i.nome && String(y.codigo) === i.codigo; })[0]; if (!c) return; c.destino = i.destino;
    if (i.destino && i.destino !== 'saiu' && !x.pessoas.some(function (p) { return p.loja === i.destino && p.nome === c.nome; })) x.pessoas.push({ loja: i.destino, nome: c.nome, cargo: c.cargo, situacao: 'ATIVO' });
  }); }, function () { avisa(dito); });
}
/* quanto cada pedido levou: o total e a parte do servidor */
function tempos() {
  if (!TEMPOS.length) return ''; function m(i) { var v = TEMPOS.map(function (t) { return t[i]; }).sort(function (a, b) { return a - b; }); return (v[Math.floor(v.length / 2)] / 1000).toFixed(1).replace('.', ',') + ' s'; }
  return '<p class="mute lg">Tempo de resposta nos últimos ' + pl(TEMPOS.length, 'pedido', 'pedidos') + ': ' + m(0) + ' no total, ' + m(1) + ' no servidor.</p>';
}
/* ---------- gestão ---------- */
function anos(d, n) { return (+d.slice(0, 4) + n) + (d.slice(5) === '02-29' ? '-02-28' : d.slice(4)); }
function dias(a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 864e5); }
function vivo(p) { return p.situacao !== 'DESLIGADO'; }
/* o segundo ano depois de cada período completo é o limite para tirar as férias dele; as últimas férias contam como as do período mais recente até ali */
function limiteFerias(p, hoje) {
  if (!p.admissao) return null; var g = X.gozo[p.loja + '|' + p.nome], u = [p.ferias || '', g && g <= mais(hoje, 60) ? g : ''].sort()[1], k = 0;
  if (!u && hoje >= anos(p.admissao, 2)) return '';
  while (u && anos(p.admissao, k + 1) <= u) k++;
  return mais(anos(p.admissao, k + 2), -1);
}
function resolver() {
  var hoje = X.agora.slice(0, 10), G = { exp: [], fer: [], sem: [], resc: [], emp: [] };
  X.pessoas.filter(function (p) { return vivo(p) && (!F.loja || p.loja === F.loja); }).forEach(function (p) {
    if (p.admissao) [45, 90].forEach(function (n) { var f = mais(p.admissao, n - 1), d = dias(hoje, f); if (d >= 0 && d <= 30) G.exp.push({ p: p, d: f, t: 'Completa ' + n + ' dias em ' + brA(f) + (d ? ', faltam ' + pl(d, 'dia', 'dias') : ', é hoje') }); });
    var l = limiteFerias(p, hoje); if (l === '') G.sem.push({ p: p, d: p.admissao, t: 'Entrou em ' + brA(p.admissao) + ' e não há férias registradas' });
    else if (l && dias(hoje, l) <= 90) G.fer.push({ p: p, d: l, t: l < hoje ? 'O limite passou em ' + brA(l) : 'Precisa terminar as férias até ' + brA(l) });
    X.lancs.some(function (x) { if (x.tipo !== 'rescisao' || x.status === 'barrado' || x.loja !== p.loja || x.nome !== p.nome) return false; G.resc.push({ p: p, d: x.dados.data, r: x.dados.data, t: x.dados.motivo + ' em ' + brA(x.dados.data) + ', mas continua na equipe' }); return true; });
    var e = linhaDe(X, p.loja, p.nome); if (e && e.dados.empAte === X.periodo) G.emp.push({ p: p, d: '', t: 'Última parcela, ' + brl(e.dados.emprestimo || 0) });
  });
  Object.keys(G).forEach(function (k) { G[k].sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : a.p.nome < b.p.nome ? -1 : 1; }); });
  return G;
}
function gestao() {
  var P = per(), G = resolver(), eq = X.pessoas.filter(vivo), semAd = eq.filter(function (p) { return !p.admissao && (!F.loja || p.loja === F.loja); }).length, hoje = X.agora.slice(0, 10), h = '<h1>Gestão</h1>' + filtros();
  if (!X.pessoas.length) return '<h1>Gestão</h1><div class="vazio"><b>A equipe ainda não foi importada</b><p>Importe o quadro em Ajustes para ver experiência, férias e movimentação.</p></div>';
  var NG = { resc: ['Rescisão informada', 'A loja informou a saída e a pessoa ainda está na equipe.'], exp: ['Fim da experiência', 'Contando 45 e 90 dias da admissão, nos próximos 30 dias.'], fer: ['Férias no limite', 'Estimado pela admissão e pelas últimas férias. Passar do limite obriga a pagar em dobro.'], emp: ['Empréstimo acabando', 'Última parcela neste fechamento.'], sem: ['Férias sem registro', 'Mais de dois anos de casa. Informe as últimas férias para o app calcular o limite.'] };
  var ks = Object.keys(NG).filter(function (k) { return G[k].length; });
  h += '<section><h2>Para resolver</h2>' + (ks.length ? '<div class="paus">' + ks.map(function (k) {
    var l = G[k], m = F.pau === k ? l : l.slice(0, 5);
    return '<div class="pau"><div class="tt"><b>' + NG[k][0] + '</b><span>' + l.length + '</span></div><p class="mute">' + NG[k][1] + '</p>' + m.map(function (i) { var a = ' data-l="' + i.p.loja + '" data-n="' + esc(i.p.nome) + '"'; return '<div class="vl"><div><button class="nome" data-a="hist"' + a + '>' + esc(nm(i.p.nome)) + '</button><small>' + esc(lj(i.p.loja)) + '. ' + esc(i.t) + '</small></div>' + (k === 'resc' ? '<button class="link" data-a="desligar" data-d="' + i.r + '"' + a + '>Desligar</button>' : k === 'sem' ? '<button class="link" data-a="pessoa"' + a + '>Informar</button>' : '') + '</div>'; }).join('') + (l.length > 5 ? '<button class="link" data-a="pau" data-k="' + k + '">' + (F.pau === k ? 'Mostrar menos' : 'Ver os ' + l.length) + '</button>' : '') + '</div>'; }).join('') + '</div>' : '<p class="mute">Nada pendente agora.</p>') + (semAd ? '<p class="mute lg">' + pl(semAd, 'pessoa está', 'pessoas estão') + ' sem data de admissão e não ' + (semAd === 1 ? 'entra' : 'entram') + ' nessas contas. Preencha em Equipe.</p>' : '') + '</section>';
  /* quem se repete */
  var O = { f: ['Faltas sem justificativa', function (v) { return pl(v, 'dia', 'dias'); }], a: ['Atestados', function (v) { return pl(v, 'atestado', 'atestados'); }], q: ['Quebra de caixa', brl] }, o = O[F.rank] ? F.rank : 'f', ids = X.meses.slice(0, 6).map(function (m) { return m.id; }).reverse(), R = [];
  Object.keys(X.gente).forEach(function (k) { var i = k.indexOf('|'), l = k.slice(0, i), n = k.slice(i + 1), g = X.gente[k], t = 0, q = 0; if (F.loja && l !== F.loja || !eq.some(function (p) { return p.loja === l && p.nome === n; })) return; ids.forEach(function (m) { if (g[m] && g[m][o]) { t += g[m][o]; q++; } }); if (t) R.push({ l: l, n: n, t: t, q: q, g: g }); });
  R.sort(function (a, b) { return b.t - a.t || b.q - a.q; }); var mx = 0; R.forEach(function (x) { ids.forEach(function (m) { mx = Math.max(mx, x.g[m] ? x.g[m][o] : 0); }); });
  h += '<section><div class="cab"><h2>Quem mais aparece</h2><select id="sRank" aria-label="O que olhar">' + Object.keys(O).map(function (k) { return '<option value="' + k + '"' + (k === o ? ' selected' : '') + '>' + O[k][0] + '</option>'; }).join('') + '</select></div><p class="mute">Soma ' + (ids.length > 1 ? 'dos últimos ' + ids.length + ' fechamentos' : 'deste fechamento') + '. Toque no nome para ver o histórico.</p>' + (R.length ? '<div class="cx">' + R.slice(0, 10).map(function (x) { return '<div class="rk"><div><button class="nome" data-a="hist" data-l="' + x.l + '" data-n="' + esc(x.n) + '">' + esc(nm(x.n)) + '</button><small>' + esc(lj(x.l)) + '</small></div><div class="ms6" aria-hidden="true">' + ids.map(function (m) { var v = x.g[m] ? x.g[m][o] : 0; return '<i title="' + mes(m) + ': ' + O[o][1](Math.round(v * 100) / 100) + '"><b style="height:' + (v ? Math.max(12, v / mx * 100) : 0) + '%"></b><em>' + mes(m).slice(0, 3) + '</em></i>'; }).join('') + '</div><span class="n"><b>' + O[o][1](Math.round(x.t * 100) / 100) + '</b><small>' + (ids.length > 1 ? 'em ' + pl(x.q, 'mês', 'meses') : '') + '</small></span></div>'; }).join('') + '</div>' : '<div class="vazio"><b>Ninguém nesta lista</b></div>') + '</section>';
  /* loja a loja */
  function rede(f) { return X.lojas.filter(function (l) { return !F.loja || l.id === F.loja; }).map(f); }
  var L = rede(function (l) {
    var e = eq.filter(function (p) { return p.loja === l.id; }), en = e.filter(function (p) { return p.admissao >= P.inicio && p.admissao <= P.fim; }).length, sa1 = X.pessoas.filter(function (p) { return p.loja === l.id && !vivo(p) && p.saida >= P.inicio && p.saida <= P.fim; }).length, c = e.filter(function (p) { return p.admissao && p.admissao <= hoje; });
    return { n: l.nome, t: e.length, af: e.filter(function (p) { return p.situacao === 'AFASTADO'; }).length, av: e.filter(function (p) { return p.situacao === 'AVISO'; }).length, en: en, sa: sa1, c: c.length, casa: c.reduce(function (s, p) { return s + dias(p.admissao, hoje) / 365.25; }, 0) };
  });
  function lin(x, b) { var r = x.t ? (x.en + x.sa) / 2 / x.t * 100 : 0; return '<tr><td><b>' + esc(x.n) + '</b></td>' + [x.t, x.af || '', x.av || '', x.en || '', x.sa || '', x.en + x.sa ? r.toFixed(1).replace('.', ',') + '%' : '', x.c ? (x.casa / x.c).toFixed(1).replace('.', ',') + ' anos' : ''].map(function (v) { return '<td class="n">' + (b ? '<b>' + v + '</b>' : v) + '</td>'; }).join('') + '</tr>'; }
  function tot(l) { var t = { n: 'Rede' }; ['t', 'af', 'av', 'en', 'sa', 'c', 'casa'].forEach(function (k) { t[k] = l.reduce(function (s, x) { return s + x[k]; }, 0); }); return t; }
  h += '<section><h2>Equipe por loja</h2><p class="mute">Entradas e saídas de ' + br(P.inicio) + ' a ' + br(P.fim) + '. Rotatividade é a média de entradas e saídas dividida pela equipe.</p><div class="cx rol"><table><thead><tr>' + ['Loja', 'Pessoas', 'Afastados', 'Em aviso', 'Entraram', 'Saíram', 'Rotatividade', 'Tempo de casa'].map(function (t, i) { return '<th' + (i ? ' class="n"' : '') + '>' + t + '</th>'; }).join('') + '</tr></thead><tbody>' + L.map(function (x) { return lin(x); }).join('') + (L.length > 1 ? lin(tot(L), 1) : '') + '</tbody></table></div></section>';
  function so(j, ids) { return X.folha.reduce(function (s, x) { return x.loja === j ? ids.reduce(function (t, k) { return t + (Number(x.dados[k]) || 0); }, s) : s; }, 0); }
  function hs(j) { var m = 0; X.folha.forEach(function (x) { if (x.loja === j && x.dados.extras) { var a = x.dados.extras.split(':'); m += +a[0] * 60 + +a[1]; } }); return m; }
  var C = rede(function (l) { return [l.nome, so(l.id, ['quebra']), so(l.id, ['araujo']), so(l.id, ['saudeDep', 'odontoDep', 'copart']), so(l.id, ['emprestimo', 'unifor', 'alimentacao', 'aMaior', 'outros']), so(l.id, ['ajuda', 'gratificacao', 'bonificacao', 'reembolso']), hs(l.id)]; });
  if (C.some(function (c) { return c.slice(1).some(Boolean); })) {
    var tC = ['Rede']; C.forEach(function (c) { c.slice(1).forEach(function (v, i) { tC[i + 1] = (tC[i + 1] || 0) + v; }); });
    h += '<section><h2>Valores deste fechamento</h2><p class="mute">Soma do que está na Planilha. Não inclui salário, imposto nem o desconto de vale transporte.</p><div class="cx rol"><table><thead><tr>' + ['Loja', 'Quebra de caixa', 'Convênio Araújo', 'Planos, dependentes', 'Outros descontos', 'Ajuda e bônus', 'Horas extras'].map(function (t, i) { return '<th' + (i ? ' class="n"' : '') + '>' + t + '</th>'; }).join('') + '</tr></thead><tbody>' + C.concat(C.length > 1 ? [tC] : []).map(function (c, z) { return '<tr><td><b>' + esc(c[0]) + '</b></td>' + c.slice(1).map(function (v, i) { v = !v ? '' : i === 5 ? Math.floor(v / 60) + ':' + ('0' + v % 60).slice(-2) : brl(v); return '<td class="n">' + (z === C.length ? '<b>' + v + '</b>' : v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></section>';
  }
  return h;
}
/* tudo o que o app sabe de uma pessoa */
function hist(l, n) {
  var p = X.pessoas.filter(function (x) { return x.loja === l && x.nome === n; })[0], g = X.gente[l + '|' + n] || {}, hoje = X.agora.slice(0, 10), lf = p && limiteFerias(p, hoje), ids = X.meses.slice(0, 6).map(function (m) { return m.id; }); if (!p) return;
  var u = [p.ferias || '', X.gozo[l + '|' + n] || ''].sort()[1], T = [['Loja', lj(l)], ['Função', nm(p.cargo)], ['Situação', SIT[p.situacao] || 'Ativo'], ['Admissão', p.admissao ? brA(p.admissao) + ' (' + (dias(p.admissao, hoje) / 365.25).toFixed(1).replace('.', ',') + ' anos)' : 'Sem data'], ['Últimas férias', u ? brA(u) : 'Sem registro'], ['Limite das próximas', lf ? brA(lf) : '']];
  janela(esc(nm(n)), '<dl class="fi">' + T.filter(function (t) { return t[1]; }).map(function (t) { return '<div><dt>' + t[0] + '</dt><dd>' + esc(t[1]) + '</dd></div>'; }).join('') + '</dl><table><thead><tr><th>Fechamento</th><th class="n">Faltas</th><th class="n">Atestados</th><th class="n">Quebra</th></tr></thead><tbody>' + ids.map(function (m) { var x = g[m] || {}; return '<tr><td>' + mes(m).slice(0, 3) + '/' + m.slice(2, 4) + '</td><td class="n">' + (x.f || '') + '</td><td class="n">' + (x.a ? x.a + ' (' + pl(x.d, 'dia', 'dias') + ')' : '') + '</td><td class="n">' + (x.q ? brl(x.q) : '') + '</td></tr>'; }).join('') + '</tbody></table>' + (vivo(p) ? '<button type="button" class="b" data-a="pessoa" data-l="' + l + '" data-n="' + esc(n) + '">Editar cadastro</button>' : ''), '', null);
}
function formPessoa(l, n) {
  var p = n ? X.pessoas.filter(function (x) { return x.loja === l && x.nome === n; })[0] : null, v = p || { nome: '', cargo: '', loja: F.loja, situacao: 'ATIVO' };
  janela(p ? 'Editar funcionário' : 'Incluir funcionário', '<label>Nome completo<input name="n" maxlength="120" autocomplete="off" required value="' + esc(p ? nm(p.nome) : '') + '"></label><label>Loja<select name="l" required><option value="">Escolha</option>' + X.lojas.map(function (x) { return '<option value="' + x.id + '"' + (x.id === v.loja ? ' selected' : '') + '>' + esc(x.nome) + '</option>'; }).join('') + '</select></label><label>Função<input name="c" maxlength="60" autocomplete="off" value="' + esc(nm(v.cargo)) + '"></label><div class="g2"><label>Admissão<input type="date" name="a" value="' + esc(v.admissao) + '"></label><label>Últimas férias, início<input type="date" name="f" value="' + esc(v.ferias) + '"></label></div><label>Situação<select name="s">' + ['ATIVO', 'AVISO', 'AFASTADO'].map(function (s) { return '<option value="' + s + '"' + (s === v.situacao ? ' selected' : '') + '>' + SIT[s] + '</option>'; }).join('') + '</select></label><label class="lin"><input type="checkbox" name="p"' + (v.semPonto ? ' checked' : '') + '>Não registra ponto</label>', p ? 'Salvar' : 'Incluir', function (f) {
    var e = f.elements, o = { acao: 'rh_pessoa', op: p ? 'editar' : 'incluir', nome: e.n.value, cargo: e.c.value, situacao: e.s.value, semPonto: e.p.checked, admissao: e.a.value, ferias: e.f.value, loja: p ? p.loja : e.l.value };
    if (p) { o.quem = p.nome; o.novaLoja = e.l.value; } manda(o, p ? 'Salvo' : 'Incluído');
  });
}
function valeRH() {
  var v = X.vale.filter(function (x) { return !F.loja || x.loja === F.loja; }), q = v.filter(function (x) { return !x.recebe; }), m = v.filter(function (x) { return x.id; }), R = X.regras;
  function tab(l) { return '<div class="cx"><table class="pilha"><thead><tr><th>Loja</th><th>Colaborador</th><th>Situação</th><th></th></tr></thead><tbody>' + l.map(function (x) { return '<tr><td>' + sel(x.loja) + '</td><td><b>' + esc(nm(x.nome)) + '</b></td><td>' + (x.recebe ? '<span class="ok">Recebe</span>' : '<span class="ruim">Não recebe</span>') + (x.por ? '. Pela regra: ' + esc(x.por) : '') + (x.id ? (doRHmesmo(x.loja) ? '. O RH mudou: ' : '. A loja mudou: ') + esc(x.motivo) : '') + (x.afastado ? '. Afastado no quadro' : '') + '</td><td class="n">' + (x.id ? '<button class="link" data-a="tratar" data-id="' + x.id + '">Tratar</button>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>'; }
  var rec = v.filter(function (x) { return x.recebe; });
  return '<h1>' + rec.length + ' recebem, <span style="white-space:nowrap">' + q.length + ' não recebem</span></h1><p class="mute">Perde com ' + pl(R.valeFaltas, 'falta', 'faltas') + ' sem justificativa, ' + pl(R.valeAtestados, 'atestado', 'atestados') + ' no período ou um atestado de ' + pl(R.valeDias, 'dia', 'dias') + ' ou mais. Atestado de horas não conta.</p>' + filtros() + (q.length ? tab(q) : '<div class="vazio"><b>Ninguém perde o vale</b></div>') +
    (m.some(function (x) { return x.recebe; }) ? '<h2 class="sep">Mantidos por pedido</h2>' + tab(m.filter(function (x) { return x.recebe; })) : '') + '<details class="sep"><summary class="link">Ver quem recebe (' + rec.length + ')</summary>' + tab(rec) + '</details>';
}
var MET = { faltas: ['Dias de falta', function (x) { return x.faltas; }], atestados: ['Atestados', function (x) { return x.atestados; }], dias: ['Dias de atestado', function (x) { return x.diasAtestado; }], valores: ['Ajuda, gratificação e bônus', function (x) { return x.valores; }, brl], quebra: ['Quebra de caixa', function (x) { return x.quebra || 0; }, brl], araujo: ['Convênio Araújo', function (x) { return x.araujo || 0; }, brl], banco: ['Saldo do banco de horas', function (x) { return x.temBanco ? x.banco / 60 : null; }, function (v) { return String(Math.round(v)).replace('-', '−') + 'h'; }] };
function comparar() {
  var M = MET[F.met], f = M[2] || String, at = X.meses.filter(function (m) { return m.id === X.periodo; })[0], emR = M[2] === brl, daLoja = F.met === 'faltas' || emR;
  var falta = {}; if (daLoja) X.envios.forEach(function (e) { if (e.status !== 'enviado') falta[e.loja] = 1; });
  var nf = Object.keys(falta).length, l = at.lojas.map(function (x) { var v = M[1](x); return { loja: x.loja, v: v, n: x.pessoas, p: x.pessoas && v != null ? v / x.pessoas : 0 }; });
  var max = 0, tv = 0, tp = 0; l.forEach(function (x) { if (x.v == null) return; max = Math.max(max, Math.abs(x.v)); if (!falta[x.loja]) { tv += x.v; tp += x.n; } });
  var med = tp ? tv / tp : 0;
  function porPessoa(p) { return emR ? brl(p) + ' por pessoa' : F.met === 'banco' ? String(Math.round(p * 10) / 10).replace('-', '−').replace('.', ',') + 'h por pessoa' : String(Math.round(p * 100) / 10).replace('.', ',') + ' a cada 10 pessoas'; }
  l.sort(function (a, b) { return (falta[a.loja] || 0) - (falta[b.loja] || 0) || (b.v == null ? -1e9 : b.v) - (a.v == null ? -1e9 : a.v); });
  var ms = X.meses.slice(0, 6).reverse();
  return '<div class="cab"><h1>Comparar</h1><select id="sMet" aria-label="O que comparar">' + Object.keys(MET).map(function (k) { return '<option value="' + k + '"' + (k === F.met ? ' selected' : '') + '>' + MET[k][0] + '</option>'; }).join('') + '</select></div>' +
    '<section><h2>Loja a loja, ' + mes(X.periodo).toLowerCase() + '</h2><p class="mute">' + (F.met === 'banco' ? 'Soma dos saldos de cada loja na última leitura do período.' : '“Acima da rede” marca a loja que passa de 1,5 vez a média por colaborador.') + (nf ? ' ' + pl(nf, 'loja ainda não enviou, o número dela', 'lojas ainda não enviaram, o número delas') + ' pode mudar.' : '') + '</p><div class="cx pad">' + l.map(function (x) {
      var fora = F.met !== 'banco' && !falta[x.loja] && med > 0 && x.p > med * 1.5;
      return '<div class="br' + (falta[x.loja] ? ' parc' : fora ? ' fora' : '') + '"><b>' + esc(lj(x.loja)) + '</b><div class="t">' + (x.v ? '<i style="width:' + Math.abs(x.v) / max * 100 + '%"></i>' : '') + '</div><span class="v">' + (x.v == null ? '<small>Sem leitura</small>' : f(x.v) + '<small>' + (falta[x.loja] ? 'Ainda não enviou' : porPessoa(x.p)) + (fora ? '<br><span class="ruim">Acima da rede</span>' : '') + '</small>') + '</span></div>'; }).join('') + '</div></section>' +
    '<section><h2>Mês a mês</h2>' + (ms.length < 2 ? '<p class="mute">A comparação aparece a partir do segundo fechamento.</p>' : '<div class="cx rol"><table><thead><tr><th>Loja</th>' + ms.map(function (m) { return '<th class="n">' + mes(m.id).slice(0, 3) + '/' + m.id.slice(2, 4) + '</th>'; }).join('') + '</tr></thead><tbody>' + X.lojas.map(function (j) { return '<tr><td><b>' + esc(j.nome) + '</b></td>' + ms.map(function (m) { var v = M[1](m.lojas.filter(function (x) { return x.loja === j.id; })[0]); return '<td class="n">' + (v == null ? '' : f(v)) + '</td>'; }).join('') + '</tr>'; }).join('') + '<tr><td><b>Rede</b></td>' + ms.map(function (m) { var s = null; m.lojas.forEach(function (x) { var v = M[1](x); if (v != null) s = (s || 0) + v; }); return '<td class="n"><b>' + (s == null ? '' : f(s)) + '</b></td>'; }).join('') + '</tr></tbody></table></div>') + '</section>';
}
function ajustes() {
  var P = per(), f = X.fontes, R = X.regras, us = {}; X.acessos.forEach(function (a) { us[a.usuario] = a; }); var eu = S.u && us[S.u], hi = (X.historico || []).filter(function (x) { return !/^(Entrou|Baixou planilha|Entrada bloqueada)$/.test(x.acao); }), ac = (X.historico || []).filter(function (x) { return hi.indexOf(x) < 0; });
  return '<h1>Ajustes</h1><div class="grade"><div class="cx pad"><h2>Período</h2>' + (P ? '<p>' + mes(P.id) + ', ponto de ' + brA(P.inicio) + ' a ' + brA(P.fim) + '. Prazo ' + hora(P.prazo) + '. ' + (P.feriados && P.feriados.length ? 'Feriados: ' + P.feriados.map(function (x) { return esc(x.nome) + ' (' + br(x.data) + ')'; }).join(', ') + '.' : 'Sem feriado.') + '</p>' : '<p>Nenhum período aberto ainda.</p>') + '<div class="duo"><button class="b cheio" data-a="periodo">Abrir novo período</button>' + (P ? '<button class="b" data-a="periodo" data-id="' + P.id + '">Mudar este</button><button class="b" data-a="encerrar">' + (P.status === 'aberto' ? 'Encerrar este' : 'Reabrir este') + '</button>' : '') + '</div></div>' +
    '<div class="cx pad"><h2>Dados do Sólides e do quadro</h2><p>No Controle de Pessoal, use os três botões de baixar (planilha, atestados e banco de horas) e escolha os arquivos aqui. O app reconhece cada um.</p><p class="mute" style="margin-top:8px">' + (f.pessoas ? pl(f.pessoas, 'colaborador', 'colaboradores') + ' no quadro. ' : 'O quadro ainda não foi importado. ') + fontes() + '</p><div class="duo"><button class="b cheio" data-a="importar">Escolher arquivos</button><input type="file" id="fArq" accept=".xlsx" multiple hidden></div></div>' +
    '<div class="cx pad"><h2>Acesso das lojas</h2><p class="mute">Cada loja entra com o seu usuário e a sua senha e só vê os próprios dados.</p>' + X.lojas.filter(function (l) { return !l.rh; }).map(function (l) { return '<div class="vl"><div><b>' + esc(l.nome) + '</b><small>' + (us[l.id] ? 'Usuário: ' + l.id : 'Ainda sem senha') + '</small></div><button class="link" data-a="senha" data-l="' + l.id + '">' + (us[l.id] ? 'Trocar senha' : 'Criar senha') + '</button></div>'; }).join('') + X.lojas.filter(function (l) { return l.rh; }).map(function (l) { return '<p class="mute" style="margin-top:12px">' + esc(l.nome) + ' não tem senha: quem responde é o RH, em Conferir.</p>'; }).join('') + '<div class="duo"><button class="b cheio" data-a="todas">' + (X.lojas.some(function (l) { return !l.rh && !us[l.id]; }) ? 'Criar o acesso das lojas que faltam' : 'Trocar a senha de todas') + '</button></div></div>' +
    '<div class="cx pad"><h2>Acessos do RH</h2>' + X.acessos.filter(function (a) { return a.papel === 'rh'; }).map(function (a) { return '<div class="vl"><div><b>' + esc(a.nome) + '</b><small>Usuário: ' + esc(a.usuario) + (a.codigo ? ', com código no celular' : '') + '</small></div><button class="link" data-a="senha" data-u="' + esc(a.usuario) + '">Trocar senha</button></div>'; }).join('') + '<div class="duo"><button class="b" data-a="novorh">Novo acesso do RH</button></div>' + (eu && eu.codigo != null ? '<h3 style="margin-top:20px">Código no celular</h3><p class="mute">' + (eu.codigo ? 'Ligado para ' + esc(eu.nome) + '. Além da senha, a entrada pede o código do aplicativo, uma vez a cada 12 horas em cada aparelho.' : 'Mesmo que alguém descubra a sua senha, não entra sem o código que aparece no seu celular.') + '</p><div class="duo"><button class="b' + (eu.codigo ? '' : ' cheio') + '" data-a="' + (eu.codigo ? 'tiraCodigo">Desligar' : 'ligaCodigo">Ligar para ' + esc(eu.nome)) + '</button></div>' : '') + '</div>' +
    '<div class="cx pad"><h2>Regras</h2><form data-f="regras"><p class="mute">Perde o vale compras quem tiver no período:</p><label>Faltas sem justificativa<input type="number" name="valeFaltas" min="1" value="' + R.valeFaltas + '"></label><label>Quantidade de atestados<input type="number" name="valeAtestados" min="1" value="' + R.valeAtestados + '"></label><label>Dias em um só atestado<input type="number" name="valeDias" min="1" value="' + R.valeDias + '"></label><label>Avisar quando o banco de horas for menor que (horas)<input type="number" name="bancoMin" max="0" value="' + R.bancoMin + '"></label>' + (R.quebraMin == null ? '' : '<label>Quebra de caixa da Arius: somar faltas a partir de (R$)<input type="number" name="quebraMin" min="0" max="100" step="0.01" value="' + R.quebraMin + '"></label>') + '<button class="b cheio">Salvar regras</button></form></div>' +
    (ac.length ? '<div class="cx pad"><h2>Quem entrou e baixou</h2><p class="mute">Se não reconhecer um acesso, troque a senha dele na hora.</p><ul>' + ac.slice(0, 12).map(function (x) { return '<li class="vl"><div>' + esc(x.acao === 'Entrou' ? x.quem + ' entrou' : x.acao === 'Baixou planilha' ? x.quem + ' baixou ' + x.detalhe : 'Entrada bloqueada, ' + x.detalhe) + '<small>' + hora(x.quando) + (x.acao === 'Entrou' && x.detalhe ? ', ' + esc(x.detalhe) : '') + '</small></div></li>'; }).join('') + '</ul></div>' : '') +
    (hi.length ? '<div class="cx pad"><h2>Últimas mudanças</h2><ul>' + hi.slice(0, 8).map(function (x) { return '<li class="vl"><div>' + esc(x.acao) + '<small>' + hora(x.quando) + ', ' + esc(x.quem) + (x.detalhe ? '. ' + esc(x.detalhe.replace(/\b(\d{4})-(\d\d)-(\d\d)\b/g, '$3/$2/$1').replace(/\b(\d{4})-(\d\d)\b/g, '$2/$1')) : '') + '</small></div></li>'; }).join('') + '</ul></div>' : '') + '</div>' + tempos();
}
function tratar(id) {
  var l = X.lancs.filter(function (x) { return x.id === id; })[0]; if (!l) return;
  D.innerHTML = '<h2>' + esc(titulo(l, per().feriados)) + '</h2><p class="mute">' + esc(lj(l.loja)) + ', ' + TIPOS[l.tipo].toLowerCase() + '</p><p>' + esc(resumo(l)) + '</p>' + doRH(l) + '<div class="duo">' + (X.varios && l.status === 'ok' ? '<button class="b cheio" data-a="aprovar" data-id="' + id + '">Aprovar</button>' : '') + '<button class="b" data-a="tEditar" data-id="' + id + '">Editar</button>' + (l.status !== 'barrado' ? '<button class="b" data-a="tBarrar" data-id="' + id + '">Recusar</button>' : '') + (l.status !== 'ok' ? '<button class="b" data-a="tVoltar" data-id="' + id + '">Voltar ao que a loja informou</button>' : '') + '<button class="b" data-a="fecha">Fechar</button></div>';
  if (!D.open) D.showModal();
}
var MOT = '<label>Motivo, a loja vai ver<textarea name="rhMotivo" rows="2" maxlength="300" required></textarea></label>';
function pessoas(l) { var P = per(); return X.pessoas.filter(function (p) { return p.loja === l && (p.situacao !== 'DESLIGADO' || P && p.saida >= P.inicio); }); }
function formPeriodo(id) {
  var P = id && per(), u = X.periodos[0], ini, fim;
  if (P) { ini = P.inicio; fim = P.fim; } else { ini = u ? mais(u.fim, 1) : X.agora.slice(0, 8) + '21'; if (!u) { ini = mais(X.agora.slice(0, 8) + '01', -1).slice(0, 8) + '21'; } var y = +ini.slice(0, 4), m = +ini.slice(5, 7) + 1; if (m > 12) { m = 1; y++; } fim = y + '-' + ('0' + m).slice(-2) + '-20'; }
  var fe = P ? P.feriados || [] : nacionais(ini, fim);
  janela(P ? 'Mudar ' + mes(P.id).toLowerCase() : 'Abrir novo período', '<div class="g2"><label>Ponto de<input type="date" name="inicio" value="' + ini + '" required></label><label>até<input type="date" name="fim" value="' + fim + '" required></label></div><div class="g2"><label>Prazo da loja<input type="date" name="pd" value="' + (P ? P.prazo.slice(0, 10) : mais(fim, 2)) + '" required></label><label>Horário<input type="time" name="ph" value="' + (P ? P.prazo.slice(11) : '09:30') + '" required></label></div>' +
    '<div class="campo"><span>Feriados que a loja deve responder</span><div id="fers">' + fe.map(linhaFer).join('') + '</div><button type="button" class="link" data-a="maisfer" style="justify-self:start">Incluir feriado</button></div><label>Recado para as lojas (se quiser)<textarea name="aviso" rows="3" maxlength="600">' + esc(P ? P.aviso : '') + '</textarea></label>', P ? 'Salvar' : 'Abrir período', function (f) {
    var x = f.elements; manda({ acao: 'rh_periodo', id: P ? P.id : '', inicio: x.inicio.value, fim: x.fim.value, prazo: x.pd.value + 'T' + x.ph.value, aviso: x.aviso.value, feriados: $$('.fer', f).map(function (r) { return { data: $('[type=date]', r).value, nome: $('[type=text]', r).value }; }).filter(function (r) { return r.data; }) }, 'Período salvo'); });
}
function linhaFer(f) { return '<div class="fer"><input type="date" aria-label="Data do feriado" value="' + esc(f.data) + '"><input type="text" aria-label="Nome do feriado" maxlength="60" value="' + esc(f.nome) + '"><button type="button" class="link" data-a="menosfer" aria-label="Tirar feriado">Tirar</button></div>'; }
function nacionais(a, b) {
  var N = { '01-01': 'Ano-Novo', '04-21': 'Tiradentes', '05-01': 'Dia do Trabalho', '09-07': 'Independência', '10-12': 'Nossa Senhora Aparecida', '11-02': 'Finados', '11-15': 'Proclamação da República', '11-20': 'Consciência Negra', '12-25': 'Natal' }, r = [];
  for (var d = a; d <= b; d = mais(d, 1)) if (N[d.slice(5)]) r.push({ data: d, nome: N[d.slice(5)] }); return r;
}
/* a senha só existe em texto nesta hora: o servidor guarda apenas o resumo dela */
var novas = [];
function recado(c) { return 'Fechamento da folha, ' + (c.nome || c.usuario) + '\n' + (window.FOLHA_TESTE ? 'Endereço: (o link do site entra aqui)' : 'Endereço: ' + location.origin + location.pathname) + '\nUsuário: ' + c.usuario + '\nSenha: ' + c.senha + '\nNão repasse esta senha para outras pessoas.'; }
var SUA = '<label>Sua senha<input type="password" name="sua" autocomplete="current-password" maxlength="100" required></label>';
function mostraCodigo(seg) {
  carrega('qr', 'qrcode').then(function () {
    var q = window.qrcode(0, 'M'); q.addData('otpauth://totp/Fechamento%20da%20folha:' + encodeURIComponent(S.u) + '?secret=' + seg + '&issuer=Fechamento%20da%20folha'); q.make();
    janela('Leia com o aplicativo', '<p>No aplicativo, toque em adicionar e aponte a câmera para este quadro.</p><div class="qr">' + q.createSvgTag({ cellSize: 5, margin: 10, scalable: true }) + '</div><p class="mute">Sem câmera, digite esta chave: <b class="cod">' + seg.replace(/(.{4})/g, '$1 ').trim() + '</b></p><label>Código de seis números que apareceu<input name="c" inputmode="numeric" autocomplete="one-time-code" maxlength="7" required></label>', 'Ligar', function (f) { manda({ acao: 'rh_codigo', op: 'confirmar', codigo: f.elements.c.value }, 'Código ligado. A próxima entrada já vai pedir.'); });
  }).catch(function () { avisa('Não consegui montar o código. Tente de novo.'); });
}
function linhaSenha(c, i) { return '<div class="vl ace"><div><b>' + esc(c.nome || c.usuario) + '</b><small>Usuário <b>' + esc(c.usuario) + '</b></small><small>Senha <b class="cod">' + esc(c.senha) + '</b></small></div><button type="button" class="b" data-a="copia" data-i="' + i + '">Copiar</button></div>'; }
function mostraSenha(j) { var c = j.senha; c.nome = lj(c.usuario); novas = [c]; janela('Senha criada', '<p>Usuário <b>' + esc(c.usuario) + '</b></p><p class="senha">' + esc(c.senha) + '</p><p>Copie agora e mande para quem vai usar. Ela não aparece de novo; se perder, crie outra.</p><button type="button" class="b cheio" data-a="copia" data-i="0">Copiar mensagem com o acesso</button>', '', null); }
function criaTodas(lojas) {
  if (preso) return; if (fila.length) return avisa('Espere terminar de salvar e tente de novo.'); preso = true; document.body.classList.add('ocupado'); var v = vez, feitas = [], p = Promise.resolve();
  lojas.forEach(function (l) { p = p.then(function () { if (v !== vez) throw new Error(); return api({ acao: 'rh_senha', loja: l.id, periodo: X.periodo }); }).then(function (j) { if (v !== vez) throw new Error(); X = j; feitas.push({ nome: l.nome, usuario: j.senha.usuario, senha: j.senha.senha }); }); });
  /* se parar no meio, mostra as que já foram criadas, porque as antigas delas não valem mais */
  p.catch(function (e) { return e; }).then(function (e) {
    if (v !== vez) return; livre(); if (!X) return; D.close(); pinta(); novas = feitas;
    if (!feitas.length) return avisa(e && e.message || 'Não deu certo. Tente de novo.');
    janela(pl(feitas.length, 'acesso criado', 'acessos criados'), (e ? '<p class="erro">Parou antes do fim: ' + esc(e.message) + ' Crie as que faltam depois.</p>' : '') + '<p>Copie agora e mande cada uma só para a sua loja. As senhas não aparecem de novo.</p><div class="nomes">' + feitas.map(linhaSenha).join('') + '</div>' + (feitas.length > 1 ? '<button type="button" class="b" data-a="copia" data-i="todas">Copiar lista completa</button>' : ''), '', null);
  });
}
function copia(b) {
  var t = b.dataset.i === 'todas' ? novas.map(recado).join('\n\n') : recado(novas[b.dataset.i]);
  function ok() { b.textContent = 'Copiado'; setTimeout(function () { b.textContent = b.dataset.i === 'todas' ? 'Copiar lista completa' : 'Copiar'; }, 2500); }
  function velho() { var a = document.createElement('textarea'), foi = false; a.value = t; a.style.cssText = 'position:fixed;top:0;opacity:0'; D.appendChild(a); a.select(); try { foi = document.execCommand('copy'); } catch (e) {} a.remove(); if (foi) ok(); else b.textContent = 'Copie à mão'; }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, velho); else velho();
}

/* ---------- planilhas ---------- */
function carrega(q, g) { return window[g] ? Promise.resolve() : new Promise(function (ok, no) { var s = document.createElement('script'); s.src = E.dataset[q]; s.onload = ok; s.onerror = function () { no(new Error('Não consegui carregar o leitor de planilhas.')); }; document.head.appendChild(s); }); }
function xlsx() { return carrega('xlsx', 'XLSX'); }
function dataBR(s) { var m = /^(\d{2})\/(\d{2})\/(\d{4})/.exec(s || ''); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; }
function sa(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim(); }
function tabela(ws, chave) {
  var L = window.XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' }), i = 0;
  while (i < L.length && L[i].map(sa).indexOf(chave) < 0) i++; if (i >= L.length) return [];
  var H = L[i].map(sa); return L.slice(i + 1).map(function (r) { var o = {}; H.forEach(function (h, k) { o[h] = String(r[k] == null ? '' : r[k]).trim(); }); return o; });
}
/* reconhece os três arquivos que o Controle de Pessoal baixa */
function lerArquivo(nome, buf) {
  var wb = window.XLSX.read(buf, { type: 'array' }), N = {}; wb.SheetNames.forEach(function (n) { N[sa(n)] = wb.Sheets[n]; });
  if (N.SALDOS) {
    var c = N.SALDOS.A1 && String(N.SALDOS.A1.v), d = dataBR((/\d{2}\/\d{2}\/\d{4}/.exec(c) || [])[0]); if (!d) throw new Error(nome + ': não achei a data da leitura.');
    return { tipo: 'banco', data: d, linhas: tabela(N.SALDOS, 'COLABORADOR').filter(function (r) { return r.COLABORADOR; }).map(function (r) { return { nome: r.COLABORADOR, loja: r.LOJA, saldo: Number(r['SALDO (MIN)'].replace(/,/g, '')) || 0 }; }) };
  }
  if (N.QUEBRA) return { tipo: 'quebra', linhas: tabela(N.QUEBRA, 'COLABORADOR').filter(function (r) { return r.DATA; }).map(function (r) { return { loja: r.LOJA, nome: r.COLABORADOR || '', data: dataBR(r.DATA), valor: Number(String(r.DIFERENCA).replace(/,/g, '')) || 0 }; }) };
  if (N.ATESTADOS) return { tipo: 'atestados', linhas: tabela(N.ATESTADOS, 'COLABORADOR').filter(function (r) { return r.COLABORADOR; }).map(function (r) { return { nome: r.COLABORADOR, loja: r.LOJA, inicio: dataBR(r.INICIO), dias: Number(r.DIAS) || 0, horas: Number(r.DIAS) ? '' : 'algumas horas', tipo: r.TIPO }; }) };
  var CF = []; if (N['A CONFERIR']) CF = tabela(N['A CONFERIR'], 'NOME').filter(function (r) { return r.NOME; }).map(function (r) { return { codigo: r['CODIGO ARIUS'], nome: r.NOME, cargo: r.CARGO, loja: r.LOJA, cadastro: r['CADASTRO NA ARIUS'], motivo: r.MOTIVO }; });
  var P = [], S = { ATIVO: 'ATIVO', 'EM AVISO': 'AVISO', AFASTADO: 'AFASTADO' };
  wb.SheetNames.forEach(function (n) { if (/^(RESUMO|HISTORICO|A CONFERIR)$/.test(sa(n))) return; tabela(wb.Sheets[n], 'COLABORADOR ATUAL').forEach(function (r) { var s = S[sa(r.STATUS)]; if (r['COLABORADOR ATUAL'] && sa(r.STATUS) === 'ABANDONO') CF.push({ codigo: r['CODIGO ARIUS'], nome: r['COLABORADOR ATUAL'], cargo: r.CARGO, loja: n.replace(/^LOJA \d+ - /i, ''), cadastro: r['ADMISSAO'], motivo: 'Está como abandono no quadro' }); if (r['COLABORADOR ATUAL'] && s) P.push({ loja: n, nome: r['COLABORADOR ATUAL'], cargo: r.CARGO, semPonto: /NAO REGISTRA/.test(sa(r.HORARIO)), situacao: s, admissao: dataBR(r['DATA ADMISSAO'] || r.ADMISSAO) }); }); });
  if (P.length) return { tipo: 'quadro', linhas: P, conferir: CF };
  P = lerControle(wb); if (P.length) return { tipo: 'folha', linhas: P };
  throw new Error(nome + ': não reconheci este arquivo. Use os que o Controle de Pessoal baixa.');
}
/* a planilha de controle do RH: uma aba por loja, título na linha 1 e colunas na linha 2; cada aba tem colunas um pouco diferentes */
var COL = [[/ULTIMA PARCELA/, 'empAte'], [/PERCENTUAL/, 'extraPct'], [/APROVOU/, 'aprovou'], [/COMBINADO/, 'combinado'], [/COPART|UTILIZACAO/, 'copart'], [/ARAUJO/, 'araujo'], [/UNIFOR/, 'unifor'], [/QUEBRA/, 'quebra'], [/VALE TRANSPORTE|\bVT\b/, 'vt'], [/EMPRESTIMO/, 'emprestimo'], [/ALIMENTACAO/, 'alimentacao'], [/A MAIOR/, 'aMaior'], [/OUTROS DESC|MENSALIDADE COLABORADOR/, 'outros'], [/AJUDA/, 'ajuda'], [/GRATIFICACAO/, 'gratificacao'], [/BONIFICACAO/, 'bonificacao'], [/REEMBOLSO/, 'reembolso'], [/NOTURNO/, 'noturno'], [/HORAS EXTRAS/, 'extras'], [/OBSERVAC/, 'obs'], [/^SALARIO/, 'salario'],
  [/ODONTO.*TITULAR/, 'odonto'], [/ODONTO/, 'odontoDep'], [/(PLANO DE SAUDE|UNIMED).*TITULAR/, 'saude'], [/SAUDE|UNIMED/, 'saudeDep']];
function lerControle(wb) {
  var R = [], ls = (X && X.lojas || []).map(function (l) { return [sa(l.nome), l.id]; }).concat([['CEASA', 'matriz']]);
  function loja(t) { t = sa(t); var a = ls.filter(function (l) { return t.indexOf(l[0]) >= 0; })[0]; return a ? a[1] : ''; }
  wb.SheetNames.forEach(function (n) {
    var L = window.XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: '' }), i = 0, soc = /SOCIO/.test(sa(n)), tx = /TEIXEIRA/.test(sa(n)), falta;
    while (i < Math.min(L.length, 6) && !(L[i].map(sa).indexOf('NOME') >= 0 && L[i].map(sa).some(function (h) { return h === 'FUNCAO'; }))) i++; if (i >= Math.min(L.length, 6)) return;
    var H = L[i].map(function (h) { return sa(h).replace(/[_\s]+/g, ' '); }), iN = H.indexOf('NOME'), iF = H.indexOf('FUNCAO'), iL = H.indexOf('LOCAL TRABALHO');
    L.slice(i + 1).forEach(function (r) {
      var nome = String(r[iN] || '').replace(/\s+/g, ' ').trim(), d = {}, j = soc ? 'socios' : iL >= 0 ? loja(r[iL]) : loja(n); if (!nome || !j) return;
      H.forEach(function (h, k) {
        var v = r[k], c = k === iN || k === iF ? null : COL.filter(function (x) { return x[0].test(h); })[0], m; if (!c || v === '' || v == null) return; c = c[1];
        if (c === 'vt') { if (Number(v) || /SIM|X/.test(sa(v))) d.vt = true; return; }
        if (c === 'obs') { v = String(v).trim(); if (v) { m = /combinad|l[ií]quid|livre/i.test(v) ? 'combinado' : 'obs'; d[m] = d[m] ? d[m] + '. ' + v : v; } return; }
        if (c === 'extras' || c === 'noturno') {
          if (typeof v === 'number') { v = Math.round(v * 1440); d[c] = Math.floor(v / 60) + ':' + ('0' + v % 60).slice(-2); return; }
          if (m = /(\d{1,3}):(\d\d)/.exec(v)) d[c] = +m[1] + ':' + m[2]; if (m = /(\d{2,3}) ?%/.exec(v)) d.extraPct = +m[1]; return;
        }
        if (c === 'aprovou' || c === 'combinado') { d[c] = String(v); return; }
        if (c === 'empAte') { if (m = /(\d\d)\/(\d{4})/.exec(v)) d[c] = m[2] + '-' + m[1]; return; }
        v = typeof v === 'number' ? v : numero(v); if (v) d[c] = v;
      });
      if (tx) d.teixeira = true;
      R.push({ loja: j, nome: nome, cargo: String(r[iF] || '').trim(), dados: d });
    });
  });
  return R;
}
function importar(fs) {
  if (fila.length) return avisa('Espere terminar de salvar e tente de novo.');
  avisa('Lendo os arquivos…');
  xlsx().then(function () { return Promise.all(fs.map(function (f) { return f.arrayBuffer().then(function (b) { return lerArquivo(f.name, b); }); })); }).then(function (as) {
    as.forEach(function (a) { if (a.conferir && a.conferir.length) as.push({ tipo: 'conferir', linhas: a.conferir }); }); var O = ['quadro', 'conferir', 'atestados', 'banco', 'folha', 'quebra'], difs = [], semOp = 0, semN = [], pist = 0, msg = []; as.sort(function (a, b) { return O.indexOf(a.tipo) - O.indexOf(b.tipo); });
    var p = Promise.resolve(), fora = {}; as.forEach(function (a) { p = p.then(function () { return api({ acao: 'rh_importar', tipo: a.tipo, data: a.data, linhas: a.linhas, periodo: X.periodo }); }).then(function (j) { X = j; msg.push(j.importou.linhas + (a.tipo === 'quebra' ? ' pessoas com ' : ' linhas de ') + { quebra: 'quebra de caixa preenchida', quadro: 'quadro', atestados: 'atestados', banco: 'banco de horas', folha: 'planilha de controle', conferir: 'nomes a conferir' }[a.tipo] + (j.importou.criou ? ' (' + pl(j.importou.criou, 'pessoa nova', 'pessoas novas') + ' na equipe)' : '')); semN = semN.concat(j.importou.semNome || []); pist += j.importou.aConferir || 0; difs = difs.concat(j.importou.dif || []); semOp += j.importou.semOperador || 0; j.importou.semLoja.forEach(function (s) { fora[s] = 1; }); }); });
    return p.then(function () { pinta(); A.hidden = true; var s = Object.keys(fora); janela('Importado', '<p>' + msg.join(', ') + '.</p>' + (s.length ? '<p class="nota">Ficaram de fora linhas sem loja reconhecida: ' + esc(s.join(', ')) + '. Vincule a loja no Controle de Pessoal e baixe de novo.</p>' : '') + (as.some(function (a) { return a.tipo === 'conferir'; }) ? '<p>Escolha o destino dos nomes a conferir em Equipe. As lojas não veem essa lista.</p>' : '') + (pist ? '<p class="nota">' + pl(pist, 'nome dos arquivos está', 'nomes dos arquivos estão') + ' na lista a conferir. Coloque na loja em Equipe e importe os arquivos de novo.</p>' : '') + (difs.length ? '<p class="nota"><b>Quebra de caixa diferente da Arius.</b> Ficou o valor que já estava na Planilha:</p>' + difs.map(function (d) { return '<div class="vl"><div><b>' + esc(nm(d.nome)) + '</b><small>' + esc(lj(d.loja)) + '. Planilha ' + brl(d.tem) + ', Arius ' + brl(d.arius) + '</small></div></div>'; }).join('') : '') + (semOp ? '<p class="nota">' + pl(semOp, 'falta de caixa está', 'faltas de caixa estão') + ' sem o nome do operador na Arius e não ' + (semOp === 1 ? 'entrou' : 'entraram') + '.</p>' : '') + (semN.length ? '<p class="nota">Não achei na equipe: ' + esc(semN.join('; ')) + '. Inclua ou corrija o nome em Equipe e importe de novo.</p>' : '') + (as.some(function (a) { return a.tipo === 'folha'; }) ? '<p>Faltas e feriados da planilha não entram, porque vêm do que cada loja responde.</p>' : ''), '', null); });
  }).catch(function (e) { pinta(); avisa(e.message || 'Não consegui ler o arquivo.'); });
}
/* no formato da planilha de controle: uma aba por loja, com informativas, descontos e proventos */
function excelPlan() {
  avisa('Montando a planilha…');
  xlsx().then(function () {
    var U = window.XLSX.utils, wb = U.book_new(), P = per(), T = { i: 'INFORMATIVAS', d: 'Descontos', p: 'Proventos', o: 'Observações' };
    function aba1(nome, j, gs) {
      var cs = ['i', 'd', 'p', 'o'].reduce(function (a, g) { return a.concat(colunas(j || '').filter(function (c) { return c.g === g && c.id !== 'dsr' && c.id !== 'pagaFixo' && c.id !== 'teixeira'; }).map(function (c) { return { g: g, nome: c.nome, c: c }; })); }, []);
      if (j !== 'socios') { cs.splice(cs.map(function (c) { return c.g; }).lastIndexOf('d') + 1, 0, { g: 'd', nome: 'Falta injustificada', f: faltasDe }); cs.splice(cs.map(function (c) { return c.g; }).lastIndexOf('p') + 1, 0, { g: 'p', nome: 'Feriado trabalhado', f: feriadosDe }); }
      var pre = j ? ['Nome', 'Função'] : ['Nome', 'Local Trabalho', 'Função'], n0 = pre.length, l1 = [nome.toUpperCase(), mes(P.id)], M = [], u = '';
      cs.forEach(function (c, i) { l1[n0 + i] = c.g === u ? '' : T[c.g]; if (c.g === u) M[M.length - 1].e.c++; else M.push({ s: { r: 0, c: n0 + i }, e: { r: 0, c: n0 + i } }); u = c.g; });
      var s = U.aoa_to_sheet([l1, pre.concat(cs.map(function (c) { return c.nome; }))].concat(gs.map(function (p) {
        var d = (linhaDe(X, p.loja, p.nome) || { dados: {} }).dados;
        return (j ? [p.nome, p.cargo] : [p.nome, lj(p.loja), p.cargo]).concat(cs.map(function (c) { if (c.f) return c.f(p.loja, p.nome); var v = d[c.c.id]; return v == null ? '' : c.c.t === 's' ? c.c.id === 'vt' ? .06 : 'SIM' : c.c.t === 'm' ? v.slice(5) + '/' + v.slice(0, 4) : v; }));
      })));
      s['!merges'] = M.filter(function (m) { return m.e.c > m.s.c; }); s['!cols'] = pre.map(function (x, i) { return { wch: i ? 22 : 38 }; }).concat(cs.map(function (c) { return { wch: c.g === 'o' ? 40 : Math.max(12, Math.min(22, c.nome.length)) }; }));
      cs.forEach(function (c, i) { if (!c.c || c.c.t !== 'r$' && c.c.id !== 'vt') return; for (var r = 0; r < gs.length; r++) { var x = s[U.encode_cell({ r: r + 2, c: n0 + i })]; if (x && x.t === 'n') x.z = c.c.id === 'vt' ? '0%' : '"R$" #,##0.00'; } });
      U.book_append_sheet(wb, s, nome);
    }
    function com(j) { return gente(j).map(function (p) { p.loja = j; return p; }); }
    var tx = []; X.lojas.forEach(function (l) { com(l.id).forEach(function (p) { var x = linhaDe(X, l.id, p.nome); if (x && x.dados.teixeira) tx.push(p); }); });
    if (tx.length) aba1('Teixeira', '', tx); if (com('socios').length) aba1('Sócios', 'socios', com('socios'));
    X.lojas.forEach(function (l) { aba1(l.nome, l.id, com(l.id)); });
    return baixa(wb, 'Planilha_de_controle_' + P.id + '.xlsx');
  }).then(function () { avisa('Planilha pronta'); }, function (e) { avisa(e && e.code ? 'A planilha não foi baixada.' : e && e.message || 'Não consegui montar a planilha.'); });
}
function excel() {
  avisa('Montando a planilha…');
  xlsx().then(function () {
    var U = window.XLSX.utils, wb = U.book_new(), P = per(), C = { falta: 'FALTAS', ferias: 'FÉRIAS', rescisao: 'RESCISÃO', atestado: 'ATESTADOS NÃO LANÇADOS', feriado: 'FERIADO', valor: 'VALORES', outro: 'OUTROS' };
    var H = { falta: [['DATA', 'DIAS', 'JUSTIFICADA'], function (d) { return [brA(d.data), d.dias, d.justificada ? 'SIM' : 'NÃO']; }], ferias: [['INÍCIO', 'FIM', 'DIAS'], function (d) { return [brA(d.inicio), brA(mais(d.inicio, d.dias - 1)), d.dias]; }], rescisao: [['DATA', 'MOTIVO DA SAÍDA', 'AVISO'], function (d) { return [brA(d.data), d.motivo, d.aviso]; }], atestado: [['INÍCIO', 'DIAS'], function (d) { return [brA(d.inicio), d.dias]; }], feriado: [['FERIADO'], function (d) { return [brA(d.data)]; }], valor: [['TIPO', 'VALOR', 'FIXO', 'QUEM APROVOU'], function (d) { return [d.item, d.valor, d.fixo ? 'SIM' : 'NÃO', d.aprovou]; }], outro: [['INFORMAÇÃO'], function (d) { return [d.texto]; }] };
    function folha(n, L, w) { var s = U.aoa_to_sheet(L); s['!cols'] = L[0].map(function (h, i) { return { wch: Math.min(50, Math.max.apply(null, L.map(function (r) { return String(r[i] == null ? '' : r[i]).length; })) + 2) }; }); U.book_append_sheet(wb, s, n); }
    folha('RESUMO', [['LOJA', 'SITUAÇÃO', 'ENVIADO EM', 'LANÇAMENTOS', 'NÃO RECEBEM VALE']].concat(X.envios.map(function (e) { return [lj(e.loja), e.status === 'enviado' ? 'Enviado' : doRHmesmo(e.loja) ? 'Não concluída' : 'Não enviou', e.enviadoEm ? hora(e.enviadoEm) : '', X.lancs.filter(function (l) { return l.loja === e.loja; }).length, X.vale.filter(function (v) { return v.loja === e.loja && !v.recebe; }).length]; })));
    if (X.folha && !X.lancs.some(function (l) { return l.tipo === 'valor'; })) delete C.valor; /* agora vêm na planilha de controle */
    Object.keys(C).forEach(function (t) { var L = [['LOJA', 'COLABORADOR'].concat(H[t][0], ['OBSERVAÇÃO', 'SITUAÇÃO NO RH', 'MOTIVO DO RH'])]; X.lancs.forEach(function (l) { if (l.tipo !== t) return; (t === 'feriado' ? l.dados.nomes : [l.nome || 'Loja toda']).forEach(function (n) { L.push([lj(l.loja), n].concat(H[t][1](l.dados), [l.dados.obs || '', { ok: l.motivo ? 'Corrigido pela loja' : 'Sem mudança', editado: 'Editado', aprovado: 'Aprovado', barrado: 'RECUSADO' }[l.status], l.motivo])); }); }); folha(C[t], L); });
    folha('VALE COMPRAS', [['LOJA', 'COLABORADOR', 'RECEBE', 'PELA REGRA', 'MUDANÇA DA LOJA']].concat(X.vale.map(function (v) { return [lj(v.loja), v.nome, v.recebe ? 'SIM' : 'NÃO', v.por, v.motivo]; })));
    folha('DIVERGÊNCIAS', [['LOJA', 'COLABORADOR', 'O QUE CONFERIR', 'CONFERIDO']].concat(X.divergencias.map(function (d) { return [lj(d.loja), d.nome, d.texto, d.resolvida ? 'SIM' : 'NÃO']; })));
    return baixa(wb, 'Fechamento_' + P.id + '.xlsx');
  }).then(function () { avisa('Planilha pronta'); }, function (e) { avisa(e && e.code ? 'A planilha não foi baixada.' : e && e.message || 'Não consegui montar a planilha.'); });
}
function baixa(wb, nome) {
  var b = new Blob([window.XLSX.write(wb, { bookType: 'xlsx', type: 'array' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  if (X.gente && X.regras.quebraMin != null) api({ acao: 'rh_baixou', nome: nome }).catch(function () {});
  if (window.FOLHA_BAIXA) return window.FOLHA_BAIXA(nome, b);
  var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nome; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 9000);
}

/* ---------- toques ---------- */
var AC = {
  todos: function (b) { var c = $$('input', b.closest('form')), t = c.some(function (x) { return !x.checked; }); c.forEach(function (x) { x.checked = t; }); b.textContent = t ? 'Desmarcar todos' : 'Marcar todos'; quantos(); },
  abre: abre, fecha: function () { D.close(); }, volta: function () { tela = ''; pinta(); }, cols: function () { F.cols = !F.cols; pinta(); }, excelPlan: excelPlan,
  ficha: function (b) { ficha(b.dataset.l || X.loja, b.dataset.n); }, hist: function (b) { hist(b.dataset.l, b.dataset.n); }, pau: function (b) { F.pau = F.pau === b.dataset.k ? '' : b.dataset.k; pinta(); },
  abreConf: function () { F.conf = !F.conf; },
  poeLoja: function (b) { var s = $('select', b.parentNode); if (!s.value) { s.focus(); return avisa('Escolha a loja antes.'); } destino([{ nome: b.dataset.n, codigo: b.dataset.k, destino: s.value }], nm(b.dataset.n) + ' está em ' + lj(s.value)); },
  saiu: function (b) { destino([{ nome: b.dataset.n, codigo: b.dataset.k, destino: 'saiu' }], 'Marcado como não trabalha mais'); }, voltaConf: function (b) { destino([{ nome: b.dataset.n, codigo: b.dataset.k, destino: '' }], 'Voltou para a lista'); },
  saiuTodos: function () { var L = X.conferir.filter(function (c) { return !c.destino; }).map(function (c) { return { nome: c.nome, codigo: String(c.codigo), destino: 'saiu' }; }); janela('Marcar ' + pl(L.length, 'nome', 'nomes') + ' como não trabalham mais?', '<p>Eles saem da lista e não aparecem para as lojas. Dá para desfazer um a um.</p>', 'Marcar', function () { destino(L, 'Lista concluída'); }); },
  pessoa: function (b) { formPessoa(b.dataset.l, b.dataset.n); },
  socio: function () { janela('Incluir sócio', '<label>Nome<input name="n" maxlength="120" required></label><label>Salário<input name="v" inputmode="decimal" placeholder="0,00" required></label>', 'Incluir', function (f) { var v = numero(f.elements.v.value); if (!(v > 0)) { $('.erro', f).textContent = 'Informe o salário.'; return; } poeFolha('socios', f.elements.n.value.replace(/\s+/g, ' ').trim().toUpperCase(), { salario: v }, '', false); }); },
  desligar: function (b) { var l = b.dataset.l, n = b.dataset.n; janela('Desligar ' + esc(nm(n)) + '?', '<label>Último dia de trabalho<input type="date" name="d" required value="' + (b.dataset.d || X.agora.slice(0, 10)) + '"></label><p class="mute">Dá para reativar depois. Os lançamentos já feitos continuam.</p>', 'Desligar', function (f) { manda({ acao: 'rh_pessoa', op: 'desligar', loja: l, quem: n, saida: f.elements.d.value }, 'Desligado'); }, 1); },
  reativar: function (b) { manda({ acao: 'rh_pessoa', op: 'reativar', loja: b.dataset.l, quem: b.dataset.n }, 'Reativado'); }, passo: function (b) { tela = b.dataset.t; pinta(); }, proximo: proximo, novo: function (b) { formLoja(null, b.dataset.n); },
  sair: function () { if (fila.length) return avisa('Salvando o que falta. Toque em Sair de novo em instantes.'); sai(); },
  edita: function (b) { formLoja(X.lancs.filter(function (l) { return l.id === b.dataset.id; })[0]); },
  tira: function (b) { var id = b.dataset.id; janela('Remover este lançamento?', '', 'Remover', function () {
    naHora({ acao: 'loja_excluir', id: id }, function (x) {
      var l = x.lancs.filter(function (y) { return y.id === id; })[0]; if (!l) return; x.lancs = x.lancs.filter(function (y) { return y !== l; });
      if (l.tipo === 'vale') x.vale.forEach(function (v) { if (v.id === id) { v.recebe = !v.recebe; v.id = ''; v.motivo = ''; } });
      else x.feitos[l.tipo] = !!(x.envio.nada && x.envio.nada[l.tipo]) || l.tipo !== 'feriado' && x.lancs.some(function (y) { return y.tipo === l.tipo; });
    }, function () { avisa('Removido'); });
  }, 1); },
  nada: function () { var t = tela; naHora({ acao: 'loja_nada', tipo: t, sim: true }, function (x) { x.envio.nada = x.envio.nada || {}; x.envio.nada[t] = true; x.feitos[t] = true; }, proximo); },
  vale: function (b) { var n = b.dataset.n, r = !!b.dataset.r; janela(esc(nm(n)) + (r ? ' deve receber?' : ' não deve receber?'), '<label>Por quê?<textarea name="m" rows="3" maxlength="300" required></textarea></label>', r ? 'Deve receber' : 'Não deve receber', function (f) { salvaLanc({ acao: 'loja_salvar', tipo: 'vale', nome: n, dados: { recebe: r, motivo: f.elements.m.value } }, function () { avisa('Mudado'); }); }); },
  responder: function (b) { antes = {}; manda({ acao: 'loja_dados', loja: b.dataset.l }); },
  painel: function () { manda({ acao: 'rh_dados' }, function () { tela = ''; }); },
  enviar: function () { if (peloRH()) return manda({ acao: 'loja_enviar' }, festeja); janela('Enviar ao RH?', '<p>Confira se está tudo certo. Dá para corrigir até o fim do prazo.</p>', 'Enviar', function () { manda({ acao: 'loja_enviar' }, festeja); }); },
  viRecusa: function () { vistas(recusas.L); D.close(); },
  espia: function () { vendo = true; pinta(); },
  lacre: function () { vendo = false; tela = ''; pinta(); },
  reviu: function () { var v = vez; if (preso) return; manda({ acao: 'loja_dados', periodo: '' }, function () { if (v === vez) avisa(X.aberto ? 'O RH reabriu. Pode lançar' : 'Continua encerrado'); }); },
  verRecusa: function (b) { vistas(recusas.L); D.close(); vendo = true; tela = b.dataset.t; pinta(); },
  corrigir: function () { manda({ acao: 'loja_corrigir' }, peloRH() ? 'Mude o que precisar e conclua de novo' : 'Mude o que precisar e envie de novo'); },
  mapa: function (b) { F.loja = b.dataset.l; F.tipo = b.dataset.t === 'vale' ? '' : b.dataset.t; aba = b.dataset.t === 'vale' ? 'vale' : b.dataset.t === 'valor' && X.folha ? 'plan' : 'lancs'; F.plan = F.loja; pinta(); },
  aba: function (b) { aba = b.dataset.t; pinta(); }, verres: function () { F.res = !F.res; pinta(); }, excel: excel,
  resolver: function (b) { var k = b.dataset.k, s = !!b.dataset.s; naHora({ acao: 'rh_resolver', chave: k, sim: s }, function (x) { x.divergencias.forEach(function (d) { if (d.chave === k) d.resolvida = s; }); }); },
  aprovar: function (b) { aprova([b.dataset.id]); },
  aprovaTodos: function () {
    var ls = X.lancs.filter(function (l) { return (!F.loja || l.loja === F.loja) && (!F.tipo || l.tipo === F.tipo) && l.status === 'ok' && !l.pend; }); if (!ls.length) return;
    janela('Aprovar ' + pl(ls.length, 'lançamento', 'lançamentos') + '?', '<p>' + (F.loja ? esc(lj(F.loja)) : 'Todas as lojas') + ', ' + (F.tipo ? TIPOS[F.tipo].toLowerCase() : 'todos os tipos') + '. A loja não consegue mais mudar o que for aprovado. Você pode voltar atrás em cada um.</p>', 'Aprovar', function () { aprova(ls.map(function (l) { return l.id; })); });
  },
  tratar: function (b) { tratar(b.dataset.id); },
  tVoltar: function (b) { trataLanc({ acao: 'rh_tratar', op: 'voltar', id: b.dataset.id }, 'Voltou ao que a loja informou'); },
  tBarrar: function (b) { var id = b.dataset.id; janela('Recusar lançamento', MOT, 'Recusar', function (f) { trataLanc({ acao: 'rh_tratar', op: 'barrar', id: id, motivo: f.elements.rhMotivo.value }, 'Recusado. A loja vai ver o motivo'); }, 1); },
  tEditar: function (b) { var l = X.lancs.filter(function (x) { return x.id === b.dataset.id; })[0]; janela('Editar ' + UM[l.tipo], campos(l.tipo, l, pessoas(l.loja), per()) + MOT, 'Salvar', function (f) { var o = colhe(f, l.tipo, l); o.acao = 'rh_tratar'; o.op = 'editar'; o.id = l.id; o.motivo = f.elements.rhMotivo.value; trataLanc(o, 'Editado'); }); },
  lancar: function () {
    if (F.tipo === 'valor' && X.folha) { F.plan = F.loja || F.plan; aba = 'plan'; return pinta(); }
    if (!F.loja || !F.tipo || F.tipo === 'feriado') return avisa(F.tipo === 'feriado' ? doRHmesmo(F.loja) ? 'Responda o feriado em Conferir, no botão da ' + lj(F.loja) + '.' : 'O feriado é respondido pela loja. Depois você pode editar.' : 'Escolha a loja e o tipo nos filtros antes de lançar.');
    var t = F.tipo, j = F.loja; janela('Lançar ' + UM[t] + ', ' + esc(lj(j)), campos(t, null, pessoas(j), per()), 'Salvar', function (f) { if (t === 'falta') return salvaFaltas(f, { acao: 'rh_lancar', loja: j }); var o = colhe(f, t); o.acao = 'rh_lancar'; o.tipo = t; o.loja = j; salvaLanc(o, function () { avisa('Lançado'); }); }); marcaDias();
  },
  reabrir: function (b) { var l = b.dataset.l; janela('Reabrir para ' + esc(lj(l)), '<div class="g2"><label>Até o dia<input type="date" name="d" value="' + X.agora.slice(0, 10) + '" required></label><label>Horário<input type="time" name="h" value="18:00" required></label></div>', 'Reabrir', function (f) { manda({ acao: 'rh_reabrir', loja: l, ate: f.elements.d.value + 'T' + f.elements.h.value }, 'Loja reaberta'); }); },
  encerrar: function () { var a = per().status !== 'aberto'; janela(a ? 'Reabrir o período?' : 'Encerrar o período?', '<p>' + (a ? 'As lojas dentro do prazo voltam a poder lançar.' : 'Nenhuma loja vai conseguir lançar, nem as que foram reabertas.') + '</p>', a ? 'Reabrir' : 'Encerrar', function () { manda({ acao: 'rh_fechar', abrir: a }, a ? 'Período reaberto' : 'Período encerrado'); }); },
  periodo: function (b) { formPeriodo(b.dataset.id); }, maisfer: function () { $('#fers').insertAdjacentHTML('beforeend', linhaFer({ data: '', nome: '' })); }, menosfer: function (b) { b.parentNode.remove(); },
  importar: function () { $('#fArq').click(); },
  senha: function (b) { var l = b.dataset.l, u = b.dataset.u, novo = l && !X.acessos.some(function (a) { return a.usuario === l; }); if (novo) return manda({ acao: 'rh_senha', loja: l }, mostraSenha); janela('Trocar a senha?', '<p>A senha atual de ' + esc(l ? lj(l) : u) + ' para de funcionar na hora.</p>' + (l ? '' : SUA), 'Trocar', function (f) { manda({ acao: 'rh_senha', loja: l, confere: f.elements.sua && f.elements.sua.value.trim(), usuario: u, nome: u && (X.acessos.filter(function (a) { return a.usuario === u; })[0] || {}).nome }, function (j) { if (S) mostraSenha(j); }); }); },
  copia: copia, abreNomes: function () { abreNomes(); }, poeNome: function (b) { poeNome(b.dataset.n); $('.esc', D).focus({ preventScroll: true }); },
  ligaCodigo: function () { janela('Ligar o código no celular', '<p>Instale no celular um aplicativo autenticador, como o Google Authenticator ou o Microsoft Authenticator. Depois confirme sua senha.</p>' + SUA, 'Continuar', function (f) { manda({ acao: 'rh_codigo', op: 'criar', senha: f.elements.sua.value.trim() }, function (j) { mostraCodigo(j.segredo); delete j.segredo; }); }); },
  tiraCodigo: function () { janela('Desligar o código?', '<p>A entrada volta a pedir só a senha.</p>' + SUA, 'Desligar', function (f) { manda({ acao: 'rh_codigo', op: 'tirar', senha: f.elements.sua.value.trim() }, 'Código desligado'); }); },
  todas: function () {
    var ls = X.lojas.filter(function (l) { return !l.rh; }), falta = ls.filter(function (l) { return !X.acessos.some(function (a) { return a.usuario === l.id; }); });
    if (falta.length) return criaTodas(falta);
    janela('Trocar a senha de todas?', '<p>As senhas atuais das ' + ls.length + ' lojas param de funcionar na hora.</p>', 'Trocar todas', function () { criaTodas(ls); });
  },
  novorh: function () { janela('Novo acesso do RH', '<label>Nome<input name="n" maxlength="60" required></label><label>Usuário para entrar<input name="u" maxlength="40" autocapitalize="none" required></label>' + SUA, 'Criar', function (f) { manda({ acao: 'rh_senha', confere: f.elements.sua.value.trim(), nome: f.elements.n.value, usuario: f.elements.u.value }, mostraSenha); }); }
};
/* acorda o servidor enquanto a pessoa digita a senha */
function acorda() { if (!S && API && !window.FOLHA_TESTE) try { fetch(API, { method: 'POST', body: '{"acao":"oi"}' }).catch(function () {}); } catch (e) {} }
/* andar pela tela não espera o servidor */
var LIVRES = { volta: 1, passo: 1, proximo: 1, aba: 1, abreNomes: 1, poeNome: 1, fecha: 1, novo: 1, edita: 1, cols: 1, hist: 1, pau: 1, mapa: 1, verres: 1, todos: 1, copia: 1 };
document.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (b && AC[b.dataset.a] && (!preso || LIVRES[b.dataset.a])) AC[b.dataset.a](b); });
document.addEventListener('submit', function (e) {
  e.preventDefault(); var f = e.target;
  if (f.id === 'fLogin') { if (preso) return; preso = true; $('#lErro').textContent = ''; $('.b', f).disabled = true; $('.b', f).textContent = 'Entrando…'; var u0 = sa($('#lU').value).toLowerCase().replace(/ +/g, '.'); api({ acao: 'login', usuario: u0, senha: $('#lS').value.trim(), codigo: $('#lN').value.trim(), passe: passes(u0), onde: onde() }).then(function (j) { preso = false; if (j.codigo) { $('#lC').hidden = false; $('#lN').required = true; $('#lN').focus(); $('.b', f).disabled = false; $('.b', f).textContent = 'Entrar'; return; } usou = Date.now(); if (j.passe) passes(u0, j.passe); poe({ s: j.s, papel: j.papel, nome: j.nome, u: u0 }); if (j.dados) X = j.dados; pinta(); abertura(j.nome); }, function (x) { preso = false; $('#lErro').textContent = x.message; treme($('.cartao')); $('.b', f).disabled = false; $('.b', f).textContent = 'Entrar'; }); }
  else if (f.id === 'fDlg' && $('[data-obrig]', f) && !$('[data-obrig]', f).value) { $('.erro', f).textContent = 'Escolha o colaborador.'; abreNomes(true); treme(D); }
  else if (f.id === 'fDlg') { if (salvar) { $('.erro', f).textContent = ''; salvar(f); if (D.open && $('.erro', f) && $('.erro', f).textContent) treme(D); } else D.close(); }
  else if (f.dataset.f === 'feriado') salvaLanc({ acao: 'loja_salvar', tipo: 'feriado', dados: { data: f.dataset.d, nomes: $$('input:checked', f).map(function (x) { return x.value; }) } }, function () { if (X.feitos.feriado) proximo(); avisa('Respondido'); });
  else if (f.dataset.f === 'regras') { var r = {}; $$('input', f).forEach(function (x) { r[x.name] = x.value; }); manda({ acao: 'rh_regras', regras: r }, 'Regras salvas'); }
});
function quantos() { $$('form[data-f=feriado]').forEach(function (f) { var q = $('.quantos', f), n = $$('input:checked', f).length; if (q) q.textContent = n ? '(' + pl(n, 'trabalhou', 'trabalharam') + ')' : '(ninguém trabalhou)'; }); }
document.addEventListener('change', function (e) {
  quantos(); marcaDias(); if ($('#fDlg .cal')) $('#fDlg .erro').textContent = '';
  var t = e.target; if (t.id === 'sPer') manda({ acao: 'rh_dados', periodo: t.value });
  if (t.id === 'sLoja') { F.loja = t.value; pinta(); } if (t.id === 'sSit') { F.sit = t.value; pinta(); } if (t.id === 'sTipo') { F.tipo = t.value; pinta(); } if (t.id === 'sMet') { F.met = t.value; pinta(); }
  if (t.id === 'sPlan') { F.plan = t.value; pinta(); } if (t.id === 'sRank') { F.rank = t.value; pinta(); } if (t.id === 'sCampo') { F.campo = t.value; pinta(); }
  if (t.dataset.c && t.closest('form[data-f=plan]')) celula(t);
  if (t.id === 'fArq' && t.files.length) { importar([].slice.call(t.files)); t.value = ''; }
});
/* na planilha: Enter e setas andam pelas linhas, como no Excel */
document.addEventListener('keydown', function (e) {
  var i = e.target, d = e.key === 'Enter' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (!d || !i.dataset || !i.dataset.c || i.type === 'month') return;
  e.preventDefault(); var v = $$('[data-c="' + i.dataset.c + '"]', i.form).filter(function (x) { return !x.disabled; }), p = v[v.indexOf(i) + d]; if (p) { p.focus(); if (p.select && p.type === 'text') p.select(); } else i.blur();
});
acorda();
window.FOLHA = { abertura: abertura, entrar: function (s, nome) { vez++; livre(); esquece(); poe(s); X = null; tela = ''; vendo = perdeu = false; aba = 'conferir'; if (D.open) D.close(); pinta(); if (nome) abertura(nome); }, ler: lerArquivo };
pinta();
try { if (!sessionStorage.getItem('mf-folha-ab')) { sessionStorage.setItem('mf-folha-ab', '1'); abertura(); } } catch (e) {}
})();
