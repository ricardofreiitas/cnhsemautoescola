// Motor dos quizzes: "simulado" (10 questões da amostra do e-book) e "placas" (10 placas reais).
const N = 10, L = "ABCD", ANEL = 339.3;  // ANEL = comprimento do círculo do resultado (2πr, r = 54)
let fila = [], i = 0, acertos = 0, modo = "";
const $ = s => document.querySelector(s);
const placaSrc = c => IMG[c];

function embaralha(a) { a = a.slice(); for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; }

function linkCompra(origem) {
  return CHECKOUT ? CHECKOUT + (CHECKOUT.includes("?") ? "&" : "?") + "src=" + origem : "oferta.html";
}

function questaoPlaca(cod) {
  const grupo = GRUPOS.find(g => g.c.includes(cod)).c.filter(c => c !== cod);
  const mesmoTipo = Object.keys(PLACAS).filter(c => c[0] === cod[0] && c !== cod && !grupo.includes(c));
  const erradas = embaralha(grupo).concat(embaralha(mesmoTipo)).slice(0, 3).map(c => PLACAS[c]);
  const tipo = cod[0] === "R" ? "regulamentação" : "advertência";
  return { t: cod[0] === "R" ? "Regulamentação" : "Advertência", img: cod, p: "O que esta placa significa?", c: PLACAS[cod], e: erradas,
           x: `${cod}: ${PLACAS[cod]}. É uma placa de ${tipo}${cod[0] === "R" ? ": desobedecer é infração" : ": avisa o que vem à frente"}.`,
           f: "Anexo II do CTB / Manual Brasileiro de Sinalização de Trânsito" };
}

function opcoes(q) {
  return embaralha([q.c, ...q.e]).map((o, k) => `<button class="op" data-ok="${o === q.c}"><b>${L[k]}</b><span>${o}</span></button>`).join("")
    + `<div class="expl"><span></span><span class="lei"></span></div>`;
}

// Marca certa e errada dentro de `raiz`, mostra o comentário com o fundamento e devolve se acertou.
function corrige(raiz, b, q) {
  const ok = b.dataset.ok === "true";
  raiz.querySelectorAll(".op").forEach(x => { x.disabled = true; if (x.dataset.ok === "true") x.classList.add("certa"); });
  if (!ok) b.classList.add("errada");
  const ex = raiz.querySelector(".expl");
  ex.classList.add("vis");
  ex.children[0].innerHTML = `<b class="${ok ? "s" : "n"}">${ok ? "✓ Acertou." : "✕ Errou."}</b> ${q.x}`;
  ex.children[1].textContent = "Fundamento: " + q.f;
  return ok;
}

// Primeira pergunta já aberta na página: a pessoa responde ali mesmo e segue para as outras 9.
function demo() {
  const el = $("#demo"), q = embaralha(QUESTOES)[0];
  el.innerHTML = `<div class="qtopo"><span class="tag">${q.t}</span><span>Pergunta 1 de ${N}</span></div>
    <p class="pergunta">${q.p}</p>${opcoes(q)}
    <button class="btn grande" hidden>Continuar o simulado: pergunta 2 de ${N} →</button>`;
  el.querySelectorAll(".op").forEach(b => b.onclick = () => {
    const ok = corrige(el, b, q), p = el.querySelector(".btn");
    p.hidden = false;
    p.onclick = () => iniciar("simulado", { q, ok });
  });
}

function faixaPlacas() {
  const imgs = embaralha(Object.keys(PLACAS)).slice(0, 12).map(c => `<img src="${placaSrc(c)}" alt="" loading="lazy">`).join("");
  $("#faixa-placas").innerHTML = `<div>${imgs}${imgs}</div>`;  // duas vezes: a faixa rola sem emenda
}

// `feita` = pergunta já respondida na demonstração ({q, ok}): entra como a 1ª das 10.
function iniciar(m, feita) {
  modo = m; i = feita ? 1 : 0; acertos = feita && feita.ok ? 1 : 0;
  fila = m === "placas" ? embaralha(Object.keys(PLACAS)).slice(0, N).map(questaoPlaca)
    : feita ? [feita.q, ...embaralha(QUESTOES.filter(q => q !== feita.q)).slice(0, N - 1)]
    : embaralha(QUESTOES).slice(0, N);
  document.querySelectorAll(".some-no-quiz").forEach(e => e.style.display = "none");
  $("#quiz").style.display = "block";
  mostrar(); window.scrollTo(0, 0);
}

function mostrar() {
  const q = fila[i];
  $("#quiz .wrap").innerHTML = `
    <div class="qcab"><a class="sair" href="./">← Sair</a><span>${acertos} ${acertos === 1 ? "acerto" : "acertos"} até aqui</span></div>
    <div class="cartao quiz-card">
      <div class="qtopo"><span class="tag">${q.t}</span><span>Pergunta ${i + 1} de ${N}</span></div>
      <div class="barra"><i style="width:${i / N * 100}%"></i></div>
      ${q.img ? `<img class="qplaca" src="${placaSrc(q.img)}" alt="Placa de trânsito">` : ""}
      <p class="pergunta">${q.p}</p>${opcoes(q)}
      <button class="btn grande" id="prox" hidden>${i + 1 < N ? "Próxima pergunta →" : "Ver meu resultado →"}</button>
    </div>`;
  const cartao = $("#quiz .quiz-card");
  cartao.querySelectorAll(".op").forEach(b => b.onclick = () => {
    if (corrige(cartao, b, q)) acertos++;
    const p = $("#prox");
    p.hidden = false;
    p.onclick = () => { i++; i < N ? mostrar() : resultado(); window.scrollTo(0, 0); };
    p.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
}

function resultado() {
  const pct = acertos / N, faixa = pct >= 0.8 ? 2 : pct >= 2 / 3 ? 1 : 0;
  const ver = (modo === "placas" ? [
    "As placas ainda estão confundindo. Elas são uma boa parte da prova.",
    "Você reconhece a maioria das placas, mas ainda erra as parecidas.",
    "Muito bem! Você reconhece bem as placas. Agora falta o resto da prova."
  ] : [
    "Neste ritmo você ainda não passaria. A boa notícia: dá para resolver estudando o que realmente cai.",
    "Neste ritmo você passaria, mas no limite. Na prova real, um dia de nervoso derruba a nota.",
    "Muito bem! Mas foram só 10 perguntas: a prova tem 30, de todos os temas. Treine com simulados completos antes de agendar."
  ])[faixa];
  const outro = modo === "placas" ? "simulado" : "placas";
  $("#quiz .wrap").innerHTML = `
    <div class="cartao resultado">
      <p class="eyebrow centro">Seu resultado</p>
      <div class="anel f${faixa}">
        <svg viewBox="0 0 120 120" aria-hidden="true"><circle class="tr" cx="60" cy="60" r="54"/><circle class="pr" cx="60" cy="60" r="54" style="--alvo:${(ANEL * (1 - pct)).toFixed(1)}"/></svg>
        <div class="nota"><span>${acertos}<small>/${N}</small></span></div>
      </div>
      <p class="veredito">${ver}</p>
      <p class="mut">Na prova teórica do DETRAN são <b>30 questões</b> e você precisa de <b>20 acertos</b> (67%). Você fez <b>${Math.round(pct * 100)}%</b>.</p>
      <div class="botoes centro">
        <button class="btn fan" onclick="iniciar('${modo}')">Refazer com outras perguntas</button>
        <button class="btn fan" onclick="iniciar('${outro}')">${outro === "simulado" ? "Fazer o simulado geral" : "Fazer o quiz das placas"}</button>
      </div>
    </div>
    <div class="oferta">
      <div class="livro" data-tilt="14" data-base="-20"><img src="capa-ebook.jpg" alt="Capa do guia CNH Sem Autoescola"></div>
      <div>
        <h3>Quer chegar na prova com folga, e não no limite?</h3>
        <p class="mut">Estas perguntas são uma amostra do guia <b style="color:var(--txt)">CNH Sem Autoescola</b>. Ele tem o caminho completo para tirar a carteira pela regra nova:</p>
        <ul><li><b>150 questões comentadas</b>, cada resposta com o artigo da lei</li>
        <li><b>3 simulados de 30 questões</b>, no formato da prova</li>
        <li><b>Plano de 14 dias</b>, 1 hora por dia</li>
        <li><b>Passo a passo do processo</b>, custos e o site oficial dos 27 DETRANs</li></ul>
        <p class="preco">R$ ${PRECO} <small>pagamento único, PDF na hora</small></p>
        <a class="btn grande" href="${linkCompra("site-" + modo)}">Quero o guia completo →</a>
        <p class="nota-legal">Garantia de 7 dias pela Hotmart: se não gostar, pede o dinheiro de volta. Material independente, sem vínculo com o DETRAN. Nenhum material garante aprovação: o guia organiza o estudo do que cai na prova.</p>
      </div>
    </div>
    <p class="centro"><a href="oferta.html">Ver o que tem dentro do guia →</a></p>`;
  ativaFx($("#quiz"));
}

demo();
faixaPlacas();
