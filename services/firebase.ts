import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCS-f_QJAGSrsYzWjSTPytJzLJTLIEOIc8",
  authDomain: "gen-lang-client-0705489652.firebaseapp.com",
  projectId: "gen-lang-client-0705489652",
  storageBucket: "gen-lang-client-0705489652.firebasestorage.app",
  messagingSenderId: "551928204815",
  appId: "1:551928204815:web:bba3926624e13a05489d7a"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
