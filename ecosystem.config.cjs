// Production process config for pm2. Port 3411 is proxied by nginx (see deploy/nginx.conf).
module.exports = {
  apps: [
    {
      name: "monokite",
      // Settings (admin login, SMTP, site URL...) are read from .env.local in this folder by Next itself.
      cwd: __dirname,
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3411 -H 127.0.0.1",
      // shortcut: one instance only, the order rate limit is in memory per process.
      instances: 1,
      exec_mode: "fork",
      // Normal use (receipt reading, image resizing) goes past 500M and caused a restart loop (502s).
      max_memory_restart: "1G",
      env: { NODE_ENV: "production" },
    },
  ],
};
