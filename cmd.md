# Commands to Run the Project

## Backend Setup & Run

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

*(Note: Add your API keys to `.env` before running)*

## Frontend Setup & Run (Development)

```bash
cd frontend
npm install
npm run dev
```
*Runs on http://localhost:5173*

## Build Frontend for Production

```bash
cd frontend
npm run build
```

## Deploy Together (Serve Built Frontend from Backend)

```bash
# 1. Build frontend
cd frontend
npm run build

# 2. Copy frontend build to backend public folder
cp -r dist ../backend/public

# 3. Start backend server
cd ../backend
npm start
```
*Runs on http://localhost:4000*
