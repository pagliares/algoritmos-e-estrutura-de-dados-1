"""Gera o livro em PDF, com capa e sumário, a partir das seções publicadas no site.

Uso:  python3 scripts/livro_pdf.py [pasta-do-site]   (padrão: _site)
Saída: <pasta-do-site>/livro/livro.pdf

A ordem dos capítulos e das seções vem do menu lateral do livro, no _quarto.yml.
As seções são reunidas num só documento, numa pasta temporária, e o Quarto
gera o PDF com o Typst, que já vem com ele. Só usa a biblioteca padrão.
"""
import json
import re
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime, timedelta, timezone
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
ESTILO = RAIZ / "recursos" / "livro-pdf"
SITE = "https://pagliares.github.io/algoritmos-e-estrutura-de-dados-1/"
TITULO = "Algoritmos e Estruturas de Dados em Python"
AUTOR = "Prof. Rodrigo Martins Pagliares"
LINHAS_CAPA = [
    "Livro da disciplina Algoritmos e Estruturas de Dados I · 2027/02",
    "Bacharelado em Ciência de Dados · ICSA/UNIFAL-MG, campus Varginha",
]
NOTA = (
    "Este livro é escrito ao longo do semestre. As seções marcadas como “Em breve” "
    f"trazem só os temas previstos. A versão mais recente está em {SITE}livro/."
)


def ler_sumario():
    """Devolve [(título do capítulo, [arquivos das seções])], na ordem do menu."""
    capitulos = []
    for linha in (RAIZ / "_quarto.yml").read_text(encoding="utf-8").splitlines():
        if m := re.match(r'\s*- section: "(Capítulo .+)"\s*$', linha):
            capitulos.append((m[1], []))
        elif m := re.match(r"\s*- (livro/\d+-\d+-\S+\.qmd)\s*$", linha):
            if not capitulos:
                sys.exit(f"{m[1]} está fora de um capítulo no _quarto.yml")
            capitulos[-1][1].append(RAIZ / m[1])
    # Uma seção que ficou fora do menu também ficaria fora do PDF, sem aviso.
    no_menu = {s for _, secoes in capitulos for s in secoes}
    faltam = set((RAIZ / "livro").glob("[0-9]*.qmd")) - no_menu
    if not no_menu or faltam:
        sys.exit("Seções fora do menu do _quarto.yml: "
                 + (", ".join(sorted(f.name for f in faltam)) or "todas"))
    return capitulos


def ler_secao(arquivo):
    """Lê uma seção, com o título em nível 2 e os demais um nível abaixo."""
    texto = arquivo.read_text(encoding="utf-8")
    m = re.match(r"---\n(.*?)\n---\n(.*)", texto, flags=re.S)
    titulo = m and re.search(r'^title: "(.+)"\s*$', m[1], flags=re.M)
    if not titulo:
        sys.exit(f'{arquivo.name}: falta o cabeçalho com title: "..."')
    cap, sec = arquivo.name.split("-")[:2]
    linhas = [f"## {titulo[1]} {{#livro-{cap}-{sec}}}", ""]
    cerca = None  # dentro de um bloco de código, "#" é comentário, não título
    callout = None  # o título de um callout não entra na hierarquia
    for linha in m[2].splitlines():
        if cerca:
            if re.fullmatch(rf"\s*{cerca[0]}{{{len(cerca)},}}\s*", linha):
                cerca = None
        elif m_cerca := re.match(r"\s*(`{3,}|~{3,})", linha):
            cerca = m_cerca[1]
        elif re.match(r":{3,}\s*\{[^}]*\.callout-", linha):
            callout = True
        elif re.match(r"#{1,5} ", linha):
            if not callout:
                linha = "#" + linha
            callout = None
        linhas.append(linha)
    return "\n".join(linhas) + "\n"


def montar():
    versao = datetime.now(timezone(timedelta(hours=-3))).strftime("%d/%m/%Y")
    # O texto em JSON também é um texto válido entre aspas no Typst e no YAML.
    s = lambda valor: json.dumps(valor, ensure_ascii=False)
    partes = [f"""---
lang: pt-BR
endereco-site: {s(SITE)}
filters:
  - filtro.lua
format:
  typst:
    papersize: a4
    margin: {{x: 2.5cm, y: 2.5cm}}
    fontsize: 11pt
    mainfont: Libertinus Serif
    codefont: DejaVu Sans Mono
    include-in-header: estilo.typ
---

```{{=typst}}
#set document(title: {s(TITULO)}, author: {s(AUTOR.removeprefix("Prof. "))})
#capa({s(TITULO)}, {s(AUTOR)}, ({", ".join(map(s, LINHAS_CAPA))},), {s("Versão de " + versao)})
#sumario({s(NOTA)})
```
"""]
    for titulo, secoes in ler_sumario():
        partes.append(f"```{{=typst}}\n#pagebreak(weak: true)\n```\n\n# {titulo}\n")
        partes.extend(ler_secao(arquivo) for arquivo in secoes)
    return "\n".join(partes)


def main():
    site = Path(sys.argv[1] if len(sys.argv) > 1 else RAIZ / "_site").resolve()
    destino = site / "livro" / "livro.pdf"
    if not destino.parent.is_dir():
        sys.exit(f"{destino.parent} não existe. Rode antes: quarto render")
    with tempfile.TemporaryDirectory() as pasta:
        # Mesma disposição do repositório, para os caminhos das figuras valerem.
        pasta = Path(pasta)
        livro = pasta / "livro"
        shutil.copytree(RAIZ / "livro", livro, ignore=shutil.ignore_patterns("*.qmd"))
        shutil.copytree(RAIZ / "imagens", pasta / "imagens")
        shutil.copytree(ESTILO, livro, dirs_exist_ok=True)
        (pasta / "_quarto.yml").write_text("project:\n  type: default\n", encoding="utf-8")
        (livro / "livro.qmd").write_text(montar(), encoding="utf-8")
        subprocess.run(["quarto", "render", "livro/livro.qmd", "--to", "typst"],
                       cwd=pasta, check=True)
        shutil.copyfile(livro / "livro.pdf", destino)
    print("PDF gerado:", destino)


if __name__ == "__main__":
    main()
