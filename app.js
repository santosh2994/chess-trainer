/* ============================================
   ChessMind — Main Application
   ============================================ */

// Unicode chess pieces
const PIECES = {
    wk: '♔', wq: '♕', wr: '♖', wb: '♗', wn: '♘', wp: '♙',
    bk: '♚', bq: '♛', br: '♜', bb: '♝', bn: '♞', bp: '♟'
};

class ChessMindApp {
    constructor() {
        this.chess = new Chess();
        this.engine = new ChessEngine(this.chess);
        this.selectedSquare = null;
        this.legalMoves = [];
        this.moveHistory = [];
        this.isFlipped = false;
        this.gameMode = 'practice';
        this.currentPuzzle = null;
        this.puzzleIndex = 0;

        // Scoring
        this.score = parseInt(localStorage.getItem('chessmind_score') || '0');
        this.streak = 0;
        this.bestStreak = parseInt(localStorage.getItem('chessmind_bestStreak') || '0');
        this.goodMoves = parseInt(localStorage.getItem('chessmind_goodMoves') || '0');
        this.gamesPlayed = parseInt(localStorage.getItem('chessmind_gamesPlayed') || '0');
        this.puzzlesSolved = parseInt(localStorage.getItem('chessmind_puzzlesSolved') || '0');
        this.achievements = JSON.parse(localStorage.getItem('chessmind_achievements') || '{}');

        this.lastMoveFrom = null;
        this.lastMoveTo = null;

        this.init();
    }

    init() {
        this.renderBoard();
        this.setupEventListeners();
        this.updateScoreDisplay();
        this.renderAchievements();
        this.renderGrandmasters();
        this.createParticles();
    }

    // ============================================
    // BOARD RENDERING
    // ============================================
    renderBoard(boardElement = null, chess = null) {
        const board = boardElement || document.getElementById('chessBoard');
        const game = chess || this.chess;
        board.innerHTML = '';

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const displayRow = this.isFlipped ? 7 - row : row;
                const displayCol = this.isFlipped ? 7 - col : col;

                const file = String.fromCharCode(97 + displayCol);
                const rank = 8 - displayRow;
                const squareId = `${file}${rank}`;

                const square = document.createElement('div');
                square.className = `square ${(displayRow + displayCol) % 2 === 0 ? 'light' : 'dark'}`;
                square.dataset.square = squareId;

                // Highlight last move
                if (squareId === this.lastMoveFrom || squareId === this.lastMoveTo) {
                    square.classList.add('last-move');
                }

                // Highlight selected square
                if (squareId === this.selectedSquare) {
                    square.classList.add('selected');
                }

                // Show legal moves
                if (this.legalMoves.includes(squareId)) {
                    const piece = game.get(squareId);
                    square.classList.add(piece ? 'legal-capture' : 'legal-move');
                }

                // Add piece
                const piece = game.get(squareId);
                if (piece) {
                    const pieceKey = `${piece.color}${piece.type}`;
                    const pieceEl = document.createElement('span');
                    pieceEl.className = 'piece';
                    pieceEl.textContent = PIECES[pieceKey];
                    square.appendChild(pieceEl);

                    // Check highlight
                    if (piece.type === 'k' && game.in_check() && piece.color === game.turn()) {
                        square.classList.add('check');
                    }
                }

                // Only add click listener for main board
                if (!boardElement) {
                    square.addEventListener('click', () => this.handleSquareClick(squareId));
                }

                board.appendChild(square);
            }
        }
    }

    // ============================================
    // GAME INTERACTION
    // ============================================
    handleSquareClick(squareId) {
        // If in grandmaster mode and studying, don't allow free play
        if (this.gameMode === 'grandmaster') return;

        // If there's a pending correction, block new moves
        if (this.pendingCorrection) {
            this.showToast('⚠️ Choose an action first: Undo & Play Best Move, Show on Board, or Continue.');
            return;
        }

        const piece = this.chess.get(squareId);

        // If we have a selected square
        if (this.selectedSquare) {
            // Clicking same square deselects
            if (squareId === this.selectedSquare) {
                this.selectedSquare = null;
                this.legalMoves = [];
                this.renderBoard();
                return;
            }

            // Try to make a move
            if (this.legalMoves.includes(squareId)) {
                this.makePlayerMove(this.selectedSquare, squareId);
                return;
            }

            // Clicking own piece selects it
            if (piece && piece.color === this.chess.turn()) {
                this.selectSquare(squareId);
                return;
            }

            // Deselect
            this.selectedSquare = null;
            this.legalMoves = [];
            this.renderBoard();
            return;
        }

        // Select a piece
        if (piece && piece.color === this.chess.turn()) {
            // In practice mode, only allow white moves (player is white)
            if (this.gameMode === 'practice' && piece.color !== 'w') return;
            // In puzzle mode, check whose turn it is
            if (this.gameMode === 'puzzle' && piece.color !== this.chess.turn()) return;

            this.selectSquare(squareId);
        }
    }

    selectSquare(squareId) {
        this.selectedSquare = squareId;
        const moves = this.chess.moves({ square: squareId, verbose: true });
        this.legalMoves = moves.map(m => m.to);
        this.renderBoard();
    }

    makePlayerMove(from, to) {
        // Check for promotion
        const piece = this.chess.get(from);
        let promotion = undefined;
        if (piece && piece.type === 'p') {
            if ((piece.color === 'w' && to[1] === '8') || (piece.color === 'b' && to[1] === '1')) {
                promotion = 'q'; // Auto-promote to queen
            }
        }

        // Get the SAN before making the move (needed for evaluation)
        const moveSan = this.getMoveSan(from, to, promotion);

        // Evaluate BEFORE making the move (depth 2 is fast enough)
        let evaluation = null;
        if (this.gameMode === 'practice') {
            evaluation = this.engine.evaluatePlayerMove(moveSan);
        }

        // Make the move
        const move = this.chess.move({ from, to, promotion });

        if (!move) {
            this.selectedSquare = null;
            this.legalMoves = [];
            this.renderBoard();
            return;
        }

        this.selectedSquare = null;
        this.legalMoves = [];
        this.lastMoveFrom = from;
        this.lastMoveTo = to;

        // Update UI immediately
        this.addMoveToHistory(move, evaluation);
        this.updateCapturedPieces();
        this.renderBoard();

        // Handle puzzle mode
        if (this.gameMode === 'puzzle') {
            this.checkPuzzleSolution(move);
            return;
        }

        // Show evaluation feedback
        if (this.gameMode === 'practice' && evaluation) {
            const isBadMove = ['inaccuracy', 'mistake', 'blunder'].includes(evaluation.quality);
            this.showMoveEvaluation(evaluation, move);

            // For bad moves, pause and wait — don't auto-play engine move
            if (isBadMove) {
                this.pendingCorrection = {
                    playerMove: move,
                    bestMoveSan: evaluation.bestMove,
                    evaluation: evaluation
                };
                return; // Don't play engine move yet
            }
        }

        // Check game end
        if (this.chess.game_over()) {
            this.handleGameEnd();
            return;
        }

        // Engine response
        if (this.gameMode === 'practice') {
            setTimeout(() => this.makeEngineMove(), 150);
        }
    }

    getMoveSan(from, to, promotion) {
        // Try to get the SAN notation for the move
        const moves = this.chess.moves({ verbose: true });
        for (const m of moves) {
            if (m.from === from && m.to === to) {
                if (promotion && m.promotion) {
                    if (m.promotion === promotion) return m.san;
                } else {
                    return m.san;
                }
            }
        }
        return '';
    }

    makeEngineMove() {
        if (this.chess.game_over()) return;

        const result = this.engine.getBestMove(2);
        if (result.move) {
            const move = this.chess.move(result.move.san);
            if (move) {
                this.lastMoveFrom = move.from;
                this.lastMoveTo = move.to;
                this.addMoveToHistory(move, null);
                this.updateCapturedPieces();
                this.renderBoard();

                // Show insight after engine move
                this.showInsight(move);
            }
        }

        if (this.chess.game_over()) {
            this.handleGameEnd();
        }
    }

    // ============================================
    // MOVE EVALUATION & FEEDBACK
    // ============================================
    showMoveEvaluation(evaluation, move) {
        const analysis = document.getElementById('analysisContent');
        const feedbackEl = document.getElementById('moveFeedback');
        const feedbackContent = document.getElementById('feedbackContent');

        let analysisClass, title, emoji, message, points, tip, correction;
        const isBadMove = ['inaccuracy', 'mistake', 'blunder'].includes(evaluation.quality);

        switch (evaluation.quality) {
            case 'brilliant':
                analysisClass = 'brilliant';
                title = '✨ Brilliant Move!';
                emoji = '🌟';
                message = `${move.san} is the best move! This is exactly what a grandmaster would play.`;
                points = 25;
                tip = 'You\'re playing like Anand! Keep this level up!';
                break;
            case 'good':
                analysisClass = 'good';
                title = '✅ Good Move!';
                emoji = '👍';
                message = `${move.san} is a strong move. It maintains your advantage well.`;
                points = 15;
                tip = `The engine's top choice was ${evaluation.bestMove}, but your move is nearly as strong.`;
                break;
            case 'decent':
                analysisClass = 'good';
                title = '👌 Decent Move';
                emoji = '✓';
                message = `${move.san} is acceptable. There might be slightly better options.`;
                points = 8;
                tip = `Consider ${evaluation.bestMove} — it maintains more pressure.`;
                break;
            case 'inaccuracy':
                analysisClass = 'neutral';
                title = '⚠️ Inaccuracy';
                emoji = '🤔';
                message = `${move.san} is not the best. You lost some advantage with this move.`;
                points = 0;
                tip = `Better was ${evaluation.bestMove}. Think about controlling the center and piece activity.`;
                correction = this.getBestMoveExplanation(evaluation.bestMove, move.san);
                break;
            case 'mistake':
                analysisClass = 'bad';
                title = '❌ Mistake!';
                emoji = '😬';
                message = `${move.san} is a mistake. This significantly weakens your position.`;
                points = -5;
                tip = `The best move was ${evaluation.bestMove}. Remember: Always check if your pieces are safe before moving!`;
                correction = this.getBestMoveExplanation(evaluation.bestMove, move.san);
                break;
            case 'blunder':
                analysisClass = 'bad';
                title = '💥 Blunder!';
                emoji = '😱';
                message = `${move.san} is a serious blunder! This could cost you the game.`;
                points = -10;
                tip = `You should have played ${evaluation.bestMove}. Take your time and look for threats before moving.`;
                correction = this.getBestMoveExplanation(evaluation.bestMove, move.san);
                break;
            default:
                analysisClass = 'neutral';
                title = 'Move Played';
                emoji = '♟️';
                message = `You played ${move.san}.`;
                points = 5;
                tip = '';
        }

        // Update score
        this.updateScore(points, evaluation.quality);

        // Build correction section for bad moves
        let correctionHtml = '';
        if (isBadMove && evaluation.bestMove) {
            correctionHtml = `
                <div class="correction-box">
                    <div class="correction-header">🎯 The correct move was: <strong>${evaluation.bestMove}</strong></div>
                    <div class="correction-explanation">${correction || ''}</div>
                    <div class="correction-actions">
                        <button class="btn btn-correct" id="btnPlayBestMove">↩️ Undo & Play Best Move</button>
                        <button class="btn btn-show" id="btnShowBestMove">👁️ Show on Board</button>
                        <button class="btn btn-continue" id="btnContinueAnyway">▶️ Continue Anyway</button>
                    </div>
                </div>
            `;
        }

        // Update analysis panel
        const resultHtml = `
            <div class="analysis-result ${analysisClass}">
                <div class="analysis-move">${title}</div>
                <div class="analysis-eval">${message}</div>
                ${tip ? `<div class="analysis-tip">💡 ${tip}</div>` : ''}
                ${correctionHtml}
            </div>
        `;
        analysis.innerHTML = resultHtml + analysis.innerHTML;

        // Attach button event listeners for bad moves
        if (isBadMove && evaluation.bestMove) {
            const playBestBtn = document.getElementById('btnPlayBestMove');
            const showBestBtn = document.getElementById('btnShowBestMove');
            const continueBtn = document.getElementById('btnContinueAnyway');

            if (playBestBtn) {
                playBestBtn.addEventListener('click', () => this.undoAndPlayBest());
            }
            if (showBestBtn) {
                showBestBtn.addEventListener('click', () => this.showBestMoveOnBoard(evaluation.bestMove));
            }
            if (continueBtn) {
                continueBtn.addEventListener('click', () => this.continueAfterBadMove());
            }
        }

        // Show feedback toast
        feedbackContent.className = `feedback-content ${analysisClass}`;
        if (isBadMove) {
            feedbackContent.innerHTML = `
                <div class="feedback-title">${title}</div>
                <div class="feedback-message">${message}</div>
                <div class="feedback-correction">✅ Best move: <strong>${evaluation.bestMove}</strong></div>
                <div class="feedback-actions">
                    <button class="btn-toast-action" onclick="window.app.undoAndPlayBest()">↩️ Play Best Move</button>
                    <button class="btn-toast-action btn-toast-secondary" onclick="window.app.continueAfterBadMove()">Continue ▶️</button>
                </div>
            `;
        } else {
            feedbackContent.innerHTML = `
                <div class="feedback-title">${title}</div>
                <div class="feedback-message">${message}</div>
            `;
        }
        feedbackEl.classList.add('show');

        // For good moves, auto-dismiss. For bad moves, keep visible until player acts.
        if (!isBadMove) {
            setTimeout(() => feedbackEl.classList.remove('show'), 3500);
        }

        // Show reward animation for good moves
        if (['brilliant', 'good'].includes(evaluation.quality)) {
            this.showReward(emoji, `+${points}`);
        }
    }

    // Get a human-readable explanation for why the best move is better
    getBestMoveExplanation(bestMoveSan, playerMoveSan) {
        // Undo the player's move to analyze from the position before
        this.chess.undo();

        // Find the best move details
        const moves = this.chess.moves({ verbose: true });
        const bestMove = moves.find(m => m.san === bestMoveSan);

        let explanation = '';
        if (bestMove) {
            const pieceName = this.engine.getPieceName(bestMove.piece);

            if (bestMove.captured) {
                const capturedName = this.engine.getPieceName(bestMove.captured);
                explanation = `Moving your ${pieceName} to ${bestMove.to} captures their ${capturedName}, winning material.`;
            } else if (bestMove.flags.includes('k') || bestMove.flags.includes('q')) {
                explanation = `Castling protects your king and activates your rook — a key strategic move.`;
            } else if (['d4', 'd5', 'e4', 'e5', 'c4', 'c5'].includes(bestMove.to)) {
                explanation = `Moving your ${pieceName} to ${bestMove.to} controls the center, which is a fundamental principle of chess.`;
            } else if (['n', 'b'].includes(bestMove.piece) && this.chess.history().length < 12) {
                explanation = `Developing your ${pieceName} to ${bestMove.to} gets it into play early — develop your pieces before attacking!`;
            } else {
                explanation = `Moving your ${pieceName} to ${bestMove.to} creates a stronger position with more active pieces and better control.`;
            }

            // Check if the best move gives check
            this.chess.move(bestMoveSan);
            if (this.chess.in_check()) {
                explanation += ' This move also gives check to the opponent\'s king!';
            }
            this.chess.undo();
        }

        // Re-play the player's move (since we undid it for analysis)
        this.chess.move(playerMoveSan);

        return explanation;
    }

    // Undo the player's bad move and play the correct one
    undoAndPlayBest() {
        if (!this.pendingCorrection) return;

        const bestMoveSan = this.pendingCorrection.bestMoveSan;

        // Dismiss the feedback toast
        document.getElementById('moveFeedback').classList.remove('show');

        // Undo the bad move
        this.chess.undo();
        this.moveHistory.pop();

        // Play the best move
        const bestMove = this.chess.move(bestMoveSan);
        if (bestMove) {
            this.lastMoveFrom = bestMove.from;
            this.lastMoveTo = bestMove.to;

            // Add to history as a corrected move
            this.addMoveToHistory(bestMove, { quality: 'corrected' });
            this.updateCapturedPieces();
            this.renderBoard();

            // Show success message
            const analysis = document.getElementById('analysisContent');
            const correctionMsg = `
                <div class="analysis-result good">
                    <div class="analysis-move">✅ Corrected! Now playing: ${bestMoveSan}</div>
                    <div class="analysis-eval">Great learning moment! Remember this pattern for next time.</div>
                </div>
            `;
            analysis.innerHTML = correctionMsg + analysis.innerHTML;

            this.showReward('📚', 'Learned!');

            this.pendingCorrection = null;

            // Now let the engine respond
            if (!this.chess.game_over()) {
                setTimeout(() => this.makeEngineMove(), 300);
            } else {
                this.handleGameEnd();
            }
        }
    }

    // Show the best move highlighted on the board without playing it
    showBestMoveOnBoard(bestMoveSan) {
        // Undo to see from the pre-move position
        this.chess.undo();

        const moves = this.chess.moves({ verbose: true });
        const bestMove = moves.find(m => m.san === bestMoveSan);

        if (bestMove) {
            // Highlight the best move
            this.selectedSquare = bestMove.from;
            this.legalMoves = [bestMove.to];
            this.renderBoard();

            // Flash the correct squares with a special style
            const fromSquareEl = document.querySelector(`[data-square="${bestMove.from}"]`);
            const toSquareEl = document.querySelector(`[data-square="${bestMove.to}"]`);
            if (fromSquareEl) fromSquareEl.classList.add('best-move-highlight');
            if (toSquareEl) toSquareEl.classList.add('best-move-highlight');

            // After 3 seconds, restore the board with the player's move
            setTimeout(() => {
                // Re-play the player's original move
                if (this.pendingCorrection) {
                    this.chess.move(this.pendingCorrection.playerMove.san);
                }
                this.selectedSquare = null;
                this.legalMoves = [];
                this.renderBoard();
            }, 3000);
        } else {
            // Re-play if couldn't find best move
            if (this.pendingCorrection) {
                this.chess.move(this.pendingCorrection.playerMove.san);
            }
        }
    }

    // Continue playing despite the bad move
    continueAfterBadMove() {
        // Dismiss the feedback toast
        document.getElementById('moveFeedback').classList.remove('show');

        this.pendingCorrection = null;

        // Check game end
        if (this.chess.game_over()) {
            this.handleGameEnd();
            return;
        }

        // Let the engine respond
        setTimeout(() => this.makeEngineMove(), 200);
    }

    showReward(emoji, text) {
        const popup = document.getElementById('rewardPopup');
        document.getElementById('rewardEmoji').textContent = emoji;
        document.getElementById('rewardText').textContent = text;
        popup.classList.remove('show');
        void popup.offsetWidth; // Force reflow
        popup.classList.add('show');
        setTimeout(() => popup.classList.remove('show'), 1200);
    }

    showToast(message) {
        const feedbackEl = document.getElementById('moveFeedback');
        const feedbackContent = document.getElementById('feedbackContent');
        feedbackContent.className = 'feedback-content neutral';
        feedbackContent.innerHTML = `<div class="feedback-message">${message}</div>`;
        feedbackEl.classList.add('show');
        setTimeout(() => feedbackEl.classList.remove('show'), 2500);
    }

    updateScore(points, quality) {
        this.score = Math.max(0, this.score + points);

        if (['brilliant', 'good', 'decent'].includes(quality)) {
            this.streak++;
            this.goodMoves++;
            if (this.streak > this.bestStreak) {
                this.bestStreak = this.streak;
            }
        } else if (['mistake', 'blunder'].includes(quality)) {
            this.streak = 0;
        }

        this.updateScoreDisplay();
        this.saveStats();
        this.checkAchievements();
    }

    updateScoreDisplay() {
        document.getElementById('totalScore').textContent = this.score;
        document.getElementById('streakCount').textContent = this.streak;
        document.getElementById('statGamesPlayed').textContent = this.gamesPlayed;
        document.getElementById('statGoodMoves').textContent = this.goodMoves;
        document.getElementById('statBestStreak').textContent = this.bestStreak;
        document.getElementById('statPuzzlesSolved').textContent = this.puzzlesSolved;
    }

    saveStats() {
        localStorage.setItem('chessmind_score', this.score.toString());
        localStorage.setItem('chessmind_bestStreak', this.bestStreak.toString());
        localStorage.setItem('chessmind_goodMoves', this.goodMoves.toString());
        localStorage.setItem('chessmind_gamesPlayed', this.gamesPlayed.toString());
        localStorage.setItem('chessmind_puzzlesSolved', this.puzzlesSolved.toString());
        localStorage.setItem('chessmind_achievements', JSON.stringify(this.achievements));
    }

    // ============================================
    // INSIGHTS
    // ============================================
    showInsight(move) {
        const insightCard = document.getElementById('insightCard');
        const insightContent = document.getElementById('insightContent');

        const category = getMoveCategory(move, this.chess);
        if (!category) return;

        const insight = getRandomInsight(category.category, category.subcategory);
        if (!insight) return;

        insightCard.style.display = 'block';
        insightContent.innerHTML = `
            <div class="strategy-point">
                <span>🧠</span>
                <span>${insight}</span>
            </div>
        `;
    }

    // ============================================
    // MOVE HISTORY
    // ============================================
    addMoveToHistory(move, evaluation) {
        this.moveHistory.push({ move, evaluation });
        this.renderMoveHistory();
    }

    renderMoveHistory() {
        const list = document.getElementById('movesList');
        list.innerHTML = '';

        for (let i = 0; i < this.moveHistory.length; i += 2) {
            const moveNum = Math.floor(i / 2) + 1;
            const entry = document.createElement('div');
            entry.className = 'move-entry';

            let whiteClass = '';
            let blackClass = '';

            if (this.moveHistory[i].evaluation) {
                const q = this.moveHistory[i].evaluation.quality;
                if (['brilliant'].includes(q)) whiteClass = 'brilliant-move';
                else if (['good', 'decent'].includes(q)) whiteClass = 'good-move';
                else if (['mistake', 'blunder'].includes(q)) whiteClass = 'bad-move';
            }

            if (this.moveHistory[i + 1] && this.moveHistory[i + 1].evaluation) {
                const q = this.moveHistory[i + 1].evaluation.quality;
                if (['brilliant'].includes(q)) blackClass = 'brilliant-move';
                else if (['good', 'decent'].includes(q)) blackClass = 'good-move';
                else if (['mistake', 'blunder'].includes(q)) blackClass = 'bad-move';
            }

            entry.innerHTML = `
                <span class="move-number">${moveNum}.</span>
                <span class="move-san ${whiteClass}">${this.moveHistory[i].move.san}</span>
                ${this.moveHistory[i + 1] ? `<span class="move-san ${blackClass}">${this.moveHistory[i + 1].move.san}</span>` : ''}
            `;
            list.appendChild(entry);
        }

        list.scrollTop = list.scrollHeight;
    }

    // ============================================
    // CAPTURED PIECES
    // ============================================
    updateCapturedPieces() {
        const history = this.chess.history({ verbose: true });
        const captured = { w: [], b: [] };

        for (const move of history) {
            if (move.captured) {
                const capturedColor = move.color === 'w' ? 'b' : 'w';
                captured[capturedColor].push(move.captured);
            }
        }

        const pieceOrder = { q: 0, r: 1, b: 2, n: 3, p: 4 };

        document.getElementById('capturedWhite').innerHTML =
            captured.w.sort((a, b) => pieceOrder[a] - pieceOrder[b])
                .map(p => `<span>${PIECES['w' + p]}</span>`).join('');

        document.getElementById('capturedBlack').innerHTML =
            captured.b.sort((a, b) => pieceOrder[a] - pieceOrder[b])
                .map(p => `<span>${PIECES['b' + p]}</span>`).join('');
    }

    // ============================================
    // GAME CONTROLS
    // ============================================
    newGame() {
        this.chess.reset();
        this.selectedSquare = null;
        this.legalMoves = [];
        this.moveHistory = [];
        this.lastMoveFrom = null;
        this.lastMoveTo = null;
        this.streak = 0;
        this.gamesPlayed++;

        document.getElementById('movesList').innerHTML = '';
        document.getElementById('capturedWhite').innerHTML = '';
        document.getElementById('capturedBlack').innerHTML = '';
        document.getElementById('analysisContent').innerHTML = `
            <div class="analysis-placeholder">
                <span class="analysis-icon">♟️</span>
                <p>Make a move to see analysis</p>
            </div>
        `;
        document.getElementById('insightCard').style.display = 'none';

        this.updateScoreDisplay();
        this.saveStats();
        this.renderBoard();
    }

    undoMove() {
        if (this.gameMode === 'puzzle') return;

        // Undo engine move and player move
        this.chess.undo();
        this.chess.undo();
        this.moveHistory.pop();
        this.moveHistory.pop();

        this.selectedSquare = null;
        this.legalMoves = [];

        const history = this.chess.history({ verbose: true });
        if (history.length > 0) {
            const lastMove = history[history.length - 1];
            this.lastMoveFrom = lastMove.from;
            this.lastMoveTo = lastMove.to;
        } else {
            this.lastMoveFrom = null;
            this.lastMoveTo = null;
        }

        this.renderMoveHistory();
        this.updateCapturedPieces();
        this.renderBoard();
    }

    flipBoard() {
        this.isFlipped = !this.isFlipped;
        this.renderBoard();

        // Update coordinates
        const leftCoords = document.querySelector('.board-coords-left');
        const bottomCoords = document.querySelector('.board-coords-bottom');

        if (this.isFlipped) {
            leftCoords.innerHTML = '<span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span>';
            bottomCoords.innerHTML = '<span>h</span><span>g</span><span>f</span><span>e</span><span>d</span><span>c</span><span>b</span><span>a</span>';
        } else {
            leftCoords.innerHTML = '<span>8</span><span>7</span><span>6</span><span>5</span><span>4</span><span>3</span><span>2</span><span>1</span>';
            bottomCoords.innerHTML = '<span>a</span><span>b</span><span>c</span><span>d</span><span>e</span><span>f</span><span>g</span><span>h</span>';
        }
    }

    showHint() {
        const hint = this.engine.getHint();
        if (hint) {
            document.getElementById('hintText').textContent = hint.explanation;

            // Highlight the hint square briefly
            this.selectedSquare = hint.move.from;
            this.legalMoves = [hint.move.to];
            this.renderBoard();

            setTimeout(() => {
                this.selectedSquare = null;
                this.legalMoves = [];
                this.renderBoard();
            }, 2000);
        }
    }

    analyzePosition() {
        const result = this.engine.getBestMove(3);
        const analysis = document.getElementById('analysisContent');

        const evaluation = this.engine.evaluate();
        const evalStr = evaluation > 0 ? `+${(evaluation / 100).toFixed(1)}` : (evaluation / 100).toFixed(1);
        const advantage = evaluation > 50 ? 'White is better' :
            evaluation < -50 ? 'Black is better' : 'Position is roughly equal';

        analysis.innerHTML = `
            <div class="analysis-result neutral">
                <div class="analysis-move">📊 Position Evaluation: ${evalStr}</div>
                <div class="analysis-eval">${advantage}</div>
                ${result.move ? `<div class="analysis-tip">Best move: ${result.move.san}</div>` : ''}
            </div>
        ` + analysis.innerHTML;
    }

    // ============================================
    // PUZZLE MODE
    // ============================================
    loadPuzzle(index) {
        if (index >= CHESS_PUZZLES.length) {
            index = 0;
        }
        this.puzzleIndex = index;
        this.currentPuzzle = CHESS_PUZZLES[index];

        this.chess.load(this.currentPuzzle.fen);
        this.selectedSquare = null;
        this.legalMoves = [];
        this.moveHistory = [];
        this.lastMoveFrom = null;
        this.lastMoveTo = null;

        document.getElementById('movesList').innerHTML = '';
        document.getElementById('capturedWhite').innerHTML = '';
        document.getElementById('capturedBlack').innerHTML = '';

        const analysis = document.getElementById('analysisContent');
        analysis.innerHTML = `
            <div class="analysis-result neutral">
                <div class="analysis-move">🧩 Puzzle: ${this.currentPuzzle.title}</div>
                <div class="analysis-eval">${this.currentPuzzle.description}</div>
                <div class="analysis-tip">Difficulty: ${this.currentPuzzle.difficulty} | Theme: ${this.currentPuzzle.theme}</div>
            </div>
        `;

        document.getElementById('hintText').textContent = 'Need a hint? Click below!';

        this.renderBoard();
    }

    checkPuzzleSolution(move) {
        if (!this.currentPuzzle) return;

        if (move.san === this.currentPuzzle.solution) {
            // Correct!
            this.puzzlesSolved++;
            this.updateScore(30, 'brilliant');
            this.showReward('🎉', '+30');

            const analysis = document.getElementById('analysisContent');
            analysis.innerHTML = `
                <div class="analysis-result brilliant">
                    <div class="analysis-move">🎉 Puzzle Solved!</div>
                    <div class="analysis-eval">Excellent! You found the correct move: ${move.san}</div>
                    <div class="analysis-tip">Click "Next Puzzle" below to continue.</div>
                </div>
            ` + analysis.innerHTML;

            // Show next puzzle button
            setTimeout(() => {
                document.getElementById('hintText').innerHTML = `
                    <strong>Well done!</strong> Ready for the next challenge?
                `;
                document.getElementById('hintBtn').textContent = 'Next Puzzle';
                document.getElementById('hintBtn').onclick = () => {
                    this.loadPuzzle(this.puzzleIndex + 1);
                    document.getElementById('hintBtn').textContent = 'Get Hint';
                    document.getElementById('hintBtn').onclick = () => this.showPuzzleHint();
                };
            }, 500);
        } else {
            // Wrong
            this.chess.undo();
            this.updateScore(-5, 'mistake');

            const analysis = document.getElementById('analysisContent');
            analysis.innerHTML = `
                <div class="analysis-result bad">
                    <div class="analysis-move">❌ Not Quite!</div>
                    <div class="analysis-eval">${move.san} is not the best move here. Try again!</div>
                    <div class="analysis-tip">${this.currentPuzzle.hint}</div>
                </div>
            ` + analysis.innerHTML;

            this.showReward('❌', '-5');
            this.renderBoard();
        }
    }

    showPuzzleHint() {
        if (this.currentPuzzle) {
            document.getElementById('hintText').textContent = this.currentPuzzle.hint;
        }
    }

    // ============================================
    // GRANDMASTER SECTION
    // ============================================
    renderGrandmasters() {
        const grid = document.getElementById('gmGrid');
        grid.innerHTML = '';

        for (const gm of GRANDMASTERS) {
            const card = document.createElement('div');
            card.className = 'gm-card';
            card.innerHTML = `
                <div class="gm-header">
                    <div class="gm-avatar">${gm.avatar}</div>
                    <div class="gm-info">
                        <h3>${gm.name}</h3>
                        <span class="gm-country">${gm.country}</span>
                    </div>
                </div>
                <span class="gm-style">${gm.style}</span>
                <p class="gm-quote">${gm.quote}</p>
                <p style="font-size: 12px; color: var(--text-muted);">${gm.achievements}</p>
                <span class="gm-games-count">${FAMOUS_GAMES[gm.id] ? FAMOUS_GAMES[gm.id].length : 0} famous games available</span>
            `;
            card.addEventListener('click', () => this.showGMGames(gm.id));
            grid.appendChild(card);
        }
    }

    showGMGames(gmId) {
        const games = FAMOUS_GAMES[gmId];
        if (!games) return;

        const gm = GRANDMASTERS.find(g => g.id === gmId);

        document.getElementById('gmGrid').style.display = 'none';
        document.getElementById('famousGames').style.display = 'block';

        const gamesList = document.getElementById('gamesList');
        gamesList.innerHTML = '';

        for (const game of games) {
            const card = document.createElement('div');
            card.className = 'game-card';
            card.innerHTML = `
                <div class="game-title">${game.title}</div>
                <div class="game-players">${game.white} vs ${game.black}</div>
                <div class="game-details">
                    <span class="game-tag">${game.opening}</span>
                    <span>${game.event}</span>
                    <span>${game.year}</span>
                    <span>${game.result}</span>
                </div>
                <div class="game-description">${game.thinking[0]}</div>
            `;
            card.addEventListener('click', () => this.openGameViewer(game));
            gamesList.appendChild(card);
        }
    }

    // ============================================
    // GAME VIEWER
    // ============================================
    openGameViewer(game) {
        this.viewerGame = game;
        this.viewerChess = new Chess();
        this.viewerMoveIndex = -1;
        this.viewerAutoPlaying = false;

        document.getElementById('gameViewerModal').style.display = 'flex';
        document.getElementById('viewerGameTitle').textContent = game.title;
        document.getElementById('viewerGameInfo').textContent = `${game.white} vs ${game.black} — ${game.event}, ${game.year}`;

        // Render moves
        const movesEl = document.getElementById('viewerMoves');
        movesEl.innerHTML = '';
        game.moves.forEach((move, i) => {
            const span = document.createElement('span');
            span.className = 'viewer-move';
            span.textContent = `${Math.floor(i / 2) + 1}${i % 2 === 0 ? '.' : '...'} ${move.san}`;
            span.addEventListener('click', () => this.goToViewerMove(i));
            movesEl.appendChild(span);
        });

        // Show initial commentary
        document.getElementById('viewerCommentary').innerHTML = `
            <p><strong>${game.opening}</strong></p>
            <p>${game.thinking[0]}</p>
        `;
        document.getElementById('viewerThinkingText').textContent = game.thinking[0];

        this.renderViewerBoard();
    }

    renderViewerBoard() {
        const board = document.getElementById('viewerBoard');
        board.innerHTML = '';

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const file = String.fromCharCode(97 + col);
                const rank = 8 - row;
                const squareId = `${file}${rank}`;

                const square = document.createElement('div');
                square.className = `square ${(row + col) % 2 === 0 ? 'light' : 'dark'}`;

                const piece = this.viewerChess.get(squareId);
                if (piece) {
                    const pieceKey = `${piece.color}${piece.type}`;
                    const pieceEl = document.createElement('span');
                    pieceEl.className = 'piece';
                    pieceEl.textContent = PIECES[pieceKey];
                    square.appendChild(pieceEl);
                }

                board.appendChild(square);
            }
        }
    }

    goToViewerMove(targetIndex) {
        // Reset if going backwards
        if (targetIndex <= this.viewerMoveIndex) {
            this.viewerChess.reset();
            this.viewerMoveIndex = -1;
        }

        // Play moves up to target
        while (this.viewerMoveIndex < targetIndex) {
            this.viewerMoveIndex++;
            const moveData = this.viewerGame.moves[this.viewerMoveIndex];
            this.viewerChess.move(moveData.san);
        }

        // Update board
        this.renderViewerBoard();

        // Update active move
        const moveEls = document.querySelectorAll('.viewer-move');
        moveEls.forEach((el, i) => {
            el.classList.toggle('active', i === targetIndex);
        });

        // Update commentary
        const moveData = this.viewerGame.moves[targetIndex];
        const commentary = document.getElementById('viewerCommentary');
        if (moveData.comment) {
            commentary.innerHTML = `<p><strong>Move ${Math.floor(targetIndex / 2) + 1}: ${moveData.san}</strong></p><p>${moveData.comment}</p>`;
        } else {
            commentary.innerHTML = `<p><strong>Move ${Math.floor(targetIndex / 2) + 1}: ${moveData.san}</strong></p>`;
        }

        // Update thinking
        const thinkingIndex = Math.min(
            Math.floor(targetIndex / (this.viewerGame.moves.length / this.viewerGame.thinking.length)),
            this.viewerGame.thinking.length - 1
        );
        document.getElementById('viewerThinkingText').textContent = this.viewerGame.thinking[thinkingIndex];
    }

    viewerFirst() {
        this.viewerChess.reset();
        this.viewerMoveIndex = -1;
        this.renderViewerBoard();
        document.querySelectorAll('.viewer-move').forEach(el => el.classList.remove('active'));
        document.getElementById('viewerCommentary').innerHTML = '<p>Starting position</p>';
    }

    viewerPrev() {
        if (this.viewerMoveIndex > 0) {
            this.goToViewerMove(this.viewerMoveIndex - 1);
        } else if (this.viewerMoveIndex === 0) {
            this.viewerFirst();
        }
    }

    viewerNext() {
        if (this.viewerMoveIndex < this.viewerGame.moves.length - 1) {
            this.goToViewerMove(this.viewerMoveIndex + 1);
        }
    }

    viewerLast() {
        this.goToViewerMove(this.viewerGame.moves.length - 1);
    }

    toggleAutoplay() {
        this.viewerAutoPlaying = !this.viewerAutoPlaying;
        const btn = document.getElementById('viewerAutoplay');

        if (this.viewerAutoPlaying) {
            btn.textContent = '⏸ Stop';
            this.autoplayInterval = setInterval(() => {
                if (this.viewerMoveIndex < this.viewerGame.moves.length - 1) {
                    this.viewerNext();
                } else {
                    this.toggleAutoplay();
                }
            }, 2000);
        } else {
            btn.textContent = '▶️ Auto';
            clearInterval(this.autoplayInterval);
        }
    }

    // ============================================
    // ACHIEVEMENTS
    // ============================================
    renderAchievements() {
        const grid = document.getElementById('achievementsGrid');
        const achievementDefs = [
            { id: 'first_move', icon: '♟️', name: 'First Steps', desc: 'Play your first chess move', condition: () => this.goodMoves >= 1 },
            { id: 'five_good', icon: '⭐', name: 'Rising Star', desc: 'Make 5 good moves', condition: () => this.goodMoves >= 5 },
            { id: 'twenty_good', icon: '🌟', name: 'Shining Bright', desc: 'Make 20 good moves', condition: () => this.goodMoves >= 20 },
            { id: 'fifty_good', icon: '💫', name: 'Star Player', desc: 'Make 50 good moves', condition: () => this.goodMoves >= 50 },
            { id: 'streak_3', icon: '🔥', name: 'On Fire', desc: 'Get a streak of 3 good moves', condition: () => this.bestStreak >= 3 },
            { id: 'streak_5', icon: '🔥', name: 'Burning Bright', desc: 'Get a streak of 5 good moves', condition: () => this.bestStreak >= 5 },
            { id: 'streak_10', icon: '💥', name: 'Unstoppable', desc: 'Get a streak of 10 good moves', condition: () => this.bestStreak >= 10 },
            { id: 'puzzle_1', icon: '🧩', name: 'Puzzle Solver', desc: 'Solve your first puzzle', condition: () => this.puzzlesSolved >= 1 },
            { id: 'puzzle_5', icon: '🧩', name: 'Puzzle Master', desc: 'Solve 5 puzzles', condition: () => this.puzzlesSolved >= 5 },
            { id: 'score_100', icon: '💰', name: 'Century', desc: 'Reach 100 points', condition: () => this.score >= 100 },
            { id: 'score_500', icon: '🏆', name: 'Grand Score', desc: 'Reach 500 points', condition: () => this.score >= 500 },
            { id: 'games_5', icon: '🎮', name: 'Regular Player', desc: 'Play 5 games', condition: () => this.gamesPlayed >= 5 },
        ];

        grid.innerHTML = '';

        for (const ach of achievementDefs) {
            const unlocked = ach.condition();
            if (unlocked) this.achievements[ach.id] = true;

            const card = document.createElement('div');
            card.className = `achievement-card ${unlocked ? 'unlocked' : 'locked'}`;

            let progress = 0;
            if (ach.id.startsWith('score_')) {
                const target = parseInt(ach.id.split('_')[1]);
                progress = Math.min(100, (this.score / target) * 100);
            } else if (ach.id.startsWith('streak_')) {
                const target = parseInt(ach.id.split('_')[1]);
                progress = Math.min(100, (this.bestStreak / target) * 100);
            } else if (ach.id.startsWith('puzzle_')) {
                const target = parseInt(ach.id.split('_')[1]);
                progress = Math.min(100, (this.puzzlesSolved / target) * 100);
            } else {
                progress = unlocked ? 100 : Math.min(99, (this.goodMoves / 50) * 100);
            }

            card.innerHTML = `
                <span class="achievement-icon">${unlocked ? ach.icon : '🔒'}</span>
                <div class="achievement-info">
                    <h4>${ach.name}</h4>
                    <p>${ach.desc}</p>
                    <div class="achievement-progress">
                        <div class="achievement-progress-bar" style="width: ${progress}%"></div>
                    </div>
                </div>
            `;
            grid.appendChild(card);
        }
    }

    checkAchievements() {
        this.renderAchievements();
    }

    // ============================================
    // GAME END
    // ============================================
    handleGameEnd() {
        let title, message;

        if (this.chess.in_checkmate()) {
            if (this.chess.turn() === 'b') {
                title = '🎉 Checkmate! You Win!';
                message = 'Congratulations! You delivered checkmate!';
                this.updateScore(50, 'brilliant');
                this.showReward('🏆', '+50');
            } else {
                title = '😞 Checkmate! You Lost';
                message = 'Don\'t worry! Every loss is a learning opportunity.';
            }
        } else if (this.chess.in_draw()) {
            title = '🤝 Draw!';
            message = 'The game ended in a draw.';
            this.updateScore(10, 'decent');
        } else if (this.chess.in_stalemate()) {
            title = '🤝 Stalemate!';
            message = 'No legal moves available - it\'s a stalemate.';
        } else if (this.chess.in_threefold_repetition()) {
            title = '🔄 Draw by Repetition';
            message = 'The same position occurred three times.';
        }

        const analysis = document.getElementById('analysisContent');
        analysis.innerHTML = `
            <div class="analysis-result ${this.chess.turn() === 'b' ? 'good' : 'bad'}">
                <div class="analysis-move">${title}</div>
                <div class="analysis-eval">${message}</div>
                <div class="analysis-tip">Click New Game to play again!</div>
            </div>
        ` + analysis.innerHTML;
    }

    // ============================================
    // MODE SWITCHING
    // ============================================
    setMode(mode) {
        this.gameMode = mode;

        // Update mode buttons
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === mode);
        });

        // Reset game for new mode
        if (mode === 'practice') {
            this.newGame();
            document.getElementById('hintBtn').textContent = 'Get Hint';
            document.getElementById('hintBtn').onclick = () => this.showHint();
            document.getElementById('whitePlayerName').textContent = 'You';
            document.getElementById('blackPlayerName').textContent = 'Computer';
        } else if (mode === 'puzzle') {
            this.loadPuzzle(this.puzzleIndex);
            document.getElementById('hintBtn').textContent = 'Get Hint';
            document.getElementById('hintBtn').onclick = () => this.showPuzzleHint();
            document.getElementById('whitePlayerName').textContent = 'Puzzle';
            document.getElementById('blackPlayerName').textContent = '';
        } else if (mode === 'grandmaster') {
            this.newGame();
            document.getElementById('whitePlayerName').textContent = 'Study Mode';
            document.getElementById('blackPlayerName').textContent = '';
            const analysis = document.getElementById('analysisContent');
            analysis.innerHTML = `
                <div class="analysis-result neutral">
                    <div class="analysis-move">♛ Grandmaster Study Mode</div>
                    <div class="analysis-eval">Go to the "Grandmaster Games" tab to select a game to study.</div>
                </div>
            `;
        }
    }

    // ============================================
    // BACKGROUND PARTICLES
    // ============================================
    createParticles() {
        const container = document.getElementById('bgParticles');
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: absolute;
                width: ${Math.random() * 4 + 1}px;
                height: ${Math.random() * 4 + 1}px;
                background: rgba(99, 102, 241, ${Math.random() * 0.3 + 0.1});
                border-radius: 50%;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: particleFloat ${Math.random() * 10 + 10}s ease-in-out infinite;
                animation-delay: ${Math.random() * 5}s;
            `;
            container.appendChild(particle);
        }

        // Add particle animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes particleFloat {
                0%, 100% { transform: translate(0, 0); opacity: 0.3; }
                25% { transform: translate(${Math.random() * 100 - 50}px, ${Math.random() * 100 - 50}px); opacity: 0.8; }
                50% { transform: translate(${Math.random() * 100 - 50}px, ${Math.random() * 100 - 50}px); opacity: 0.4; }
                75% { transform: translate(${Math.random() * 100 - 50}px, ${Math.random() * 100 - 50}px); opacity: 0.7; }
            }
        `;
        document.head.appendChild(style);
    }

    // ============================================
    // EVENT LISTENERS
    // ============================================
    setupEventListeners() {
        // Navigation tabs
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');

                document.querySelectorAll('.tab-content').forEach(s => s.classList.remove('active'));
                document.getElementById(`${tab.dataset.tab}Section`).classList.add('active');
            });
        });

        // Game mode buttons
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', () => this.setMode(btn.dataset.mode));
        });

        // Board controls
        document.getElementById('btnFlip').addEventListener('click', () => this.flipBoard());
        document.getElementById('btnUndo').addEventListener('click', () => this.undoMove());
        document.getElementById('btnNewGame').addEventListener('click', () => this.newGame());
        document.getElementById('btnAnalyze').addEventListener('click', () => this.analyzePosition());

        // Hint
        document.getElementById('hintBtn').addEventListener('click', () => this.showHint());

        // GM section
        document.getElementById('btnBackToGMs').addEventListener('click', () => {
            document.getElementById('gmGrid').style.display = 'grid';
            document.getElementById('famousGames').style.display = 'none';
        });

        // Game viewer controls
        document.getElementById('closeGameViewer').addEventListener('click', () => {
            document.getElementById('gameViewerModal').style.display = 'none';
            if (this.viewerAutoPlaying) this.toggleAutoplay();
        });
        document.getElementById('viewerFirst').addEventListener('click', () => this.viewerFirst());
        document.getElementById('viewerPrev').addEventListener('click', () => this.viewerPrev());
        document.getElementById('viewerNext').addEventListener('click', () => this.viewerNext());
        document.getElementById('viewerLast').addEventListener('click', () => this.viewerLast());
        document.getElementById('viewerAutoplay').addEventListener('click', () => this.toggleAutoplay());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (document.getElementById('gameViewerModal').style.display === 'flex') {
                if (e.key === 'ArrowLeft') this.viewerPrev();
                if (e.key === 'ArrowRight') this.viewerNext();
                if (e.key === 'Escape') {
                    document.getElementById('gameViewerModal').style.display = 'none';
                    if (this.viewerAutoPlaying) this.toggleAutoplay();
                }
            }
        });
    }
}

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    window.app = new ChessMindApp();
});
