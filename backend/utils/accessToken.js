import crypto from 'crypto'

export function createAccessToken() {
  return crypto.randomBytes(32).toString('hex')
}

export function hashAccessToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}
