-- Adapta o texto do site para o livro em PDF (ver scripts/livro_pdf.py):
-- links entre seções viram links internos, links para o resto do site viram
-- endereços completos, e os selos de situação ganham as cores do site.
local site = ""

local function typst_string(s)
  return '"' .. s:gsub("\\", "\\\\"):gsub('"', '\\"') .. '"'
end

local function Link(el)
  local alvo = el.target
  if alvo:match("^%a[%w+.-]*:") or alvo:match("^#") then return nil end
  -- Outra seção do livro: "3-2-merge-sort.qmd" ou "3-2-merge-sort.qmd#ancora".
  local cap, sec, ancora = alvo:match("^(%d+)%-(%d+)%-[^/#]*%.qmd#?(.*)$")
  if cap then
    el.target = ancora ~= "" and "#" .. ancora or "#livro-" .. cap .. "-" .. sec
    return el
  end
  -- Outra página do site. Os caminhos partem da pasta livro/.
  local caminho = alvo:match("^%.%./(.*)$") or (alvo:match("^/(.*)$")) or "livro/" .. alvo
  el.target = site .. caminho:gsub("%.qmd", ".html", 1)
  return el
end

local function Span(el)
  for _, tipo in ipairs({ "breve", "construcao", "publicado" }) do
    if el.classes:includes("selo-" .. tipo) then
      return pandoc.RawInline("typst",
        "#selo-" .. tipo .. "(" .. typst_string(pandoc.utils.stringify(el)) .. ")")
    end
  end
end

-- Um bloco de código curto não se divide entre duas páginas.
local function CodeBlock(el)
  local _, quebras = el.text:gsub("\n", "")
  if quebras < 35 then
    return { pandoc.RawBlock("typst", "#block(breakable: false)["), el, pandoc.RawBlock("typst", "]") }
  end
end

return {
  { Meta = function(m) site = pandoc.utils.stringify(m["endereco-site"]) end },
  { Link = Link, Span = Span, CodeBlock = CodeBlock },
}
