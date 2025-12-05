import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'
import { createUser, findUserByEmail, findUserById, User } from './db'

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production'
const TOKEN_COOKIE_NAME = 'ask13f_token'

export interface JWTPayload {
  userId: string
  email: string
}

// Hash password
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

// Verify password
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

// Create JWT token
export function createToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' })
}

// Verify JWT token
export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload
  } catch {
    return null
  }
}

// Register new user
export async function registerUser(email: string, password: string, name?: string): Promise<{ user: User; token: string } | { error: string }> {
  // Check if user already exists
  const existingUser = findUserByEmail(email)
  if (existingUser) {
    return { error: 'Email already registered' }
  }

  // Hash password and create user
  const hashedPassword = await hashPassword(password)
  const user = createUser({
    email,
    password: hashedPassword,
    name
  })

  // Create token
  const token = createToken({ userId: user.id, email: user.email })

  return { user, token }
}

// Login user
export async function loginUser(email: string, password: string): Promise<{ user: User; token: string } | { error: string }> {
  const user = findUserByEmail(email)
  if (!user) {
    return { error: 'Invalid email or password' }
  }

  const isValid = await verifyPassword(password, user.password)
  if (!isValid) {
    return { error: 'Invalid email or password' }
  }

  const token = createToken({ userId: user.id, email: user.email })

  return { user, token }
}

// Get current user from token
export async function getCurrentUser(): Promise<User | null> {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get(TOKEN_COOKIE_NAME)?.value

    if (!token) {
      return null
    }

    const payload = verifyToken(token)
    if (!payload) {
      return null
    }

    const user = findUserById(payload.userId)
    return user || null
  } catch {
    return null
  }
}

// Set auth cookie
export async function setAuthCookie(token: string): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.set(TOKEN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/'
  })
}

// Remove auth cookie
export async function removeAuthCookie(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(TOKEN_COOKIE_NAME)
}

// User without password for client
export function sanitizeUser(user: User): Omit<User, 'password'> {
  const { password, ...sanitized } = user
  return sanitized
}
