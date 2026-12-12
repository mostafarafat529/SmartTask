import jwt from 'jsonwebtoken'

const getSecret = () => {
  const secret = process.env.JWT_SECRET

  if (!secret || secret === 'your_secret_here' || /YOUR_|<[^>]+>/.test(secret)) {
    const error = new Error('JWT_SECRET is not configured')
    error.status = 500
    throw error
  }

  return secret
}

const getExpiresIn = () => process.env.JWT_EXPIRES_IN || '7d'

export const generateToken = (userId) =>
  jwt.sign({ userId }, getSecret(), { expiresIn: getExpiresIn() })

export const verifyToken = (token) => jwt.verify(token, getSecret())

/** Cookie maxAge in milliseconds, matching JWT_EXPIRES_IN. */
export const getTokenMaxAge = () => {
  const expiresIn = getExpiresIn()

  if (/^\d+$/.test(expiresIn)) {
    return Number(expiresIn) * 1000
  }

  const match = /^(\d+)([smhd])$/.exec(expiresIn)
  if (!match) {
    return 7 * 24 * 60 * 60 * 1000
  }

  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  }

  return Number(match[1]) * multipliers[match[2]]
}
