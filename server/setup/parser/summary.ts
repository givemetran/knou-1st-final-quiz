import fs from 'fs'
import path from 'path'

export interface ParsedSummary {
  file_path: string
  title: string
  content: string
  section_order: number
}

export function parseSummary(
  filePath: string,
  splitByHeading: boolean = false
): ParsedSummary[] {
  const raw = fs.readFileSync(filePath, 'utf-8')
  const relativePath = path.basename(filePath)

  if (!splitByHeading) {
    const title = extractTitle(raw) || relativePath
    return [{ file_path: filePath, title, content: raw, section_order: 0 }]
  }

  return splitByH1(filePath, raw)
}

function extractTitle(content: string): string {
  const match = content.match(/^#\s+(.+)$/m)
  return match ? match[1].trim() : ''
}

function splitByH1(filePath: string, content: string): ParsedSummary[] {
  const lines = content.split('\n')
  const sections: ParsedSummary[] = []
  let currentTitle = ''
  let currentLines: string[] = []
  let order = 0

  for (const line of lines) {
    const h1Match = line.match(/^#\s+(.+)$/)
    if (h1Match) {
      if (currentLines.length > 0 && currentTitle) {
        sections.push({
          file_path: filePath,
          title: currentTitle,
          content: currentLines.join('\n').trim(),
          section_order: order++,
        })
      }
      currentTitle = h1Match[1].trim()
      currentLines = [line]
    } else {
      currentLines.push(line)
    }
  }

  if (currentLines.length > 0 && currentTitle) {
    sections.push({
      file_path: filePath,
      title: currentTitle,
      content: currentLines.join('\n').trim(),
      section_order: order,
    })
  }

  if (sections.length === 0) {
    sections.push({
      file_path: filePath,
      title: extractTitle(content) || path.basename(filePath),
      content,
      section_order: 0,
    })
  }

  return sections
}
