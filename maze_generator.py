import random

DIFFICULTY_CONFIG = {
    'easy': {'rows': 10, 'cols': 10},
    'medium': {'rows': 15, 'cols': 15},
    'hard': {'rows': 20, 'cols': 20}
}

def generate_maze(difficulty='medium'):
    """
    Generate a maze using recursive backtracking algorithm
    Returns a dictionary with maze grid, dimensions, and start/end positions
    """
    if difficulty not in DIFFICULTY_CONFIG:
        raise ValueError(f"Invalid difficulty: {difficulty}")
    
    config = DIFFICULTY_CONFIG[difficulty]
    rows = config['rows']
    cols = config['cols']
    
    # Initialize grid with all walls
    grid = []
    for row in range(rows):
        grid_row = []
        for col in range(cols):
            grid_row.append({
                'walls': {'top': True, 'right': True, 'bottom': True, 'left': True},
                'visited': False
            })
        grid.append(grid_row)
    
    # Recursive backtracking algorithm
    stack = []
    start = {'row': 0, 'col': 0}
    end = {'row': rows - 1, 'col': cols - 1}
    current = start.copy()
    
    grid[current['row']][current['col']]['visited'] = True
    stack.append(current)
    
    while stack:
        neighbors = get_unvisited_neighbors(current, grid, rows, cols)
        
        if neighbors:
            next_cell = random.choice(neighbors)
            remove_wall_between(current, next_cell, grid)
            grid[next_cell['row']][next_cell['col']]['visited'] = True
            stack.append(next_cell)
            current = next_cell
        else:
            current = stack.pop()
    
    # Reset visited flags for gameplay
    for row in range(rows):
        for col in range(cols):
            grid[row][col]['visited'] = False
    
    return {
        'grid': grid,
        'rows': rows,
        'cols': cols,
        'start': start,
        'end': end
    }

def get_unvisited_neighbors(pos, grid, rows, cols):
    """Get list of unvisited neighboring cells"""
    neighbors = []
    row, col = pos['row'], pos['col']
    
    # Top
    if row > 0 and not grid[row - 1][col]['visited']:
        neighbors.append({'row': row - 1, 'col': col})
    
    # Right
    if col < cols - 1 and not grid[row][col + 1]['visited']:
        neighbors.append({'row': row, 'col': col + 1})
    
    # Bottom
    if row < rows - 1 and not grid[row + 1][col]['visited']:
        neighbors.append({'row': row + 1, 'col': col})
    
    # Left
    if col > 0 and not grid[row][col - 1]['visited']:
        neighbors.append({'row': row, 'col': col - 1})
    
    return neighbors

def remove_wall_between(current, next_cell, grid):
    """Remove walls between two adjacent cells"""
    row_diff = next_cell['row'] - current['row']
    col_diff = next_cell['col'] - current['col']
    
    if row_diff == 1:  # Moving down
        grid[current['row']][current['col']]['walls']['bottom'] = False
        grid[next_cell['row']][next_cell['col']]['walls']['top'] = False
    elif row_diff == -1:  # Moving up
        grid[current['row']][current['col']]['walls']['top'] = False
        grid[next_cell['row']][next_cell['col']]['walls']['bottom'] = False
    elif col_diff == 1:  # Moving right
        grid[current['row']][current['col']]['walls']['right'] = False
        grid[next_cell['row']][next_cell['col']]['walls']['left'] = False
    elif col_diff == -1:  # Moving left
        grid[current['row']][current['col']]['walls']['left'] = False
        grid[next_cell['row']][next_cell['col']]['walls']['right'] = False
