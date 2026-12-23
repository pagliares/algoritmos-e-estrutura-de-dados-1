# Algoritmos e Estruturas de Dados I

Repositório da disciplina Algoritmos e Estruturas de Dados I do Bacharelado em Ciência de Dados do Instituto de Ciências Sociais Aplicadas (ICSA) da UNIFAL-MG, campus Varginha (2027/02).

**Professor:** Rodrigo Martins Pagliares (ICSA/UNIFAL-MG)

**Site da disciplina:** <https://pagliares.github.io/algoritmos-e-estrutura-de-dados-1/>

Todo o material (livro, cronograma, slides, notebooks, exercícios e projeto final) fica neste repositório e é publicado como site pelo GitHub Pages a cada push na branch `main`.

## Estrutura

```
_quarto.yml               configuração do site (Quarto), com o menu lateral do livro
index.qmd                 página inicial
livro/
  index.qmd               apresentação, sumário com a situação dos capítulos, registro de mudanças
  NN-nome.qmd             um arquivo por capítulo
  _modelo-capitulo.qmd    modelo para escrever um capítulo (não é publicado)
simuladores/              simuladores interativos usados no livro (HTML, CSS e JavaScript, sem dependências)
cronograma.qmd            cronograma do semestre
_cronograma_tabela.md     tabela do cronograma (incluída em cronograma.qmd)
estudo.qmd                regra e plano do estudo em casa (3h20 por semana)
avaliacao.qmd             critérios de avaliação
programa-de-ensino.pdf    programa de ensino, em versão sem os logos da UNIFAL-MG
ambiente.qmd              como usar o Colab ou o ambiente local
referencias.qmd           bibliografia da ementa
professor.qmd             apresentação do professor
aulas/aula-NN/
  index.qmd               página da aula: conteúdo, materiais, entregas, estudo da semana
  slides.qmd              slides em Quarto (reveal.js), quando houver
  notebook.ipynb          notebook da aula, quando houver
exercicios/               página dos exercícios (sem nota)
projeto/                  enunciado do projeto final
recursos/                 estilos do site e dos slides, capa e fundos
scripts/                  geração da capa, dos fundos e dos slides em PDF
DECISOES.md               registro das decisões de planejamento da disciplina
.github/workflows/        publicação automática do site
```

## Para o professor

### Escrever um capítulo do livro

1. Abra o arquivo do capítulo em `livro/` e use `_modelo-capitulo.qmd` como ponto de partida. Mantenha o número no título (`"4. Arrays"`).
2. Troque o selo no alto do capítulo e no sumário (`livro/index.qmd`):

   ```markdown
   [Em breve]{.selo .selo-breve}
   [Em construção]{.selo .selo-construcao}
   [Publicado]{.selo .selo-publicado}
   ```

3. Anote a publicação no **Registro de mudanças** de `livro/index.qmd`.

Para criar um capítulo novo, inclua o arquivo também no `sidebar` do `_quarto.yml`.

O site mostra o código dos capítulos sem executá-lo. Escreva a saída num bloco à parte quando ela for importante.

### Simulador de quick sort

O simulador é usado no capítulo 9 e também tem uma página própria, para abrir em aula ou incorporar no Moodle: `simuladores/quick-sort.html`. O endereço da página escolhe o exercício:

```
simuladores/quick-sort.html?vetor=5,3,8,1&previsao=chave&pivo=meio
```

- `vetor`: de 2 a 10 números inteiros
- `previsao`: `passo` (pergunta a cada passo), `chave` (só em pontos-chave) ou `nao` (só assistir)
- `pivo`: `ultimo` ou `meio`

Para incorporar numa página do Moodle:

```html
<iframe src="https://pagliares.github.io/algoritmos-e-estrutura-de-dados-1/simuladores/quick-sort.html"
        title="Simulador de quick sort" width="100%" height="1150"></iframe>
```

### Slides de uma aula

Copie o cabeçalho de `aulas/aula-01/slides.qmd` para `aulas/aula-NN/slides.qmd` e inclua o link na página da aula:

```markdown
- [Slides](slides.qmd) · [baixar em PDF](slides.pdf){download="aed1-aula-NN-slides.pdf"}
```

Na publicação, o GitHub Actions gera o `slides.pdf` ao lado de cada `slides.html`.

### Notebook de uma aula

Salve como `aulas/aula-NN/notebook.ipynb`, com o botão do Colab na primeira célula:

```markdown
[![Abrir no Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/pagliares/algoritmos-e-estrutura-de-dados-1/blob/main/aulas/aula-NN/notebook.ipynb)
```

### Estudo da semana

A página da última aula de cada semana traz a seção `## Estudo da semana`, com atividades que somam 3h20. Ao mudar uma delas, confira também a tabela de [estudo.qmd](estudo.qmd).

### Pré-visualizar o site

Instale o [Quarto](https://quarto.org/docs/get-started/) e rode `quarto preview`.

### Publicação (configuração única)

Em **Settings → Pages**, escolha **Source: GitHub Actions**. Depois disso, cada push na `main` publica o site.

## Licença

O código está sob a licença MIT (ver [LICENSE](LICENSE)).
