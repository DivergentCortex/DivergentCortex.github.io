export interface Clause {
  /** The opening words and colon, such as "Source:", or null when the run opens without one. */
  label: string | null
  value: string
}

const PROTECTED = /`[^`\n]+`|\*\*[^*\n]+\*\*/g
const SENTENCE_END = /[.!?;]["')\]]*$/
const ABBREVIATION = /\b(?:e\.g|i\.e|vs|etc|cf|approx)\.$/i
const ENUMERATOR = /^\(\d{1,2}\)\s/
const LABEL = /^[A-Z][\w'/&-]*(?: [\w'./&()#-]+){0,4}:(?=\s|$)/

/** Cuts text at the white space between sentences, before numbered enumerators and before a labelled line, never inside brackets, code or bold. */
function sentenceRuns(text: string): string[] {
  const protectedSpans = [...text.matchAll(PROTECTED)].map(match => [match.index, match.index + match[0].length])
  const runs: string[] = []
  let start = 0
  let depth = 0
  let at = 0
  for (const piece of text.split(/(\s+)/)) {
    if (/^\s+$/.test(piece) && depth === 0 && !protectedSpans.some(([from, to]) => at >= from && at < to)) {
      const before = text.slice(start, at)
      const after = text.slice(at + piece.length)
      const ended = SENTENCE_END.test(before) && !ABBREVIATION.test(before) && !after.startsWith('(')
        && !(/[;"')\]]$/.test(before) && /^[a-z]/.test(after))
      if (before && after && (ended || ENUMERATOR.test(after) || (piece.includes('\n') && LABEL.test(after)))) {
        runs.push(before)
        start = at + piece.length
      }
    } else {
      for (const character of piece) {
        if (character === '(') depth += 1
        else if (character === ')') depth = Math.max(0, depth - 1)
      }
    }
    if (piece.includes('\n')) depth = 0
    at += piece.length
  }
  runs.push(text.slice(start))
  return runs
}

/** Served prose as labelled sentence runs; every character other than the white space between runs is kept. */
export function splitClauses(text: string): Clause[] {
  return sentenceRuns(text.trim()).map(run => {
    const label = LABEL.exec(run)?.[0] ?? null
    return { label, value: label ? run.slice(label.length).trimStart() : run }
  })
}
