
import time

from sudoku.generator import SudokuGenerator
from sudoku.solver import SudokuSolver
from sudoku.validator import validate_board
from sudoku.graph import GRAPH


# Generate Sudoku
generator = SudokuGenerator()

board, original_solution = generator.generate(30)

print("\nGENERATED SUDOKU:\n")

for row in board:
    print(row)


# Count clues
clues = sum(
    number != 0
    for row in board
    for number in row
)

print("\nClues:", clues)


# Validate graph
print("Vertices:", len(GRAPH))
print("Neighbors per vertex:", len(GRAPH[(0, 0)]))


# Solve Sudoku
solver = SudokuSolver(board)

start = time.perf_counter()

success = solver.solve()

elapsed = time.perf_counter() - start

print("\nSOLVING RESULTS:\n")

print("Solved:", success)
print("Attempts:", solver.attempts)
print(f"Execution time: {elapsed:.6f} seconds")

print("\nSOLVED BOARD:\n")

for row in solver.board:
    print(row)


# Validate result
print("\nVALID BOARD:", validate_board(solver.board))

print(
    "SOLUTION MATCH:",
    solver.board == original_solution
)
