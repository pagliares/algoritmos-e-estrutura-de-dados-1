"""Gera a imagem de fundo da capa do site e dos slides (SVG, 1920x1080).

A imagem é feita só com código, sem material de terceiros.
Uso:  python3 scripts/gerar_capas.py
Saída: recursos/capa/capa-listas.svg

À direita, uma rede de nós, no estilo das capas das outras disciplinas. À
esquerda, bem suaves, um array com índices e uma lista encadeada. O texto da
capa fica por cima.
"""
import math
import random
from pathlib import Path

W, H = 1920, 1080
SAIDA = Path(__file__).resolve().parent.parent / "recursos" / "capa"
FUNDO, FUNDO_CLARO = "#06231f", "#0f4a40"
TRACO, SOLTA = "#8fe3cb", "#c4f0e2"


def rede(rnd):
    """Pontos em grupos, cada um ligado aos dois vizinhos mais próximos."""
    grupos = [((1380, 330), 170, "#2ec4b6"), ((1650, 640), 190, "#ffc857"),
              ((1180, 760), 160, "#ff8a5c"), ((1700, 220), 120, "#7fdcc0")]
    pontos = []
    for (cx, cy), s, cor in grupos:
        for _ in range(70):
            x, y = rnd.gauss(cx, s), rnd.gauss(cy, s * 0.8)
            if -40 < x < W + 40 and -40 < y < H + 40:
                pontos.append((x, y, cor))
    for _ in range(120):  # pontos soltos, pequenos
        pontos.append((rnd.uniform(700, W), rnd.uniform(0, H), SOLTA))
    linhas = []
    for i, (x, y, _) in enumerate(pontos):
        vizinhos = sorted((math.hypot(x - a, y - b), j)
                          for j, (a, b, _) in enumerate(pontos) if j != i)[:2]
        for d, j in vizinhos:
            if d < 140:
                a, b, _ = pontos[j]
                linhas.append(f'<line x1="{x:.0f}" y1="{y:.0f}" x2="{a:.0f}" y2="{b:.0f}"/>')
    circulos = []
    for x, y, cor in pontos:
        solto = cor == SOLTA
        r = 1.8 if solto else rnd.choice([2.5, 3.5, 5, 7, 9])
        circulos.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r}" fill="{cor}" '
                        f'fill-opacity="{0.5 if solto else 0.85}"/>')
    return (f'<g stroke="{TRACO}" stroke-opacity="0.16" stroke-width="1.2">{"".join(linhas)}</g>'
            f'<g>{"".join(circulos)}</g>')


def caixa(x, y, w, h):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6"/>'


def seta(x1, y1, x2, y2):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" marker-end="url(#ponta)"/>'


def rotulo(x, y, texto, tamanho=24):
    return f'<text x="{x}" y="{y}" font-size="{tamanho}">{texto}</text>'


def estruturas():
    """Um array no alto e uma lista encadeada na base, só no contorno."""
    formas, textos = [], []
    lado = 88
    # Array com índices.
    for i, v in enumerate([3, 8, 12, 17, 25, 31, 42, 56]):
        x = 130 + i * lado
        formas.append(caixa(x, 90, lado, lado))
        textos += [rotulo(x + lado / 2, 143, v, 28), rotulo(x + lado / 2, 212, i, 18)]
    # Lista encadeada: cada nó tem o dado e a referência ao próximo.
    for i, v in enumerate("ABCDE"):
        x = 130 + i * 190
        formas += [caixa(x, 880, 84, 72), caixa(x + 84, 880, 42, 72), seta(x + 105, 916, x + 184, 916)]
        textos.append(rotulo(x + 42, 926, v, 28))
    textos.append(rotulo(130 + 5 * 190 + 34, 925, "None", 24))
    return (f'<g mask="url(#m-esq)" opacity="0.2">'
            f'<g fill="none" stroke="{TRACO}" stroke-width="2">{"".join(formas)}</g>'
            f'<g fill="{SOLTA}" text-anchor="middle" font-family="monospace">{"".join(textos)}</g></g>')


def capa():
    rnd = random.Random(7)
    defs = (
        '<radialGradient id="bg" cx="0.75" cy="0.45" r="0.9">'
        f'<stop offset="0" stop-color="{FUNDO_CLARO}"/><stop offset="1" stop-color="{FUNDO}"/></radialGradient>'
        # Cobre a rede do lado esquerdo, onde fica o texto.
        '<linearGradient id="fade" x1="0" y1="0" x2="1" y2="0">'
        f'<stop offset="0" stop-color="{FUNDO}"/><stop offset="0.36" stop-color="{FUNDO}" stop-opacity="0.92"/>'
        f'<stop offset="0.66" stop-color="{FUNDO}" stop-opacity="0"/></linearGradient>'
        # As estruturas somem em direção à rede.
        '<linearGradient id="some" x1="0" y1="0" x2="1" y2="0">'
        '<stop offset="0" stop-color="#fff"/><stop offset="0.42" stop-color="#fff" stop-opacity="0.75"/>'
        '<stop offset="0.66" stop-color="#fff" stop-opacity="0"/></linearGradient>'
        f'<mask id="m-esq"><rect width="{W}" height="{H}" fill="url(#some)"/></mask>'
        '<marker id="ponta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">'
        f'<path d="M0,0 L10,5 L0,10 z" fill="{TRACO}"/></marker>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" '
            f'width="{W}" height="{H}" preserveAspectRatio="xMidYMid slice">\n<defs>{defs}</defs>\n'
            f'<rect width="{W}" height="{H}" fill="url(#bg)"/>{rede(rnd)}'
            f'<rect width="{W}" height="{H}" fill="url(#fade)"/>{estruturas()}\n</svg>\n')


if __name__ == "__main__":
    SAIDA.mkdir(parents=True, exist_ok=True)
    caminho = SAIDA / "capa-listas.svg"
    caminho.write_text(capa(), encoding="utf-8")
    print(caminho, f"{caminho.stat().st_size / 1024:.0f} KB")
