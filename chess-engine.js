class ChessEngine {
    constructor() {
        this.board = this.initializeBoard();
        this.currentTurn = 'white';
        this.gameStatus = 'active'; // active, check, checkmate, stalemate, draw
        this.moveHistory = [];
        this.selectedSquare = null;
        this.lastMove = null;
        
        // Piece values for evaluation
        this.pieceValues = {
            'p': -1, 'r': -5, 'n': -3, 'b': -3, 'q': -9, 'k': -1000,
            'P': 1, 'R': 5, 'N': 3, 'B': 3, 'Q': 9, 'K': 1000
        };
    }

    initializeBoard() {
        return [
            ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
            ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
            ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R']
        ];
    }

    // Convert board position to algebraic notation (e.g., [0,0] -> "a8")
    positionToAlgebraic(row, col) {
        return String.fromCharCode(97 + col) + (8 - row);
    }

    // Convert algebraic notation to board position (e.g., "e4" -> [4,4])
    algebraicToPosition(algebraic) {
        const col = algebraic.charCodeAt(0) - 97;
        const row = 8 - parseInt(algebraic[1]);
        return [row, col];
    }

    // Get piece at position
    getPiece(row, col) {
        if (row < 0 || row > 7 || col < 0 || col > 7) return null;
        return this.board[row][col];
    }

    // Check if piece belongs to current player
    isCurrentPlayerPiece(piece) {
        if (!piece) return false;
        return this.currentTurn === 'white' ? piece === piece.toUpperCase() : piece === piece.toLowerCase();
    }

    // Check if piece belongs to opponent
    isOpponentPiece(piece) {
        if (!piece) return false;
        return this.currentTurn === 'white' ? piece === piece.toLowerCase() : piece === piece.toUpperCase();
    }

    // Generate legal moves for a piece at given position
    getLegalMoves(row, col) {
        const piece = this.getPiece(row, col);
        if (!piece || !this.isCurrentPlayerPiece(piece)) return [];

        const moves = [];
        const pieceType = piece.toLowerCase();

        switch (pieceType) {
            case 'p':
                moves.push(...this.getPawnMoves(row, col));
                break;
            case 'r':
                moves.push(...this.getRookMoves(row, col));
                break;
            case 'n':
                moves.push(...this.getKnightMoves(row, col));
                break;
            case 'b':
                moves.push(...this.getBishopMoves(row, col));
                break;
            case 'q':
                moves.push(...this.getQueenMoves(row, col));
                break;
            case 'k':
                moves.push(...this.getKingMoves(row, col));
                break;
        }

        // Filter out moves that would put own king in check
        return moves.filter(move => !this.wouldBeInCheck(row, col, move[0], move[1]));
    }

    getPawnMoves(row, col) {
        const moves = [];
        const piece = this.getPiece(row, col);
        const isWhite = piece === piece.toUpperCase();
        const direction = isWhite ? -1 : 1;
        const startRow = isWhite ? 6 : 1;

        // Forward move
        if (!this.getPiece(row + direction, col)) {
            moves.push([row + direction, col]);
            
            // Double move from starting position
            if (row === startRow && !this.getPiece(row + 2 * direction, col)) {
                moves.push([row + 2 * direction, col]);
            }
        }

        // Captures
        for (const colOffset of [-1, 1]) {
            const newCol = col + colOffset;
            const targetPiece = this.getPiece(row + direction, newCol);
            if (targetPiece && this.isOpponentPiece(targetPiece)) {
                moves.push([row + direction, newCol]);
            }
        }

        return moves;
    }

    getRookMoves(row, col) {
        const moves = [];
        const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];

        for (const [dRow, dCol] of directions) {
            for (let i = 1; i < 8; i++) {
                const newRow = row + i * dRow;
                const newCol = col + i * dCol;
                const targetPiece = this.getPiece(newRow, newCol);

                if (targetPiece === null) {
                    moves.push([newRow, newCol]);
                } else if (this.isOpponentPiece(targetPiece)) {
                    moves.push([newRow, newCol]);
                    break;
                } else {
                    break;
                }
            }
        }

        return moves;
    }

    getBishopMoves(row, col) {
        const moves = [];
        const directions = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

        for (const [dRow, dCol] of directions) {
            for (let i = 1; i < 8; i++) {
                const newRow = row + i * dRow;
                const newCol = col + i * dCol;
                const targetPiece = this.getPiece(newRow, newCol);

                if (targetPiece === null) {
                    moves.push([newRow, newCol]);
                } else if (this.isOpponentPiece(targetPiece)) {
                    moves.push([newRow, newCol]);
                    break;
                } else {
                    break;
                }
            }
        }

        return moves;
    }

    getKnightMoves(row, col) {
        const moves = [];
        const knightMoves = [
            [-2, -1], [-2, 1], [-1, -2], [-1, 2],
            [1, -2], [1, 2], [2, -1], [2, 1]
        ];

        for (const [dRow, dCol] of knightMoves) {
            const newRow = row + dRow;
            const newCol = col + dCol;
            const targetPiece = this.getPiece(newRow, newCol);

            if (targetPiece === null || this.isOpponentPiece(targetPiece)) {
                moves.push([newRow, newCol]);
            }
        }

        return moves;
    }

    getQueenMoves(row, col) {
        return [...this.getRookMoves(row, col), ...this.getBishopMoves(row, col)];
    }

    getKingMoves(row, col) {
        const moves = [];
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];

        for (const [dRow, dCol] of directions) {
            const newRow = row + dRow;
            const newCol = col + dCol;
            const targetPiece = this.getPiece(newRow, newCol);

            if (targetPiece === null || this.isOpponentPiece(targetPiece)) {
                moves.push([newRow, newCol]);
            }
        }

        return moves;
    }

    // Check if a move would put the current player's king in check
    wouldBeInCheck(fromRow, fromCol, toRow, toCol) {
        // Make temporary move
        const originalPiece = this.board[toRow][toCol];
        const movingPiece = this.board[fromRow][fromCol];
        
        this.board[toRow][toCol] = movingPiece;
        this.board[fromRow][fromCol] = null;

        const inCheck = this.isInCheck(this.currentTurn);

        // Restore board
        this.board[fromRow][fromCol] = movingPiece;
        this.board[toRow][toCol] = originalPiece;

        return inCheck;
    }

    // Check if the specified player is in check
    isInCheck(player) {
        const kingPosition = this.findKing(player);
        if (!kingPosition) return false;

        const opponent = player === 'white' ? 'black' : 'white';
        return this.isSquareAttacked(kingPosition[0], kingPosition[1], opponent);
    }

    // Find the king position for the specified player
    findKing(player) {
        const kingPiece = player === 'white' ? 'K' : 'k';
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                if (this.board[row][col] === kingPiece) {
                    return [row, col];
                }
            }
        }
        return null;
    }

    // Check if a square is attacked by the specified player
    isSquareAttacked(row, col, byPlayer) {
        const originalTurn = this.currentTurn;
        this.currentTurn = byPlayer;

        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = this.getPiece(r, c);
                if (piece && this.isCurrentPlayerPiece(piece)) {
                    const moves = this.getRawMoves(r, c);
                    if (moves.some(move => move[0] === row && move[1] === col)) {
                        this.currentTurn = originalTurn;
                        return true;
                    }
                }
            }
        }

        this.currentTurn = originalTurn;
        return false;
    }

    // Get raw moves without check validation (to avoid infinite recursion)
    getRawMoves(row, col) {
        const piece = this.getPiece(row, col);
        if (!piece) return [];

        const pieceType = piece.toLowerCase();
        switch (pieceType) {
            case 'p': return this.getPawnMoves(row, col);
            case 'r': return this.getRookMoves(row, col);
            case 'n': return this.getKnightMoves(row, col);
            case 'b': return this.getBishopMoves(row, col);
            case 'q': return this.getQueenMoves(row, col);
            case 'k': return this.getKingMoves(row, col);
            default: return [];
        }
    }

    // Make a move
    makeMove(fromRow, fromCol, toRow, toCol) {
        const piece = this.getPiece(fromRow, fromCol);
        if (!piece || !this.isCurrentPlayerPiece(piece)) {
            return false;
        }

        const legalMoves = this.getLegalMoves(fromRow, fromCol);
        const isLegal = legalMoves.some(move => move[0] === toRow && move[1] === toCol);
        
        if (!isLegal) {
            return false;
        }

        // Record move
        const move = {
            from: this.positionToAlgebraic(fromRow, fromCol),
            to: this.positionToAlgebraic(toRow, toCol),
            piece: piece,
            captured: this.board[toRow][toCol],
            turn: this.currentTurn
        };

        // Execute move
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;
        
        this.moveHistory.push(move);
        this.lastMove = { from: [fromRow, fromCol], to: [toRow, toCol] };
        
        // Switch turns
        this.currentTurn = this.currentTurn === 'white' ? 'black' : 'white';
        
        // Update game status
        this.updateGameStatus();
        
        return true;
    }

    // Update game status (check, checkmate, stalemate)
    updateGameStatus() {
        const inCheck = this.isInCheck(this.currentTurn);
        const hasLegalMoves = this.hasLegalMoves(this.currentTurn);

        if (inCheck && !hasLegalMoves) {
            this.gameStatus = 'checkmate';
        } else if (!hasLegalMoves) {
            this.gameStatus = 'stalemate';
        } else if (inCheck) {
            this.gameStatus = 'check';
        } else {
            this.gameStatus = 'active';
        }
    }

    // Check if player has any legal moves
    hasLegalMoves(player) {
        const originalTurn = this.currentTurn;
        this.currentTurn = player;

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.getPiece(row, col);
                if (piece && this.isCurrentPlayerPiece(piece)) {
                    const moves = this.getLegalMoves(row, col);
                    if (moves.length > 0) {
                        this.currentTurn = originalTurn;
                        return true;
                    }
                }
            }
        }

        this.currentTurn = originalTurn;
        return false;
    }

    // Convert board to FEN notation
    toFEN() {
        let fen = '';
        
        for (let row = 0; row < 8; row++) {
            let emptyCount = 0;
            
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                
                if (piece === null) {
                    emptyCount++;
                } else {
                    if (emptyCount > 0) {
                        fen += emptyCount;
                        emptyCount = 0;
                    }
                    fen += piece;
                }
            }
            
            if (emptyCount > 0) {
                fen += emptyCount;
            }
            
            if (row < 7) {
                fen += '/';
            }
        }
        
        // Add turn, castling, en passant, halfmove, fullmove
        fen += ` ${this.currentTurn === 'white' ? 'w' : 'b'} - - 0 1`;
        
        return fen;
    }

    // Load board from FEN notation
    fromFEN(fen) {
        const parts = fen.split(' ');
        const boardPart = parts[0];
        
        this.board = Array(8).fill().map(() => Array(8).fill(null));
        
        const rows = boardPart.split('/');
        for (let row = 0; row < 8; row++) {
            let col = 0;
            for (const char of rows[row]) {
                if (char >= '1' && char <= '8') {
                    col += parseInt(char);
                } else {
                    this.board[row][col] = char;
                    col++;
                }
            }
        }
        
        this.currentTurn = parts[1] === 'w' ? 'white' : 'black';
        this.updateGameStatus();
    }

    // Reset game
    reset() {
        this.board = this.initializeBoard();
        this.currentTurn = 'white';
        this.gameStatus = 'active';
        this.moveHistory = [];
        this.selectedSquare = null;
        this.lastMove = null;
    }
}