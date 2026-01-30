// Supabase Configuration
// Replace these with your actual Supabase project credentials
const SUPABASE_CONFIG = {
    url: 'https://your-project-id.supabase.co',
    anonKey: 'your-anon-key-here'
};

// Alternative transport layers (uncomment to use)

// Firebase Configuration
// const FIREBASE_CONFIG = {
//     apiKey: "your-api-key",
//     authDomain: "your-project.firebaseapp.com",
//     databaseURL: "https://your-project.firebaseio.com",
//     projectId: "your-project-id"
// };

// Ably Configuration
// const ABLY_CONFIG = {
//     key: 'your-ably-api-key'
// };

// PeerJS Configuration (for WebRTC)
// const PEERJS_CONFIG = {
//     host: 'peerjs-server.herokuapp.com',
//     port: 443,
//     secure: true
// };

// Export configuration
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SUPABASE_CONFIG };
} else {
    window.SUPABASE_CONFIG = SUPABASE_CONFIG;
}