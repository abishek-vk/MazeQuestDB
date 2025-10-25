import { useState, useEffect, useRef, useCallback } from 'react';
import type { Position, Difficulty, Maze } from '@/lib/mazeGenerator';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Trophy, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';

interface MazeGameProps {
  maze: Maze | null;
  difficulty: Difficulty;
  gameState: 'setup' | 'playing' | 'paused' | 'won';
  onMove: () => void;
  onWin: () => void;
}

export function MazeGame({ maze, difficulty, gameState, onMove, onWin }: MazeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playerPos, setPlayerPos] = useState<Position>(maze?.start || { row: 0, col: 0 });
  const [visitedCells, setVisitedCells] = useState<Set<string>>(new Set());

  // Reset game state when maze changes
  useEffect(() => {
    if (maze) {
      setPlayerPos(maze.start);
      setVisitedCells(new Set([`${maze.start.row},${maze.start.col}`]));
    }
  }, [maze]);

  const movePlayer = useCallback((newPos: Position) => {
    setPlayerPos(newPos);
    setVisitedCells(prev => new Set(prev).add(`${newPos.row},${newPos.col}`));
    onMove();

    if (maze && newPos.row === maze.end.row && newPos.col === maze.end.col) {
      onWin();
    }
  }, [maze, onMove, onWin]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!maze || gameState !== 'playing') return;

    // Prevent default browser behavior for arrow keys
    if (e.key.startsWith('Arrow')) {
      e.preventDefault();
    }

    const { row, col } = playerPos;
    const cell = maze.grid[row][col];
    let newPos: Position | null = null;

    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        if (!cell.walls.top) newPos = { row: row - 1, col };
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        if (!cell.walls.bottom) newPos = { row: row + 1, col };
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        if (!cell.walls.left) newPos = { row, col: col - 1 };
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        if (!cell.walls.right) newPos = { row, col: col + 1 };
        break;
    }

    if (newPos) {
      movePlayer(newPos);
    }
  }, [maze, gameState, playerPos, movePlayer]);

  // Draw maze
  useEffect(() => {
    if (!maze || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = Math.min(
      (canvas.width - 40) / maze.cols,
      (canvas.height - 40) / maze.rows
    );
    
    const offsetX = (canvas.width - cellSize * maze.cols) / 2;
    const offsetY = (canvas.height - cellSize * maze.rows) / 2;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const isDark = document.documentElement.classList.contains('dark');
    const wallColor = isDark ? 'hsl(220, 88%, 58%)' : 'hsl(220, 88%, 52%)';
    const pathColor = isDark ? 'hsl(210, 6%, 14%)' : 'hsl(210, 4%, 96%)';
    const visitedColor = isDark ? 'hsl(220, 88%, 25%)' : 'hsl(220, 88%, 92%)';
    const playerColor = isDark ? 'hsl(220, 88%, 58%)' : 'hsl(220, 88%, 52%)';
    const startColor = isDark ? 'hsl(160, 70%, 58%)' : 'hsl(160, 70%, 48%)';
    const endColor = isDark ? 'hsl(0, 84%, 62%)' : 'hsl(0, 84%, 48%)';

    // Draw cells and walls
    for (let row = 0; row < maze.rows; row++) {
      for (let col = 0; col < maze.cols; col++) {
        const x = offsetX + col * cellSize;
        const y = offsetY + row * cellSize;
        const cell = maze.grid[row][col];
        
        const isVisited = visitedCells.has(`${row},${col}`);
        ctx.fillStyle = isVisited ? visitedColor : pathColor;
        ctx.fillRect(x, y, cellSize, cellSize);

        if (row === maze.start.row && col === maze.start.col) {
          ctx.fillStyle = startColor;
          ctx.beginPath();
          ctx.arc(x + cellSize / 2, y + cellSize / 2, cellSize * 0.3, 0, Math.PI * 2);
          ctx.fill();
        }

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
    const playerX = offsetX + playerPos.col * cellSize;
    const playerY = offsetY + playerPos.row * cellSize;
    ctx.fillStyle = playerColor;
    ctx.shadowColor = playerColor;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(playerX + cellSize / 2, playerY + cellSize / 2, cellSize * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }, [maze, playerPos, visitedCells]);

  // Auto-focus the canvas when the game starts
  useEffect(() => {
    if (gameState === 'playing' && canvasRef.current) {
      canvasRef.current.focus();
    }
  }, [gameState]);

  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">Maze</h3>
          {gameState !== 'setup' && (
            <Badge variant="outline" className="text-sm">
              {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
            </Badge>
          )}
        </div>
        
        <div className="relative bg-muted/30 rounded-lg overflow-hidden" style={{ aspectRatio: '1' }}>
          <canvas
            ref={canvasRef}
            width={600}
            height={600}
            className="w-full h-full focus:outline-none"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onMouseDown={() => canvasRef.current?.focus()}
            data-testid="maze-canvas"
          />
          {gameState === 'setup' && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm">
              <div className="text-center space-y-3">
                <Trophy className="w-16 h-16 mx-auto text-muted-foreground" />
                <p className="text-lg font-medium text-foreground">Start a new game to begin</p>
                <p className="text-sm text-muted-foreground">Select difficulty and click Start Game</p>
              </div>
            </div>
          )}
        </div>

        {gameState === 'playing' && (
          <Card className="bg-muted/50 p-4">
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <span>Use arrow keys to move:</span>
              <div className="flex gap-1 ml-2">
                <div className="w-7 h-7 rounded bg-background border flex items-center justify-center">
                  <ArrowUp className="w-4 h-4" />
                </div>
                <div className="w-7 h-7 rounded bg-background border flex items-center justify-center">
                  <ArrowDown className="w-4 h-4" />
                </div>
                <div className="w-7 h-7 rounded bg-background border flex items-center justify-center">
                  <ArrowLeft className="w-4 h-4" />
                </div>
                <div className="w-7 h-7 rounded bg-background border flex items-center justify-center">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </Card>
  );
}