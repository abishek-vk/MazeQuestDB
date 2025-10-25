// Game state
let gameState = {
    difficulty: 'medium',
    maze: null,
    playerPos: { row: 0, col: 0 },
    visitedCells: new Set(),
    elapsedTime: 0,
    moves: 0,
    timerInterval: null,
    isPlaying: false
};

// Initialize game
document.addEventListener('DOMContentLoaded', () => {
    loadLeaderboard();
    setupEventListeners();
});

function setupEventListeners() {
    // Keyboard controls
    // Listen on both document and window to improve reliability across browsers
    document.addEventListener('keydown', handleKeyPress);
    window.addEventListener('keydown', handleKeyPress);
    
    // Score form submission
    document.getElementById('score-form').addEventListener('submit', handleScoreSubmit);
}

function selectDifficulty(difficulty) {
    if (gameState.isPlaying) return;
    
    gameState.difficulty = difficulty;
    
    // Update button styles
    document.querySelectorAll('.difficulty-btn').forEach(btn => {
        btn.classList.remove('bg-blue-600', 'text-white', 'border-blue-600');
        btn.classList.add('border-gray-300', 'dark:border-gray-600', 'text-gray-700', 'dark:text-gray-300', 'hover:bg-gray-100', 'dark:hover:bg-gray-700');
    });
    
    const selectedBtn = document.querySelector(`[onclick="selectDifficulty('${difficulty}')"]`);
    selectedBtn.classList.remove('border-gray-300', 'dark:border-gray-600', 'text-gray-700', 'dark:text-gray-300', 'hover:bg-gray-100', 'dark:hover:bg-gray-700');
    selectedBtn.classList.add('bg-blue-600', 'text-white', 'border-blue-600');
}

async function startNewGame() {
    // Reset game state
    gameState.visitedCells = new Set();
    gameState.elapsedTime = 0;
    gameState.moves = 0;
    gameState.isPlaying = true;
    
    // Stop existing timer
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
    }
    
    // Update UI
    document.getElementById('start-overlay').classList.add('hidden');
    document.getElementById('stats-display').classList.remove('hidden');
    document.getElementById('stats-display').classList.add('flex');
    document.getElementById('reset-btn').classList.remove('hidden');
    document.getElementById('controls-hint').classList.remove('hidden');
    document.getElementById('difficulty-badge').classList.remove('hidden');
    document.getElementById('difficulty-badge').textContent = 
        gameState.difficulty.charAt(0).toUpperCase() + gameState.difficulty.slice(1);
    document.getElementById('start-btn-text').textContent = 'New Game';
    
    // Disable difficulty buttons
    document.querySelectorAll('.difficulty-btn').forEach(btn => {
        btn.disabled = true;
        btn.classList.add('opacity-50', 'cursor-not-allowed');
    });
    
    // Fetch new maze
    try {
        const response = await fetch(`/api/maze/${gameState.difficulty}`);
        gameState.maze = await response.json();
        gameState.playerPos = gameState.maze.start;
        gameState.visitedCells.add(`${gameState.playerPos.row},${gameState.playerPos.col}`);
        
        // Start timer
        gameState.timerInterval = setInterval(updateTimer, 1000);
        
        // Draw maze
        drawMaze();
        
        // Make canvas focusable and focus it so arrow keys reliably go to the game
        const canvas = document.getElementById('maze-canvas');
        if (canvas) {
            canvas.setAttribute('tabindex', '0');
            canvas.focus({preventScroll: true});
            // Pointer/mouse controls: allow clicking/tapping the canvas to move
            // Add handlers once per game start
            if (!canvas.__handlersAdded) {
                canvas.addEventListener('pointerdown', onCanvasPointerDown);
                canvas.addEventListener('pointermove', onCanvasPointerMove);
                // Ensure the canvas receives keyboard events when focused
                canvas.addEventListener('keydown', handleKeyPress);
                canvas.__handlersAdded = true;
            }
        }
        
    } catch (error) {
        console.error('Error loading maze:', error);
        alert('Failed to load maze. Please try again.');
    }
}

function updateTimer() {
    gameState.elapsedTime++;
    const mins = Math.floor(gameState.elapsedTime / 60);
    const secs = gameState.elapsedTime % 60;
    document.getElementById('timer').textContent = 
        `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function handleKeyPress(e) {
    if (!gameState.isPlaying || !gameState.maze) return;

    // Normalize key so WASD and Arrow keys work consistently (lowercase)
    // Use e.key when available, otherwise fall back to e.code mapping.
    let key = '';
    if (e.key) key = e.key.toLowerCase();
    else if (e.code) {
        // e.code examples: 'ArrowUp', 'KeyW'
        if (e.code.startsWith('Arrow')) {
            key = 'arrow' + e.code.slice(5).toLowerCase();
        } else if (e.code.startsWith('Key')) {
            key = e.code.slice(3).toLowerCase();
        }
    }

    // If the pressed key is a movement key, prevent default browser behavior early
    const movementKeys = new Set(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d']);
    if (movementKeys.has(key)) {
        e.preventDefault();
    }

    const { row, col } = gameState.playerPos;
    const cell = gameState.maze.grid[row][col];
    let newPos = null;

    switch(key) {
        case 'arrowup':
        case 'w':
            if (!cell.walls.top) newPos = { row: row - 1, col };
            break;
        case 'arrowdown':
        case 's':
            if (!cell.walls.bottom) newPos = { row: row + 1, col };
            break;
        case 'arrowleft':
        case 'a':
            if (!cell.walls.left) newPos = { row, col: col - 1 };
            break;
        case 'arrowright':
        case 'd':
            if (!cell.walls.right) newPos = { row, col: col + 1 };
            break;
        default:
            return;
    }

    if (newPos) {
        gameState.playerPos = newPos;
        gameState.moves++;
        gameState.visitedCells.add(`${newPos.row},${newPos.col}`);
        document.getElementById('moves').textContent = gameState.moves;

        drawMaze();

        // Check if won
        if (newPos.row === gameState.maze.end.row && newPos.col === gameState.maze.end.col) {
            winGame();
        }
    }
}

// Helper: show a small in-UI hint to click/focus the canvas for keyboard control
function showFocusHint() {
    let hint = document.getElementById('canvas-focus-hint');
    if (!hint) {
        hint = document.createElement('div');
        hint.id = 'canvas-focus-hint';
        hint.style.position = 'absolute';
        hint.style.bottom = '12px';
        hint.style.left = '50%';
        hint.style.transform = 'translateX(-50%)';
        hint.style.padding = '8px 12px';
        hint.style.background = 'rgba(17,24,39,0.8)';
        hint.style.color = 'white';
        hint.style.borderRadius = '8px';
        hint.style.zIndex = '60';
        hint.style.fontSize = '13px';
        hint.textContent = 'Click the maze or press Enter to focus for keyboard controls';
        document.body.appendChild(hint);

        setTimeout(() => {
            hint.style.transition = 'opacity 0.4s';
            hint.style.opacity = '0';
            setTimeout(() => hint.remove(), 3000);
        }, 2000);
    }
}

function drawMaze() {
    const canvas = document.getElementById('maze-canvas');
    const ctx = canvas.getContext('2d');
    
    // Set canvas size
    const container = canvas.parentElement;
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    
    const maze = gameState.maze;
    const cellSize = Math.min(
        (canvas.width - 40) / maze.cols,
        (canvas.height - 40) / maze.rows
    );
    
    const offsetX = (canvas.width - cellSize * maze.cols) / 2;
    const offsetY = (canvas.height - cellSize * maze.rows) / 2;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Colors
    const wallColor = '#2563eb';
    const pathColor = '#f9fafb';
    const visitedColor = '#dbeafe';
    const playerColor = '#2563eb';
    const startColor = '#10b981';
    const endColor = '#ef4444';
    
    // Draw cells
    for (let row = 0; row < maze.rows; row++) {
        for (let col = 0; col < maze.cols; col++) {
            const x = offsetX + col * cellSize;
            const y = offsetY + row * cellSize;
            const cell = maze.grid[row][col];
            
            // Fill cell background
            const isVisited = gameState.visitedCells.has(`${row},${col}`);
            ctx.fillStyle = isVisited ? visitedColor : pathColor;
            ctx.fillRect(x, y, cellSize, cellSize);
            
            // Draw start marker
            if (row === maze.start.row && col === maze.start.col) {
                ctx.fillStyle = startColor;
                ctx.beginPath();
                ctx.arc(x + cellSize / 2, y + cellSize / 2, cellSize * 0.3, 0, Math.PI * 2);
                ctx.fill();
            }
            
            // Draw end marker
            if (row === maze.end.row && col === maze.end.col) {
                ctx.fillStyle = endColor;
                ctx.beginPath();
                ctx.arc(x + cellSize / 2, y + cellSize / 2, cellSize * 0.3, 0, Math.PI * 2);
                ctx.fill();
            }
            
            // Draw walls
            ctx.strokeStyle = wallColor;
            ctx.lineWidth = 2;
            ctx.beginPath();
            
            if (cell.walls.top) {
                ctx.moveTo(x, y);
                ctx.lineTo(x + cellSize, y);
            }
            if (cell.walls.right) {
                ctx.moveTo(x + cellSize, y);
                ctx.lineTo(x + cellSize, y + cellSize);
            }
            if (cell.walls.bottom) {
                ctx.moveTo(x, y + cellSize);
                ctx.lineTo(x + cellSize, y + cellSize);
            }
            if (cell.walls.left) {
                ctx.moveTo(x, y);
                ctx.lineTo(x, y + cellSize);
            }
            ctx.stroke();
        }
    }
    
    // Draw player
    const playerX = offsetX + gameState.playerPos.col * cellSize;
    const playerY = offsetY + gameState.playerPos.row * cellSize;
    ctx.fillStyle = playerColor;
    ctx.shadowColor = playerColor;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(playerX + cellSize / 2, playerY + cellSize / 2, cellSize * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
}

function winGame() {
    gameState.isPlaying = false;
    clearInterval(gameState.timerInterval);
    
    // Show win modal
    const mins = Math.floor(gameState.elapsedTime / 60);
    const secs = gameState.elapsedTime % 60;
    document.getElementById('win-time').textContent = 
        `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    document.getElementById('win-moves').textContent = gameState.moves;
    document.getElementById('win-modal').classList.add('active');
    
    // Focus on name input
    setTimeout(() => {
        document.getElementById('player-name').focus();
    }, 100);
}

// Convert a pointer event to maze cell coordinates {row, col}
function getCellFromEvent(evt) {
    const canvas = document.getElementById('maze-canvas');
    const rect = canvas.getBoundingClientRect();
    const x = evt.clientX - rect.left;
    const y = evt.clientY - rect.top;

    // Compute sizes matching drawMaze
    const container = canvas.parentElement;
    const cellSize = Math.min(
        (canvas.width - 40) / gameState.maze.cols,
        (canvas.height - 40) / gameState.maze.rows
    );
    const offsetX = (canvas.width - cellSize * gameState.maze.cols) / 2;
    const offsetY = (canvas.height - cellSize * gameState.maze.rows) / 2;

    const col = Math.floor((x - offsetX) / cellSize);
    const row = Math.floor((y - offsetY) / cellSize);

    if (row < 0 || col < 0 || row >= gameState.maze.rows || col >= gameState.maze.cols) return null;
    return { row, col };
}

function cellsAreAdjacent(a, b) {
    const dr = Math.abs(a.row - b.row);
    const dc = Math.abs(a.col - b.col);
    return (dr + dc) === 1;
}

function pathOpenBetween(a, b) {
    // a and b are adjacent; check walls
    const cellA = gameState.maze.grid[a.row][a.col];
    if (b.row === a.row - 1 && b.col === a.col) {
        return !cellA.walls.top;
    }
    if (b.row === a.row + 1 && b.col === a.col) {
        return !cellA.walls.bottom;
    }
    if (b.col === a.col - 1 && b.row === a.row) {
        return !cellA.walls.left;
    }
    if (b.col === a.col + 1 && b.row === a.row) {
        return !cellA.walls.right;
    }
    return false;
}

function movePlayerTo(cell) {
    if (!cell) return;
    if (!cellsAreAdjacent(gameState.playerPos, cell)) return;
    if (!pathOpenBetween(gameState.playerPos, cell)) return;

    gameState.playerPos = { row: cell.row, col: cell.col };
    gameState.moves++;
    gameState.visitedCells.add(`${cell.row},${cell.col}`);
    document.getElementById('moves').textContent = gameState.moves;
    drawMaze();

    if (cell.row === gameState.maze.end.row && cell.col === gameState.maze.end.col) {
        winGame();
    }
}

function onCanvasPointerDown(evt) {
    // ensure the canvas has focus
    const canvas = document.getElementById('maze-canvas');
    if (canvas) canvas.focus({preventScroll: true});

    const cell = getCellFromEvent(evt);
    if (!cell) return;
    // Single-step move only if adjacent and path open
    movePlayerTo(cell);
}

function onCanvasPointerMove(evt) {
    const canvas = document.getElementById('maze-canvas');
    if (!canvas || !gameState.maze) return;
    const cell = getCellFromEvent(evt);
    if (!cell) {
        canvas.style.cursor = '';
        return;
    }
    if (cellsAreAdjacent(gameState.playerPos, cell) && pathOpenBetween(gameState.playerPos, cell)) {
        canvas.style.cursor = 'pointer';
    } else {
        canvas.style.cursor = '';
    }
}

async function handleScoreSubmit(e) {
    e.preventDefault();
    
    const playerName = document.getElementById('player-name').value.trim();
    const submitBtn = document.getElementById('submit-btn');
    
    if (!playerName) {
        showError('Please enter your name');
        return;
    }
    
    // Disable button and show loading
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></span>Submitting...';
    
    try {
        const response = await fetch('/api/scores', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                playerName: playerName,
                difficulty: gameState.difficulty,
                completionTime: gameState.elapsedTime,
                moves: gameState.moves
            })
        });
        
        if (response.ok) {
            // Success - reload leaderboard and close modal
            await loadLeaderboard();
            document.getElementById('win-modal').classList.remove('active');
            document.getElementById('player-name').value = '';
            resetGame();
        } else {
            const error = await response.json();
            showError(error.error || 'Failed to submit score');
        }
    } catch (error) {
        console.error('Error submitting score:', error);
        showError('Failed to submit score. Please try again.');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Score';
    }
}

function showError(message) {
    const errorEl = document.getElementById('name-error');
    errorEl.textContent = message;
    errorEl.classList.remove('hidden');
    setTimeout(() => {
        errorEl.classList.add('hidden');
    }, 3000);
}

function playAgain() {
    document.getElementById('win-modal').classList.remove('active');
    document.getElementById('player-name').value = '';
    startNewGame();
}

function resetGame() {
    gameState.isPlaying = false;
    
    // Re-enable difficulty buttons
    document.querySelectorAll('.difficulty-btn').forEach(btn => {
        btn.disabled = false;
        btn.classList.remove('opacity-50', 'cursor-not-allowed');
    });
    
    // Hide UI elements
    document.getElementById('start-overlay').classList.remove('hidden');
    document.getElementById('stats-display').classList.add('hidden');
    document.getElementById('reset-btn').classList.add('hidden');
    document.getElementById('controls-hint').classList.add('hidden');
    document.getElementById('difficulty-badge').classList.add('hidden');
    document.getElementById('start-btn-text').textContent = 'Start Game';
    
    // Reset stats display
    document.getElementById('timer').textContent = '00:00';
    document.getElementById('moves').textContent = '0';
}

async function loadLeaderboard() {
    const container = document.getElementById('leaderboard-container');
    
    try {
        const response = await fetch('/api/leaderboard');
        const scores = await response.json();
        
        if (scores.length === 0) {
            container.innerHTML = `
                <div class="text-center py-12 space-y-2" data-testid="empty-leaderboard">
                    <svg class="w-12 h-12 mx-auto text-gray-400 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"></path>
                    </svg>
                    <p class="text-sm text-gray-600 dark:text-gray-400" data-testid="text-empty-primary">No scores yet</p>
                    <p class="text-xs text-gray-600 dark:text-gray-400" data-testid="text-empty-secondary">Be the first to complete a maze!</p>
                </div>
            `;
        } else {
            container.innerHTML = scores.map((score, index) => {
                const rankClass = index === 0 ? 'bg-yellow-500 text-yellow-950' :
                                 index === 1 ? 'bg-gray-400 text-gray-900' :
                                 index === 2 ? 'bg-amber-600 text-amber-950' :
                                 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300';
                
                const cardClass = index < 3 ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800' :
                                             'bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600';
                
                const mins = Math.floor(score.completion_time / 60);
                const secs = score.completion_time % 60;
                const timeStr = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
                
                return `
                    <div class="${cardClass} p-4 rounded-lg border transition-colors" data-testid="leaderboard-entry-${index}">
                        <div class="flex items-start justify-between gap-3">
                            <div class="flex items-center gap-3 min-w-0 flex-1">
                                <div class="${rankClass} flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">
                                    ${index + 1}
                                </div>
                                <div class="min-w-0 flex-1">
                                    <p class="font-semibold text-gray-900 dark:text-white truncate" data-testid="text-player-name-${index}">
                                        ${escapeHtml(score.player_name)}
                                    </p>
                                    <div class="flex items-center gap-2 mt-1">
                                        <span class="px-2 py-0.5 text-xs border rounded-full text-gray-600 dark:text-gray-400 border-gray-300 dark:border-gray-600">
                                            ${score.difficulty}
                                        </span>
                                        <span class="text-xs text-gray-500 dark:text-gray-400">
                                            ${score.moves} moves
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div class="flex-shrink-0 text-right">
                                <p class="font-mono font-bold text-gray-900 dark:text-white" data-testid="text-time-${index}">
                                    ${timeStr}
                                </p>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }
    } catch (error) {
        console.error('Error loading leaderboard:', error);
        container.innerHTML = `
            <div class="text-center py-12 space-y-2">
                <p class="text-sm text-red-600">Failed to load leaderboard</p>
            </div>
        `;
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
