# Secure AI Business Hub Chat App

A secure, end-to-end encrypted chat application with AI-powered conversation summarization using Google Gemini.

## Features

- End-to-end encryption for messages
- Real-time chat with groups
- AI summarization of conversations
- Multiple themes
- User authentication and profiles

## Prerequisites

- Node.js (v16 or higher)
- A Google Gemini API key

## Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/secure-ai-business-hub.git
   cd secure-ai-business-hub
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env.local` file in the root directory and add your API key:
   ```
   VITE_API_KEY=your_google_gemini_api_key_here
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Build for Production

```bash
npm run build
npm run preview
```

## Technologies Used

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Google Gemini AI
- Web Crypto API for encryption

## License

MIT
