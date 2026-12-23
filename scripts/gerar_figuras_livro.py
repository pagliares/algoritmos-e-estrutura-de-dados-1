"""Gera as figuras do livro, usadas também nos slides.

Uso:  python3 scripts/gerar_figuras_livro.py
Saída: livro/figuras/*.svg

As figuras têm fundo claro próprio, para funcionarem no modo claro, no modo
escuro e no PDF. O texto usa DejaVu Sans Mono, que já vem com o Typst do Quarto.
Só usa a biblioteca padrão.
"""
from html import escape
from math import log2
from pathlib import Path

SAIDA = Path(__file__).resolve().parent.parent / "livro" / "figuras"

TINTA = "#06231f"      # texto e contornos
SUAVE = "#56635f"      # rótulos secundários
VERDE = "#0f6b57"      # setas e referências
CELULA = "#dcf5ec"     # posição ocupada
VAZIA = "#ffffff"      # posição livre
DESTAQUE = "#ffc857"   # o que mudou
FUNDO = "#f4faf7"
FONTE = "'DejaVu Sans Mono', Menlo, Consolas, monospace"


class Figura:
    def __init__(self, largura, altura, descricao):
        self.largura, self.altura, self.descricao = largura, altura, descricao
        self.partes = []

    def texto(self, x, y, conteudo, tamanho=16, cor=TINTA, ancora="middle", negrito=False):
        peso = ' font-weight="bold"' if negrito else ""
        self.partes.append(
            f'<text x="{x}" y="{y}" font-size="{tamanho}" fill="{cor}" '
            f'text-anchor="{ancora}"{peso}>{escape(str(conteudo))}</text>')

    def celula(self, x, y, conteudo="", largura=64, altura=46, fundo=CELULA, tamanho=18):
        tracejado = ' stroke-dasharray="4 3"' if fundo == VAZIA else ""
        self.partes.append(
            f'<rect x="{x}" y="{y}" width="{largura}" height="{altura}" '
            f'fill="{fundo}" stroke="{TINTA}" stroke-width="1.5"{tracejado}/>')
        self.texto(x + largura / 2, y + altura / 2 + tamanho * 0.36, conteudo, tamanho)

    def linha(self, x1, y1, x2, y2, cor=VERDE, espessura=2, seta=True):
        ponta = ' marker-end="url(#ponta)"' if seta else ""
        self.partes.append(
            f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{cor}" '
            f'stroke-width="{espessura}"{ponta}/>')

    def curva(self, caminho, cor=VERDE, espessura=2, seta=True):
        ponta = ' marker-end="url(#ponta)"' if seta else ""
        self.partes.append(
            f'<path d="{caminho}" fill="none" stroke="{cor}" '
            f'stroke-width="{espessura}" stroke-linejoin="round"{ponta}/>')

    def ponto(self, x, y):
        self.partes.append(f'<circle cx="{x}" cy="{y}" r="4.5" fill="{VERDE}"/>')

    def salvar(self, nome):
        svg = (
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.largura} {self.altura}" '
            f'width="{self.largura}" height="{self.altura}" role="img" font-family="{FONTE}">\n'
            f"<title>{escape(self.descricao)}</title>\n"
            '<defs><marker id="ponta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" '
            f'markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="{VERDE}"/></marker></defs>\n'
            f'<rect width="{self.largura}" height="{self.altura}" rx="10" fill="{FUNDO}"/>\n'
            + "\n".join(self.partes) + "\n</svg>\n")
        SAIDA.mkdir(parents=True, exist_ok=True)
        (SAIDA / nome).write_text(svg, encoding="utf-8")


def portaria():
    f = Figura(720, 250, "Os ingressos 4, 1 e 6 guardados em uma lista de usados e em uma lista de marcas")
    f.texto(30, 36, "Lista de usados: um item por pessoa que entrou", 15, ancora="start", negrito=True)
    for i, valor in enumerate([4, 1, 6]):
        f.celula(30 + 72 * i, 52, valor, largura=72)
    f.texto(30, 142, "Lista de marcas: uma posição por ingresso", 15, ancora="start", negrito=True)
    for i in range(8):
        usado = i in (1, 4, 6)
        f.celula(30 + 82 * i, 158, str(usado), largura=82, tamanho=15,
                 fundo=DESTAQUE if usado else CELULA)
        f.texto(71 + 82 * i, 226, i, 14, SUAVE)
    f.salvar("1-1-portaria.svg")


def crescimento():
    f = Figura(720, 440, "Crescimento de 1, log n, n, n log n e n ao quadrado para n de 1 a 16")
    x0, y0, largura, altura, nmax, ymax = 70, 380, 510, 340, 16, 64
    px = lambda n: x0 + (n - 1) / (nmax - 1) * largura
    py = lambda y: y0 - y / ymax * altura
    for y in range(0, ymax + 1, 16):
        f.linha(x0, py(y), x0 + largura, py(y), "#ccd6d2", 1, seta=False)
        f.texto(x0 - 10, py(y) + 5, y, 13, SUAVE, "end")
    for n in (1, 4, 8, 12, 16):
        f.texto(px(n), y0 + 22, n, 13, SUAVE)
    f.texto(x0 + largura / 2, y0 + 46, "tamanho da entrada (n)", 14, SUAVE)
    f.texto(x0 - 40, 24, "operações", 14, SUAVE, "start")
    curvas = [
        ("O(1)", lambda n: 1, 16, "#257de0"),
        ("O(log n)", log2, 16, "#f47230"),
        ("O(n)", lambda n: n, 16, "#00b894"),
        ("O(n log n)", lambda n: n * log2(n), 16, "#f2a600"),
        ("O(n²)", lambda n: n * n, 8, "#ee7fac"),
    ]
    for nome, funcao, fim, cor in curvas:
        passos = [1 + (fim - 1) * k / 60 for k in range(61)]
        caminho = "M" + " L".join(f"{px(n):.1f} {py(funcao(n)):.1f}" for n in passos)
        f.curva(caminho, cor, 2.5, seta=False)
        f.texto(px(fim) + 10, py(funcao(fim)) + 5, nome, 14, ancora="start")
    f.salvar("1-2-crescimento.svg")


def nome(f, y, texto):
    f.celula(30, y, texto, largura=110, altura=40, fundo=VAZIA)


def referencias():
    f = Figura(720, 220, "Depois de b = a, os dois nomes apontam para a mesma lista; c aponta para uma cópia")
    f.texto(85, 28, "nomes", 14, SUAVE)
    f.texto(450, 28, "objetos", 14, SUAVE)
    for y, texto in ((44, "a"), (96, "b"), (152, "c")):
        nome(f, y, texto)
    for i, valor in enumerate([7, 2, 9]):
        f.celula(340 + 72 * i, 66, valor, largura=72)
        f.celula(340 + 72 * i, 150, valor, largura=72)
    f.linha(140, 64, 334, 82)
    f.linha(140, 116, 334, 98)
    f.linha(140, 172, 334, 172)
    f.texto(572, 94, "a mesma lista", 13, SUAVE, "start")
    f.texto(572, 178, "uma cópia", 13, SUAVE, "start")
    f.salvar("1-3-referencias.svg")


def copia_rasa():
    f = Figura(720, 290, "Na cópia rasa, as duas listas externas apontam para as mesmas listas internas")
    for y, texto in ((56, "turmas"), (184, "copia")):
        nome(f, y, texto)
        f.linha(140, y + 20, 214, y + 20)
        for i in range(2):
            f.celula(220 + 60 * i, y - 3, largura=60)
            f.ponto(250 + 60 * i, y + 20)
    for y, valores in ((36, [8, 6]), (204, [5, 9])):
        for i, valor in enumerate(valores):
            f.celula(500 + 72 * i, y, valor, largura=72)
    f.curva("M250 76 C 300 20, 400 40, 494 52")
    f.curva("M310 76 C 380 80, 420 190, 494 219")
    f.curva("M250 204 C 300 120, 410 110, 494 67")
    f.curva("M310 204 C 380 215, 420 235, 494 233")
    f.texto(280, 268, "duas listas externas", 13, SUAVE)
    f.texto(572, 276, "listas internas compartilhadas", 13, SUAVE)
    f.salvar("1-3-copia-rasa.svg")


def memoria_contigua():
    f = Figura(720, 190, "Cinco inteiros de 8 bytes em posições vizinhas, a partir do endereço 1000")
    f.texto(30, 38, "índice", 14, SUAVE, "start")
    f.texto(30, 156, "endereço", 14, SUAVE, "start")
    for i, valor in enumerate([18, 25, 21, 30, 27]):
        x = 140 + 108 * i
        f.texto(x + 54, 38, i, 15)
        f.celula(x, 54, valor, largura=108, altura=62, fundo=DESTAQUE if i == 3 else CELULA, tamanho=20)
        f.texto(x + 54, 156, 1000 + 8 * i, 15)
    f.salvar("1-4-memoria-contigua.svg")


def insercao():
    f = Figura(720, 390, "Inserção de 25 na posição 1: os elementos 40, 30 e 20 andam uma posição para a direita")
    etapas = [
        ("início", [10, 20, 30, 40, ""], None, None),
        ("40 anda", [10, 20, 30, 40, 40], 3, 4),
        ("30 anda", [10, 20, 30, 30, 40], 2, 3),
        ("20 anda", [10, 20, 20, 30, 40], 1, 2),
        ("25 entra", [10, 25, 20, 30, 40], None, 1),
    ]
    for i in range(5):
        f.texto(232 + 88 * i, 30, i, 14, SUAVE)
    for k, (rotulo, valores, origem, destino) in enumerate(etapas):
        y = 44 + 68 * k
        f.texto(30, y + 29, rotulo, 15, ancora="start")
        for i, valor in enumerate(valores):
            fundo = DESTAQUE if i == destino else VAZIA if valor == "" else CELULA
            f.celula(188 + 88 * i, y, valor, largura=88, altura=44, fundo=fundo)
        if origem is not None:
            x = 188 + 88 * origem + 66
            f.linha(x, y + 22, x + 40, y + 22)
    f.salvar("1-4-insercao.svg")


def array_dinamico():
    f = Figura(720, 300, "Com o array cheio, um array de capacidade 8 recebe os 4 elementos e depois o novo")
    lado = 62
    f.texto(30, 34, "cheio: tamanho 4, capacidade 4", 15, ancora="start", negrito=True)
    for i, valor in enumerate([7, 2, 9, 4]):
        f.celula(30 + lado * i, 48, valor, largura=lado)
        f.linha(30 + lado * i + lado / 2, 98, 30 + lado * i + lado / 2, 166)
    f.texto(300, 138, "4 cópias", 14, SUAVE, "start")
    for i, valor in enumerate([7, 2, 9, 4, 1, "", "", ""]):
        fundo = DESTAQUE if i == 4 else VAZIA if valor == "" else CELULA
        f.celula(30 + lado * i, 172, valor, largura=lado, fundo=fundo)
    f.texto(30 + 6.5 * lado, 242, "livres", 14, SUAVE)
    f.texto(30, 276, "novo: tamanho 5, capacidade 8", 15, ancora="start", negrito=True)
    f.salvar("1-4-array-dinamico.svg")


def lista_python():
    f = Figura(720, 210, "A list guarda referências em posições vizinhas; os objetos ficam em outros lugares da memória")
    f.texto(30, 62, "list", 16, ancora="start", negrito=True)
    objetos = [(130, "18"), (330, "'Ana'"), (530, "3.5")]
    for i, (x, valor) in enumerate(objetos):
        f.celula(230 + 90 * i, 34, largura=90)
        f.ponto(275 + 90 * i, 57)
        f.linha(275 + 90 * i, 57, x + 55, 130)
        f.celula(x, 136, valor, largura=110, fundo=DESTAQUE)
    f.texto(520, 62, "referências vizinhas", 13, SUAVE, "start")
    f.texto(30, 166, "objetos", 13, SUAVE, "start")
    f.salvar("1-4-lista-python.svg")


def pilha_fatorial():
    f = Figura(860, 360, "A pilha de chamadas de fatorial(3) em sete momentos")
    # Cada momento lista os quadros do fundo para o topo: (n, conta que está à espera ou pronta).
    momentos = [
        ("chama", [(3, "")]),
        ("chama", [(3, "3 * ?"), (2, "")]),
        ("chama", [(3, "3 * ?"), (2, "2 * ?"), (1, "")]),
        ("caso base", [(3, "3 * ?"), (2, "2 * ?"), (1, "1 * ?"), (0, "1")]),
        ("volta", [(3, "3 * ?"), (2, "2 * ?"), (1, "1 * 1")]),
        ("volta", [(3, "3 * ?"), (2, "2 * 1")]),
        ("volta", [(3, "3 * 2")]),
    ]
    largura, altura, passo, chao = 104, 54, 118, 300
    f.texto(24, 34, "ida: as chamadas se empilham", 14, SUAVE, "start")
    f.texto(836, 34, "volta: a última sai primeiro", 14, SUAVE, "end")
    for k, (rotulo, quadros) in enumerate(momentos):
        x = 24 + passo * k
        for nivel, (n, conta) in enumerate(quadros):
            y = chao - altura * (nivel + 1)
            topo = nivel == len(quadros) - 1
            f.celula(x, y, largura=largura, altura=altura, fundo=DESTAQUE if topo else CELULA)
            f.texto(x + largura / 2, y + (23 if conta else 33), f"n = {n}", 15, negrito=topo)
            if conta:
                f.texto(x + largura / 2, y + 43, conta, 14)
        f.linha(x - 4, chao, x + largura + 4, chao, TINTA, 3, seta=False)
        f.texto(x + largura / 2, chao + 24, rotulo, 14)
    f.texto(430, chao + 48, "em amarelo, o topo da pilha: a única chamada que executa", 13, SUAVE)
    f.salvar("2-1-pilha.svg")


def arvore_fibonacci():
    f = Figura(860, 400, "Árvore de chamadas de fibonacci(5), com 15 chamadas")
    largura, altura, desnivel = 74, 40, 80
    nos, folhas = [], 0

    def montar(n, nivel):
        """Devolve o centro x: as folhas ficam lado a lado, e cada chamada, no meio das que fez."""
        nonlocal folhas
        y = 16 + desnivel * nivel
        if n < 2:
            x = 62 + 105 * folhas
            folhas += 1
        else:
            filhos = [montar(n - 1, nivel + 1), montar(n - 2, nivel + 1)]
            x = sum(filhos) / 2
            for filho in filhos:
                f.linha(x, y + altura, filho, y + desnivel - 1, espessura=1.5)
        nos.append((n, x, y))
        return x

    montar(5, 0)
    for n, x, y in nos:
        f.celula(x - largura / 2, y, f"fib({n})", largura=largura, altura=altura, tamanho=15,
                 fundo=DESTAQUE if n == 2 else CELULA)
    f.texto(24, 32, "fib é a função fibonacci", 13, SUAVE, "start")
    f.salvar("2-1-arvore.svg")


def sentinela():
    f = Figura(720, 200, "Lista com cinco códigos e a sentinela 40 na posição 5")
    for i, valor in enumerate([52, 17, 88, 31, 64, 40]):
        x = 60 + 100 * i
        f.texto(x + 50, 38, i, 14, SUAVE)
        f.celula(x, 52, valor, largura=100, fundo=DESTAQUE if i == 5 else CELULA)
        if i < 5:
            f.curva(f"M{x + 50} 102 C {x + 65} 130, {x + 130} 130, {x + 146} 104")
    f.texto(60, 162, "cinco comparações com códigos da lista", 14, SUAVE, "start")
    f.texto(610, 162, "sentinela", 14, negrito=True)
    f.texto(610, 184, "i = 5 = n", 14, SUAVE)
    f.salvar("2-2-sentinela.svg")


def pesquisa_binaria():
    f = Figura(860, 356, "Pesquisa binária do 35: o trecho diminui de 11 elementos para 5, 2 e 1")
    v = [3, 8, 12, 17, 21, 26, 30, 35, 41, 48, 52]
    lado, x0 = 58, 28
    for i in range(len(v)):
        f.texto(x0 + lado * i + lado / 2, 30, i, 14, SUAVE)
    ini, fim, y = 0, len(v) - 1, 44
    while True:
        meio = (ini + fim) // 2
        for i, valor in enumerate(v):
            dentro = ini <= i <= fim
            f.celula(x0 + lado * i, y, valor if dentro else "", largura=lado,
                     fundo=DESTAQUE if i == meio else CELULA if dentro else VAZIA)
        sinal = "=" if v[meio] == 35 else "<" if v[meio] < 35 else ">"
        f.texto(x0 + lado * len(v) + 20, y + 30, f"{v[meio]} {sinal} 35", 16, ancora="start", negrito=True)
        if v[meio] == 35:
            break
        ini, fim = (meio + 1, fim) if v[meio] < 35 else (ini, meio - 1)
        y += 76
    f.texto(x0, y + 74, "em amarelo, o elemento do meio; tracejadas, as posições descartadas", 13, SUAVE, "start")
    f.salvar("2-2-binaria.svg")


def rotulo_passo(f, y, texto):
    f.texto(30, y + 29, texto, 15, ancora="start")


def bubble():
    f = Figura(720, 442, "Primeira passagem do bubble sort: o 9 é levado até a última posição")
    v, lado, x0 = [7, 2, 9, 4, 1, 5], 66, 150
    for i in range(len(v)):
        f.texto(x0 + lado * i + lado / 2, 30, i, 14, SUAVE)
    for j in range(len(v) - 1):
        y = 44 + 62 * j
        rotulo_passo(f, y, f"j = {j}")
        for i, valor in enumerate(v):
            f.celula(x0 + lado * i, y, valor, largura=lado, fundo=DESTAQUE if i in (j, j + 1) else CELULA)
        troca = v[j] > v[j + 1]
        f.texto(x0 + lado * len(v) + 18, y + 29, "troca" if troca else "não troca", 15,
                ancora="start", negrito=troca)
        if troca:
            v[j], v[j + 1] = v[j + 1], v[j]
    y = 44 + 62 * (len(v) - 1)
    rotulo_passo(f, y, "fim")
    for i, valor in enumerate(v):
        f.celula(x0 + lado * i, y, valor, largura=lado)
    f.texto(x0 + lado * len(v) + 18, y + 29, "9 no lugar", 15, SUAVE, "start")
    f.texto(x0, y + 72, "em amarelo, o par comparado, antes da troca", 13, SUAVE, "start")
    f.salvar("3-1-bubble.svg")


def selection():
    f = Figura(760, 442, "Rodadas do selection sort: o menor dos que faltam vai para a próxima posição")
    v, lado, x0 = [7, 2, 9, 4, 1, 5], 66, 150
    for i in range(len(v)):
        f.texto(x0 + lado * i + lado / 2, 30, i, 14, SUAVE)
    rotulo_passo(f, 44, "início")
    for i, valor in enumerate(v):
        f.celula(x0 + lado * i, 44, valor, largura=lado)
    for k in range(len(v) - 1):
        y = 44 + 62 * (k + 1)
        menor = v.index(min(v[k:]))
        rotulo_passo(f, y, f"i = {k}")
        nota = f"{v[menor]} troca com {v[k]}" if menor != k else f"{v[k]} já no lugar"
        v[k], v[menor] = v[menor], v[k]
        for i, valor in enumerate(v):
            f.celula(x0 + lado * i, y, valor, largura=lado, fundo=DESTAQUE if i == k else CELULA)
        f.linha(x0 + lado * (k + 1), y - 6, x0 + lado * (k + 1), y + 52, VERDE, 4, seta=False)
        f.texto(x0 + lado * len(v) + 18, y + 29, nota, 15, ancora="start", negrito=menor != k)
    f.texto(x0, y + 72, "à esquerda do traço verde, a posição já é definitiva", 13, SUAVE, "start")
    f.salvar("3-1-selection.svg")


def insertion():
    f = Figura(760, 442, "Inserções sucessivas no trecho ordenado do insertion sort")
    v, lado, x0 = [7, 2, 9, 4, 1, 5], 66, 150
    for i in range(len(v)):
        f.texto(x0 + lado * i + lado / 2, 30, i, 14, SUAVE)
    for k in range(len(v)):
        y = 44 + 62 * k
        atual = v.pop(k)
        lugar = sum(valor <= atual for valor in v[:k])
        v.insert(lugar, atual)
        rotulo_passo(f, y, f"insere {atual}" if k else "início")
        for i, valor in enumerate(v):
            fundo = VAZIA if i > k else DESTAQUE if k and i == lugar else CELULA
            f.celula(x0 + lado * i, y, valor, largura=lado, fundo=fundo)
        andam = k - lugar
        if k:
            nota = "ninguém anda" if not andam else f"{andam} anda" if andam == 1 else f"{andam} andam"
            f.texto(x0 + lado * len(v) + 18, y + 29, nota, 15, ancora="start")
    f.texto(x0, y + 72, "em verde e amarelo, o trecho ordenado", 13, SUAVE, "start")
    f.salvar("3-1-insertion.svg")


def estavel():
    f = Figura(760, 350, "Ordenação por nota com um algoritmo estável e com um não estável")
    lado = 140
    grupos = [
        ("antes, em ordem alfabética", ["Ana 8", "Bia 6", "Caio 8", "Davi 6", "Eva 9"], ()),
        ("por nota, algoritmo estável", ["Bia 6", "Davi 6", "Ana 8", "Caio 8", "Eva 9"], ()),
        ("por nota, algoritmo não estável", ["Bia 6", "Davi 6", "Caio 8", "Ana 8", "Eva 9"], (2, 3)),
    ]
    for k, (rotulo, valores, destaque) in enumerate(grupos):
        y = 48 + 104 * k
        f.texto(30, y - 14, rotulo, 15, ancora="start", negrito=True)
        for i, valor in enumerate(valores):
            f.celula(30 + lado * i, y, valor, largura=lado, tamanho=17,
                     fundo=DESTAQUE if i in destaque else CELULA)
    f.texto(30, 326, "em amarelo, os empatados que saíram da ordem alfabética", 13, SUAVE, "start")
    f.salvar("3-1-estavel.svg")


def intercalacao():
    f = Figura(860, 440, "Quatro momentos da intercalação de 2, 7, 11, 15 com 3, 5, 7, 20")
    a, b, lado = [2, 7, 11, 15], [3, 5, 7, 20], 44
    f.texto(96 + 2 * lado, 30, "a", 16, negrito=True)
    f.texto(290 + 2 * lado, 30, "b", 16, negrito=True)
    f.texto(490 + 4 * lado, 30, "resultado", 16, negrito=True)
    for k, copiados in enumerate((0, 2, 4, 7)):
        y = 46 + 92 * k
        i = j = 0
        resultado = []
        while len(resultado) < copiados:
            if a[i] <= b[j]:
                resultado.append(a[i])
                i += 1
            else:
                resultado.append(b[j])
                j += 1
        for x0, lista, indice in ((96, a, i), (290, b, j)):
            for p, valor in enumerate(lista):
                fundo = VAZIA if p < indice else DESTAQUE if p == indice else CELULA
                f.celula(x0 + lado * p, y, "" if p < indice else valor, largura=lado, fundo=fundo, tamanho=17)
            if indice < len(lista):
                f.texto(x0 + lado * indice + lado / 2, y + 66, "i" if lista is a else "j", 15, VERDE, negrito=True)
        for p in range(8):
            cheio = p < len(resultado)
            f.celula(490 + lado * p, y, resultado[p] if cheio else "", largura=lado,
                     fundo=CELULA if cheio else VAZIA, tamanho=17)
        f.texto(24, y + 29, ("início", "2 cópias", "4 cópias", "7 cópias")[k], 13, SUAVE, "start")
    f.texto(96, 420, "no último momento, a acabou: o resto de b é copiado sem comparação", 13, SUAVE, "start")
    f.salvar("3-2-intercalar.svg")


def arvore_merge():
    f = Figura(860, 520, "Merge sort de 6, 3, 8, 1, 9, 2, 7, 5: divisão até um elemento e intercalação de volta")
    v, lado, altura, passo = [6, 3, 8, 1, 9, 2, 7, 5], 64, 42, 68
    # Largura disponível igual em todos os níveis; os blocos ficam centrados na sua fatia.
    x0, largura = 150, 690

    def nivel(y, tamanho, ordenar, fundo):
        blocos = len(v) // tamanho
        fatia = largura / blocos
        for k in range(blocos):
            valores = v[tamanho * k:tamanho * (k + 1)]
            if ordenar:
                valores = sorted(valores)
            inicio = x0 + fatia * k + (fatia - lado * tamanho) / 2
            for p, valor in enumerate(valores):
                f.celula(inicio + lado * p, y, valor, largura=lado, altura=altura, fundo=fundo, tamanho=17)

    def ligacoes(y, blocos, dividir):
        """Liga cada bloco de um nível às suas duas metades no nível seguinte (ou o contrário)."""
        fatia = largura / blocos
        for k in range(blocos):
            pai = x0 + fatia * (k + 0.5)
            for lado_filho in (-1, 1):
                filho = pai + lado_filho * fatia / 4
                if dividir:
                    f.linha(pai, y, filho, y + passo - altura - 1, espessura=1.5)
                else:
                    f.linha(filho, y, pai, y + passo - altura - 1, espessura=1.5)

    y = 18
    for tamanho in (8, 4, 2):
        nivel(y, tamanho, False, CELULA)
        ligacoes(y + altura, 8 // tamanho, True)
        y += passo
    nivel(y, 1, False, CELULA)
    f.texto(24, 40, "divide", 16, ancora="start", negrito=True)
    for tamanho in (2, 4, 8):
        ligacoes(y + altura, 8 // tamanho, False)
        y += passo
        nivel(y, tamanho, True, DESTAQUE)
    f.texto(24, y + 27, "intercala", 16, ancora="start", negrito=True)
    f.texto(x0, y + 74, "em amarelo, os trechos já ordenados", 13, SUAVE, "start")
    f.salvar("3-2-arvore.svg")


def particao():
    f = Figura(780, 460, "Partição de 7, 2, 9, 4, 1, 5 com o pivô 5")
    v, lado, x0 = [7, 2, 9, 4, 1, 5], 66, 130
    pivo, i = v[-1], 0
    for p in range(len(v)):
        f.texto(x0 + lado * p + lado / 2, 26, p, 14, SUAVE)

    def linha(y, rotulo, menores, vistos, nota):
        f.texto(30, y + 29, rotulo, 15, ancora="start")
        for p, valor in enumerate(v):
            fundo = CELULA if p < menores else "#f9d9c7" if p < vistos else VAZIA
            if valor == pivo:
                fundo = DESTAQUE
            f.celula(x0 + lado * p, y, valor, largura=lado, fundo=fundo)
        f.texto(x0 + lado * len(v) + 18, y + 29, nota, 15, ancora="start")

    for j in range(len(v) - 1):
        if v[j] <= pivo:
            nota = f"{v[j]} ≤ 5: troca com {v[i]}"
            v[i], v[j] = v[j], v[i]
            i += 1
        else:
            nota = f"{v[j]} > 5: fica"
        linha(40 + 62 * j, f"j = {j}", i, j + 1, nota)
    nota = f"pivô troca com {v[i]}"
    v[i], v[-1] = v[-1], v[i]
    linha(40 + 62 * (len(v) - 1), "fim", i, len(v), nota)
    y = 424
    for x, cor, rotulo in ((130, CELULA, "menores ou iguais"), (330, "#f9d9c7", "maiores"), (460, DESTAQUE, "pivô")):
        f.celula(x, y, largura=20, altura=20, fundo=cor)
        f.texto(x + 28, y + 15, rotulo, 13, SUAVE, "start")
    f.salvar("3-3-particao.svg")


def trechos():
    f = Figura(860, 330, "Trechos já em ordem: o decrescente é invertido, e os três são intercalados")
    v, lado, x0 = [2, 5, 8, 11, 9, 7, 4, 1, 3, 6, 10, 12], 66, 34
    # O trecho do meio fica em amarelo enquanto está em ordem decrescente e logo depois de invertido.
    linhas = [
        ("três trechos em ordem, o do meio decrescente", v),
        ("o trecho decrescente é invertido", v[:4] + v[7:3:-1] + v[8:]),
        ("os trechos são intercalados", sorted(v)),
    ]
    for k, (rotulo, valores) in enumerate(linhas):
        y = 48 + 98 * k
        f.texto(x0, y - 14, rotulo, 15, ancora="start", negrito=True)
        for i, valor in enumerate(valores):
            f.celula(x0 + lado * i, y, valor, largura=lado, fundo=DESTAQUE if k < 2 and 4 <= i < 8 else CELULA)
        if k < 2:
            for corte in (4, 8):
                f.linha(x0 + lado * corte, y - 5, x0 + lado * corte, y + 51, VERDE, 4, seta=False)
    f.texto(x0, 314, "o traço verde separa os trechos", 13, SUAVE, "start")
    f.salvar("3-4-trechos.svg")


LARGURA_NO, ALTURA_NO = 100, 46


def caixa_no(f, x, y, dado, fundo=CELULA, vazio=False):
    """Nó com duas partes: o dado e, à direita, a referência ao próximo."""
    f.celula(x, y, dado, largura=60, fundo=fundo)
    f.celula(x + 60, y, largura=LARGURA_NO - 60, fundo=fundo)
    if not vazio:
        f.ponto(x + 80, y + ALTURA_NO / 2)


def nada(f, x, y):
    f.texto(x, y + 29, "None", 15, SUAVE, "start")


def encadeados(f, x0, y, dados, passo=150, destaque=()):
    """Nós lado a lado, cada um com uma seta para o seguinte, e None no fim."""
    for i, dado in enumerate(dados):
        x = x0 + passo * i
        caixa_no(f, x, y, dado, fundo=DESTAQUE if i in destaque else CELULA)
        f.linha(x + 80, y + 23, x + passo - 3, y + 23)
    nada(f, x0 + passo * len(dados) + 4, y)


def rotulo_nome(f, x, y, texto, largura=80):
    f.celula(x, y, texto, largura=largura, altura=36, fundo=VAZIA, tamanho=15)


def array_e_nos():
    f = Figura(760, 330, "Os valores 7, 2 e 9 em um array, em posições vizinhas, e em três nós espalhados na memória")
    f.texto(30, 34, "array: posições vizinhas", 15, ancora="start", negrito=True)
    for i, valor in enumerate([7, 2, 9]):
        f.celula(30 + 72 * i, 50, valor, largura=72)
        f.texto(66 + 72 * i, 116, 1000 + 8 * i, 13, SUAVE)
    f.texto(30, 166, "nós: em qualquer lugar da memória", 15, ancora="start", negrito=True)
    for x, valor, endereco in ((330, 7, 5200), (60, 2, 3040), (580, 9, 8816)):
        caixa_no(f, x, 224, valor, fundo=DESTAQUE if valor == 7 else CELULA)
        f.texto(x + (70 if valor == 9 else 30), 290, endereco, 13, SUAVE)
    f.curva("M410 247 C 400 170, 180 170, 114 221")
    f.curva("M140 247 C 230 330, 520 330, 602 273")
    f.linha(660, 247, 696, 247)
    nada(f, 700, 224)
    f.texto(324, 252, "primeiro", 13, SUAVE, "end")
    f.texto(30, 318, "os números menores são endereços", 13, SUAVE, "start")
    f.salvar("4-1-array-e-nos.svg")


def nos_encadeados():
    f = Figura(760, 190, "Os nomes a, b e c apontam para três nós encadeados: 7, 2 e 9")
    for i, letra in enumerate("abc"):
        x = 60 + 200 * i
        rotulo_nome(f, x, 24, letra, largura=60)
        f.linha(x + 30, 60, x + 30, 91)
    encadeados(f, 60, 94, [7, 2, 9], passo=200)
    f.texto(90, 166, "dado", 13, SUAVE)
    f.texto(140, 166, "proximo", 13, SUAVE, "middle")
    f.salvar("4-1-nos.svg")


def etapa(f, y, numero, texto):
    f.texto(30, y, numero, 15, VERDE, "start", negrito=True)
    f.texto(56, y, texto, 15, ancora="start")


def inserir_inicio():
    f = Figura(760, 440, "Inserção do 5 no início da lista 7, 2, 9, em três momentos")
    linhas = ["a lista e o nó novo, ainda solto",
              "novo.proximo passa a apontar para o primeiro nó",
              "inicio passa a apontar para o nó novo"]
    for k, texto in enumerate(linhas):
        y = 56 + 136 * k
        etapa(f, y - 24, k, texto)
        caixa_no(f, 130, y + 44, 5, fundo=DESTAQUE, vazio=k == 0)
        encadeados(f, 290, y, [7, 2, 9], passo=135)
        rotulo_nome(f, 30, y, "inicio")
        if k < 2:
            f.linha(110, y + 18, 287, y + 18)
        else:
            f.curva(f"M70 {y + 36} C 70 {y + 66}, 90 {y + 67}, 127 {y + 67}")
        if k > 0:
            f.curva(f"M210 {y + 67} C 250 {y + 67}, 250 {y + 32}, 287 {y + 32}")
    f.salvar("4-2-inserir-inicio.svg")


def inserir_meio():
    f = Figura(760, 300, "Inserção do 5 entre o 2 e o 9: duas referências mudam")
    caixa_no(f, 40, 60, 7)
    caixa_no(f, 210, 60, 2)
    caixa_no(f, 480, 60, 9)
    f.linha(120, 83, 207, 83)
    f.curva("M290 83 L477 83", cor="#b9c6c1", seta=False)
    f.texto(384, 74, "antes", 13, SUAVE)
    f.linha(560, 83, 646, 83)
    nada(f, 652, 60)
    caixa_no(f, 340, 180, 5, fundo=DESTAQUE)
    f.curva("M290 83 C 300 150, 310 203, 337 203")
    f.curva("M420 203 C 470 203, 500 160, 508 109")
    f.texto(500, 196, "1", 16, VERDE, negrito=True)
    f.texto(286, 172, "2", 16, VERDE, negrito=True)
    f.texto(240, 42, "anterior", 14, SUAVE)
    f.texto(370, 250, "novo", 14, SUAVE)
    f.texto(40, 282, "1: novo.proximo = anterior.proximo", 14, ancora="start")
    f.texto(400, 282, "2: anterior.proximo = novo", 14, ancora="start")
    f.salvar("4-2-inserir-meio.svg")


def eliminar():
    f = Figura(760, 210, "Eliminação do 9: a referência do nó anterior passa por cima dele")
    for i, (dado, fundo) in enumerate(((7, CELULA), (2, CELULA), (9, VAZIA), (4, CELULA))):
        x = 40 + 160 * i
        caixa_no(f, x, 84, dado, fundo=fundo)
        if i != 1:
            f.linha(x + 80, 107, x + 157, 107, cor="#b9c6c1" if i == 2 else VERDE)
    nada(f, 684, 84)
    f.curva("M280 107 C 300 20, 500 20, 546 81")
    f.texto(230, 160, "anterior", 14, SUAVE)
    f.texto(390, 160, "atual", 14, SUAVE)
    f.texto(40, 192, "anterior.proximo = atual.proximo", 14, ancora="start")
    f.salvar("4-2-eliminar.svg")


def caixa_dupla(f, x, y, dado, fundo=CELULA, largura=80):
    """Nó com três partes: referência ao anterior, dado e referência ao próximo."""
    f.celula(x, y, largura=32, altura=54, fundo=fundo)
    f.celula(x + 32, y, dado, largura=largura, altura=54, fundo=fundo)
    f.celula(x + 32 + largura, y, largura=32, altura=54, fundo=fundo)
    f.ponto(x + 16, y + 38)
    f.ponto(x + 48 + largura, y + 16)


def lista_dupla():
    f = Figura(820, 190, "Lista duplamente encadeada com 7, 2 e 9: cada nó aponta para o próximo e para o anterior")
    for i, dado in enumerate((7, 2, 9)):
        x = 110 + 220 * i
        caixa_dupla(f, x, 86, dado)
        if i < 2:
            f.linha(x + 128, 102, x + 217, 102)
            f.linha(x + 236, 124, x + 147, 124)
    f.linha(126, 124, 74, 124)
    f.texto(68, 129, "None", 15, SUAVE, "end")
    f.linha(678, 102, 738, 102)
    f.texto(744, 107, "None", 15, SUAVE, "start")
    rotulo_nome(f, 142, 20, "inicio")
    f.linha(182, 56, 182, 83)
    rotulo_nome(f, 582, 20, "fim")
    f.linha(622, 56, 622, 83)
    f.texto(182, 168, "anterior · dado · proximo", 13, SUAVE)
    f.salvar("4-3-dupla.svg")


def eliminar_dupla():
    f = Figura(820, 250, "Eliminação do 2 em uma lista dupla: os dois vizinhos passam a apontar um para o outro")
    for i, dado in enumerate((7, 2, 9)):
        caixa_dupla(f, 110 + 220 * i, 98, dado, fundo=VAZIA if i == 1 else CELULA)
    f.linha(126, 136, 74, 136)
    f.texto(68, 141, "None", 15, SUAVE, "end")
    f.linha(678, 114, 738, 114)
    f.texto(744, 119, "None", 15, SUAVE, "start")
    f.curva("M238 114 C 290 30, 510 30, 566 95")
    f.curva("M566 136 C 510 225, 290 225, 238 155")
    f.texto(402, 42, "no.anterior.proximo = no.proximo", 14)
    f.texto(402, 228, "no.proximo.anterior = no.anterior", 14)
    f.salvar("4-3-eliminar-dupla.svg")


def lista_circular():
    f = Figura(760, 230, "Lista circular com Ana, Bia, Caio e Davi: o último nó aponta para o primeiro")
    for i, dado in enumerate(("Ana", "Bia", "Caio", "Davi")):
        x = 50 + 175 * i
        caixa_no(f, x, 100, dado, fundo=DESTAQUE if i == 3 else CELULA)
        if i < 3:
            f.linha(x + 80, 123, x + 172, 123)
    f.curva("M655 123 C 740 123, 720 200, 640 200 L 130 200 C 90 200, 80 185, 80 149")
    rotulo_nome(f, 565, 28, "fim")
    f.linha(605, 64, 605, 97)
    f.texto(80, 84, "o primeiro é fim.proximo", 13, SUAVE, "start")
    f.salvar("4-3-circular.svg")


def pilha_momentos():
    f = Figura(820, 270, "Uma pilha em cinco momentos: vazia, com 7, com 7 e 2, com 7 de novo e com 7 e 9")
    momentos = [("vazia", []), ("empilhar 7", [7]), ("empilhar 2", [7, 2]),
                ("desempilhar", [7]), ("empilhar 9", [7, 9])]
    for k, (acao, itens) in enumerate(momentos):
        x = 50 + 155 * k
        f.texto(x + 50, 36, acao, 14, negrito=True)
        f.curva(f"M{x} 90 L{x} 226 L{x + 100} 226 L{x + 100} 90", TINTA, 2.5, seta=False)
        for i, valor in enumerate(itens):
            novo = i == len(itens) - 1 and acao.startswith("empilhar")
            f.celula(x + 10, 174 - 52 * i, valor, largura=80, fundo=DESTAQUE if novo else CELULA)
        if itens:
            f.texto(x + 50, 160 - 52 * (len(itens) - 1), "topo", 13, SUAVE)
    f.texto(565, 252, "devolve 2", 13, SUAVE)
    f.salvar("5-1-pilha.svg")


def pilha_implementacoes():
    f = Figura(760, 330, "A pilha com 7, 2 e 9 em um array, com o topo no fim, e em uma lista, com o topo no início")
    f.texto(30, 34, "com array: o topo é a última posição ocupada", 15, ancora="start", negrito=True)
    for i, valor in enumerate((7, 2, 9, "")):
        fundo = VAZIA if valor == "" else DESTAQUE if i == 2 else CELULA
        f.celula(130 + 72 * i, 84, valor, largura=72, fundo=fundo)
        f.texto(166 + 72 * i, 150, i, 13, SUAVE)
    f.texto(310, 74, "topo", 14, SUAVE)
    f.texto(30, 206, "com lista encadeada: o topo é o primeiro nó", 15, ancora="start", negrito=True)
    rotulo_nome(f, 30, 255, "inicio")
    f.linha(110, 273, 167, 273)
    encadeados(f, 170, 250, [9, 2, 7], destaque=(0,))
    f.texto(200, 240, "topo", 14, SUAVE)
    f.salvar("5-1-implementacoes.svg")


def desfazer():
    f = Figura(820, 330, "Ao desfazer, o texto atual vai para a pilha desfeitos, e o topo de feitos vira o texto atual")
    momentos = [("antes", "Bom dia turma", ["", "Bom", "Bom dia"], []),
                ("depois de desfazer", "Bom dia", ["", "Bom"], ["Bom dia turma"])]
    for k, (titulo, texto, feitos, desfeitos) in enumerate(momentos):
        x = 25 + 400 * k
        f.texto(x + 185, 32, titulo, 15, negrito=True)
        f.texto(x + 185, 66, "texto atual", 13, SUAVE)
        f.celula(x + 95, 76, texto, largura=180, altura=38, fundo=DESTAQUE, tamanho=15)
        for x0, nome_pilha, itens in ((x, "feitos", feitos), (x + 195, "desfeitos", desfeitos)):
            f.curva(f"M{x0} 146 L{x0} 290 L{x0 + 175} 290 L{x0 + 175} 146", TINTA, 2.5, seta=False)
            for i, item in enumerate(itens):
                f.celula(x0 + 10, 246 - 42 * i, item or "(vazio)", largura=155, altura=38, tamanho=14)
            f.texto(x0 + 87, 314, nome_pilha, 14, SUAVE)
    f.salvar("5-1-desfazer.svg")


def fila_encadeada():
    f = Figura(760, 220, "Fila com 7, 2 e 9: sai o 7, no início, e o próximo a chegar entra depois do 9, no fim")
    encadeados(f, 130, 100, [7, 2, 9], passo=170)
    rotulo_nome(f, 120, 24, "inicio")
    f.linha(160, 60, 160, 97)
    rotulo_nome(f, 460, 24, "fim")
    f.linha(500, 60, 500, 97)
    f.texto(160, 180, "sai daqui", 14, SUAVE)
    f.texto(520, 180, "entra aqui", 14, SUAVE)
    f.salvar("5-2-fila.svg")


def fila_circular():
    f = Figura(760, 440, "Fila em array circular de capacidade 5 em três momentos; no último, o 6 ocupa a posição 0")
    momentos = [("entram 7, 2 e 9", [7, 2, 9, "", ""], 0, (0, 1, 2)),
                ("saem 7 e 2", ["", "", 9, "", ""], 2, ()),
                ("entram 4, 1 e 6", [6, "", 9, 4, 1], 2, (0, 3, 4))]
    for k, (texto, itens, ini, novos) in enumerate(momentos):
        y = 62 + 128 * k
        etapa(f, y + 29, k + 1, texto)
        for i, valor in enumerate(itens):
            fundo = VAZIA if valor == "" else DESTAQUE if i in novos else CELULA
            f.celula(280 + 80 * i, y, valor, largura=80, fundo=fundo)
            f.texto(320 + 80 * i, y + 64, i, 13, SUAVE)
        f.texto(320 + 80 * ini, y - 30, "ini", 14, VERDE, negrito=True)
        f.linha(320 + 80 * ini, y - 24, 320 + 80 * ini, y - 3)
    y = 62 + 256
    f.curva(f"M640 {y + 68} C 640 {y + 126}, 320 {y + 126}, 320 {y + 72}")
    f.texto(480, y + 92, "depois da 4, volta à 0", 13, SUAVE)
    f.salvar("5-2-circular.svg")


def deque_pontas():
    f = Figura(820, 220, "Deque com 7, 2 e 9: insere-se e elimina-se nas duas pontas")
    for i, valor in enumerate((7, 2, 9)):
        f.celula(290 + 80 * i, 86, valor, largura=80, altura=54)
    f.linha(180, 98, 284, 98)
    f.linha(284, 128, 180, 128)
    f.linha(640, 98, 536, 98)
    f.linha(536, 128, 640, 128)
    f.texto(170, 103, "appendleft(x)", 15, ancora="end")
    f.texto(170, 133, "popleft()", 15, ancora="end")
    f.texto(650, 103, "append(x)", 15, ancora="start")
    f.texto(650, 133, "pop()", 15, ancora="start")
    f.texto(330, 66, "início", 14, SUAVE)
    f.texto(490, 66, "fim", 14, SUAVE)
    f.texto(410, 190, "as quatro operações custam O(1)", 14, SUAVE)
    f.salvar("5-3-deque.svg")


def tabela_simples():
    f = Figura(820, 330, "As chaves 52, 17, 88 e 31 vão para as posições 8, 6, 0 e 9 de uma tabela de 11 posições")
    guardados = {0: (88, "arroz"), 6: (17, "leite"), 8: (52, "café"), 9: (31, "feijão")}
    for x, chave, pos in ((90, 88, 0), (300, 17, 6), (510, 52, 8), (700, 31, 9)):
        f.celula(x - 40, 24, chave, largura=80, altura=40, fundo=DESTAQUE)
        f.texto(x, 92, f"{chave} % 11 = {pos}", 15)
        f.linha(x, 104, 58 + 70.5 * pos, 187)
    for i in range(11):
        chave, valor = guardados.get(i, ("", ""))
        x = 23 + 70.5 * i
        f.celula(x, 190, largura=70.5, altura=66, fundo=CELULA if valor else VAZIA)
        f.texto(x + 35, 217, chave, 18)
        f.texto(x + 35, 243, valor, 14)
        f.texto(x + 35, 278, i, 14, SUAVE)
    f.texto(410, 310, "as posições tracejadas estão livres (None)", 13, SUAVE)
    f.salvar("6-1-tabela.svg")


def encadeamento():
    f = Figura(760, 400, "Tabela de 7 posições com encadeamento: 64 na lista 1; 52, 17 e 31 na lista 3; 88 na lista 4")
    listas = {1: [64], 3: [52, 17, 31], 4: [88]}
    f.texto(100, 28, "listas", 14, SUAVE)
    for i in range(7):
        y = 40 + 49 * i
        chaves = listas.get(i, [])
        f.texto(42, y + 29, i, 14, SUAVE)
        f.celula(60, y, largura=80, altura=49, fundo=CELULA if chaves else VAZIA)
        if chaves:
            f.ponto(100, y + 24)
            f.linha(100, y + 24, 187, y + 24)
            encadeados(f, 190, y + 1, chaves)
        else:
            f.texto(100, y + 29, "vazia", 13, SUAVE)
    f.salvar("6-2-encadeamento.svg")


def sondagem_linear():
    f = Figura(820, 440, "Sondagem linear: o 31 fica na posição 6, o 17 vira uma marca, e a pesquisa do 31 passa por ela")
    momentos = [("inserir 31", ["", 64, "", 52, 17, 88, 31], 6),
                ("eliminar 17", ["", 64, "", 52, "marca", 88, 31], 4),
                ("pesquisar 31", ["", 64, "", 52, "marca", 88, 31], 6)]
    for k, (texto, itens, destaque) in enumerate(momentos):
        y = 66 + 132 * k
        etapa(f, y + 29, k + 1, texto)
        for i, valor in enumerate(itens):
            fundo = DESTAQUE if i == destaque else VAZIA if valor in ("", "marca") else CELULA
            f.celula(220 + 80 * i, y, valor, largura=80, fundo=fundo, tamanho=15 if valor == "marca" else 18)
            f.texto(260 + 80 * i, y + 64, i, 13, SUAVE)
        if k != 1:
            f.texto(500, y - 40, "31 % 7 = 3", 14, SUAVE, "end")
            for i in (3, 4, 5):
                x = 260 + 80 * i
                f.curva(f"M{x + 6} {y - 4} C {x + 20} {y - 30}, {x + 58} {y - 30}, {x + 74} {y - 5}")
    f.salvar("6-2-sondagem.svg")


def redimensionar_tabela():
    f = Figura(860, 300, "Antes, 64, 52, 17 e 88 em 7 posições; depois, em 13 posições, com a chave nova, 31")
    linhas = [("antes: 7 posições, com 4 ocupadas", ["", 64, "", 52, 17, 88, ""], None),
              ("depois: 13 posições, com o 31", [52, "", "", "", 17, 31, "", "", "", "", 88, "", 64], 5)]
    for k, (texto, itens, novo) in enumerate(linhas):
        y = 54 + 134 * k
        f.texto(40, y - 16, texto, 15, ancora="start", negrito=True)
        for i, valor in enumerate(itens):
            fundo = VAZIA if valor == "" else DESTAQUE if i == novo else CELULA
            f.celula(40 + 60 * i, y, valor, largura=60, fundo=fundo)
            f.texto(70 + 60 * i, y + 66, i, 13, SUAVE)
    f.salvar("6-2-redimensionar.svg")


if __name__ == "__main__":
    for desenhar in (portaria, crescimento, referencias, copia_rasa,
                     memoria_contigua, insercao, array_dinamico, lista_python,
                     pilha_fatorial, arvore_fibonacci, sentinela, pesquisa_binaria,
                     bubble, selection, insertion, estavel, intercalacao,
                     arvore_merge, particao, trechos,
                     array_e_nos, nos_encadeados, inserir_inicio, inserir_meio,
                     eliminar, lista_dupla, eliminar_dupla, lista_circular,
                     pilha_momentos, pilha_implementacoes, desfazer,
                     fila_encadeada, fila_circular, deque_pontas,
                     tabela_simples, encadeamento, sondagem_linear,
                     redimensionar_tabela):
        desenhar()
    print("Figuras em", SAIDA)
