const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

mongoose.connect("mongodb://127.0.0.1:27017/chatClone", {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

const MessageSchema = new mongoose.Schema({
  chat: String,
  user: String,
  text: String,
  time: String,
  type: String
});
const Message = mongoose.model("Message", MessageSchema);

let onlineUsers = {};

io.on("connection", socket => {
  socket.on("userOnline", username => {
    onlineUsers[username] = socket.id;
    io.emit("statusUpdate", onlineUsers);
  });

  socket.on("loadChat", async chat => {
    const msgs = await Message.find({ chat });
    socket.emit("chatHistory", msgs);
  });

  socket.on("sendMessage", async data => {
    await Message.create(data);
    io.emit("receiveMessage", data);

    if (data.text.toLowerCase().includes("hi")) {
      const botMsg = {
        chat: data.chat,
        user: "ChatBot",
        text: "Hello! I am a local bot 🤖",
        time: new Date().toLocaleTimeString(),
        type: "bot"
      };
      await Message.create(botMsg);
      io.emit("receiveMessage", botMsg);
    }
  });

  socket.on("typing", data => {
    socket.broadcast.emit("typing", data);
  });

  socket.on("disconnect", () => {
    for (let u in onlineUsers) {
      if (onlineUsers[u] === socket.id) delete onlineUsers[u];
    }
    io.emit("statusUpdate", onlineUsers);
  });
});

server.listen(3000, () => console.log("Server running at http://localhost:3000"));
