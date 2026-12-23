"""Gera as faixas de rede de nós das margens laterais do modo escuro do site.

Uso: python scripts/gerar-fundo-margens.py
Cria, em recursos/fundo/, as faixas esquerda e direita do modo escuro
(margem-esquerda.svg, margem-direita.svg) e do modo claro
(margem-esquerda-claro.svg, margem-direita-claro.svg).
Cada faixa é um ladrilho que se repete na vertical; os pontos ficam longe das
bordas de cima e de baixo para a emenda não aparecer. A rede some aos
poucos em direção ao centro da página, para não passar por trás do texto.
"""
import math
import random
from pathlib import Path

LARGURA, ALTURA = 420, 1400
# Paletas: a do modo escuro é a da capa; a do modo claro usa tons mais
# fechados das mesmas cores, para aparecerem de leve sobre o fundo branco.
PALETAS = {
    "escuro": {
        "cores": ["#c4f0e2"] * 5 + ["#7fdcc0"] * 3 + ["#2ec4b6"] * 3 + ["#ff8a5c", "#ffc857"],
        "solta": "#c4f0e2", "linha": "#8fe3cb", "linha_op": 0.22, "opacidade": 0.55,
    },
    "claro": {
        "cores": ["#3b8573"] * 5 + ["#5cae98"] * 3 + ["#1f9e92"] * 3 + ["#e0764a", "#d99a00"],
        "solta": "#5f9a8b", "linha": "#5f9a8b", "linha_op": 0.3, "opacidade": 0.55,
    },
}
CORES = PALETAS["escuro"]["cores"]


def gerar(semente):
    rng = random.Random(semente)
    pontos = []
    # Aglomerados, como na capa, mais concentrados perto da borda externa.
    for _ in range(9):
        cx = rng.triangular(10, LARGURA * 0.8, 40)
        cy = rng.uniform(80, ALTURA - 80)
        for _ in range(rng.randint(5, 9)):
            x = cx + rng.gauss(0, 45)
            y = cy + rng.gauss(0, 55)
            if 4 < x < LARGURA - 4 and 30 < y < ALTURA - 30:
                pontos.append((x, y, rng.choice([1.2, 1.6, 2.0, 2.6, 3.4]), rng.choice(CORES)))
    # Estrelas soltas.
    for _ in range(70):
        pontos.append((rng.uniform(4, LARGURA - 4), rng.uniform(20, ALTURA - 20), rng.choice([0.7, 0.9, 1.1]), "#c4f0e2"))

    linhas = []
    for i, (x1, y1, r1, _) in enumerate(pontos):
        if r1 < 1.2:
            continue
        vizinhos = sorted(
            (math.dist((x1, y1), (x2, y2)), j)
            for j, (x2, y2, r2, _) in enumerate(pontos) if j != i and r2 >= 1.2
        )
        for d, j in vizinhos[:2]:
            if d < 95 and (min(i, j), max(i, j)) not in linhas:
                linhas.append((min(i, j), max(i, j)))
    return pontos, linhas


def svg(pontos, linhas, espelhar, paleta="escuro"):
    pal = PALETAS[paleta]
    # Troca as cores dos pontos pela cor equivalente da paleta pedida.
    mapa = dict(zip(PALETAS["escuro"]["cores"], pal["cores"]))
    mapa[PALETAS["escuro"]["solta"]] = mapa.get(PALETAS["escuro"]["solta"], pal["solta"])
    pontos = [(x, y, r, pal["solta"] if r < 1.2 else mapa[c]) for x, y, r, c in pontos]
    # Máscara: opaca na borda externa, transparente na interna.
    x1, x2 = ("1", "0") if espelhar else ("0", "1")
    partes = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{LARGURA}" height="{ALTURA}" viewBox="0 0 {LARGURA} {ALTURA}">',
        f'<defs><linearGradient id="f" x1="{x1}" y1="0" x2="{x2}" y2="0">'
        '<stop offset="0" stop-color="#fff" stop-opacity="1"/>'
        '<stop offset="0.55" stop-color="#fff" stop-opacity="0.55"/>'
        '<stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
        f'<mask id="m"><rect width="{LARGURA}" height="{ALTURA}" fill="url(#f)"/></mask></defs>',
        f'<g mask="url(#m)" opacity="{pal["opacidade"]}">',
        f'<g stroke="{pal["linha"]}" stroke-opacity="{pal["linha_op"]}" stroke-width="1">',
    ]
    fx = (lambda x: LARGURA - x) if espelhar else (lambda x: x)
    for i, j in linhas:
        a, b = pontos[i], pontos[j]
        partes.append(f'<line x1="{fx(a[0]):.0f}" y1="{a[1]:.0f}" x2="{fx(b[0]):.0f}" y2="{b[1]:.0f}"/>')
    partes.append("</g>")
    for x, y, r, c in pontos:
        op = 0.55 if r < 1.2 else 0.8
        partes.append(f'<circle cx="{fx(x):.0f}" cy="{y:.0f}" r="{r}" fill="{c}" fill-opacity="{op}"/>')
    partes.append("</g></svg>")
    return "\n".join(partes) + "\n"


if __name__ == "__main__":
    pasta = Path(__file__).resolve().parent.parent / "recursos" / "fundo"
    pasta.mkdir(parents=True, exist_ok=True)
    for paleta, sufixo in (("escuro", ""), ("claro", "-claro")):
        (pasta / f"margem-esquerda{sufixo}.svg").write_text(svg(*gerar(2027), espelhar=False, paleta=paleta))
        (pasta / f"margem-direita{sufixo}.svg").write_text(svg(*gerar(1), espelhar=True, paleta=paleta))
