# Dynamic Vehicle QR Manager

A production-ready full-stack TypeScript application for dynamic vehicle QR codes. Each vehicle receives a stable QR URL such as `https://yourdomain.com/vehicle/VH10001`; the QR code never stores driver data. Admins can update the Firestore record anytime, and every scan fetches the latest vehicle profile.

## One-File Browser Version

Open `index.html` directly in any browser to run the complete demo without Node, backend, or Firebase. It supports login, add/edit/delete/search vehicles, QR preview, PNG/PDF download, print, scan page, call buttons, and update-after-scan behavior using browser local storage.

Demo login:

- Email: `admin@example.com`
- Password: `ChangeMe123!`

For GitHub Pages branch-based hosting, set Pages source to `Deploy from a branch`, branch `main`, folder `/root`. The public URL will use this standalone `index.html`.

## Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, Firebase Auth support
- Backend: Node.js, Express, TypeScript, JWT, Firebase Admin SDK, Joi validation
- Database: Firebase Firestore
- QR: `qrcode` / QRCode.js-style generation for PNG, canvas preview, and PDF stickers
- Hosting: GitHub Pages frontend, Render/Railway backend, Firebase database

## Features

- Admin login with JWT and optional Firebase Google sign-in
- Add, edit, delete, and search vehicles
- Stable `VH10001`-style IDs generated transactionally in Firestore
- QR code contains only the public vehicle URL
- Download QR as PNG or PDF sticker and print from browser
- Bulk vehicle import from Excel/CSV
- Public scan page with latest driver details, call buttons, emergency contact, and Google Maps link
- Scan count and last scanned timestamp tracking
- Docker support and GitHub Actions CI/CD

## Folder Structure

```text
backend/          Express API, Firebase Admin, QR/PDF services
frontend/         React admin dashboard and public scan UI
sample-data/      CSV and JSON sample vehicles
docs/screenshots/ Sample UI screenshots
.github/workflows CI and GitHub Pages deployment
```

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Configure backend:

```bash
cp backend/.env.example backend/.env
```

Set Firebase service-account values and admin credentials in `backend/.env`.

3. Configure frontend:

```bash
cp frontend/.env.example frontend/.env
```

Set `VITE_API_URL=http://localhost:8080/api`. Add Firebase web config values to enable Google sign-in.

4. Run both apps:

```bash
npm run dev
```

Frontend opens at `http://localhost:5173`; backend listens on `http://localhost:8080`.

## Public Demo Testing

When the frontend is deployed to GitHub Pages without `VITE_API_URL`, it automatically runs in browser demo mode. This is useful for public review before the Render/Railway backend is connected.

Test flow:

1. Open `/login`.
2. Login with `admin@example.com` and `ChangeMe123!`.
3. Select `VH10001` and confirm the QR preview appears.
4. Add a new vehicle and select it.
5. Download PNG or PDF, or use Print.
6. Open the QR URL shown in the preview.
7. Return to Admin, edit the driver name/mobile, then open the same QR URL again.
8. Confirm the QR URL stayed the same and the public vehicle page shows the updated details.

Demo data is saved in the browser's local storage. Production data uses the backend API and Firebase Firestore once `VITE_API_URL` is configured.

## API Endpoints

- `POST /api/login`
- `POST /api/vehicles`
- `GET /api/vehicles`
- `GET /api/vehicles/:id`
- `PUT /api/vehicles/:id`
- `DELETE /api/vehicles/:id`
- `GET /api/vehicles/:id/qrcode`
- `GET /api/vehicles/:id/qrcode.pdf`
- `POST /api/vehicles/bulk/import`

Admin endpoints require `Authorization: Bearer <token>`. Public vehicle scans use `GET /api/vehicles/:id?trackScan=true`.

## Firestore Shape

```json
{
  "id": "VH10001",
  "vehicleNumber": "MH43CG4388",
  "driverName": "Shubham Gupta",
  "driverMobile": "9876543210",
  "emergencyContact": "9876543211",
  "vehicleType": "Car",
  "companyName": "Acme Logistics",
  "insuranceNumber": "INS123",
  "insuranceExpiry": "2027-12-31",
  "notes": "",
  "qrUrl": "https://yourdomain.com/vehicle/VH10001",
  "scanCount": 0,
  "createdAt": "2026-06-10T00:00:00.000Z",
  "updatedAt": "2026-06-10T00:00:00.000Z"
}
```

## Deployment

### Backend on Render or Railway

- Build command: `npm install && npm run build -w backend`
- Start command: `npm run start -w backend`
- Add all variables from `backend/.env.example`
- Set `PUBLIC_APP_URL` to the deployed frontend URL
- Set `CORS_ORIGIN` to the deployed frontend URL
- Render can use the included `render.yaml`.
- Railway can use the included `railway.json`.

### Frontend on GitHub Pages

The included workflow builds `frontend/dist` and deploys it to Pages on pushes to `main`. Add these repository secrets:

- `VITE_API_URL`
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_APP_ID`

For project pages, set `VITE_BASE_PATH=/repository-name/`.
The included `404.html` preserves direct scan URLs such as `/vehicle/VH10001` when GitHub Pages serves the React app.

Enable Pages in GitHub before expecting the public URL to load:

1. Open repository `Settings`.
2. Open `Pages`.
3. Set source to `GitHub Actions`.
4. Re-run the latest `CI` workflow or push a new commit.

## Docker

```bash
docker compose up --build
```

Use `backend/.env` and `frontend/.env` before starting Docker Compose.

## Sample Data and Screenshots

- Importable vehicle CSV: `sample-data/vehicles.csv`
- Sample JSON: `sample-data/vehicles.json`
- Admin screenshot: `docs/screenshots/admin-dashboard.svg`
- Public scan screenshot: `docs/screenshots/public-scan-page.svg`

## Firebase Rules

Firestore rules are included in `firebase/firestore.rules`. Public vehicle profiles are readable for QR scans; writes require Firebase authentication. Deploy them with:

```bash
firebase deploy --only firestore:rules,firestore:indexes
```

## Future Enhancements

- Driver change history
- Vehicle transfer history
- GPS tracking
- Detailed scan analytics
- Multi-company support
- Role-based access control
