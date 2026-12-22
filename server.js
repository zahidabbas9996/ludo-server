const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

let waiting = [];
io.on('connection', (socket) => {
  console.log('Player Online:', socket.id);
  socket.on('join-2player', (name) => {
    socket.data.name = name;
    waiting.push(socket);
    if (waiting.length >= 2) {
      const p1 = waiting.shift();
      const p2 = waiting.shift();
      const room = 'room-' + p1.id;
      p1.join(room); p2.join(room);
      io.to(room).emit('match-found', { room, players: [p1.data.name, p2.data.name] });
    }
  });
  socket.on('dice-roll', (data) => socket.to(data.room).emit('dice-roll', data));
  socket.on('move-goti', (data) => socket.to(data.room).emit('move-goti', data));
  socket.on('disconnect', () => { waiting = waiting.filter(s => s.id !== socket.id); });
});

app.get('/', (req,res) => res.send('Galaxy Ludo Server Chal Raha Hai ✅'));

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Server Port:', PORT));
