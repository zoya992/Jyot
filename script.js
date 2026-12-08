// ================= FIREBASE CONFIG =================
const firebaseConfig = {
  apiKey: "AIzaSyDoMKAup-dWWKSZQltrjqSrBSn4KmJlCKQ",
  authDomain: "jyot-e5971.firebaseapp.com",
  databaseURL: "https://jyot-e5971-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "jyot-e5971",
  storageBucket: "jyot-e5971.firebasestorage.app",
  messagingSenderId: "548694625063",
  appId: "1:548694625063:web:6b23e70609cb9ee7217702"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
const rtdb = firebase.database();

// ================= GLOBAL VARIABLES =================
var currentUserId = null;
var myProfile = { name: "Me", gender: "female" };
var familyCode = null;
var myRole = 0; 
var familyData = [
  { name: "Empty Slot 1", gender: "male", role: 0, online: false },
  { name: "Empty Slot 2", gender: "male", role: 1, online: false },
  { name: "Empty Slot 3", gender: "female", role: 2, online: false },
  { name: "Empty Slot 4", gender: "male", role: 3, online: false }
];

var sel = 0; 
var ub = [0.8, 0.8, 0.8, 0.8], ubs = [0.8, 0.8, 0.8, 0.8];
var sleepAt = [0, 0, 0, 0], force = [0, 0, 0, 0];
var wk = ["07:00", "07:00", "07:00", "07:00"];
var chatOpen = false;
let chatUnsubscribe = null;
let isLocalStateUpdate = false;

let peer = null;
let currentCall = null;
let localStream = null;
let callTimer = null;
let callSeconds = 0;
let incomingCallData = null;
let heartbeatInterval = null;
let bellAudioContext = null;

// Day/Night state
let isDayMode = false;
let dayNightAuto = true;
let sunMesh = null;
let dayLight = null;
let scene3D = null;
let moonMesh3D = null;

function el(id) { return document.getElementById(id); }
function say(s) { el("toast").textContent = s; setTimeout(() => { if(el("toast").textContent === s) el("toast").textContent = ""; }, 4000); }

function generateFamilyCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "JYOT-";
  for (let i = 0; i < 6; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
  return code;
}

// ================= DAY/NIGHT =================
function getTimeOfDay() {
  const hour = new Date().getHours();
  return (hour >= 6 && hour < 18);
}

function applyDayNightMode(forceState) {
  if (forceState !== undefined) isDayMode = forceState;
  else if (dayNightAuto) isDayMode = getTimeOfDay();
  
  const toggleBtn = el("btn-time-toggle");
  if (toggleBtn) toggleBtn.textContent = isDayMode ? "☀️ Day" : "🌙 Night";
  const icon = el("daynight-icon");
  if (icon) icon.textContent = isDayMode ? "☀️" : "🌙";
  const label = el("daynight-label");
  if (label) label.textContent = isDayMode ? "Day Mode" : "Night Mode";
  
  if (scene3D) {
    scene3D.background = new THREE.Color(isDayMode ? 0x87ceeb : 0x0a1022);
    if (dayLight) dayLight.intensity = isDayMode ? 0.8 : 0.25;
    if (sunMesh) sunMesh.visible = isDayMode;
    if (moonMesh3D) moonMesh3D.visible = !isDayMode;
  }
}

// ================= CHARACTER SPEECH (FIXED) =================
let speechTargetRole = -1;

function openSpeechForCharacter(roleIndex) {
  speechTargetRole = roleIndex;
  const name = familyData[roleIndex] ? familyData[roleIndex].name : "Character";
  el("speech-target-name").textContent = name;
  el("speech-input").value = "";
  el("speech-overlay").style.display = "flex";
  setTimeout(() => el("speech-input").focus(), 100);
}

function closeSpeech() {
  el("speech-overlay").style.display = "none";
  speechTargetRole = -1;
}

async function sendSpeech() {
  const text = el("speech-input").value.trim();
  if (!text || speechTargetRole === -1) return;
  
  const targetName = familyData[speechTargetRole].name;
  closeSpeech();
  
  // Speak locally (user gesture ke andar hi call ho raha hai)
  speakText(text);
  
  // Save to Firebase
  try {
    await db.collection("families").doc(familyCode).collection("speech").add({
      fromRole: myRole,
      fromName: myProfile.name,
      toRole: speechTargetRole,
      toName: targetName,
      text: text,
      timestamp: firebase.firestore.FieldValue.serverTimestamp()
    });
    say(`🗣️ ${myProfile.name} ne ${targetName} se kaha: "${text}"`);
  } catch(e) { say("❌ Speech save error"); }
}

function speakText(text) {
  if (!('speechSynthesis' in window)) { say("⚠️ Speech not supported"); return; }
  
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  
  // Voice selection with fallback
  const voices = window.speechSynthesis.getVoices();
  let selectedVoice = null;
  
  // Try Hindi first
  selectedVoice = voices.find(v => v.lang.startsWith('hi'));
  // Fallback to English India
  if (!selectedVoice) selectedVoice = voices.find(v => v.lang === 'en-IN');
  // Fallback to any English
  if (!selectedVoice) selectedVoice = voices.find(v => v.lang.startsWith('en'));
  // Fallback to first available
  if (!selectedVoice && voices.length > 0) selectedVoice = voices[0];
  
  if (selectedVoice) {
    utterance.voice = selectedVoice;
    utterance.lang = selectedVoice.lang;
  } else {
    utterance.lang = 'hi-IN';
  }
  
  utterance.rate = 0.9;
  utterance.pitch = 1;
  utterance.volume = 1;
  
  utterance.onend = () => console.log("Speech ended");
  utterance.onerror = (e) => console.log("Speech error:", e);
  
  window.speechSynthesis.speak(utterance);
}

// Voices load hone ka wait karo
if ('speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    console.log("Voices loaded:", window.speechSynthesis.getVoices().length);
  };
}

function listenForSpeech() {
  db.collection("families").doc(familyCode).collection("speech")
    .orderBy("timestamp", "desc")
    .limit(1)
    .onSnapshot((snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === "added") {
          const speech = change.doc.data();
          if (speech.fromRole !== myRole) {
            say(`💬 ${speech.fromName} ne kaha: "${speech.text}"`);
            // Doosre phone par bhi speak karo
            setTimeout(() => speakText(speech.text), 500);
          }
        }
      });
    });
}

// ================= NOTIFICATIONS =================
let notifPermissionAsked = false;

function requestNotificationPermission() {
  if (notifPermissionAsked) return;
  if (!("Notification" in window)) return;
  
  notifPermissionAsked = true;
  Notification.requestPermission().then(permission => {
    updateNotifStatus();
  });
}

function updateNotifStatus() {
  const statusEl = el("notif-status");
  if (!statusEl) return;
  if (!("Notification" in window)) statusEl.textContent = "Not supported";
  else if (Notification.permission === "granted") statusEl.textContent = "✅ Enabled";
  else if (Notification.permission === "denied") statusEl.textContent = "❌ Denied";
  else statusEl.textContent = "⏳ Not set";
}

// ================= BELL =================
function initBellSound() {
  try { bellAudioContext = new (window.AudioContext || window.webkitAudioContext)(); } 
  catch(e) {}
}

function playBellSound() {
  if (!bellAudioContext) {
    try { bellAudioContext = new (window.AudioContext || window.webkitAudioContext)(); } 
    catch(e) { return; }
  }
  if (bellAudioContext.state === 'suspended') bellAudioContext.resume();
  
  const now = bellAudioContext.currentTime;
  [880, 1100, 880].forEach((freq, index) => {
    const osc = bellAudioContext.createOscillator();
    const gain = bellAudioContext.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const startTime = now + (index * 0.15);
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(0.3, startTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.4);
    osc.connect(gain);
    gain.connect(bellAudioContext.destination);
    osc.start(startTime);
    osc.stop(startTime + 0.5);
  });
  
  const bellNotif = el("bell-notification");
  if (bellNotif) {
    bellNotif.style.display = "block";
    setTimeout(() => { bellNotif.style.display = "none"; }, 3000);
  }
}

// ================= AUTH =================
auth.signInAnonymously().then((userCredential) => {
  currentUserId = userCredential.user.uid;
  initBellSound();
  updateNotifStatus();
  
  const savedProfile = localStorage.getItem("jyot_profile_" + currentUserId);
  const savedFamily = localStorage.getItem("jyot_family_" + currentUserId);
  
  if (savedProfile) {
    myProfile = JSON.parse(savedProfile);
    if (savedFamily) {
      familyCode = savedFamily;
      loadFamilyAndStart();
    } else {
      createNewFamily();
    }
  } else {
    el("profile-screen").style.display = "flex";
  }
}).catch((error) => { alert("❌ Login failed: " + error.message); });

el("btn-start-profile").onclick = () => {
  const name = el("my-name").value.trim() || "Me";
  const gender = el("my-gender").value;
  myProfile = { name, gender };
  localStorage.setItem("jyot_profile_" + currentUserId, JSON.stringify(myProfile));
  el("profile-screen").style.display = "none";
  createNewFamily();
};

// ================= FAMILY LOGIC =================
async function createNewFamily() {
  familyCode = generateFamilyCode();
  myRole = 0;
  familyData[0] = { ...myProfile, role: 0, online: true };
  
  await db.collection("families").doc(familyCode).set({
    hostId: currentUserId,
    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    members: familyData,
    state: { ub, ubs, wk }
  });
  
  localStorage.setItem("jyot_family_" + currentUserId, familyCode);
  startApp();
}

async function loadFamilyAndStart() {
  try {
    const famDoc = await db.collection("families").doc(familyCode).get();
    if (!famDoc.exists) { alert("⚠️ Family not found!"); resetApp(); return; }
    
    const data = famDoc.data();
    if (!data.members || !Array.isArray(data.members) || data.members.length !== 4) {
      alert("⚠️ Purana family data!"); resetApp(); return;
    }
    
    familyData = data.members;
    if (data.state) { ub = data.state.ub || ub; ubs = data.state.ubs || ubs; wk = data.state.wk || wk; }
    
    // FIX 3: Find role by userId, not by name
    myRole = familyData.findIndex(m => m && m.userId === currentUserId);
    if (myRole === -1) {
      myRole = familyData.findIndex(m => m && m.name === myProfile.name);
    }
    if (myRole === -1) {
      for(let i=0; i<4; i++) { 
        if(!familyData[i] || familyData[i].name.startsWith("Empty")) { myRole = i; break; } 
      }
    }
    if (myRole === -1) myRole = 0;
    
    familyData[myRole] = { ...myProfile, role: myRole, userId: currentUserId, online: true };
    await db.collection("families").doc(familyCode).update({ [`members.${myRole}`]: familyData[myRole] });
    
    startApp();
  } catch (e) { console.error(e); alert("⚠️ Load Error"); resetApp(); }
}

async function joinFamilyViaSettings() {
  const code = el("join-code-input").value.trim().toUpperCase();
  if (!code) return;
  
  say("Joining...");
  try {
    const famDoc = await db.collection("families").doc(code).get();
    if (!famDoc.exists) { alert("❌ Invalid Code!"); return; }
    
    const data = famDoc.data();
    const members = data.members || [];
    
    // FIX 3: Check if this user already has a role
    let existingRole = members.findIndex(m => m && m.userId === currentUserId);
    let newRole = existingRole !== -1 ? existingRole : -1;
    
    if (newRole === -1) {
      for(let i=0; i<4; i++) { 
        if(!members[i] || members[i].name.startsWith("Empty") || !members[i].userId) { 
          newRole = i; break; 
        } 
      }
    }
    
    if (newRole === -1) { alert("❌ Family is full!"); return; }
    
    familyCode = code;
    myRole = newRole;
    familyData = members;
    familyData[myRole] = { ...myProfile, role: myRole, userId: currentUserId, online: true };
    
    await db.collection("families").doc(familyCode).update({ [`members.${myRole}`]: familyData[myRole] });
    localStorage.setItem("jyot_family_" + currentUserId, familyCode);
    
    closeSettings();
    startApp();
  } catch(e) { console.error(e); alert("❌ Join Error"); }
}

el("btn-join-family").onclick = joinFamilyViaSettings;

function startApp() {
  el("main-app").style.display = "block";
  el("family-status").textContent = `Family: ${familyCode} | Role: ${myRole}`;
  el("display-family-code").textContent = familyCode;
  el("settings-role-display").textContent = `Role: ${myRole === 0 ? 'Host' : 'Member ' + myRole}`;
  
  updateFamilyMembersList();
  init3DApp();
  initChat();
  initStateSync();
  initPeerJS();
  setupSettingsButtons();
  listenForBells();
  listenForSpeech();
  
  applyDayNightMode();
  setInterval(() => { if (dayNightAuto) applyDayNightMode(); }, 60000);
}

// ================= SETTINGS (FIXED - Point 1) =================
function openSettings() {
  updateFamilyMembersList();
  updateNotifStatus();
  el("settings-backdrop").classList.add("on");
  el("settings-modal").classList.add("on");
}

function closeSettings() {
  el("settings-backdrop").classList.remove("on");
  el("settings-modal").classList.remove("on");
}

function setupSettingsButtons() {
  // FIX: Direct class toggle, no flag issues
  el("btn-open-settings").onclick = openSettings;
  el("btn-close-settings").onclick = closeSettings;
  el("settings-backdrop").onclick = closeSettings;
  
  el("btn-copy-code").onclick = async () => {
    try { await navigator.clipboard.writeText(familyCode); say("✅ Code copied!"); } catch(e) {}
  };
  el("btn-share-code").onclick = () => {
    if (navigator.share) {
      navigator.share({ title: 'Join my Jyot 3D Family', text: `Code: ${familyCode}` });
    } else { say("Code: " + familyCode); }
  };
  el("btn-reset-app").onclick = () => {
    if(confirm("Reset App?")) resetApp();
  };
  el("btn-enable-notif").onclick = () => {
    requestNotificationPermission();
  };
  el("btn-toggle-daynight").onclick = () => {
    dayNightAuto = !dayNightAuto;
    applyDayNightMode(!isDayMode);
    el("daynight-status").textContent = dayNightAuto ? "Auto based on time" : "Manual mode";
  };
  el("btn-time-toggle").onclick = () => {
    dayNightAuto = false;
    applyDayNightMode(!isDayMode);
  };
}

function resetApp() {
  localStorage.removeItem("jyot_profile_" + currentUserId);
  localStorage.removeItem("jyot_family_" + currentUserId);
  location.reload();
}

// ================= FAMILY LIST =================
function updateFamilyMembersList() {
  const container = el("family-list-container");
  if (!container) return;
  container.innerHTML = "";
  
  familyData.forEach((member, index) => {
    const isMe = index === myRole;
    const isEmpty = !member || member.name.startsWith("Empty");
    const roleName = index === 0 ? "Host" : `Member ${index}`;
    const statusClass = member && member.online ? "online" : "";
    const initial = isEmpty ? "?" : member.name.charAt(0).toUpperCase();
    
    const html = `
      <div class="member-row">
        <div class="member-info">
          <div class="member-avatar" style="background:${isMe ? 'var(--btn)' : 'var(--card)'}; color:${isMe ? 'var(--btntext)' : 'var(--text)'}">${initial}</div>
          <div>
            <div class="member-name">${isEmpty ? 'Empty Slot' : member.name} ${isMe ? '(You)' : ''}</div>
            <div class="member-role">${roleName}</div>
          </div>
        </div>
        <div class="status-dot ${statusClass}"></div>
      </div>
    `;
    container.innerHTML += html;
  });
}

// ================= STATE SYNC =================
function initStateSync() {
  db.collection("families").doc(familyCode).onSnapshot(doc => {
    if (doc.exists && !isLocalStateUpdate) {
      const data = doc.data();
      if (data.state) { ub = data.state.ub || ub; ubs = data.state.ubs || ubs; wk = data.state.wk || wk; }
      if (data.members) familyData = data.members;
      el("wk").value = wk[myRole] || "07:00";
      info();
    }
  });

  rtdb.ref(`families/${familyCode}/peers`).on('value', (snapshot) => {
    const peers = snapshot.val() || {};
    let changed = false;
    for(let i=0; i<4; i++) {
      if(peers[i] && peers[i].online !== undefined) {
        if(!familyData[i]) familyData[i] = { name: "Empty", gender: "male", role: i, online: false };
        if(familyData[i].online !== peers[i].online) {
          familyData[i].online = peers[i].online;
          changed = true;
        }
      }
    }
    if(changed) updateFamilyMembersList();
  });

  setInterval(() => {
    const now = new Date(); const currentTime = now.getHours() * 60 + now.getMinutes(); let changed = false;
    for (let i = 0; i < 4; i++) {
      if (ub[i] === 0) {
        const [h, m] = wk[i].split(':').map(Number); const wakeTime = h * 60 + m;
        if (currentTime >= wakeTime && currentTime < wakeTime + 60) { ub[i] = ubs[i] || 0.8; changed = true; }
      }
    }
    if (changed) updateState();
  }, 30000);
}

function startHeartbeat() {
  if (heartbeatInterval) clearInterval(heartbeatInterval);
  heartbeatInterval = setInterval(() => {
    if (peer && peer.id) {
      rtdb.ref(`families/${familyCode}/peers/${myRole}`).update({ 
        online: true, 
        lastSeen: firebase.database.ServerValue.TIMESTAMP 
      });
    }
  }, 10000);
}

function updateState() {
  isLocalStateUpdate = true;
  db.collection("families").doc(familyCode).update({ state: { ub, ubs, wk, lastActive: Date.now() } })
    .then(() => { setTimeout(() => isLocalStateUpdate = false, 1000); });
}

// ================= CHAT =================
function initChat() {}

function openChat() {
  requestNotificationPermission();
  chatOpen = true;
  el("chat-backdrop").classList.add("on");
  el("chat-sheet").classList.add("on");
  
  const familyName = familyData[myRole] ? familyData[myRole].name : "Me";
  el("chat-name").textContent = `${familyName}'s Family Chat`;
  
  loadChatHistory();
}

function closeChat() {
  chatOpen = false;
  el("chat-backdrop").classList.remove("on");
  el("chat-sheet").classList.remove("on");
  if (chatUnsubscribe) { chatUnsubscribe(); chatUnsubscribe = null; }
}

function loadChatHistory() {
  el("chat-messages").innerHTML = '<div style="text-align:center;color:var(--sub);padding:20px;">Loading...</div>';
  if (chatUnsubscribe) chatUnsubscribe();
  chatUnsubscribe = db.collection("families").doc(familyCode).collection("chats").doc("global").collection("messages").orderBy("timestamp")
    .onSnapshot((snapshot) => {
      el("chat-messages").innerHTML = "";
      if (snapshot.empty) { el("chat-messages").innerHTML = '<div style="text-align:center;color:var(--sub);padding:20px;">No messages yet. 👋</div>'; return; }
      
      snapshot.docChanges().forEach((change) => {
        if (change.type === "added") {
          const msg = change.doc.data();
          addMessageToUI(msg);
          
          if (msg.senderId !== currentUserId && !chatOpen) {
            if ("Notification" in window && Notification.permission === "granted") {
              new Notification(`💬 ${msg.senderName || 'Family'}`, { body: msg.text });
            }
          }
        }
      });
      if(snapshot.docChanges().length === 0) {
         snapshot.forEach(doc => addMessageToUI(doc.data()));
      }
      el("chat-messages").scrollTop = el("chat-messages").scrollHeight;
    }, error => say("❌ Chat Error"));
}

function addMessageToUI(msg) {
  const msgsDiv = el("chat-messages");
  const div = document.createElement("div");
  const isMe = msg.senderId === currentUserId;
  div.className = "jy-b " + (isMe ? "me" : "them");
  
  let senderName = msg.senderName || 'Unknown';
  if (msg.senderRole !== undefined && familyData[msg.senderRole]) {
    senderName = familyData[msg.senderRole].name;
  }
  
  const time = msg.timestamp ? new Date(msg.timestamp.seconds * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '...';
  div.innerHTML = `<b style="font-size:11px;opacity:0.7">${senderName}</b><br>${(msg.text || "").replace(/</g, '&lt;')}<span class="jy-t">${time}${isMe ? ' ✓✓' : ''}</span>`;
  msgsDiv.appendChild(div);
}

async function sendMessage() {
  const input = el("chat-input");
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  try {
    await db.collection("families").doc(familyCode).collection("chats").doc("global").collection("messages").add({
      senderId: currentUserId, senderName: myProfile.name, senderRole: myRole, text: text, timestamp: firebase.firestore.FieldValue.serverTimestamp()
    });
  } catch (err) { say("❌ Error: " + err.message); }
}

function quickSend(text) { el("chat-input").value = text; sendMessage(); }
if(el("chat-input")) el("chat-input").addEventListener("keydown", function(e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } });

// Bind chat close buttons
setTimeout(() => {
  const closeChatBtn = el("btn-close-chat");
  if (closeChatBtn) closeChatBtn.onclick = closeChat;
  const chatBackdrop = el("chat-backdrop");
  if (chatBackdrop) chatBackdrop.onclick = closeChat;
}, 100);

// ================= BELL =================
function ringBell() {
  requestNotificationPermission();
  db.collection("families").doc(familyCode).collection("bells").add({
    fromRole: myRole, fromName: myProfile.name, timestamp: firebase.firestore.FieldValue.serverTimestamp()
  });
  playBellSound();
  say("🔔 Bell rang!");
}

function listenForBells() {
  db.collection("families").doc(familyCode).collection("bells")
    .orderBy("timestamp", "desc").limit(1)
    .onSnapshot((snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === "added") {
          const bell = change.doc.data();
          if (bell.fromRole !== myRole) {
            playBellSound();
            say(`🔔 ${bell.fromName} rang the bell!`);
          }
        }
      });
    });
}

// ================= PEERJS CALLS (FIXED - Point 3) =================
function initPeerJS() {
  if (peer) { 
    try { peer.destroy(); } catch(e) {}
    peer = null; 
  }
  if (heartbeatInterval) clearInterval(heartbeatInterval);
  
  const peerId = `jyot_${familyCode}_${myRole}`;
  peer = new Peer(peerId, { debug: 2 });
  
  peer.on('open', (id) => {
    console.log('✅ My Peer ID:', id);
    rtdb.ref(`families/${familyCode}/peers/${myRole}`).set({ 
      peerId: id, userId: currentUserId, online: true, name: myProfile.name,
      lastSeen: firebase.database.ServerValue.TIMESTAMP 
    });
    startHeartbeat();
  });
  
  peer.on('connection', (conn) => {
    // Handle data connections if needed
    console.log('Data connection from:', conn.peer);
  });
  
  peer.on('call', (call) => {
    console.log('📞 Incoming call from:', call.peer);
    incomingCallData = call;
    const meta = call.metadata || {};
    el("inc-name").textContent = meta.fromName || "Family Member";
    el("inc-type").textContent = meta.video ? "Incoming Video Call..." : "Incoming Audio Call...";
    el("incoming-call").style.display = "flex";
  });
  
  peer.on('error', (err) => { 
    console.error("PeerJS Error:", err); 
    if(err.type === 'peer-unavailable') say("⚠️ User offline.");
    else if(err.type === 'unavailable-id') {
      console.log("Re-initializing peer...");
      setTimeout(() => initPeerJS(), 3000);
    }
    else say("⚠️ Call Error: " + err.type); 
  });
  
  peer.on('disconnected', () => {
    console.log("Peer disconnected, reconnecting...");
    try { peer.reconnect(); } catch(e) {}
  });
  
  window.addEventListener('beforeunload', () => { 
    rtdb.ref(`families/${familyCode}/peers/${myRole}`).update({ online: false }); 
    if(peer) try { peer.destroy(); } catch(e) {}
  });
}

async function openCall(type) {
  requestNotificationPermission();
  
  // FIX 3: Find ALL online members, pick first one that's not me
  let targetRole = -1;
  for(let i=0; i<4; i++) { 
    if(i !== myRole && familyData[i] && familyData[i].userId && !familyData[i].name.startsWith("Empty")) { 
      // Check if online via RTDB peers
      const peerRef = rtdb.ref(`families/${familyCode}/peers/${i}`);
      const snap = await peerRef.once('value');
      if (snap.exists() && snap.val().online) {
        targetRole = i; 
        break; 
      }
    } 
  }
  
  if (targetRole === -1) { 
    say("⚠️ No online member! Check Settings - dono green dot hone chahiye."); 
    return; 
  }
  if (!peer || !peer.id) { say("⚠️ Call service connecting... try again."); return; }
  
  const targetPeerId = `jyot_${familyCode}_${targetRole}`;
  try {
    localStream = await navigator.mediaDevices.getUserMedia({ video: type === 'video', audio: true });
    el("local-video").srcObject = localStream;
    el("local-video").style.display = type === 'video' ? 'block' : 'none';
    el("call-person-name").textContent = familyData[targetRole].name;
    el("call-overlay").style.display = "flex";
    say("Calling " + familyData[targetRole].name + "...");
    
    currentCall = peer.call(targetPeerId, localStream, { metadata: { fromRole: myRole, fromName: myProfile.name, video: type === 'video' } });
    currentCall.on('stream', (remoteStream) => { el("remote-video").srcObject = remoteStream; startCallTimer(); });
    currentCall.on('close', () => endCall());
    currentCall.on('error', (err) => { console.error("Call error:", err); say("❌ Call failed"); endCall(); });
  } catch (err) { 
    console.error(err);
    say("⚠️ Camera/Mic denied."); 
    el("call-overlay").style.display = "none";
  }
}

function acceptCall() {
  if (!incomingCallData) return;
  el("incoming-call").style.display = "none";
  el("call-overlay").style.display = "flex";
  const meta = incomingCallData.metadata || {};
  el("call-person-name").textContent = meta.fromName || "Family";
  
  navigator.mediaDevices.getUserMedia({ video: meta.video, audio: true }).then(stream => {
    localStream = stream;
    el("local-video").srcObject = stream;
    el("local-video").style.display = meta.video ? 'block' : 'none';
    incomingCallData.answer(stream);
    currentCall = incomingCallData;
    incomingCallData = null;
    currentCall.on('stream', (remoteStream) => { el("remote-video").srcObject = remoteStream; });
    currentCall.on('close', () => endCall());
    currentCall.on('error', () => endCall());
    startCallTimer();
  }).catch(err => {
    say("⚠️ Camera/Mic denied");
    declineCall();
  });
}

function declineCall() { 
  if (incomingCallData) { try { incomingCallData.close(); } catch(e) {} } 
  incomingCallData = null; 
  el("incoming-call").style.display = "none"; 
}

function endCall() {
  if (currentCall) { try { currentCall.close(); } catch(e) {} }
  if (localStream) localStream.getTracks().forEach(t => t.stop());
  el("call-overlay").style.display = "none";
  el("remote-video").srcObject = null; el("local-video").srcObject = null;
  clearInterval(callTimer); callSeconds = 0; el("call-timer").textContent = "00:00"; currentCall = null; 
  
  setTimeout(() => initPeerJS(), 1500);
  say("Call ended.");
}

function toggleMic() { if (localStream) { const t = localStream.getAudioTracks()[0]; if (t) { t.enabled = !t.enabled; el("btn-mic").textContent = t.enabled ? "🎙️" : "🔇"; } } }
function toggleCam() { if (localStream) { const t = localStream.getVideoTracks()[0]; if (t) { t.enabled = !t.enabled; el("btn-cam").textContent = t.enabled ? "📹" : "🚫"; } } }
function startCallTimer() { callSeconds = 0; callTimer = setInterval(() => { callSeconds++; const m = Math.floor(callSeconds / 60).toString().padStart(2, '0'); const s = (callSeconds % 60).toString().padStart(2, '0'); el("call-timer").textContent = `${m}:${s}`; }, 1000); }

// ================= 3D APP (Music Removed - Point 4) =================
function init3DApp() {
  if(!window.THREE){el("wrap").innerHTML='<p style="padding:20px;color:#f3e9d2">3D library did not load.</p>';return;}

  var members = familyData.map((f, i) => {
    let sc = 1.0, dress = 0, long = 0;
    let skin = f.gender === 'female' ? 0xe8b48a : 0xd9a07a;
    let hair = f.gender === 'female' ? 0x1b1b1b : 0x222222;
    let shirt = f.gender === 'female' ? 0xd9467a : 0x3b7dd8;
    let pants = f.gender === 'female' ? 0x7a2a50 : 0x2c3350;
    if (!f || f.name.startsWith("Empty")) { shirt = 0x555555; pants = 0x333333; } 
    if (f.gender === 'female' && f && !f.name.startsWith("Empty")) { dress = 1; long = 1; }
    return { n: f ? f.name : "Empty", h: 0, skin, hair, shirt, pants, sc, dress, long, photo: f ? f.photo : null };
  });

  function lvl(h){return Math.max(0.05,1-(h/3)*0.95)}
  function rnd(a,b){return a+Math.random()*(b-a)}
  function fmt(h){var m=Math.round(h*60);return m<60?m+" min":Math.floor(m/60)+" h "+(m%60)+" min"}
  function fy(f){return f?0:3}
  function expired(i){ if(ub[i]!==0)return false; if(force[i])return true; var p=wk[i].split(":"),d=new Date(sleepAt[i]); d.setHours(parseInt(p[0],10),parseInt(p[1],10),0,0); if(d.getTime()<=sleepAt[i])d.setDate(d.getDate()+1); return Date.now()>d.getTime()+2*3600*1000; }

  var cv=el("c"),wrap=el("wrap");
  var renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  scene3D = new THREE.Scene();
  scene3D.background = new THREE.Color(isDayMode ? 0x87ceeb : 0x0a1022);
  var camera=new THREE.PerspectiveCamera(45,1,0.1,150);
  scene3D.add(new THREE.HemisphereLight(0x5a6aa8,0x1a1f33,0.55));
  dayLight = new THREE.DirectionalLight(0x9db4ff, isDayMode ? 0.8 : 0.25);
  dayLight.position.set(-6,10,12);
  scene3D.add(dayLight);

  sunMesh = new THREE.Mesh(new THREE.SphereGeometry(2,20,20), new THREE.MeshBasicMaterial({color:0xffdd44}));
  sunMesh.position.set(-22,26,-45);
  sunMesh.visible = isDayMode;
  scene3D.add(sunMesh);

  function M(c,r){return new THREE.MeshStandardMaterial({color:c,roughness:r==null?0.85:r})}
  function B(w,h,d,c,x,y,z,p){var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));m.position.set(x,y,z);(p||scene3D).add(m);return m}

  var ground=new THREE.Mesh(new THREE.CircleGeometry(40,48),M(0x16261f,1)); ground.rotation.x=-Math.PI/2;ground.position.y=-0.31;scene3D.add(ground);
  var st=[];for(var s=0;s<260;s++){var a=Math.random()*6.283,e=0.25+Math.random()*1.1;st.push(Math.cos(a)*Math.cos(e)*70,Math.sin(e)*70,-Math.abs(Math.sin(a))*Math.cos(e)*70-5);}
  var sgm=new THREE.BufferGeometry();sgm.setAttribute("position",new THREE.Float32BufferAttribute(st,3)); 
  var starsPoints = new THREE.Points(sgm,new THREE.PointsMaterial({color:0xffffff,size:0.35}));
  starsPoints.visible = !isDayMode;
  scene3D.add(starsPoints);
  
  moonMesh3D=new THREE.Mesh(new THREE.SphereGeometry(2,20,20),new THREE.MeshBasicMaterial({color:0xf4efd8})); 
  moonMesh3D.position.set(22,26,-45);
  moonMesh3D.visible = !isDayMode;
  scene3D.add(moonMesh3D);

  B(9.6,0.3,4.2,0x6b6256,0,-0.15,0.4);
  [-4.625,4.625].forEach(function(x){B(0.25,6.25,3.45,0xd9ccb2,x,3.0,0);});
  [[-2.35,0xc9b3d6,3],[2.35,0x9ec3ca,3],[-2.35,0xe0c79a,0],[2.35,0xb4c89c,0]].forEach(function(r){B(4.7,3,0.2,r[1],r[0],r[2]+1.5,-1.7);});
  [0,3].forEach(function(f){ B(0.3,3,1.9,0xdcd3c3,0,f+1.5,-0.65);B(0.3,3,0.1,0xdcd3c3,0,f+1.5,1.55);B(0.3,0.9,1.2,0xdcd3c3,0,f+2.55,0.9); });
  B(9,0.25,2.35,0x8a6f4c,0,2.875,0.425); B(4.85,0.25,0.85,0x8a6f4c,-2.075,2.875,-1.175);B(0.55,0.25,0.85,0x8a6f4c,4.225,2.875,-1.175);
  B(9.6,0.25,3.6,0xcfc4ae,0,6.125,0);
  [-1,1].forEach(function(s){var r=new THREE.Mesh(new THREE.BoxGeometry(5.6,0.22,4.2),M(0x8f3f26));r.rotation.z=-s*0.42;r.position.set(s*2.45,7.1,0);scene3D.add(r);});
  for(var k=0;k<14;k++)B(0.257,(k+1)*0.214,0.8,0x9b8566,0.35+(k+0.5)*0.257,(k+1)*0.107,-1.15);
  [0,3].forEach(function(f){B(8.8,0.07,0.07,0x6b5030,0,f+0.03,1.6);});

  var CX=[-2.35,2.35];
  function bed(col,f){ var s=col?1:-1,bx=s*3.4,y=fy(f); B(1.9,0.3,1.0,0x6a4a2a,bx,y+0.2,0.7);B(1.8,0.16,0.92,0xf1ece0,bx,y+0.43,0.7); B(0.4,0.12,0.7,0xffffff,bx+s*0.7,y+0.57,0.7);B(1.0,0.2,0.96,col?0x4f7fb0:0xb05a6a,bx-s*0.3,y+0.55,0.7); }
  function plant(x,y,z){B(0.3,0.3,0.3,0x8a5a3a,x,y+0.15,z);var l=new THREE.Mesh(new THREE.SphereGeometry(0.32,12,10),M(0x2e8b57));l.position.set(x,y+0.6,z);scene3D.add(l);}
  for(var r=0;r<4;r++){bed(r&1,r>>1);}
  plant(-0.5,3,-1.3);plant(1.1,3,1.3);
  B(1.3,0.06,0.65,0x7a5a3a,-1.7,3.75-3+0,-1.25);scene3D.children.pop();
  B(1.3,0.06,0.65,0x7a5a3a,-1.6,0.75,-1.2);B(0.06,0.75,0.06,0x5a4228,-2.2,0.37,-1.45);B(0.06,0.75,0.06,0x5a4228,-1.0,0.37,-1.45);
  var lap=B(0.45,0.3,0.03,0x9ad1ff,-1.6,1.0,-1.35);lap.material=new THREE.MeshBasicMaterial({color:0x9ad1ff});
  var rug=[0xc0584a,0x4a7fa6,0xb8963e,0x5a9a6a];
  for(var q=0;q<4;q++){var rg=new THREE.Mesh(new THREE.CylinderGeometry(0.9,0.9,0.02,28),M(rug[q]));rg.position.set(CX[q&1]+(q&1?-0.9:0.9)*(q&1?1:1)*0.2,fy(q>>1)+0.011,0.2);rg.scale.set(1,1,0.8);scene3D.add(rg);}

  B(1.5,0.9,0.6,0x8a7a66,-1.6,3.45,-1.3); B(0.5,0.03,0.4,0x222222,-1.6,3.91,-1.3);
  var pot=new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.17,0.2,14),M(0x9aa0a8,.4));pot.position.set(-1.6,4.02,-1.3);scene3D.add(pot);
  B(0.06,0.75,1.15,0x111111,0.2,4.35,-0.4); var tvM=new THREE.MeshBasicMaterial({color:0x151a2a});
  var tv=new THREE.Mesh(new THREE.BoxGeometry(0.02,0.62,1.0),tvM);tv.position.set(0.24,4.35,-0.4);scene3D.add(tv);
  B(0.4,0.9,0.4,0x222733,0.55,0.45,-0.3); var spkM=new THREE.MeshBasicMaterial({color:0x444c66});
  var spk=new THREE.Mesh(new THREE.CylinderGeometry(0.14,0.14,0.04,16),spkM);spk.rotation.z=Math.PI/2;spk.position.set(0.77,0.3,-0.3);scene3D.add(spk);

  var ACT=[ {x:-1.6,z:-0.7,yaw:Math.PI,em:"🍳",txt:"cooking dinner 🍳"}, {x:1.4,z:-0.4,yaw:-Math.PI/2,em:"📺",txt:"watching TV 📺"}, {x:-1.6,z:-0.55,yaw:Math.PI,em:"💻",txt:"studying on the laptop 💻"}, {x:1.6,z:0.4,yaw:0,em:"🎵",txt:"dancing to music 🎵"} ];

  var PT=[],ptex={};
  function mkTex(draw){var c=document.createElement("canvas");c.width=c.height=64;draw(c.getContext("2d"));return new THREE.CanvasTexture(c);}
  function radial(col){return mkTex(function(g){var r=g.createRadialGradient(32,32,2,32,32,30);r.addColorStop(0,col);r.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=r;g.fillRect(0,0,64,64);});}
  function glyph(ch,col){return mkTex(function(g){g.font="44px sans-serif";g.textAlign="center";g.fillStyle=col;g.fillText(ch,32,46);});}
  ptex.puff=radial("rgba(255,255,255,0.85)");ptex.spark=radial("rgba(255,215,120,1)"); ptex.note=glyph("♪","#ffe9a8");ptex.heart=glyph("❤","#ff5a7a");ptex.z=glyph("Z","#9db4ff");
  for(var pi=0;pi<70;pi++){var ps=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false,opacity:0}));ps.visible=false;scene3D.add(ps);PT.push({sp:ps,l:0,m:1,s:1,gr:0,vx:0,vy:0,vz:0});}
  function emit(type,x,y,z,vx,vy,vz,life,size,grow){ for(var i=0;i<PT.length;i++){var p=PT[i];if(p.l>0)continue; p.l=p.m=life;p.s=size;p.gr=grow||0;p.vx=vx;p.vy=vy;p.vz=vz; p.sp.material.map=ptex[type];p.sp.material.blending=(type==="spark")?THREE.AdditiveBlending:THREE.NormalBlending; p.sp.material.needsUpdate=true;p.sp.position.set(x,y,z);p.sp.visible=true;return;} }
  function updP(dt){ PT.forEach(function(p){ if(p.l<=0)return;p.l-=dt; if(p.l<=0){p.sp.visible=false;return;} p.sp.position.x+=p.vx*dt;p.sp.position.y+=p.vy*dt;p.sp.position.z+=p.vz*dt; var k=p.l/p.m;p.sp.material.opacity=Math.min(1,k*1.6); var sz=p.s*(1+p.gr*(1-k));p.sp.scale.set(sz,sz,1); }); }
  function burst(type,i){ var c=chs[i],y=c.g.position.y+1.9*members[i].sc,n=(type==="heart")?7:12; for(var k=0;k<n;k++){var a=Math.random()*6.283; emit(type,c.g.position.x+Math.cos(a)*0.15,y,c.g.position.z+Math.sin(a)*0.15,Math.cos(a)*0.5,rnd(0.5,1.2),Math.sin(a)*0.3,type==="heart"?1.8:1.0,type==="heart"?0.35:0.25,0.3);} }
  function bulbSparks(r){ var bx=CX[r&1],by=fy(r>>1)+2.5; for(var k=0;k<10;k++){var a=Math.random()*6.283;emit("spark",bx,by,0.1,Math.cos(a)*0.8,Math.sin(a)*0.8,0,0.8,0.25,0.2);} }
  var fl=[0,0,0,0],pal=[0,0,0,0],beatT=0;

  var AC=null,soundOn=true,userActed=false;
  function ac(){ if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}} if(AC&&AC.state==="suspended"){try{AC.resume();}catch(e){}} return AC; }
  document.addEventListener("pointerdown",function(){userActed=true;ac();},true);
  function tone(f,t,d,type,vol,slide){ if(!soundOn||!userActed)return;var a=ac();if(!a)return; var o=a.createOscillator(),g=a.createGain(),t0=a.currentTime+t; o.type=type||"sine";o.frequency.setValueAtTime(f,t0); if(slide)o.frequency.exponentialRampToValueAtTime(slide,t0+d); g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(vol||0.12,t0+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t0+d); o.connect(g);g.connect(a.destination);o.start(t0);o.stop(t0+d+0.05); }
  var SND={ click:function(on){tone(on?1200:700,0,0.05,"square",0.05);tone(on?1800:500,0.04,0.06,"square",0.04);}, ok:function(){[523,659,784,1047].forEach(function(f,i){tone(f,i*0.1,0.35,"sine",0.12);});}, love:function(){tone(660,0,0.15,"sine",0.12);tone(880,0.12,0.3,"sine",0.12);}, alert:function(){tone(880,0,0.15,"triangle",0.14);tone(660,0.2,0.2,"triangle",0.14);tone(880,0.4,0.15,"triangle",0.14);}, select:function(){tone(520,0,0.07,"sine",0.07);} };
  el("snd").onclick=function(){soundOn=!soundOn;el("snd").textContent=soundOn?"🔊 Sound: on":"🔇 Sound: off";userActed=true;ac();if(soundOn)SND.select();};

  function doAct(c,T,dt){ var P=c.P,r=c.act; if(r===0){ P.aR.rotation.x=-1.0+Math.sin(T*5)*0.2;P.aR.rotation.z=-0.15+Math.cos(T*5)*0.2;P.aL.rotation.x=-0.7; c.pt+=dt;if(c.pt>0.3){c.pt=0;emit("puff",-1.6+rnd(-0.06,0.06),4.15,-1.3,rnd(-0.05,0.05),0.5,0,1.4,0.25,1.2);} }else if(r===1){ var lau=Math.sin(T*0.9)>0.82; if(lau){P.aL.rotation.x=-2.2;P.aR.rotation.x=-2.2;c.bd.position.y=Math.abs(Math.sin(T*14))*0.03;} }else if(r===2){ P.aL.rotation.x=-1.15+Math.sin(T*14)*0.08;P.aR.rotation.x=-1.15+Math.sin(T*14+2)*0.08; }else{ var b=Math.sin(T*6); c.bd.position.y=Math.abs(b)*0.06;c.bd.rotation.z=Math.sin(T*3)*0.08; P.aL.rotation.x=-2.4+b*0.5;P.aR.rotation.x=-2.4-b*0.5;P.lL.rotation.x=b*0.3;P.lR.rotation.x=-b*0.3; c.pt+=dt;if(c.pt>0.5){c.pt=0;emit("note",c.g.position.x+rnd(-0.3,0.3),c.g.position.y+1.9*members[c.i].sc,c.g.position.z+0.2,rnd(-0.3,0.3),0.7,0,1.6,0.3,0.2);} } }

  var bulbs=[],lights=[],glows=[],bmats=[],boxes=[],gtex;
  (function(){var c=document.createElement("canvas");c.width=c.height=64;var g=c.getContext("2d"),gr=g.createRadialGradient(32,32,2,32,32,32); gr.addColorStop(0,"rgba(255,210,120,1)");gr.addColorStop(1,"rgba(255,170,60,0)");g.fillStyle=gr;g.fillRect(0,0,64,64);gtex=new THREE.CanvasTexture(c);})();
  for(var i=0;i<4;i++){ var bx=CX[i&1],by=fy(i>>1); B(0.02,0.5,0.02,0x777777,bx,by+2.75,0); var bm=new THREE.MeshBasicMaterial({color:0x444444});bmats.push(bm); var bl=new THREE.Mesh(new THREE.SphereGeometry(0.14,14,12),bm);bl.position.set(bx,by+2.5,0);bl.userData.bulb=i;scene3D.add(bl);bulbs.push(bl); var pl=new THREE.PointLight(0xffd27a,0,8,2);pl.position.set(bx,by+2.3,0.3);scene3D.add(pl);lights.push(pl); var gs=new THREE.Sprite(new THREE.SpriteMaterial({map:gtex,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:0})); gs.scale.set(2.6,2.6,1);gs.position.set(bx,by+2.5,0.1);scene3D.add(gs);glows.push(gs); var hb=new THREE.Mesh(new THREE.BoxGeometry(4.3,3,3.2),new THREE.MeshBasicMaterial({visible:false})); hb.position.set(bx,by+1.5,0);hb.userData.room=i;scene3D.add(hb);boxes.push(hb); }

  var sws=[],swHit=[];
  for(var swi=0;swi<4;swi++){ var sx0=(swi&1)?0.75:-0.75,sy0=fy(swi>>1)+1.4; B(0.4,0.62,0.04,0xf2eee4,sx0,sy0,-1.58); var rk=new THREE.Mesh(new THREE.BoxGeometry(0.17,0.36,0.06),M(0xd9d4c6,.5));rk.position.set(sx0,sy0,-1.55);scene3D.add(rk); var ledM=new THREE.MeshBasicMaterial({color:0xffc866}); var led=new THREE.Mesh(new THREE.SphereGeometry(0.035,8,6),ledM);led.position.set(sx0,sy0+0.25,-1.55);scene3D.add(led); var hh=new THREE.Mesh(new THREE.BoxGeometry(0.9,1.1,0.4),new THREE.MeshBasicMaterial({visible:false}));hh.position.set(sx0,sy0,-1.45);hh.userData.sw=swi;scene3D.add(hh); sws.push({r:rk,led:ledM});swHit.push(hh); }

  function sprite(w,h,cw,ch){ var c=document.createElement("canvas");c.width=cw;c.height=ch; var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false})); sp.scale.set(w,h,1);return {sp:sp,c:c,t:null}; }
  function drawName(o,txt){var g=o.c.getContext("2d");g.clearRect(0,0,256,64);g.font="bold 34px system-ui,sans-serif";g.textAlign="center";g.fillStyle="#fff";g.shadowColor="#000";g.shadowBlur=6;g.fillText(txt,128,44);o.sp.material.map.needsUpdate=true;}
  function drawBub(o,txt){if(o.t===txt)return;o.t=txt;var g=o.c.getContext("2d");g.clearRect(0,0,64,64);g.font="40px sans-serif";g.textAlign="center";g.fillText(txt,32,46);o.sp.material.map.needsUpdate=true;o.sp.visible=!!txt;}

  function person(m){ var g=new THREE.Group(),bd=new THREE.Group();g.add(bd); var skin=M(m.skin,.6),shirt=M(m.shirt,.8),pants=M(m.pants,.8),hair=M(m.hair,.9),P={}; function cyl(rt,rb,h,mt,x,y,z,p){var o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,12),mt);o.position.set(x,y,z);(p||bd).add(o);return o;} [-1,1].forEach(function(s){ var lg=new THREE.Group();lg.position.set(s*0.1,0.92,0);bd.add(lg); cyl(0.078,0.058,0.86,pants,0,-0.43,0,lg); var sh=new THREE.Mesh(new THREE.BoxGeometry(0.11,0.07,0.24),M(0x222222));sh.position.set(0,-0.89,0.05);lg.add(sh); P[s<0?"lL":"lR"]=lg; var ar=new THREE.Group();ar.position.set(s*0.25,1.5,0);bd.add(ar); cyl(0.052,0.046,0.3,shirt,0,-0.15,0,ar);cyl(0.042,0.036,0.3,skin,0,-0.45,0,ar); var hd=new THREE.Mesh(new THREE.SphereGeometry(0.045,10,8),skin);hd.position.y=-0.63;ar.add(hd); P[s<0?"aL":"aR"]=ar; }); cyl(0.2,0.165,0.62,shirt,0,1.23,0); cyl(0.165,0.17,0.2,pants,0,0.94,0); if(m.dress)cyl(0.17,0.32,0.62,shirt,0,0.7,0); cyl(0.045,0.05,0.12,skin,0,1.58,0); var head=new THREE.Group();head.position.y=1.71;head.scale.set(0.93,1.08,1);bd.add(head); head.add(new THREE.Mesh(new THREE.SphereGeometry(0.13,24,18),skin)); var hc=new THREE.Mesh(new THREE.SphereGeometry(0.139,22,14,0,6.283,0,1.9),hair);hc.rotation.x=-0.28;head.add(hc); if(m.long){var lh=new THREE.Mesh(new THREE.CylinderGeometry(0.125,0.1,0.42,14),hair);lh.position.set(0,-0.15,-0.06);head.add(lh);} var face=[]; [-1,1].forEach(function(s){ var e=new THREE.Mesh(new THREE.SphereGeometry(0.02,8,8),M(0x1a1010,.3));e.position.set(s*0.045,0.015,0.118);head.add(e);face.push(e); var b=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.009,0.01),hair);b.position.set(s*0.045,0.058,0.122);head.add(b);face.push(b); }); var no=new THREE.Mesh(new THREE.SphereGeometry(0.02,8,8),M(m.skin*0.93,.6));no.position.set(0,-0.012,0.13);head.add(no);face.push(no); var mo=new THREE.Mesh(new THREE.BoxGeometry(0.055,0.009,0.01),M(0xa14a4a));mo.position.set(0,-0.055,0.122);head.add(mo);face.push(mo); var patch=new THREE.Mesh(new THREE.SphereGeometry(0.143,24,20,Math.PI/2-0.8,1.6,0.55,1.7),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8})); patch.visible=false;head.add(patch); P.patch=patch;P.face=face; g.scale.setScalar(m.sc); return {g:g,bd:bd,P:P}; }

  var chs=[];
  for(var n=0;n<4;n++){ var pp=person(members[n]),nm=sprite(1.5,0.375,256,64),bb=sprite(0.55,0.55,64,64); pp.g.add(nm.sp);pp.g.add(bb.sp); nm.sp.position.y=2.05;bb.sp.position.y=2.5; drawName(nm,members[n].n);drawBub(bb,""); pp.g.userData.c=n;scene3D.add(pp.g); var col=n&1; chs.push({i:n,g:pp.g,bd:pp.bd,P:pp.P,nm:nm,bb:bb, x:rnd(col?1:-3,col?3:-1),y:fy(n>>1),z:rnd(-0.3,1.1), path:[],next:rnd(1,4),act:-1,goal:-1,actT:0,pt:0,sa:-2,lie:false,f:0,yaw:0,ph:0,bt:0,btxt:"",mv:false}); }

  function planTo(c,r,tx,tz){ var tf=r>>1,tc=r&1,cf=c.y>1.5?0:1,cc=c.x<0?0:1,p=[]; function door(f){p.push({x:0,y:fy(f),z:0.9});} if(cf===tf){if(cc!==tc)door(cf);} else if(cf===1){if(cc===0)door(1);p.push({x:0.35,y:0.12,z:-1.15});p.push({x:3.95,y:3.02,z:-1.15});if(tc===0)door(0);} else{if(cc===0)door(0);p.push({x:3.95,y:3.02,z:-1.15});p.push({x:0.35,y:0.12,z:-1.15});if(tc===0)door(1);} p.push({x:tx,y:fy(tf),z:tz});c.path=p; }
  function spot(r){ var z,x; if(r&1){z=rnd(-0.4,1.1);x=z<0.15?rnd(0.8,4.0):rnd(0.8,2.3);} else{z=rnd(-1.0,1.1);x=z<0.15?rnd(-4.0,-0.8):rnd(-2.3,-0.8);} return {x:x,z:z}; }
  function pickRoom(){var ok=[];for(var r=0;r<4;r++)if(lvl(members[r].h)>0.3&&ub[r]>0)ok.push(r);return ok.length?ok[Math.floor(Math.random()*ok.length)]:0;}
  function bubble(c,t,s){c.btxt=t;c.bt=s;}
  function onStairs(c){return c.y>0.2&&c.y<2.9&&Math.abs(c.z+1.15)<0.3;}
  function angLerp(a,b,t){var d=((b-a+Math.PI*3)%(Math.PI*2))-Math.PI;return a+d*t;}

  var az=0.3,elv=0.13,zoom=1,target=new THREE.Vector3(0,3.2,0);
  function place(){ var asp=cv.clientWidth/Math.max(1,cv.clientHeight); var r0=Math.max(12.5,14.5/asp)*zoom; camera.position.set(target.x+r0*Math.cos(elv)*Math.sin(az),target.y+r0*Math.sin(elv),target.z+r0*Math.cos(elv)*Math.cos(az)); camera.lookAt(target); }
  function resize(){ var w=wrap.clientWidth,h=wrap.clientHeight; renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();place(); }
  window.addEventListener("resize",resize);

  var ptrs={},moved=0,t0=0,pinch=0;
  cv.addEventListener("pointerdown",function(e){cv.setPointerCapture(e.pointerId);ptrs[e.pointerId]={x:e.clientX,y:e.clientY};moved=0;t0=Date.now();});
  cv.addEventListener("pointermove",function(e){ var p=ptrs[e.pointerId];if(!p)return; var ids=Object.keys(ptrs); if(ids.length===2){ p.x=e.clientX;p.y=e.clientY; var a=ptrs[ids[0]],b=ptrs[ids[1]],d=Math.hypot(a.x-b.x,a.y-b.y); if(pinch){zoom=Math.min(1.5,Math.max(0.5,zoom*pinch/d));place();} pinch=d;moved=99;return; } var dx=e.clientX-p.x,dy=e.clientY-p.y; moved+=Math.abs(dx)+Math.abs(dy);p.x=e.clientX;p.y=e.clientY; az=Math.min(1.1,Math.max(-1.1,az-dx*0.006)); elv=Math.min(0.6,Math.max(0.02,elv+dy*0.004));place(); });
  cv.addEventListener("pointerup",function(e){ var tap=moved<8&&Date.now()-t0<500&&Object.keys(ptrs).length===1; delete ptrs[e.pointerId];pinch=0; if(tap)onTap(e.clientX,e.clientY); });
  cv.addEventListener("pointercancel",function(e){delete ptrs[e.pointerId];pinch=0;});
  cv.addEventListener("wheel",function(e){e.preventDefault();zoom=Math.min(1.5,Math.max(0.5,zoom*(1+e.deltaY*0.001)));place();},{passive:false});

  var ray=new THREE.Raycaster(),mv=new THREE.Vector2();
  function owner(o){while(o){if(o.userData&&o.userData.c!==undefined)return o.userData.c;o=o.parent;}return -1;}
  
  function onTap(x,y){ 
    var rc=cv.getBoundingClientRect(); 
    mv.set((x-rc.left)/rc.width*2-1,-((y-rc.top)/rc.height)*2+1); 
    ray.camera=camera;ray.setFromCamera(mv,camera); 
    var targets=chs.map(function(c){return c.g;}).concat(bulbs,boxes,swHit); 
    var hits=ray.intersectObjects(targets,true),room=-1,i; 
    
    for(i=0;i<hits.length;i++){ 
      var o=hits[i].object,ci=owner(o); 
      if(o.userData.bulb!==undefined || o.userData.sw!==undefined){
        var targetRoom = o.userData.bulb !== undefined ? o.userData.bulb : o.userData.sw;
        if(targetRoom !== myRole) { say("🔒 Yeh " + (familyData[targetRoom] ? familyData[targetRoom].name : "Unknown") + " ka room hai."); return; }
        toggleBulb(targetRoom);
        return;
      }
      if(ci>=0){
        openSpeechForCharacter(ci);
        sel=ci;SND.select();el("hrs").value=Math.min(4,members[sel].h);info();
        return; 
      } 
      if(o.userData.room!==undefined&&room<0)room=o.userData.room; 
    } 
    if(room>=0){ 
      var c=chs[myRole]; 
      if(members[myRole].h>=3||ub[myRole]===0){say("Aap so rahe hain.");return;} 
      if(onStairs(c))return; 
      var sp=spot(room);c.act=-1;c.goal=-1;SND.select();planTo(c,room,sp.x,sp.z);c.next=12;bubble(c,"👟",1.5); 
    } 
  }

  function toggleBulb(r){ 
    fl[r]=0.4; 
    if(ub[r]>0){ubs[r]=ub[r];ub[r]=0;sleepAt[r]=Date.now();force[r]=0;}
    else{ub[r]=ubs[r]||0.8;force[r]=0;} 
    el("hrs").value=Math.min(4,members[myRole].h);info(); 
    say(ub[r]>0?myProfile.name+" ne light on ki.":myProfile.name+" so raha hai 😴"); 
    updateState(); 
    SND.click(ub[r]>0);if(ub[r]>0)bulbSparks(r); 
  }

  function info(){ 
    var m=members[myRole],t; 
    el("who").textContent=myProfile.name + " (Me)";
    el("hv").textContent=m.h.toFixed(1); 
    var bv=Math.round((ub[myRole]>0?ub[myRole]:ubs[myRole])*100);el("bri").value=bv;el("bv").textContent=ub[myRole]>0?bv:"off"; 
    if(m.h<1)t="Active right now."; else if(m.h<2)t="Last active "+fmt(m.h)+" ago."; else if(m.h<3)t="A reminder was sent."; else t=myProfile.name+" has not used phone for 3 hours. ⚠️"; 
    el("wk").value=wk[myRole]; 
    if(ub[myRole]===0)t=myProfile.name+" is sleeping 😴 (Auto-wake: "+wk[myRole]+")"; 
    var c0=chs[myRole];if(c0&&c0.act>=0&&ub[myRole]>0&&m.h<3)t+=" Right now: "+ACT[c0.act].txt+"."; 
    el("info").textContent=t; 
  }
  
  el("hrs").oninput=function(e){members[myRole].h=parseFloat(e.target.value);info();};
  el("ok").onclick=function(){ members[myRole].h=0;el("hrs").value=0;if(ub[myRole]===0){ub[myRole]=ubs[myRole]||0.8;force[myRole]=0;updateState();}info(); bubble(chs[myRole],"🪔",2.2);SND.ok();burst("spark",myRole);say(myProfile.name+" is OK."); };
  el("miss").onclick=function(){bubble(chs[myRole],"❤️",2.2);SND.love();burst("heart",myRole);say("❤️ Sent to family");};
  el("wk").onchange=function(e){wk[myRole]=e.target.value||"07:00";info();updateState();};
  el("wdemo").onclick=function(){ if(ub[myRole]!==0){say("Switch the room light off first.");return;} force[myRole]=1;info();say("Demo: morning has come."); };
  el("bri").oninput=function(e){var v=parseInt(e.target.value,10)/100;ub[myRole]=v;ubs[myRole]=v;el("bv").textContent=Math.round(v*100);updateState();};

  var rl=[0,0,0,0],clock=new THREE.Clock(),amber=new THREE.Color(0xffd27a),night=new THREE.Color(0x5a78ff);
  function frame(){ var dt=Math.min(0.05,clock.getDelta()),T=clock.elapsedTime; for(var i=0;i<4;i++){ var c=chs[i],m=members[i],h=m.h,col=i&1,slp=(h>=3||ub[i]===0); var ax=col?1.8:-1.8,az0=0.7; if(slp){ c.act=-1;c.goal=-1; if(!c.lie){ var at=Math.abs(c.x-ax)<0.15&&Math.abs(c.z-az0)<0.15&&Math.abs(c.y-fy(i>>1))<0.1; if(!c.path.length&&!at)planTo(c,i,ax,az0);else if(!c.path.length&&at)c.lie=true; } }else{ if(c.lie){c.lie=false;c.next=1;} if(c.f<0.05&&!c.path.length&&c.act<0){ c.next-=dt; if(c.next<=0){ var rr=Math.random()<0.65?pickRoom():(c.x<0?0:1)+(c.y>1.5?0:2); if(Math.random()<0.7&&lvl(members[rr].h)>0.3&&ub[rr]>0){planTo(c,rr,ACT[rr].x,ACT[rr].z);c.goal=rr;} else{var sp=spot(rr);planTo(c,rr,sp.x,sp.z);c.goal=-1;} c.next=rnd(3,8); } } } c.f+=((c.lie?1:0)-c.f)*Math.min(1,dt*2.2);if(Math.abs((c.lie?1:0)-c.f)<0.01)c.f=c.lie?1:0; c.mv=false; if(c.path.length&&c.f<0.05){ var w=c.path[0],dx=w.x-c.x,dy=w.y-c.y,dz=w.z-c.z,d=Math.hypot(dx,dy,dz),stp=(h<1?2.3:h<2?1.7:1.2)*dt; if(d<=stp){c.x=w.x;c.y=w.y;c.z=w.z;c.path.shift();} else{c.x+=dx/d*stp;c.y+=dy/d*stp;c.z+=dz/d*stp;} if(Math.abs(dx)+Math.abs(dz)>0.01)c.yaw=angLerp(c.yaw,Math.atan2(dx,dz),Math.min(1,dt*8)); c.mv=true; } if(c.goal>=0&&!c.path.length&&c.act<0&&!slp){c.act=c.goal;c.goal=-1;c.actT=rnd(8,13);} if(c.act>=0){c.actT-=dt;if(c.actT<=0){c.act=-1;c.next=rnd(1,3);}else if(!c.mv)c.yaw=angLerp(c.yaw,ACT[c.act].yaw,Math.min(1,dt*6));} var sx=col?2.6:-2.6,sy=fy(i>>1)+0.64,f=c.f; c.g.position.set(c.x+(sx-c.x)*f,c.y+(sy-c.y)*f,c.z+(0.7-c.z)*f); c.g.rotation.y=angLerp(c.yaw,col?-Math.PI/2:Math.PI/2,f); c.bd.rotation.x=-Math.PI/2*f; var P=c.P; if(c.mv){ c.ph+=dt*(h<1?9:h<2?7:5);var sw=Math.sin(c.ph)*0.65; P.lL.rotation.x=sw;P.lR.rotation.x=-sw;P.aL.rotation.x=-sw*0.8;P.aR.rotation.x=sw*0.8; c.bd.position.y=Math.abs(Math.sin(c.ph))*0.03; }else{ var br=Math.sin(T*1.6+i)*0.04; P.lL.rotation.x*=0.8;P.lR.rotation.x*=0.8;P.aL.rotation.x=P.aL.rotation.x*0.8+br;P.aR.rotation.x=P.aR.rotation.x*0.8+br; c.bd.position.y=0;c.bd.rotation.z*=0.8; if(c.act>=0&&c.f<0.05)doAct(c,T,dt); } var bt=""; if(c.bt>0){bt=c.btxt;c.bt-=dt;} else if(c.lie)bt=(ub[i]===0&&!expired(i))?"😴":"⚠️"; else if(c.act>=0)bt=ACT[c.act].em; else if(h>=2&&ub[i]>0)bt="😪"; drawBub(c.bb,bt); var al=(h>=3&&ub[i]>0)||(ub[i]===0&&expired(i));if(al&&!pal[i])SND.alert();pal[i]=al; if(i===myRole&&c.sa!==c.act){c.sa=c.act;info();} if(c.lie&&ub[i]===0&&!expired(i)){c.pt+=dt;if(c.pt>1.3){c.pt=0;emit("z",(col?1:-1)*(2.6+1.4*m.sc),fy(i>>1)+1.0,0.7,0.1,0.4,0,2.0,0.3,0.6);}} c.nm.sp.material.opacity=(i===myRole)?1:0.75; rl[i]+=(lvl(h)*ub[i]-rl[i])*Math.min(1,dt*2.5); var L=rl[i],sleepMode=ub[i]===0; if(fl[i]>0){fl[i]-=dt;L*=(Math.floor(fl[i]*28)%2)?0.25:1;} lights[i].color.copy(sleepMode?night:amber); lights[i].intensity=sleepMode?0.5:L*2.6; glows[i].material.opacity=Math.min(1,L*0.9); bmats[i].color.setRGB(0.25+0.75*L,0.25+0.7*L,0.2+0.5*L); } for(var qs=0;qs<4;qs++){ sws[qs].r.rotation.x+=((ub[qs]>0?-0.32:0.32)-sws[qs].r.rotation.x)*Math.min(1,dt*18); sws[qs].led.color.setHex(ub[qs]>0?0xffc866:0x5a7aff); } var any=function(r){return chs.some(function(c){return c.act===r&&!c.mv;});}; if(any(1))tvM.color.setHSL((T*0.3)%1,0.6,0.35);else tvM.color.setHex(0x151a2a); if(any(2))lap.material.color.setHex(Math.sin(T*9)>0?0x9ad1ff:0x7fbfee);else lap.material.color.setHex(0x2a3550); if(any(3)){spkM.color.setHex(Math.sin(T*6)>0?0x8a96c4:0x444c66);beatT-=dt;if(beatT<=0){beatT=0.5;tone(110,0,0.14,"sine",0.06,60);}}else spkM.color.setHex(0x444c66); updP(dt); renderer.render(scene3D,camera); requestAnimationFrame(frame); }
  
  resize();info();frame();
}
