# Port Configuration

This document defines the ports used by the Earn.doi.bio platform.

## Development Ports

### Frontend
- **Port 9003** - React development server (Vite)
- **Port 9003** - Production preview server

**Configuration:** `/earn-react/vite.config.ts`

```typescript
server: {
  port: 9003,
  host: true,
},
preview: {
  port: 9003,
  host: true,
}
```

### Backend Services
- **Port 9501** - Backend API server (reserved for future use)

This port is reserved for:
- Supabase Edge Functions local development
- Custom API endpoints
- Webhook handlers
- Background job processors

## Supabase Configuration

Supabase services run on their hosted infrastructure, but when using Supabase CLI for local development:

- **Port 54321** - Supabase Studio (default)
- **Port 54322** - Kong API Gateway (default)
- **Port 54323** - PostgreSQL Database (default)

You can override these in `supabase/config.toml` if needed.

## How to Access

### Frontend Development
```bash
cd earn-react
npm run dev
# Opens at http://localhost:9003
```

### Backend Development (Future)
When you create custom backend services, they should run on port 9501:

```bash
# Example: Running Supabase Edge Functions locally
supabase functions serve --port 9501
```

## Environment Variables

Update your OAuth and webhook redirect URLs to use the correct ports:

### Frontend
```
http://localhost:9003/auth/callback
http://localhost:9003/oauth/callback
```

### Backend
```
http://localhost:9501/webhooks/stripe
http://localhost:9501/api/v1/...
```

## Production Ports

In production, both services will typically run on standard HTTP/HTTPS ports:
- **Port 80** - HTTP (redirects to HTTPS)
- **Port 443** - HTTPS

Or use platform defaults (Vercel, Netlify, etc.)

## Firewall Rules

If you need to expose these ports:

```bash
# Allow frontend port
sudo ufw allow 9003/tcp

# Allow backend port
sudo ufw allow 9501/tcp
```

## Docker Configuration (Future)

If you dockerize the application:

```yaml
services:
  frontend:
    ports:
      - "9003:9003"
  backend:
    ports:
      - "9501:9501"
```

## Notes

- Frontend and backend are on different ports for security and organization
- Port 9003 is for the client-facing React application
- Port 9501 is reserved for server-side operations
- All Supabase operations currently use their hosted API (no local backend needed yet)
- When implementing Edge Functions or custom APIs, use port 9501

## Troubleshooting

### Port Already in Use

If port 9003 is busy:
```bash
# Find process using port
lsof -i :9003

# Kill the process
kill -9 <PID>
```

If port 9501 is busy:
```bash
lsof -i :9501
kill -9 <PID>
```

### Change Ports

To use different ports, update:
1. `earn-react/vite.config.ts` - for frontend
2. Your backend server configuration - for API
3. All documentation references
4. OAuth redirect URLs in providers
