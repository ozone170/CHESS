class ChessUI {
    constructor(engine, networkManager) {
        this.engine = engine;
        this.network = networkManager;
        this.boardElement = document.getElementById('chess-board');
        this.gameStatusElement = document.getElementById('game-status');
        this.playerColorElement = document.getElementById('player-color');
        this.roomIdElement = document.getElementById('room-id');
        this.playerCountElement = document.getElementById('player-count');
        
        this.selectedSquare = null;
        this.legalMoves = [];
        
        // Piece Unicode characters
        this.pieceSymbols = {
            'K': '♔', 'Q': '♕', 'R': '♖', 'B': '♗', 'N': '♘', 'P': '♙',
            'k': '♚', 'q': '♛', 'r': '♜', 'b': '♝', 'n': '♞', 'p': '♟'
        };
        
        this.initializeBoard();
        this.setupEventListeners();
        this.render();
    }

    initializeBoard() {
        this.boardElement.innerHTML = '';
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = document.createElement('div');
                square.className = 'square';
                square.dataset.row = row;
                square.dataset.col = col;
                
                // Alternate colors
                if ((row + col) % 2 === 0) {
                    square.classList.add('light');
                } else {
                    square.classList.add('dark');
                }
                
                square.addEventListener('click', (e) => this.handleSquareClick(e));
                this.boardElement.appendChild(square);
            }
        }
    }

    setupEventListeners() {
        document.getElementById('new-game-btn').addEventListener('click', () => {
            this.newGame();
        });
        
        document.getElementById('copy-link-btn').addEventListener('click', () => {
            this.copyInviteLink();
        });
        
        document.getElementById('resign-btn').addEventListener('click', () => {
            this.resign();
        });
    }

    handleSquareClick(event) {
        const row = parseInt(event.target.dataset.row);
        const col = parseInt(event.target.dataset.col);
        
        // If no square is selected, select this square if it has a piece
        if (this.selectedSquare === null) {
            const piece = this.engine.getPiece(row, col);
            if (piece && this.engine.isCurrentPlayerPiece(piece)) {
                this.selectSquare(row, col);
            }
        } else {
            // If clicking the same square, deselect
            if (this.selectedSquare.row === row && this.selectedSquare.col === col) {
                this.deselectSquare();
            } else {
                // Try to make a move
                const success = this.makeMove(this.selectedSquare.row, this.selectedSquare.col, row, col);
                if (success) {
                    this.deselectSquare();
                } else {
                    // If move failed, try selecting the new square
                    const piece = this.engine.getPiece(row, col);
                    if (piece && this.engine.isCurrentPlayerPiece(piece)) {
                        this.selectSquare(row, col);
                    } else {
                        this.deselectSquare();
                    }
                }
            }
        }
    }

    selectSquare(row, col) {
        this.selectedSquare = { row, col };
        this.legalMoves = this.engine.getLegalMoves(row, col);
        this.render();
    }

    deselectSquare() {
        this.selectedSquare = null;
        this.legalMoves = [];
        this.render();
    }

    makeMove(fromRow, fromCol, toRow, toCol) {
        const success = this.engine.makeMove(fromRow, fromCol, toRow, toCol);
        
        if (success) {
            // Send move to network if connected
            if (this.network && this.network.isConnected()) {
                this.network.sendMove({
                    from: this.engine.positionToAlgebraic(fromRow, fromCol),
                    to: this.engine.positionToAlgebraic(toRow, toCol),
                    fen: this.engine.toFEN(),
                    turn: this.engine.currentTurn
                });
            }
            
            this.render();
            this.updateGameStatus();
        }
        
        return success;
    }

    // Handle remote move from network
    handleRemoteMove(moveData) {
        const [fromRow, fromCol] = this.engine.algebraicToPosition(moveData.from);
        const [toRow, toCol] = this.engine.algebraicToPosition(moveData.to);
        
        // Validate the move locally
        const piece = this.engine.getPiece(fromRow, fromCol);
        if (!piece) return false;
        
        const legalMoves = this.engine.getLegalMoves(fromRow, fromCol);
        const isLegal = legalMoves.some(move => move[0] === toRow && move[1] === toCol);
        
        if (isLegal) {
            this.engine.makeMove(fromRow, fromCol, toRow, toCol);
            this.render();
            this.updateGameStatus();
            return true;
        }
        
        return false;
    }

    render() {
        const squares = this.boardElement.querySelectorAll('.square');
        
        squares.forEach((square, index) => {
            const row = Math.floor(index / 8);
            const col = index % 8;
            const piece = this.engine.getPiece(row, col);
            
            // Clear previous styling
            square.classList.remove('selected', 'legal-move', 'last-move');
            square.innerHTML = '';
            
            // Add piece if present
            if (piece) {
                const pieceElement = document.createElement('span');
                pieceElement.className = 'piece';
                pieceElement.textContent = this.pieceSymbols[piece];
                square.appendChild(pieceElement);
            }
            
            // Highlight selected square
            if (this.selectedSquare && 
                this.selectedSquare.row === row && 
                this.selectedSquare.col === col) {
                square.classList.add('selected');
            }
            
            // Highlight legal moves
            if (this.legalMoves.some(move => move[0] === row && move[1] === col)) {
                square.classList.add('legal-move');
            }
            
            // Highlight last move
            if (this.engine.lastMove) {
                const { from, to } = this.engine.lastMove;
                if ((from[0] === row && from[1] === col) || 
                    (to[0] === row && to[1] === col)) {
                    square.classList.add('last-move');
                }
            }
        });
        
        // Update turn indicator
        this.playerColorElement.textContent = this.engine.currentTurn.charAt(0).toUpperCase() + 
                                            this.engine.currentTurn.slice(1);
    }

    updateGameStatus() {
        let statusText = '';
        
        switch (this.engine.gameStatus) {
            case 'check':
                statusText = 'Check!';
                break;
            case 'checkmate':
                const winner = this.engine.currentTurn === 'white' ? 'Black' : 'White';
                statusText = `Checkmate! ${winner} wins!`;
                break;
            case 'stalemate':
                statusText = 'Stalemate! Draw!';
                break;
            case 'draw':
                statusText = 'Draw!';
                break;
            default:
                statusText = '';
        }
        
        this.gameStatusElement.textContent = statusText;
    }

    updateRoomInfo(roomId, playerCount) {
        this.roomIdElement.textContent = roomId || '-';
        this.playerCountElement.textContent = `${playerCount}/2`;
    }

    newGame() {
        if (confirm('Start a new game? This will reset the current game.')) {
            this.engine.reset();
            this.deselectSquare();
            this.render();
            this.updateGameStatus();
            
            // Notify network of new game
            if (this.network && this.network.isConnected()) {
                this.network.sendNewGame();
            }
        }
    }

    copyInviteLink() {
        const url = window.location.href;
        navigator.clipboard.writeText(url).then(() => {
            // Show temporary feedback
            const button = document.getElementById('copy-link-btn');
            const originalText = button.textContent;
            button.textContent = 'Copied!';
            setTimeout(() => {
                button.textContent = originalText;
            }, 2000);
        }).catch(err => {
            console.error('Failed to copy link:', err);
            alert('Failed to copy link. Please copy the URL manually.');
        });
    }

    resign() {
        if (confirm('Are you sure you want to resign?')) {
            const winner = this.engine.currentTurn === 'white' ? 'Black' : 'White';
            this.gameStatusElement.textContent = `${winner} wins by resignation!`;
            
            // Notify network of resignation
            if (this.network && this.network.isConnected()) {
                this.network.sendResignation();
            }
        }
    }

    // Handle game state sync from network
    syncGameState(gameState) {
        this.engine.fromFEN(gameState.fen);
        this.deselectSquare();
        this.render();
        this.updateGameStatus();
    }

    // Show connection status
    showConnectionStatus(status, message) {
        // You could add a connection status indicator to the UI here
        console.log(`Connection ${status}: ${message}`);
    }

    // Handle player join/leave
    onPlayerJoin(playerCount) {
        this.updateRoomInfo(this.network?.roomId, playerCount);
    }

    onPlayerLeave(playerCount) {
        this.updateRoomInfo(this.network?.roomId, playerCount);
    }
}