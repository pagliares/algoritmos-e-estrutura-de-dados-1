/* Simulador de quick sort com previsão do próximo passo.
 *
 * Uso numa página: carregue quick-sort.css e este arquivo e escreva
 *   <div class="sim-quick-sort" data-vetor="7, 2, 9, 4, 1, 5" data-previsao="passo"></div>
 *
 *   data-vetor     de 2 a 10 números inteiros
 *   data-previsao  passo (pergunta a cada passo) | chave (só em pontos-chave) | nao
 *   data-pivo      ultimo | meio
 *
 * Duas partes independentes:
 *   1. gerarQuadros: roda o algoritmo e guarda um quadro por passo, com a
 *      pergunta que o aluno responde antes do passo seguinte;
 *   2. montar: desenha os quadros e controla a navegação e as respostas.
 */
(function (global) {
  "use strict";

  /* ===== 1. O algoritmo, quadro a quadro ===== */

  // Mesmo código do capítulo. As linhas com "pivo" só aparecem nessa opção.
  const CODIGO = [
    { id: "def-qs", texto: "def quick_sort(v, ini, fim):" },
    { id: "se", texto: "    if ini < fim:" },
    { id: "chama", texto: "        p = particionar(v, ini, fim)" },
    { id: "esq", texto: "        quick_sort(v, ini, p - 1)" },
    { id: "dir", texto: "        quick_sort(v, p + 1, fim)" },
    { id: "vazia", texto: "" },
    { id: "def-part", texto: "def particionar(v, ini, fim):" },
    { id: "meio", texto: "    m = (ini + fim) // 2", pivo: "meio" },
    { id: "troca-meio", texto: "    v[m], v[fim] = v[fim], v[m]", pivo: "meio" },
    { id: "pivo", texto: "    pivo = v[fim]" },
    { id: "i", texto: "    i = ini" },
    { id: "for", texto: "    for j in range(ini, fim):" },
    { id: "compara", texto: "        if v[j] <= pivo:" },
    { id: "troca", texto: "            v[i], v[j] = v[j], v[i]" },
    { id: "avanca", texto: "            i += 1" },
    { id: "final", texto: "    v[i], v[fim] = v[fim], v[i]" },
    { id: "retorna", texto: "    return i" },
  ];

  const lista = (valores) => "[" + valores.join(", ") + "]";
  const chamada = (a, b) => `quick_sort(v, ${a}, ${b})`;

  function gerarQuadros(entrada, pivo) {
    // Cada elemento leva um id, para a animação saber quem mudou de lugar
    // mesmo quando há valores repetidos.
    const v = entrada.map((valor, id) => ({ id, valor }));
    const definitivos = new Set();
    const pilha = [];
    const quadros = [];
    let comparacoes = 0;
    let trocas = 0;

    function trocar(a, b) {
      if (a !== b) trocas += 1;
      [v[a], v[b]] = [v[b], v[a]];
    }

    function quadro(dados) {
      quadros.push({
        v: v.slice(),
        definitivos: new Set(definitivos),
        pilha: pilha.map((c) => c.slice()),
        comparacoes,
        trocas,
        ...dados,
      });
      return quadros[quadros.length - 1];
    }

    function particionar(ini, fim) {
      let nota = "";
      if (pivo === "meio") {
        const m = Math.floor((ini + fim) / 2);
        quadro({
          linha: "troca-meio", ini, fim, m,
          texto: `O elemento do meio é v[${m}] = ${v[m].valor}. Ele vai para o fim do intervalo e será o pivô.`,
        });
        trocar(m, fim);
      } else {
        nota = "O último elemento do intervalo é o pivô. ";
      }
      const p = v[fim].valor;
      let i = ini;
      let feito = `${nota}Pivô: ${p}. O laço começa com i = ${i} e j = ${ini}.`;
      for (let j = ini; j < fim; j++) {
        const x = v[j].valor;
        const cabe = x <= p;
        const aqui = i === j ? " (a mesma posição)" : "";
        quadro({
          linha: "compara", ini, fim, i, j, p, texto: feito,
          pergunta: {
            tipo: "operacao",
            enunciado: `v[${j}] = ${x} e o pivô é ${p}. O que o algoritmo faz agora?`,
            opcoes: [
              {
                texto: `Troca v[${i}] com v[${j}]${aqui} e avança i`, certa: cabe,
                porque: "O elemento só vai para a parte da esquerda quando é menor ou igual ao pivô.",
              },
              {
                texto: "Não troca nada; só j avança", certa: !cabe,
                porque: "Um elemento menor ou igual ao pivô precisa entrar na parte da esquerda, que termina em i.",
              },
              {
                texto: `Troca v[${j}] com o pivô`, certa: false,
                porque: "O pivô só sai do fim do intervalo quando o laço termina.",
              },
            ],
            explicacao: cabe
              ? `${x} <= ${p} é verdadeiro: v[${j}] vai para a posição i = ${i}, e i passa a ${i + 1}.`
              : `${x} <= ${p} é falso: o elemento fica onde está, na parte dos maiores.`,
          },
        });
        comparacoes += 1;
        if (cabe) {
          trocar(i, j);
          feito = i === j
            ? `${x} <= ${p}: i e j estavam na mesma posição, então a troca não mudou o vetor, e i avançou para ${i + 1}.`
            : `${x} <= ${p}: v[${i}] e v[${j}] trocaram de lugar, e i avançou para ${i + 1}.`;
          i += 1;
        } else {
          feito = `${x} > ${p}: nada foi trocado, e i continua em ${i}.`;
        }
        if (j + 1 < fim) feito += ` Agora j = ${j + 1}.`;
      }
      quadro({
        linha: "final", ini, fim, i, j: fim, p,
        texto: `${feito} O laço terminou. Falta colocar o pivô na posição i = ${i}.`,
        pergunta: perguntaEstado(v.map((e) => e.valor), ini, fim, i),
      });
      trocar(i, fim);
      definitivos.add(i);
      // Intervalo de um só elemento já está ordenado: é o caso base.
      if (i - 1 === ini) definitivos.add(ini);
      if (i + 1 === fim) definitivos.add(fim);
      return i;
    }

    function ordenar(ini, fim) {
      if (ini >= fim) return;
      pilha.push([ini, fim]);
      quadro({
        linha: "chama", ini, fim,
        texto: `Chamada ${chamada(ini, fim)}: vamos particionar o intervalo de ${ini} a ${fim}, com ${fim - ini + 1} elementos.`,
      });
      const pos = particionar(ini, fim);
      quadro({
        linha: "retorna", ini, fim, pos, aposParticao: true,
        texto: `O pivô ${v[pos].valor} está na posição ${pos}, que é a definitiva: à esquerda, ninguém é maior; à direita, todos são maiores.`,
      });
      ordenar(ini, pos - 1);
      ordenar(pos + 1, fim);
      pilha.pop();
    }

    ordenar(0, v.length - 1);
    perguntarProximoIntervalo(quadros);
    quadro({ fimDeTudo: true, texto: "Todas as chamadas terminaram e o vetor está ordenado." });
    return quadros;
  }

  // Embaralhamento fixo: a mesma pergunta traz sempre as opções na mesma ordem.
  function embaralhar(opcoes, semente) {
    const saida = opcoes.slice();
    let s = semente * 7919 + 17;
    for (let k = saida.length - 1; k > 0; k--) {
      s = (s * 1103515245 + 12345) % 2147483648;
      const r = Math.floor((s / 2147483648) * (k + 1));
      [saida[k], saida[r]] = [saida[r], saida[k]];
    }
    return saida;
  }

  // Remove opções repetidas ou iguais à certa e fica com até três.
  function montarOpcoes(certa, erradas, semente) {
    const vistas = new Set([certa.texto]);
    const opcoes = [certa];
    for (const e of erradas) {
      if (opcoes.length < 3 && !vistas.has(e.texto)) {
        vistas.add(e.texto);
        opcoes.push(e);
      }
    }
    return opcoes.length > 1 ? embaralhar(opcoes, semente) : null;
  }

  function perguntaEstado(valores, ini, fim, i) {
    const com = (muda) => { const c = valores.slice(); muda(c); return lista(c); };
    const troca = (a, b) => (c) => { [c[a], c[b]] = [c[b], c[a]]; };
    const erradas = [
      {
        texto: com((c) => {
          const parte = c.slice(ini, fim + 1).sort((a, b) => a - b);
          c.splice(ini, parte.length, ...parte);
        }),
        porque: "A partição não ordena o intervalo: ela só separa os menores ou iguais dos maiores e posiciona o pivô.",
      },
      {
        texto: com((c) => { const [p] = c.splice(fim, 1); c.splice(i, 0, p); }),
        porque: "Os maiores não são deslocados um a um. Há uma única troca, entre v[i] e v[fim].",
      },
      {
        texto: com(() => {}),
        porque: "O pivô ainda precisa ir do fim do intervalo para a posição i.",
      },
    ];
    if (i > ini) {
      erradas.push({
        texto: com(troca(i - 1, fim)),
        porque: `A posição i = ${i} é a do primeiro dos maiores. Trocar com v[${i - 1}] levaria um menor ou igual para a direita do pivô.`,
      });
    }
    if (i < fim) {
      erradas.push({
        texto: com(troca(i + 1, fim)),
        porque: `A troca é com v[i], e i vale ${i}.`,
      });
    }
    const certa = { texto: com(troca(i, fim)), certa: true };
    const opcoes = montarOpcoes(certa, erradas, ini * 31 + fim * 7 + i + valores[fim]);
    return opcoes && {
      tipo: "estado",
      enunciado: "Como fica o vetor depois que o pivô vai para o lugar dele?",
      opcoes,
      explicacao: i === fim
        ? `i = fim = ${i}: nenhum elemento é maior que o pivô, então ele troca consigo mesmo e o vetor não muda.`
        : `A última linha da partição troca v[${i}] com v[${fim}], e mais nada muda.`,
    };
  }

  // Depois de cada partição, pergunta qual intervalo será particionado a seguir.
  function perguntarProximoIntervalo(quadros) {
    const texto = (a, b) => `De ${a} a ${b}`;
    quadros.forEach((q, k) => {
      if (!q.aposParticao) return;
      const proximo = quadros[k + 1];
      if (!proximo) return;
      const { ini, fim } = proximo;
      const erradas = [];
      // Outro intervalo pendente: a metade da direita desta chamada.
      if (q.pos + 1 < q.fim && q.pos + 1 !== ini) {
        erradas.push({
          texto: texto(q.pos + 1, q.fim),
          porque: "A chamada da esquerda vem antes no código, e a da direita só começa quando ela termina.",
        });
      }
      erradas.push(
        {
          texto: texto(q.ini, q.pos),
          porque: "O pivô já está na posição definitiva e não entra nas próximas chamadas.",
        },
        {
          texto: texto(q.pos, q.fim),
          porque: "O pivô já está na posição definitiva e não entra nas próximas chamadas.",
        },
      );
      const certa = { texto: texto(ini, fim), certa: true };
      const validas = erradas.filter((e) => !e.texto.match(/^De (\d+) a \1$/));
      const opcoes = montarOpcoes(certa, validas, k);
      if (!opcoes) return;
      const daEsquerda = ini === q.ini && fim === q.pos - 1;
      const daDireita = ini === q.pos + 1 && fim === q.fim;
      q.pergunta = {
        tipo: "chamada",
        enunciado: "Qual é o próximo intervalo a ser particionado?",
        opcoes,
        explicacao: daEsquerda
          ? `Primeiro vem a chamada da esquerda, ${chamada(ini, fim)}.`
          : daDireita
            ? `À esquerda do pivô há menos de dois elementos, o caso base. Segue a chamada da direita, ${chamada(ini, fim)}.`
            : `Os dois lados do pivô têm menos de dois elementos, o caso base. A execução volta a uma chamada anterior, que segue com ${chamada(ini, fim)}.`,
      };
    });
  }

  function lerVetor(texto) {
    const partes = String(texto).trim().split(/[\s,;]+/).filter(Boolean);
    if (partes.some((p) => !/^-?\d{1,3}$/.test(p))) {
      return { erro: "Use só números inteiros de até três algarismos, separados por vírgula." };
    }
    if (partes.length < 2 || partes.length > 10) {
      return { erro: "Digite de 2 a 10 números." };
    }
    return { vetor: partes.map(Number) };
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { gerarQuadros, lerVetor, CODIGO };
    return;
  }

  /* ===== 2. A interface ===== */

  const TIPOS = {
    operacao: "Próxima operação",
    estado: "Estado do vetor",
    chamada: "Próximo intervalo",
  };
  const REGIOES = {
    novo: ["?", "ainda não comparado"],
    menor: ["≤", "menor ou igual ao pivô"],
    maior: [">", "maior que o pivô"],
    pivo: ["P", "pivô"],
    definitivo: ["✓", "posição definitiva"],
    fora: ["", "fora da chamada atual"],
  };
  const PAUSA = 1500; // ms entre os passos em "Reproduzir"

  function el(tag, atributos, ...filhos) {
    const no = document.createElement(tag);
    for (const [nome, valor] of Object.entries(atributos || {})) {
      if (nome.startsWith("on")) no.addEventListener(nome.slice(2), valor);
      else if (valor === true) no.setAttribute(nome, "");
      else if (valor !== false && valor != null) no.setAttribute(nome, valor);
    }
    no.append(...filhos.filter((f) => f != null));
    return no;
  }

  function regiao(q, k) {
    if (q.definitivos.has(k)) return "definitivo";
    if (q.fimDeTudo || k < q.ini || k > q.fim) return "fora";
    if (q.aposParticao) return k < q.pos ? "menor" : "maior";
    if (q.p === undefined) return "novo";
    if (k === q.fim) return "pivo";
    if (k < q.i) return "menor";
    return k < q.j ? "maior" : "novo";
  }

  function marcadores(q, k) {
    const m = [];
    if (k === q.m) m.push("m");
    if (q.i === k) m.push("i");
    if (q.j === k && q.j < q.fim) m.push("j");
    return m.join(" ");
  }

  function montar(raiz) {
    const inicial = lerVetor(raiz.dataset.vetor || "6, 3, 8, 1, 9, 2, 7, 5");
    let vetor = inicial.vetor || [6, 3, 8, 1, 9, 2, 7, 5];
    let quadros = [];
    let atual = 0;
    let respostas = new Map(); // quadro -> índice da opção escolhida
    let relogio = null;

    const previsao = el("select", { onchange: () => { parar(); desenhar(); } },
      el("option", { value: "passo" }, "A cada passo"),
      el("option", { value: "chave" }, "Só em pontos-chave"),
      el("option", { value: "nao" }, "Desligada"));
    const pivo = el("select", { onchange: () => reiniciar() },
      el("option", { value: "ultimo" }, "Último elemento"),
      el("option", { value: "meio" }, "Elemento do meio"));
    if (["passo", "chave", "nao"].includes(raiz.dataset.previsao)) previsao.value = raiz.dataset.previsao;
    if (["ultimo", "meio"].includes(raiz.dataset.pivo)) pivo.value = raiz.dataset.pivo;

    const campo = el("input", { type: "text", inputmode: "text", autocomplete: "off", spellcheck: "false" });
    const erro = el("p", { class: "sim-erro", role: "alert" });
    const usar = (novo) => { vetor = novo; reiniciar(); };
    const exemplo = (nome, fabrica) =>
      el("button", { type: "button", class: "sim-exemplo", onclick: () => usar(fabrica()) }, nome);
    const sorteio = () => Array.from({ length: 8 }, () => 1 + Math.floor(Math.random() * 30));
    const formulario = el("form", {
      class: "sim-vetor",
      onsubmit: (e) => {
        e.preventDefault();
        const lido = lerVetor(campo.value);
        if (lido.erro) erro.textContent = lido.erro;
        else usar(lido.vetor);
      },
    },
      el("label", {}, "Vetor", campo),
      el("button", { type: "submit", class: "sim-botao" }, "Usar"),
      el("span", { class: "sim-exemplos" }, "Exemplos: ",
        exemplo("sorteado", sorteio),
        exemplo("já ordenado", () => [1, 2, 3, 4, 5, 6, 7, 8]),
        exemplo("invertido", () => [8, 7, 6, 5, 4, 3, 2, 1]),
        exemplo("repetidos", () => [4, 2, 4, 1, 4, 2, 4, 4])));

    const trilho = el("div", { class: "sim-trilho", role: "img" });
    const indices = el("div", { class: "sim-indices", "aria-hidden": "true" });
    const legenda = el("ul", { class: "sim-legenda", "aria-label": "Legenda" },
      ...["novo", "menor", "maior", "pivo", "definitivo"].map((r) =>
        el("li", {}, el("span", { class: `sim-chave sim-${r}`, "aria-hidden": "true" }, REGIOES[r][0]), REGIOES[r][1])));
    const texto = el("p", { class: "sim-texto", "aria-live": "polite" });
    const passo = el("span", { class: "sim-passo" });
    const botao = (rotulo, acao, classe) =>
      el("button", { type: "button", class: `sim-botao ${classe || ""}`, onclick: acao }, rotulo);
    const voltar = botao("Voltar", () => ir(-1));
    const avancar = botao("Avançar", () => ir(1), "sim-principal");
    const reproduzir = botao("Reproduzir", () => (relogio ? parar() : tocar()));
    const recomecar = botao("Recomeçar", () => reiniciar());
    const painel = el("div", { class: "sim-painel" });
    const codigo = el("pre", { class: "sim-codigo", tabindex: "0", "aria-label": "Código em Python, com a próxima linha destacada" });
    const pilha = el("ol", { class: "sim-pilha" });
    const contas = el("p", { class: "sim-contas" });

    raiz.replaceChildren(
      el("div", { class: "sim-ajustes" },
        el("label", {}, "Previsão", previsao),
        el("label", {}, "Pivô", pivo),
        formulario, erro),
      el("div", { class: "sim-palco" }, trilho, indices),
      legenda,
      texto,
      el("div", { class: "sim-navegacao" }, voltar, avancar, reproduzir, recomecar, passo),
      painel,
      el("div", { class: "sim-bastidores" },
        el("div", {}, el("p", { class: "sim-titulo" }, "Próxima linha"), codigo),
        el("div", {},
          el("p", { class: "sim-titulo" }, "Pilha de chamadas"), pilha, contas)));
    raiz.setAttribute("role", "group");
    raiz.setAttribute("aria-label", "Simulador de quick sort");

    raiz.addEventListener("keydown", (e) => {
      if (e.target.closest("input, select, pre") || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "ArrowRight") { e.preventDefault(); ir(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); ir(-1); }
    });

    function perguntaDe(k) {
      const p = quadros[k].pergunta;
      if (!p || previsao.value === "nao") return null;
      return previsao.value === "chave" && p.tipo === "operacao" ? null : p;
    }
    const travado = () => perguntaDe(atual) && !respostas.has(atual);

    function reiniciar() {
      parar();
      quadros = gerarQuadros(vetor, pivo.value);
      atual = 0;
      respostas = new Map();
      erro.textContent = "";
      campo.value = vetor.join(", ");
      trilho.replaceChildren(...quadros[0].v.map((e) =>
        el("div", { class: "sim-celula", "data-id": e.id },
          el("span", { class: "sim-marca" }), el("span", { class: "sim-valor" }, String(e.valor)))));
      indices.replaceChildren(...vetor.map((_, k) =>
        el("div", {}, el("span", { class: "sim-indice" }, String(k)), el("span", { class: "sim-ponteiro" }))));
      raiz.style.setProperty("--sim-n", vetor.length);
      raiz.style.setProperty("--sim-c", Math.max(...vetor.map((x) => String(x).length)));
      desenhar();
    }

    function ir(delta) {
      if (delta > 0 && travado()) return;
      parar();
      mover(atual + delta);
    }

    function mover(k) {
      if (k < 0 || k >= quadros.length) return;
      const tinhaFoco = raiz.contains(document.activeElement);
      atual = k;
      desenhar();
      if (tinhaFoco) {
        // Leva o foco para o que vem a seguir, para quem usa só o teclado.
        const alvo = travado() ? painel.querySelector("button") : atual === quadros.length - 1 ? voltar : avancar;
        if (alvo) alvo.focus({ preventScroll: true });
      }
    }

    function parar() {
      clearInterval(relogio);
      relogio = null;
      reproduzir.textContent = "Reproduzir";
    }

    function tocar() {
      if (atual === quadros.length - 1) mover(0);
      reproduzir.textContent = "Pausar";
      relogio = setInterval(() => {
        if (travado()) return parar();
        atual += 1;
        desenhar();
        if (atual === quadros.length - 1 || travado()) parar();
      }, PAUSA);
    }

    function desenhar() {
      const q = quadros[atual];
      q.v.forEach((e, k) => {
        const r = regiao(q, k);
        const celula = trilho.querySelector(`[data-id="${e.id}"]`);
        celula.className = `sim-celula sim-${r}` + (q.p !== undefined && k === q.j && k < q.fim ? " sim-em-jogo" : "");
        celula.style.setProperty("--sim-k", k);
        celula.querySelector(".sim-marca").textContent = REGIOES[r][0];
        indices.children[k].querySelector(".sim-ponteiro").textContent = marcadores(q, k);
      });
      trilho.setAttribute("aria-label",
        "Vetor: " + q.v.map((e, k) => `posição ${k}, ${e.valor}, ${REGIOES[regiao(q, k)][1]}`).join("; "));

      texto.textContent = q.texto;
      passo.textContent = `Passo ${atual + 1} de ${quadros.length}`;
      voltar.disabled = atual === 0;
      avancar.disabled = Boolean(travado()) || atual === quadros.length - 1;
      reproduzir.hidden = previsao.value === "passo";
      reproduzir.disabled = Boolean(travado());

      codigo.replaceChildren(...CODIGO.filter((l) => !l.pivo || l.pivo === pivo.value).map((l) =>
        el("span", { class: "sim-linha" + (l.id === q.linha ? " sim-ativa" : "") }, l.texto || " ")));
      pilha.replaceChildren(...(q.pilha.length
        ? q.pilha.map(([a, b], k) =>
          el("li", { class: k === q.pilha.length - 1 ? "sim-topo" : "" }, chamada(a, b)))
        : [el("li", { class: "sim-vazia" }, "vazia")]));
      contas.textContent = `Comparações: ${q.comparacoes} · Trocas entre posições diferentes: ${q.trocas}`;

      desenharPainel(q);
    }

    function desenharPainel(q) {
      const p = perguntaDe(atual);
      painel.hidden = !p && !q.fimDeTudo;
      if (q.fimDeTudo) return painel.replaceChildren(...resumo(q));
      if (!p) return painel.replaceChildren();
      const escolhida = respostas.get(atual);
      const respondida = escolhida !== undefined;
      const nos = [
        el("p", { class: "sim-titulo" }, "Sua previsão · " + TIPOS[p.tipo]),
        el("p", { class: "sim-enunciado" }, p.enunciado),
        el("div", { class: "sim-opcoes" }, ...p.opcoes.map((o, k) => {
          let classe = "sim-opcao";
          let sinal = "";
          if (respondida && o.certa) { classe += " sim-certa"; sinal = "✓ "; }
          else if (k === escolhida) { classe += " sim-errada"; sinal = "✗ "; }
          return el("button", {
            type: "button", class: classe, disabled: respondida,
            onclick: () => responder(k),
          }, sinal + o.texto);
        })),
      ];
      const retorno = el("p", { class: "sim-retorno", role: "status" });
      if (respondida) {
        const o = p.opcoes[escolhida];
        retorno.append(
          el("strong", {}, o.certa ? "Certo. " : "Ainda não. "),
          (o.certa ? "" : o.porque + " ") + p.explicacao);
      }
      painel.replaceChildren(...nos, retorno);
    }

    function responder(k) {
      respostas.set(atual, k);
      desenhar();
      avancar.focus({ preventScroll: true });
    }

    function resumo(q) {
      const n = vetor.length;
      const nos = [
        el("p", { class: "sim-titulo" }, "Resultado"),
        el("p", { class: "sim-enunciado" },
          `Foram ${q.comparacoes} comparações. Para ${n} elementos, o pior caso faz ${(n * (n - 1)) / 2}.`),
      ];
      const feitas = [...respostas.keys()].filter((k) => perguntaDe(k)).sort((a, b) => a - b);
      if (!feitas.length) return nos;
      const acertou = (k) => Boolean(quadros[k].pergunta.opcoes[respostas.get(k)].certa);
      const acertos = feitas.filter(acertou).length;
      nos.push(el("p", {}, `Você acertou ${acertos} de ${feitas.length} previsões.`));
      nos.push(el("ul", {}, ...Object.entries(TIPOS).map(([tipo, nome]) => {
        const deste = feitas.filter((k) => quadros[k].pergunta.tipo === tipo);
        return deste.length ? el("li", {}, `${nome}: ${deste.filter(acertou).length} de ${deste.length}`) : null;
      })));
      const erradas = feitas.filter((k) => !acertou(k));
      if (erradas.length) {
        nos.push(el("p", { class: "sim-rever" }, "Reveja os passos que errou: ",
          ...erradas.map((k) => botao(`Passo ${k + 1}`, () => mover(k)))));
      }
      return nos;
    }

    reiniciar();
  }

  function iniciar() {
    document.querySelectorAll(".sim-quick-sort").forEach((raiz) => {
      // Na página própria do simulador, o endereço escolhe o exercício:
      // quick-sort.html?vetor=5,3,8,1&previsao=chave&pivo=meio
      if (raiz.hasAttribute("data-usa-endereco")) {
        const busca = new URLSearchParams(global.location.search);
        for (const nome of ["vetor", "previsao", "pivo"]) {
          if (busca.has(nome)) raiz.dataset[nome] = busca.get(nome);
        }
      }
      montar(raiz);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})(typeof window !== "undefined" ? window : globalThis);
