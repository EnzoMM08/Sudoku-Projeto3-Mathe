
import time

from sudoku.generator import SudokuGenerator
from sudoku.solver import SudokuSolver
from sudoku.validator import validate_board


CLUES = 30

generator = SudokuGenerator(max_restarts=50)

print("GENERATING SUDOKU...")

start_generation = time.perf_counter()

try:

    board, original_solution = generator.generate(CLUES)

except RuntimeError as error:

    print("\nGENERATION FAILED:")
    print(error)

    raise SystemExit

generation_time = time.perf_counter() - start_generation


# Count clues
clues = sum(
    number != 0
    for row in board
    for number in row
)


# Count solutions
solver = SudokuSolver(board)

start_solving = time.perf_counter()

solutions = solver.count_solutions(limit=2)

solving_time = time.perf_counter() - start_solving


# Solve normally
solver = SudokuSolver(board)

success = solver.solve()


print("\nGENERATED SUDOKU:\n")

for row in board:
    print(row)


print("\nRESULTS:\n")

print("Requested clues:", CLUES)
print("Actual clues:", clues)

print("Solutions found:", solutions)

print("Generation time:", f"{generation_time:.6f}s")
print("Uniqueness verification:", f"{solving_time:.6f}s")

print("Solved:", success)

print("Valid solution:", validate_board(solver.board))

print(
    "Matches original solution:",
    solver.board == original_solution
)

print("\nFINAL STATUS:")

if clues == CLUES and solutions == 1 and success:

    print("SUCCESS: Unique and valid Sudoku generated!")

else:

    print("ERROR: Sudoku requirements not satisfied.")
