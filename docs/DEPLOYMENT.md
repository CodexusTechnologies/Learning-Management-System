# Deploying Codexus LMS

## Option 1: Docker (recommended)

```bash
git clone https://github.com/CodexusTechnologies/Learning-Management-System.git
cd Learning-Management-System
export JWT_SECRET="$(openssl rand -hex 32)"
docker compose up -d --build
```

The application listens on port 4000. The database is stored in the Docker volume `codexus-data`.

## Option 2: Node.js on a virtual machine

1. Install Node.js 22.13 or newer.
2. Clone the repository and install dependencies with `npm ci`.
3. Build the web app with `npm run build`.
4. Create a `.env` file from `.env.example` and set a strong `JWT_SECRET`.
5. Start with `npm start`, ideally under a process manager such as systemd or PM2.

Example systemd unit:

```ini
[Unit]
Description=Codexus LMS
After=network.target

[Service]
WorkingDirectory=/opt/codexus-lms
EnvironmentFile=/opt/codexus-lms/.env
ExecStart=/usr/bin/npm start
Restart=always
User=codexus

[Install]
WantedBy=multi-user.target
```

## HTTPS with a reverse proxy

Place Nginx or Caddy in front of the app. A minimal Caddy configuration:

```text
learn.yourdomain.com {
    reverse_proxy localhost:4000
}
```

Caddy obtains and renews HTTPS certificates automatically.

## Backups

All data lives in one SQLite file (plus its `wal` and `shm` companions while running). Use the SQLite online backup command for consistent copies:

```bash
sqlite3 /data/codexus.db ".backup '/backups/codexus-$(date +%F).db'"
```

Schedule it daily and keep copies off the server.

## Going live checklist

* Set `NODE_ENV=production` and a unique `JWT_SECRET`.
* Set `SEED_ON_EMPTY=false` for a clean production database, or remove the demo accounts after exploring.
* Serve the site over HTTPS only.
* Replace the placeholder prices in `client/src/config/site.js`.
* Configure daily backups.
* Monitor `GET /api/health`.
