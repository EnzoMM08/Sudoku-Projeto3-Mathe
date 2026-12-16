
import random

from sudoku.solver import SudokuSolver
from sudoku.validator import is_valid


class SudokuGenerator:

    def __init__(self, max_restarts=50):

        self.board = None
        self.solution = None
        self.max_restarts = max_restarts

    def generate_solution(self):

        board = [
            [0 for _ in range(9)]
            for _ in range(9)
        ]

        def backtrack():

            best_cell = None
            best_candidates = None

            for row in range(9):
                for col in range(9):

                    if board[row][col] != 0:
                        continue

                    candidates = [
                        number
                        for number in range(1, 10)
                        if is_valid(board, row, col, number)
                    ]

                    if best_candidates is None or len(candidates) < len(best_candidates):

                        best_cell = (row, col)
                        best_candidates = candidates

                    if len(candidates) == 0:
                        return False

            if best_cell is None:
                return True

            row, col = best_cell

            random.shuffle(best_candidates)

            for number in best_candidates:

                board[row][col] = number

                if backtrack():
                    return True

                board[row][col] = 0

            return False

        backtrack()

        return board

    def generate(self, clues):

        if not isinstance(clues, int) or not 17 <= clues <= 81:
            raise ValueError(
                "The number of clues must be between 17 and 81."
            )

        for restart in range(self.max_restarts):

            solution = self.generate_solution()

            puzzle = [row[:] for row in solution]

            positions = [
                (row, col)
                for row in range(9)
                for col in range(9)
            ]

            random.shuffle(positions)

            removed = 0
            target_removals = 81 - clues

            for row, col in positions:

                if removed >= target_removals:
                    break

                original_number = puzzle[row][col]

                puzzle[row][col] = 0

                solver = SudokuSolver(puzzle)

                solutions = solver.count_solutions(limit=2)

                if solutions == 1:
                    removed += 1

                else:
                    puzzle[row][col] = original_number

            if removed == target_removals:

                self.board = puzzle
                self.solution = solution

                return (
                    [row[:] for row in puzzle],
                    [row[:] for row in solution]
                )

        raise RuntimeError(
            f"Could not generate a unique Sudoku "
            f"with exactly {clues} clues after "
            f"{self.max_restarts} attempts. "
            "Try a higher clue count or increase max_restarts."
        )
