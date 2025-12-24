import { useRef, useState, useEffect } from "react";
import Cell from "./Cell";

const ROWS = 6;
const COLUMNS = 7;

function GameBoard() {
    const [board, setBoard] = useState(
        Array.from({ length: ROWS }, () => Array(COLUMNS).fill(null))
    );
    const [currentPlayer, setCurrentPlayer] = useState(1);
    const [winnerInfo, setWinnerInfo] = useState(null);
    const [lastMove, setLastMove] = useState(null);

    const [undoAvailable, setUndoAvailable] = useState(false);
    const [undoTimer, setUndoTimer] = useState(0);
    const undoRef = useRef(null);

    const [movesHistory, setMovesHistory] = useState([]);
    const [turnTimer, setTurnTimer] = useState(10);
    const turnRef = useRef(null);

    // הפעלת טיימר בתחילת המשחק
    useEffect(() => {
        startTurnTimer();
        return () => clearInterval(turnRef.current);
    }, []);

    function handleClick(col) {
        if (winnerInfo) return; // אין מהלך אחרי ניצחון

        const newBoard = board.map(row => [...row]);

        for (let row = ROWS - 1; row >= 0; row--) {
            if (newBoard[row][col] === null) {
                newBoard[row][col] = currentPlayer;
                setBoard(newBoard);
                setLastMove({ row, col, player: currentPlayer });

                const winner = checkWinner(newBoard);
                if (winner) {
                    setWinnerInfo(winner);
                    alert(`שחקן ${winner.player} ניצח!`);
                    clearInterval(turnRef.current);
                    clearInterval(undoRef.current);
                    setUndoAvailable(false);
                    return;
                }

                setMovesHistory(prev => [...prev, { row, col, player: currentPlayer }]);
                startUndoTimer();
                switchPlayer();
                return;
            }
        }
    }

    function checkWinner(board) {
        const rows = board.length;
        const cols = board[0].length;

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const player = board[r][c];
                if (!player) continue;

                // אופקי
                if (c + 3 < cols &&
                    player === board[r][c + 1] &&
                    player === board[r][c + 2] &&
                    player === board[r][c + 3]) {
                    return { player, cells: [[r, c], [r, c + 1], [r, c + 2], [r, c + 3]] };
                }

                // אנכי
                if (r + 3 < rows &&
                    player === board[r + 1][c] &&
                    player === board[r + 2][c] &&
                    player === board[r + 3][c]) {
                    return { player, cells: [[r, c], [r + 1, c], [r + 2, c], [r + 3, c]] };
                }

                // אלכסון ימינה-למטה
                if (r + 3 < rows && c + 3 < cols &&
                    player === board[r + 1][c + 1] &&
                    player === board[r + 2][c + 2] &&
                    player === board[r + 3][c + 3]) {
                    return { player, cells: [[r, c], [r + 1, c + 1], [r + 2, c + 2], [r + 3, c + 3]] };
                }

                // אלכסון שמאל-למטה
                if (r + 3 < rows && c - 3 >= 0 &&
                    player === board[r + 1][c - 1] &&
                    player === board[r + 2][c - 2] &&
                    player === board[r + 3][c - 3]) {
                    return { player, cells: [[r, c], [r + 1, c - 1], [r + 2, c - 2], [r + 3, c - 3]] };
                }
            }
        }

        return null;
    }

    function resetGame() {
        setBoard(Array.from({ length: ROWS }, () => Array(COLUMNS).fill(null)));
        setCurrentPlayer(1);
        setWinnerInfo(null);
        setLastMove(null);
        setUndoAvailable(false);
        setUndoTimer(0);
        setMovesHistory([]);
        clearInterval(turnRef.current);
        clearInterval(undoRef.current);
        setTurnTimer(10);
        startTurnTimer();
    }

    function undoMove() {
        if (!lastMove) return;
        const { row, col, player } = lastMove;

        const newBoard = board.map(r => [...r]);
        newBoard[row][col] = null;

        clearInterval(undoRef.current);

        setBoard(newBoard);
        setCurrentPlayer(player);
        setUndoAvailable(false);
        setUndoTimer(0);
        setLastMove(null);
    }

    function startUndoTimer() {
        clearInterval(undoRef.current);
        setUndoAvailable(true);
        setUndoTimer(5);

        undoRef.current = setInterval(() => {
            setUndoTimer(t => {
                if (t <= 1) {
                    clearInterval(undoRef.current);
                    setUndoAvailable(false);
                    return 0;
                }
                return t - 1;
            });
        }, 1000);
    }

    function startTurnTimer() {
        clearInterval(turnRef.current);
        setTurnTimer(10);

        turnRef.current = setInterval(() => {
            setTurnTimer(prev => {
                if (prev <= 1) {
                    switchPlayer(); // החלפת שחקן אוטומטית
                    return 10;
                }
                return prev - 1;
            });
        }, 1000);
    }

    function switchPlayer() {
        setCurrentPlayer(prev => (prev === 1 ? 2 : 1));
        startTurnTimer();
    }

    function replayGame() {
        if (!movesHistory.length) return;

        setBoard(Array.from({ length: ROWS }, () => Array(COLUMNS).fill(null)));
        setWinnerInfo(null);
        setCurrentPlayer(1);

        movesHistory.forEach((move, index) => {
            setTimeout(() => {
                setBoard(prev => {
                    const newBoard = prev.map(r => [...r]);
                    newBoard[move.row][move.col] = move.player;
                    return newBoard;
                });
            }, index * 2000);
        });
    }

    return (
        <>
            <div>שחקן {currentPlayer} – זמן לתור: ⏳ {turnTimer} שניות</div>

            <div className="board">
                {board.map((row, r) =>
                    row.map((cell, c) => (
                        <Cell
                            key={`${r}-${c}`}
                            value={cell}
                            isWinningCell={winnerInfo?.cells.some(([wr, wc]) => wr === r && wc === c)}
                            justDropped={lastMove?.row === r && lastMove?.col === c}
                            onClick={() => handleClick(c)}
                        />
                    ))
                )}
            </div>

            {undoAvailable && (
                <div>
                    <button onClick={undoMove}>Undo</button>
                    <span>⏳ {undoTimer}</span>
                </div>
            )}

            {winnerInfo && <button onClick={replayGame}>Replay</button>}

            <button onClick={resetGame}>Reset Game</button>
        </>
    );
}

export default GameBoard;
