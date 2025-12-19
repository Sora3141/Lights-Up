const gridElement = document.getElementById('grid');
const statusElement = document.getElementById('status');
const startBtn = document.getElementById('start-btn');
const resetBtn = document.getElementById('reset-btn');
const inputRows = document.getElementById('input-rows');
const inputCols = document.getElementById('input-cols');
const selectPattern = document.getElementById('select-pattern');

let board = [];
let isCleared = false;
let currentRows = 5;
let currentCols = 5;

/**
 * ゲーム開始（設定を読み込んで初期化）
 */
function startGame() {
    isCleared = false;
    statusElement.innerText = "";
    
    currentRows = parseInt(inputRows.value) || 5;
    currentCols = parseInt(inputCols.value) || 5;
    const pattern = selectPattern.value;

    // グリッド幅の調整
    gridElement.style.gridTemplateColumns = `repeat(${currentCols}, 1fr)`;
    
    board = [];
    for (let r = 0; r < currentRows; r++) {
        board[r] = [];
        for (let c = 0; c < currentCols; c++) {
            // パターンに応じた初期状態の決定
            board[r][c] = determineInitialState(r, c, pattern);
        }
    }
    render();
    checkWin(); // 最初からクリア状態でないか念のため確認
}

/**
 * パターンに応じたON/OFFを返す
 */
function determineInitialState(r, c, pattern) {
    switch (pattern) {
        case 'stripes':
            // Stripes: 列ごとにON/OFF
            return c % 2 === 0;
        case 'mosaic':
            // Mosaic: チェス盤状に交互
            return (r + c) % 2 === 0;
        case 'blank':
        default:
            // Blank: すべてOFF
            return false;
    }
}

function handleCellClick(r, c) {
    if (isCleared) return;

    // 十字にトグル
    const targets = [[r, c], [r-1, c], [r+1, c], [r, c-1], [r, c+1]];
    targets.forEach(([tr, tc]) => {
        if (tr >= 0 && tr < currentRows && tc >= 0 && tc < currentCols) {
            board[tr][tc] = !board[tr][tc];
        }
    });

    render();
    checkWin();
}

function checkWin() {
    const allOn = board.every(row => row.every(cell => cell === true));
    if (allOn) {
        isCleared = true;
        statusElement.innerText = "🎉 CLEAR!!";
    }
}

function render() {
    gridElement.innerHTML = '';
    for (let r = 0; r < currentRows; r++) {
        for (let c = 0; c < currentCols; c++) {
            const cell = document.createElement('button');
            cell.className = `cell ${board[r][c] ? 'on' : 'off'}`;
            cell.onclick = () => handleCellClick(r, c);
            gridElement.appendChild(cell);
        }
    }
}

// イベントリスナー
startBtn.addEventListener('click', startGame);
resetBtn.addEventListener('click', startGame);

// 初回起動
startGame();