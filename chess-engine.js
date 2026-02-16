/* ============================================
   ChessMind — Chess Engine & Move Evaluation
   ============================================ */

// Piece values for evaluation
const PIECE_VALUES = {
    p: 100,   // pawn
    n: 320,   // knight
    b: 330,   // bishop
    r: 500,   // rook
    q: 900,   // queen
    k: 20000  // king
};

// Piece-square tables for positional evaluation
const PST = {
    p: [
        0, 0, 0, 0, 0, 0, 0, 0,
        50, 50, 50, 50, 50, 50, 50, 50,
        10, 10, 20, 30, 30, 20, 10, 10,
        5, 5, 10, 25, 25, 10, 5, 5,
        0, 0, 0, 20, 20, 0, 0, 0,
        5, -5, -10, 0, 0, -10, -5, 5,
        5, 10, 10, -20, -20, 10, 10, 5,
        0, 0, 0, 0, 0, 0, 0, 0
    ],
    n: [
        -50, -40, -30, -30, -30, -30, -40, -50,
        -40, -20, 0, 0, 0, 0, -20, -40,
        -30, 0, 10, 15, 15, 10, 0, -30,
        -30, 5, 15, 20, 20, 15, 5, -30,
        -30, 0, 15, 20, 20, 15, 0, -30,
        -30, 5, 10, 15, 15, 10, 5, -30,
        -40, -20, 0, 5, 5, 0, -20, -40,
        -50, -40, -30, -30, -30, -30, -40, -50
    ],
    b: [
        -20, -10, -10, -10, -10, -10, -10, -20,
        -10, 0, 0, 0, 0, 0, 0, -10,
        -10, 0, 10, 10, 10, 10, 0, -10,
        -10, 5, 5, 10, 10, 5, 5, -10,
        -10, 0, 10, 10, 10, 10, 0, -10,
        -10, 10, 10, 10, 10, 10, 10, -10,
        -10, 5, 0, 0, 0, 0, 5, -10,
        -20, -10, -10, -10, -10, -10, -10, -20
    ],
    r: [
        0, 0, 0, 0, 0, 0, 0, 0,
        5, 10, 10, 10, 10, 10, 10, 5,
        -5, 0, 0, 0, 0, 0, 0, -5,
        -5, 0, 0, 0, 0, 0, 0, -5,
        -5, 0, 0, 0, 0, 0, 0, -5,
        -5, 0, 0, 0, 0, 0, 0, -5,
        -5, 0, 0, 0, 0, 0, 0, -5,
        0, 0, 0, 5, 5, 0, 0, 0
    ],
    q: [
        -20, -10, -10, -5, -5, -10, -10, -20,
        -10, 0, 0, 0, 0, 0, 0, -10,
        -10, 0, 5, 5, 5, 5, 0, -10,
        -5, 0, 5, 5, 5, 5, 0, -5,
        0, 0, 5, 5, 5, 5, 0, -5,
        -10, 5, 5, 5, 5, 5, 0, -10,
        -10, 0, 5, 0, 0, 0, 0, -10,
        -20, -10, -10, -5, -5, -10, -10, -20
    ],
    k: [
        -30, -40, -40, -50, -50, -40, -40, -30,
        -30, -40, -40, -50, -50, -40, -40, -30,
        -30, -40, -40, -50, -50, -40, -40, -30,
        -30, -40, -40, -50, -50, -40, -40, -30,
        -20, -30, -30, -40, -40, -30, -30, -20,
        -10, -20, -20, -20, -20, -20, -20, -10,
        20, 20, 0, 0, 0, 0, 20, 20,
        20, 30, 10, 0, 0, 10, 30, 20
    ]
};

class ChessEngine {
    constructor(chess) {
        this.chess = chess;
        this.nodesSearched = 0;
    }

    // Evaluate the board position
    evaluate() {
        const board = this.chess.board();
        let score = 0;

        for (let i = 0; i < 8; i++) {
            for (let j = 0; j < 8; j++) {
                const piece = board[i][j];
                if (piece) {
                    const value = PIECE_VALUES[piece.type];
                    const pstIndex = piece.color === 'w' ? (i * 8 + j) : ((7 - i) * 8 + j);
                    const positional = PST[piece.type][pstIndex];

                    if (piece.color === 'w') {
                        score += value + positional;
                    } else {
                        score -= value + positional;
                    }
                }
            }
        }

        // Mobility bonus
        const currentTurn = this.chess.turn();
        const mobility = this.chess.moves().length;
        score += (currentTurn === 'w' ? 1 : -1) * mobility * 2;

        return score;
    }

    // Minimax with Alpha-Beta Pruning
    minimax(depth, alpha, beta, isMaximizing) {
        this.nodesSearched++;

        if (depth === 0 || this.chess.game_over()) {
            return this.evaluate();
        }

        const moves = this.chess.moves();

        if (isMaximizing) {
            let maxEval = -Infinity;
            for (const move of moves) {
                this.chess.move(move);
                const evaluation = this.minimax(depth - 1, alpha, beta, false);
                this.chess.undo();
                maxEval = Math.max(maxEval, evaluation);
                alpha = Math.max(alpha, evaluation);
                if (beta <= alpha) break;
            }
            return maxEval;
        } else {
            let minEval = Infinity;
            for (const move of moves) {
                this.chess.move(move);
                const evaluation = this.minimax(depth - 1, alpha, beta, true);
                this.chess.undo();
                minEval = Math.min(minEval, evaluation);
                beta = Math.min(beta, evaluation);
                if (beta <= alpha) break;
            }
            return minEval;
        }
    }

    // Find the best move for the engine
    getBestMove(depth = 3) {
        this.nodesSearched = 0;
        const isWhite = this.chess.turn() === 'w';
        const moves = this.chess.moves({ verbose: true });
        let bestMove = null;
        let bestScore = isWhite ? -Infinity : Infinity;

        // Sort moves for better alpha-beta pruning
        const sortedMoves = this.sortMoves(moves);

        for (const move of sortedMoves) {
            this.chess.move(move.san);
            const score = this.minimax(depth - 1, -Infinity, Infinity, !isWhite);
            this.chess.undo();

            if (isWhite) {
                if (score > bestScore) {
                    bestScore = score;
                    bestMove = move;
                }
            } else {
                if (score < bestScore) {
                    bestScore = score;
                    bestMove = move;
                }
            }
        }

        return { move: bestMove, score: bestScore, nodes: this.nodesSearched };
    }

    // Sort moves for better pruning (captures and checks first)
    sortMoves(moves) {
        return moves.sort((a, b) => {
            let scoreA = 0, scoreB = 0;

            if (a.captured) scoreA += PIECE_VALUES[a.captured] * 10;
            if (b.captured) scoreB += PIECE_VALUES[b.captured] * 10;

            if (a.flags.includes('p')) scoreA += 800;
            if (b.flags.includes('p')) scoreB += 800;

            return scoreB - scoreA;
        });
    }

    // Evaluate a specific move the player made
    evaluatePlayerMove(moveSan) {
        // Get the best move for comparison (depth 2 is fast and sufficient)
        const bestResult = this.getBestMove(2);

        // Make the player's move and evaluate
        this.chess.move(moveSan);
        const playerBoard = this.evaluate();
        this.chess.undo();

        // Make the best move and evaluate
        if (bestResult.move) {
            this.chess.move(bestResult.move.san);
            const bestBoard = this.evaluate();
            this.chess.undo();

            let diff = Math.abs(playerBoard - bestBoard);

            // Apply teaching penalties for common beginner mistakes
            const moveCount = this.chess.history().length;
            const moves = this.chess.moves({ verbose: true });
            const playerMove = moves.find(m => m.san === moveSan);

            if (playerMove && moveCount < 12) {
                // Opening phase penalties
                // Penalize non-central pawn moves in the opening (a3, h3, a4, h4, etc.)
                if (playerMove.piece === 'p') {
                    const file = playerMove.to[0];
                    if (['a', 'b', 'g', 'h'].includes(file) && !playerMove.captured) {
                        diff += 40; // Edge pawn pushes waste tempo
                    }
                }
                // Heavily penalize early king moves (not castling)
                if (playerMove.piece === 'k' && !playerMove.flags.includes('k') && !playerMove.flags.includes('q')) {
                    diff += 80; // Moving king early is a serious mistake
                }
                // Penalize moving same piece twice before developing others
                if (playerMove.piece === 'q' && moveCount < 6) {
                    diff += 30; // Early queen moves are typically bad
                }
            }

            // Determine move quality (tighter thresholds for better teaching)
            if (moveSan === bestResult.move.san) {
                return { quality: 'brilliant', diff: 0, bestMove: bestResult.move.san };
            } else if (diff < 15) {
                return { quality: 'good', diff, bestMove: bestResult.move.san };
            } else if (diff < 40) {
                return { quality: 'decent', diff, bestMove: bestResult.move.san };
            } else if (diff < 100) {
                return { quality: 'inaccuracy', diff, bestMove: bestResult.move.san };
            } else if (diff < 250) {
                return { quality: 'mistake', diff, bestMove: bestResult.move.san };
            } else {
                return { quality: 'blunder', diff, bestMove: bestResult.move.san };
            }
        }

        return { quality: 'unknown', diff: 0, bestMove: moveSan };
    }

    // Get positional hints
    getHint() {
        const result = this.getBestMove(2);
        if (!result.move) return null;

        const move = result.move;
        let explanation = '';

        if (move.captured) {
            explanation = `Consider capturing the ${this.getPieceName(move.captured)} on ${move.to}. `;
        }

        if (move.piece === 'p' && (move.to[1] === '7' || move.to[1] === '8' || move.to[1] === '1' || move.to[1] === '2')) {
            explanation += 'Push your pawn forward — it\'s getting closer to promotion! ';
        }

        // Check if the move develops a piece
        if (['n', 'b'].includes(move.piece) && ['1', '2', '8', '7'].includes(move.from[1])) {
            explanation += `Develop your ${this.getPieceName(move.piece)} to a more active square. `;
        }

        // Center control
        if (['d4', 'd5', 'e4', 'e5', 'c4', 'c5'].includes(move.to)) {
            explanation += 'This move helps control the center of the board. ';
        }

        if (!explanation) {
            explanation = `Try moving your ${this.getPieceName(move.piece)} to ${move.to}. `;
        }

        return {
            move: move,
            explanation: explanation.trim(),
            san: move.san
        };
    }

    getPieceName(piece) {
        const names = {
            p: 'pawn', n: 'knight', b: 'bishop',
            r: 'rook', q: 'queen', k: 'king'
        };
        return names[piece] || piece;
    }
}

// Chess teaching insights based on move type and position
const CHESS_INSIGHTS = {
    opening: {
        center_control: [
            "Controlling the center with pawns (e4, d4) is fundamental. It gives your pieces more room to maneuver.",
            "Viswanathan Anand often played 1.e4, believing in active, dynamic play from the very start.",
            "Bobby Fischer called 1.e4 'best by test.' A strong center leads to strong piece activity."
        ],
        development: [
            "Knights before bishops! Develop your knights first as they have fewer ideal squares.",
            "Anand's rapid development style was key to his world championship victories.",
            "Garry Kasparov emphasized that 'chess is not about pieces, it's about ideas.' Develop with purpose!"
        ],
        castling: [
            "Castle early to protect your king! Anand was known for timely castling.",
            "Leaving your king in the center too long is one of the most common beginner mistakes.",
            "After castling, your rook becomes more active along the central files."
        ]
    },
    middlegame: {
        tactics: [
            "Look for tactical patterns like forks, pins, and skewers. They decide most games!",
            "Anand's calculating ability was legendary — he could see 15+ moves deep in critical positions.",
            "Magnus Carlsen says: 'I think tactics are underestimated. You need to be sharp!'"
        ],
        planning: [
            "Every move should have a purpose. Ask yourself: 'What does this move accomplish?'",
            "Anatoly Karpov was the master of small advantages, building up pressure move by move.",
            "José Raúl Capablanca once said: 'You may learn much more from a game you lose than from a game you win.'"
        ],
        piece_activity: [
            "Active pieces are happy pieces! Aim to place your pieces on their best squares.",
            "Mikhail Tal believed in keeping all pieces maximally active, even at material cost.",
            "A knight on the rim is dim — keep your pieces centralized for maximum impact."
        ]
    },
    endgame: {
        king_activity: [
            "In the endgame, your king becomes a fighting piece! Centralize it.",
            "Anand's endgame technique was refined through years of study of Capablanca's games.",
            "The opposition (kings facing each other with one square between) is crucial in king and pawn endings."
        ],
        pawn_structure: [
            "Passed pawns must be pushed! They are one of the most powerful advantages in endgames.",
            "Connected passed pawns are incredibly strong — even a rook can struggle against them.",
            "Study endgames! As Capablanca said: 'In order to improve your game, you must study the endgame before everything else.'"
        ]
    },
    general: [
        "Viswanathan Anand: 'I think the nature of chess itself is a constant learning journey.'",
        "Garry Kasparov: 'The ability to work hard for days on end, looking for the best solution, is a key quality.'",
        "Bobby Fischer: 'Chess demands total concentration and a love for the game.'",
        "Magnus Carlsen: 'I am not the greatest. I just play the moves that are best in the position.'",
        "Mikhail Tal: 'You must take your opponent into a deep dark forest where 2+2=5.'",
        "Anatoly Karpov: 'Chess is everything – art, science, and sport.'",
        "Vladimir Kramnik: 'Chess is a very logical game. The more you study, the more patterns you recognize.'"
    ]
};

// Get a random insight
function getRandomInsight(category, subcategory) {
    if (subcategory && CHESS_INSIGHTS[category] && CHESS_INSIGHTS[category][subcategory]) {
        const insights = CHESS_INSIGHTS[category][subcategory];
        return insights[Math.floor(Math.random() * insights.length)];
    }
    if (CHESS_INSIGHTS[category] && Array.isArray(CHESS_INSIGHTS[category])) {
        return CHESS_INSIGHTS[category][Math.floor(Math.random() * CHESS_INSIGHTS[category].length)];
    }
    const general = CHESS_INSIGHTS.general;
    return general[Math.floor(Math.random() * general.length)];
}

// Determine game phase
function getGamePhase(chess) {
    const moves = chess.history().length;
    const board = chess.board();
    let pieceCount = 0;

    for (const row of board) {
        for (const square of row) {
            if (square && square.type !== 'k' && square.type !== 'p') {
                pieceCount++;
            }
        }
    }

    if (moves < 10) return 'opening';
    if (pieceCount <= 6) return 'endgame';
    return 'middlegame';
}

// Get move category for insights
function getMoveCategory(move, chess) {
    if (!move) return null;

    const phase = getGamePhase(chess);

    // Castling
    if (move.flags && (move.flags.includes('k') || move.flags.includes('q'))) {
        return { category: 'opening', subcategory: 'castling' };
    }

    // Center control
    if (['d4', 'd5', 'e4', 'e5'].includes(move.to) && move.piece === 'p') {
        return { category: 'opening', subcategory: 'center_control' };
    }

    // Development
    if (['n', 'b'].includes(move.piece) && chess.history().length < 15) {
        return { category: 'opening', subcategory: 'development' };
    }

    // Tactics (captures)
    if (move.captured) {
        return { category: 'middlegame', subcategory: 'tactics' };
    }

    // Endgame king activity
    if (phase === 'endgame' && move.piece === 'k') {
        return { category: 'endgame', subcategory: 'king_activity' };
    }

    // General by phase
    if (phase === 'middlegame') {
        return { category: 'middlegame', subcategory: 'planning' };
    }

    return { category: phase, subcategory: null };
}

// Puzzle definitions
const CHESS_PUZZLES = [
    {
        id: 1,
        title: "Scholar's Mate Defense",
        fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
        description: "White is threatening Scholar's Mate (Qxf7#). Find the move that defends and develops!",
        solution: "g6",
        hint: "Block the queen's attack on f7 while developing your pawn structure.",
        difficulty: "Beginner",
        theme: "Defense"
    },
    {
        id: 2,
        title: "Back Rank Mate",
        fen: "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
        description: "White to play and deliver checkmate in one move!",
        solution: "Re8#",
        hint: "The black king is trapped on the back rank. Use your rook!",
        difficulty: "Beginner",
        theme: "Checkmate Pattern"
    },
    {
        id: 3,
        title: "Knight Fork",
        fen: "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
        description: "Find the knight fork that attacks two pieces at once!",
        solution: "Ng5",
        hint: "Move your knight to attack both f7 and the queen's side.",
        difficulty: "Intermediate",
        theme: "Tactics"
    },
    {
        id: 4,
        title: "Pin to Win",
        fen: "rn1qkbnr/ppp2ppp/4p3/3pPb2/3P4/8/PPP2PPP/RNBQKBNR w KQkq - 0 4",
        description: "Find the move that pins a piece to the king!",
        solution: "Bb5+",
        hint: "Use your bishop to create a pin along the diagonal.",
        difficulty: "Intermediate",
        theme: "Pin"
    },
    {
        id: 5,
        title: "Anand's Sacrifice Pattern",
        fen: "r1b1k2r/ppppqppp/2n2n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQkq - 4 5",
        description: "Like Anand in many of his games, find the sacrifice that opens up the position!",
        solution: "Bxf7+",
        hint: "Sometimes you need to sacrifice material to gain a huge positional advantage. Look at f7!",
        difficulty: "Advanced",
        theme: "Sacrifice"
    },
    {
        id: 6,
        title: "Smothered Mate",
        fen: "r1b3kr/ppp2Npp/8/3p4/3Pn2q/3B4/PPP2PPP/R1BQK2R w KQ - 0 1",
        description: "Find the smothered mate pattern — one of chess's most beautiful checkmate patterns!",
        solution: "Nh6#",
        hint: "The king is surrounded by its own pieces. Your knight can deliver the final blow!",
        difficulty: "Advanced",
        theme: "Checkmate Pattern"
    },
    {
        id: 7,
        title: "Discovered Attack",
        fen: "rnbqk2r/pppp1ppp/4pn2/8/1bPP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 2 4",
        description: "Find the discovered attack that wins material!",
        solution: "e3",
        hint: "Moving one piece can reveal an attack by another piece behind it.",
        difficulty: "Intermediate",
        theme: "Tactics"
    },
    {
        id: 8,
        title: "Pawn Promotion Tactics",
        fen: "8/2P2k2/8/8/8/8/6K1/8 w - - 0 1",
        description: "Your pawn is one step from promotion. What's the best move?",
        solution: "c8=Q",
        hint: "Promote your pawn! But think about which piece to promote to.",
        difficulty: "Beginner",
        theme: "Endgame"
    }
];
