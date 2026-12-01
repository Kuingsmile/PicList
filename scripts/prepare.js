import path from 'node:path'
import { fileURLToPath } from 'node:url'

import AdmZip from 'adm-zip'
import { downloadBuilderToolset } from 'app-builder-lib/out/util/electronGet.js'
import axios from 'axios'

const root = fileURLToPath(new URL('..', import.meta.url))
const resourcesDir = path.join(root, 'resources')
const downloadTimeout = 120_000

// The official Extra archive contains both Windows architectures and their redistribution license.
export function resolve7zip() {
  const version = '26.06'
  const filename = `7z${version.replace('.', '')}-extra.7z`
  return downloadBuilderToolset({
    releaseName: `7zip-extra-${version}`,
    overrideUrl: `https://github.com/ip7z/7zip/releases/download/${version}`,
    filenameWithExt: filename,
    checksums: { [filename]: '396c180f12d2247c24b0b1fcd482c6fc2a2700f61211ffede1061dd971f5e104' },
  })
}

async function fetchThemes() {
  try {
    const zipUrl = 'https://github.com/Kuingsmile/piclist-themeHub/releases/download/latest/themes.zip'
    const { data } = await axios.get(zipUrl, { responseType: 'arraybuffer', timeout: downloadTimeout })
    new AdmZip(data).extractAllTo(path.join(resourcesDir, 'theme'), true)
    console.log('[INFO]: themes downloaded and extracted')
    return true
  } catch (error) {
    console.warn('[WARN]: failed to download themes', error)
    return false
  }
}

async function main() {
  const args = process.argv.slice(2)
  const type = args.find(arg => arg.startsWith('--type='))?.slice('--type='.length)
  const all = args.includes('--all')
  const tasks = []

  if (type === '7zip' || all) {
    console.log('[INFO]: Resolving 7zip...')
    tasks.push(resolve7zip())
  }

  if (type === 'themes' || all) {
    console.log('[INFO]: Resolving themes...')
    tasks.push(fetchThemes())
  }

  if (tasks.length === 0) {
    console.error('Usage: node scripts/prepare.js --type=7zip|themes or --all')
    process.exitCode = 1
    return
  }

  const results = await Promise.all(tasks)
  if (results.every(Boolean)) console.log('Selected resources have been resolved.')
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    console.error('Error:', error)
    process.exitCode = 1
  })
}
