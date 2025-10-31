### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the server:
   ```bash
   npm start
   ```

The server will start on port 4000 (http://localhost:4000)

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

The application will be available at http://localhost:5173

## API Endpoints

### Tasks
- `GET /api/tasks` - List all tasks 
- `POST /api/tasks` - Create a new task
- `PATCH /api/tasks/:id` - Update task status/priority
- `DELETE /api/tasks/:id` - Delete a task

### Insights
- `GET /api/insights` - Get task statistics and smart insights
