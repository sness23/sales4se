# doi.bio Subdomain Mappings

This document lists all subdomains and their corresponding applications.

## Production URLs

| Subdomain | App | Port | Description |
|-----------|-----|------|-------------|
| `doi.bio` | vid-app | 9007 | Main website (same as www) |
| `www.doi.bio` | vid-app | 9007 | Main website |
| `comms.doi.bio` | comms-app | 9000 | Chat/communications interface |
| `login.doi.bio` | login-app | 9003 | Login and authentication |
| `docs.doi.bio` | docs-app | 9002 | Documentation viewer |
| `tables.doi.bio` | tables-app | 9001 | Data tables interface |
| `leads.doi.bio` | leads-app | 9005 | Leads management |

## Internal Services

| Service | Port | Accessible | Notes |
|---------|------|------------|-------|
| API Server | 9500 | Internal only | REST API + WebSocket, proxied through nginx |
| Worker | N/A | Internal only | Background event processor |

## Development Ports

When running locally with `npm run dev`:

| App | Dev Port | Production Port |
|-----|----------|-----------------|
| vid-app | 9007 | 9007 |
| comms-app | 9000 | 9000 |
| login-app | 9003 | 9003 |
| docs-app | 9002 | 9002 |
| tables-app | 9001 | 9001 |
| leads-app | 9005 | 9005 |
| API Server | 9500 | 9500 |

## DNS Configuration

All subdomains should point to the same server IP address. The nginx configuration routes traffic based on the `server_name` directive.

### Example DNS Records

```
A     doi.bio          → YOUR_SERVER_IP
A     www.doi.bio      → YOUR_SERVER_IP
A     comms.doi.bio    → YOUR_SERVER_IP
A     login.doi.bio    → YOUR_SERVER_IP
A     docs.doi.bio     → YOUR_SERVER_IP
A     tables.doi.bio   → YOUR_SERVER_IP
A     leads.doi.bio    → YOUR_SERVER_IP
```

Or use a wildcard:
```
A     doi.bio          → YOUR_SERVER_IP
A     *.doi.bio        → YOUR_SERVER_IP
```

## SSL/TLS Certificates

The nginx configuration uses a wildcard SSL certificate from Let's Encrypt:

```
/etc/letsencrypt/live/doi.bio/fullchain.pem
/etc/letsencrypt/live/doi.bio/privkey.pem
```

This certificate covers:
- `doi.bio`
- `*.doi.bio` (all subdomains)

To renew certificates:
```bash
sudo certbot renew
sudo systemctl reload nginx
```

## Adding New Subdomains

To add a new subdomain:

1. **Create the app** in a new directory (e.g., `new-app/`)

2. **Configure vite** with a unique port in `new-app/vite.config.ts`:
   ```typescript
   export default defineConfig({
     plugins: [react()],
     server: {
       port: 9008,  // Choose unused port
     },
   })
   ```

3. **Add to nginx config** (`nginx-doibio.conf`):
   ```nginx
   server {
       server_name new.doi.bio;
       root /home/sness/github/sness23/sales/new-app/dist;
       index index.html;

       location /api/ {
           proxy_pass http://127.0.0.1:9500/api/;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection "upgrade";
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header Host $host;
           proxy_set_header X-Forwarded-Proto $scheme;
           proxy_read_timeout 86400;
       }

       location / {
           try_files $uri /index.html;
       }

       listen 443 ssl;
       ssl_certificate /etc/letsencrypt/live/doi.bio/fullchain.pem;
       ssl_certificate_key /etc/letsencrypt/live/doi.bio/privkey.pem;
       include /etc/letsencrypt/options-ssl-nginx.conf;
       ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;
   }
   ```

4. **Add to PM2 ecosystem** (`ecosystem.config.js`):
   ```javascript
   {
     name: 'new-app',
     script: 'node_modules/.bin/vite',
     args: 'preview --port 9008 --host',
     cwd: '/home/sness/github/sness23/sales/new-app',
     env: {
       NODE_ENV: 'production',
     },
     instances: 1,
     autorestart: true,
     watch: false,
     max_memory_restart: '500M',
   }
   ```

5. **Add to deploy script** (`deploy.sh`):
   Update the APPS array to include your new app.
   ```bash
   APPS=("vid-app" "comms-app" "login-app" "docs-app" "tables-app" "leads-app" "new-app")
   ```

6. **Add DNS record** (if not using wildcard)

7. **Reload services**:
   ```bash
   sudo nginx -t
   sudo systemctl reload nginx
   pm2 restart ecosystem.config.js
   ```

## Architecture Notes

- All apps are **React SPAs** built with Vite
- All apps proxy API calls to the same backend (`http://127.0.0.1:9500`)
- **WebSocket connections** for real-time features go through nginx to API server
- **Static files** served directly from each app's `dist/` directory by nginx
- **API server** is internal-only, not directly accessible from internet
- All traffic uses **HTTPS** (HTTP redirects to HTTPS)
