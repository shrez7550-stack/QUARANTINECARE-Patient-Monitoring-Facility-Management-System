#!/bin/bash
# ==============================================================================
# SportsLens Live Demonstration Launcher (macOS)
# B.Tech Capstone Project: Evidence-Backed Credibility Assessment for Sports News
# Authors: Shreyash Mistry, Rajvardhan Rathour, Yug Marfatia, Parth Ruparelia
# Guide: Dr. Archana Nanade, MPSTME, NMIMS University
# ==============================================================================

set -e

BACKEND_DIR="/Users/shreyashmistry/Downloads/backend_antigravity"
FRONTEND_DIR="/Users/shreyashmistry/Downloads/sportslens-repository"

echo "======================================================================"
echo " Starting SportsLens Live Demonstration Environment..."
echo "======================================================================"

# 1. Kill any stale processes on ports 8000 & 5173
echo "Checking ports 8000 and 5173..."
lsof -ti:8000 | xargs kill -9 2>/dev/null || true
lsof -ti:5173 | xargs kill -9 2>/dev/null || true

# 2. Start FastAPI Backend in background
echo "Starting FastAPI Backend on http://localhost:8000..."
cd "$BACKEND_DIR"
"$BACKEND_DIR/.venv/bin/uvicorn" app.main:app --host 0.0.0.0 --port 8000 > "$BACKEND_DIR/backend.log" 2>&1 &
BACKEND_PID=$!
echo "Backend started (PID: $BACKEND_PID)."

# 3. Wait for backend to be healthy
echo -n "Waiting for backend health check..."
until curl -s http://localhost:8000/api/health >/dev/null; do
    sleep 0.5
    echo -n "."
done
echo " Connected!"

# 4. Start Vite Frontend in background
echo "Starting Vite Frontend on http://localhost:5173..."
cd "$FRONTEND_DIR"
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/sportslens run dev > "$FRONTEND_DIR/frontend.log" 2>&1 &
FRONTEND_PID=$!
echo "Frontend started (PID: $FRONTEND_PID)."

# 5. Open in Google Chrome / Default Browser
sleep 1.5
echo "Opening SportsLens Live Interface in browser..."
open -a "Google Chrome" http://localhost:5173 2>/dev/null || open http://localhost:5173

echo "======================================================================"
echo " SportsLens is LIVE!"
echo " Frontend: http://localhost:5173"
echo " Backend:  http://localhost:8000 (Docs: http://localhost:8000/docs)"
echo "======================================================================"
echo "Press Ctrl+C to stop both servers."

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null || true; exit 0" SIGINT SIGTERM

wait
