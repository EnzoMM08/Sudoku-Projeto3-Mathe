
SIZE = 9


def is_valid(board, row, col, number):
    """
    Checks whether a number can be placed
    in a specific cell.
    """

    # Check row
    for c in range(SIZE):
        if board[row][c] == number:
            return False

    # Check column
    for r in range(SIZE):
        if board[r][col] == number:
            return False

    # Check 3x3 box
    box_row = (row // 3) * 3
    box_col = (col // 3) * 3

    for r in range(box_row, box_row + 3):
        for c in range(box_col, box_col + 3):

            if board[r][c] == number:
                return False

    return True


def validate_board(board):
    """
    Checks whether the entire board
    respects Sudoku rules.
    """

    if len(board) != SIZE:
        return False

    if any(len(row) != SIZE for row in board):
        return False

    for row in range(SIZE):
        for col in range(SIZE):

            number = board[row][col]

            if not isinstance(number, int) or not 0 <= number <= 9:
                return False

            if number != 0:

                board[row][col] = 0

                valid = is_valid(
                    board,
                    row,
                    col,
                    number
                )

                board[row][col] = number

                if not valid:
                    return False

    return True
