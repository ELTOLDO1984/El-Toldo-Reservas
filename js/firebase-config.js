import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js"; // NUEVO
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyABoE2Nb6hrNmPBpXh43-nogRHx9qmbUCI",
  authDomain: "appeltoldoreservas.firebaseapp.com",
  projectId: "appeltoldoreservas",
  storageBucket: "appeltoldoreservas.firebasestorage.app",
  messagingSenderId: "22506602392",
  appId: "1:22506602392:web:abcd5bbbe36fae78f1f5ed",
  measurementId: "G-SNV508QV2P"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app); // NUEVO: exportamos el autenticador