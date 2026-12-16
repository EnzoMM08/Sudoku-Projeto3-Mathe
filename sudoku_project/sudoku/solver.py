
from sudoku.graph import GRAPH


class SudokuSolver:

    def __init__(self, board):

        self.board = [row[:] for row in board]

        self.attempts = 0
        self.solved = False

    def get_available_colors(self, vertex):

        row, col = vertex

        used_colors = set()

        for neighbor in GRAPH[vertex]:

            r, c = neighbor

            number = self.board[r][c]

            if number != 0:
                used_colors.add(number)

        return [
            color
            for color in range(1, 10)
            if color not in used_colors
        ]

    def select_vertex_mrv(self):

        best_vertex = None
        best_colors = None

        minimum = 10

        for row in range(9):
            for col in range(9):

                if self.board[row][col] != 0:
                    continue

                vertex = (row, col)

                colors = self.get_available_colors(vertex)

                if len(colors) < minimum:

                    minimum = len(colors)

                    best_vertex = vertex
                    best_colors = colors

                if minimum == 0:
                    return best_vertex, best_colors

        return best_vertex, best_colors

    def solve(self):

        vertex, colors = self.select_vertex_mrv()

        if vertex is None:
            self.solved = True
            return True

        if not colors:
            return False

        row, col = vertex

        for color in colors:

            self.attempts += 1

            self.board[row][col] = color

            if self.solve():
                return True

            self.board[row][col] = 0

        return False

    def count_solutions(self, limit=2):

        count = 0

        def backtrack():

            nonlocal count

            if count >= limit:
                return

            vertex, colors = self.select_vertex_mrv()

            if vertex is None:
                count += 1
                return

            if not colors:
                return

            row, col = vertex

            for color in colors:

                if count >= limit:
                    break

                self.attempts += 1

                self.board[row][col] = color

                backtrack()

                self.board[row][col] = 0

        backtrack()

        return count
