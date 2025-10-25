# MazeQuest

A maze game with React frontend and Flask backend. Navigate through procedurally generated mazes using arrow keys or mouse/touch controls.

## Features

- Procedurally generated mazes with different difficulty levels
- Keyboard (arrow keys/WASD) and mouse/touch controls
- Real-time progress tracking
- Leaderboard system
- Dark/light mode support

## Prerequisites

- Python 3.8 or higher
- Node.js 16.0 or higher
- npm or yarn

## Local Development Setup

1. Clone the repository:
```bash
git clone https://github.com/YOUR_USERNAME/MazeQuest.git
cd MazeQuest
```

2. Set up Python virtual environment and install dependencies:
```bash
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On Unix or MacOS:
source venv/bin/activate

pip install flask python-dotenv psycopg2-binary
```

3. Install Node.js dependencies:
```bash
npm install
```

4. Environment Setup:
Create a `.env` file in the root directory:
```
NODE_ENV=development
PORT=5000
DATABASE_URL=sqlite:///:memory:  # For development, uses in-memory database
SESSION_SECRET=your-secret-key
```

5. Start the development server:
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## Project Structure

```
MazeQuestDB/
├── app.py                    # Flask backend server
├── maze_generator.py         # Maze generation algorithm
├── client/                   # React frontend
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/          # Page components
│   │   └── lib/            # Utility functions
├── server/                   # Node.js server
│   └── index.ts             # Server entry point
└── shared/                   # Shared types and schemas
```

## Development

- Frontend is built with React + TypeScript + Vite
- Backend uses Flask for the game logic
- Node.js server handles static file serving and development proxy
- Styled with Tailwind CSS and shadcn/ui components

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT