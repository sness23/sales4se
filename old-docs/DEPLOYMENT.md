# Deployment Guide

This guide covers deploying the CRM system and comms-app to a production server using PM2.

## Prerequisites

- Node.js 18+ installed
- PM2 installed globally: `npm install -g pm2`
- Git repository cloned to server
- Environment variables configured

## Build Steps

### 1. Install Dependencies

```bash
cd /home/sness/github/sness23/sales
npm install
```

### 2. Build Backend

```bash
# Compile TypeScript to dist/
npm run build
```

This creates:
- `dist/api.js` - API server
- `dist/worker.js` - Worker process
- `dist/index.js` - CLI tool

### 3. Build Frontend Apps

```bash
# Build comms-app
cd comms-app
npm install
npm run build
cd ..

# Build other apps as needed
cd login-app && npm install && npm run build && cd ..
cd leads-app && npm install && npm run build && cd ..
cd docs-app && npm install && npm run build && cd ..
```

## Running with PM2

### Option 1: Using Ecosystem File (Recommended)

The `ecosystem.config.js` file defines all processes:

```bash
# Start all processes in production mode
pm2 start ecosystem.config.js --env production

# Or start individual processes
pm2 start ecosystem.config.js --only api --env production
pm2 start ecosystem.config.js --only worker --env production
pm2 start ecosystem.config.js --only comms-app --env production
```

### Option 2: Manual PM2 Commands

```bash
# Start API server
pm2 start dist/api.js --name "api" --env production

# Start worker
pm2 start dist/worker.js --name "worker" --env production

# Start comms-app (using vite preview)
cd comms-app
pm2 start npm --name "comms-app" -- run preview
cd ..
```

## PM2 Management Commands

```bash
# List all processes
pm2 list

# View logs
pm2 logs
pm2 logs api
pm2 logs comms-app

# Monitor processes
pm2 monit

# Restart processes
pm2 restart all
pm2 restart api

# Stop processes
pm2 stop all
pm2 stop api

# Delete processes
pm2 delete all
pm2 delete api

# Save process list (auto-restart on reboot)
pm2 save

# Setup startup script (auto-start on server reboot)
pm2 startup
# Follow the instructions output by the command
```

## Environment Variables

Create a `.env` file in the project root:

```env
# API Configuration
NODE_ENV=production
PORT=9500
VAULT=./vault

# Cohere AI
COHERE_API_KEY=your_cohere_api_key_here

# Supabase (for authentication)
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
```

For frontend apps, create `.env` files in each app directory:

```bash
# comms-app/.env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_API_URL=http://localhost:9600
```

## Ports

The following ports are used:

- **9500** - API Server (REST + WebSocket)
- **9000** - Comms App (chat interface)
- **9100** - Login App (if running)
- **9200** - Leads App (if running)
- **9300** - Docs App (if running)

Make sure these ports are:
1. Open in your firewall
2. Not conflicting with other services
3. Properly proxied through nginx/apache if needed

## Nginx Configuration

A complete nginx configuration file is provided in `nginx-doibio.conf`.

### Subdomain Mappings

- `doi.bio` / `www.doi.bio` → vid-app (port 9007)
- `comms.doi.bio` → comms-app (port 9000)
- `login.doi.bio` → login-app (port 9003)
- `docs.doi.bio` → docs-app (port 9002)
- `tables.doi.bio` → tables-app (port 9001)
- `leads.doi.bio` → leads-app (port 9005)

### Setup Instructions

1. **Copy nginx config to server:**
   ```bash
   sudo cp nginx-doibio.conf /etc/nginx/sites-available/doi.bio
   ```

2. **Enable the site:**
   ```bash
   sudo ln -s /etc/nginx/sites-available/doi.bio /etc/nginx/sites-enabled/
   ```

3. **Remove old config (if exists):**
   ```bash
   sudo rm /etc/nginx/sites-enabled/dserver
   ```

4. **Test nginx configuration:**
   ```bash
   sudo nginx -t
   ```

5. **Reload nginx:**
   ```bash
   sudo systemctl reload nginx
   ```

### How It Works

Each subdomain:
1. **Serves static files** from the app's `dist/` directory
2. **Proxies `/api/` requests** to the internal API server (port 9500)
3. **Supports WebSocket** for real-time updates
4. **Handles SPA routing** with `try_files` fallback to index.html
5. **SSL/TLS enabled** using existing Let's Encrypt certificates

The API server runs internally on port 9500 and is NOT directly accessible from the internet. All apps proxy their `/api/` requests through nginx to the API server.

### Vault File Serving Options

The `vault/` directory contains static assets (videos, images, documents). You have two options:

#### Option 1: Serve through API Server (Current Setup)

**Pros:**
- Simple configuration - already working
- Single point of access control
- Easier to add authentication/authorization later
- Keeps all API routes consistent

**Cons:**
- Node.js serves files (slower than nginx)
- Uses more API server resources

**Current implementation:**
```javascript
// In src/api.ts
app.use('/vault', express.static(path.join(VAULT)))
```

Apps access files via: `http://localhost:9600/vault/videos/example.mp4`

#### Option 2: Serve directly through Nginx (Better Performance)

**Pros:**
- Nginx is highly optimized for serving static files
- Better performance for large files (videos)
- Offloads work from Node.js API server
- Built-in caching support

**Cons:**
- Slightly more complex nginx config
- Two separate paths (API + static files)

**To enable this, add to each nginx server block:**
```nginx
# Serve vault files directly (bypasses API server)
location /vault/ {
    alias /home/sness/github/sness23/sales/vault/;
    expires 1d;
    add_header Cache-Control "public, immutable";
}
```

Then update frontend apps to fetch vault files from the same domain instead of API server.

**Recommendation:** Start with Option 1 (current setup). Switch to Option 2 if you experience performance issues with large video files or high traffic.

## Monitoring and Logs

### PM2 Logs

```bash
# View all logs
pm2 logs

# View logs for specific app
pm2 logs api

# Clear logs
pm2 flush

# Configure log rotation
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

### Application Logs

Application logs are written to:
- `vault/_logs/events.jsonl` - Event log
- `vault/_logs/latency/` - Performance metrics

## Updating the Application

```bash
# Pull latest changes
git pull origin main

# Rebuild backend
npm run build

# Rebuild frontend
cd comms-app && npm run build && cd ..

# Reload PM2 processes
pm2 reload all

# Or restart specific processes
pm2 restart api
pm2 restart comms-app
```

## Troubleshooting

### Process crashes immediately

```bash
# Check logs
pm2 logs api --lines 100

# Check if port is already in use
lsof -i :9500
```

### WebSocket connection fails

- Ensure WebSocket upgrade headers are set in reverse proxy
- Check firewall allows WebSocket connections
- Verify API server is running on correct port

### Frontend can't connect to API

- Check `VITE_API_URL` in frontend `.env` file
- Verify API server is running: `pm2 list`
- Check browser console for CORS errors

### Database locked errors

- Ensure only one worker process is running
- Check file permissions on `vault/crm.db`

## Production Checklist

- [ ] All dependencies installed
- [ ] Backend built successfully
- [ ] Frontend apps built successfully
- [ ] Environment variables configured
- [ ] Ports are accessible
- [ ] PM2 processes started
- [ ] PM2 save executed
- [ ] PM2 startup script configured
- [ ] Logs are rotating properly
- [ ] Nginx/reverse proxy configured (if applicable)
- [ ] SSL certificates installed (if applicable)
- [ ] Firewall rules configured
- [ ] Monitoring/alerting set up

## Quick Start (TL;DR)

```bash
# Clone and setup
cd /home/sness/github/sness23/sales
npm install

# Build everything
npm run build
cd comms-app && npm install && npm run build && cd ..

# Start with PM2
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup

# Done! Your apps are running
pm2 list
```
