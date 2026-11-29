const ipcMethods = new Set(['triggerRPC', 'sendRPC', 'sendToMain'])
const expressionWrappers = new Set([
  'ChainExpression',
  'TSAsExpression',
  'TSInstantiationExpression',
  'TSNonNullExpression',
  'TSSatisfiesExpression',
  'TSTypeAssertion',
])

function staticKey(key, computed) {
  if (!computed && key.type === 'Identifier') return key.name
  if (key.type === 'Literal') return key.value
  if (key.type === 'TemplateLiteral' && key.expressions.length === 0) return key.quasis[0].value.cooked
}

function outerExpression(node) {
  while (expressionWrappers.has(node.parent.type) && node.parent.expression === node) node = node.parent
  return node
}

function memberName(object) {
  const member = object.parent
  if (member.type === 'MemberExpression' && member.object === object) return staticKey(member.property, member.computed)
}

function bindingOf(value) {
  const parent = value.parent
  if (parent.type === 'VariableDeclarator' && parent.init === value) return parent.id
  if (['AssignmentExpression', 'AssignmentPattern'].includes(parent.type) && parent.right === value) return parent.left
}

export default {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      ipc: 'Use rendererIpc from @/services/rendererIpc so Vue refs and reactive arguments are unwrapped before IPC.',
      alias: 'Use rendererIpc for outgoing IPC. Access other window.electron members by name.',
    },
  },
  create(context) {
    function checkBinding(pattern) {
      if (!pattern) return
      if (pattern.type === 'AssignmentPattern') pattern = pattern.left
      if (pattern.type !== 'ObjectPattern') {
        context.report({ node: pattern, messageId: 'alias' })
        return
      }
      for (const property of pattern.properties) {
        const key = property.type === 'Property' ? staticKey(property.key, property.computed) : undefined
        if (key === undefined) context.report({ node: property, messageId: 'alias' })
        else if (ipcMethods.has(key)) {
          context.report({ node: property.key, messageId: 'ipc' })
        }
      }
    }

    const visitor = {
      'Identifier[name="window"]'(node) {
        const value = outerExpression(node)
        if (memberName(value) === 'electron') {
          const bridge = outerExpression(value.parent)
          if (ipcMethods.has(memberName(bridge))) {
            context.report({ node: bridge.parent, messageId: 'ipc' })
          } else {
            checkBinding(bindingOf(bridge))
          }
          return
        }

        // The bridge can also be bound through `const { electron: ... } = window`.
        const pattern = bindingOf(value)
        if (pattern?.type === 'ObjectPattern') {
          for (const property of pattern.properties) {
            if (property.type === 'Property' && staticKey(property.key, property.computed) === 'electron') {
              checkBinding(property.value)
            }
          }
        }
      },
    }
    return context.sourceCode.parserServices.defineTemplateBodyVisitor?.(visitor, visitor) ?? visitor
  },
}
