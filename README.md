# Smart Transit

Responsive Expo Router frontend and FastAPI backend for the Smart Transit application.

## Local setup

1. If `.env` does not exist, copy `.env.example` to `.env`. If it already exists, preserve it and merge only the required missing service variables.
2. Replace every `CHANGE_ME` value with a unique local password or randomly generated JWT secret. Do not commit `.env`.
3. Create and activate a Python environment, then install backend requirements:

   ```powershell
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   python -m pip install -r backend\requirements.txt
   ```

4. Start the supporting services from the project root:

   ```powershell
   docker compose -f infrastructure/docker-compose.yml up -d
   ```

5. Start the backend from the project root:

   ```powershell
   python -m uvicorn app.main:app --app-dir backend --reload
   ```

6. In another terminal, start the frontend:

   ```powershell
   cd frontend
   npm ci
   npm run web
   ```

The backend API documentation is available at `http://127.0.0.1:8000/docs`.