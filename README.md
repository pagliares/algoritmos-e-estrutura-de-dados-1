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
  index.qmd               apresentação, sumário com a situação das seções, registro de mudanças
  C-S-nome.qmd            um arquivo por seção (C é o capítulo, S é a seção)
  _modelo-secao.qmd       modelo para escrever uma seção (não é publicado)
  figuras/                figuras em SVG, usadas no livro e nos slides
simuladores/              simuladores interativos usados no livro (HTML, CSS e JavaScript, sem dependências)
cronograma.qmd            cronograma do semestre
_cronograma_tabela.md     tabela do cronograma (incluída em cronograma.qmd)
estudo.qmd                regra e plano do estudo em casa (3h20 por semana)
avaliacao.qmd             critérios de avaliação
programa-de-ensino.pdf    programa de ensino, em versão sem os logos da UNIFAL-MG
ambiente.qmd              como usar o Colab ou o ambiente local
referencias.qmd           bibliografia da ementa
professor.html            redireciona o endereço antigo da página "Professor" ao site pessoal
aulas/aula-NN/
  index.qmd               página da aula: conteúdo, materiais, entregas, estudo da semana
  slides.qmd              slides em Quarto (reveal.js), quando houver
  notebook.ipynb          notebook da aula, quando houver
exercicios/               página dos exercícios (sem nota)
projeto/                  enunciado do projeto final
recursos/                 estilos do site e dos slides, capa e fundos
scripts/                  geração da capa, dos fundos, das figuras do livro, dos slides em PDF, do mapa de progresso e do livro em PDF
DECISOES.md               registro das decisões de planejamento da disciplina
.github/workflows/        publicação automática do site
```

## Para o professor

### Escrever uma seção do livro

O livro tem seis capítulos, um por unidade da disciplina, divididos em seções.

1. Abra o arquivo da seção em `livro/` e use `_modelo-secao.qmd` como ponto de partida. Mantenha o número no título (`"1.4 Arrays"`).
2. Troque o selo no alto da seção e no sumário (`livro/index.qmd`):

   ```markdown
   [Em breve]{.selo .selo-breve}
   [Em construção]{.selo .selo-construcao}
   [Publicada]{.selo .selo-publicado}
   ```

3. Anote a publicação no **Registro de mudanças** de `livro/index.qmd`.

Para criar uma seção nova, inclua o arquivo também no `sidebar` do `_quarto.yml`. O PDF do livro segue a ordem desse menu.

O site mostra o código das seções sem executá-lo. Escreva a saída num bloco à parte quando ela for importante.

### Figuras do livro

As figuras do livro são geradas por um script. Para mudar um valor ou uma cor, edite `scripts/gerar_figuras_livro.py` e rode:

```
python3 scripts/gerar_figuras_livro.py
```

### Livro em PDF

Na publicação, o GitHub Actions reúne as seções num PDF com capa e sumário, em `livro/livro.pdf`. Para gerar no seu computador:

```
quarto render
python3 scripts/livro_pdf.py
```

O que é interativo não funciona no PDF. Nesses trechos, escreva uma versão para cada formato:

```markdown
::: {.content-visible when-format="html"}
Texto e simulador do site.
:::

::: {.content-visible when-format="typst"}
Texto do PDF, com uma tabela ou um link para o simulador.
:::
```

O estilo do PDF fica em `recursos/livro-pdf/`.

### Simulador de quick sort

O simulador é usado na seção 3.3 e também tem uma página própria, para abrir em aula ou incorporar no Moodle: `simuladores/quick-sort.html`. O endereço da página escolhe o exercício:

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

### Simulador de recursão

O simulador mostra a pilha de chamadas e é usado na seção 2.1. Também tem uma página própria, `simuladores/recursao.html`, que se incorpora no Moodle do mesmo jeito. O endereço da página escolhe o exercício:

```
simuladores/recursao.html?funcao=potencia&base=2&n=10&previsao=chave
```

- `funcao`: `fatorial` (n de 0 a 6), `contar` (0 a 5), `potencia` (0 a 20) ou `fibonacci` (0 a 5)
- `n`: o argumento da primeira chamada
- `base`: a base da potência, de 2 a 5
- `previsao`: `passo`, `chave` ou `nao`, como no simulador de quick sort

### Slides de uma aula

Copie o cabeçalho de `aulas/aula-01/slides.qmd` para `aulas/aula-NN/slides.qmd` e inclua o link na página da aula:

```markdown
- [Slides](slides.qmd) · [baixar em PDF](slides.pdf){download="aed1-aula-NN-slides.pdf"}
```

Na publicação, o GitHub Actions gera o `slides.pdf` ao lado de cada `slides.html`.

### Notebook de uma aula

Salve como `aulas/aula-NN/notebook.ipynb`, com o título e o botão do Colab na primeira célula. O Quarto usa esse título como nome da página:

```markdown
# Aula NN · Título da aula

[![Abrir no Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/pagliares/algoritmos-e-estrutura-de-dados-1/blob/main/aulas/aula-NN/notebook.ipynb) Abra no Colab para rodar e editar.
```

E inclua os links na página da aula:

```markdown
- [Notebook](notebook.ipynb) · [abrir no Colab](https://colab.research.google.com/github/pagliares/algoritmos-e-estrutura-de-dados-1/blob/main/aulas/aula-NN/notebook.ipynb)
```

- O código é o do livro. Se uma função ou classe mudar no livro, mude também o notebook da aula e os das aulas seguintes que a reaproveitam.
- Salve sem as saídas (no Colab, **Editar → Limpar todas as saídas**), para que o aluno faça as previsões antes de ver os resultados.
- As células **Para conferir** falham enquanto o exercício não é resolvido. Elas levam a etiqueta `raises-exception`, para que o Jupyter continue depois delas.

### Estudo da semana

A página da última aula de cada semana traz a seção `## Estudo da semana`, com atividades que somam 3h20. Ao mudar uma delas, confira também a tabela de [estudo.qmd](estudo.qmd).

### Mapa de progresso

Na publicação, o GitHub Actions gera `mapa-de-progresso.pdf` na raiz do site: duas folhas A4 em paisagem, com uma caixa para cada atividade do Estudo da semana e uma estrela a cada 10% do total. Não é preciso editar o mapa:

- as atividades vêm das tabelas **Estudo da semana** das páginas das aulas, menos a linha "Anotar as dúvidas";
- as semanas vêm da tabela de `estudo.qmd`;
- as provas e as datas do projeto final vêm de `_cronograma_tabela.md`.

Para gerar no seu computador:

```
npm install --no-save playwright && npx playwright install chromium
node scripts/mapa-progresso-pdf.js mapa.pdf
```

### Pré-visualizar o site

Instale o [Quarto](https://quarto.org/docs/get-started/) e rode `quarto preview`.

### Publicação (configuração única)

Em **Settings → Pages**, escolha **Source: GitHub Actions**. Depois disso, cada push na `main` publica o site.

## Licença

O código está sob a licença MIT (ver [LICENSE](LICENSE)).
