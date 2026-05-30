# Restructure: separate frontend/ and backend/ folders

## Goal
Move all frontend code from the repository root into a `frontend/` directory, keeping the NestJS backend in `backend/`. Use npm workspaces for orchestration.

## Target structure
```
shiba-map/
├── frontend/               # React + Vite + TypeScript
│   ├── src/
│   ├── public/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tsconfig.app.json
│   ├── tsconfig.node.json
│   └── eslint.config.js
├── backend/                # NestJS (unchanged)
│   ├── src/
│   ├── package.json
│   └── tsconfig.json
├── package.json            # workspace root (scripts only, no deps)
├── .gitignore
└── opencode.json
```

## Files to move into frontend/
- `src/` → `frontend/src/`
- `public/` → `frontend/public/`
- `index.html` → `frontend/index.html`
- `vite.config.ts` → `frontend/vite.config.ts`
- `tsconfig.json` → `frontend/tsconfig.json`
- `tsconfig.app.json` → `frontend/tsconfig.app.json`
- `tsconfig.node.json` → `frontend/tsconfig.node.json`
- `eslint.config.js` → `frontend/eslint.config.js`

## Files to create
- `frontend/package.json` — frontend deps (React, MUI, Vite, etc.) from current root package.json

## Files to modify
- **Root `package.json`** — strip frontend deps, keep only `workspaces: ["frontend", "backend"]` and orchestration scripts
- **`.gitignore`** — remove `opencode.*` and `.gitignore` entries from gitignore (those are mistakenly added)
- **`vite.config.ts`** — ensure `outDir` resolves correctly (defaults to `build/` inside frontend/, set to `"../build"` if needed for deploy)
- **`eslint.config.js`** — keep backend ignores (`backend/dist`, `build`)

## No import changes needed
All imports within `src/` are relative and won't break. API client references `import.meta.env.VITE_API_URL` which is unaffected.

## Root package.json (after)
```json
{
  "name": "shiba-map",
  "private": true,
  "version": "1.0.0",
  "workspaces": ["frontend", "backend"],
  "scripts": {
    "dev": "concurrently -n front,back \"npm run dev -w frontend\" \"npm run dev -w backend\"",
    "build": "npm run build -w frontend && npm run build -w backend",
    "lint": "npm run lint -w frontend && npm run lint -w backend",
    "preview": "npm run preview -w frontend",
    "predeploy": "npm run build -w frontend",
    "deploy": "npm run deploy -w frontend"
  },
  "devDependencies": {
    "concurrently": "^9.2.1"
  }
}
```

## Verification
- `npm run dev` starts both frontend and backend
- `npm run lint` lints both workspaces
- `npm run build` builds both
