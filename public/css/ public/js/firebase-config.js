
// CL FOUNDER - Firebase Configuration

const firebaseConfig = {
  apiKey: "AIzaSyBF6O7ajayLG044yZWindLtRNYAdeJeJfY",
  authDomain: "cl-founder.firebaseapp.com",
  projectId: "cl-founder",
  storageBucket: "cl-founder.firebasestorage.app",
  messagingSenderId: "721944620208",
  appId: "1:721944620208:web:983f083254b7d4bf5c5f75",
  measurementId: "G-560C2S8K5T"
};

// Initialize Firebase only once
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

// Make Firebase services available to the other files
const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();
