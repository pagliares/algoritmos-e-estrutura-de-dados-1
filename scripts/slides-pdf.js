// Gera um PDF ao lado de cada apresentação reveal.js das aulas do site renderizado
// (slides.html e eventuais apresentações extras).
// Uso: node scripts/slides-pdf.js [pasta-do-site]   (padrão: _site)
// Usa o modo de impressão do reveal.js (?print-pdf) num Chromium headless.
const { chromium } = require('playwright');
const { readdirSync, readFileSync } = require('node:fs');
const { join, resolve } = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {

const site = resolve(process.argv[2] ?? '_site');
const aulasDir = join(site, 'aulas');
// Endereço público do site, para os links do PDF.
const endereco = readFileSync(join(__dirname, '..', '_quarto.yml'), 'utf8')
  .match(/^\s*site-url:\s*"([^"]+?)\/?"/m)[1];
// Todo .html de uma pasta de aula que seja uma apresentação reveal.js
// (a página da aula e os notebooks não são).
const decks = readdirSync(aulasDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .flatMap((d) => readdirSync(join(aulasDir, d.name))
    .filter((f) => f.endsWith('.html'))
    .map((f) => join(aulasDir, d.name, f)))
  .filter((f) => readFileSync(f, 'utf8').includes('class="reveal"'))
  .sort();

const browser = await chromium.launch();
// Viewport do tamanho da página do PDF, para o reveal.js não refazer o layout ao imprimir.
  const page = await browser.newPage({ viewport: { width: 1155, height: 770 } });
let falhas = 0;
for (const html of decks) {
  const pdf = html.replace(/\.html$/, '.pdf');
  try {
    await page.emulateMedia({ media: 'print' });
    await page.goto(pathToFileURL(html).href + '?print-pdf', { waitUntil: 'load' });
    // O reveal.js monta as páginas de impressão (.pdf-page) depois de carregar.
    await page.waitForSelector('.reveal .pdf-page', { timeout: 30000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    // Slides com scroll (scrollable: true) passam da altura da página no PDF.
    // Reduz só esses slides para caberem inteiros em uma página.
    const reduzidos = await page.evaluate(() => {
      const altura = Reveal.getConfig().height;
      const alvo = altura - 20; // folga para o rodapé
      let n = 0;
      for (const sec of document.querySelectorAll('.reveal .pdf-page > section')) {
        // Mede a altura real do conteúdo, sem a altura fixa dos slides com scroll.
        const original = sec.style.cssText;
        sec.style.height = 'auto';
        sec.style.minHeight = '0';
        sec.style.maxHeight = 'none';
        const h = sec.scrollHeight;
        sec.style.cssText = original;
        if (h <= altura + 2) continue;
        // Usa zoom (e não transform): zoom também reduz o espaço que o slide
        // ocupa no layout, e o Chromium não corta o que passaria da página.
        const z = alvo / h;
        const left = parseFloat(sec.style.left) || 0;
        const top = parseFloat(sec.style.top) || 0;
        const largura = sec.offsetWidth;
        const definir = (prop, valor) => sec.style.setProperty(prop, valor, 'important');
        definir('zoom', String(z));
        definir('left', `${(left + (largura * (1 - z)) / 2) / z}px`);
        definir('top', `${top / z}px`);
        definir('height', `${h}px`);
        definir('max-height', 'none');
        definir('overflow', 'visible');
        n++;
      }
      return n;
    });
    // Links relativos virariam caminhos do computador que gerou o PDF (file://).
    await page.evaluate(({ local, publico }) => {
      for (const a of document.querySelectorAll('.reveal a[href]')) {
        if (a.href.startsWith(local)) a.href = publico + a.href.slice(local.length);
      }
    }, { local: pathToFileURL(site).href, publico: endereco });
    if (reduzidos) console.log(`  ${reduzidos} slide(s) reduzido(s) para caber na página`);
    await page.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true });
    console.log('PDF gerado:', pdf.replace(site + '/', ''));
  } catch (e) {
    falhas++;
    console.error('Falha ao gerar', pdf, '\n', e.message);
  }
}
await browser.close();
if (falhas) process.exit(1);
})();
