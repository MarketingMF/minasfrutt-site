/* Fechamento da folha: tela da loja (celular) e do RH. Fala com o Apps Script do RH.
   Quem decide o que cada pessoa vê e pode mudar é o servidor; aqui não há senha nem nome de colaborador. */
(function () {
'use strict';
if (window.top !== window.self && !window.FOLHA_TESTE) { document.documentElement.innerHTML = ''; return; }
var API = document.documentElement.getAttribute('data-api') || '', KS = 'mf-folha-s';
var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
var E = $('#app'), D = $('#dlg'), A = $('#aviso');
var S = le(), X = null, tela = '', aba = 'conferir', F = { loja: '', tipo: '', met: 'faltas', res: false }, preso = false, vez = 0, salvar = null;
var TIPOS = { falta: 'Faltas', ferias: 'Férias', rescisao: 'Rescisão', atestado: 'Atestados não lançados', feriado: 'Feriado', valor: 'Ajuda de custo, gratificação, bônus e quebra de caixa', vale: 'Vale compras', outro: 'Outros' };
var UM = { falta: 'falta', ferias: 'férias', rescisao: 'rescisão', atestado: 'atestado', feriado: 'feriado', valor: 'valor', vale: 'vale compras', outro: 'outro assunto' };
var DICA = {
  falta: 'Quem faltou no período. O RH usa para abonar ou descontar.', ferias: 'Quem sai de férias.', rescisao: 'Quem saiu ou vai sair.',
  atestado: 'Só os que ainda não estão no Sólides. Envie também o documento pelo Portal Sólides: sem ele, os dias são descontados.',
  feriado: 'Marque todos que trabalharam, inclusive gerente, subgerente e encarregado.', valor: 'Diga se é fixo e quem aprovou. O RH pode barrar o que não tiver aprovação.',
  vale: 'A lista já vem pronta pela regra de faltas e atestados. Confira e, se discordar, mude com o motivo.', outro: 'Qualquer outra coisa que mexe com a folha.'
};
var ORDEM = Object.keys(TIPOS), MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
var CERTO = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5l3.4 3.4L13 5"/></svg>', SETA = '<svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg>';

function ic(d) { return '<svg class="ic" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }
var IC = {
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
function pede(o, vez2) {
  var c = window.AbortController ? new AbortController() : null, le = SO_LE[o.acao], fora;
  var tempo = new Promise(function (ok, no) { fora = setTimeout(function () { no(1); if (c) c.abort(); }, le ? window.FOLHA_LIMITE || 20000 : 60000); });
  var ida = fetch(API, { method: 'POST', body: JSON.stringify(o), signal: c ? c.signal : undefined }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) { try { return JSON.parse(t); } catch (e) { throw new Error('O servidor não respondeu como esperado. Tente de novo; se continuar, avise o RH.'); } });
  return Promise.race([ida, tempo]).then(function (j) { clearTimeout(fora); return j; }, function (e) {
    clearTimeout(fora);
    if (e === 1 && le && !vez2) { var b = $('#fLogin .b'); if (b && b.disabled) b.textContent = 'Ainda entrando…'; return pede(o, 1); }
    if (e === 1) { e = new Error(le ? 'O servidor demorou demais para responder. Tente de novo.' : 'O servidor demorou demais. Confira se foi salvo antes de tentar de novo.'); e.rede = 1; throw e; }
    if (!e || !e.message || e instanceof TypeError) { e = new Error('Sem conexão agora. Tente de novo.'); e.rede = 1; } throw e;
  });
}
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
function naHora(o, aplica, depois) {
  if (preso) return; completa(o);
  if (!fila.length) { base = X; X = copiaX(base); }
  var op = { o: o, aplica: aplica, volta: null };
  /* guarda a janela preenchida, para devolver se não salvar */
  if (D.open) { var caixa = document.createDocumentFragment(), fn = salvar; while (D.firstChild) caixa.appendChild(D.firstChild); D.close(); op.volta = function () { D.textContent = ''; D.appendChild(caixa); salvar = fn; D.showModal(); }; }
  fila.push(op); aplica(X); marca(); pinta(); if (depois) depois(); roda();
}
function roda() {
  if (salvando || !fila.length) return; salvando = true;
  var v = vez, op = fila[0];
  api(op.o).then(function (j) { if (v !== vez) return; base = j; base.t0 = Date.now(); passou(op); }, function (e) {
    if (v !== vez) return; if (!S || !X) return esquece();
    /* sem resposta não dá para saber se salvou: pergunta ao servidor antes de tirar da tela */
    var foi = false;
    return (e.rede ? api({ acao: S.papel === 'rh' && !peloRH() ? 'rh_dados' : 'loja_dados', periodo: op.o.periodo, loja: op.o.loja }).then(function (j) { if (v !== vez) return; var o = op.o, conta = function (x) { return x.lancs.filter(function (l) { return l.tipo === o.tipo && l.nome === o.nome; }).length; }; foi = !o.id && o.nome && o.dados && conta(j) > conta(base); base = j; base.t0 = Date.now(); }, function () {}) : Promise.resolve()).then(function () { if (v !== vez || !S || !X) return; if (foi) passou(op); else recusou(op, e); });
  }).then(function () { if (v !== vez || !fila.length && !esperas.length) return; roda(); if (!fila.length) { var es = esperas, f = falhou; esperas = []; falhou = false; es.forEach(function (p) { if (f) p.no(new Error()); else p.ok(); }); } });
}
function recusou(op, e) {
    falhou = true; passou(op);
    if (op.volta && !D.open) { op.volta(); var x = $('.erro', D); if (x) { x.textContent = 'Não foi salvo. ' + e.message; x.scrollIntoView({ block: 'nearest' }); return; } }
    avisa('Não foi salvo. ' + e.message, 8000);
}
function passou() { salvando = false; fila.shift(); marca(); X = copiaX(base); fila.forEach(function (f) { f.aplica(X); }); repinta(); }
function esquece() { var es = esperas; fila = []; salvando = false; falhou = false; esperas = []; marca(); es.forEach(function (p) { p.no(new Error()); }); }
function esvazia() { return fila.length ? new Promise(function (ok, no) { esperas.push({ ok: ok, no: no }); }) : Promise.resolve(); }
/* redesenha sem atrapalhar quem está no meio de um toque ou de um formulário */
function repinta() {
  if (dedo) { setTimeout(repinta, 60); return; } if (!X) return;
  var foco = document.activeElement, ant = $$('form', E).map(function (f) { return $$('input', f).map(function (i) { return { v: i.value, c: i.checked, m: i.checked !== i.defaultChecked || i.value !== i.defaultValue, f: i === foco }; }); }), ab = $$('details', E).map(function (d) { return d.open; });
  pinta();
  $$('form', E).forEach(function (f, a) { $$('input', f).forEach(function (i, b) { var x = ant[a] && ant[a][b]; if (!x) return; if (x.m) { if (i.type === 'checkbox') i.checked = x.c; else i.value = x.v; } if (x.f) i.focus({ preventScroll: true }); }); });
  $$('details', E).forEach(function (d, i) { if (ab[i]) d.open = true; }); quantos();
}
document.addEventListener('pointerdown', function () { dedo = true; }, true);
['pointerup', 'pointercancel'].forEach(function (n) { document.addEventListener(n, function () { setTimeout(function () { dedo = false; }, 30); }, true); });
addEventListener('beforeunload', function (e) { if (fila.length) { e.preventDefault(); e.returnValue = ''; } });
/* o que cada toque muda na tela antes de o servidor confirmar */
function poeLanc(o) {
  var id = '~' + ++pend;
  return function (x) {
    var ls = x.lancs, j = o.loja || x.loja, l = ls.filter(function (y) { return y.loja === j && y.tipo === o.tipo && (o.id ? y.id === o.id : o.tipo === 'feriado' ? y.dados.data === o.dados.data : o.tipo === 'vale' && y.nome === o.nome); })[0];
    if (!l) { l = { id: id, loja: j, tipo: o.tipo, status: 'ok', original: null, motivo: '' }; ls.push(l); }
    l.nome = o.nome || ''; l.dados = o.dados; l.pend = true;
    if (o.tipo === 'vale') x.vale.forEach(function (v) { if (v.nome === o.nome && (!v.loja || v.loja === j)) { v.recebe = o.dados.recebe; v.motivo = o.dados.motivo; v.id = l.id; } });
    if (!x.feitos || o.tipo === 'vale') return;
    if (x.envio.nada) delete x.envio.nada[o.tipo];
    x.feitos[o.tipo] = o.tipo !== 'feriado' || x.periodo.feriados.every(function (f) { return ls.some(function (y) { return y.tipo === 'feriado' && y.dados.data === f.data; }); });
  };
}
function salvaLanc(o, depois) { naHora(o, poeLanc(completa(o)), depois); }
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
  return esvazia().then(function () { return api(o); }).then(function (j) { if (v !== vez) return; X = j; D.close(); pinta(); if (typeof ok === 'function') ok(j); else if (ok) avisa(ok); })
    .catch(function (e) { if (v !== vez || !e.message) return; var x = D.open && $('.erro', D); if (x) { x.textContent = e.message; x.scrollIntoView({ block: 'nearest' }); } else if ($('#lErro')) $('#lErro').textContent = e.message; else if (!X) falha(e.message); else avisa(e.message); })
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
  function abreJa() { if (saiu) return; saiu = true; d.classList.add('vai'); document.body.classList.remove('abrindo'); setTimeout(tira, 1150); }
  function olha() { if (saiu || !d.isConnected) return; var t = Date.now() - ini; if (t > 8000 || t > (nome ? 1300 : 2500) && (!S || X || !preso)) abreJa(); else setTimeout(olha, 80); }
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
    '<div class="cartao"><form id="fLogin"><label>Usuário<input id="lU" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="60" required></label><label>Senha<input id="lS" type="password" autocomplete="current-password" maxlength="100" required></label><p class="erro" id="lErro" role="alert"></p><button class="b cheio">Entrar</button></form><p class="mute">Esqueceu a senha? Peça uma nova ao RH.</p></div></main>';
}
/* as animações de entrada só tocam quando a tela muda; salvar algo na mesma tela não repete */
var CALMO = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
function pinta() {
  var y = scrollY, k = (S ? S.papel : '') + (peloRH() ? X.loja : '') + tela + '/' + aba + (X ? '' : '?'), outra = pinta.k !== k;
  var i0 = ORDEM.indexOf(pinta.t || ''), i1 = ORDEM.indexOf(tela);
  E.className = !outra ? '' : i1 < i0 ? 'entra volta' : 'entra'; pinta.k = k; pinta.t = tela;
  if (!S) return login(); if (!X) return abre();
  if (S.papel === 'rh' && !X.loja) pintaRH(); else pintaLoja();
  var on = $('.abas [aria-pressed=true]');
  if (on) { var x = on.offsetLeft, p = $('.pino', on), de = pinta.x; if (de != null && de !== x && !CALMO && p.animate) p.animate([{ transform: 'translateX(' + (de - x) + 'px)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.9,.25,1)' }); pinta.x = x; }
  relogio(); scrollTo(0, outra ? 0 : y);
}
/* quanto falta para o prazo, contado pelo relógio do servidor */
function relogio() {
  var r = $('#resta'); if (!r || !X) return;
  if (X.t0 == null) X.t0 = Date.now();
  var m = Math.floor((Date.parse(r.dataset.p + ':00Z') - Date.parse(X.agora + ':00Z') - (Date.now() - X.t0)) / 6e4), h = Math.floor(m / 60);
  r.innerHTML = m < 0 ? 'Encerrado' : h >= 72 ? Math.floor(h / 24) + '<small>dias</small>' : h ? h + '<small>h</small> ' + ('0' + m % 60).slice(-2) + '<small>min</small>' : m + '<small>min</small>';
}
setInterval(relogio, 15000);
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
  if (l.status === 'ok') return '';
  return '<div class="rh"><b class="' + (l.status === 'barrado' ? 'ruim' : '') + '">' + (l.status === 'barrado' ? 'Barrado pelo RH' : 'Editado pelo RH') + '</b><br>' + esc(l.motivo) + (l.original ? '<br><span class="mute">Antes: ' + (l.original.nome !== l.nome ? esc(nm(l.original.nome)) + ', ' : '') + esc(resumo(l, l.original.dados)) + '</span>' : '') + '</div>';
}

/* ---------- loja ---------- */
function pintaLoja() {
  var P = X.periodo;
  if (!P) { E.innerHTML = capa('', 0) + '<main class="c loja"><div class="vazio"><b>Nenhum fechamento aberto</b><p>Quando o RH abrir o período, ele aparece aqui.</p></div></main>'; return; }
  var n = ORDEM.filter(function (t) { return X.feitos[t]; }).length, enviado = X.envio.status === 'enviado', muda = X.aberto && !enviado, rh = peloRH();
  if (tela) return pintaPasso(muda);
  var prazo = X.envio.reabertoAte && X.envio.reabertoAte > P.prazo ? X.envio.reabertoAte : P.prazo, falta = ORDEM.filter(function (t) { return !X.feitos[t]; });
  var h = capa(rh ? (enviado ? '<h1>' + esc(X.nome) + ' concluída</h1><p>Em ' + hora(X.envio.enviadoEm) + '.' + (X.aberto ? ' Dá para corrigir enquanto o período estiver aberto.' : '') + '</p>' + (X.aberto ? '<button class="b" data-a="corrigir">Corrigir</button>' : '') :
    X.aberto ? '<h1>' + esc(X.nome) + '</h1><p>Quem responde é o RH. O prazo das lojas não vale aqui: dá para mexer até encerrar o período.</p>' : '<h1>Período encerrado</h1><p>Para mudar algo, reabra o período em Ajustes.</p>') : enviado ? '<h1>Enviado ao RH</h1><p>Recebido em ' + hora(X.envio.enviadoEm) + '.' + (X.aberto ? ' Dá para corrigir até ' + hora(prazo) + '.' : '') + '</p>' + (X.aberto ? '<button class="b" data-a="corrigir">Corrigir</button>' : '') :
    X.aberto ? '<p>Tempo para responder</p><h1 id="resta" data-p="' + prazo + '"></h1><p>Responda até ' + hora(prazo) + '. Depois o período é bloqueado.</p>' : '<h1>Fechamento bloqueado</h1><p>O prazo terminou em ' + hora(prazo) + '. Se faltou algo, fale com o RH.</p>', 1) + '<main class="c loja"><div class="anda"><b>' + n + ' de ' + ORDEM.length + ' itens respondidos</b>' + trilha() + '</div>';
  if (P.aviso && !enviado && !rh) h += '<p class="nota">' + ic('M4 10v4h3l7 4V6l-7 4zM18 9.5a4 4 0 0 1 0 5') + '<span><b>Recado do RH</b>' + esc(P.aviso) + '</span></p>';
  function linhas(ts) { return '<ul class="passos">' + ts.map(function (t, i) {
    var ls = X.lancs.filter(function (l) { return l.tipo === t; }), b = ls.filter(function (l) { return l.status !== 'ok'; }).length, s;
    if (t === 'feriado') s = !P.feriados.length ? 'Sem feriado neste período' : X.feitos[t] ? 'Respondido' : P.feriados.map(function (f) { return esc(f.nome) + ', ' + br(f.data); }).join('; ');
    else if (t === 'vale') { var q = X.vale.filter(function (v) { return !v.recebe; }).length; s = q ? pl(q, 'pessoa não recebe', 'pessoas não recebem') : 'Todos recebem'; }
    else s = ls.length ? pl(ls.length, 'lançamento', 'lançamentos') : X.feitos[t] ? 'Nada a informar' : { falta: 'Quem faltou no período', ferias: 'Quem vai sair de férias', rescisao: 'Quem saiu ou vai sair', atestado: 'O que não está no Sólides', valor: 'Valores a mais no pagamento', outro: 'Qualquer outro assunto' }[t];
    var nov = X.feitos[t] && antes[t] === false; return '<li style="--i:' + i + '"><button data-a="passo" data-t="' + t + '" class="' + (X.feitos[t] ? 'f' : muda && t === falta[0] ? 'prox' : '') + (nov ? ' novo' : '') + '"><span class="q">' + (X.feitos[t] ? ic('M5 12.5l4.5 4.5L19 7') : IC[t]) + '</span><span><b>' + CURTO[t] + '</b><small>' + s + (b ? '<br><span class="ruim">O RH mexeu em ' + b + '</span>' : '') + '</small></span>' + SETA + '</button></li>';
  }).join('') + '</ul>'; }
  var feitos = ORDEM.filter(function (t) { return X.feitos[t]; });
  if (falta.length) h += '<h2>' + (muda ? 'Falta responder' : 'Ficou sem resposta') + '</h2>' + linhas(falta);
  if (feitos.length) h += '<h2>' + (enviado ? rh ? 'O que foi informado' : 'O que você informou' : 'Respondido') + '</h2>' + linhas(feitos);
  h += '</main>';
  if (muda) h += '<div class="pe">' + (falta.length ? '<button class="b cheio" data-a="passo" data-t="' + falta[0] + '" id="segue">' + (n ? 'Continuar' : 'Começar') + '</button>' : '<button class="b cheio" data-a="enviar">' + (rh ? 'Concluir' : 'Enviar ao RH') + '</button>') + '</div>';
  E.innerHTML = h; ORDEM.forEach(function (t) { antes[t] = !!X.feitos[t]; });
}
var CURTO = { falta: 'Faltas', ferias: 'Férias', rescisao: 'Rescisão', atestado: 'Atestados', feriado: 'Feriado', valor: 'Ajuda de custo e bônus', vale: 'Vale compras', outro: 'Outros' };
var antes = {};
function capa(corpo, cheia) {
  return '<header class="capa">' + marcas() + '<div class="l1"><div><b>' + esc(X.nome) + '</b><small>' + (X.periodo ? 'Folha de ' + mes(X.periodo.id).toLowerCase() : 'Fechamento da folha') + '</small></div>' + (peloRH() ? '<button data-a="painel">Voltar ao painel</button>' : '<button data-a="sair">Sair</button>') + '</div>' + (cheia ? '<div class="txt">' + corpo + '</div>' + regua(X.periodo, X.porDia) : '') + '</header>';
}
function pintaPasso(muda) {
  var t = tela, ls = X.lancs.filter(function (l) { return l.tipo === t; }), P = X.periodo, h = '<header class="capa passo"><div class="l1"><button class="volta" data-a="volta" aria-label="Voltar para a lista">' + ic('M15 5l-7 7 7 7') + '</button><div><b>' + esc(X.nome) + '</b><small>Item ' + (ORDEM.indexOf(t) + 1) + ' de ' + ORDEM.length + '</small></div></div>' + trilha(t) + '<h1>' + TIPOS[t] + '</h1><p>' + DICA[t] + '</p></header><main class="c loja">';
  if (t === 'feriado') {
    if (!P.feriados.length) h += '<div class="vazio"><b>Sem feriado neste período</b></div>';
    P.feriados.forEach(function (f) {
      var l = ls.filter(function (x) { return x.dados.data === f.data; })[0], on = l ? l.dados.nomes : [], pode = muda && (!l || l.status === 'ok');
      h += '<form data-f="feriado" data-d="' + f.data + '"><div class="cab"><div><h2>' + esc(f.nome) + '</h2><p class="mute">' + brA(f.data) + ', ' + semana(f.data) + (l ? '. <span class="ok">Salvo</span>' : '') + '</p></div>' + (pode ? '<button type="button" class="link" data-a="todos">Marcar todos</button>' : '') + '</div>' + (l ? doRH(l) : '') + '<div class="marca">' + X.pessoas.map(function (p) {
        return '<label><input type="checkbox" value="' + esc(p.nome) + '"' + (on.indexOf(p.nome) >= 0 ? ' checked' : '') + (pode ? '' : ' disabled') + '><span>' + esc(nm(p.nome)) + '</span></label>'; }).join('') + '</div>' + (pode ? '<div class="gruda"><button class="b cheio">Salvar <span class="quantos"></span></button></div>' : '') + '</form>';
    });
  } else if (t === 'vale') {
    var grupo = function (rec, tit) { var v = X.vale.filter(function (x) { return x.recebe === rec; }); return !v.length ? '' : '<h2>' + tit + ' <span class="mute">' + v.length + '</span></h2><div class="nomes">' + v.map(function (x) {
      var l = ls.filter(function (y) { return y.id === x.id; })[0];
      return '<div class="vl"><div><b>' + esc(nm(x.nome)) + '</b><small>' + [x.id ? (peloRH() ? 'Mudado pelo RH: ' : 'Mudado pela loja: ') + esc(x.motivo) : x.por ? esc(x.por.charAt(0).toUpperCase() + x.por.slice(1)) : '', x.afastado ? 'Está afastado no quadro, o RH confere' : ''].filter(Boolean).join('. ') + '</small></div>' + (l && l.pend ? '<small>Salvando…</small>' : muda && (!l || l.status === 'ok') ? '<button class="link" data-a="' + (x.id ? 'tira' : 'vale') + '" data-id="' + esc(x.id) + '" data-n="' + esc(x.nome) + '" data-r="' + (x.recebe ? '' : 1) + '">' + (x.id ? 'Desfazer' : 'Mudar') + '</button>' : '') + '</div>';
    }).join('') + '</div>'; };
    h += grupo(false, 'Não recebem') + grupo(true, 'Recebem') + ls.filter(function (l) { return l.status !== 'ok'; }).map(function (l) { return '<div class="lista">' + cartao(l) + '</div>'; }).join('');
    if (muda) h += '<div class="duo">' + (X.feitos.vale ? '<button class="b cheio" data-a="proximo">Próximo item</button>' : '<button class="b cheio" data-a="nada"' + (fila.length ? ' disabled>Atualizando a lista…' : '>Conferi a lista') + '</button>') + '</div>';
  } else {
    h += '<div class="lista">' + ls.map(function (l) { return cartao(l, muda); }).join('') + '</div>';
    if (!ls.length) h += X.feitos[t] ? '<div class="vazio"><b>Nada a informar</b><p>' + (peloRH() ? 'Se surgir algo, é só lançar.' : 'Foi o que você respondeu. Se lembrar de algo, é só lançar.') + '</p></div>' : muda ? '<div class="vazio"><b>' + { falta: 'Alguém faltou?', ferias: 'Alguém sai de férias?', rescisao: 'Alguém saiu ou vai sair?', atestado: 'Ficou algum atestado de fora?', valor: 'Algum valor a mais para pagar?', outro: 'Mais alguma coisa?' }[t] + '</b></div>' : '';
    if (t === 'falta' || t === 'atestado') { if (X.solides.length) h += '<details class="mute"><summary>Já estão no Sólides (' + X.solides.length + '), não precisa lançar</summary><ul>' + X.solides.map(function (a) { return '<li>' + esc(nm(a.nome)) + ', ' + br(a.inicio) + ', ' + (a.dias ? pl(a.dias, 'dia', 'dias') : esc(a.horas || 'algumas horas')) + '</li>'; }).join('') + '</ul></details>'; }
    if (muda) h += '<div class="duo"><button class="b' + (ls.length || X.feitos[t] ? '' : ' cheio') + '" data-a="novo">' + (ls.length ? 'Lançar mais' : 'Lançar ' + UM[t]) + '</button>' + (X.feitos[t] ? '<button class="b cheio" data-a="proximo">Próximo item</button>' : '<button class="b" data-a="nada">Nada a informar</button>') + '</div>';
  }
  E.innerHTML = h + '</main>'; quantos();
}
function cartao(l, muda) { return '<div class="it s-' + l.status + (l.pend ? ' pend' : '') + '"><b>' + esc(titulo(l)) + '</b><span class="d">' + esc(resumo(l)) + '</span>' + (l.dados.obs ? '<span class="mute">' + esc(l.dados.obs) + '</span>' : '') + doRH(l) + (l.pend ? '<span class="mute">Salvando…</span>' : muda && l.status === 'ok' ? '<div class="ac"><button class="link" data-a="edita" data-id="' + l.id + '">Editar</button><button class="link" data-a="tira" data-id="' + l.id + '">Remover</button></div>' : '') + '</div>'; }
function proximo() { var i = ORDEM.indexOf(tela), r = ORDEM.slice(i + 1).concat(ORDEM.slice(0, i)).filter(function (t) { return !X.feitos[t]; })[0]; tela = r || ''; pinta(); }

/* ---------- formulário de lançamento, usado pela loja e pelo RH ---------- */
function campos(t, l, pessoas, per) {
  var d = l ? l.dados : {}, o = '';
  function data(k, r, v) { return '<label>' + r + '<input type="date" name="' + k + '" value="' + esc(v || '') + '" required' + (t === 'falta' ? ' min="' + per.inicio + '" max="' + per.fim + '"' : '') + '></label>'; }
  function dias(v, r) { return '<label>' + (r || 'Quantos dias') + '<input type="number" name="dias" inputmode="numeric" min="1" step="1" value="' + esc(v) + '" required></label>'; }
  function escolha(k, r, op, v) { return '<label>' + r + '<select name="' + k + '" required><option value="">Escolha</option>' + op.map(function (x) { return '<option' + (x === v ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></label>'; }
  function obs(r) { return '<label>' + (r || 'Observação (se precisar)') + '<textarea name="obs" rows="2" maxlength="300">' + esc(d.obs) + '</textarea></label>'; }
  if (t === 'feriado') return '<div class="marca">' + pessoas.map(function (p) { return '<label><input type="checkbox" name="nomes" value="' + esc(p.nome) + '"' + (d.nomes && d.nomes.indexOf(p.nome) >= 0 ? ' checked' : '') + '>' + esc(nm(p.nome)) + '</label>'; }).join('') + '</div>';
  o = '<label>Colaborador<select name="nome"' + (t === 'outro' ? '' : ' required') + '><option value="">' + (t === 'outro' ? 'Loja toda' : 'Escolha') + '</option>' + pessoas.map(function (p) { return '<option value="' + esc(p.nome) + '"' + (l && l.nome === p.nome ? ' selected' : '') + '>' + esc(nm(p.nome)) + '</option>'; }).join('') + '</select></label>';
  if (t === 'falta') o += '<div class="g2">' + data('data', 'Dia da falta', d.data) + dias(d.dias || 1, 'Dias seguidos') + '</div><label class="lin"><input type="checkbox" name="justificada"' + (d.justificada ? ' checked' : '') + '>Tem justificativa</label>' + obs('Justificativa ou observação');
  if (t === 'ferias') o += '<div class="g2">' + data('inicio', 'Primeiro dia', d.inicio) + dias(d.dias || 30) + '</div>' + obs();
  if (t === 'rescisao') o += data('data', 'Data da rescisão', d.data) + escolha('motivo', 'Motivo', ['Pediu demissão', 'Dispensa sem justa causa', 'Dispensa por justa causa', 'Fim de contrato', 'Acordo'], d.motivo) + escolha('aviso', 'Aviso prévio', ['Trabalhado', 'Indenizado', 'Não se aplica'], d.aviso) + obs();
  if (t === 'atestado') o += '<div class="g2">' + data('inicio', 'Primeiro dia', d.inicio) + dias(d.dias || 1) + '</div>' + obs() + '<p class="mute">Não escreva a doença nem o CID.</p>';
  if (t === 'valor') o += escolha('item', 'Tipo', ['Ajuda de custo', 'Gratificação', 'Bônus', 'Quebra de caixa'], d.item) + '<label>Valor em reais<input name="valor" inputmode="decimal" placeholder="150,00" value="' + (d.valor ? String(d.valor.toFixed(2)).replace('.', ',') : '') + '" required></label><label class="lin"><input type="checkbox" name="fixo"' + (d.fixo ? ' checked' : '') + '>É fixo, todo mês</label><label>Quem aprovou<input name="aprovou" maxlength="120" placeholder="Supervisor e diretoria" value="' + esc(d.aprovou) + '"></label>' + obs('Motivo ou observação');
  if (t === 'vale') o += '<label class="lin"><input type="checkbox" name="recebe"' + (d.recebe ? ' checked' : '') + '>Recebe o vale compras</label><label>Motivo<input name="motivoVale" maxlength="300" value="' + esc(d.motivo) + '" required></label>';
  if (t === 'outro') o += '<label>O que o RH precisa saber<textarea name="texto" rows="4" maxlength="1000" required>' + esc(d.texto) + '</textarea></label>';
  return o;
}
function colhe(f, t, l) {
  var d = {}; if (t === 'feriado') return { nome: '', dados: { data: l.dados.data, nomes: $$('[name=nomes]:checked', f).map(function (x) { return x.value; }) } };
  $$('[name]', f).forEach(function (x) { if (x.name !== 'nome' && x.name !== 'rhMotivo') d[x.name] = x.type === 'checkbox' ? x.checked : x.value; });
  if (t === 'vale') { d.motivo = d.motivoVale; delete d.motivoVale; }
  if (d.valor) { var v = d.valor.replace(/[^\d.,]/g, ''); if (v.indexOf(',') >= 0) v = v.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, ''); d.valor = Number(v); }
  return { nome: f.nome ? f.elements.nome.value : '', dados: d };
}
function janela(t, corpo, botao, fn, perigo) {
  D.innerHTML = '<h2>' + t + '</h2><form id="fDlg">' + corpo + '<p class="erro" role="alert"></p><div class="duo" style="margin:0"><button type="button" class="b" data-a="fecha">' + (botao ? 'Cancelar' : 'Fechar') + '</button>' + (botao ? '<button class="b ' + (perigo ? 'perigo' : 'cheio') + '">' + botao + '</button>' : '') + '</div></form>';
  salvar = fn; if (!D.open) D.showModal();
}
function formLoja(l) {
  var t = l ? l.tipo : tela;
  janela((l ? 'Editar ' : 'Lançar ') + UM[t], campos(t, l, X.pessoas, X.periodo), 'Salvar', function (f) { var o = colhe(f, t, l); o.acao = 'loja_salvar'; o.tipo = t; if (l) o.id = l.id; salvaLanc(o, function () { avisa('Lançado'); }); });
}
/* ---------- RH ---------- */
function per() { return X.periodos.filter(function (p) { return p.id === X.periodo; })[0]; }
function pintaRH() {
  var P = per(), AB = [['conferir', 'Conferir'], ['lancs', 'Lançamentos'], ['vale', 'Vale'], ['comparar', 'Comparar'], ['ajustes', 'Ajustes']];
  if (!P) aba = 'ajustes';
  E.innerHTML = '<div class="painel"><header class="capa' + (aba === 'conferir' ? '' : ' curta') + '">' + marcas() + '<div class="l1"><b class="marcaf">Fechamento da folha</b>' +
    '<nav class="abas" aria-label="Telas do RH">' + AB.filter(function (a) { return P || a[0] === 'ajustes'; }).map(function (a) { return '<button data-a="aba" data-t="' + a[0] + '" aria-pressed="' + (aba === a[0]) + '">' + (aba === a[0] ? '<span class="pino"></span>' : '') + IC[a[0]] + '<span>' + a[1] + '</span></button>'; }).join('') + '</nav>' +
    (P ? '<select id="sPer" aria-label="Período">' + X.periodos.map(function (p) { return '<option value="' + p.id + '"' + (p.id === X.periodo ? ' selected' : '') + '>' + mes(p.id) + '</option>'; }).join('') + '</select>' : '') + '<button data-a="sair">Sair</button></div>' + (aba === 'conferir' ? capaRH(P) : '') + '</header><main class="c">' + { conferir: conferir, lancs: lancs, vale: valeRH, comparar: comparar, ajustes: ajustes }[aba]() + '</main></div>';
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
      var f = foi || e.passos[t], n = t === 'vale' ? X.vale.filter(function (v) { return v.loja === e.loja && !v.recebe; }).length : X.lancs.filter(function (l) { return l.loja === e.loja && l.tipo === t; }).length;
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
  var ls = X.lancs.filter(function (l) { return (!F.loja || l.loja === F.loja) && (!F.tipo || l.tipo === F.tipo); }).sort(function (a, b) { return ORDEM.indexOf(a.tipo) - ORDEM.indexOf(b.tipo) || (a.nome < b.nome ? -1 : 1); });
  return '<h1>' + pl(ls.length, 'lançamento', 'lançamentos') + '</h1>' + filtros(1) + (ls.length ? '<div class="cx"><table class="pilha"><thead><tr><th>Loja</th><th>Colaborador</th><th>Tipo</th><th>Informação</th><th></th></tr></thead><tbody>' + ls.map(function (l) {
    return '<tr class="it2"><td>' + sel(l.loja) + '</td><td><b>' + esc(titulo(l, per().feriados)) + '</b></td><td class="mute">' + esc(TIPOS[l.tipo].split(',')[0] === 'Ajuda de custo' ? 'Valor' : TIPOS[l.tipo]) + '</td><td>' + (l.status === 'barrado' ? '<s>' + esc(resumo(l)) + '</s>' : esc(resumo(l))) + (l.dados.obs ? '<br><span class="mute">' + esc(l.dados.obs) + '</span>' : '') + doRH(l) + '</td><td class="n">' + (l.pend ? '<small class="mute">Salvando…</small>' : '<button class="link" data-a="tratar" data-id="' + l.id + '">Tratar</button>') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="vazio"><b>Nada por aqui</b><p>Nenhum lançamento com esse filtro.</p></div>');
}
function valeRH() {
  var v = X.vale.filter(function (x) { return !F.loja || x.loja === F.loja; }), q = v.filter(function (x) { return !x.recebe; }), m = v.filter(function (x) { return x.id; }), R = X.regras;
  function tab(l) { return '<div class="cx"><table class="pilha"><thead><tr><th>Loja</th><th>Colaborador</th><th>Situação</th><th></th></tr></thead><tbody>' + l.map(function (x) { return '<tr><td>' + sel(x.loja) + '</td><td><b>' + esc(nm(x.nome)) + '</b></td><td>' + (x.recebe ? '<span class="ok">Recebe</span>' : '<span class="ruim">Não recebe</span>') + (x.por ? '. Pela regra: ' + esc(x.por) : '') + (x.id ? (doRHmesmo(x.loja) ? '. O RH mudou: ' : '. A loja mudou: ') + esc(x.motivo) : '') + (x.afastado ? '. Afastado no quadro' : '') + '</td><td class="n">' + (x.id ? '<button class="link" data-a="tratar" data-id="' + x.id + '">Tratar</button>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>'; }
  var rec = v.filter(function (x) { return x.recebe; });
  return '<h1>' + rec.length + ' recebem, <span style="white-space:nowrap">' + q.length + ' não recebem</span></h1><p class="mute">Perde com ' + pl(R.valeFaltas, 'falta', 'faltas') + ' sem justificativa, ' + pl(R.valeAtestados, 'atestado', 'atestados') + ' no período ou um atestado de ' + pl(R.valeDias, 'dia', 'dias') + ' ou mais. Atestado de horas não conta.</p>' + filtros() + (q.length ? tab(q) : '<div class="vazio"><b>Ninguém perde o vale</b></div>') +
    (m.some(function (x) { return x.recebe; }) ? '<h2 class="sep">Mantidos por pedido</h2>' + tab(m.filter(function (x) { return x.recebe; })) : '') + '<details class="sep"><summary class="link">Ver quem recebe (' + rec.length + ')</summary>' + tab(rec) + '</details>';
}
var MET = { faltas: ['Dias de falta', function (x) { return x.faltas; }], atestados: ['Atestados', function (x) { return x.atestados; }], dias: ['Dias de atestado', function (x) { return x.diasAtestado; }], valores: ['Valores pagos', function (x) { return x.valores; }, brl], banco: ['Saldo do banco de horas', function (x) { return x.temBanco ? x.banco / 60 : null; }, function (v) { return String(Math.round(v)).replace('-', '−') + 'h'; }] };
function comparar() {
  var M = MET[F.met], f = M[2] || String, at = X.meses.filter(function (m) { return m.id === X.periodo; })[0], daLoja = F.met === 'faltas' || F.met === 'valores';
  var falta = {}; if (daLoja) X.envios.forEach(function (e) { if (e.status !== 'enviado') falta[e.loja] = 1; });
  var nf = Object.keys(falta).length, l = at.lojas.map(function (x) { var v = M[1](x); return { loja: x.loja, v: v, n: x.pessoas, p: x.pessoas && v != null ? v / x.pessoas : 0 }; });
  var max = 0, tv = 0, tp = 0; l.forEach(function (x) { if (x.v == null) return; max = Math.max(max, Math.abs(x.v)); if (!falta[x.loja]) { tv += x.v; tp += x.n; } });
  var med = tp ? tv / tp : 0;
  function porPessoa(p) { return F.met === 'valores' ? brl(p) + ' por pessoa' : F.met === 'banco' ? String(Math.round(p * 10) / 10).replace('-', '−').replace('.', ',') + 'h por pessoa' : String(Math.round(p * 100) / 10).replace('.', ',') + ' a cada 10 pessoas'; }
  l.sort(function (a, b) { return (falta[a.loja] || 0) - (falta[b.loja] || 0) || (b.v == null ? -1e9 : b.v) - (a.v == null ? -1e9 : a.v); });
  var ms = X.meses.slice(0, 6).reverse();
  return '<div class="cab"><h1>Comparar</h1><select id="sMet" aria-label="O que comparar">' + Object.keys(MET).map(function (k) { return '<option value="' + k + '"' + (k === F.met ? ' selected' : '') + '>' + MET[k][0] + '</option>'; }).join('') + '</select></div>' +
    '<section><h2>Loja a loja, ' + mes(X.periodo).toLowerCase() + '</h2><p class="mute">' + (F.met === 'banco' ? 'Soma dos saldos de cada loja na última leitura do período.' : '“Acima da rede” marca a loja que passa de 1,5 vez a média por colaborador.') + (nf ? ' ' + pl(nf, 'loja ainda não enviou, o número dela', 'lojas ainda não enviaram, o número delas') + ' pode mudar.' : '') + '</p><div class="cx pad">' + l.map(function (x) {
      var fora = F.met !== 'banco' && !falta[x.loja] && med > 0 && x.p > med * 1.5;
      return '<div class="br' + (falta[x.loja] ? ' parc' : fora ? ' fora' : '') + '"><b>' + esc(lj(x.loja)) + '</b><div class="t">' + (x.v ? '<i style="width:' + Math.abs(x.v) / max * 100 + '%"></i>' : '') + '</div><span class="v">' + (x.v == null ? '<small>Sem leitura</small>' : f(x.v) + '<small>' + (falta[x.loja] ? 'Ainda não enviou' : porPessoa(x.p)) + (fora ? '<br><span class="ruim">Acima da rede</span>' : '') + '</small>') + '</span></div>'; }).join('') + '</div></section>' +
    '<section><h2>Mês a mês</h2>' + (ms.length < 2 ? '<p class="mute">A comparação aparece a partir do segundo fechamento.</p>' : '<div class="cx rol"><table><thead><tr><th>Loja</th>' + ms.map(function (m) { return '<th class="n">' + mes(m.id).slice(0, 3) + '/' + m.id.slice(2, 4) + '</th>'; }).join('') + '</tr></thead><tbody>' + X.lojas.map(function (j) { return '<tr><td><b>' + esc(j.nome) + '</b></td>' + ms.map(function (m) { var v = M[1](m.lojas.filter(function (x) { return x.loja === j.id; })[0]); return '<td class="n">' + (v == null ? '' : f(v)) + '</td>'; }).join('') + '</tr>'; }).join('') + '<tr><td><b>Rede</b></td>' + ms.map(function (m) { var s = null; m.lojas.forEach(function (x) { var v = M[1](x); if (v != null) s = (s || 0) + v; }); return '<td class="n"><b>' + (s == null ? '' : f(s)) + '</b></td>'; }).join('') + '</tr></tbody></table></div>') + '</section>';
}
function ajustes() {
  var P = per(), f = X.fontes, R = X.regras, us = {}; X.acessos.forEach(function (a) { us[a.usuario] = a; });
  return '<h1>Ajustes</h1><div class="grade"><div class="cx pad"><h2>Período</h2>' + (P ? '<p>' + mes(P.id) + ', ponto de ' + brA(P.inicio) + ' a ' + brA(P.fim) + '. Prazo ' + hora(P.prazo) + '. ' + (P.feriados && P.feriados.length ? 'Feriados: ' + P.feriados.map(function (x) { return esc(x.nome) + ' (' + br(x.data) + ')'; }).join(', ') + '.' : 'Sem feriado.') + '</p>' : '<p>Nenhum período aberto ainda.</p>') + '<div class="duo"><button class="b cheio" data-a="periodo">Abrir novo período</button>' + (P ? '<button class="b" data-a="periodo" data-id="' + P.id + '">Mudar este</button><button class="b" data-a="encerrar">' + (P.status === 'aberto' ? 'Encerrar este' : 'Reabrir este') + '</button>' : '') + '</div></div>' +
    '<div class="cx pad"><h2>Dados do Sólides e do quadro</h2><p>No Controle de Pessoal, use os três botões de baixar (planilha, atestados e banco de horas) e escolha os arquivos aqui. O app reconhece cada um.</p><p class="mute" style="margin-top:8px">' + (f.pessoas ? pl(f.pessoas, 'colaborador', 'colaboradores') + ' no quadro. ' : 'O quadro ainda não foi importado. ') + fontes() + '</p><div class="duo"><button class="b cheio" data-a="importar">Escolher arquivos</button><input type="file" id="fArq" accept=".xlsx" multiple hidden></div></div>' +
    '<div class="cx pad"><h2>Acesso das lojas</h2><p class="mute">Cada loja entra com o seu usuário e a sua senha e só vê os próprios dados.</p>' + X.lojas.filter(function (l) { return !l.rh; }).map(function (l) { return '<div class="vl"><div><b>' + esc(l.nome) + '</b><small>' + (us[l.id] ? 'Usuário: ' + l.id : 'Ainda sem senha') + '</small></div><button class="link" data-a="senha" data-l="' + l.id + '">' + (us[l.id] ? 'Trocar senha' : 'Criar senha') + '</button></div>'; }).join('') + X.lojas.filter(function (l) { return l.rh; }).map(function (l) { return '<p class="mute" style="margin-top:12px">' + esc(l.nome) + ' não tem senha: quem responde é o RH, em Conferir.</p>'; }).join('') + '<div class="duo"><button class="b cheio" data-a="todas">' + (X.lojas.some(function (l) { return !l.rh && !us[l.id]; }) ? 'Criar o acesso das lojas que faltam' : 'Trocar a senha de todas') + '</button></div></div>' +
    '<div class="cx pad"><h2>Acessos do RH</h2>' + X.acessos.filter(function (a) { return a.papel === 'rh'; }).map(function (a) { return '<div class="vl"><div><b>' + esc(a.nome) + '</b><small>Usuário: ' + esc(a.usuario) + '</small></div><button class="link" data-a="senha" data-u="' + esc(a.usuario) + '">Trocar senha</button></div>'; }).join('') + '<div class="duo"><button class="b" data-a="novorh">Novo acesso do RH</button></div></div>' +
    '<div class="cx pad"><h2>Regras</h2><form data-f="regras"><p class="mute">Perde o vale compras quem tiver no período:</p><label>Faltas sem justificativa<input type="number" name="valeFaltas" min="1" value="' + R.valeFaltas + '"></label><label>Quantidade de atestados<input type="number" name="valeAtestados" min="1" value="' + R.valeAtestados + '"></label><label>Dias em um só atestado<input type="number" name="valeDias" min="1" value="' + R.valeDias + '"></label><label>Avisar quando o banco de horas for menor que (horas)<input type="number" name="bancoMin" max="0" value="' + R.bancoMin + '"></label><button class="b cheio">Salvar regras</button></form></div>' +
    (X.historico && X.historico.length ? '<div class="cx pad"><h2>Últimas mudanças</h2><ul>' + X.historico.slice(0, 8).map(function (x) { return '<li class="vl"><div>' + esc(x.acao) + '<small>' + hora(x.quando) + ', ' + esc(x.quem) + (x.detalhe ? '. ' + esc(x.detalhe.replace(/\b(\d{4})-(\d\d)-(\d\d)\b/g, '$3/$2/$1').replace(/\b(\d{4})-(\d\d)\b/g, '$2/$1')) : '') + '</small></div></li>'; }).join('') + '</ul></div>' : '') + '</div>';
}
function tratar(id) {
  var l = X.lancs.filter(function (x) { return x.id === id; })[0]; if (!l) return;
  D.innerHTML = '<h2>' + esc(titulo(l, per().feriados)) + '</h2><p class="mute">' + esc(lj(l.loja)) + ', ' + TIPOS[l.tipo].toLowerCase() + '</p><p>' + esc(resumo(l)) + '</p>' + doRH(l) + '<div class="duo"><button class="b" data-a="tEditar" data-id="' + id + '">Editar</button>' + (l.status !== 'barrado' ? '<button class="b" data-a="tBarrar" data-id="' + id + '">Barrar</button>' : '') + (l.status !== 'ok' ? '<button class="b" data-a="tVoltar" data-id="' + id + '">Voltar ao que a loja informou</button>' : '') + '<button class="b" data-a="fecha">Fechar</button></div>';
  if (!D.open) D.showModal();
}
var MOT = '<label>Motivo, a loja vai ver<textarea name="rhMotivo" rows="2" maxlength="300" required></textarea></label>';
function pessoas(l) { return X.pessoas.filter(function (p) { return p.loja === l; }); }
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
function xlsx() { return window.XLSX ? Promise.resolve() : new Promise(function (ok, no) { var s = document.createElement('script'); s.src = E.dataset.xlsx; s.onload = ok; s.onerror = function () { no(new Error('Não consegui carregar o leitor de planilhas.')); }; document.head.appendChild(s); }); }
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
  if (N.ATESTADOS) return { tipo: 'atestados', linhas: tabela(N.ATESTADOS, 'COLABORADOR').filter(function (r) { return r.COLABORADOR; }).map(function (r) { return { nome: r.COLABORADOR, loja: r.LOJA, inicio: dataBR(r.INICIO), dias: Number(r.DIAS) || 0, horas: Number(r.DIAS) ? '' : 'algumas horas', tipo: r.TIPO }; }) };
  var P = [], S = { ATIVO: 'ATIVO', 'EM AVISO': 'AVISO', AFASTADO: 'AFASTADO' };
  wb.SheetNames.forEach(function (n) { if (/^(RESUMO|HISTORICO)$/.test(sa(n))) return; tabela(wb.Sheets[n], 'COLABORADOR ATUAL').forEach(function (r) { var s = S[sa(r.STATUS)]; if (r['COLABORADOR ATUAL'] && s) P.push({ loja: n, nome: r['COLABORADOR ATUAL'], cargo: r.CARGO, semPonto: /NAO REGISTRA/.test(sa(r.HORARIO)), situacao: s }); }); });
  if (P.length) return { tipo: 'quadro', linhas: P };
  throw new Error(nome + ': não reconheci este arquivo. Use os que o Controle de Pessoal baixa.');
}
function importar(fs) {
  if (fila.length) return avisa('Espere terminar de salvar e tente de novo.');
  avisa('Lendo os arquivos…');
  xlsx().then(function () { return Promise.all(fs.map(function (f) { return f.arrayBuffer().then(function (b) { return lerArquivo(f.name, b); }); })); }).then(function (as) {
    var O = ['quadro', 'atestados', 'banco'], msg = []; as.sort(function (a, b) { return O.indexOf(a.tipo) - O.indexOf(b.tipo); });
    var p = Promise.resolve(), fora = {}; as.forEach(function (a) { p = p.then(function () { return api({ acao: 'rh_importar', tipo: a.tipo, data: a.data, linhas: a.linhas, periodo: X.periodo }); }).then(function (j) { X = j; msg.push(j.importou.linhas + ' linhas de ' + { quadro: 'quadro', atestados: 'atestados', banco: 'banco de horas' }[a.tipo]); j.importou.semLoja.forEach(function (s) { fora[s] = 1; }); }); });
    return p.then(function () { pinta(); A.hidden = true; var s = Object.keys(fora); janela('Importado', '<p>' + msg.join(', ') + '.</p>' + (s.length ? '<p class="nota">Ficaram de fora linhas sem loja reconhecida: ' + esc(s.join(', ')) + '. Vincule a loja no Controle de Pessoal e baixe de novo.</p>' : ''), '', null); });
  }).catch(function (e) { pinta(); avisa(e.message || 'Não consegui ler o arquivo.'); });
}
function excel() {
  avisa('Montando a planilha…');
  xlsx().then(function () {
    var U = window.XLSX.utils, wb = U.book_new(), P = per(), C = { falta: 'FALTAS', ferias: 'FÉRIAS', rescisao: 'RESCISÃO', atestado: 'ATESTADOS NÃO LANÇADOS', feriado: 'FERIADO', valor: 'VALORES', outro: 'OUTROS' };
    var H = { falta: [['DATA', 'DIAS', 'JUSTIFICADA'], function (d) { return [brA(d.data), d.dias, d.justificada ? 'SIM' : 'NÃO']; }], ferias: [['INÍCIO', 'FIM', 'DIAS'], function (d) { return [brA(d.inicio), brA(mais(d.inicio, d.dias - 1)), d.dias]; }], rescisao: [['DATA', 'MOTIVO DA SAÍDA', 'AVISO'], function (d) { return [brA(d.data), d.motivo, d.aviso]; }], atestado: [['INÍCIO', 'DIAS'], function (d) { return [brA(d.inicio), d.dias]; }], feriado: [['FERIADO'], function (d) { return [brA(d.data)]; }], valor: [['TIPO', 'VALOR', 'FIXO', 'QUEM APROVOU'], function (d) { return [d.item, d.valor, d.fixo ? 'SIM' : 'NÃO', d.aprovou]; }], outro: [['INFORMAÇÃO'], function (d) { return [d.texto]; }] };
    function folha(n, L, w) { var s = U.aoa_to_sheet(L); s['!cols'] = L[0].map(function (h, i) { return { wch: Math.min(50, Math.max.apply(null, L.map(function (r) { return String(r[i] == null ? '' : r[i]).length; })) + 2) }; }); U.book_append_sheet(wb, s, n); }
    folha('RESUMO', [['LOJA', 'SITUAÇÃO', 'ENVIADO EM', 'LANÇAMENTOS', 'NÃO RECEBEM VALE']].concat(X.envios.map(function (e) { return [lj(e.loja), e.status === 'enviado' ? 'Enviado' : doRHmesmo(e.loja) ? 'Não concluída' : 'Não enviou', e.enviadoEm ? hora(e.enviadoEm) : '', X.lancs.filter(function (l) { return l.loja === e.loja; }).length, X.vale.filter(function (v) { return v.loja === e.loja && !v.recebe; }).length]; })));
    Object.keys(C).forEach(function (t) { var L = [['LOJA', 'COLABORADOR'].concat(H[t][0], ['OBSERVAÇÃO', 'SITUAÇÃO NO RH', 'MOTIVO DO RH'])]; X.lancs.forEach(function (l) { if (l.tipo !== t) return; (t === 'feriado' ? l.dados.nomes : [l.nome || 'Loja toda']).forEach(function (n) { L.push([lj(l.loja), n].concat(H[t][1](l.dados), [l.dados.obs || '', { ok: 'Sem mudança', editado: 'Editado', barrado: 'BARRADO' }[l.status], l.motivo])); }); }); folha(C[t], L); });
    folha('VALE COMPRAS', [['LOJA', 'COLABORADOR', 'RECEBE', 'PELA REGRA', 'MUDANÇA DA LOJA']].concat(X.vale.map(function (v) { return [lj(v.loja), v.nome, v.recebe ? 'SIM' : 'NÃO', v.por, v.motivo]; })));
    folha('DIVERGÊNCIAS', [['LOJA', 'COLABORADOR', 'O QUE CONFERIR', 'CONFERIDO']].concat(X.divergencias.map(function (d) { return [lj(d.loja), d.nome, d.texto, d.resolvida ? 'SIM' : 'NÃO']; })));
    var b = new Blob([window.XLSX.write(wb, { bookType: 'xlsx', type: 'array' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), nome = 'Fechamento_' + P.id + '.xlsx';
    if (window.FOLHA_BAIXA) return window.FOLHA_BAIXA(nome, b);
    var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nome; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 9000);
  }).then(function () { avisa('Planilha pronta'); }, function (e) { avisa(e && e.code ? 'A planilha não foi baixada.' : e && e.message || 'Não consegui montar a planilha.'); });
}

/* ---------- toques ---------- */
var AC = {
  todos: function (b) { var c = $$('input', b.closest('form')), t = c.some(function (x) { return !x.checked; }); c.forEach(function (x) { x.checked = t; }); b.textContent = t ? 'Desmarcar todos' : 'Marcar todos'; quantos(); },
  abre: abre, fecha: function () { D.close(); }, volta: function () { tela = ''; pinta(); }, passo: function (b) { tela = b.dataset.t; pinta(); }, proximo: proximo, novo: function () { formLoja(); },
  sair: function () { if (fila.length) return avisa('Salvando o que falta. Toque em Sair de novo em instantes.'); api({ acao: 'sair' }).catch(function () {}); vez++; livre(); poe(null); X = null; tela = ''; aba = 'conferir'; pinta(); },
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
  corrigir: function () { manda({ acao: 'loja_corrigir' }, peloRH() ? 'Mude o que precisar e conclua de novo' : 'Mude o que precisar e envie de novo'); },
  mapa: function (b) { F.loja = b.dataset.l; F.tipo = b.dataset.t === 'vale' ? '' : b.dataset.t; aba = b.dataset.t === 'vale' ? 'vale' : 'lancs'; pinta(); },
  aba: function (b) { aba = b.dataset.t; pinta(); }, verres: function () { F.res = !F.res; pinta(); }, excel: excel,
  resolver: function (b) { var k = b.dataset.k, s = !!b.dataset.s; naHora({ acao: 'rh_resolver', chave: k, sim: s }, function (x) { x.divergencias.forEach(function (d) { if (d.chave === k) d.resolvida = s; }); }); },
  tratar: function (b) { tratar(b.dataset.id); },
  tVoltar: function (b) { trataLanc({ acao: 'rh_tratar', op: 'voltar', id: b.dataset.id }, 'Voltou ao que a loja informou'); },
  tBarrar: function (b) { var id = b.dataset.id; janela('Barrar lançamento', MOT, 'Barrar', function (f) { trataLanc({ acao: 'rh_tratar', op: 'barrar', id: id, motivo: f.elements.rhMotivo.value }, 'Barrado'); }, 1); },
  tEditar: function (b) { var l = X.lancs.filter(function (x) { return x.id === b.dataset.id; })[0]; janela('Editar ' + UM[l.tipo], campos(l.tipo, l, pessoas(l.loja), per()) + MOT, 'Salvar', function (f) { var o = colhe(f, l.tipo, l); o.acao = 'rh_tratar'; o.op = 'editar'; o.id = l.id; o.motivo = f.elements.rhMotivo.value; trataLanc(o, 'Editado'); }); },
  lancar: function () {
    if (!F.loja || !F.tipo || F.tipo === 'feriado') return avisa(F.tipo === 'feriado' ? doRHmesmo(F.loja) ? 'Responda o feriado em Conferir, no botão da ' + lj(F.loja) + '.' : 'O feriado é respondido pela loja. Depois você pode editar.' : 'Escolha a loja e o tipo nos filtros antes de lançar.');
    var t = F.tipo, j = F.loja; janela('Lançar ' + UM[t] + ', ' + esc(lj(j)), campos(t, null, pessoas(j), per()), 'Salvar', function (f) { var o = colhe(f, t); o.acao = 'rh_lancar'; o.tipo = t; o.loja = j; salvaLanc(o, function () { avisa('Lançado'); }); });
  },
  reabrir: function (b) { var l = b.dataset.l; janela('Reabrir para ' + esc(lj(l)), '<div class="g2"><label>Até o dia<input type="date" name="d" value="' + X.agora.slice(0, 10) + '" required></label><label>Horário<input type="time" name="h" value="18:00" required></label></div>', 'Reabrir', function (f) { manda({ acao: 'rh_reabrir', loja: l, ate: f.elements.d.value + 'T' + f.elements.h.value }, 'Loja reaberta'); }); },
  encerrar: function () { var a = per().status !== 'aberto'; janela(a ? 'Reabrir o período?' : 'Encerrar o período?', '<p>' + (a ? 'As lojas dentro do prazo voltam a poder lançar.' : 'Nenhuma loja vai conseguir lançar, nem as que foram reabertas.') + '</p>', a ? 'Reabrir' : 'Encerrar', function () { manda({ acao: 'rh_fechar', abrir: a }, a ? 'Período reaberto' : 'Período encerrado'); }); },
  periodo: function (b) { formPeriodo(b.dataset.id); }, maisfer: function () { $('#fers').insertAdjacentHTML('beforeend', linhaFer({ data: '', nome: '' })); }, menosfer: function (b) { b.parentNode.remove(); },
  importar: function () { $('#fArq').click(); },
  senha: function (b) { var l = b.dataset.l, u = b.dataset.u, novo = l && !X.acessos.some(function (a) { return a.usuario === l; }); if (novo) return manda({ acao: 'rh_senha', loja: l }, mostraSenha); janela('Trocar a senha?', '<p>A senha atual de ' + esc(l ? lj(l) : u) + ' para de funcionar na hora.</p>', 'Trocar', function () { manda({ acao: 'rh_senha', loja: l, usuario: u, nome: u && (X.acessos.filter(function (a) { return a.usuario === u; })[0] || {}).nome }, function (j) { if (S) mostraSenha(j); }); }); },
  copia: copia,
  todas: function () {
    var ls = X.lojas.filter(function (l) { return !l.rh; }), falta = ls.filter(function (l) { return !X.acessos.some(function (a) { return a.usuario === l.id; }); });
    if (falta.length) return criaTodas(falta);
    janela('Trocar a senha de todas?', '<p>As senhas atuais das ' + ls.length + ' lojas param de funcionar na hora.</p>', 'Trocar todas', function () { criaTodas(ls); });
  },
  novorh: function () { janela('Novo acesso do RH', '<label>Nome<input name="n" maxlength="60" required></label><label>Usuário para entrar<input name="u" maxlength="40" autocapitalize="none" required></label>', 'Criar', function (f) { manda({ acao: 'rh_senha', nome: f.elements.n.value, usuario: f.elements.u.value }, mostraSenha); }); }
};
/* andar pela tela não espera o servidor */
var LIVRES = { volta: 1, passo: 1, proximo: 1, aba: 1, mapa: 1, verres: 1, todos: 1, copia: 1 };
document.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (b && AC[b.dataset.a] && (!preso || LIVRES[b.dataset.a])) AC[b.dataset.a](b); });
document.addEventListener('submit', function (e) {
  e.preventDefault(); var f = e.target;
  if (f.id === 'fLogin') { if (preso) return; preso = true; $('#lErro').textContent = ''; $('.b', f).disabled = true; $('.b', f).textContent = 'Entrando…'; api({ acao: 'login', usuario: sa($('#lU').value).toLowerCase().replace(/ +/g, '.'), senha: $('#lS').value.trim() }).then(function (j) { preso = false; poe({ s: j.s, papel: j.papel }); if (j.dados) X = j.dados; pinta(); abertura(j.nome); }, function (x) { preso = false; $('#lErro').textContent = x.message; $('.b', f).disabled = false; $('.b', f).textContent = 'Entrar'; }); }
  else if (f.id === 'fDlg') { if (salvar) { $('.erro', f).textContent = ''; salvar(f); } else D.close(); }
  else if (f.dataset.f === 'feriado') salvaLanc({ acao: 'loja_salvar', tipo: 'feriado', dados: { data: f.dataset.d, nomes: $$('input:checked', f).map(function (x) { return x.value; }) } }, function () { if (X.feitos.feriado) proximo(); avisa('Respondido'); });
  else if (f.dataset.f === 'regras') { var r = {}; $$('input', f).forEach(function (x) { r[x.name] = x.value; }); manda({ acao: 'rh_regras', regras: r }, 'Regras salvas'); }
});
function quantos() { $$('form[data-f=feriado]').forEach(function (f) { var q = $('.quantos', f), n = $$('input:checked', f).length; if (q) q.textContent = n ? '(' + pl(n, 'trabalhou', 'trabalharam') + ')' : '(ninguém trabalhou)'; }); }
document.addEventListener('change', function (e) {
  quantos();
  var t = e.target; if (t.id === 'sPer') manda({ acao: 'rh_dados', periodo: t.value });
  if (t.id === 'sLoja') { F.loja = t.value; pinta(); } if (t.id === 'sTipo') { F.tipo = t.value; pinta(); } if (t.id === 'sMet') { F.met = t.value; pinta(); }
  if (t.id === 'fArq' && t.files.length) { importar([].slice.call(t.files)); t.value = ''; }
});
window.FOLHA = { abertura: abertura, entrar: function (s, nome) { vez++; livre(); esquece(); poe(s); X = null; tela = ''; aba = 'conferir'; if (D.open) D.close(); pinta(); if (nome) abertura(nome); }, ler: lerArquivo };
pinta();
try { if (!sessionStorage.getItem('mf-folha-ab')) { sessionStorage.setItem('mf-folha-ab', '1'); abertura(); } } catch (e) {}
})();
