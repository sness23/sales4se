import Database from 'better-sqlite3'
import bcrypt from 'bcrypt'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Store database in server directory
const DB_PATH = path.join(__dirname, '../../data/auth.db')

// Ensure data directory exists
import fs from 'node:fs'
const dataDir = path.dirname(DB_PATH)
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

const db: ReturnType<typeof Database> = new Database(DB_PATH)

// Create users table
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`)

export interface User {
  id: number
  email: string
  name: string | null
  created_at: string
}

export interface AuthResult {
  error: string | null
  user: User | null
}

// Hash password
const SALT_ROUNDS = 10

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

// Create a new user
export async function createUser(email: string, password: string, name?: string): Promise<AuthResult> {
  try {
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email)
    if (existingUser) {
      return { error: 'User already exists', user: null }
    }

    const passwordHash = await hashPassword(password)
    const result = db.prepare(
      'INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)'
    ).run(email, passwordHash, name || null)

    const user = db.prepare('SELECT id, email, name, created_at FROM users WHERE id = ?').get(result.lastInsertRowid) as User

    return { error: null, user }
  } catch (error) {
    console.error('Error creating user:', error)
    return { error: 'Failed to create user', user: null }
  }
}

// Authenticate user
export async function authenticateUser(email: string, password: string): Promise<AuthResult> {
  try {
    const row = db.prepare('SELECT id, email, name, password_hash, created_at FROM users WHERE email = ?').get(email) as {
      id: number
      email: string
      name: string | null
      password_hash: string
      created_at: string
    } | undefined

    if (!row) {
      return { error: 'Invalid email or password', user: null }
    }

    const valid = await verifyPassword(password, row.password_hash)
    if (!valid) {
      return { error: 'Invalid email or password', user: null }
    }

    return {
      error: null,
      user: {
        id: row.id,
        email: row.email,
        name: row.name,
        created_at: row.created_at,
      },
    }
  } catch (error) {
    console.error('Error authenticating user:', error)
    return { error: 'Authentication failed', user: null }
  }
}

// Get user by ID
export function getUserById(id: number): User | null {
  const row = db.prepare('SELECT id, email, name, created_at FROM users WHERE id = ?').get(id) as User | undefined
  return row || null
}

// Initialize default users from environment variables
// Set DEFAULT_USERS as JSON: [{"email":"user@example.com","name":"user"}]
// Set DEFAULT_PASSWORD for the initial password
export async function initializeDefaultUsers(): Promise<void> {
  const defaultPassword = process.env.DEFAULT_PASSWORD
  const usersJson = process.env.DEFAULT_USERS

  if (!defaultPassword || !usersJson) {
    console.log('Skipping default user creation: DEFAULT_PASSWORD and DEFAULT_USERS env vars not set')
    return
  }

  let defaultUsers: Array<{ email: string; name: string }>
  try {
    defaultUsers = JSON.parse(usersJson)
  } catch {
    console.error('Failed to parse DEFAULT_USERS env var as JSON')
    return
  }

  for (const user of defaultUsers) {
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(user.email)
    if (!existing) {
      console.log(`Creating default user: ${user.email}`)
      await createUser(user.email, defaultPassword, user.name)
    }
  }
}

// Database instance is private to this module
