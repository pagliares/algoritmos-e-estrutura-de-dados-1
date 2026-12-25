// Gera o "Mapa de progresso": um PDF para o estudante imprimir, fixar na parede
// e marcar com um X cada atividade concluída ao longo do semestre.
// Uso: node scripts/mapa-progresso-pdf.js [arquivo-de-saída]
//      (padrão: _site/mapa-de-progresso.pdf; com --html, grava também o HTML ao lado)
// As atividades vêm das tabelas "Estudo da semana" das páginas das aulas. As provas
// e as datas do projeto final vêm de _cronograma_tabela.md. Assim, o PDF acompanha
// qualquer mudança no planejamento sem edição à mão.
const { chromium } = require('playwright');
const { readFileSync, writeFileSync, mkdirSync } = require('node:fs');
const { dirname, join, resolve } = require('node:path');
const { execFileSync } = require('node:child_process');

const raiz = resolve(__dirname, '..');
const saida = resolve(process.argv.filter((a) => !a.startsWith('--'))[2] ?? join(raiz, '_site', 'mapa-de-progresso.pdf'));
const gravarHtml = process.argv.includes('--html');

// Atividades genéricas que se repetem toda semana não entram na contagem.
const IGNORAR = [/^Anotar as dúvidas/i];

const texto = (md) => md
  .replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
  .replace(/\*\*([^*]+)\*\*/g, '$1')
  .replace(/\*([^*]+)\*/g, '$1')
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .trim();

const celulas = (linha) => linha.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());

// 1. As semanas: período, aulas e a página que traz o Estudo da semana.
const estudo = readFileSync(join(raiz, 'estudo.qmd'), 'utf8');
const semanas = estudo.split('\n')
  .filter((l) => /^\|\s*\d+\s*\|/.test(l))
  .map((l) => {
    const [num, periodo, aulas, foco, onde] = celulas(l);
    const pagina = onde.match(/\((aulas\/aula-\d+\/index\.qmd)/)[1];
    const [a0, a1] = aulas.split(/[–-]/).map(Number);
    return {
      num: Number(num), periodo, aulas: a1 ? [a0, a1] : [a0],
      revisao: /\*\*Revisão:\*\*/.test(foco), pagina, atividades: [], marcos: [],
    };
  });

// 2. As atividades de cada semana.
for (const s of semanas) {
  const md = readFileSync(join(raiz, s.pagina), 'utf8');
  const secao = md.split(/^## Estudo da semana/m)[1].split(/^## /m)[0];
  for (const l of secao.split('\n')) {
    if (!/^\|/.test(l) || /^\|\s*:?-/.test(l) || /^\|\s*Atividade/.test(l) || /\*\*Total\*\*/.test(l)) continue;
    const [atividade, tempo] = celulas(l);
    if (IGNORAR.some((r) => r.test(atividade))) continue;
    s.atividades.push({ texto: texto(atividade), tempo });
  }
  if (!s.atividades.length) throw new Error(`Nenhuma atividade encontrada em ${s.pagina}`);
}

// 3. Provas e datas do projeto final, ligadas à semana da aula. As apresentações não
// aparecem na coluna "Entregas": são as aulas da unidade "Projeto final".
const crono = readFileSync(join(raiz, '_cronograma_tabela.md'), 'utf8');
for (const l of crono.split('\n')) {
  if (!/^\|\s*\d+\s*\|/.test(l)) continue;
  const c = celulas(l);
  const aula = Number(c[0]); const data = c[1].split('·')[0].trim(); const entrega = texto(c[5]);
  const s = semanas.find((x) => aula >= x.aulas[0] && aula <= (x.aulas[1] ?? x.aulas[0]));
  if (!s) throw new Error(`A aula ${aula} não está em nenhuma semana de estudo.qmd`);
  if (entrega !== '—') {
    s.marcos.push({ tipo: entrega.startsWith('Prova') ? 'prova' : 'projeto', rotulo: entrega.replace(/ \(.*\)$/, ''), datas: [data] });
  }
  if (c[3] === 'Projeto final') {
    const anterior = s.marcos.find((m) => m.tipo === 'apresentacao');
    if (anterior) anterior.datas.push(data);
    else s.marcos.push({ tipo: 'apresentacao', rotulo: 'Apresentações', datas: [data] });
  }
}

// Semanas na primeira folha (a constelação ocupa o topo dela).
const CORTE = 8;
const total = semanas.reduce((n, s) => n + s.atividades.length, 0);
const metas = Array.from({ length: 10 }, (_, k) => Math.ceil(((k + 1) * total) / 10));

// --- Ícones (SVG em linha, para não depender de fontes de emoji) -----------------
const ICONES = {
  projeto: '<svg viewBox="0 0 16 16"><path d="M3 15V1.5M3 2h9l-2.2 3L12 8H3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/></svg>',
  prova: '<svg viewBox="0 0 16 16"><path d="M10.5 2.5l3 3L6 13H3v-3z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  apresentacao: '<svg viewBox="0 0 16 16"><rect x="5.5" y="1.5" width="5" height="8" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M3 8a5 5 0 0 0 10 0M8 13v2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
};

const estrela = (cx, cy, r) => {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5; const rr = i % 2 ? r * 0.45 : r;
    p.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return p.join(' ');
};

// A constelação: dez estrelas ligadas como os nós de uma lista encadeada, subindo da
// esquerda (inicio) para a direita (None).
function constelacao() {
  const L = 1000; const A = 190;
  const pos = metas.map((_, k) => [88 + (k * (L - 176)) / 9, 140 - k * 7 - (k % 2 ? 0 : 24)]);
  const raio = (k) => 17 + k * 1.1;
  // Pontinhos de fundo, fixos (semente própria), no estilo da capa.
  let semente = 2027; const rnd = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
  const PONTOS = ['#7fdcc0', '#2ec4b6', '#a9cfc3', '#ffc857', '#ff8a5c'];
  const fundo = Array.from({ length: 70 }, () =>
    `<circle cx="${(rnd() * L).toFixed(0)}" cy="${(rnd() * A).toFixed(0)}" r="${(0.8 + rnd() * 1.6).toFixed(1)}" fill="${PONTOS[Math.floor(rnd() * PONTOS.length)]}" opacity="0.55"/>`).join('');
  // Cada seta sai da borda de uma estrela e para antes da seguinte.
  const seta = ([x0, y0], [x1, y1], r0, r1) => {
    const d = Math.hypot(x1 - x0, y1 - y0); const ux = (x1 - x0) / d; const uy = (y1 - y0) / d;
    const [a, b] = [r0 + 4, d - r1 - 6];
    return `<path d="M${(x0 + ux * a).toFixed(1)},${(y0 + uy * a).toFixed(1)} L${(x0 + ux * b).toFixed(1)},${(y0 + uy * b).toFixed(1)}" fill="none" stroke="#1f9e85" stroke-width="1.8" marker-end="url(#ponta)"/>`;
  };
  const setas = pos.slice(1).map((p, k) => seta(pos[k], p, raio(k), raio(k + 1))).join('');
  const [xi, yi] = pos[0]; const [xf, yf] = pos.at(-1);
  const pontas = `<text x="4" y="${yi + 5}" class="ponta">inicio</text>${seta([50, yi], pos[0], 0, raio(0))}
    <text x="${L - 4}" y="${yf + 5}" class="ponta" text-anchor="end">None</text>${seta(pos.at(-1), [L - 40, yf], raio(9), 0)}`;
  const estrelas = pos.map(([x, y], k) => {
    const r = raio(k);
    return `<polygon points="${estrela(x, y, r)}" fill="#fff" stroke="#0f4a40" stroke-width="2" stroke-linejoin="round"/>
      <text x="${x}" y="${y - r - 7}" class="pct">${(k + 1) * 10}%</text>
      <text x="${x}" y="${y + r + 17}" class="meta">${metas[k]} ✕</text>`;
  }).join('');
  return `<svg class="constelacao" viewBox="0 0 ${L} ${A}">
    <defs><marker id="ponta" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#1f9e85"/></marker></defs>
    ${fundo}${setas}${pontas}${estrelas}</svg>`;
}

function cartao(s) {
  const marcos = s.marcos.map((m) => `<div class="marco ${m.tipo}">${ICONES[m.tipo]}<span>${m.rotulo} · ${m.datas.join(' e ')}</span></div>`).join('');
  const [a0, a1] = s.aulas;
  const aulas = a1 ? `aulas ${a0} ${a1 === a0 + 1 ? 'e' : 'a'} ${a1}` : `aula ${a0}`;
  const etiqueta = s.revisao ? '<div class="etiqueta">Semana de revisão</div>' : '';
  const linhas = s.atividades.map((a) => `<tr><td class="ativ">${a.texto}</td><td class="tempo">${a.tempo.replace(' ', '&nbsp;')}</td><td class="caixa"><span></span></td></tr>`).join('');
  return `<section class="semana">
    <header><span class="num">Semana ${s.num}</span><span class="per">${s.periodo} · ${aulas}</span></header>
    ${etiqueta}${marcos}<table>${linhas}</table></section>`;
}

// Data da última atualização: o último commit que mudou o planejamento (Estudo da
// semana, páginas das aulas ou cronograma). Sem histórico do Git, usa a data de hoje.
const atualizado = (() => {
  try {
    const iso = execFileSync('git', ['log', '-1', '--format=%cI', '--', 'estudo.qmd', 'aulas/*/index.qmd', '_cronograma_tabela.md'],
      { cwd: raiz, encoding: 'utf8' }).trim();
    if (iso) return new Date(iso);
  } catch { /* sem Git */ }
  return new Date();
})().toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });

const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Mapa de progresso</title>
<style>
@page { size: A4 landscape; margin: 9mm 10mm 8mm; }
* { box-sizing: border-box; }
body { margin: 0; font-family: Inter, "Helvetica Neue", Arial, sans-serif; color: #1b302b; font-size: 8.2pt; line-height: 1.22; }
.topo { display: flex; align-items: flex-end; justify-content: space-between; border-bottom: 2.5px solid #06231f; padding-bottom: 2mm; }
.topo h1 { margin: 0; font-size: 19pt; color: #06231f; letter-spacing: -0.01em; }
.topo h1 small { display: block; white-space: nowrap; font-size: 8.2pt; font-weight: 500; color: #48605a; letter-spacing: 0; margin-top: 1mm; }
.topo .nome { font-size: 9pt; color: #48605a; }
.topo .nome { white-space: nowrap; }
.topo .nome span { display: inline-block; width: 62mm; border-bottom: 1px solid #48605a; margin-left: 2mm; }
.faixa { display: grid; grid-template-columns: 1fr 64mm; gap: 6mm; align-items: center; margin: 1mm 0 2mm; }
.constelacao { width: 100%; height: auto; display: block; }
.constelacao .pct { font: 700 15px Inter, sans-serif; fill: #06231f; text-anchor: middle; }
.constelacao .ponta { font: 600 13px "DejaVu Sans Mono", monospace; fill: #0f6b57; }
.constelacao .meta { font: 500 12px Inter, sans-serif; fill: #0f6b57; text-anchor: middle; }
.como { font-size: 8pt; color: #1b302b; border-left: 3px solid #2ec4b6; padding: 1mm 0 1mm 3mm; }
.como p { margin: 0 0 1.4mm; }
.como .assin { color: #48605a; font-style: italic; margin: 0; }
.legenda { display: flex; gap: 4mm; flex-wrap: wrap; margin-top: 1.5mm; }
.legenda .marco { margin: 0; }
.grade { column-count: 4; column-gap: 4mm; }
.p2 { break-before: page; }
.topo2 { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2.5px solid #06231f; padding-bottom: 1.5mm; margin-bottom: 3mm; }
.topo2 b { font-size: 12pt; color: #06231f; }
.topo2 span { color: #48605a; }
.semana { break-inside: avoid; border: 1px solid #c3dbd3; border-radius: 2.2mm; padding: 1.6mm 2mm 1.2mm; margin-bottom: 2.6mm; }
.semana header { display: flex; align-items: baseline; gap: 1.2mm; border-bottom: 1px solid #dcebe5; padding-bottom: 0.8mm; margin-bottom: 0.6mm; }
.semana .num { font-weight: 700; font-size: 10pt; color: #06231f; }
.semana .per { color: #48605a; font-size: 7.4pt; letter-spacing: -0.01em; white-space: nowrap; flex: 1; }
.etiqueta { width: fit-content; margin: 1mm 0; font-size: 7pt; font-weight: 600; color: #fff; background: #0f4a40; border-radius: 1mm; padding: 0.2mm 1.2mm; }
.marco { display: flex; align-items: center; gap: 1mm; font-weight: 600; font-size: 8pt; margin: 0.6mm 0; color: #a8451c; }
.marco svg { width: 3.2mm; height: 3.2mm; flex: none; }
.marco.prova { color: #0f4a40; } .marco.apresentacao { color: #b07a00; }
table { width: 100%; border-collapse: collapse; }
td { vertical-align: top; padding: 0.9mm 0; border-bottom: 0.5px dotted #c3dbd3; }
tr:last-child td { border-bottom: 0; }
td.tempo { color: #48605a; white-space: nowrap; padding-left: 1.2mm; text-align: right; font-size: 7.4pt; }
td.caixa { width: 6mm; padding-left: 1.4mm; }
td.caixa span { display: block; width: 4.2mm; height: 4.2mm; border: 1.2px solid #0f4a40; border-radius: 0.6mm; }
code { font-family: "DejaVu Sans Mono", monospace; font-size: 7.6pt; }
.rodape { position: fixed; bottom: 0; left: 0; right: 0; font-size: 6.4pt; color: #8a8f98; display: flex; justify-content: space-between; }
</style></head><body>
<div class="topo"><h1>Meu mapa de progresso<small>Algoritmos e Estruturas de Dados I · 2027/02 · ICSA/UNIFAL-MG, campus Varginha · ${total} atividades em ${semanas.length} semanas · atualizado em ${atualizado}</small></h1>
<div class="nome">Nome:<span></span></div></div>
<div class="faixa">${constelacao()}
<div class="como">
<p>Imprima as duas folhas e fixe-as lado a lado perto de onde você estuda. A cada atividade concluída, marque um <b>X</b> na caixa.</p>
<p>Quando o total de X chegar ao número embaixo de uma estrela, pinte essa estrela. São ${total} atividades: cada estrela vale 10% do caminho.</p>
<p>As estrelas formam uma lista encadeada: comece no <code>inicio</code> e siga as setas até o <code>None</code>.</p>
<p class="assin">Bons estudos! · Prof. Rodrigo Martins Pagliares</p>
<div class="legenda"><div class="marco prova">${ICONES.prova}<span>prova</span></div><div class="marco projeto">${ICONES.projeto}<span>projeto final</span></div><div class="marco apresentacao">${ICONES.apresentacao}<span>apresentação</span></div></div>
</div></div>
<div class="grade">${semanas.slice(0, CORTE).map(cartao).join('')}</div>
<div class="topo2 p2"><b>Meu mapa de progresso · continuação</b><span>Semanas ${semanas[CORTE].num} a ${semanas.at(-1).num} · atualizado em ${atualizado} · Nome:<span style="display:inline-block;width:60mm;border-bottom:1px solid #48605a"></span></span></div>
<div class="grade">${semanas.slice(CORTE).map(cartao).join('')}</div>
<div class="rodape"><span>Atividades do Estudo da semana de cada aula · atualizado em ${atualizado}</span><span>pagliares.github.io/algoritmos-e-estrutura-de-dados-1</span></div>
</body></html>`;

(async () => {
  mkdirSync(dirname(saida), { recursive: true });
  if (gravarHtml) writeFileSync(saida.replace(/\.pdf$/, '.html'), html);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: saida, preferCSSPageSize: true, printBackground: true });
  await browser.close();
  console.log(`${saida}: ${total} atividades em ${semanas.length} semanas`);
})();
