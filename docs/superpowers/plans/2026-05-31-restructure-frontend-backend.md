# Restructure frontend/ backend/ Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move frontend code from repository root into `frontend/` directory, keeping `backend/` as-is. Use npm workspaces.

**Architecture:** Two workspace packages (`frontend` and `backend`) under a root `package.json` with only orchestration scripts. No import changes in source code — all relative imports stay valid.

**Tech Stack:** React 18, Vite 7, TypeScript 5.9, npm workspaces, NestJS (backend unchanged)

---

### Task 1: Create frontend directory and package.json

**Files:**
- Create: `frontend/package.json`

- [ ] **Step 1: Create frontend/package.json with all frontend deps**

```json
{
  "name": "shiba-map-frontend",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "homepage": "https://rinakz.github.io/shiba-map",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview",
    "predeploy": "npm run build",
    "deploy": "gh-pages -d build"
  },
  "dependencies": {
    "@emotion/react": "^11.14.0",
    "@emotion/styled": "^11.14.1",
    "@mui/material": "^7.3.5",
    "@mui/styled-engine": "^7.3.5",
    "@pbe/react-yandex-maps": "^1.2.5",
    "@tanstack/react-query": "^5.90.5",
    "classnames": "^2.5.1",
    "embla-carousel-react": "^8.6.0",
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "react-hook-form": "^7.67.0",
    "react-router-dom": "^7.9.6",
    "sass-embedded": "^1.93.3"
  },
  "devDependencies": {
    "@eslint/js": "^9.39.1",
    "@types/node": "^24.10.1",
    "@types/react": "^19.2.5",
    "@types/react-dom": "^19.2.3",
    "@vitejs/plugin-react": "^5.1.1",
    "eslint": "^9.39.1",
    "eslint-plugin-react-hooks": "^7.0.1",
    "eslint-plugin-react-refresh": "^0.4.24",
    "gh-pages": "^6.3.0",
    "globals": "^16.5.0",
    "typescript": "~5.9.3",
    "typescript-eslint": "^8.46.4",
    "vite": "^7.2.4"
  },
  "allowScripts": {
    "esbuild@0.25.12": true,
    "esbuild@0.28.0": true,
    "@parcel/watcher@2.5.1": true
  }
}
```

(Copied from current root `package.json`, keeping only frontend deps; concurrently stays in root)

- [ ] **Step 2: Commit**

```bash
git add frontend/package.json
git commit -m "chore: create frontend/package.json"
```

---

### Task 2: Move frontend source files into frontend/

**Files:**
- Move: `src/` → `frontend/src/`
- Move: `public/` → `frontend/public/`
- Move: `index.html` → `frontend/index.html`
- Move: `vite.config.ts` → `frontend/vite.config.ts`
- Move: `tsconfig.json` → `frontend/tsconfig.json`
- Move: `tsconfig.app.json` → `frontend/tsconfig.app.json`
- Move: `tsconfig.node.json` → `frontend/tsconfig.node.json`
- Move: `eslint.config.js` → `frontend/eslint.config.js`

- [ ] **Step 1: Create frontend directory and move src/**

Run: `Move-Item -LiteralPath "src" -Destination "frontend\src"`

- [ ] **Step 2: Move public/**

Run: `Move-Item -LiteralPath "public" -Destination "frontend\public"`

- [ ] **Step 3: Move index.html**

Run: `Move-Item -LiteralPath "index.html" -Destination "frontend\index.html"`

- [ ] **Step 4: Move vite.config.ts**

Run: `Move-Item -LiteralPath "vite.config.ts" -Destination "frontend\vite.config.ts"`

- [ ] **Step 5: Move tsconfig files**

Run:
```
Move-Item -LiteralPath "tsconfig.json" -Destination "frontend\tsconfig.json"
Move-Item -LiteralPath "tsconfig.app.json" -Destination "frontend\tsconfig.app.json"
Move-Item -LiteralPath "tsconfig.node.json" -Destination "frontend\tsconfig.node.json"
```

- [ ] **Step 6: Move eslint.config.js**

Run: `Move-Item -LiteralPath "eslint.config.js" -Destination "frontend\eslint.config.js"`

- [ ] **Step 7: Verify structure**

Run: `Get-ChildItem -LiteralPath "frontend" -Name`
Expected: `src`, `public`, `index.html`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `eslint.config.js`, `package.json`

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "chore: move frontend files into frontend/"
```

---

### Task 3: Update root package.json to workspace-only

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Replace root package.json**

Replace the entire content of `package.json` with:

```json
{
  "name": "shiba-map",
  "private": true,
  "version": "1.0.0",
  "workspaces": [
    "frontend",
    "backend"
  ],
  "scripts": {
    "dev": "concurrently -n front,back -c cyan,green \"npm run dev -w shiba-map-frontend\" \"npm run dev -w shiba-map-backend\"",
    "build": "npm run build -w shiba-map-frontend && npm run build -w shiba-map-backend",
    "lint": "npm run lint -w shiba-map-frontend && npm run lint -w shiba-map-backend",
    "preview": "npm run preview -w shiba-map-frontend",
    "predeploy": "npm run build -w shiba-map-frontend",
    "deploy": "npm run deploy -w shiba-map-frontend"
  },
  "devDependencies": {
    "concurrently": "^9.2.1"
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add package.json
git commit -m "chore: simplify root package.json to workspace orchestrator"
```

---

### Task 4: Update vite.config.ts outDir

**Files:**
- Modify: `frontend/vite.config.ts`

- [ ] **Step 1: Ensure outDir points to frontend/build**

Read the current `frontend/vite.config.ts`. The current value is `outDir: "build"` which creates `frontend/build/`. This is correct since the frontend's own `build/` is where deploy expects it. The `gh-pages -d build` command runs from the frontend workspace directory. No change needed.

- [ ] **Step 2: Verify vite.config.ts is unchanged**

Run: `git diff frontend/vite.config.ts`
Expected: no diff (the file was just moved, not changed)

---

### Task 5: Update eslint ignores for new structure

**Files:**
- Modify: `frontend/eslint.config.js`

- [ ] **Step 1: Update ignores to match new layout**

The current ignore list is: `["dist", "backend/dist", "build"]`. Since eslint now runs from the frontend workspace:
- `dist` → frontend's own dist (stay)
- `backend/dist` → is now `../backend/dist` from frontend's perspective, but since lint runs in frontend workspace, eslint's cwd is `frontend/`. Actually, the frontend eslint shouldn't need to ignore backend files — the backend has its own eslint. Let's simplify to `["dist", "build"]`.

Modify `frontend/eslint.config.js`:
```js
globalIgnores(["dist", "build"]),
```

- [ ] **Step 2: Commit**

```bash
git add frontend/eslint.config.js
git commit -m "chore: simplify eslint ignores for frontend workspace"
```

---

### Task 6: Update .gitignore

**Files:**
- Modify: `.gitignore`

- [ ] **Step 1: Remove mistakenly added entries**

The `.gitignore` currently has `opencode.*` and `.gitignore` at the bottom. Remove these entries. Also, since frontend now lives in `frontend/`, check that `build` is still ignored (root-level gitignore catches all).

```diff
- opencode.*
- .gitignore
```

Run: remove the last 2 lines from `.gitignore`

- [ ] **Step 2: Commit**

```bash
git add .gitignore
git commit -m "chore: clean .gitignore"
```

---

### Task 7: Reinstall dependencies and verify

**Files:**
- None (verification only)

- [ ] **Step 1: Remove old node_modules and lockfile**

Run:
```
Remove-Item -LiteralPath "node_modules" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath "package-lock.json" -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath "frontend\node_modules" -Recurse -Force -ErrorAction SilentlyContinue
```

- [ ] **Step 2: Reinstall with npm workspaces**

Run: `npm install`
Expected: installs root (concurrently), frontend, and backend dependencies. Creates `node_modules/` with hoisted packages.

- [ ] **Step 3: Verify frontend lint passes**

Run: `npm run lint -w shiba-map-frontend`
Expected: no errors

- [ ] **Step 4: Verify backend lint passes**

Run: `npm run lint -w shiba-map-backend`
Expected: no errors

- [ ] **Step 5: Verify frontend TypeScript compiles**

Run: `npm run build -w shiba-map-frontend`
Expected: successful tsc + vite build, outputs to `frontend/build/`

- [ ] **Step 6: Commit**

```bash
git add package-lock.json
git commit -m "chore: reinstall with new workspace layout"
```

---

### Task 8: Remove leftover build directory at root

**Files:**
- Delete: `build/` (if exists at root, old frontend build output)

- [ ] **Step 1: Remove old build directory**

Run: `Remove-Item -LiteralPath "build" -Recurse -Force -ErrorAction SilentlyContinue`

- [ ] **Step 2: Commit if any changes**

```bash
git add -A
git commit -m "chore: remove old root build directory"
```
