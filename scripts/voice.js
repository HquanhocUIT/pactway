import { readFileSync, writeFileSync } from 'node:fs'
const base = 'media/Pactway'
const cues = readFileSync(base + '.en.srt', 'utf8')
  .trim()
  .split(/\r?\n\r?\n/)
  .map((block) => {
    const [, t, ...words] = block.split(/\r?\n/)
    return [
      Number(t.slice(3, 5)) * 60 + Number(t.slice(6, 12).replace(',', '.')),
      words.join(' '),
    ]
  })
const template = readFileSync('scripts/narrate.html', 'utf8')
writeFileSync(
  'media/Record-my-voice.html',
  template
    .replace('__CUES__', JSON.stringify(cues))
    .replace(
      '__FOOTAGE__',
      readFileSync(base + '-clean.mp4').toString('base64'),
    ),
)
