# 🚀 Deployment Guide

## Quick Deploy Options

### 1. Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Follow prompts to connect GitHub and deploy
```

### 2. Netlify Drop
1. Go to [netlify.com](https://netlify.com)
2. Drag and drop the project folder
3. Site will be live instantly

### 3. GitHub Pages
```bash
# Push to GitHub
git init
git add .
git commit -m "Initial chess game"
git branch -M main
git remote add origin https://github.com/username/chess-online.git
git push -u origin main

# Enable Pages in repository settings
```

### 4. Local Testing
```bash
# Python
python -m http.server 8000

# Node.js
npx serve .

# PHP
php -S localhost:8000
```

## Configuration Steps

### For Supabase (Production)
1. Create project at [supabase.com](https://supabase.com)
2. Get URL and anon key from Settings > API
3. Update `config.js`:
```javascript
const SUPABASE_CONFIG = {
    url: 'https://your-project-id.supabase.co',
    anonKey: 'your-actual-anon-key'
};
```

### For Local Development
- No configuration needed
- App works offline in single-player mode
- Multiplayer features disabled gracefully

## Testing Checklist

- [ ] Open `test.html` to verify engine works
- [ ] Open `index.html` to test full game
- [ ] Test on mobile device
- [ ] Test multiplayer with two browser tabs
- [ ] Verify all moves work correctly
- [ ] Test reconnection by refreshing page

## Production Checklist

- [ ] HTTPS enabled (required for WebRTC)
- [ ] Supabase configured correctly
- [ ] Error handling works
- [ ] Mobile responsive
- [ ] Cross-browser compatible
- [ ] Performance optimized

## Success Metrics

✅ **Core Functionality**
- Chess engine validates all moves
- UI responds to clicks and shows legal moves
- Game state updates correctly

✅ **Multiplayer Features**
- Room creation and joining works
- Moves sync between players
- Reconnection handles gracefully

✅ **Production Ready**
- Deployed on HTTPS
- No backend dependencies
- Scales to multiple concurrent games