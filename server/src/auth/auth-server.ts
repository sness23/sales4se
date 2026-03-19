/**
 * HTTP server for authentication endpoints
 */

import http from 'node:http'
import { authenticateUser, createUser, initializeDefaultUsers, type User } from './database.js'

interface LoginRequest {
  email: string
  password: string
}

interface SignupRequest {
  email: string
  password: string
  name?: string
}

interface AuthResponse {
  error: string | null
  user: User | null
}

function setCorsHeaders(res: http.ServerResponse): void {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
}

function sendJson(res: http.ServerResponse, statusCode: number, data: unknown): void {
  setCorsHeaders(res)
  res.writeHead(statusCode, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify(data))
}

function parseBody(req: http.IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let body = ''
    req.on('data', (chunk) => {
      body += chunk.toString()
    })
    req.on('end', () => resolve(body))
    req.on('error', reject)
  })
}

export class AuthServer {
  private server: http.Server

  constructor(port: number = 3001) {
    this.server = http.createServer(async (req, res) => {
      const url = new URL(req.url || '/', `http://localhost:${port}`)

      // Handle CORS preflight
      if (req.method === 'OPTIONS') {
        setCorsHeaders(res)
        res.writeHead(204)
        res.end()
        return
      }

      // Route handling
      if (url.pathname === '/api/auth/login' && req.method === 'POST') {
        await this.handleLogin(req, res)
      } else if (url.pathname === '/api/auth/signup' && req.method === 'POST') {
        await this.handleSignup(req, res)
      } else if (url.pathname === '/api/auth/health' && req.method === 'GET') {
        sendJson(res, 200, { status: 'ok' })
      } else {
        sendJson(res, 404, { error: 'Not found' })
      }
    })

    this.server.listen(port, async () => {
      console.log(`[Auth] HTTP auth server running on http://localhost:${port}`)

      // Initialize default users
      await initializeDefaultUsers()
      console.log('[Auth] Default users initialized')
    })
  }

  private async handleLogin(req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
    try {
      const body = await parseBody(req)
      const { email, password } = JSON.parse(body) as LoginRequest

      if (!email || !password) {
        sendJson(res, 400, { error: 'Email and password required', user: null })
        return
      }

      const result: AuthResponse = await authenticateUser(email, password)

      if (result.error) {
        sendJson(res, 401, result)
      } else {
        console.log(`[Auth] User logged in: ${email}`)
        sendJson(res, 200, result)
      }
    } catch (error) {
      console.error('[Auth] Login error:', error)
      sendJson(res, 500, { error: 'Internal server error', user: null })
    }
  }

  private async handleSignup(req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
    try {
      const body = await parseBody(req)
      const { email, password, name } = JSON.parse(body) as SignupRequest

      if (!email || !password) {
        sendJson(res, 400, { error: 'Email and password required', user: null })
        return
      }

      const result: AuthResponse = await createUser(email, password, name)

      if (result.error) {
        sendJson(res, 400, result)
      } else {
        console.log(`[Auth] User signed up: ${email}`)
        sendJson(res, 201, result)
      }
    } catch (error) {
      console.error('[Auth] Signup error:', error)
      sendJson(res, 500, { error: 'Internal server error', user: null })
    }
  }

  close(): void {
    this.server.close()
    console.log('[Auth] Auth server closed')
  }
}
