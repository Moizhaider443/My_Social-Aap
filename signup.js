import { auth, db } from "./firebase-config.js";
import { createUserWithEmailAndPassword } from
  "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";
import { setDoc, doc } from
  "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";

const signupBtn = document.getElementById("signupBtn");

signupBtn.addEventListener("click", async () => {
  const first = document.getElementById("signupFirstName").value.trim();
  const last = document.getElementById("signupLastName").value.trim();
  const email = document.getElementById("signupEmail").value.trim();
  const password = document.getElementById("signupPassword").value.trim();

  if (!first || !last || !email || !password) {
    return alert("All fields required");
  }

  try {
    const userCred = await createUserWithEmailAndPassword(auth, email, password);

    await setDoc(doc(db, "users", userCred.user.uid), {
      name: `${first} ${last}`,
      email,
      friends: [],
      requests: []
    });

    window.location = "dashboard.html";
  } catch (e) {
    alert(e.message);
  }
});

