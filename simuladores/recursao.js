/* Simulador de recursão com previsão do que acontece na pilha de chamadas.
 *
 * Uso numa página: carregue recursao.css e este arquivo e escreva
 *   <div class="sim-recursao" data-funcao="fatorial" data-n="4" data-previsao="passo"></div>
 *
 *   data-funcao    fatorial | contar | potencia | fibonacci
 *   data-n         o argumento n (os limites estão em FUNCOES)
 *   data-base      a base da potência, de 2 a 5
 *   data-previsao  passo (pergunta a cada passo) | chave (só em pontos-chave) | nao
 *
 * Duas partes independentes, como no simulador de quick sort:
 *   1. gerarQuadros: roda a função e guarda um quadro por passo, com a
 *      pergunta que o aluno responde antes do passo seguinte;
 *   2. montar: desenha os quadros e controla a navegação e as respostas.
 */
(function (global) {
  "use strict";

  /* ===== 1. As funções, quadro a quadro ===== */

  // Mesmo código da seção 2.1 do livro.
  const FUNCOES = {
    fatorial: {
      min: 0, max: 6, padrao: 4,
      codigo: [
        ["def", "def fatorial(n):"],
        ["se", "    if n == 0:"],
        ["base", "        return 1"],
        ["passo", "    return n * fatorial(n - 1)"],
      ],
    },
    contar: {
      min: 0, max: 5, padrao: 3,
      codigo: [
        ["def", "def contar(n):"],
        ["se", "    if n == 0:"],
        ["base", "        return"],
        ["desce", '    print("desce", n)'],
        ["passo", "    contar(n - 1)"],
        ["sobe", '    print("sobe", n)'],
      ],
    },
    potencia: {
      min: 0, max: 20, padrao: 10, temBase: true,
      codigo: [
        ["def", "def potencia(b, n):"],
        ["se", "    if n == 0:"],
        ["base", "        return 1"],
        ["passo", "    metade = potencia(b, n // 2)"],
        ["par", "    if n % 2 == 0:"],
        ["ret-par", "        return metade * metade"],
        ["ret-impar", "    return b * metade * metade"],
      ],
    },
    fibonacci: {
      min: 0, max: 5, padrao: 4, temArvore: true,
      codigo: [
        ["def", "def fibonacci(n):"],
        ["se", "    if n < 2:"],
        ["base", "        return n"],
        ["passo", "    return fibonacci(n - 1) + fibonacci(n - 2)"],
      ],
    },
  };

  function gerarQuadros(funcao, n, base) {
    const quadros = [];
    const pilha = [];   // cada chamada: { nome, espera, no }
    const saida = [];   // linhas impressas
    const nos = [];     // todas as chamadas, na ordem em que entraram
    const contagem = new Map(); // quantas vezes cada chamada aparece
    const jaPerguntou = new Set();
    let maiorAltura = 0;
    let saiu = null;    // a chamada que acabou de sair da pilha
    let motivo = "O programa fez a primeira chamada. ";

    // As perguntas-chave são a primeira de cada situação.
    function perguntar(situacao, tipo, enunciado, certa, erradas, explicacao) {
      const opcoes = montarOpcoes({ texto: certa, certa: true }, erradas, quadros.length + n * 5);
      if (!opcoes) return null;
      const chave = !jaPerguntou.has(situacao);
      jaPerguntou.add(situacao);
      return { tipo, enunciado, opcoes, explicacao, chave };
    }

    function quadro(dados) {
      quadros.push({
        pilha: pilha.map((c) => ({ nome: c.nome, espera: c.espera })),
        nos: nos.map((c) => ({ ...c })),
        saida: saida.slice(),
        chamadas: nos.length,
        maiorAltura,
        saiu,
        ...dados,
      });
      saiu = null;
      motivo = "";
    }

    function entrar(nome, arg) {
      const pai = pilha.length ? pilha[pilha.length - 1].no : null;
      const no = nos.length;
      nos.push({ arg, pai, nivel: pilha.length, valor: null });
      contagem.set(nome, (contagem.get(nome) || 0) + 1);
      pilha.push({ nome, espera: null, no });
      maiorAltura = Math.max(maiorAltura, pilha.length);
      return pilha[pilha.length - 1];
    }

    function sair(valor) {
      const c = pilha.pop();
      nos[c.no].valor = valor;
      saiu = { nome: c.nome, valor };
      return valor;
    }

    const devolveu = () => `${saiu.nome} devolveu ${saiu.valor} e saiu da pilha. `;
    const agora = (nome) => `${nome} está no topo da pilha. O que acontece agora?`;
    const entra = (nome) => `Entra ${nome} no topo da pilha`;
    const trocaDeLugar = (atual, nova) => ({
      texto: `${atual} sai da pilha e dá lugar a ${nova}`,
      porque: `${atual} ainda tem trabalho a fazer com o resultado. Ela continua na pilha, à espera.`,
    });
    const todasSaem = (texto) => (pilha.length > 1
      ? [{ texto, porque: "Só a chamada do topo sai. As de baixo ainda não terminaram." }]
      : []);

    function fatorial(k) {
      const nome = `fatorial(${k})`;
      const menor = `fatorial(${k - 1})`;
      const c = entrar(nome, k);
      const texto = `${motivo}${nome} entrou no topo da pilha, com n = ${k}. Falta testar o caso base.`;
      if (k === 0) {
        quadro({
          linha: "se", texto,
          pergunta: perguntar("base", "chamada", agora(nome), "Ela devolve 1 e sai da pilha", [
            { texto: entra("fatorial(-1)"), porque: "n == 0 é verdadeiro, então a função devolve antes de chegar à chamada recursiva." },
            ...todasSaem("Ela devolve 1, e todas as chamadas saem da pilha"),
            { texto: "Ela devolve 0 e sai da pilha", porque: "No caso base, a função devolve 1, e não o valor de n." },
          ], "0 == 0 é verdadeiro: é o caso base, que devolve 1 sem chamar mais ninguém."),
        });
        return sair(1);
      }
      quadro({
        linha: "se", texto,
        pergunta: perguntar("entrada", "chamada", agora(nome), entra(menor), [
          trocaDeLugar(nome, menor),
          { texto: `Ela devolve ${k} e sai da pilha`, porque: `Para devolver um valor, ela precisa antes do resultado de ${menor}.` },
        ], `${k} == 0 é falso. Para calcular ${k} * ${menor}, a função precisa primeiro chamar ${menor}.`),
      });
      c.espera = `${k} * ${menor}`;
      motivo = `${nome} não é o caso base: ela parou em ${k} * ${menor} e fez a chamada. `;
      const r = fatorial(k - 1);
      c.espera = `${k} * ${r}`;
      quadro({
        linha: "passo",
        texto: `${devolveu()}${nome} volta a executar no ponto em que parou, agora com ${k} * ${r}.`,
        pergunta: perguntar("volta", "valor", `Que valor ${nome} devolve?`, String(k * r), [
          { texto: String(k + r), porque: "A operação que estava à espera é uma multiplicação, e não uma soma." },
          { texto: String(r), porque: `Esse é o valor que chegou de ${menor}. Falta multiplicar por n.` },
          { texto: String(k), porque: `Esse é o n da chamada. Falta multiplicar pelo valor que chegou de ${menor}.` },
          { texto: "0", porque: "Nenhuma chamada devolveu 0: o caso base devolve 1." },
        ], `${k} * ${r} = ${k * r}.`),
      });
      return sair(k * r);
    }

    function contar(k) {
      const nome = `contar(${k})`;
      const menor = `contar(${k - 1})`;
      const c = entrar(nome, k);
      const texto = `${motivo}${nome} entrou no topo da pilha, com n = ${k}. Falta testar o caso base.`;
      if (k === 0) {
        const abaixo = pilha.length > 1 ? "contar(1)" : null;
        quadro({
          linha: "se", texto,
          pergunta: perguntar("base", "chamada", agora(nome),
            abaixo ? `Ela sai da pilha, e ${abaixo} volta a executar` : "Ela sai da pilha sem imprimir nada", [
              ...todasSaem("Todas as chamadas saem da pilha e o programa termina"),
              { texto: 'Ela imprime "desce 0"', porque: "n == 0 é verdadeiro, então a função retorna antes do primeiro print." },
            ], abaixo
              ? `0 == 0 é verdadeiro: a função retorna, e a execução volta a ${abaixo}, que estava à espera.`
              : "0 == 0 é verdadeiro: a função retorna antes de imprimir."),
        });
        sair(null);
        return;
      }
      quadro({
        linha: "se", texto,
        pergunta: perguntar("entrada", "saida", "Qual é a próxima linha impressa?", `desce ${k}`, [
          { texto: `sobe ${k}`, porque: "Esse print vem depois da chamada recursiva, então ainda vai esperar." },
          { texto: `desce ${k - 1}`, porque: `${menor} ainda não foi chamada: o print de ${nome} vem antes no código.` },
        ], `${k} == 0 é falso, então ${nome} segue para o primeiro print.`),
      });
      saida.push(`desce ${k}`);
      quadro({
        linha: "passo",
        texto: `${k} == 0 é falso, então ${nome} imprimiu "desce ${k}". A próxima linha é a chamada recursiva.`,
        pergunta: perguntar("chamada", "chamada", agora(nome), entra(menor), [
          { texto: `Ela imprime "sobe ${k}"`, porque: `Esse print só acontece depois que ${menor} terminar.` },
          trocaDeLugar(nome, menor),
        ], `${nome} para nesta linha e chama ${menor}. O segundo print fica à espera.`),
      });
      c.espera = `${menor}, depois "sobe ${k}"`;
      motivo = `${nome} parou nesta linha e fez a chamada. `;
      contar(k - 1);
      c.espera = `falta "sobe ${k}"`;
      quadro({
        linha: "sobe",
        texto: `${saiu.nome} terminou e saiu da pilha. ${nome} volta a executar na linha seguinte à chamada.`,
        pergunta: perguntar("volta", "saida", "Qual é a próxima linha impressa?", `sobe ${k}`, [
          { texto: `desce ${k}`, porque: "A função continua de onde parou. Ela não recomeça da primeira linha." },
          k < n
            ? { texto: `sobe ${n}`, porque: `contar(${n}) está mais embaixo na pilha e ainda espera as de cima terminarem.` }
            : { texto: "Nenhuma: o programa termina", porque: `Falta o segundo print de ${nome}.` },
        ], `Falta só o segundo print de ${nome}.`),
      });
      saida.push(`sobe ${k}`);
      c.espera = "chegou ao fim";
      quadro({
        linha: null,
        texto: `${nome} imprimiu "sobe ${k}" e chegou ao fim. Agora ela sai da pilha.`,
      });
      sair(null);
    }

    function potencia(k) {
      const nome = `potencia(${base}, ${k})`;
      const metade = Math.floor(k / 2);
      const menor = `potencia(${base}, ${metade})`;
      const c = entrar(nome, k);
      const texto = `${motivo}${nome} entrou no topo da pilha, com n = ${k}. Falta testar o caso base.`;
      if (k === 0) {
        quadro({
          linha: "se", texto,
          pergunta: perguntar("base", "chamada", agora(nome), "Ela devolve 1 e sai da pilha", [
            { texto: `Entra outra ${nome} no topo da pilha`, porque: "n == 0 é verdadeiro, então a função devolve antes de chegar à chamada recursiva." },
            ...todasSaem("Ela devolve 1, e todas as chamadas saem da pilha"),
            { texto: "Ela devolve 0 e sai da pilha", porque: "Todo número positivo elevado a 0 é 1." },
          ], "0 == 0 é verdadeiro: é o caso base, que devolve 1 sem chamar mais ninguém."),
        });
        return sair(1);
      }
      quadro({
        linha: "se", texto,
        pergunta: perguntar("entrada", "chamada", agora(nome), entra(menor), [
          { texto: entra(`potencia(${base}, ${k - 1})`), porque: "Esta função não diminui n de um em um: ela chama com n // 2." },
          trocaDeLugar(nome, menor),
          { texto: `Entram duas chamadas ${menor}`, porque: "A função faz uma chamada só e guarda o resultado em metade." },
        ], `${k} == 0 é falso, e ${k} // 2 = ${metade}.`),
      });
      c.espera = `metade = ${menor}`;
      motivo = `${nome} não é o caso base: ela parou em metade = ${menor} e fez a chamada. `;
      const r = potencia(metade);
      const par = k % 2 === 0;
      const valor = par ? r * r : base * r * r;
      c.espera = `metade = ${r}`;
      quadro({
        linha: "par",
        texto: `${devolveu()}${nome} volta a executar, com metade = ${r} e n = ${k}.`,
        pergunta: perguntar(par ? "volta-par" : "volta-impar", "valor", `Que valor ${nome} devolve?`, String(valor), [
          par
            ? { texto: String(base * r * r), porque: `${k} é par, então não há multiplicação extra por b.` }
            : { texto: String(r * r), porque: `${k} é ímpar: a divisão inteira descartou uma multiplicação por b, e é preciso repô-la.` },
          { texto: String(2 * r), porque: "A função multiplica metade por metade. Ela não soma as duas." },
          { texto: String(r), porque: `Esse é o valor que chegou de ${menor}. Falta usá-lo no return.` },
        ], par
          ? `${k} é par: ${r} * ${r} = ${valor}.`
          : `${k} é ímpar: ${base} * ${r} * ${r} = ${valor}.`),
      });
      return sair(valor);
    }

    function fibonacci(k) {
      const nome = `fibonacci(${k})`;
      const esq = `fibonacci(${k - 1})`;
      const dir = `fibonacci(${k - 2})`;
      const c = entrar(nome, k);
      const texto = `${motivo}${nome} entrou no topo da pilha, com n = ${k}. Falta testar o caso base.`;
      if (k < 2) {
        quadro({
          linha: "se", texto,
          pergunta: perguntar("base", "chamada", agora(nome), `Ela devolve ${k} e sai da pilha`, [
            { texto: entra(esq), porque: "n < 2 é verdadeiro, então a função devolve antes de chegar às chamadas recursivas." },
            ...todasSaem(`Ela devolve ${k}, e todas as chamadas saem da pilha`),
            { texto: `Ela devolve ${1 - k} e sai da pilha`, porque: "No caso base, a função devolve o próprio n." },
          ], `${k} < 2 é verdadeiro: é o caso base, que devolve o próprio n.`),
        });
        return sair(k);
      }
      quadro({
        linha: "se", texto,
        pergunta: perguntar("entrada", "chamada", agora(nome), entra(esq), [
          { texto: entra(dir), porque: "O Python calcula a soma da esquerda para a direita, então a chamada com n - 1 vem primeiro." },
          { texto: `Entram juntas ${esq} e ${dir}`, porque: "Entra uma chamada por vez. A segunda só começa quando a primeira terminar." },
        ], `${k} < 2 é falso. A primeira parcela da soma é ${esq}.`),
      });
      c.espera = `${esq} + ${dir}`;
      motivo = `${nome} não é o caso base: ela parou na primeira parcela da soma e fez a chamada. `;
      const a = fibonacci(k - 1);
      c.espera = `${a} + ${dir}`;
      quadro({
        linha: "passo",
        texto: `${devolveu()}${nome} volta a executar, com a primeira parcela pronta: ${a} + ${dir}.`,
        pergunta: perguntar("segunda", "chamada", agora(nome), entra(dir), [
          k > 2
            ? { texto: `Ela reaproveita ${dir}, que já foi calculada`, porque: "A função não guarda resultados anteriores. A chamada é feita de novo, do começo." }
            : { texto: `${entra(esq)}, outra vez`, porque: "Essa parcela já está pronta. Falta a outra." },
          { texto: `Ela devolve ${a} e sai da pilha`, porque: "Falta calcular a segunda parcela da soma." },
        ], `A segunda parcela é ${dir}, e ela precisa de uma chamada própria.`),
      });
      motivo = `${nome} parou na segunda parcela da soma e fez a chamada. `;
      const b = fibonacci(k - 2);
      c.espera = `${a} + ${b}`;
      quadro({
        linha: "passo",
        texto: `${devolveu()}${nome} volta a executar, com as duas parcelas prontas: ${a} + ${b}.`,
        pergunta: perguntar("volta", "valor", `Que valor ${nome} devolve?`, String(a + b), [
          { texto: String(b), porque: "Essa é só a segunda parcela. Falta somar a primeira." },
          { texto: String(a), porque: "Essa é só a primeira parcela. Falta somar a segunda." },
          { texto: String(k), porque: "A função devolve a soma das parcelas, e não o próprio n." },
          { texto: String(a + b + 1), porque: "A função soma só as duas parcelas." },
        ], `${a} + ${b} = ${a + b}.`),
      });
      return sair(a + b);
    }

    const resultado = { fatorial, contar, potencia, fibonacci }[funcao](n);
    const primeira = quadros[0].pilha[0].nome;
    const [maisRepetida, vezes] = [...contagem].reduce((x, y) => (y[1] > x[1] ? y : x));
    quadro({
      fimDeTudo: true, linha: null, resultado,
      repeticao: vezes > 1 ? `A chamada ${maisRepetida} foi feita ${vezes} vezes.` : "",
      texto: funcao === "contar"
        ? `${primeira} saiu da pilha, que ficou vazia. O programa segue adiante.`
        : `${primeira} devolveu ${resultado} e saiu da pilha, que ficou vazia. O programa recebe o valor e segue adiante.`,
    });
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

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { gerarQuadros, FUNCOES };
    return;
  }

  /* ===== 2. A interface ===== */

  const TIPOS = {
    chamada: "O que acontece na pilha",
    valor: "Valor devolvido",
    saida: "Próxima linha impressa",
  };
  const PAUSA = 1800; // ms entre os passos em "Reproduzir"
  const SVG = "http://www.w3.org/2000/svg";

  function criar(no, atributos, filhos) {
    for (const [nome, valor] of Object.entries(atributos || {})) {
      if (nome.startsWith("on")) no.addEventListener(nome.slice(2), valor);
      else if (valor === true) no.setAttribute(nome, "");
      else if (valor !== false && valor != null) no.setAttribute(nome, valor);
    }
    no.append(...filhos.filter((f) => f != null));
    return no;
  }
  const el = (tag, atributos, ...filhos) => criar(document.createElement(tag), atributos, filhos);
  const svg = (tag, atributos, ...filhos) => criar(document.createElementNS(SVG, tag), atributos, filhos);

  // Posição de cada chamada na árvore: as folhas ficam lado a lado, e quem
  // chamou fica no meio das chamadas que fez.
  function posicoes(nos) {
    const filhos = nos.map(() => []);
    nos.forEach((c, k) => { if (c.pai !== null) filhos[c.pai].push(k); });
    const x = [];
    let folhas = 0;
    (function visitar(k) {
      filhos[k].forEach(visitar);
      x[k] = filhos[k].length
        ? (x[filhos[k][0]] + x[filhos[k][filhos[k].length - 1]]) / 2
        : folhas++;
    })(0);
    return { x, folhas, niveis: 1 + Math.max(...nos.map((c) => c.nivel)) };
  }

  function montar(raiz) {
    let quadros = [];
    let lugares = null;
    let atual = 0;
    let respostas = new Map(); // quadro -> índice da opção escolhida
    let relogio = null;

    const opcao = (valor, texto) => el("option", { value: valor }, texto || String(valor));
    const faixa = (min, max) => Array.from({ length: max - min + 1 }, (_, k) => opcao(min + k));
    const previsao = el("select", { onchange: () => { parar(); desenhar(); } },
      opcao("passo", "A cada passo"), opcao("chave", "Pontos-chave"), opcao("nao", "Desligada"));
    const funcao = el("select", { onchange: () => trocarFuncao() },
      ...Object.keys(FUNCOES).map((f) => opcao(f)));
    const campoBase = el("select", { onchange: () => reiniciar() }, ...faixa(2, 5));
    const campoN = el("select", { onchange: () => reiniciar() });
    const rotuloBase = el("label", {}, "b", campoBase);

    const pilha = el("ol", { class: "sim-pilha", "aria-label": "Pilha de chamadas, do fundo para o topo" });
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
    const saida = el("pre", { class: "sim-saida", tabindex: "0", "aria-label": "Saída do programa" });
    const blocoSaida = el("div", {}, el("p", { class: "sim-titulo" }, "Saída do programa"), saida);
    const arvore = svg("svg", { class: "sim-arvore", role: "img" });
    const blocoArvore = el("div", { class: "sim-bloco-arvore" },
      el("p", { class: "sim-titulo" }, "Todas as chamadas"), arvore,
      el("p", { class: "sim-nota" }, "Cada caixa é uma chamada: em cima, o n; embaixo, o valor devolvido."));
    const contas = el("p", { class: "sim-contas" });

    raiz.replaceChildren(
      el("div", { class: "sim-ajustes" },
        el("label", {}, "Previsão", previsao),
        el("label", {}, "Função", funcao),
        rotuloBase,
        el("label", {}, "n", campoN)),
      el("div", { class: "sim-palco" },
        el("div", {}, el("p", { class: "sim-titulo" }, "Pilha de chamadas"), pilha),
        el("div", {},
          texto,
          el("div", { class: "sim-navegacao" }, voltar, avancar, reproduzir, recomecar, passo),
          painel)),
      el("div", { class: "sim-bastidores" },
        el("div", {}, el("p", { class: "sim-titulo" }, "Próxima linha"), codigo, contas),
        blocoSaida, blocoArvore));
    raiz.setAttribute("role", "group");
    raiz.setAttribute("aria-label", "Simulador de recursão");

    raiz.addEventListener("keydown", (e) => {
      if (e.target.closest("select, pre") || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "ArrowRight") { e.preventDefault(); ir(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); ir(-1); }
    });

    function perguntaDe(k) {
      const p = quadros[k].pergunta;
      if (!p || previsao.value === "nao") return null;
      return previsao.value === "chave" && !p.chave ? null : p;
    }
    const travado = () => perguntaDe(atual) && !respostas.has(atual);

    function trocarFuncao(n) {
      const f = FUNCOES[funcao.value];
      campoN.replaceChildren(...faixa(f.min, f.max));
      const pedido = /^\d+$/.test(n) ? Number(n) : NaN;
      campoN.value = pedido >= f.min && pedido <= f.max ? pedido : f.padrao;
      rotuloBase.hidden = !f.temBase;
      reiniciar();
    }

    function reiniciar() {
      parar();
      quadros = gerarQuadros(funcao.value, Number(campoN.value), Number(campoBase.value));
      atual = 0;
      respostas = new Map();
      const fim = quadros[quadros.length - 1];
      lugares = posicoes(fim.nos);
      blocoSaida.hidden = funcao.value !== "contar";
      blocoArvore.hidden = !FUNCOES[funcao.value].temArvore;
      // Reserva a altura máxima da pilha e da saída, para a página não pular.
      raiz.style.setProperty("--sim-altura", fim.maiorAltura);
      raiz.style.setProperty("--sim-linhas", Math.max(1, fim.saida.length));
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
      if (travado()) return;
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
      desenharPilha(q);
      texto.textContent = q.texto;
      passo.textContent = `Passo ${atual + 1} de ${quadros.length}`;
      voltar.disabled = atual === 0;
      avancar.disabled = Boolean(travado()) || atual === quadros.length - 1;
      reproduzir.hidden = previsao.value === "passo";
      reproduzir.disabled = Boolean(travado());
      codigo.replaceChildren(...FUNCOES[funcao.value].codigo.map(([id, linha]) =>
        el("span", { class: "sim-linha" + (id === q.linha ? " sim-ativa" : "") }, linha)));
      saida.textContent = q.saida.join("\n");
      contas.textContent = `Chamadas feitas: ${q.chamadas} · Na pilha: ${q.pilha.length} · Maior altura: ${q.maiorAltura}`;
      if (!blocoArvore.hidden) desenharArvore(q);
      desenharPainel(q);
    }

    function desenharPilha(q) {
      const topo = q.pilha.length - 1;
      const itens = q.pilha.map((c, k) =>
        el("li", { class: "sim-chamada " + (k === topo ? "sim-topo" : "sim-espera") },
          el("span", { class: "sim-nome" }, c.nome),
          el("span", { class: "sim-situacao" }, k === topo ? "executando" : "esperando"),
          el("span", { class: "sim-expressao" }, c.espera || " ")));
      if (q.saiu) {
        itens.push(el("li", { class: "sim-chamada sim-saiu" },
          el("span", { class: "sim-nome" }, q.saiu.nome),
          el("span", { class: "sim-situacao" }, "saiu"),
          el("span", { class: "sim-expressao" }, q.saiu.valor === null ? "terminou" : `devolveu ${q.saiu.valor}`)));
      }
      pilha.replaceChildren(...itens);
    }

    function desenharArvore(q) {
      const [passoX, passoY, largura, altura] = [50, 62, 42, 40];
      const cx = (k) => lugares.x[k] * passoX + largura / 2 + 3;
      const cy = (k) => q.nos[k].nivel * passoY + 3;
      const naPilha = new Set();
      // Uma chamada sem valor ainda está na pilha; a última delas é o topo.
      q.nos.forEach((c, k) => { if (c.valor === null) naPilha.add(k); });
      const topo = Math.max(-1, ...naPilha);
      const w = (lugares.folhas - 1) * passoX + largura + 6;
      arvore.setAttribute("viewBox", `0 0 ${w} ${(lugares.niveis - 1) * passoY + altura + 6}`);
      arvore.style.maxWidth = `${w * 1.15}px`;
      arvore.setAttribute("aria-label", "Árvore de chamadas: " + q.nos.map((c) =>
        `fibonacci(${c.arg}) ${c.valor === null ? "na pilha" : "devolveu " + c.valor}`).join("; "));
      arvore.replaceChildren(
        ...q.nos.map((c, k) => (c.pai === null ? null : svg("line", {
          class: "sim-galho", x1: cx(c.pai), y1: cy(c.pai) + altura, x2: cx(k), y2: cy(k),
        }))).filter(Boolean),
        ...q.nos.map((c, k) => svg("g", { class: "sim-no " + (k === topo ? "sim-topo" : naPilha.has(k) ? "sim-espera" : "sim-saiu") },
          svg("rect", { x: cx(k) - largura / 2, y: cy(k), width: largura, height: altura, rx: 5 }),
          svg("text", { x: cx(k), y: cy(k) + 17 }, String(c.arg)),
          svg("text", { x: cx(k), y: cy(k) + 33, class: "sim-devolvido" }, c.valor === null ? "…" : `→ ${c.valor}`))));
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
      const nos = [
        el("p", { class: "sim-titulo" }, "Resultado"),
        el("p", { class: "sim-enunciado" },
          `Chamadas feitas: ${q.chamadas}. Maior altura da pilha: ${q.maiorAltura}.`),
      ];
      if (q.repeticao) nos.push(el("p", {}, q.repeticao));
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

    const pedido = raiz.dataset;
    if (["passo", "chave", "nao"].includes(pedido.previsao)) previsao.value = pedido.previsao;
    if (Object.hasOwn(FUNCOES, pedido.funcao || "")) funcao.value = pedido.funcao;
    if (/^[2-5]$/.test(pedido.base || "")) campoBase.value = pedido.base;
    trocarFuncao(pedido.n);
  }

  function iniciar() {
    document.querySelectorAll(".sim-recursao").forEach((raiz) => {
      // Na página própria do simulador, o endereço escolhe o exercício:
      // recursao.html?funcao=potencia&base=3&n=10&previsao=chave
      if (raiz.hasAttribute("data-usa-endereco")) {
        const busca = new URLSearchParams(global.location.search);
        for (const nome of ["funcao", "n", "base", "previsao"]) {
          if (busca.has(nome)) raiz.dataset[nome] = busca.get(nome);
        }
      }
      montar(raiz);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})(typeof window !== "undefined" ? window : globalThis);
