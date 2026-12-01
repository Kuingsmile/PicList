import path from 'node:path'

import { scriptsDir } from '@core/datastore/dirs'
import picgo from '@core/picgo'
import logger from '@core/picgo/logger'
import { shell } from 'electron'
import fs from 'fs-extra'

import { IRPCActionType, IRPCType } from '~/constants'
import { RPCRouter } from '~/ipc/router'

const GITHUB_REPO_OWNER = 'Kuingsmile'
const GITHUB_REPO_NAME = 'piclist-ScriptsHub'
const GITHUB_API_BASE = 'https://api.github.com'
const GITHUB_CLIENT_ID = 'Ov23liLELZPZXhQnpadf'
const FORK_READY_ATTEMPTS = 10
const FORK_RETRY_DELAY_MS = 2000

let MEMORY_SCRIPTS_CACHE: IScriptMeta[] | null = null
let LAST_FETCH_TIMESTAMP: number = 0

interface IScriptMeta {
  name: string
  author: string
  description: string
  version: string
  fileName: string
  category: string
  downloadUrl: string
  content?: string
  createdAt?: string
  updatedAt?: string
}

interface IGitHubAuthState {
  accessToken: string
  username: string
}

interface IDeviceCodeResponse {
  device_code: string
  user_code: string
  verification_uri: string
  expires_in: number
  interval: number
}

interface IDeviceFlowState {
  deviceCode: string | null
  userCode: string | null
  verificationUri: string | null
  expiresAt: number | null
  interval: number
  pollingTimer: NodeJS.Timeout | null
}

let authState: IGitHubAuthState | null = null

let flowVersion = 0
const deviceFlowState: IDeviceFlowState = {
  deviceCode: null,
  userCode: null,
  verificationUri: null,
  expiresAt: null,
  interval: 5,
  pollingTimer: null,
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function saveAuthState(state: IGitHubAuthState | null) {
  picgo.saveConfig({
    'scripts.githubToken': state?.accessToken ?? null,
    'scripts.githubUsername': state?.username ?? null,
  })
  authState = state
}

function loadAuthState() {
  const accessToken = picgo.getConfig<unknown>('scripts.githubToken')
  const username = picgo.getConfig<unknown>('scripts.githubUsername')
  if (isNonEmptyString(accessToken) && isNonEmptyString(username)) {
    authState = { accessToken, username }
  } else if (accessToken || username) {
    saveAuthState(null)
  } else {
    authState = null
  }
}

async function fetchScriptsList(): Promise<IScriptMeta[]> {
  const now = Date.now()
  const FIVE_MINUTES = 5 * 60 * 1000

  if (MEMORY_SCRIPTS_CACHE && now - LAST_FETCH_TIMESTAMP < FIVE_MINUTES) {
    return MEMORY_SCRIPTS_CACHE
  }

  try {
    const response = await fetch(
      `https://cdn.jsdelivr.net/gh/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}@main/scripts.json`,
    )
    if (!response.ok) throw new Error('Failed to load marketplace index')
    const scripts = (await response.json()) as IScriptMeta[]
    MEMORY_SCRIPTS_CACHE = scripts
    LAST_FETCH_TIMESTAMP = now
    return scripts
  } catch (error) {
    logger.error(`Marketplace error: ${error}`)
    return MEMORY_SCRIPTS_CACHE || []
  }
}

async function downloadScript(scriptMeta: IScriptMeta): Promise<boolean> {
  try {
    const response = await fetch(scriptMeta.downloadUrl)

    if (!response.ok) {
      throw new Error(`Failed to download script: ${response.statusText}`)
    }

    const content = await response.text()

    const categoryParts = scriptMeta.category.split('.')
    const localPath = path.join(scriptsDir(), ...categoryParts, scriptMeta.fileName)

    fs.ensureDirSync(path.dirname(localPath))

    fs.writeFileSync(localPath, content, 'utf-8')

    logger.info(`Downloaded script ${scriptMeta.name} to ${localPath}`)
    return true
  } catch (error) {
    logger.error(`Failed to download script: ${error}`)
    throw error
  }
}

async function initiateGitHubDeviceFlow(): Promise<{
  userCode: string
  verificationUri: string
  expiresIn: number
} | null> {
  cancelDeviceFlow()
  const version = flowVersion
  try {
    const response = await fetch('https://github.com/login/device/code', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: GITHUB_CLIENT_ID,
        scope: 'public_repo',
      }),
    })

    if (!response.ok) {
      throw new Error(`Failed to get device code: ${response.statusText}`)
    }

    const data = (await response.json()) as IDeviceCodeResponse

    if (version !== flowVersion) return null
    deviceFlowState.deviceCode = data.device_code
    deviceFlowState.userCode = data.user_code
    deviceFlowState.verificationUri = data.verification_uri
    deviceFlowState.expiresAt = Date.now() + data.expires_in * 1000
    deviceFlowState.interval = data.interval || 5

    shell.openExternal(data.verification_uri)

    logger.info(`GitHub Device Flow initiated. User code: ${data.user_code}`)

    return {
      userCode: data.user_code,
      verificationUri: data.verification_uri,
      expiresIn: data.expires_in,
    }
  } catch (error) {
    logger.error(`Failed to initiate GitHub Device Flow: ${error}`)
    return null
  }
}

async function pollDeviceFlowAuthorization(): Promise<{
  success: boolean
  username?: string
  error?: string
  nextInterval?: number
}> {
  const version = flowVersion
  if (!deviceFlowState.deviceCode) {
    return { success: false, error: 'No device code available. Please initiate login first.' }
  }

  if (deviceFlowState.expiresAt && Date.now() > deviceFlowState.expiresAt) {
    return { success: false, error: 'Device code expired. Please try again.' }
  }

  try {
    const response = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: GITHUB_CLIENT_ID,
        device_code: deviceFlowState.deviceCode,
        grant_type: 'urn:ietf:params:oauth:grant-type:device_code',
      }),
    })
    if (!response.ok) {
      return {
        success: false,
        error: `GitHub token request failed (HTTP ${response.status}). Please try logging in again.`,
      }
    }

    const data = (await response.json()) as {
      access_token?: string
      error?: string
      error_description?: string
      interval?: number
    }

    if (data.error) {
      if (data.error === 'authorization_pending') {
        return { success: false, error: 'authorization_pending' }
      } else if (data.error === 'slow_down') {
        return { success: false, error: 'slow_down', nextInterval: data.interval || deviceFlowState.interval + 5 }
      } else if (data.error === 'expired_token') {
        return { success: false, error: 'Device code expired. Please try again.' }
      } else if (data.error === 'access_denied') {
        return { success: false, error: 'Authorization denied by user.' }
      } else {
        return { success: false, error: data.error_description || data.error }
      }
    }

    if (isNonEmptyString(data.access_token)) {
      const userResponse = await fetch(`${GITHUB_API_BASE}/user`, {
        headers: {
          Authorization: `Bearer ${data.access_token}`,
        },
      })

      if (!userResponse.ok) {
        return {
          success: false,
          error: `Failed to verify GitHub user (HTTP ${userResponse.status}). Please try logging in again.`,
        }
      }
      const userData = (await userResponse.json()) as { login?: unknown } | null
      const username = userData?.login
      if (!isNonEmptyString(username)) {
        return { success: false, error: 'GitHub did not return a username. Please try logging in again.' }
      }

      if (version !== flowVersion) return { success: false, error: 'Login cancelled' }
      saveAuthState({ accessToken: data.access_token, username })
      cancelDeviceFlow()

      logger.info(`GitHub Device Flow completed. User: ${username}`)

      return { success: true, username }
    }

    return { success: false, error: 'Unknown error during authorization' }
  } catch (error) {
    logger.error(`Failed to poll device flow authorization: ${error}`)
    return { success: false, error: String(error) }
  }
}

function cancelDeviceFlow() {
  flowVersion++
  if (deviceFlowState.pollingTimer) {
    clearInterval(deviceFlowState.pollingTimer)
    deviceFlowState.pollingTimer = null
  }
  deviceFlowState.deviceCode = null
  deviceFlowState.userCode = null
  deviceFlowState.verificationUri = null
  deviceFlowState.expiresAt = null
}

async function checkGitHubResponse(response: Response, operation: string) {
  if (!response.ok) {
    const detail = (await response.text()) || response.statusText
    throw new Error(`${operation} (HTTP ${response.status}): ${detail}`)
  }
}

async function waitForFork(forkUrl: string, headers: HeadersInit) {
  for (let attempt = 0; attempt < FORK_READY_ATTEMPTS; attempt++) {
    if (attempt > 0) await new Promise(resolve => setTimeout(resolve, FORK_RETRY_DELAY_MS))
    const response = await fetch(`${forkUrl}/branches?per_page=1`, { headers })
    // A new fork can be missing or empty until GitHub finishes copying its git objects.
    if (response.status === 404 || response.status === 409) continue
    await checkGitHubResponse(response, 'Failed to check fork readiness')
    const branches = (await response.json()) as { name: string }[]
    if (branches.length > 0) return
  }
  throw new Error('The GitHub fork is not ready yet. Please try sharing again in a moment.')
}

async function shareScript(
  scriptPath: string[],
  metadata: { name: string; author: string; description: string },
): Promise<{ success: boolean; prUrl?: string; error?: string }> {
  if (!authState) {
    return { success: false, error: 'Not authenticated with GitHub' }
  }
  const { username, accessToken } = authState
  const headers = { Authorization: `Bearer ${accessToken}`, Accept: 'application/vnd.github+json' }
  const upstreamUrl = `${GITHUB_API_BASE}/repos/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}`
  const forkUrl = `${GITHUB_API_BASE}/repos/${username}/${GITHUB_REPO_NAME}`

  try {
    const localPath = path.join(scriptsDir(), ...scriptPath)
    if (!fs.existsSync(localPath)) {
      return { success: false, error: 'Script file not found' }
    }

    let content = fs.readFileSync(localPath, 'utf-8')

    const metaHeader = `/**
 * @name ${metadata.name}
 * @author ${metadata.author}
 * @description ${metadata.description}
 * @version 1.0.0
 */

`

    if (!content.startsWith('/**')) {
      content = metaHeader + content
    }

    const category = scriptPath.length > 1 ? scriptPath.slice(0, -1).join('/') : 'manualTrigger'
    const fileName = `${metadata.author}-${scriptPath[scriptPath.length - 1]}`
    const filePath = `${category}/${fileName}`

    const forkResponse = await fetch(`${upstreamUrl}/forks`, {
      method: 'POST',
      headers,
    })
    await checkGitHubResponse(forkResponse, 'Failed to create GitHub fork')
    await waitForFork(forkUrl, headers)

    let branchResponse = await fetch(`${forkUrl}/git/ref/heads/main`, { headers })
    if (branchResponse.status === 404) {
      branchResponse = await fetch(`${upstreamUrl}/git/ref/heads/main`, { headers })
      await checkGitHubResponse(branchResponse, 'Failed to read the upstream main branch')
    } else {
      await checkGitHubResponse(branchResponse, 'Failed to read the fork main branch')
    }
    const branchData = (await branchResponse.json()) as { object?: { sha?: string } }
    const baseSha = branchData?.object?.sha
    if (!isNonEmptyString(baseSha)) {
      throw new Error('GitHub did not return a commit SHA for the main branch.')
    }

    const branchName = `add-script-${Date.now()}`
    const refResponse = await fetch(`${forkUrl}/git/refs`, {
      method: 'POST',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ref: `refs/heads/${branchName}`,
        sha: baseSha,
      }),
    })
    await checkGitHubResponse(refResponse, `Failed to create branch ${branchName}`)

    const fileResponse = await fetch(`${forkUrl}/contents/${filePath}`, {
      method: 'PUT',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: `Add script: ${metadata.name}`,
        content: Buffer.from(content).toString('base64'),
        branch: branchName,
      }),
    })

    await checkGitHubResponse(fileResponse, 'Failed to create file')

    const prResponse = await fetch(`${upstreamUrl}/pulls`, {
      method: 'POST',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: `Add script: ${metadata.name}`,
        body: `## Script Information\n\n- **Name**: ${metadata.name}\n- **Author**: ${metadata.author}\n- **Description**: ${metadata.description}\n\nSubmitted via PicList Script Marketplace`,
        head: `${username}:${branchName}`,
        base: 'main',
      }),
    })

    await checkGitHubResponse(prResponse, 'Failed to create PR')

    const prData = (await prResponse.json()) as { html_url: string }
    return { success: true, prUrl: prData.html_url }
  } catch (error) {
    logger.error(`Failed to share script: ${error}`)
    return { success: false, error: String(error) }
  }
}

loadAuthState()

const scriptMarketplaceRouter = new RPCRouter()

const scriptMarketplaceRoutes = [
  {
    action: IRPCActionType.SCRIPT_MARKETPLACE_FETCH_LIST,
    handler: async () => {
      return await fetchScriptsList()
    },
    type: IRPCType.INVOKE,
  },
  {
    action: IRPCActionType.SCRIPT_MARKETPLACE_DOWNLOAD,
    handler: async (_: IIPCEvent, args: [IScriptMeta]) => {
      return await downloadScript(args[0])
    },
    type: IRPCType.INVOKE,
  },
  {
    action: IRPCActionType.SCRIPT_MARKETPLACE_SHARE,
    handler: async (_: IIPCEvent, args: [string[], { name: string; author: string; description: string }]) => {
      return await shareScript(args[0], args[1])
    },
    type: IRPCType.INVOKE,
  },
  {
    action: IRPCActionType.SCRIPT_MARKETPLACE_CHECK_GITHUB_AUTH,
    handler: async () => {
      loadAuthState()
      return {
        isAuthenticated: !!authState,
        username: authState?.username ?? null,
      }
    },
    type: IRPCType.INVOKE,
  },
  {
    action: IRPCActionType.SCRIPT_MARKETPLACE_GITHUB_LOGIN,
    handler: async () => {
      return await initiateGitHubDeviceFlow()
    },
    type: IRPCType.INVOKE,
  },
  {
    action: IRPCActionType.SCRIPT_MARKETPLACE_GITHUB_POLL,
    handler: async () => {
      return await pollDeviceFlowAuthorization()
    },
    type: IRPCType.INVOKE,
  },
  {
    action: IRPCActionType.SCRIPT_MARKETPLACE_GITHUB_CANCEL,
    handler: async () => {
      cancelDeviceFlow()
      return true
    },
    type: IRPCType.INVOKE,
  },
  {
    action: IRPCActionType.SCRIPT_MARKETPLACE_GITHUB_LOGOUT,
    handler: async () => {
      saveAuthState(null)
      cancelDeviceFlow()
      return true
    },
    type: IRPCType.INVOKE,
  },
]

scriptMarketplaceRouter.addBatch(scriptMarketplaceRoutes)

export { scriptMarketplaceRouter }
