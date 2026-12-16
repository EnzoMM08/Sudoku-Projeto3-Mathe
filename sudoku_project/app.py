
import time

from flask import Flask, render_template, request, jsonify

from sudoku.generator import SudokuGenerator
from sudoku.solver import SudokuSolver
from sudoku.validator import validate_board


app = Flask(__name__)


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/gerar", methods=["POST"])
def generate_sudoku():
    data = request.get_json(silent=True) or {}

    try:
        clues = data.get("pistas", 30)

        if isinstance(clues, bool) or not isinstance(clues, int):
            return jsonify({
                "erro": "A quantidade de pistas deve ser um número inteiro."
            }), 400

        if not 17 <= clues <= 81:
            return jsonify({
                "erro": "A quantidade de pistas deve estar entre 17 e 81."
            }), 400

        generator = SudokuGenerator()

        start = time.perf_counter()

        board, solution = generator.generate(clues)

        elapsed = time.perf_counter() - start

        return jsonify({
            "sucesso": True,
            "tabuleiro": board,
            "solucao": solution,
            "pistas": clues,
            "tempo_geracao": elapsed
        })

    except RuntimeError as error:
        return jsonify({"erro": str(error)}), 500

    except Exception:
        app.logger.exception("Erro ao gerar Sudoku.")

        return jsonify({
            "erro": "Ocorreu um erro inesperado ao gerar o Sudoku."
        }), 500


@app.route("/api/resolver", methods=["POST"])
def solve_sudoku():
    data = request.get_json(silent=True) or {}

    board = data.get("tabuleiro")

    if not isinstance(board, list):
        return jsonify({"erro": "Tabuleiro inválido."}), 400

    if not validate_board(board):
        return jsonify({
            "erro": "O tabuleiro possui valores inválidos ou conflitos."
        }), 400

    solver = SudokuSolver(board)

    start = time.perf_counter()

    success = solver.solve()

    elapsed = time.perf_counter() - start

    if not success:
        return jsonify({
            "erro": "Não foi possível encontrar uma solução."
        }), 400

    return jsonify({
        "sucesso": True,
        "tabuleiro": solver.board,
        "tentativas": solver.attempts,
        "tempo_execucao": elapsed,
        "valido": validate_board(solver.board)
    })


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False
    )
