# ♟️ Chess Online - Frontend-Only Multiplayer Chess

A fully functional online chess game built with vanilla JavaScript and real-time multiplayer capabilities. No backend required!

## 🚀 Features

- **Complete Chess Engine**: Full rule implementation with legal move validation
- **Real-time Multiplayer**: Play with friends using room-based system
- **No Backend**: Uses Supabase Realtime for peer-to-peer communication
- **Responsive Design**: Works on desktop and mobile devices
- **Game Integrity**: Client-side validation prevents cheating
- **FEN Support**: Import/export games using standard notation

## 🏗️ Architecture

```
Browser A        Transport Layer        Browser B
(UI + Engine)  <--------------------> (UI + Engine)
```

This is a **distributed state machine** where each client runs the full chess engine and validates all moves locally. The transport layer only syncs moves between clients.

## 🛠️ Setup Instructions

### Option 1: Supabase Realtime (Recommended)

1. **Create Supabase Project**:
   - Go to [supabase.com](https://supabase.com)
   - Create a new project
   - Get your project URL and anon key

2. **Configure the App**:
   - Open `chess-network.js`
   - Replace the placeholder values:
   ```javascript
   this.supabaseUrl = 'https://your-project.supabase.co';
   this.supabaseKey = 'your-anon-key';
   ```

3. **Enable Realtime**:
   - In Supabase dashboard, go to Settings > API
   - Ensure Realtime is enabled
   - No database tables needed - we use channels only

### Option 2: Local Development

1. **Serve the Files**:
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using Node.js
   npx serve .
   
   # Using PHP
   php -S localhost:8000
   ```

2. **Open in Browser**:
   - Navigate to `http://localhost:8000`
   - The app will work locally without network features

## 🎮 How to Play

1. **Start a Game**:
   - Open the app to create a new room
   - Share the URL with your opponent
   - First player is White, second player is Black

2. **Make Moves**:
   - Click a piece to select it
   - Legal moves are highlighted in green
   - Click destination square to move
   - Invalid moves are rejected

3. **Game Features**:
   - Check and checkmate detection
   - Turn-based gameplay
   - Move history tracking
   - Resignation option

## 📁 Project Structure

```
chess-online/
├── index.html          # Main HTML structure
├── styles.css          # UI styling and responsive design
├── chess-engine.js     # Core chess logic and rules
├── chess-ui.js         # Board rendering and interactions
├── chess-network.js    # Multiplayer networking layer
├── app.js             # Main application controller
├── config.js          # Configuration for transport layers
├── DEV-TASK.md        # Development roadmap
└── README.md          # This file
```

## 🔧 Technical Implementation

### Phase 1: Core Engine ✅
- [x] 8×8 board representation
- [x] Piece encoding (P/p, R/r, etc.)
- [x] Legal move generation for all pieces
- [x] Check/checkmate detection
- [x] Turn management

### Phase 2: UI Layer ✅
- [x] CSS Grid board layout
- [x] Unicode piece symbols
- [x] Click-to-move interaction
- [x] Legal move highlighting
- [x] Game status display

### Phase 3: Multiplayer ✅
- [x] Room-based system
- [x] Real-time move synchronization
- [x] Conflict resolution
- [x] Player presence tracking

### Phase 4: Game Integrity ✅
- [x] Client-side move validation
- [x] Deterministic state management
- [x] FEN notation support
- [x] Desync recovery

## 🌐 Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Connect repository to Vercel
3. Deploy automatically
4. HTTPS enabled by default

### Netlify
1. Drag and drop folder to Netlify
2. Or connect GitHub repository
3. Automatic deployments on push

### GitHub Pages
1. Push to GitHub repository
2. Enable Pages in repository settings
3. Select source branch

## 🔒 Security Considerations

- **No Server Trust**: Each client validates all moves independently
- **Cheat Prevention**: Invalid moves are rejected locally
- **State Consistency**: FEN-based state synchronization
- **HTTPS Required**: For WebRTC and secure connections

## 🎯 Success Criteria

The application meets all requirements when:
- ✅ Two players can share a link and play together
- ✅ Moves sync instantly between browsers
- ✅ Illegal moves are impossible to make
- ✅ Players can disconnect and reconnect seamlessly
- ✅ No backend code exists

## 🚀 Advanced Features (Future)

- [ ] Chess clock with time controls
- [ ] PGN export functionality
- [ ] Spectator mode
- [ ] Game replay system
- [ ] Rating system (local storage)
- [ ] Tournament brackets

## 🐛 Troubleshooting

**Connection Issues**:
- Check Supabase configuration
- Ensure HTTPS for production
- Verify network connectivity

**Game Sync Problems**:
- Refresh both browsers
- Check browser console for errors
- Verify FEN state consistency

**Performance Issues**:
- Use modern browsers (ES6+ support)
- Check for JavaScript errors
- Ensure stable internet connection

## 📄 License

MIT License - Feel free to use this code for learning and projects!

## 🤝 Contributing

This is a portfolio project demonstrating:
- Advanced JavaScript architecture
- Real-time multiplayer systems
- Distributed state management
- Game engine development

Perfect for senior developer portfolios and technical interviews!