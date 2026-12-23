"""Gera o fundo dos slides de conteúdo, combinando com a capa da disciplina.

Uso: python scripts/gerar-fundo-slides.py
Cria recursos/fundo/slides-conteudo.svg: um verde bem claro com redemoinhos de
pinceladas no estilo da *Noite Estrelada*, de Van Gogh (como o céu da imagem
do topo do site), e aglomerados da rede de nós da capa. Tudo fica esmaecido e
concentrado nas bordas; uma máscara deixa o centro quase liso, onde fica o texto.
"""
import math
import random
from pathlib import Path

L, A = 1600, 900
rng = random.Random(2027)

# Paleta do modo claro do site (tons mais fechados das cores da capa).
PINCEL = ["#7fc4b0", "#94d0be", "#6fb5a1", "#a9dccd"]
PONTOS = ["#3b8573"] * 5 + ["#5cae98"] * 3 + ["#1f9e92"] * 3 + ["#e0764a", "#d99a00"]


def arco(cx, cy, r, a0, da):
    x0, y0 = cx + r * math.cos(a0), cy + r * math.sin(a0)
    x1, y1 = cx + r * math.cos(a0 + da), cy + r * math.sin(a0 + da)
    return f'M{x0:.1f},{y0:.1f} A{r:.1f},{r:.1f} 0 0,1 {x1:.1f},{y1:.1f}'


def redemoinho(cx, cy, rmax, n):
    """Pinceladas curtas em arcos concêntricos, como os céus de Van Gogh."""
    traços = []
    for _ in range(n):
        r = rng.uniform(8, rmax)
        a0 = rng.uniform(0, 2 * math.pi)
        da = rng.uniform(0.25, 0.9) * (40 / max(r, 40))
        larg = rng.choice([1.6, 2.2, 2.8, 3.4])
        traços.append(
            f'<path d="{arco(cx, cy, r, a0, da + 0.15)}" stroke="{rng.choice(PINCEL)}" '
            f'stroke-width="{larg}" stroke-linecap="round" fill="none"/>')
    return traços


def correntes(n):
    """Pinceladas onduladas soltas, que ligam os redemoinhos."""
    traços = []
    for _ in range(n):
        x, y = rng.uniform(-50, L), rng.uniform(0, A)
        comp = rng.uniform(60, 160)
        curva = rng.uniform(-25, 25)
        traços.append(
            f'<path d="M{x:.1f},{y:.1f} q{comp / 2:.1f},{curva:.1f} {comp:.1f},0" '
            f'stroke="{rng.choice(PINCEL)}" stroke-width="{rng.choice([1.4, 2, 2.6])}" '
            f'stroke-linecap="round" fill="none"/>')
    return traços


def constelacao(cx, cy, n):
    pontos = []
    for _ in range(n):
        pontos.append((cx + rng.gauss(0, 70), cy + rng.gauss(0, 55),
                       rng.choice([2, 2.6, 3.2, 4]), rng.choice(PONTOS)))
    linhas = []
    for i, (x1, y1, *_ ) in enumerate(pontos):
        viz = sorted((math.dist((x1, y1), (x2, y2)), j) for j, (x2, y2, *_ ) in enumerate(pontos) if j != i)
        for d, j in viz[:2]:
            if d < 120 and (min(i, j), max(i, j)) not in linhas:
                linhas.append((min(i, j), max(i, j)))
    out = [f'<line x1="{pontos[i][0]:.1f}" y1="{pontos[i][1]:.1f}" x2="{pontos[j][0]:.1f}" '
           f'y2="{pontos[j][1]:.1f}" stroke="#5f9a8b" stroke-width="1" opacity="0.5"/>' for i, j in linhas]
    out += [f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{c}"/>' for x, y, r, c in pontos]
    return out


pinceis = correntes(45)
for cx, cy, rmax, n in [(1500, 90, 220, 150), (80, 840, 240, 160)]:
    pinceis += redemoinho(cx, cy, rmax, n)

estrelas = []
for cx, cy, n in [(1340, 250, 9), (260, 690, 9)]:
    estrelas += constelacao(cx, cy, n)
for _ in range(35):
    estrelas.append(f'<circle cx="{rng.uniform(0, L):.1f}" cy="{rng.uniform(0, A):.1f}" '
                    f'r="{rng.choice([1, 1.3, 1.6])}" fill="#5f9a8b"/>')

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {L} {A}" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="ceu" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f0f9f6"/>
      <stop offset="0.5" stop-color="#fafdfc"/>
      <stop offset="1" stop-color="#eef8f4"/>
    </linearGradient>
    <radialGradient id="centro" cx="0.47" cy="0.52" r="0.62">
      <stop offset="0.45" stop-color="#000"/>
      <stop offset="0.75" stop-color="#777"/>
      <stop offset="1" stop-color="#fff"/>
    </radialGradient>
    <mask id="bordas"><rect width="{L}" height="{A}" fill="url(#centro)"/></mask>
  </defs>
  <rect width="{L}" height="{A}" fill="url(#ceu)"/>
  <g mask="url(#bordas)">
    <g opacity="0.3">{"".join(pinceis)}</g>
    <g opacity="0.45">{"".join(estrelas)}</g>
  </g>
</svg>
'''
destino = Path(__file__).resolve().parent.parent / "recursos" / "fundo" / "slides-conteudo.svg"
destino.write_text(svg, encoding="utf-8")
print(destino, f"{len(svg) / 1024:.0f} KB")
