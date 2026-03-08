# EIC Platform MVP

Platform for Emotional Intelligence College with:
- user registration/login
- admin login
- module management
- lesson management
- lesson file uploads
- preloaded modules from your provided PDFs

## Stack
- Node.js
- Express
- SQLite
- EJS templates

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the app:
   ```bash
   npm start
   ```
3. Open:
   ```
   http://localhost:3000
   ```

## Default admin account
- Email: `admin@eic.local`
- Password: `Admin123!`

Change this immediately after first login by creating your own admin account in the database or overriding the bootstrap values with environment variables.

## Healthcheck
- App health endpoint: `/health`
- Returns `200 {"ok":true}` when the web process and SQLite connection are healthy.

## Homelab deployment
This repo now includes a basic Docker + GHCR deployment setup for an `apps` host.

1. Build locally if you want to test the image:
   ```bash
   docker build -t eic-platform:local .
   docker run --rm -p 8989:3000 eic-platform:local
   ```
2. Prepare server config:
   ```bash
   cp .env.example .env
   ```
3. Edit `.env` with:
   - a real `SESSION_SECRET`
   - your admin bootstrap credentials
   - `IMAGE=ghcr.io/<owner>/<repo>:main`
   - `COOKIE_SECURE=false` if you are serving plain HTTP directly on Docker
4. On your `apps` instance, place this repo or at least `compose.yaml` plus `.env` in `/opt/apps/eic-platform/`.
5. Start or update:
   ```bash
   docker compose pull
   docker compose up -d
   ```

### Port exposure
- The compose service publishes the app directly on host port `8989`.
- The container still listens internally on port `3000`.
- You should be able to reach it at `http://<server-ip>:8989`.

### Persistence
- Container data is stored in `./storage` on the server.
- This includes the SQLite databases and uploaded lesson files.

### GitHub Container Registry
- `.github/workflows/publish.yml` publishes the image to GHCR on pushes to `main`.
- The default image name is `ghcr.io/<owner>/<repo>`.

## What is preloaded
- Modules 1-8 from `EIC - Module programma.pdf`
- Extra modules 9-12 as placeholders
- Starter lesson content for modules 1-8

## Upload behavior
- Lesson uploads are stored in `uploads/` by default
- In container deployments they are written to `UPLOADS_DIR` from `.env`
- Uploaded files are served at `/uploads/<filename>`

## Notes
- This is an MVP foundation. Next steps for production are: password reset, email verification, audit logging, backup strategy, and object storage for uploads.
