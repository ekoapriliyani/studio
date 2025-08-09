// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "wallet-watcher-tf7mq",
  "appId": "1:302468912502:web:1f7730e0f388bfce335657",
  "storageBucket": "wallet-watcher-tf7mq.firebasestorage.app",
  "apiKey": "AIzaSyBSwidkcOgszM2A72kl5w-z62PyTPPilqw",
  "authDomain": "wallet-watcher-tf7mq.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "302468912502"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
