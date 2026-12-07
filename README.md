# Vidiyal's Secret Santa 2026

A mobile-first React PWA. Camera images and OCR remain on the device. Confirmed assignments are recorded through private Vercel APIs in a Neon Postgres database for authorised organisers.

## Setup

1. Run `npm install`.
2. Run `npm run dev` for local development.
3. Run `npm test` and `npm run build` before deployment. The static output is `dist/`.

Camera access requires HTTPS outside localhost. Deploy through Vercel so the included `/api` functions are available. Generate the common QR code only after the final HTTPS URL is known.

## Real allocation data

`src/data/employeeAllocations.json` contains the 89 organiser-provided employees in approved number order. The import helper accepts the source workbook and assigns one of 15 matching male or female avatars. Commit the generated JSON so mappings never reshuffle at runtime. Obtain company approval before publishing personal information.

The provided archive supplied the avatar PNGs. If future assets arrive as validated sprite sheets, put them in `references/` and run `npm run prepare:avatars`.

## Private admin reporting

The employee experience contains no admin link. The organiser opens `/admin` directly and must sign in before report data is returned.

For immediate localhost UI testing, run `npm run dev`, open `http://localhost:5173/admin`, and use the test-only credentials shown on the login card. Local test results stay in that browser only.

For the deployed multi-phone report:

1. Import the repository as a Vercel project.
2. Add a Neon Postgres integration from the Vercel Marketplace and connect it to this project.
3. Add `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and a long random `SESSION_SECRET` in Vercel Project Settings → Environment Variables. Neon supplies `DATABASE_URL` automatically.
4. Redeploy after adding the variables.
5. Sign in at `/admin` with the username and password you configured.

The database tables are created automatically on the first report request.

The **Generate PDF** action opens the browser print dialog, where desktop and mobile browsers can save or share the current report as a PDF. **Start New Report Period** creates a clean cutoff: older rows remain archived in the database but are excluded from every report for the new period.

## Privacy and security limitations

- Static allocation files are inspectable by anyone with site access.
- A typed name is not authentication.
- The same number can be scanned on multiple devices.
- LocalStorage restores the result on the participant's browser. In production, a separate central record is created through a Vercel function.
- Database credentials and administrator credentials are server-only Vercel environment variables. The browser receives only a signed, HTTP-only administrator session cookie.
- Captured photographs are held in memory only and are never stored or transmitted by the app.

## Testing notes

Automated tests cover parsing, invalid/ambiguous numbers, allocation uniqueness, all 89 lookups, and avatar categories. The production build verifies TypeScript and PWA generation. Physical testing on iPhone Safari and Android Chrome, camera permission denial, rotated/blurry images, install prompts, admin authentication, report recording, period reset, PDF output, and real printed cards must still be completed before the event.
