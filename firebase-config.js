// firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyD5IS4AclrEL8mgiTZQUIDfhyluFkZxha0",
  authDomain: "my-project-847fc.firebaseapp.com",
  projectId: "my-project-847fc",
  storageBucket: "my-project-847fc.firebasestorage.app",
  messagingSenderId: "771082893511",
  appId: "1:771082893511:web:51bb0ffdda7abaed7c26e2",
  measurementId: "G-ZFQJT1Q9CK"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);