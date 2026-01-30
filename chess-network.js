class ChessNetworkManager {
    constructor(ui) {
        this.ui = ui;
        this.supabase = null;
        this.channel = null;
        this.roomId = null;
        this.playerId = this.generatePlayerId();
        this.playerColor = null;
        this.isHost = false;
        this.connected = false;
        this.playerCount = 1;
        
        // Supabase configuration from config file
        this.supabaseUrl = window.SUPABASE_CONFIG?.url || 'https://your-project.supabase.co';
        this.supabaseKey = window.SUPABASE_CONFIG?.anonKey || 'your-anon-key';
        
        this.initializeSupabase();
    }

    generatePlayerId() {
        return 'player_' + Math.random().toString(36).substr(2, 9);
    }

    initializeSupabase() {
        try {
            // Initialize Supabase client
            this.supabase = window.supabase.createClient(this.supabaseUrl, this.supabaseKey);
            console.log('Supabase initialized');
        } catch (error) {
            console.error('Failed to initialize Supabase:', error);
            // Fallback to local mode
            this.ui.showConnectionStatus('error', 'Network unavailable - playing locally');
        }
    }

    async createRoom() {
        if (!this.supabase) return null;
        
        this.roomId = this.generateRoomId();
        this.isHost = true;
        this.playerColor = 'white';
        
        await this.joinRoom(this.roomId);
        
        // Update URL with room ID
        const url = new URL(window.location);
        url.searchParams.set('room', this.roomId);
        window.history.pushState({}, '', url);
        
        return this.roomId;
    }

    async joinRoom(roomId) {
        if (!this.supabase) return false;
        
        this.roomId = roomId;
        
        try {
            // Create or join the channel
            this.channel = this.supabase.channel(`chess_room_${roomId}`, {
                config: {
                    presence: {
                        key: this.playerId
                    }
                }
            });

            // Set up event listeners
            this.setupChannelListeners();
            
            // Subscribe to the channel
            const status = await this.channel.subscribe(async (status) => {
                if (status === 'SUBSCRIBED') {
                    this.connected = true;
                    this.ui.showConnectionStatus('connected', 'Connected to game room');
                    
                    // Track presence
                    await this.channel.track({
                        playerId: this.playerId,
                        joinedAt: new Date().toISOString()
                    });
                }
            });

            this.ui.updateRoomInfo(this.roomId, this.playerCount);
            return true;
            
        } catch (error) {
            console.error('Failed to join room:', error);
            this.ui.showConnectionStatus('error', 'Failed to join room');
            return false;
        }
    }

    setupChannelListeners() {
        if (!this.channel) return;

        // Handle moves
        this.channel.on('broadcast', { event: 'move' }, (payload) => {
            if (payload.payload.playerId !== this.playerId) {
                this.handleRemoteMove(payload.payload);
            }
        });

        // Handle new game
        this.channel.on('broadcast', { event: 'new_game' }, (payload) => {
            if (payload.payload.playerId !== this.playerId) {
                this.handleNewGame();
            }
        });

        // Handle resignation
        this.channel.on('broadcast', { event: 'resign' }, (payload) => {
            if (payload.payload.playerId !== this.playerId) {
                this.handleResignation(payload.payload);
            }
        });

        // Handle game state sync
        this.channel.on('broadcast', { event: 'sync_state' }, (payload) => {
            if (payload.payload.playerId !== this.playerId) {
                this.ui.syncGameState(payload.payload.gameState);
            }
        });

        // Handle presence changes (players joining/leaving)
        this.channel.on('presence', { event: 'sync' }, () => {
            const presenceState = this.channel.presenceState();
            const playerCount = Object.keys(presenceState).length;
            this.playerCount = playerCount;
            
            // Assign colors based on join order
            if (!this.isHost && playerCount === 2) {
                this.playerColor = 'black';
            }
            
            this.ui.onPlayerJoin(playerCount);
        });

        this.channel.on('presence', { event: 'join' }, ({ newPresences }) => {
            console.log('Player joined:', newPresences);
        });

        this.channel.on('presence', { event: 'leave' }, ({ leftPresences }) => {
            console.log('Player left:', leftPresences);
            const presenceState = this.channel.presenceState();
            const playerCount = Object.keys(presenceState).length;
            this.playerCount = playerCount;
            this.ui.onPlayerLeave(playerCount);
        });
    }

    generateRoomId() {
        return Math.random().toString(36).substr(2, 8).toUpperCase();
    }

    async sendMove(moveData) {
        if (!this.channel || !this.connected) return;

        try {
            await this.channel.send({
                type: 'broadcast',
                event: 'move',
                payload: {
                    ...moveData,
                    playerId: this.playerId,
                    timestamp: new Date().toISOString()
                }
            });
        } catch (error) {
            console.error('Failed to send move:', error);
        }
    }

    async sendNewGame() {
        if (!this.channel || !this.connected) return;

        try {
            await this.channel.send({
                type: 'broadcast',
                event: 'new_game',
                payload: {
                    playerId: this.playerId,
                    timestamp: new Date().toISOString()
                }
            });
        } catch (error) {
            console.error('Failed to send new game:', error);
        }
    }

    async sendResignation() {
        if (!this.channel || !this.connected) return;

        try {
            await this.channel.send({
                type: 'broadcast',
                event: 'resign',
                payload: {
                    playerId: this.playerId,
                    playerColor: this.playerColor,
                    timestamp: new Date().toISOString()
                }
            });
        } catch (error) {
            console.error('Failed to send resignation:', error);
        }
    }

    async syncGameState(gameState) {
        if (!this.channel || !this.connected) return;

        try {
            await this.channel.send({
                type: 'broadcast',
                event: 'sync_state',
                payload: {
                    playerId: this.playerId,
                    gameState: gameState,
                    timestamp: new Date().toISOString()
                }
            });
        } catch (error) {
            console.error('Failed to sync game state:', error);
        }
    }

    handleRemoteMove(moveData) {
        // Validate that it's the opponent's turn
        if (this.playerColor === 'white' && moveData.turn !== 'black') return;
        if (this.playerColor === 'black' && moveData.turn !== 'white') return;
        
        const success = this.ui.handleRemoteMove(moveData);
        
        if (!success) {
            console.warn('Invalid remote move received:', moveData);
            // Request game state sync
            this.requestGameStateSync();
        }
    }

    handleNewGame() {
        if (confirm('Opponent started a new game. Join?')) {
            this.ui.engine.reset();
            this.ui.deselectSquare();
            this.ui.render();
            this.ui.updateGameStatus();
        }
    }

    handleResignation(resignationData) {
        const winner = resignationData.playerColor === 'white' ? 'Black' : 'White';
        this.ui.gameStatusElement.textContent = `${winner} wins by resignation!`;
    }

    async requestGameStateSync() {
        if (!this.isHost) return; // Only host can provide authoritative state
        
        const gameState = {
            fen: this.ui.engine.toFEN(),
            moveHistory: this.ui.engine.moveHistory
        };
        
        await this.syncGameState(gameState);
    }

    isConnected() {
        return this.connected && this.channel;
    }

    async disconnect() {
        if (this.channel) {
            await this.channel.unsubscribe();
            this.channel = null;
        }
        this.connected = false;
        this.ui.showConnectionStatus('disconnected', 'Disconnected from game room');
    }

    // Auto-reconnect functionality
    async reconnect() {
        if (this.roomId) {
            await this.disconnect();
            await this.joinRoom(this.roomId);
        }
    }

    // Get room info for display
    getRoomInfo() {
        return {
            roomId: this.roomId,
            playerId: this.playerId,
            playerColor: this.playerColor,
            isHost: this.isHost,
            playerCount: this.playerCount,
            connected: this.connected
        };
    }
}