import { termPieces } from './inline-terms.mjs'
import { lesson } from './reading.mjs'

// Work with Markdown tokens before Vue compiles the page. Existing links, headings,
// code samples and image captions must retain their original markup and targets.
export function addTermLinks(md) {
  md.core.ruler.push('vfg-inline-terms', (state) => {
    const path = state.env.relativePath || ''
    const en = path.startsWith('en/')
    const id = path.split('/').pop().replace(/\.md$/, '')
    if (!id || !state.src.includes('<FieldReader ')) return
    const seen = new Set()
    termPieces(lesson(id, en).intro, seen)
    // These definitions already appear inside the interactive guide above the article.
    if (id === 'buy') seen.add('console')
    if (id === 'measure') for (const word of ['ip', 'port', 'vps']) seen.add(word)
    // Prefer an occurrence in the visible overview to one hidden in a closed step.
    const main = [],
      closed = []
    let folded = 0
    for (const [i, token] of state.tokens.entries()) {
      if (token.type === 'html_block') {
        folded +=
          (token.content.match(/<details\b/g) || []).length -
          (token.content.match(/<\/details>/g) || []).length
      }
      if (token.type !== 'inline' || state.tokens[i - 1]?.type === 'heading_open') continue
      ;(folded ? closed : main).push(token)
    }
    for (const token of [...main, ...closed]) {
      let links = 0
      token.children = token.children.flatMap((child) => {
        if (
          child.type === 'link_open' ||
          (child.type === 'html_inline' && /^<a\b/.test(child.content))
        )
          links++
        if (
          child.type === 'link_close' ||
          (child.type === 'html_inline' && /^<\/a>/.test(child.content))
        )
          links--
        if (links || child.type !== 'text') return child
        const pieces = termPieces(child.content, seen)
        if (!pieces.some((piece) => piece.id)) return child
        return pieces.flatMap((piece) => {
          const text = new state.Token('text', '', 0)
          text.content = piece.text
          if (!piece.id) return text
          const anchor = new state.Token('link_open', 'a', 1)
          // Keep the definition link out of the router's capture handler. Without JS
          // it still takes the reader to the same term in the standalone glossary.
          anchor.attrs = [
            ['class', 'term-mark'],
            ['target', '_self'],
            ['data-word', piece.id],
            ['aria-haspopup', 'dialog'],
            ['href', './glossary.html#' + piece.id],
          ]
          return [anchor, text, new state.Token('link_close', 'a', -1)]
        })
      })
    }
  })
}
