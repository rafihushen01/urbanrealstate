# Frontend README

This folder contains the React frontend for the UrbanSight Real Estate project.

## What this frontend does

- Shows the web UI for users and admin
- Connects to backend APIs
- Uses modern reusable UI components
- Builds a production-ready static bundle

## Tech stack

- React 19
- React Router
- CRACO (Create React App override)
- Tailwind CSS
- Axios

## Quick start

1. Open a terminal in `frontend`.
2. Install dependencies.
3. Configure environment values.
4. Run the app.

### 1) Install dependencies

Using Yarn (recommended for this repo):

```bash
yarn install
```

Or using npm:

```bash
npm install
```

### 2) Configure `.env`

Create/update `.env` in `frontend`:

```env
REACT_APP_BACKEND_URL=http://localhost:8000
ENABLE_HEALTH_CHECK=false
```

### 3) Run frontend

```bash
yarn start
```

Or:

```bash
npm start
```

App runs at: `http://localhost:3000`

## Build for production

```bash
yarn build
```

Or:

```bash
npm run build
```

The production build is generated in the `build/` folder.

## Project structure

- `src/`: Application source code
- `public/`: Static public assets
- `scripts/`: Local utility scripts used by this project
- `craco.config.js`: CRACO customization config
- `tailwind.config.js`: Tailwind theme/config

## Learning path for beginners

1. Start from `src` and locate the main router and page components.
2. Track API calls (usually through Axios) and match them with backend endpoints.
3. Update one UI component and verify hot reload behavior.
4. Run production build and compare `start` vs `build` workflow.

## Common troubleshooting

- If API calls fail, confirm backend is running on `http://localhost:8000`.
- If dependencies fail to install, delete `node_modules` and reinstall.
- If port 3000 is busy, React will prompt for another port.
