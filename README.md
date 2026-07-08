# The Knight's Chest

A centralized preschool digital resource platform for teachers, parents, and caregivers.

## Overview
The platform solves the problem of scattered preschool learning resources by providing a single, organized, user-friendly website where teachers can upload and manage preschool activities while parents can easily access guided home-learning materials.

## Features
- **Role-based Dashboards:** Dedicated dashboards for Admins, Teachers, and Parents.
- **Resource Management:** Teachers can upload activities, worksheets, and resources.
- **Discovery:** Parents can explore and filter resources by category, age, or search directly.
- **Favorites & Saved Items:** Users can save their favorite resources for quick access.
- **Modern UI:** Built with Tailwind CSS and Framer Motion for a smooth, kid-friendly look.
- **Firebase Backend:** Uses Firebase Authentication and Firestore for a serverless backend.

## Tech Stack
- React
- Vite
- Tailwind CSS
- React Router
- Framer Motion
- Firebase (Auth, Firestore, Storage)
- Lucide React (Icons)

## Setup Instructions

### 1. Clone & Install
```bash
# Clone the repo (if applicable)
git clone <repo-url>
cd the-knights-chest

# Install dependencies
npm install
```

### 2. Firebase Setup
1. Go to the [Firebase Console](https://console.firebase.google.com/) and create a new project.
2. Enable **Authentication** (Email/Password & Google providers).
3. Enable **Firestore Database**.
4. In Firestore, create the following collections:
   - `users`
   - `resources`
5. Enable **Firebase Storage**.
6. Set up your Firestore Security Rules (Example):
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /resources/{resourceId} {
      allow read: if true;
      allow write: if request.auth != null; // Refine based on teacher/admin roles
    }
  }
}
```

### 3. Environment Variables
Create a `.env` file in the root directory and add your Firebase config:
```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-auth-domain
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-storage-bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
VITE_FIREBASE_APP_ID=your-app-id
```

### 4. Run Development Server
```bash
npm run dev
```

## Deployment
This app is optimized for free deployment on **Vercel** or **Netlify**.

### Vercel Deployment
1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in the project root.
3. Add the Firebase environment variables in the Vercel dashboard under Settings > Environment Variables.
4. Deploy using `vercel --prod`.

## Contributing
Follow standard branching policies and submit PRs for review.
