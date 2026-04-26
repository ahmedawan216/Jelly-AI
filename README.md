# NEXUS AI — Chatbot

A production-grade AI chatbot built with **React + Vite**, **Firebase**, and **OpenAI GPT-4o**. Features streaming responses, voice I/O, persistent chat history, and Google/email authentication.

---

## ✨ Features

| Feature | Implementation |
|---|---|
| 🔐 User Auth | Firebase Auth (Email + Google OAuth) |
| 💬 Streaming AI | OpenAI GPT-4o via SSE streaming |
| 🧠 Multi-turn Memory | Full conversation history sent per request |
| 💾 Persistent History | Firestore (per-user conversation subcollections) |
| 🎙️ Voice Input | Whisper API (speech → text) |
| 🔊 Voice Output | Web Speech API (TTS) |
| ⚡ Optimistic UI | User messages appear instantly before API responds |
| 🎨 Markdown + Code | react-markdown + syntax highlighting |

---

## 🚀 Getting Started

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd nexus-ai
npm install
```

### 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/) → **Create project**
2. Add a **Web app** → copy the config object
3. Enable **Authentication** → Sign-in methods → Email/Password & Google
4. Enable **Firestore Database** → Start in **production mode**
5. Add this Firestore security rule:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### 3. OpenAI Setup

1. Go to [OpenAI Platform](https://platform.openai.com/api-keys) → **Create API key**
2. Make sure your account has GPT-4o access

### 4. Environment Variables

```bash
cp .env.example .env.local
```

Fill in `.env.local` with your keys:

```env
VITE_OPENAI_API_KEY=sk-...
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

### 5. Run

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## 📁 Project Structure

```
src/
├── components/
│   ├── auth/
│   │   └── ProtectedRoute.jsx     # Route guard for authenticated users
│   ├── chat/
│   │   ├── MessageBubble.jsx      # Renders messages with markdown & code
│   │   └── ChatInput.jsx          # Textarea + send + voice button
│   ├── layout/
│   │   └── Sidebar.jsx            # Collapsible sidebar with conversation list
│   └── voice/
│       └── VoiceButton.jsx        # Record/stop mic button with state UI
├── context/
│   ├── AuthContext.jsx            # Firebase auth state + helpers
│   └── ChatContext.jsx            # Messages, streaming, Firestore persistence
├── hooks/
│   └── useVoice.js               # Whisper recording + Web Speech TTS
├── lib/
│   ├── firebase.js               # Firebase init + Firestore helpers
│   └── openai.js                 # GPT-4o streaming + Whisper transcription
├── pages/
│   ├── AuthPage.jsx              # Sign in / Sign up page
│   └── ChatPage.jsx              # Main chat interface
├── App.jsx                       # Router + providers
├── main.jsx                      # React entry point
└── index.css                     # Global styles + Tailwind
```

---

## 🔑 Key Concepts Demonstrated

### Streaming with SSE
```js
// openai.js — reads Server-Sent Events chunk by chunk
const reader = response.body.getReader();
while (true) {
  const { done, value } = await reader.read();
  // parse chunks, call onChunk() to update UI in real time
}
```

### Optimistic UI
User message is shown **immediately** in state before the API responds, giving instant feedback.

### Multi-turn Memory
Every request sends the **full conversation history** as context to GPT-4o, enabling coherent multi-turn dialogue.

### Voice Pipeline
1. `MediaRecorder` captures audio as WebM
2. Blob is sent to Whisper API → transcribed text
3. Text populates the input field
4. AI response can be read aloud via `SpeechSynthesisUtterance`

---

## 🛠️ Tech Stack

- **React 18** + **Vite**
- **Tailwind CSS** (dark editorial theme)
- **Firebase** (Auth + Firestore)
- **OpenAI** GPT-4o + Whisper
- **react-markdown** + **react-syntax-highlighter**
- **react-router-dom** v6
- **lucide-react** icons

---

## 📦 Build for Production

```bash
npm run build
# Output in /dist — deploy to Vercel, Netlify, Firebase Hosting, etc.
```

---

## ⚠️ Security Note

This project calls OpenAI directly from the browser (suitable for internship/demo purposes). For production, move API calls to a backend server to protect your API key.
