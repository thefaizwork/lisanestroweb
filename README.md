# Lisan Estro

Portfolio website for Lisan Estro, built with Next.js. The repository includes the published project catalog and optimized showcase media.

## Run locally

1. Install dependencies with `npm ci`.
2. Copy `.env.example` to `.env.local` and set `ADMIN_PASSWORD` and `SESSION_SECRET` for the local admin.
3. Start the site with `npm run dev`.

Open `http://127.0.0.1:3000` for the portfolio and `/admin` to manage projects. Upload processing requires FFmpeg and FFprobe. Uploaded files, originals, and contact inquiries need persistent local storage under `data/`.

The site uses server routes for media, uploads, and contact messages. GitHub hosts this repository; serving the website requires a Next.js compatible host with persistent storage.
