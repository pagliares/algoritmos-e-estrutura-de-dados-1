-- Inclui o alinhamento justificado em todos os slides (reveal.js) do site.
-- As páginas comuns não são afetadas. Ligado em `filters`, no _quarto.yml.
function Pandoc(doc)
  if quarto.doc.is_format("revealjs") then
    quarto.doc.include_file("in-header", "slides-alinhamento.html")
  end
  return doc
end
