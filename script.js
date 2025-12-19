// --- DOM要素の取得 ---
const gridElement = document.getElementById('grid');
const statusElement = document.getElementById('status');
const startBtn = document.getElementById('start-btn');
const resetBtn = document.getElementById('reset-btn');
const inputRows = document.getElementById('input-rows');
const inputCols = document.getElementById('input-cols');
const selectPattern = document.getElementById('select-pattern');
const modal = document.getElementById('rule-modal');

// --- ゲーム状態の管理 ---
let board = [];     // 盤面の状態（2次元配列：true=ON, false=OFF）
let isCleared = false;
let R = 5;          // 現在の行数
let C = 5;          // 現在の列数

/**
 * モーダル（ルール説明）の開閉制御
 * @param {boolean} show - 表示するかどうか
 */
function toggleModal(show) {
    modal.style.display = show ? 'flex' : 'none';
}

/**
 * ゲームの開始（初期化）
 */
function startGame() {
    isCleared = false;
    statusElement.innerText = "";
    
    // 入力値からサイズを取得
    R = parseInt(inputRows.value) || 5;
    C = parseInt(inputCols.value) || 5;
    const pattern = selectPattern.value;

    // CSSのGridレイアウトを列数に合わせて動的に変更
    gridElement.style.gridTemplateColumns = `repeat(${C}, 1fr)`;
    
    if (pattern === 'random') {
        // ランダムモード：必ず解ける盤面を生成
        createRandomSolvableBoard();
    } else {
        // 固定パターン：Blank, Stripes, Mosaic
        board = Array.from({ length: R }, (_, r) => 
            Array.from({ length: C }, (_, c) => {
                if (pattern === 'stripes') return c % 2 === 0;
                if (pattern === 'mosaic') return (r + c) % 2 === 0;
                return false; // Blank (すべてOFF)
            })
        );
    }
    
    render();
    checkWin();
}

/**
 * 「必ず解ける」ランダム盤面の生成
 * すべてONの状態から、ランダムなマスを逆算的に叩いて崩す
 */
function createRandomSolvableBoard() {
    // 1. まずは「すべてON（クリア状態）」で初期化
    board = Array.from({ length: R }, () => Array(C).fill(true));
    
    // 2. 各マスを 50% の確率でクリックしたことにする（シャッフル）
    // これにより「逆の手順」が存在することが数学的に保証される
    for (let r = 0; r < R; r++) {
        for (let c = 0; c < C; c++) {
            if (Math.random() > 0.5) {
                applyToggle(r, c);
            }
        }
    }

    // 運悪く最初からクリア状態になってしまった場合は再生成
    const allOn = board.every(row => row.every(cell => cell === true));
    if (allOn) {
        createRandomSolvableBoard();
    }
}

/**
 * 指定した座標とその上下左右を反転させる
 */
function applyToggle(r, c) {
    const targets = [
        [r, c],     // 中心
        [r - 1, c], // 上
        [r + 1, c], // 下
        [r, c - 1], // 左
        [r, c + 1]  // 右
    ];

    targets.forEach(([tr, tc]) => {
        // 盤面の範囲内のみ反転を実行
        if (tr >= 0 && tr < R && tc >= 0 && tc < C) {
            board[tr][tc] = !board[tr][tc];
        }
    });
}

/**
 * ユーザーがマスをクリックした時の処理
 */
function handleCellClick(r, c) {
    if (isCleared) return; // クリア済みなら何もしない

    applyToggle(r, c);
    render();
    checkWin();
}

/**
 * クリア判定（すべての要素が true かチェック）
 */
function checkWin() {
    const allOn = board.every(row => row.every(cell => cell === true));
    if (allOn) {
        isCleared = true;
        statusElement.innerText = "MISSION CLEAR";
    }
}

/**
 * HTML要素の生成と描画
 */
function render() {
    gridElement.innerHTML = ''; // 既存の盤面をクリア
    
    for (let r = 0; r < R; r++) {
        for (let c = 0; c < C; c++) {
            const cell = document.createElement('button');
            cell.className = `cell ${board[r][c] ? 'on' : 'off'}`;
            // クリックイベントを設定
            cell.onclick = () => handleCellClick(r, c);
            gridElement.appendChild(cell);
        }
    }
}

// --- イベントリスナーの設定 ---
startBtn.addEventListener('click', startGame);
resetBtn.addEventListener('click', startGame);

// ページ読み込み時に自動でスタート
window.onload = startGame;