import { readFileSync } from 'node:fs'
import { dirname, relative, resolve, sep } from 'node:path'

import { parseCircular } from 'dpdm'
import ts from 'typescript'
import { compileScript, parse } from 'vue/compiler-sfc'

const entry = resolve(process.argv[2] ?? 'src/renderer/main.ts')
const config = ts.findConfigFile(dirname(entry), ts.sys.fileExists)
if (!config) throw new Error(`No tsconfig.json for ${entry}`)
const project = dirname(config)
const display = file => relative(project, file).split(sep).join('/')
function configError(diagnostic) {
  throw new Error(`${config}: ${ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n')}`)
}
const { options, errors } = ts.getParsedCommandLineOfConfigFile(
  config,
  {},
  {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic: configError,
  },
)
if (errors.length) configError(errors[0])
const aliases = Object.keys(options.paths ?? {}).map(pattern => pattern.split('*'))
function isLocal(request) {
  return (
    request.startsWith('.') ||
    request.startsWith('/') ||
    aliases.some(([prefix, suffix]) =>
      suffix === undefined ? request === prefix : request.startsWith(prefix) && request.endsWith(suffix),
    )
  )
}

// Let TypeScript apply the project's paths and directory-index rules to explicit .vue imports.
const vueFile = file => file.replace(/\.vue\.ts$/, '.vue')
const host = { ...ts.sys, fileExists: file => ts.sys.fileExists(vueFile(file)) }
const tree = Object.create(null)
const elided = new Set()
const assets = new Set()
const unverified = new Set()

function scriptSource(file) {
  const source = readFileSync(file, 'utf8')
  if (!file.endsWith('.vue')) return { source, fileName: file }
  const { descriptor, errors } = parse(source, { filename: file })
  if (errors.length) throw new Error(`${file}: ${errors.join('\n')}`)
  const block = descriptor.scriptSetup ?? descriptor.script
  if (!block) return { source: '', fileName: file + '.js' }
  const content = descriptor.script?.src
    ? `import ${JSON.stringify(descriptor.script.src)}`
    : compileScript(descriptor, { id: display(file), inlineTemplate: true }).content
  return { source: content, fileName: file + '.' + (block.lang ?? 'js') }
}

function runtimeImports(file, issuer) {
  const { source, fileName } = scriptSource(file)
  // Compile the template bindings before TS erases type-only and unused value imports.
  const emitted = ts.transpileModule(source, {
    fileName,
    compilerOptions: {
      target: ts.ScriptTarget.ESNext,
      module: ts.ModuleKind.ESNext,
      jsx: ts.JsxEmit.Preserve,
      verbatimModuleSyntax: options.verbatimModuleSyntax,
    },
    reportDiagnostics: true,
  })
  if (emitted.diagnostics.length) {
    throw new Error(`${issuer}: ${ts.flattenDiagnosticMessageText(emitted.diagnostics[0].messageText, '\n')}`)
  }
  const requests = new Map()
  function collect(node) {
    let specifier
    let kind
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      specifier = node.moduleSpecifier
      kind = ts.isImportDeclaration(node) ? 'StaticImport' : 'StaticExport'
    } else if (
      ts.isCallExpression(node) &&
      (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
        (ts.isIdentifier(node.expression) && node.expression.text === 'require'))
    ) {
      specifier = node.arguments[0]
      kind = node.expression.kind === ts.SyntaxKind.ImportKeyword ? 'DynamicImport' : 'CommonJS'
      if (!specifier || !ts.isStringLiteralLike(specifier)) unverified.add(`${issuer} -> ${node.getText()}`)
    } else if (ts.isCallExpression(node) && node.expression.getText() === 'import.meta.glob') {
      unverified.add(`${issuer} -> ${node.getText()}`)
    }
    if (specifier && ts.isStringLiteralLike(specifier)) requests.set(specifier.text, kind)
    ts.forEachChild(node, collect)
  }
  collect(ts.createSourceFile(fileName, emitted.outputText, ts.ScriptTarget.Latest, true))
  for (const { fileName: request } of ts.preProcessFile(source).importedFiles) {
    if (isLocal(request) && !requests.has(request)) elided.add(`${issuer} -> ${request}`)
  }
  return requests
}

function visit(file) {
  const issuer = display(file)
  if (tree[issuer]) return
  const edges = (tree[issuer] = [])
  for (const [request, kind] of runtimeImports(file, issuer)) {
    if (!isLocal(request)) continue
    const description = `${issuer} -> ${request}`
    if (/\.(?:css|json|png|svg|webp)$/.test(request)) {
      assets.add(description)
      continue
    }
    const resolved = ts.resolveModuleName(request, file, options, host).resolvedModule
    if (!resolved || /\.d\.[cm]?ts$/.test(resolved.resolvedFileName)) {
      unverified.add(description)
      continue
    }
    const target = vueFile(resolved.resolvedFileName)
    edges.push({ issuer, request, kind, id: display(target) })
    visit(target)
  }
}

function printPaths(title, paths) {
  console.log(`${title} (${paths.length})`)
  for (const path of paths.sort()) console.log('  ' + path)
}

visit(entry)
const covered = Object.keys(tree)
const vueCount = covered.filter(file => file.endsWith('.vue')).length
printPaths(`Covered scripts from ${display(entry)} [Vue: ${vueCount}]`, covered)
printPaths('Elided local imports (type-only or unused)', [...elided])
printPaths('Local asset imports', [...assets])
printPaths('Unverified imports', [...unverified])
const cycles = parseCircular(tree).map(cycle => [...cycle, cycle[0]].join(' -> '))
printPaths('Runtime cycles', cycles)
if (cycles.length || unverified.size) process.exitCode = 1
