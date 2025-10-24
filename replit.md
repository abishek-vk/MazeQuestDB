# Maze Master - Python Flask Game

## Overview
A full-featured maze game built entirely in **Python** using Flask, with random maze generation, real-time gameplay, timer tracking, and persistent leaderboard system.

## Tech Stack
**Backend (Python):**
- Flask web framework
- psycopg2 for PostgreSQL database
- Recursive backtracking algorithm for maze generation

**Frontend:**
- Jinja2 HTML templates
- Tailwind CSS for styling
- Vanilla JavaScript for game logic and canvas rendering

## Project Structure
```
├── app.py                    # Main Flask application
├── maze_generator.py         # Python maze generation algorithm
├── templates/
│   └── index.html           # Game UI template
├── static/
│   └── js/
│       └── game.js          # Client-side game logic
└── server/
    └── index.ts             # Node wrapper to launch Python app
```

## Features
✅ Random maze generation with 3 difficulty levels (Easy 10×10, Medium 15×15, Hard 20×20)
✅ Interactive canvas-based maze rendering
✅ Keyboard arrow controls for player movement  
✅ Real-time timer and move counter
✅ Win detection and score submission
✅ PostgreSQL database for persistent leaderboard
✅ Sorted leaderboard by difficulty and completion time
✅ Beautiful, responsive UI with Tailwind CSS

## Database Schema
```sql
CREATE TABLE scores (
    id SERIAL PRIMARY KEY,
    player_name VARCHAR(255) NOT NULL,
    difficulty VARCHAR(20) NOT NULL,
    completion_time INTEGER NOT NULL,
    moves INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## API Endpoints
- `GET /` - Main game page
- `GET /api/maze/<difficulty>` - Generate new maze
- `POST /api/scores` - Submit player score
- `GET /api/leaderboard` - Fetch leaderboard

## Running the Application
The workflow automatically runs: `npm run dev` which executes `python app.py`
The Flask server starts on port 5000.

## Recent Changes
**October 24, 2025**: Complete rebuild from JavaScript/React to Python/Flask per user request. All features implemented in Python with Flask backend and Jinja2 templates.

## User Preferences
- **Language**: Full Python implementation (backend + templates)
- **Framework**: Flask
- **Database**: PostgreSQL with psycopg2
- **Frontend**: Minimal JavaScript, Jinja2 templates, Tailwind CSS
