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
This repo now includes a basic Docker + GHCR + Traefik deployment setup for an `apps` host.

1. Build locally if you want to test the image:
   ```bash
   docker build -t eic-platform:local .
   docker run --rm -p 3000:3000 eic-platform:local
   ```
2. Prepare server config:
   ```bash
   cp .env.example .env
   ```
3. Edit `.env` with:
   - a real `SESSION_SECRET`
   - your admin bootstrap credentials
   - `IMAGE=ghcr.io/<owner>/<repo>:main`
   - `APP_HOST=<public-hostname>`
   - optionally `HOST=0.0.0.0` unless you want to bind differently
4. On your `apps` instance, place this repo or at least `compose.yaml` plus `.env` in `/opt/apps/eic-platform/`.
5. Start or update:
   ```bash
   docker compose pull
   docker compose up -d
   ```

### Traefik notes
- The compose service joins an external Docker network named `traefik`.
- It does not publish host ports directly.
- Uncomment the Authelia middleware label in `compose.yaml` if the app should be private.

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
