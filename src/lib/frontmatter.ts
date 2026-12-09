/**
 * Minimal YAML-frontmatter parser for content files.
 * Supports: strings (quoted or bare), numbers, booleans, inline arrays [a, b]
 * and block arrays ("- item" lines). That's all the content schema needs,
 * and it avoids shipping a full YAML parser (and Node's Buffer) to the browser.
 */
export type FrontmatterValue = string | number | boolean | string[]
export interface ParsedDocument {
  data: Record<string, FrontmatterValue>
  body: string
}

const FENCE = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/

function parseScalar(raw: string): string | number | boolean {
  const v = raw.trim()
  if (/^(['"]).*\1$/.test(v)) return v.slice(1, -1)
  if (v === 'true') return true
  if (v === 'false') return false
  if (v !== '' && !Number.isNaN(Number(v)) && /^-?\d+(\.\d+)?$/.test(v)) return Number(v)
  return v
}

function parseInlineArray(raw: string): string[] {
  const inner = raw.trim().slice(1, -1).trim()
  if (!inner) return []
  return inner.split(',').map((s) => String(parseScalar(s)))
}

export function parseFrontmatter(source: string): ParsedDocument {
  const match = FENCE.exec(source)
  if (!match) return { data: {}, body: source }

  const data: Record<string, FrontmatterValue> = {}
  let currentArrayKey: string | null = null

  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue

    const listItem = /^\s+-\s+(.*)$/.exec(line) ?? /^-\s+(.*)$/.exec(line)
    if (listItem && currentArrayKey) {
      ;(data[currentArrayKey] as string[]).push(String(parseScalar(listItem[1])))
      continue
    }

    const pair = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line)
    if (!pair) continue
    const [, key, value] = pair
    if (value.trim() === '') {
      data[key] = []
      currentArrayKey = key
    } else if (value.trim().startsWith('[')) {
      data[key] = parseInlineArray(value)
      currentArrayKey = null
    } else {
      data[key] = parseScalar(value)
      currentArrayKey = null
    }
  }

  return { data, body: source.slice(match[0].length) }
}
