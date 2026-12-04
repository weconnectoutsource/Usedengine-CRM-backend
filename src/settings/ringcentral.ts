import { MailError } from '../mail/errors'
import { decryptSecret, encryptSecret } from '../mail/secret'
import { readSection, writeSection } from './store'

const RINGCENTRAL_SECTION = 'ringcentral'

export interface PublicRingCentralSettings {
  clientId: string
  clientSecretSet: boolean
  jwtSet: boolean
}

export interface RingCentralCredentials {
  clientId: string
  clientSecret: string
  jwt: string
}

export interface RingCentralSettingsInput {
  clientId: string
  clientSecret?: string
  jwt?: string
}

export const getPublicRingCentralSettings = async (): Promise<PublicRingCentralSettings> => {
  const stored = await readSection(RINGCENTRAL_SECTION)
  return {
    clientId: stored.get('client_id') || '',
    clientSecretSet: Boolean(stored.get('client_secret')),
    jwtSet: Boolean(stored.get('jwt')),
  }
}

export const saveRingCentralSettings = async (
  input: RingCentralSettingsInput,
  createdBy?: number | null
): Promise<PublicRingCentralSettings> => {
  const stored = await readSection(RINGCENTRAL_SECTION)
  const clientSecret = input.clientSecret?.trim()
  const jwt = input.jwt?.trim()
  if (!clientSecret && !stored.get('client_secret')) {
    throw new MailError('RingCentral client secret is required')
  }
  if (!jwt && !stored.get('jwt')) {
    throw new MailError('RingCentral JWT is required')
  }

  const values: Record<string, string> = {
    client_id: input.clientId.trim(),
  }
  if (clientSecret) values.client_secret = encryptSecret(clientSecret)
  if (jwt) values.jwt = encryptSecret(jwt)
  await writeSection(RINGCENTRAL_SECTION, values, createdBy)
  return getPublicRingCentralSettings()
}

export const getRingCentralCredentials = async (): Promise<RingCentralCredentials> => {
  const stored = await readSection(RINGCENTRAL_SECTION)
  const clientId = stored.get('client_id') || ''
  const clientSecret = stored.get('client_secret') || ''
  const jwt = stored.get('jwt') || ''
  if (!clientId || !clientSecret || !jwt) {
    throw new MailError('RingCentral credentials are not configured')
  }

  return {
    clientId,
    clientSecret: decryptSecret(clientSecret),
    jwt: decryptSecret(jwt),
  }
}
