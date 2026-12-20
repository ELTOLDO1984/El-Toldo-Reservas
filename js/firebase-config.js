import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js"; // NUEVO
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCkCfWaF_6I16qeKe4-EueBysMObDsO2Jk",
  authDomain: "appeltoldoreserva.firebaseapp.com",
  projectId: "appeltoldoreserva",
  storageBucket: "appeltoldoreserva.firebasestorage.app",
  messagingSenderId: "670451958931",
  appId: "1:670451958931:web:170a91ba7ee02442d2b966",
  measurementId: "G-SCDJLE5JJZ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app); // NUEVO: exportamos el autenticador
