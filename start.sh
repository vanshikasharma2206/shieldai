#!/bin/bash
echo "🛡️  Starting ShieldAI..."
echo ""

# Check for .env
if [ ! -f backend/.env ]; then
  echo "⚠  No .env found. Copying from template..."
  cp backend/.env.example backend/.env
  echo "   → Please edit backend/.env and add your ANTHROPIC_API_KEY"
  echo ""
fi

# Start backend
echo "🔵 Starting backend on http://localhost:8000 ..."
cd backend && python main.py &
BACKEND_PID=$!
cd ..

# Give backend a moment
sleep 2

# Start frontend
echo "🔵 Starting frontend on http://localhost:5173 ..."
cd frontend && npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ ShieldAI running!"
echo "   Frontend: http://localhost:5173"
echo "   Backend:  http://localhost:8000"
echo "   Docs:     http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop both servers."

# Wait and clean up
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Stopped.'" INT
wait
