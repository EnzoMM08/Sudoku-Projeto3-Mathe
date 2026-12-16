
const boardElement = document.getElementById("sudoku-board");

const clueRange = document.getElementById("clue-range");
const clueValue = document.getElementById("clue-value");

const generateButton = document.getElementById("generate-button");
const solveButton = document.getElementById("solve-button");

const automaticModeButton = document.getElementById("automatic-mode-button");
const manualModeButton = document.getElementById("manual-mode-button");
const modeDescription = document.getElementById("mode-description");

const manualControls = document.getElementById("manual-controls");
const checkButton = document.getElementById("check-button");
const clearButton = document.getElementById("clear-button");

const boardDescription = document.getElementById("board-description");
const messageElement = document.getElementById("message");

const statClues = document.getElementById("stat-clues");
const statAttempts = document.getElementById("stat-attempts");
const statTime = document.getElementById("stat-time");
const statValid = document.getElementById("stat-valid");

const timerDisplay = document.getElementById("timer-display");
const livesDisplay = document.getElementById("lives-display");
const recordDisplay = document.getElementById("record-display");

const gameOverlay = document.getElementById("game-overlay");
const resultIcon = document.getElementById("result-icon");
const resultTag = document.getElementById("result-tag");
const resultTitle = document.getElementById("result-title");
const resultDescription = document.getElementById("result-description");
const resultTime = document.getElementById("result-time");
const resultTimeContainer = document.getElementById("result-time-container");
const resultRecord = document.getElementById("result-record");
const restartButton = document.getElementById("restart-button");


// ==========================================
// GAME STATE
// ==========================================

let currentBoard = null;
let originalBoard = null;
let solutionBoard = null;
let playerEntries = null;

let solved = false;
let currentMode = "automatic";
let selectedCell = null;

const MAX_LIVES = 3;
let lives = MAX_LIVES;

let elapsedSeconds = 0;
let timerInterval = null;
let timerStartedAt = null;

const RECORD_KEY = "sudokuBestTime";


// ==========================================
// MESSAGES
// ==========================================

function showMessage(message, type = "") {

    messageElement.textContent = message;
    messageElement.className = "message";

    if (type) {
        messageElement.classList.add(type);
    }

}


// ==========================================
// TIME
// ==========================================

function formatTime(seconds) {

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return (
        String(minutes).padStart(2, "0") +
        ":" +
        String(remainingSeconds).padStart(2, "0")
    );

}


function updateTimerDisplay() {

    timerDisplay.textContent = formatTime(elapsedSeconds);

}


function startTimer() {

    if (timerInterval !== null || solved) {
        return;
    }

    timerStartedAt = Date.now();

    timerInterval = setInterval(() => {

        elapsedSeconds = Math.floor(
            (Date.now() - timerStartedAt) / 1000
        );

        updateTimerDisplay();

    }, 250);

}


function stopTimer() {

    if (timerInterval !== null) {

        clearInterval(timerInterval);
        timerInterval = null;

    }

    if (timerStartedAt !== null) {

        elapsedSeconds = Math.floor(
            (Date.now() - timerStartedAt) / 1000
        );

    }

    updateTimerDisplay();

}


function resetTimer() {

    if (timerInterval !== null) {
        clearInterval(timerInterval);
    }

    timerInterval = null;
    timerStartedAt = null;
    elapsedSeconds = 0;

    updateTimerDisplay();

}


// ==========================================
// RECORD
// ==========================================

function getRecord() {

    try {

        const storedRecord = localStorage.getItem(RECORD_KEY);

        if (storedRecord === null) {
            return null;
        }

        const record = Number(storedRecord);

        return Number.isFinite(record) && record >= 0
            ? record
            : null;

    } catch (error) {

        return null;

    }

}


function updateRecordDisplay() {

    const record = getRecord();

    recordDisplay.textContent =
        record === null ? "--:--" : formatTime(record);

}


function saveRecordIfBetter() {

    const previousRecord = getRecord();

    if (
        previousRecord === null ||
        elapsedSeconds < previousRecord
    ) {

        try {

            localStorage.setItem(
                RECORD_KEY,
                String(elapsedSeconds)
            );

        } catch (error) {

            console.warn("Não foi possível salvar o recorde.");

        }

        updateRecordDisplay();

        return true;

    }

    return false;

}


// ==========================================
// LIVES
// ==========================================

function updateLivesDisplay() {

    livesDisplay.textContent =
        "♥ ".repeat(lives) + "♡ ".repeat(MAX_LIVES - lives);

    livesDisplay.classList.toggle("low-lives", lives === 1);

}


function loseLife() {

    lives--;

    updateLivesDisplay();

    if (lives <= 0) {

        finishDefeat();

    } else {

        showMessage(
            `Número incorreto! Você perdeu uma vida. Restam ${lives} vida(s).`,
            "error"
        );

    }

}


// ==========================================
// OVERLAY
// ==========================================

function showResultOverlay(type) {

    gameOverlay.hidden = false;

    gameOverlay.classList.remove("victory", "defeat");
    gameOverlay.classList.add(type);

}


function finishVictory() {

    if (solved) {
        return;
    }

    solved = true;

    stopTimer();

    selectedCell = null;

    const isNewRecord = saveRecordIfBetter();

    renderBoard(currentBoard);

    statValid.textContent = "Válido";
    statTime.textContent = formatTime(elapsedSeconds);

    boardDescription.textContent =
        "Sudoku concluído · Vitória!";

    resultIcon.textContent = "★";
    resultTag.textContent = "PARTIDA CONCLUÍDA";
    resultTitle.textContent = "Vitória!";
    resultDescription.textContent =
        "Parabéns! Você completou o Sudoku corretamente.";

    resultTime.textContent = formatTime(elapsedSeconds);
    resultTimeContainer.hidden = false;

    if (isNewRecord) {

        resultRecord.textContent =
            "Novo recorde! Você estabeleceu seu melhor tempo.";

    } else {

        resultRecord.textContent =
            `Seu recorde continua sendo ${formatTime(getRecord())}.`;

    }

    restartButton.textContent = "Jogar novamente";

    showResultOverlay("victory");

    showMessage(
        "Parabéns! Você venceu o Sudoku!",
        "success"
    );

    updateManualButtons();

    solveButton.disabled = true;

}


function finishDefeat() {

    if (solved) {
        return;
    }

    solved = true;

    stopTimer();

    selectedCell = null;

    renderBoard(currentBoard);

    statValid.textContent = "Derrota";
    statTime.textContent = formatTime(elapsedSeconds);

    boardDescription.textContent =
        "Sudoku encerrado · Vidas esgotadas";

    resultIcon.textContent = "×";
    resultTag.textContent = "FIM DE JOGO";
    resultTitle.textContent = "Você perdeu!";
    resultDescription.textContent =
        "Suas três vidas foram esgotadas. Não desista, tente novamente!";

    resultTimeContainer.hidden = true;
    resultRecord.textContent = "";

    restartButton.textContent = "Tentar novamente";

    showResultOverlay("defeat");

    showMessage(
        "Você perdeu todas as vidas. Inicie uma nova partida para tentar novamente.",
        "error"
    );

    updateManualButtons();

    solveButton.disabled = true;

}


// ==========================================
// BUTTON LOADING
// ==========================================

function setLoading(button, loading) {

    button.classList.toggle("loading", loading);
    button.disabled = loading;

}


// ==========================================
// MODE SELECTION
// ==========================================

function setMode(mode) {

    currentMode = mode;

    automaticModeButton.classList.toggle(
        "active",
        mode === "automatic"
    );

    manualModeButton.classList.toggle(
        "active",
        mode === "manual"
    );

    solveButton.hidden = mode === "manual";
    manualControls.hidden = mode !== "manual";

    if (mode === "automatic") {

        modeDescription.textContent =
            "O algoritmo de coloração de grafos encontrará uma solução para o tabuleiro.";

        selectedCell = null;

    } else {

        modeDescription.textContent =
            "Preencha as células vazias e complete o Sudoku por conta própria.";

    }

    if (currentBoard !== null) {
        renderBoard(currentBoard);
    }

    updateManualButtons();

}


// ==========================================
// BUTTON STATES
// ==========================================

function updateManualButtons() {

    const hasBoard = currentBoard !== null;

    checkButton.disabled =
        !hasBoard || solved || currentMode !== "manual";

    clearButton.disabled =
        !hasBoard ||
        solved ||
        currentMode !== "manual" ||
        !playerEntries ||
        !playerEntries.some(row => row.some(Boolean));

}


// ==========================================
// CONFLICT DETECTION
// ==========================================

function getConflictingCells(board) {

    const conflicts = new Set();

    for (let row = 0; row < 9; row++) {

        for (let col = 0; col < 9; col++) {

            const number = board[row][col];

            if (number === 0) {
                continue;
            }

            for (let i = 0; i < 9; i++) {

                if (i !== col && board[row][i] === number) {

                    conflicts.add(`${row}-${col}`);
                    conflicts.add(`${row}-${i}`);

                }

                if (i !== row && board[i][col] === number) {

                    conflicts.add(`${row}-${col}`);
                    conflicts.add(`${i}-${col}`);

                }

            }

            const boxRow = Math.floor(row / 3) * 3;
            const boxCol = Math.floor(col / 3) * 3;

            for (let r = boxRow; r < boxRow + 3; r++) {

                for (let c = boxCol; c < boxCol + 3; c++) {

                    if (
                        (r !== row || c !== col) &&
                        board[r][c] === number
                    ) {

                        conflicts.add(`${row}-${col}`);
                        conflicts.add(`${r}-${c}`);

                    }

                }

            }

        }

    }

    return conflicts;

}


// ==========================================
// BOARD RENDERING
// ==========================================

function renderBoard(board) {

    boardElement.innerHTML = "";

    if (board === null) {
        return;
    }

    const conflicts = getConflictingCells(board);

    for (let row = 0; row < 9; row++) {

        for (let col = 0; col < 9; col++) {

            const cell = document.createElement("div");

            const number = board[row][col];
            const key = `${row}-${col}`;

            cell.classList.add("sudoku-cell");

            if (originalBoard[row][col] !== 0) {

                cell.classList.add("clue");

            } else if (number === 0) {

                cell.classList.add("empty");

            } else if (playerEntries[row][col]) {

                cell.classList.add("player-entry");

                if (number !== solutionBoard[row][col]) {
                    cell.classList.add("wrong-entry");
                }

            } else {

                cell.classList.add("solved");

            }

            if (conflicts.has(key)) {
                cell.classList.add("conflict");
            }

            if (
                selectedCell &&
                selectedCell.row === row &&
                selectedCell.col === col
            ) {

                cell.classList.add("selected");

            }

            cell.textContent = number === 0 ? "" : number;

            cell.dataset.row = row;
            cell.dataset.col = col;

            if (
                currentMode === "manual" &&
                originalBoard[row][col] === 0 &&
                !solved
            ) {

                cell.classList.add("editable");
                cell.tabIndex = 0;

                cell.setAttribute(
                    "aria-label",
                    `Linha ${row + 1}, coluna ${col + 1}, ${number || "vazia"}`
                );

            }

            boardElement.appendChild(cell);

        }

    }

}


// ==========================================
// CELL SELECTION
// ==========================================

function selectCell(row, col) {

    if (currentMode !== "manual" || solved) {
        return;
    }

    if (originalBoard[row][col] !== 0) {
        return;
    }

    selectedCell = { row, col };

    renderBoard(currentBoard);

}


// ==========================================
// CHECK COMPLETION
// ==========================================

function isBoardComplete() {

    return currentBoard.every(
        row => row.every(number => number !== 0)
    );

}


// ==========================================
// MANUAL INPUT
// ==========================================


function enterNumber(number) {

    if (
        currentMode !== "manual" ||
        solved ||
        currentBoard === null ||
        selectedCell === null
    ) {
        return;
    }

    const { row, col } = selectedCell;

    if (originalBoard[row][col] !== 0) {
        return;
    }

    if (number < 1 || number > 9) {
        return;
    }

    // O cronômetro começa na primeira tentativa.
    startTimer();

    // Verifica se o número está correto.
    const isCorrect = number === solutionBoard[row][col];

    // Insere o número independentemente de estar correto.
    currentBoard[row][col] = number;
    playerEntries[row][col] = true;

    // Se estiver errado, perde uma vida.
    if (!isCorrect) {

        loseLife();

        // Se a partida terminou, não continua.
        if (solved) {
            return;
        }

        statValid.textContent = "Resposta incorreta";

        renderBoard(currentBoard);
        updateManualButtons();

        return;
    }

    // Resposta correta.
    renderBoard(currentBoard);

    updateManualButtons();

    statValid.textContent = "Sem conflitos";

    showMessage(
        "Resposta correta!",
        "success"
    );

    // Verifica se o jogador completou o Sudoku.
    if (isBoardComplete()) {
        finishVictory();
    }

}



// ==========================================
// CLEAR SELECTED CELL
// ==========================================

function eraseNumber() {

    if (
        currentMode !== "manual" ||
        solved ||
        currentBoard === null ||
        selectedCell === null
    ) {
        return;
    }

    const { row, col } = selectedCell;

    if (originalBoard[row][col] !== 0) {
        return;
    }

    currentBoard[row][col] = 0;
    playerEntries[row][col] = false;

    renderBoard(currentBoard);

    updateManualButtons();

    statValid.textContent = "Pendente";

    showMessage("Número removido.");

}


// ==========================================
// CHECK MANUAL SOLUTION
// ==========================================

function checkManualSolution() {

    if (currentBoard === null || solved) {
        return;
    }

    const conflicts = getConflictingCells(currentBoard);

    if (conflicts.size > 0) {

        statValid.textContent = "Inválido";

        showMessage(
            "Existem números repetidos na mesma linha, coluna ou bloco 3×3.",
            "error"
        );

        return;

    }

    if (!isBoardComplete()) {

        const emptyCells = currentBoard.flat().filter(
            number => number === 0
        ).length;

        statValid.textContent = "Incompleto";

        showMessage(
            `Ainda existem ${emptyCells} células vazias. Continue preenchendo.`,
            "error"
        );

        return;

    }

    const matchesSolution = currentBoard.every(
        (row, r) => row.every(
            (number, c) => number === solutionBoard[r][c]
        )
    );

    if (matchesSolution) {
        finishVictory();
    }

}


// ==========================================
// CLEAR MANUAL ENTRIES
// ==========================================

function clearManualEntries() {

    if (
        currentBoard === null ||
        solved ||
        currentMode !== "manual"
    ) {
        return;
    }

    for (let row = 0; row < 9; row++) {

        for (let col = 0; col < 9; col++) {

            if (playerEntries[row][col]) {

                currentBoard[row][col] = 0;
                playerEntries[row][col] = false;

            }

        }

    }

    selectedCell = null;

    renderBoard(currentBoard);

    statValid.textContent = "Pendente";

    updateManualButtons();

    showMessage("Preenchimentos manuais removidos.");

}


// ==========================================
// STATISTICS
// ==========================================

function resetStatistics() {

    statClues.textContent = "--";
    statAttempts.textContent = "--";
    statTime.textContent = "--";
    statValid.textContent = "--";

}


function updateGenerationStatistics(clues) {

    statClues.textContent = clues;

    statAttempts.textContent = "--";
    statTime.textContent = "--";
    statValid.textContent = "Pendente";

}


function updateSolvingStatistics(data) {

    statAttempts.textContent = data.tentativas;

    statTime.textContent = formatTime(data.tempo_execucao);

    statValid.textContent = data.valido ? "Válido" : "Inválido";

}


// ==========================================
// GENERATE SUDOKU
// ==========================================

async function generateSudoku() {

    const clues = Number(clueRange.value);

    setLoading(generateButton, true);

    solveButton.disabled = true;
    checkButton.disabled = true;
    clearButton.disabled = true;

    gameOverlay.hidden = true;

    stopTimer();
    resetTimer();

    showMessage("Gerando um Sudoku com solução única...");

    try {

        const response = await fetch("/api/gerar", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                pistas: clues
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.erro || "Erro ao gerar Sudoku.");
        }

        currentBoard = data.tabuleiro;

        originalBoard = data.tabuleiro.map(
            row => [...row]
        );

        solutionBoard = data.solucao.map(
            row => [...row]
        );

        playerEntries = Array.from(
            { length: 9 },
            () => Array(9).fill(false)
        );

        solved = false;
        selectedCell = null;

        lives = MAX_LIVES;

        updateLivesDisplay();

        renderBoard(currentBoard);

        updateGenerationStatistics(data.pistas);

        boardDescription.textContent =
            `${data.pistas} pistas iniciais · Tabuleiro gerado`;

        showMessage(
            `Sudoku gerado com ${data.pistas} pistas e solução única. Tempo de geração: ${data.tempo_geracao.toFixed(3)} s`,
            "success"
        );

    }

    catch (error) {

        showMessage(error.message, "error");

    }

    finally {

        setLoading(generateButton, false);

        solveButton.disabled =
            currentBoard === null ||
            solved ||
            currentMode === "manual";

        updateManualButtons();

    }

}


// ==========================================
// SOLVE SUDOKU
// ==========================================

async function solveSudoku() {

    if (currentBoard === null || solved) {
        return;
    }

    stopTimer();

    setLoading(solveButton, true);

    generateButton.disabled = true;

    showMessage("Colorindo os vértices do grafo...");

    try {

        const response = await fetch("/api/resolver", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                tabuleiro: currentBoard
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.erro || "Erro ao resolver Sudoku.");
        }

        currentBoard = data.tabuleiro;

        solved = true;
        selectedCell = null;

        renderBoard(currentBoard);

        updateSolvingStatistics(data);

        boardDescription.textContent =
            "Sudoku resolvido · Coloração concluída";

        showMessage(
            `Sudoku resolvido com sucesso! Foram realizadas ${data.tentativas} tentativas em ${formatTime(data.tempo_execucao)}.`,
            "success"
        );

    }

    catch (error) {

        showMessage(error.message, "error");

    }

    finally {

        setLoading(solveButton, false);

        generateButton.disabled = false;

        updateManualButtons();

    }

}


// ==========================================
// BOARD EVENTS
// ==========================================

boardElement.addEventListener("click", (event) => {

    const cell = event.target.closest(".sudoku-cell");

    if (!cell || currentMode !== "manual") {
        return;
    }

    const row = Number(cell.dataset.row);
    const col = Number(cell.dataset.col);

    selectCell(row, col);

});


// ==========================================
// KEYBOARD EVENTS
// ==========================================

document.addEventListener("keydown", (event) => {

    if (
        currentMode !== "manual" ||
        solved ||
        currentBoard === null ||
        selectedCell === null
    ) {
        return;
    }

    if (
        event.target.tagName === "INPUT" ||
        event.target.tagName === "TEXTAREA" ||
        event.target.tagName === "BUTTON"
    ) {
        return;
    }

    if (/^[1-9]$/.test(event.key)) {

        event.preventDefault();

        enterNumber(Number(event.key));

    } else if (
        event.key === "Backspace" ||
        event.key === "Delete"
    ) {

        event.preventDefault();

        eraseNumber();

    }

});


// ==========================================
// EVENTS
// ==========================================

clueRange.addEventListener("input", () => {

    clueValue.textContent = clueRange.value;

});

generateButton.addEventListener("click", generateSudoku);

solveButton.addEventListener("click", solveSudoku);

automaticModeButton.addEventListener("click", () => {
    setMode("automatic");
});

manualModeButton.addEventListener("click", () => {
    setMode("manual");
});

checkButton.addEventListener("click", checkManualSolution);

clearButton.addEventListener("click", clearManualEntries);

restartButton.addEventListener("click", generateSudoku);


// ==========================================
// INITIALIZATION
// ==========================================

resetStatistics();

updateTimerDisplay();
updateLivesDisplay();
updateRecordDisplay();

setMode("automatic");

showMessage("Aguardando geração do tabuleiro.");
