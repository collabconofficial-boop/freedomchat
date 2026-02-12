const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
app.use(express.static("public"));

const server = http.createServer(app);
const io = new Server(server);

const messageHistory = {};

io.on("connection", (socket) => {

  socket.on("joinRoom", (room) => {
    socket.join(room);

    if (!messageHistory[room]) {
      messageHistory[room] = [];
    }

    socket.emit("roomHistory", messageHistory[room]);
  });

  socket.on("sendMessage", (data) => {
    const { room } = data;

    if (!messageHistory[room]) {
      messageHistory[room] = [];
    }

    messageHistory[room].push(data);

    io.to(room).emit("receiveMessage", data);
  });

});

const PORT = process.env.PORT || 3000;
server.listen(PORT, "0.0.0.0", () => {
  console.log("Server running on port " + PORT);
});