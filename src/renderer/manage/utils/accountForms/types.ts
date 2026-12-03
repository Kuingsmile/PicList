export type Translate = (key: string, values?: Record<string, unknown>) => string

export interface FormRule {
  required?: boolean
  type?: 'number'
  message?: string
  trigger?: 'change' | 'blur'
  validator?: (rule: FormRule, value: any, callback: (error?: Error) => void) => void
}

export interface FormField {
  type: 'string' | 'number' | 'boolean' | 'select'
  required: boolean
  description: string
  placeholder?: string
  default?: string | number | boolean
  tooltip?: string
  disabled?: boolean
  selectOptions?: Record<string, string>
  rule?: FormRule[]
}

export interface ProviderForm {
  name: string
  explain: string
  configOptions: Record<string, FormField> & { alias: FormField & { type: 'string'; default: string } }
  options: string[]
}

export interface AccountForm extends ProviderForm {
  icon: string
  refLink: string
  referenceText: string
}
