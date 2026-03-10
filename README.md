# RocketMe 🚀

A secure, local-only contact sharing PWA (Progressive Web App). Share your contact information with others without relying on cloud services — all data is encrypted and stored locally on your device.

## Features

- **🔒 AES-256 Encryption** - All contact data is encrypted with your password before storage
- **📱 PWA-Ready** - Install as a native app on iOS and Android
- **🌐 Local-Only** - No cloud dependencies. Your data never leaves your device
- **📤 Easy Sharing** - Generate shareable contact cards
- **🎨 Dark Mode** - Toggle between light and dark themes

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## How It Works

### Creating Your Profile
1. Set a password to encrypt your data
2. Enter your contact information (name, email, phone, etc.)
3. Your data is encrypted with AES-256 and stored in localStorage

### Sharing Your Contact
1. Go to the "Me" page to view your contact card
2. Click to share via iOS/Android share sheet
3. Recipients receive your decrypted contact information

### Receiving Contacts
1. Go to the "Connect" page
2. Enter a contact card (or scan if supported)
3. Contacts are stored locally and encrypted

## Security

- **Encryption:** AES-256 (via CryptoJS)
- **Key Derivation:** Password-based (user-provided)
- **Storage:** Browser localStorage only
- **No External Calls:** Zero network requests for data storage

Your password is never stored. If you forget it, your data cannot be recovered.

## Architecture

```
src/
├── components/
│   └── Footer.tsx       # Navigation footer
├── context/
│   └── AppContext.tsx   # Global app state
├── pages/
│   ├── About.tsx        # App information
│   ├── Connect.tsx      # Receive contacts
│   ├── Contacts.tsx     # View saved contacts
│   ├── Me.tsx          # Your contact card
│   └── Settings.tsx    # App settings
├── utils/
│   └── crypto.ts        # AES-256 encryption utilities
├── App.tsx             # Main app with routing
└── main.tsx            # Entry point
```

## Tech Stack

- **Framework:** React 18 + TypeScript
- **Build Tool:** Vite
- **Encryption:** CryptoJS (AES-256)
- **Routing:** React Router
- **PWA:** Vite PWA Plugin
- **Styling:** CSS (custom + dark mode support)

## Local-Only Design

RocketMe is explicitly designed as a **local-only application**:
- ❌ No cloud storage
- ❌ No external API calls for data
- ❌ No account registration required
- ✅ Data stored in browser localStorage
- ✅ Optional: Export/Import encrypted backup files

## License

MIT
