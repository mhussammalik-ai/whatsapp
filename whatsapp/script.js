const socket = io();
const username = prompt("Enter your name") || "User";
let currentChat = "General";
const messages = document.getElementById("messages");
const typingBox = document.getElementById("typing");

// User online
socket.emit("userOnline", username);
socket.emit("loadChat", currentChat);

// Switch chat
function openChat(chat, el){
  currentChat = chat;
  document.getElementById("chatName").innerText = chat;
  document.querySelectorAll(".chat-item").forEach(c=>c.classList.remove("active"));
  el.classList.add("active");
  messages.innerHTML="";
  socket.emit("loadChat", chat);
  document.getElementById(chat+"-unread").style.display="none";
}

// Send message
function send(){
  const input = document.getElementById("msg");
  if(!input.value) return;
  socket.emit("sendMessage",{
    chat: currentChat,
    user: username,
    text: input.value,
    time: new Date().toLocaleTimeString(),
    type:"text"
  });
  input.value="";
}

// Emoji
function addEmoji(e){ document.getElementById("msg").value+=e; }

// Media placeholder
function addMedia(){ document.getElementById("msg").value += "[Media]"; }

// Call simulation
function call(){ alert("Simulated call"); }

// Typing
function typing(){ socket.emit("typing",{chat:currentChat,user:username}); }

// Receive messages
socket.on("receiveMessage",data=>{
  if(data.chat!==currentChat){
    const unread = document.getElementById(data.chat+"-unread");
    if(unread){ unread.style.display="inline"; unread.innerText=(parseInt(unread.innerText||0)+1); }
    return;
  }
  addMessage(data);
});

// Load chat history
socket.on("chatHistory",msgs=>{
  messages.innerHTML="";
  msgs.forEach(addMessage);
});

// Add message element
function addMessage(data){
  const div = document.createElement("div");
  div.className = data.user===username?"msg sent":data.type==="bot"?"msg bot":"msg received";
  div.innerHTML = `<b>${data.user}</b>: ${data.text}<div class="time">${data.time}</div>`;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}

// Typing indicator
socket.on("typing",data=>{
  if(data.chat===currentChat && data.user!==username){
    typingBox.innerText=`${data.user} is typing...`;
    setTimeout(()=>typingBox.innerText="",2000);
  }
});

// Online status
socket.on("statusUpdate",users=>{
  document.querySelectorAll(".chat-item").forEach(el=>{
    const chatName = el.textContent.trim().split(" ")[0];
    const statusEl = el.querySelector(".status");
    if(users[chatName]) statusEl.innerText="online";
    else statusEl.innerText="offline";
  });
});
