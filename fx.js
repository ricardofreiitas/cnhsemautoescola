// Efeitos visuais: inclinação 3D que segue o mouse, o dedo e a rolagem; entrada das seções ao rolar; contagem dos números.
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
const limita = v => Math.max(-1, Math.min(1, v));

// Livro 3D: embrulha a capa e cria miolo, lombada e brilho. Sem JS fica só a imagem da capa.
function montaLivro(l) {
  if (l.querySelector(".livro-in")) return;
  const d = document.createElement("div");
  d.className = "livro-in";
  d.append(...l.children);
  d.insertAdjacentHTML("beforeend", '<i class="pg"></i><i class="lb"></i><i class="tp"></i><i class="bt"></i><i class="br"></i>');
  l.append(d);
}

// data-tilt = graus máximos; data-base = giro de repouso no eixo Y (o livro fica de lado).
function inclina(el) {
  if (calmo || el._fx) return;
  el._fx = true;
  const max = +el.dataset.tilt, base = +el.dataset.base || 0, s = el.style;
  let ativo = false;
  const poe = (x, y) => {  // x e y de -1 a 1
    s.setProperty("--ry", (base + x * max).toFixed(2) + "deg");
    s.setProperty("--rx", (-y * max * .7).toFixed(2) + "deg");
    s.setProperty("--px", x.toFixed(3));
    s.setProperty("--py", y.toFixed(3));
    s.setProperty("--gx", (50 + x * 45).toFixed(1) + "%");
    s.setProperty("--gy", (50 + y * 45).toFixed(1) + "%");
  };
  // Sem mouse nem dedo em cima, a posição na tela decide o giro: no celular a peça mexe enquanto a pessoa rola.
  const rolagem = () => {
    if (ativo) return;
    const r = el.getBoundingClientRect(), y = limita(((r.top + r.height / 2) / innerHeight - .5) * 2);
    poe(-y * .8, y * .4);
  };
  const segue = e => {
    const r = el.getBoundingClientRect();
    ativo = true; el.classList.add("mexendo");
    poe(limita(((e.clientX - r.left) / r.width - .5) * 2), limita(((e.clientY - r.top) / r.height - .5) * 2));
  };
  el.addEventListener("pointerdown", segue);
  el.addEventListener("pointermove", segue);
  ["pointerleave", "pointerup", "pointercancel"].forEach(t => el.addEventListener(t, e => {
    if (t === "pointerup" && e.pointerType === "mouse") return;  // clique do mouse não solta: ele continua em cima
    ativo = false; el.classList.remove("mexendo"); rolagem();
  }));
  addEventListener("scroll", rolagem, { passive: true });
  rolagem();
}

function conta(el) {
  el.querySelectorAll("[data-n]").forEach(s => {
    const n = +s.dataset.n, t0 = performance.now();
    (function passo(t) {
      const k = Math.min(1, (t - t0) / 1000);
      s.textContent = Math.round(n * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(passo);
    })(t0);
  });
}

const olho = !calmo && "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("in"); conta(e.target); olho.unobserve(e.target);
}), { threshold: .12 }) : null;

function ativaFx(raiz = document) {
  raiz.querySelectorAll(".livro").forEach(montaLivro);
  raiz.querySelectorAll("[data-tilt]").forEach(inclina);
  raiz.querySelectorAll(".rev").forEach(e => olho ? olho.observe(e) : e.classList.add("in"));
}

document.querySelectorAll(".preco-txt").forEach(e => e.textContent = PRECO);
ativaFx();
