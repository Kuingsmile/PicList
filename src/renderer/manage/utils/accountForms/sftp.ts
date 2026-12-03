import type { FormContext } from './fields'
import type { ProviderForm } from './types'
import { httpUrlRule } from './urlRules'

export function createSftpForm(fields: FormContext): ProviderForm {
  const { t } = fields
  return {
    name: 'SFTP',
    configOptions: {
      alias: fields.alias('sftp-A'),
      host: {
        required: true,
        description: t('pages.manage.constant.sftp.hostDesc'),
        placeholder: t('pages.manage.constant.sftp.hostPlaceholder'),
        type: 'string',
        rule: fields.requiredRule('host'),
        default: '',
      },
      port: {
        required: false,
        description: t('pages.manage.constant.sftp.portDesc'),
        placeholder: t('pages.manage.constant.sftp.portPlaceholder'),
        type: 'number',
        default: 22,
      },
      username: {
        required: false,
        description: t('pages.manage.constant.userNameDesc'),
        placeholder: t('pages.manage.constant.userNamePlaceholder'),
        type: 'string',
        default: '',
      },
      password: {
        required: false,
        description: t('pages.manage.constant.passwordDesc'),
        placeholder: t('pages.manage.constant.passwordPlaceholder'),
        type: 'string',
        default: '',
      },
      privateKey: {
        required: false,
        description: t('pages.manage.constant.sftp.privateKeyDesc'),
        placeholder: t('pages.manage.constant.sftp.privateKeyPlaceholder'),
        type: 'string',
        default: '',
      },
      passphrase: {
        required: false,
        description: t('pages.manage.constant.sftp.passphraseDesc'),
        placeholder: t('pages.manage.constant.sftp.passphrasePlaceholder'),
        type: 'string',
        default: '',
      },
      fileMode: {
        required: false,
        description: t('pages.manage.constant.sftp.fileModeDesc'),
        placeholder: t('pages.manage.constant.sftp.fileModePlaceholder'),
        type: 'string',
        default: '0664',
      },
      dirMode: {
        required: false,
        description: t('pages.manage.constant.sftp.dirModeDesc'),
        placeholder: t('pages.manage.constant.sftp.dirModePlaceholder'),
        type: 'string',
        default: '0755',
      },
      baseDir: {
        required: false,
        description: t('pages.manage.constant.sftp.baseDirDesc'),
        placeholder: t('pages.manage.constant.sftp.baseDirPlaceholder'),
        type: 'string',
        default: '',
        rule: [
          {
            validator: (_rule, value, callback) => {
              if (!value) {
                callback(new Error(t('pages.manage.constant.sftp.baseDirTips')))
              } else {
                callback()
              }
            },
          },
        ],
      },
      customUrl: {
        required: false,
        description: t('pages.manage.constant.sftp.customUrlDesc'),
        placeholder: t('pages.manage.constant.sftp.customUrlPlaceholder'),
        type: 'string',
        tooltip: t('pages.manage.constant.sftp.customUrlTips'),
        rule: httpUrlRule(t, 'pages.manage.constant.webdav.protocolRuleMsg'),
      },
      bucketName: { ...fields.fixedBucket, default: 'sftp' },
      webPath: {
        required: false,
        description: t('pages.manage.constant.sftp.webPathDesc'),
        placeholder: t('pages.manage.constant.sftp.webPathPlaceholder'),
        type: 'string',
        tooltip: t('pages.manage.constant.sftp.webPathTips'),
        default: '',
      },
    },
    explain: t('pages.manage.constant.sftp.explain'),
    options: [
      'alias',
      'host',
      'port',
      'username',
      'password',
      'privateKey',
      'passphrase',
      'fileMode',
      'dirMode',
      'baseDir',
      'customUrl',
      'bucketName',
      'webPath',
    ],
  }
}
