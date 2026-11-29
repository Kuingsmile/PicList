export const textFileExt = [
  '.applescript',
  '.bat',
  '.c',
  '.cmd',
  '.condarc',
  '.conf',
  '.config',
  '.cpp',
  '.css',
  '.csv',
  '.dart',
  '.eslintignore',
  '.gitattributes',
  '.gitconfig',
  '.gitignore',
  '.gitkeep',
  '.gitmodules',
  '.go',
  '.h',
  '.hpp',
  '.htm',
  '.html',
  '.ini',
  '.java',
  '.js',
  '.json',
  '.jsx',
  '.lock',
  '.log',
  '.md',
  '.markdown',
  '.mjs',
  '.cjs',
  '.php',
  '.prop',
  '.properties',
  '.ps1',
  '.py',
  '.rc',
  '.sh',
  '.ts',
  '.tsv',
  '.tsx',
  '.txt',
  '.vue',
  '.xml',
  '.yaml',
  '.yml',
  '.yarnrc',
  'license',
]

export interface BucketTextTarget {
  alias: string
  accountVersion: string
  bucketName: string
  key: string
  region: string
  githubBranch?: string
  sha?: string
  etag?: string
}

export interface BucketTextWrite extends BucketTextTarget {
  fileRevision?: string
  original: string
  content: string
}

export function isBucketTextFile(fileName: string) {
  const name = fileName.toLowerCase().split(/[\\/]/).at(-1) || ''
  return textFileExt.includes(name) || textFileExt.includes(name.slice(name.lastIndexOf('.')))
}
