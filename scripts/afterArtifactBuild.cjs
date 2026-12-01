const fs = require('node:fs/promises')
const path = require('node:path')

const { compute7zCompressArgs } = require('app-builder-lib/out/targets/archive')
const { getPath7za } = require('app-builder-lib/out/toolsets/7zip')
const { Arch, exec } = require('builder-util')

async function main({ file, target, arch, packager }) {
  // Check the target, not the extension: NSIS also creates internal .7z payloads.
  if (packager.platform.nodeName !== 'win32' || !['zip', '7z'].includes(target?.name)) return

  const targetArch = Arch[arch]
  if (!['x64', 'arm64'].includes(targetArch)) throw new Error(`Unsupported portable Windows architecture: ${arch}`)

  const { resolve7zip } = await import('./prepare.js')
  const toolDir = await resolve7zip()
  const stagingDir = await packager.info.tempDirManager.createTempDir({ prefix: 'portable-resources' })
  const resources = path.join(stagingDir, 'resources', 'app.asar.unpacked', 'resources')
  await fs.mkdir(resources, { recursive: true })
  await fs.copyFile(path.join(toolDir, targetArch, '7za.exe'), path.join(resources, '7za.exe'))
  await fs.copyFile(path.join(toolDir, 'License.txt'), path.join(resources, '7zip-License.txt'))
  await fs.writeFile(path.join(stagingDir, 'PORTABLE'), '')

  // electron-builder awaits this hook before announcing/publishing the artifact.
  // Update only this archive, never the appOutDir concurrently read by other targets.
  const args = compute7zCompressArgs(target.name, { compression: packager.compression })
  args.push(file, 'PORTABLE', 'resources')
  await exec(await getPath7za(), args, { cwd: stagingDir })
}

exports.default = main
