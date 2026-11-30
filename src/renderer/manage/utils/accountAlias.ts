export const accountAliasPattern = /^[\p{Unified_Ideograph}_a-zA-Z0-9-]+$/u

export function importedAccountAlias(prefix: string, name: string) {
  const alias = `${prefix}-${name}-imp`
  if (accountAliasPattern.test(alias)) return alias

  // Escape underscores too, so a literal "_2e_" stays distinct from a dot.
  const escaped = Array.from(name, char =>
    char !== '_' && accountAliasPattern.test(char) ? char : `_${char.codePointAt(0)!.toString(16)}_`,
  ).join('')
  return `${prefix}_${escaped}-imp`
}
