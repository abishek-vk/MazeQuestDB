export type Difficulty = 'easy' | 'medium' | 'hard';

export interface MazeCell {
  walls: {
    top: boolean;
    right: boolean;
    bottom: boolean;
    left: boolean;
  };
  visited: boolean;
}

export interface Position {
  row: number;
  col: number;
}

export interface Maze {
  grid: MazeCell[][];
  rows: number;
  cols: number;
  start: Position;
  end: Position;
}

const DIFFICULTY_CONFIG = {
  easy: { rows: 10, cols: 10 },
  medium: { rows: 15, cols: 15 },
  hard: { rows: 20, cols: 20 },
};

export function generateMaze(difficulty: Difficulty): Maze {
  const { rows, cols } = DIFFICULTY_CONFIG[difficulty];
  
  const grid: MazeCell[][] = Array(rows).fill(null).map(() =>
    Array(cols).fill(null).map(() => ({
      walls: { top: true, right: true, bottom: true, left: true },
      visited: false,
    }))
  );

  const stack: Position[] = [];
  const start: Position = { row: 0, col: 0 };
  const end: Position = { row: rows - 1, col: cols - 1 };
  
  let current = start;
  grid[current.row][current.col].visited = true;
  stack.push(current);

  while (stack.length > 0) {
    const neighbors = getUnvisitedNeighbors(current, grid, rows, cols);
    
    if (neighbors.length > 0) {
      const next = neighbors[Math.floor(Math.random() * neighbors.length)];
      removeWallBetween(current, next, grid);
      grid[next.row][next.col].visited = true;
      stack.push(next);
      current = next;
    } else {
      current = stack.pop()!;
    }
  }

  return { grid, rows, cols, start, end };
}

function getUnvisitedNeighbors(
  pos: Position,
  grid: MazeCell[][],
  rows: number,
  cols: number
): Position[] {
  const neighbors: Position[] = [];
  const { row, col } = pos;

  if (row > 0 && !grid[row - 1][col].visited) {
    neighbors.push({ row: row - 1, col });
  }
  if (col < cols - 1 && !grid[row][col + 1].visited) {
    neighbors.push({ row, col: col + 1 });
  }
  if (row < rows - 1 && !grid[row + 1][col].visited) {
    neighbors.push({ row: row + 1, col });
  }
  if (col > 0 && !grid[row][col - 1].visited) {
    neighbors.push({ row, col: col - 1 });
  }

  return neighbors;
}

function removeWallBetween(current: Position, next: Position, grid: MazeCell[][]): void {
  const rowDiff = next.row - current.row;
  const colDiff = next.col - current.col;

  if (rowDiff === 1) {
    grid[current.row][current.col].walls.bottom = false;
    grid[next.row][next.col].walls.top = false;
  } else if (rowDiff === -1) {
    grid[current.row][current.col].walls.top = false;
    grid[next.row][next.col].walls.bottom = false;
  } else if (colDiff === 1) {
    grid[current.row][current.col].walls.right = false;
    grid[next.row][next.col].walls.left = false;
  } else if (colDiff === -1) {
    grid[current.row][current.col].walls.left = false;
    grid[next.row][next.col].walls.right = false;
  }
}
