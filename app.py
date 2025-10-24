import os
from flask import Flask, render_template, request, jsonify
from datetime import datetime
import psycopg2
from psycopg2.extras import RealDictCursor
from dotenv import load_dotenv
from maze_generator import generate_maze

load_dotenv()

app = Flask(__name__)
app.config['SECRET_KEY'] = os.getenv('SESSION_SECRET', 'dev-secret-key')

def get_db_connection():
    """Create database connection"""
    return psycopg2.connect(
        os.getenv('DATABASE_URL'),
        cursor_factory=RealDictCursor
    )

def init_db():
    """Initialize database tables"""
    conn = get_db_connection()
    cur = conn.cursor()
    
    cur.execute('''
        CREATE TABLE IF NOT EXISTS scores (
            id SERIAL PRIMARY KEY,
            player_name VARCHAR(255) NOT NULL,
            difficulty VARCHAR(20) NOT NULL,
            completion_time INTEGER NOT NULL,
            moves INTEGER NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    conn.commit()
    cur.close()
    conn.close()

@app.route('/')
def index():
    """Render main game page"""
    return render_template('index.html')

@app.route('/api/maze/<difficulty>')
def get_maze(difficulty):
    """Generate a new maze"""
    try:
        maze_data = generate_maze(difficulty)
        return jsonify(maze_data)
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/scores', methods=['POST'])
def submit_score():
    """Submit a new score"""
    try:
        data = request.get_json()
        
        player_name = data.get('playerName', '').strip()
        difficulty = data.get('difficulty')
        completion_time = data.get('completionTime')
        moves = data.get('moves')
        
        if not player_name:
            return jsonify({'error': 'Player name is required'}), 400
        
        if len(player_name) > 50:
            return jsonify({'error': 'Name too long'}), 400
            
        if difficulty not in ['easy', 'medium', 'hard']:
            return jsonify({'error': 'Invalid difficulty'}), 400
        
        if not isinstance(completion_time, int) or completion_time <= 0:
            return jsonify({'error': 'Invalid completion time'}), 400
            
        if not isinstance(moves, int) or moves < 0:
            return jsonify({'error': 'Invalid moves count'}), 400
        
        conn = get_db_connection()
        cur = conn.cursor()
        
        cur.execute('''
            INSERT INTO scores (player_name, difficulty, completion_time, moves)
            VALUES (%s, %s, %s, %s)
            RETURNING id, player_name, difficulty, completion_time, moves, created_at
        ''', (player_name, difficulty, completion_time, moves))
        
        score = cur.fetchone()
        conn.commit()
        cur.close()
        conn.close()
        
        return jsonify(dict(score)), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/leaderboard')
def get_leaderboard():
    """Get leaderboard scores"""
    try:
        limit = request.args.get('limit', 50, type=int)
        
        conn = get_db_connection()
        cur = conn.cursor()
        
        cur.execute('''
            SELECT id, player_name, difficulty, completion_time, moves, created_at
            FROM scores
            ORDER BY created_at DESC
            LIMIT %s
        ''', (limit,))
        
        scores = cur.fetchall()
        cur.close()
        conn.close()
        
        difficulty_order = {'easy': 1, 'medium': 2, 'hard': 3}
        sorted_scores = sorted(
            scores,
            key=lambda x: (
                -difficulty_order.get(x['difficulty'], 0),
                x['completion_time']
            )
        )
        
        return jsonify([dict(score) for score in sorted_scores])
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    init_db()
    port = int(os.getenv('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
