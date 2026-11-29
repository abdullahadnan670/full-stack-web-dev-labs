// ==========================================
// 1. DUMMY DATA & STORAGE HELPERS
// ==========================================

// Initial users data (nina u3 ne sam u4 ko ignoreList mein rakha hai)
const defaultUsers = [
  { id: "u1", username: "alice", password: "wonderland", name: "Alice Morgan", bio: "Tech enthusiast.", lastLogin: Date.now() - 100000, friends: ["u2", "u3"], ignoreList: [], ratings: { u2: 2 } },
  { id: "u2", username: "marco", password: "sunrise", name: "Marco Reyes", bio: "Cyclist & baker.", lastLogin: Date.now() - 50000, friends: ["u1"], ignoreList: [], ratings: { u1: 3 } },
  { id: "u3", username: "nina", password: "stargazer", name: "Nina Park", bio: "Artist & traveler.", lastLogin: Date.now() - 200000, friends: ["u1"], ignoreList: ["u4"], ratings: {} }, // nina ignores u4
  { id: "u4", username: "sam", password: "orbit", name: "Sam Okafor", bio: "Music curator.", lastLogin: Date.now() - 300000, friends: [], ignoreList: [], ratings: {} }
];

// Initial posts data (p1 sab friends ke liye, p2 sirf u1 ke liye)
const defaultPosts = [
  { id: "p1", authorId: "u2", content: "Enjoyed a long bike ride today along the river! 🚲", timestamp: Date.now() - 50000, likes: ["u1"], dislikes: [], sharedWith: "all" },
  { id: "p2", authorId: "u3", content: "Finished my new ceramic bowl today! ✨", timestamp: Date.now() - 200000, likes: [], dislikes: [], sharedWith: ["u1"] }
];

// Initial private messages data
const defaultMessages = [
  { senderId: "u2", receiverId: "u1", text: "Hey Alice, see you this weekend!" }
];

// localStorage se users lana (agar pehli baar hai toh defaultUsers save karna)
function getUsers() {
  if (!localStorage.getItem("cf_users")) {
    localStorage.setItem("cf_users", JSON.stringify(defaultUsers)); // Array ko string banaya
  }
  return JSON.parse(localStorage.getItem("cf_users")); // String ko wapas array banaya
}

// Updated users array ko localStorage mein save karna
function saveUsers(users) {
  localStorage.setItem("cf_users", JSON.stringify(users));
}

// localStorage se posts lana
function getPosts() {
  if (!localStorage.getItem("cf_posts")) {
    localStorage.setItem("cf_posts", JSON.stringify(defaultPosts));
  }
  return JSON.parse(localStorage.getItem("cf_posts"));
}

// Updated posts ko localStorage mein save karna
function savePosts(posts) {
  localStorage.setItem("cf_posts", JSON.stringify(posts));
}

// localStorage se messages lana
function getMessages() {
  if (!localStorage.getItem("cf_messages")) {
    localStorage.setItem("cf_messages", JSON.stringify(defaultMessages));
  }
  return JSON.parse(localStorage.getItem("cf_messages"));
}

// Updated messages ko localStorage mein save karna
function saveMessages(msgs) {
  localStorage.setItem("cf_messages", JSON.stringify(msgs));
}

// Abhi jo user login hai uska poora object return karna
function getCurrentUser() {
  const currentId = localStorage.getItem("cf_currentId");
  return getUsers().find(u => u.id === currentId);
}

// ==========================================
// 2. LOGIN & AUTH
// ==========================================
function handleLogin(e) {
  e.preventDefault(); // Form submit hone par page reload rokne ke liye
  const uInput = document.getElementById("username").value.trim(); // Extra spaces hatayin
  const pInput = document.getElementById("password").value;
  
  const users = getUsers();
  // Username aur password match karne wala user dhoondhna
  const match = users.find(u => u.username === uInput && u.password === pInput);

  if (match) {
    match.lastLogin = Date.now(); // Latest login time update kiya
    saveUsers(users);
    localStorage.setItem("cf_currentId", match.id); // Session ID save ki
    window.location.href = "home.html"; // Home page par bhej diya
  } else {
    alert("Invalid username or password!");
  }
}

// Session khatam karke wapas login page par bhejna
function logout() {
   localStorage.setItem("cf_users", JSON.stringify(defaultUsers));
  localStorage.removeItem("cf_currentId");
  window.location.href = "index.html";
}

// ==========================================
// 3. HOME FEED, POSTING & LIKE/DISLIKE
// ==========================================
function initHome() {
  const me = getCurrentUser();
  // Route protection: agar login nahi hai toh wapas index.html bhejo
  if (!me) { window.location.href = "index.html"; return; }

  renderFriendPicker(me); // Checkboxes bharna
  renderFeed(me);         // Posts dikhana
  renderUserSelect(me);   // Chat dropdown bharna
  loadMessages();         // Purani chat dikhana
}

// "Some Friends" par click karne se checkbox div show/hide karna
function toggleFriendPicker(show) {
  const picker = document.getElementById("friendPicker");
  if (show) picker.classList.remove("hidden");
  else picker.classList.add("hidden");
}

// Logged-in user ke friends ke checkboxes #friendPicker mein dalna
function renderFriendPicker(me) {
  const picker = document.getElementById("friendPicker");
  const users = getUsers();
  const friends = users.filter(u => me.friends.includes(u.id)); // Sirf apne friends nikale

  // Har friend ke liye checkbox banaya aur join("") se comma hataya
  picker.innerHTML = friends.map(f => `
    <label class="flex items-center gap-2">
      <input type="checkbox" name="selectedFriends" value="${f.id}"> ${f.name}
    </label>
  `).join("") || "<p class='col-span-2 text-slate-500'>No friends available</p>";
}

// Nayi post create karke localStorage mein save karna
function createPost() {
  const content = document.getElementById("postContent").value.trim();
  if (!content) return alert("Write something to post!"); // Khali post rokna

  const me = getCurrentUser();
  // Check karna ke "all" select hai ya "some"
  const audience = document.querySelector('input[name="audience"]:checked').value;
  
  let sharedWith = "all";
  if (audience === "some") {
    // Jitne checkboxes tick hain unki IDs ka array banana
    const checked = [...document.querySelectorAll('input[name="selectedFriends"]:checked')].map(c => c.value);
    if (checked.length === 0) return alert("Select at least one friend!");
    sharedWith = checked; // Selected friend IDs save hongi
  }

  const posts = getPosts();
  // unshift() se nayi post array ke bilkul start (upar) mein add hoti hai
  posts.unshift({
    id: "p" + Date.now(),
    authorId: me.id,
    content: content,
    timestamp: Date.now(),
    likes: [],
    dislikes: [],
    sharedWith: sharedWith
  });

  savePosts(posts);
  document.getElementById("postContent").value = ""; // Textarea khali kiya
  renderFeed(me); // Feed refresh ki
}

// Feed ko filter aur sort karke screen par dikhana
function renderFeed(me) {
  const container = document.getElementById("feedContainer");
  const users = getUsers();
  const posts = getPosts();

  // Step 1: Friends ko latest login time (b - a) ke hisaab se sort karna
  const friendUsers = users.filter(u => me.friends.includes(u.id))
                           .sort((a, b) => b.lastLogin - a.lastLogin);
  
  // Step 2: Har friend ki ID ko rank (0, 1, 2...) dena
  const friendOrderMap = {};
  friendUsers.forEach((f, idx) => friendOrderMap[f.id] = idx);

  // Step 3: Sirf allowed posts filter karna
  const feedPosts = posts.filter(post => {
    if (post.authorId === me.id) return true; // Apni post hamesha dikhegi
    if (!me.friends.includes(post.authorId)) return false; // Non-friend ki post hide
    if (post.sharedWith === "all") return true; // Sab friends wali post dikhegi
    if (Array.isArray(post.sharedWith) && post.sharedWith.includes(me.id)) return true; // Selected friends mein ID ho toh dikhegi
    return false;
  }).sort((a, b) => {
    // Step 4: Friend ke latest login rank aur post timestamp se sort karna
    const orderA = friendOrderMap[a.authorId] ?? 99;
    const orderB = friendOrderMap[b.authorId] ?? 99;
    return orderA - orderB || b.timestamp - a.timestamp;
  });

  if (feedPosts.length === 0) {
    container.innerHTML = `<div class="bg-slate-900 p-8 text-center rounded-2xl text-slate-400">No posts in your feed!</div>`;
    return;
  }

  // Step 5: Har post ka HTML card banana
  container.innerHTML = feedPosts.map(post => {
    const author = users.find(u => u.id === post.authorId);
    const minsAgo = Math.floor((Date.now() - author.lastLogin) / 60000); // ms ko minutes mein badla
    const isLiked = post.likes.includes(me.id);
    const isDisliked = post.dislikes.includes(me.id);

    return `
      <div class="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
        <div class="mb-3">
          <h3 class="font-bold text-sm text-emerald-400">${author.name}</h3>
          <span class="text-[10px] text-slate-400">Last login: ${minsAgo < 1 ? "Just now" : minsAgo + " mins ago"}</span>
        </div>
        <p class="text-sm mb-4 text-slate-200">${post.content}</p>
        <div class="flex items-center gap-4 text-xs border-t border-slate-800 pt-3">
          <button onclick="toggleReact('${post.id}', 'like')" class="${isLiked ? 'text-emerald-400 font-bold' : 'text-slate-400'}">
            ❤️ Like (${post.likes.length})
          </button>
          <button onclick="toggleReact('${post.id}', 'dislike')" class="${isDisliked ? 'text-amber-400 font-bold' : 'text-slate-400'}">
            👎 Dislike (${post.dislikes.length})
          </button>
        </div>
      </div>
    `;
  }).join("");
}

// Like aur Dislike toggle karna (ek waqt mein sirf ek active rahega)
function toggleReact(postId, kind) {
  const me = getCurrentUser();
  const posts = getPosts();
  const post = posts.find(p => p.id === postId);

  if (!post) return;

  if (kind === "like") {
    if (post.likes.includes(me.id)) {
      post.likes = post.likes.filter(id => id !== me.id); // Pehle se like hai toh unlike karo
    } else {
      post.likes.push(me.id); // Like add karo
      post.dislikes = post.dislikes.filter(id => id !== me.id); // Dislike se hatao
    }
  } else {
    if (post.dislikes.includes(me.id)) {
      post.dislikes = post.dislikes.filter(id => id !== me.id); // Pehle se dislike hai toh hatao
    } else {
      post.dislikes.push(me.id); // Dislike add karo
      post.likes = post.likes.filter(id => id !== me.id); // Like se hatao
    }
  }

  savePosts(posts);
  renderFeed(me);
}

// ==========================================
// 4. PRIVATE MESSAGING UI
// ==========================================

// Apne ilawa baaki sab users ko chat dropdown mein bharna
function renderUserSelect(me) {
  const select = document.getElementById("chatUser");
  const users = getUsers().filter(u => u.id !== me.id);

  select.innerHTML = users.map(u => `
    <option value="${u.id}">${u.name} ${me.friends.includes(u.id) ? '(Friend)' : ''}</option>
  `).join("");
}

// Selected user ke saath hui chat history load karna
function loadMessages() {
  const me = getCurrentUser();
  const recipientId = document.getElementById("chatUser").value;
  const history = document.getElementById("messageHistory");
  const msgs = getMessages();

  // Dono taraf ke messages filter karna (sent + received)
  const activeMsgs = msgs.filter(m => 
    (m.senderId === me.id && m.receiverId === recipientId) ||
    (m.senderId === recipientId && m.receiverId === me.id)
  );

  if (activeMsgs.length === 0) {
    history.innerHTML = `<p class="text-slate-500 text-center">No messages yet.</p>`;
    return;
  }

  // Mere messages right side (amber), samne wale ke left side (slate)
  history.innerHTML = activeMsgs.map(m => `
    <div class="${m.senderId === me.id ? 'text-right' : 'text-left'}">
      <span class="inline-block p-2 rounded-xl text-xs ${m.senderId === me.id ? 'bg-amber-400 text-slate-950 font-semibold' : 'bg-slate-800 text-white'}">
        ${m.text}
      </span>
    </div>
  `).join("");
}

// Naya private message bhejna aur save karna
function sendMessage() {
  const textInput = document.getElementById("messageText");
  const text = textInput.value.trim();
  const recipientId = document.getElementById("chatUser").value;
  const me = getCurrentUser();

  if (!text || !recipientId) return;

  const msgs = getMessages();
  msgs.push({ senderId: me.id, receiverId: recipientId, text: text }); // End mein add kiya
  saveMessages(msgs);
  textInput.value = ""; // Input khali kiya
  loadMessages(); // Chat refresh ki
}

// ==========================================
// 5. PROFILE, RATING & IGNORE LIST CHECK
// ==========================================
function initProfile() {
  const me = getCurrentUser();
  if (!me) { window.location.href = "index.html"; return; } // Auth check

  renderProfile(me);
  renderFriendsList(me);
  renderOtherUsers(me);
}

// Logged-in user ka profile card render karna
function renderProfile(me) {
  const card = document.getElementById("profileCard");
  card.innerHTML = `
    <h2 class="text-2xl font-black text-emerald-400 mb-1">${me.name}</h2>
    <p class="text-xs text-slate-400 mb-3">@${me.username}</p>
    <p class="text-sm text-slate-300 mb-4">${me.bio}</p>
    <div class="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs">
      <p class="text-slate-400">Total Friends: <b class="text-white">${me.friends.length}</b></p>
    </div>
  `;
}

// Friends list aur unki 1-3 rating dropdown dikhana
function renderFriendsList(me) {
  const list = document.getElementById("friendsList");
  const users = getUsers();
  const friends = users.filter(u => me.friends.includes(u.id));

  if (friends.length === 0) {
    list.innerHTML = `<p class="text-slate-500 text-sm">No friends in your circle yet.</p>`;
    return;
  }

  // Requirement: Rating 1-3 (1: Stupid 🤪, 2: Cool 😎, 3: Trustworthy 🛡️)
  list.innerHTML = friends.map(f => {
    const currentRating = me.ratings ? me.ratings[f.id] : ""; // Purani rating check ki
    return `
      <div class="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800">
        <div>
          <h4 class="font-bold text-sm">${f.name}</h4>
          <span class="text-xs text-slate-500">@${f.username}</span>
        </div>
        <select onchange="rateFriend('${f.id}', this.value)" class="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white">
          <option value="">Rate Friend</option>
          <option value="1" ${currentRating == 1 ? 'selected' : ''}>🤪 1 - Stupid</option>
          <option value="2" ${currentRating == 2 ? 'selected' : ''}>😎 2 - Cool</option>
          <option value="3" ${currentRating == 3 ? 'selected' : ''}>🛡️ 3 - Trustworthy</option>
        </select>
      </div>
    `;
  }).join("");
}

// Friend ki rating ko number mein save ya delete karna
function rateFriend(friendId, ratingVal) {
  const users = getUsers();
  const me = users.find(u => u.id === localStorage.getItem("cf_currentId"));

  if (!me.ratings) me.ratings = {};
  if (ratingVal) me.ratings[friendId] = Number(ratingVal); // String ko Number banaya
  else delete me.ratings[friendId]; // Empty option par rating delete ki

  saveUsers(users);
  alert("Friend rating updated!");
}

// Non-friends ki list aur + Connect button dikhana
function renderOtherUsers(me) {
  const list = document.getElementById("otherUsersList");
  const users = getUsers();
  // Wo users jo na khud hain aur na pehle se friend hain
  const others = users.filter(u => u.id !== me.id && !me.friends.includes(u.id));

  if (others.length === 0) {
    list.innerHTML = `<p class="text-slate-500 text-sm">No other members available.</p>`;
    return;
  }

  list.innerHTML = others.map(u => `
    <div class="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800">
      <div>
        <h4 class="font-bold text-sm">${u.name}</h4>
        <span class="text-xs text-slate-500">@${u.username}</span>
      </div>
      <button onclick="sendFriendRequest('${u.id}')" class="bg-amber-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs hover:bg-amber-300">
        + Connect
      </button>
    </div>
  `).join("");
}

// Friend request bhejna (pehle target user ki Ignore List check hogi)
function sendFriendRequest(targetId) {
  const me = getCurrentUser();
  const users = getUsers();
  const targetUser = users.find(u => u.id === targetId);

  if (!targetUser) return;

  // IGNORE LIST CHECK: Agar meri ID target user ki ignoreList mein hai toh block karo
  if (targetUser.ignoreList && targetUser.ignoreList.includes(me.id)) {
    alert("❌ Request Failed: You cannot send a friend request because you are on this person's Ignore List!");
    return;
  }

  // Mutual friendship: dono ko ek doosre ki friends array mein add karo
  const meInUsers = users.find(u => u.id === me.id);
  meInUsers.friends.push(targetId);
  targetUser.friends.push(me.id);

  saveUsers(users);
  alert(`✅ Connected with ${targetUser.name}!`);
  initProfile(); // Page refresh karke updated lists dikhao
}