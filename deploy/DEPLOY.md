# Deploy on VPS (nginx + pm2, port 3411)

One-time setup:
1. `sudo apt install -y nginx git` and install Node 22, then `sudo npm i -g pm2`.
2. Clone the repo, `cd` into it, create `.env.local` (see `.env.example`). Set `NEXT_PUBLIC_SITE_URL` before building: it is baked in at build time. Do not set `ORDER_DRY_RUN`.
3. `npm ci && npm run pm2` (builds, then starts the app on 127.0.0.1:3411).
4. `pm2 startup` and run the command it prints, then `pm2 save`.
5. `sudo cp deploy/nginx.conf /etc/nginx/sites-available/monokite`, edit `server_name`, then:
   `sudo ln -s /etc/nginx/sites-available/monokite /etc/nginx/sites-enabled/ && sudo nginx -t && sudo systemctl reload nginx`
6. Point the DNS A record to the VPS, then `sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com`.
7. Open ports 80 and 443 only. Port 3411 stays on localhost.

Redeploy: `git pull && npm ci && npm run pm2`

Other commands: `npm run pm2:logs`, `npm run pm2:stop`.
