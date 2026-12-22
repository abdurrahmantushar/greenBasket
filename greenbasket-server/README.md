# GreenBasket Server

REST API backend for the GreenBasket Smart Grocery Marketplace & Delivery System.

## Requirements

- Node.js 20.19 or later
- npm
- MongoDB

## Setup

```bash
npm install
cp .env.example .env
```

Update `.env` with your own local values before running the server.

## Scripts

```bash
npm run dev
npm run build
npm start
npm run lint
```

## API

- `GET /api/health` - health check

## Structure

```
src/
  config/
  modules/
  middlewares/
  utils/
  validators/
  routes/
  app.ts
  server.ts
```

The modules are scaffolds only; no business features are implemented yet.
