import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";
import { collection, addDoc, query, where, orderBy, onSnapshot, deleteDoc, serverTimestamp, doc, getDoc } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";

const urlParams = new URLSearchParams(window.location.search);
const friendUid = urlParams.get("friendUid");

const messagesEl = document.getElementById("messages");
const sendBtn = document.getElementById("sendBtn");
const inputEl = document.getElementById("messageInput");
const backBtn = document.getElementById("backBtn");
const friendNameEl = document.getElementById("friendName");

let currentUser;
let chatId;

// ------------------- Auth Check -------------------
onAuthStateChanged(auth, async (user) => {
  if (!user) return window.location.href = "login.html";
  currentUser = user;

  // ------------------- Chat ID -------------------
  chatId = currentUser.uid < friendUid ? currentUser.uid + "_" + friendUid : friendUid + "_" + currentUser.uid;

  // ------------------- Load Friend Name -------------------
  const friendRef = doc(db, "users", friendUid);
  const friendSnap = await getDoc(friendRef);
  if (friendSnap.exists()) {
    friendNameEl.textContent = friendSnap.data().name || "Friend";
  }

  // ------------------- Load Messages -------------------
  loadMessages();
});

// ------------------- Back Button -------------------
backBtn.addEventListener("click", () => {
  window.location.href = "dashboard.html";
});

// ------------------- Send Message -------------------
sendBtn.addEventListener("click", async () => {
  const text = inputEl.value.trim();
  if (!text) return;

  await addDoc(collection(db, "messages"), {
    chatId,
    sender: currentUser.uid,
    receiver: friendUid,
    text,
    timestamp: serverTimestamp()
  });

  inputEl.value = "";
});

// ------------------- Load Messages in Real-time -------------------
function loadMessages() {
  const messagesQuery = query(
    collection(db, "messages"),
    where("chatId", "==", chatId),
    orderBy("timestamp")
  );

  onSnapshot(messagesQuery, snapshot => {
    messagesEl.innerHTML = "";

    snapshot.forEach(docu => {
      const msg = docu.data();
      const div = document.createElement("div");

      // ------------------- Sender/Receiver Styling -------------------
      if (msg.sender === currentUser.uid) {
        div.classList.add("message", "sent");       // Current user message
      } else {
        div.classList.add("message", "received");   // Friend message
      }

      div.textContent = msg.text;

      // ------------------- Delete Button -------------------
      if (msg.sender === currentUser.uid) {
        const delBtn = document.createElement("button");
        delBtn.textContent = "Delete";
        delBtn.addEventListener("click", async () => {
          await deleteDoc(doc(db, "messages", docu.id));
        });
        div.appendChild(delBtn);
      }

      messagesEl.appendChild(div);
    });

    // ------------------- Scroll to Bottom -------------------
    messagesEl.scrollTop = messagesEl.scrollHeight;
  });
}

