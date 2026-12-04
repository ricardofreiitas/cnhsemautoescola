// Motor dos quizzes: "simulado" (10 questões da amostra do e-book) e "placas" (10 placas reais).
const N = 10, L = "ABCD";
let fila = [], i = 0, acertos = 0, modo = "";
const $ = s => document.querySelector(s);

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

function iniciar(m) {
  modo = m; i = 0; acertos = 0;
  fila = m === "placas" ? embaralha(Object.keys(PLACAS)).slice(0, N).map(questaoPlaca) : embaralha(QUESTOES).slice(0, N);
  document.querySelectorAll(".some-no-quiz").forEach(e => e.style.display = "none");
  $("#quiz").style.display = "block";
  mostrar(); window.scrollTo(0, 0);
}

function mostrar() {
  const q = fila[i], ops = embaralha([q.c, ...q.e]);
  $("#quiz .wrap").innerHTML = `
    <div class="qtopo"><span>${modo === "placas" ? "Quiz de placas" : "Simulado"} · ${q.t}</span><span>${i + 1} de ${N}</span></div>
    <div class="barra"><i style="width:${i / N * 100}%"></i></div>
    ${q.img ? `<img class="qplaca" src="${IMG[q.img]}" alt="Placa de trânsito">` : ""}
    <p class="pergunta">${q.p}</p>
    ${ops.map((o, k) => `<button class="op" data-ok="${o === q.c}"><b>${L[k]})</b>${o}</button>`).join("")}
    <div class="expl"><span></span><span class="lei"></span></div>
    <button class="btn grande" id="prox" style="display:none">${i + 1 < N ? "Próxima pergunta →" : "Ver meu resultado"}</button>`;
  document.querySelectorAll(".op").forEach(b => b.onclick = () => responder(b, q));
}

function responder(b, q) {
  const ok = b.dataset.ok === "true";
  if (ok) acertos++;
  document.querySelectorAll(".op").forEach(x => { x.disabled = true; if (x.dataset.ok === "true") x.classList.add("certa"); });
  if (!ok) b.classList.add("errada");
  const ex = $(".expl"); ex.style.display = "block";
  ex.children[0].innerHTML = `<b>${ok ? "✅ Acertou!" : "❌ Errou."}</b> ${q.x}`;
  ex.children[1].textContent = "Fundamento: " + q.f;
  const p = $("#prox"); p.style.display = "block"; p.onclick = () => { i++; i < N ? mostrar() : resultado(); window.scrollTo(0, 0); };
  p.scrollIntoView({ behavior: "smooth", block: "nearest" });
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
  $("#quiz .wrap").innerHTML = `
    <div class="resultado cartao">
      <p style="margin:0;color:var(--cinza)">Seu resultado</p>
      <p class="nota">${acertos}<small>/${N}</small></p>
      <p class="veredito">${ver}</p>
      <p style="color:var(--cinza)">Na prova teórica do DETRAN são <b>30 questões</b> e você precisa de <b>20 acertos</b> (67%). Você fez <b>${Math.round(pct * 100)}%</b>.</p>
      <div class="botoes"><button class="btn sec" style="color:var(--azul);border-color:var(--linha)" onclick="iniciar('${modo}')">Refazer com outras perguntas</button>
      <button class="btn sec" style="color:var(--azul);border-color:var(--linha)" onclick="iniciar('${modo === "placas" ? "simulado" : "placas"}')">${modo === "placas" ? "Fazer o simulado geral" : "Fazer o quiz de placas"}</button></div>
    </div>
    <div class="oferta">
      <h3>Quer chegar na prova com folga, e não no limite?</h3>
      <p>Estas perguntas são uma amostra do guia <b>CNH Sem Autoescola</b>. Ele tem o caminho completo para tirar a carteira pela regra nova:</p>
      <ul><li><b>150 questões comentadas</b>, cada resposta com o artigo da lei</li>
      <li><b>3 simulados de 30 questões</b>, no formato da prova</li>
      <li><b>Plano de 14 dias</b>, 1 hora por dia</li>
      <li><b>Passo a passo do processo</b>, custos e o site oficial dos 27 DETRANs</li></ul>
      <div class="capas"><img src="capa-ebook.jpg" alt="Capa do guia CNH Sem Autoescola"></div>
      <p class="preco">R$ ${PRECO} <small>pagamento único, PDF na hora</small></p>
      <a class="btn grande" href="${linkCompra("site-" + modo)}">Quero o guia completo</a>
      <p class="nota-legal">Garantia de 7 dias pela Hotmart: se não gostar, pede o dinheiro de volta. Material independente, sem vínculo com o DETRAN. Nenhum material garante aprovação: o guia organiza o estudo do que cai na prova.</p>
    </div>
    <p style="text-align:center"><a href="oferta.html">Ver o que tem dentro do guia →</a></p>`;
}
