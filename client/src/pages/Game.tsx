import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Trophy, Clock, Footprints, Play, RotateCcw, Loader2 } from 'lucide-react';
import { generateMaze, type Maze, type Difficulty } from '@/lib/mazeGenerator';
import { type Score, insertScoreSchema } from '@shared/schema';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { MazeGame } from '@/components/MazeGame';

type GameState = 'setup' | 'playing' | 'paused' | 'won';

export default function Game() {
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [gameState, setGameState] = useState<GameState>('setup');
  const [maze, setMaze] = useState<Maze | null>(null);
  const [playerPos, setPlayerPos] = useState<Position>({ row: 0, col: 0 });
  const [visitedCells, setVisitedCells] = useState<Set<string>>(new Set());
  const [elapsedTime, setElapsedTime] = useState(0);
  const [moves, setMoves] = useState(0);
  const [showWinModal, setShowWinModal] = useState(false);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timerRef = useRef<number | null>(null);
  const { toast } = useToast();

  const scoreFormSchema = insertScoreSchema.pick({ playerName: true });
  type ScoreFormData = z.infer<typeof scoreFormSchema>;

  const form = useForm<ScoreFormData>({
    resolver: zodResolver(scoreFormSchema),
    defaultValues: {
      playerName: '',
    },
  });

  const { data: leaderboard = [], isLoading: isLoadingLeaderboard } = useQuery<Score[]>({
    queryKey: ['/api/leaderboard'],
  });

  const submitScoreMutation = useMutation({
    mutationFn: async (data: { playerName: string; difficulty: string; completionTime: number; moves: number }) => {
      return await apiRequest('POST', '/api/scores', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/leaderboard'] });
      toast({
        title: 'Score submitted!',
        description: 'Your score has been added to the leaderboard.',
      });
      setShowWinModal(false);
      form.reset();
      setGameState('setup');
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to submit score. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const startNewGame = useCallback(() => {
    const newMaze = generateMaze(difficulty);
    setMaze(newMaze);
    setPlayerPos(newMaze.start);
    setVisitedCells(new Set([`${newMaze.start.row},${newMaze.start.col}`]));
    setElapsedTime(0);
    setMoves(0);
    setGameState('playing');
  }, [difficulty]);

  useEffect(() => {
    if (gameState === 'playing') {
      timerRef.current = window.setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [gameState]);

    useEffect(() => {
      if (!maze) return;
      
      const handleKeyDown = (e: KeyboardEvent) => {
        if (gameState !== 'playing') return;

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
          default:
            return;
        }      if (newPos) {
        e.preventDefault();
        setPlayerPos(newPos);
        setMoves(prev => prev + 1);
        setVisitedCells(prev => new Set(prev).add(`${newPos.row},${newPos.col}`));
        
        if (newPos.row === maze.end.row && newPos.col === maze.end.col) {
          setGameState('won');
          setShowWinModal(true);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, playerPos, maze]);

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

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmitScore = (data: ScoreFormData) => {
    submitScoreMutation.mutate({
      playerName: data.playerName,
      difficulty,
      completionTime: elapsedTime,
      moves,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50" data-testid="header-main">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center" data-testid="logo-icon">
              <Trophy className="w-6 h-6 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold text-foreground" data-testid="text-app-title">Maze Master</h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6" data-testid="card-controls">
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold text-foreground mb-1" data-testid="text-difficulty-title">Select Difficulty</h2>
                    <p className="text-sm text-muted-foreground" data-testid="text-difficulty-subtitle">Choose your challenge level</p>
                  </div>
                  
                  {gameState === 'playing' && (
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2" data-testid="timer-display">
                        <Clock className="w-5 h-5 text-muted-foreground" />
                        <span className="text-xl font-mono font-bold text-foreground">{formatTime(elapsedTime)}</span>
                      </div>
                      <div className="flex items-center gap-2" data-testid="moves-display">
                        <Footprints className="w-5 h-5 text-muted-foreground" />
                        <span className="text-xl font-mono font-bold text-foreground">{moves}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-3">
                  <Button
                    data-testid="button-difficulty-easy"
                    variant={difficulty === 'easy' ? 'default' : 'outline'}
                    onClick={() => setDifficulty('easy')}
                    disabled={gameState === 'playing'}
                    className="px-8 py-6 text-base font-medium uppercase tracking-wide"
                  >
                    Easy
                    <span className="ml-2 text-xs opacity-70">10×10</span>
                  </Button>
                  <Button
                    data-testid="button-difficulty-medium"
                    variant={difficulty === 'medium' ? 'default' : 'outline'}
                    onClick={() => setDifficulty('medium')}
                    disabled={gameState === 'playing'}
                    className="px-8 py-6 text-base font-medium uppercase tracking-wide"
                  >
                    Medium
                    <span className="ml-2 text-xs opacity-70">15×15</span>
                  </Button>
                  <Button
                    data-testid="button-difficulty-hard"
                    variant={difficulty === 'hard' ? 'default' : 'outline'}
                    onClick={() => setDifficulty('hard')}
                    disabled={gameState === 'playing'}
                    className="px-8 py-6 text-base font-medium uppercase tracking-wide"
                  >
                    Hard
                    <span className="ml-2 text-xs opacity-70">20×20</span>
                  </Button>
                </div>

                <div className="flex gap-3">
                  <Button
                    data-testid="button-new-game"
                    onClick={startNewGame}
                    className="flex-1 py-6 text-base font-medium"
                    size="lg"
                  >
                    <Play className="w-5 h-5 mr-2" />
                    {gameState === 'setup' ? 'Start Game' : 'New Game'}
                  </Button>
                  {gameState === 'playing' && (
                    <Button
                      data-testid="button-reset"
                      variant="outline"
                      onClick={startNewGame}
                      className="py-6"
                      size="lg"
                    >
                      <RotateCcw className="w-5 h-5" />
                    </Button>
                  )}
                </div>
              </div>
            </Card>

            <Card className="p-6" data-testid="card-maze">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-foreground" data-testid="text-maze-title">Maze</h3>
                  {gameState !== 'setup' && (
                    <Badge variant="outline" className="text-sm" data-testid="badge-current-difficulty">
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
                    data-testid="maze-canvas"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (gameState !== 'playing' || !maze) return;
                      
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
                        setPlayerPos(newPos);
                        setMoves(prev => prev + 1);
                        setVisitedCells(prev => new Set(prev).add(`${newPos!.row},${newPos!.col}`));
                        
                        if (newPos.row === maze.end.row && newPos.col === maze.end.col) {
                          setGameState('won');
                          setShowWinModal(true);
                        }
                      }
                    }}
                    onMouseDown={() => canvasRef.current?.focus()}
                    onClick={() => canvasRef.current?.focus()}
                  />
                  {gameState === 'setup' && (
                    <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm" data-testid="overlay-start">
                      <div className="text-center space-y-3">
                        <Trophy className="w-16 h-16 mx-auto text-muted-foreground" />
                        <p className="text-lg font-medium text-foreground" data-testid="text-start-prompt">Start a new game to begin</p>
                        <p className="text-sm text-muted-foreground" data-testid="text-start-hint">Select difficulty and click Start Game</p>
                      </div>
                    </div>
                  )}
                </div>

                {gameState === 'playing' && (
                  <Card className="bg-muted/50 p-4" data-testid="card-controls-hint">
                    <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                      <span data-testid="text-controls-label">Use arrow keys to move:</span>
                      <div className="flex gap-1 ml-2" data-testid="container-arrow-keys">
                        <div className="w-7 h-7 rounded bg-background border flex items-center justify-center" data-testid="key-up">
                          <ArrowUp className="w-4 h-4" />
                        </div>
                        <div className="w-7 h-7 rounded bg-background border flex items-center justify-center" data-testid="key-down">
                          <ArrowDown className="w-4 h-4" />
                        </div>
                        <div className="w-7 h-7 rounded bg-background border flex items-center justify-center" data-testid="key-left">
                          <ArrowLeft className="w-4 h-4" />
                        </div>
                        <div className="w-7 h-7 rounded bg-background border flex items-center justify-center" data-testid="key-right">
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>
                    </div>
                  </Card>
                )}
              </div>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-24" data-testid="card-leaderboard">
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <Trophy className="w-6 h-6 text-primary" data-testid="icon-leaderboard" />
                  <h2 className="text-xl font-semibold text-foreground" data-testid="text-leaderboard-title">Leaderboard</h2>
                </div>

                <div className="space-y-3 max-h-[600px] overflow-y-auto" data-testid="container-leaderboard-entries">
                  {isLoadingLeaderboard ? (
                    <div className="text-center py-12 space-y-2" data-testid="loading-leaderboard">
                      <Loader2 className="w-12 h-12 mx-auto text-muted-foreground animate-spin" />
                      <p className="text-sm text-muted-foreground" data-testid="text-loading">Loading leaderboard...</p>
                    </div>
                  ) : leaderboard.length === 0 ? (
                    <div className="text-center py-12 space-y-2" data-testid="empty-leaderboard">
                      <Trophy className="w-12 h-12 mx-auto text-muted-foreground opacity-50" />
                      <p className="text-sm text-muted-foreground" data-testid="text-empty-primary">No scores yet</p>
                      <p className="text-xs text-muted-foreground" data-testid="text-empty-secondary">Be the first to complete a maze!</p>
                    </div>
                  ) : (
                    leaderboard.map((score, index) => (
                      <div
                        key={score.id}
                        data-testid={`leaderboard-entry-${index}`}
                        className={`p-4 rounded-lg border transition-colors ${
                          index < 3
                            ? 'bg-primary/5 border-primary/20'
                            : 'bg-card hover-elevate'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                              index === 0 ? 'bg-yellow-500 text-yellow-950' :
                              index === 1 ? 'bg-gray-400 text-gray-900' :
                              index === 2 ? 'bg-amber-600 text-amber-950' :
                              'bg-muted text-muted-foreground'
                            }`}>
                              {index + 1}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-foreground truncate" data-testid={`text-player-name-${index}`}>
                                {score.playerName}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="outline" className="text-xs">
                                  {score.difficulty}
                                </Badge>
                                <span className="text-xs text-muted-foreground">
                                  {score.moves} moves
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex-shrink-0 text-right">
                            <p className="font-mono font-bold text-foreground" data-testid={`text-time-${index}`}>
                              {formatTime(score.completionTime)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>

      <Dialog open={showWinModal} onOpenChange={(open) => {
        setShowWinModal(open);
        if (!open) form.reset();
      }}>
        <DialogContent data-testid="modal-win" className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl" data-testid="text-win-title">Congratulations!</DialogTitle>
            <DialogDescription className="text-base pt-2" data-testid="text-win-description">
              You completed the maze in <span className="font-mono font-bold text-foreground" data-testid="text-win-time">{formatTime(elapsedTime)}</span> with <span className="font-bold text-foreground" data-testid="text-win-moves">{moves}</span> moves!
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmitScore)} className="space-y-4 pt-4">
              <FormField
                control={form.control}
                name="playerName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Enter your name for the leaderboard</FormLabel>
                    <FormControl>
                      <Input
                        data-testid="input-player-name"
                        placeholder="Your name"
                        className="text-base"
                        autoFocus
                        {...field}
                      />
                    </FormControl>
                    <FormMessage data-testid="error-player-name" />
                  </FormItem>
                )}
              />
              <div className="flex gap-3">
                <Button
                  type="submit"
                  data-testid="button-submit-score"
                  disabled={submitScoreMutation.isPending}
                  className="flex-1"
                >
                  {submitScoreMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    'Submit Score'
                  )}
                </Button>
                <Button
                  type="button"
                  data-testid="button-play-again"
                  variant="outline"
                  onClick={() => {
                    setShowWinModal(false);
                    form.reset();
                    startNewGame();
                  }}
                  disabled={submitScoreMutation.isPending}
                >
                  Play Again
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
