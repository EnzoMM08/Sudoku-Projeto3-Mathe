
SIZE = 9
BOX_SIZE = 3


def get_neighbors(row, col):
    """
    Returns all vertices adjacent to a given cell.

    Two cells are adjacent if they share:
    - The same row
    - The same column
    - The same 3x3 box
    """

    neighbors = set()

    # Same row
    for c in range(SIZE):
        if c != col:
            neighbors.add((row, c))

    # Same column
    for r in range(SIZE):
        if r != row:
            neighbors.add((r, col))

    # Same 3x3 box
    box_row = (row // BOX_SIZE) * BOX_SIZE
    box_col = (col // BOX_SIZE) * BOX_SIZE

    for r in range(box_row, box_row + BOX_SIZE):
        for c in range(box_col, box_col + BOX_SIZE):

            if (r, c) != (row, col):
                neighbors.add((r, c))

    return neighbors


def build_graph():
    """
    Creates the Sudoku graph.

    Returns a dictionary where:
    - Keys are vertices (cells).
    - Values are sets of adjacent vertices.
    """

    graph = {}

    for row in range(SIZE):
        for col in range(SIZE):

            vertex = (row, col)

            graph[vertex] = get_neighbors(row, col)

    return graph


GRAPH = build_graph()
