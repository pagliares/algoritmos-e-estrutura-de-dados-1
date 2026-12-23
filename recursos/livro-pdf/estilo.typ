// Estilo do livro em PDF (ver scripts/livro_pdf.py).
#let verde = rgb("#0f6b57")
#let verde-noite = rgb("#06231f")
#let dourado = rgb("#ffc857")

#set text(hyphenate: true)
#set par(justify: true)
#show link: set text(fill: verde)
#show heading: set text(fill: verde-noite, hyphenate: false)
#show heading: set par(justify: false)
#show heading.where(level: 1): set text(size: 1.5em)
#show heading.where(level: 1): set block(below: 1.2em)
#show heading.where(level: 2): set text(size: 1.25em)
#show heading.where(level: 2): set block(above: 2em, below: 1em)
#show heading.where(level: 3): set text(size: 1.12em)
#show heading.where(level: 3): set block(above: 1.6em, below: 0.8em)
#show heading.where(level: 4): set block(above: 1.4em, below: 0.7em)
#show table: set par(justify: false)
#show raw: set text(hyphenate: false)

// Selo com a situação da seção, com as cores do site.
#let selo(texto, cor, fundo, borda) = box(
  fill: fundo, stroke: 0.6pt + borda, radius: 1em,
  inset: (x: 0.6em), outset: (y: 0.28em),
  text(size: 0.8em, weight: "bold", fill: cor, texto),
)
#let selo-breve(t) = selo(t, rgb("#56635f"), rgb("#eef2f0"), rgb("#ccd6d2"))
#let selo-construcao(t) = selo(t, rgb("#7a5200"), rgb("#fff3d6"), rgb("#f0cf85"))
#let selo-publicado(t) = selo(t, rgb("#0b5c49"), rgb("#dcf5ec"), rgb("#93d6c0"))

#let capa(titulo, autor, linhas, versao) = page(
  fill: verde-noite, numbering: none, margin: (x: 2.8cm, y: 3.5cm),
)[
  #set text(fill: white, hyphenate: false)
  #set par(justify: false)
  #v(4cm)
  #text(size: 34pt, weight: "bold", titulo)
  #v(0.6cm)
  #line(length: 3.5cm, stroke: 3pt + dourado)
  #v(0.6cm)
  #text(size: 16pt, autor)
  #v(1fr)
  #set text(size: 11pt, fill: rgb("#bfe0d6"))
  #for l in linhas [#l \ ]
  #text(fill: dourado, versao)
]

#let sumario(nota) = {
  show outline.entry.where(level: 1): set block(above: 1.3em)
  show outline.entry.where(level: 1): set text(weight: "bold")
  show link: set text(fill: black)
  outline(title: [Sumário], depth: 2, indent: 1.2em)
  v(1fr)
  text(size: 0.9em, nota)
}
