<div align="center">

# MazeQuest

### A Modern Full-Stack Maze Game with Procedural Generation

Navigate through challenging, procedurally generated mazes with an intuitive interface and responsive controls. Built with modern web technologies for a seamless gaming experience.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18.3-61dafb?logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178c6?logo=typescript)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-16+-339933?logo=node.js)](https://nodejs.org/)
[![Python](https://img.shields.io/badge/Python-3.11+-3776ab?logo=python)](https://www.python.org/)

[Features](#-features) • [Tech Stack](#️-tech-stack) • [Quick Start](#-quick-start) • [Documentation](#-project-structure) • [Contributing](#-contributing)

</div>

---

## 🎮 Features

- **Procedurally Generated Mazes**: Unique maze layouts with different difficulty levels
- **Multiple Control Schemes**: 
  - Keyboard navigation (Arrow keys/WASD)
  - Mouse/Touch controls for mobile devices
- **Real-time Progress Tracking**: Track your movements and completion time
- **Leaderboard System**: Compete with other players for the best times
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Dark/Light Mode**: Toggle between themes for comfortable gameplay
- **Modern UI**: Built with shadcn/ui components and Tailwind CSS

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **shadcn/ui** component library
- **Radix UI** primitives
- **TanStack Query** for state management
- **Wouter** for routing
- **Framer Motion** for animations

### Backend
- **Node.js** with Express and TypeScript
- **Flask** (Python) for maze generation logic
- **Drizzle ORM** for database operations
- **Neon Database** (PostgreSQL) support
- **Express Session** for authentication
- **WebSocket** support for real-time features

### Development Tools
- **TypeScript** for type safety
- **ESBuild** for fast bundling
- **Drizzle Kit** for database migrations
- **Cross-env** for environment variable management

## 📋 Prerequisites

- **Python 3.11** or higher
- **Node.js 16.0** or higher
- **npm** or **yarn**

## 🚀 Quick Start

### Using PowerShell Script (Windows)

The easiest way to run the project on Windows:

```powershell
.\Run-MazeQuest.ps1
```

This script will:
- Create and activate a Python virtual environment
- Install Python dependencies
- Set up environment variables
- Start both Flask and Node.js development servers

### Manual Setup

#### 1. Clone the repository

```bash
git clone https://github.com/abishek-vk/MazeQuestDB.git
cd MazeQuestDB
```

#### 2. Set up Python virtual environment

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# On Windows (CMD):
.\venv\Scripts\activate.bat
# On Unix or MacOS:
source venv/bin/activate

# Install Python dependencies
pip install flask gunicorn psycopg2-binary python-dotenv
```

#### 3. Install Node.js dependencies

```bash
npm install
```

#### 4. Environment Setup

Create a `.env` file in the root directory:

```env
NODE_ENV=development
PORT=5000
DATABASE_URL=sqlite:///:memory:
SESSION_SECRET=your-secret-key-change-in-production
```

For production with PostgreSQL:
```env
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://user:password@host:port/database
SESSION_SECRET=your-secure-random-secret
```

#### 5. Database Setup

Push database schema:
```bash
npm run db:push
```

#### 6. Start Development Servers

**Option A: Run both servers together**
```bash
npm run dev
```

**Option B: Run servers separately**

Terminal 1 - Flask Backend:
```bash
.\venv\Scripts\Activate.ps1  # On Windows
npm run flask:dev
```

Terminal 2 - Node.js/Vite Frontend:
```bash
npm run frontend:dev
```

The application will be available at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000

## 📦 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Node.js development server |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm run check` | TypeScript type checking |
| `npm run db:push` | Push database schema changes |
| `npm run frontend:dev` | Start Vite dev server only |
| `npm run frontend:build` | Build frontend only |
| `npm run flask:dev` | Start Flask server only |

## 📁 Project Structure

```
MazeQuestDB/
├── client/                   # React frontend
│   ├── public/              # Static assets
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── ui/         # shadcn/ui components
│   │   │   └── MazeGame.tsx # Main game component
│   │   ├── pages/          # Page components
│   │   │   ├── Game.tsx
│   │   │   └── not-found.tsx
│   │   ├── hooks/          # Custom React hooks
│   │   ├── lib/            # Utilities and helpers
│   │   │   ├── mazeGenerator.ts
│   │   │   ├── queryClient.ts
│   │   │   └── utils.ts
│   │   ├── App.tsx         # Main app component
│   │   ├── main.tsx        # Entry point
│   │   └── index.css       # Global styles
│   └── index.html          # HTML template
├── server/                  # Node.js backend
│   ├── db.ts               # Database configuration
│   ├── index.ts            # Server entry point
│   ├── routes.ts           # API routes
│   ├── storage.ts          # Data storage layer
│   └── vite.ts             # Vite dev server config
├── shared/                  # Shared code
│   └── schema.ts           # Database schema & types
├── static/                  # Static files
│   └── js/                 # JavaScript assets
├── templates/               # HTML templates
├── app.py                   # Flask backend server
├── maze_generator.py        # Maze generation algorithm
├── main.py                  # Python entry point
├── drizzle.config.ts        # Drizzle ORM config
├── vite.config.ts           # Vite configuration
├── tsconfig.json            # TypeScript config
├── tailwind.config.ts       # Tailwind CSS config
├── package.json             # Node.js dependencies
├── pyproject.toml           # Python dependencies
├── Run-MazeQuest.ps1        # Windows startup script
└── README.md               # This file
```

## 🎯 How to Play

1. **Start the Game**: Open the application in your browser
2. **Choose Difficulty**: Select your preferred maze difficulty level
3. **Navigate**: Use arrow keys, WASD, or click/tap to move
4. **Find the Exit**: Navigate through the maze to reach the goal
5. **Beat Your Time**: Complete mazes quickly to climb the leaderboard

## 🔧 Development

### Frontend Development
- Built with **React 18** and **TypeScript** for type safety
- **Vite** provides fast HMR (Hot Module Replacement)
- **Tailwind CSS** with custom design system
- **shadcn/ui** for beautiful, accessible components
- **TanStack Query** for efficient data fetching and caching

### Backend Development
- **Express.js** server with TypeScript
- **Flask** handles maze generation algorithms
- **Drizzle ORM** for type-safe database queries
- **PostgreSQL** or **SQLite** for data persistence
- **WebSocket** support for real-time features

### Code Quality
- TypeScript for static type checking
- ESLint for code linting
- Prettier for code formatting (recommended)

## 🚢 Production Build

1. Build the application:
```bash
npm run build
```

2. Start the production server:
```bash
npm start
```

The build process:
- Compiles TypeScript to JavaScript
- Bundles frontend assets with Vite
- Bundles backend with ESBuild
- Optimizes for production

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/AmazingFeature`)
3. **Commit** your changes (`git commit -m 'Add some AmazingFeature'`)
4. **Push** to the branch (`git push origin feature/AmazingFeature`)
5. **Open** a Pull Request

## 📝 License

This project is licensed under the **MIT License** - see the LICENSE file for details.

## 👤 Author

**Abishek VK**
- GitHub: [@abishek-vk](https://github.com/abishek-vk)

## 🙏 Acknowledgments

- [shadcn/ui](https://ui.shadcn.com/) for the beautiful component library
- [Radix UI](https://www.radix-ui.com/) for accessible UI primitives
- [Tailwind CSS](https://tailwindcss.com/) for the utility-first CSS framework
- [React](https://react.dev/) and [Vite](https://vitejs.dev/) teams for amazing tools

## 📞 Support

If you encounter any issues or have questions:
- Open an [Issue](https://github.com/abishek-vk/MazeQuestDB/issues)
- Check existing issues for solutions
- Contact the maintainer

---

**Happy Gaming! 🎮✨**