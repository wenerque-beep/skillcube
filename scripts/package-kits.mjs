import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import JSZip from 'jszip'

const root = fileURLToPath(new URL('../', import.meta.url))
const out = join(root, 'public', 'downloads')
await mkdir(out, { recursive: true })

async function addTree(zip, dir, prefix) {
  const entries = await readdir(dir, { withFileTypes: true })
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
    if (entry.name.startsWith('.')) continue
    const path = join(dir, entry.name)
    const key = prefix + '/' + entry.name
    if (entry.isDirectory()) await addTree(zip, path, key)
    else if (entry.isFile()) zip.file(key, await readFile(path), {
      date: new Date('2026-01-01T00:00:00Z'), createFolders: false
    })
    else throw new Error('Unexpected kit entry: ' + key)
  }
}

const requiredKitFiles = new Map([
  ['everyday-suite', ['SKILL.md', 'README_QUICKSTART.md', 'templates/wechat-article.html', 'templates/weekly-report.md']],
  ['wechat-baijiahao-writer', ['SKILL.md', 'README_QUICKSTART.md', 'template.html']],
])

for (const [name, required] of requiredKitFiles) {
  const zip = new JSZip()
  await addTree(zip, join(root, 'kits', name), name)
  for (const file of required) {
    if (!zip.file(name + '/' + file)) throw new Error('Missing ' + name + '/' + file)
  }
  const data = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 }
  })
  await writeFile(join(out, name + '.zip'), data)
  console.log('Packaged ' + name + '.zip (' + data.length + ' bytes)')
}
