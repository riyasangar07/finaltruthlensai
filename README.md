# TruthLens AI

TruthLens AI is a premium, full-stack AI-powered news verification and fake news detection platform built with Next.js, Firebase, and Gemini.

## Features

- **Multimodal News Analysis**: Analyze text, URLs, and social media posts.
- **Explainable AI**: Detailed reports explaining *why* content is classified as Fake, Real, or Misleading.
- **Intelligence Dashboard**: Track verification history and trends.
- **TruthLens Assistant**: AI chatbot to help with media literacy and report understanding.
- **Fact-Check Hub**: Centralized directory of trusted verification sources.
- **Learning Center**: Courses to improve digital news consumption habits.
- **PDF Export**: Generate professional truth verification reports for sharing.

## Tech Stack

- **Frontend**: Next.js 15, React 19, Tailwind CSS, Framer Motion, Lucide Icons, Recharts.
- **Backend/Database**: Firebase Authentication, Firestore, Firebase Storage.
- **AI**: Google Gemini API (via Genkit).
- **Deployment**: Vercel.

## Getting Started

### 1. Prerequisites
- Node.js (v18+)
- A Firebase Project
- A Google GenAI (Gemini) API Key

### 2. Environment Variables
Create a `.env.local` file with the following variables:
```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
GOOGLE_GENAI_API_KEY=your_gemini_api_key
```

### 3. Installation
```bash
npm install
```

### 4. Run Development Server
```bash
npm run dev
```

### 5. Build for Production
```bash
npm run build
```

## Firestore Security Rules
Recommended rules for production:
```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /analysis_reports/{reportId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
    match /bookmarks/{bookmarkId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
    match /chat_history/{chatId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
  }
}
```

## Vercel Deployment
1. Connect your GitHub repository to Vercel.
2. Add the environment variables in the Vercel dashboard.
3. Deploy. Ensure you add your Vercel URL to the "Authorized Domains" in Firebase Authentication.

---
© 2024 TruthLens AI. Built for the era of misinformation.
