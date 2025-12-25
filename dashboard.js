import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";
import { collection, getDocs, doc, getDoc, updateDoc, arrayUnion, arrayRemove } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";

const userNameEl = document.getElementById("userName");
const userEmailEl = document.getElementById("userEmail");
const logoutBtn = document.getElementById("logoutBtn");
const themeToggle = document.getElementById("themeToggle");
const userListEl = document.getElementById("userList");
const friendRequestsEl = document.getElementById("friendRequests");
const friendsListEl = document.getElementById("friendsList");

let currentUser;
let currentUserData = { friends: [], requests: [] };

// Auth check
onAuthStateChanged(auth, async (user) => {
  if (!user) return window.location.href = "login.html";
  currentUser = user;

  const userDoc = await getDoc(doc(db, "users", user.uid));
  if(userDoc.exists()){
    currentUserData = userDoc.data();
    userNameEl.textContent = currentUserData.name || "User";
    renderFriends(currentUserData.friends || []);
    renderRequests(currentUserData.requests || []);
  }

  loadAllUsers();
});

// Logout
logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "login.html";
});

// Theme toggle
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  themeToggle.textContent = document.body.classList.contains("dark") ? "☀️ Light Mode" : "🌙 Dark Mode";
});

// Load all users
async function loadAllUsers(){
  const usersSnap = await getDocs(collection(db, "users"));
  userListEl.innerHTML = "";

  const friends = currentUserData.friends || [];
  const requests = currentUserData.requests || [];

  usersSnap.forEach(docu => {
    const data = docu.data();
    const uid = docu.id;
    if(uid === currentUser.uid || friends.includes(uid) || requests.includes(uid)) return;

    const card = document.createElement("div");
    card.classList.add("user-card");
    card.innerHTML = `<span>${data.name}</span><button class="send">Add Friend</button>`;
    card.querySelector(".send").addEventListener("click", () => sendFriendRequest(uid));
    userListEl.appendChild(card);
  });
}

// Send friend request
async function sendFriendRequest(targetUid){
  if(targetUid === currentUser.uid) return alert("You can't add yourself!");
  await updateDoc(doc(db, "users", targetUid), { requests: arrayUnion(currentUser.uid) });
  alert("Friend request sent!");
  loadAllUsers();
}

// Render requests
function renderRequests(requests){
  friendRequestsEl.innerHTML = "";
  if(requests.length===0){ friendRequestsEl.innerHTML="<p>No requests.</p>"; return; }

  requests.forEach(async reqUid => {
    const reqDoc = await getDoc(doc(db, "users", reqUid));
    if(!reqDoc.exists()) return;
    const reqData = reqDoc.data();

    const card = document.createElement("div");
    card.classList.add("user-card");
    card.innerHTML = `
      <span>${reqData.name}</span>
      <div>
        <button class="accept">Accept</button>
        <button class="reject">Reject</button>
      </div>
    `;
    card.querySelector(".accept").addEventListener("click", () => acceptRequest(reqUid));
    card.querySelector(".reject").addEventListener("click", () => rejectRequest(reqUid));
    friendRequestsEl.appendChild(card);
  });
}

// Accept request
async function acceptRequest(uid){
  await updateDoc(doc(db,"users",currentUser.uid),{ friends: arrayUnion(uid), requests: arrayRemove(uid) });
  await updateDoc(doc(db,"users",uid),{ friends: arrayUnion(currentUser.uid) });
  alert("Friend request accepted!");
  location.reload();
}

// Reject request
async function rejectRequest(uid){
  await updateDoc(doc(db,"users",currentUser.uid),{ requests: arrayRemove(uid) });
  alert("Request rejected!");
  location.reload();
}

// Render friends
function renderFriends(friends){
  friendsListEl.innerHTML = "";
  if(friends.length===0){ friendsListEl.innerHTML="<p>No friends yet.</p>"; return; }

  friends.forEach(async uid=>{
    const friendDoc = await getDoc(doc(db,"users",uid));
    if(friendDoc.exists()){
      const friendData = friendDoc.data();
      const card = document.createElement("div");
      card.classList.add("user-card");
      card.innerHTML = `<span>${friendData.name}</span><button class="chatBtn">Chat</button>`;
      card.querySelector(".chatBtn").addEventListener("click", () => {
        // Redirect to dedicated chat page
        window.location.href = `chat.html?friendUid=${uid}`;
      });
      friendsListEl.appendChild(card);
    }
  });
}