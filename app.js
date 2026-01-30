class ChessApp {
    constructor() {
        this.engine = null;
        this.ui = null;
        this.network = null;
        
        this.init();
    }

    async init() {
        // Initialize chess engine
        this.engine = new ChessEngine();
        
        // Initialize network manager
        this.network = new ChessNetworkManager(null); // Will set UI reference later
        
        // Initialize UI
        this.ui = new ChessUI(this.engine, this.network);
        
        // Set UI reference in network manager
        this.network.ui = this.ui;
        
        // Check URL for room ID
        const urlParams = new URLSearchParams(window.location.search);
        const roomId = urlParams.get('room');
        
        if (roomId) {
            // Join existing room
            await this.joinRoom(roomId);
        } else {
            // Create new room
            await this.createRoom();
        }
        
        // Set up error handling
        this.setupErrorHandling();
        
        // Set up visibility change handling (for reconnection)
        this.setupVisibilityHandling();
        
        console.log('Chess app initialized');
    }

    async createRoom() {
        try {
            const roomId = await this.network.createRoom();
            if (roomId) {
                console.log('Created room:', roomId);
                this.ui.updateRoomInfo(roomId, 1);
            } else {
                console.log('Playing in local mode');
                this.ui.showConnectionStatus('local', 'Playing locally');
            }
        } catch (error) {
            console.error('Failed to create room:', error);
            this.ui.showConnectionStatus('error', 'Failed to create room');
        }
    }

    async joinRoom(roomId) {
        try {
            const success = await this.network.joinRoom(roomId);
            if (success) {
                console.log('Joined room:', roomId);
            } else {
                console.log('Failed to join room, playing locally');
                this.ui.showConnectionStatus('error', 'Failed to join room');
            }
        } catch (error) {
            console.error('Failed to join room:', error);
            this.ui.showConnectionStatus('error', 'Failed to join room');
        }
    }

    setupErrorHandling() {
        window.addEventListener('error', (event) => {
            console.error('Application error:', event.error);
        });

        window.addEventListener('unhandledrejection', (event) => {
            console.error('Unhandled promise rejection:', event.reason);
        });
    }

    setupVisibilityHandling() {
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && this.network) {
                // Page became visible, check connection
                if (!this.network.isConnected() && this.network.roomId) {
                    console.log('Page visible, attempting reconnection...');
                    this.network.reconnect();
                }
            }
        });
    }

    // Public API methods for debugging/testing
    getGameState() {
        return {
            engine: {
                board: this.engine.board,
                currentTurn: this.engine.currentTurn,
                gameStatus: this.engine.gameStatus,
                fen: this.engine.toFEN()
            },
            network: this.network.getRoomInfo(),
            ui: {
                selectedSquare: this.ui.selectedSquare,
                legalMoves: this.ui.legalMoves
            }
        };
    }

    // Load game from FEN (for testing)
    loadGame(fen) {
        this.engine.fromFEN(fen);
        this.ui.deselectSquare();
        this.ui.render();
        this.ui.updateGameStatus();
    }

    // Export game as PGN (basic implementation)
    exportPGN() {
        let pgn = '[Event "Chess Online Game"]\n';
        pgn += `[Date "${new Date().toISOString().split('T')[0]}"]\n`;
        pgn += '[White "Player 1"]\n';
        pgn += '[Black "Player 2"]\n';
        pgn += `[Result "*"]\n\n`;
        
        // Add moves (simplified - would need proper PGN notation)
        this.engine.moveHistory.forEach((move, index) => {
            if (index % 2 === 0) {
                pgn += `${Math.floor(index / 2) + 1}. `;
            }
            pgn += `${move.from}${move.to} `;
        });
        
        return pgn;
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.chessApp = new ChessApp();
});

// Expose for debugging
window.ChessEngine = ChessEngine;
window.ChessUI = ChessUI;
window.ChessNetworkManager = ChessNetworkManager;