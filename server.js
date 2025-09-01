const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);

const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// 🔑 credenziali squadre
const squadre = {
  milan: "milan123",
  juve: "juve123",
  inter: "inter123",
  roma: "roma123",
  napoli: "napoli123",
  lazio: "lazio123",
  atalanta: "ata123",
  toro: "toro123",
  fiorentina: "fio123",
  bologna: "bolo123"
};

// Serviamo la cartella public
app.use(express.static(path.join(__dirname, "public")));

io.on("connection", (socket) => {
  console.log("🔗 Nuovo client connesso");

  socket.on("login", ({ squadra, password }) => {
    if (squadre[squadra] && squadre[squadra] === password) {
      socket.squadra = squadra;
      socket.emit("login_ok", { squadra });
      console.log(`✅ Login: ${squadra}`);
    } else {
      socket.emit("login_error", "Credenziali errate");
    }
  });

  socket.on("buzz", ({ allenatore }) => {
    if (!socket.squadra) return;
    console.log(`⚡ BUZZ da ${allenatore} (${socket.squadra})`);
    io.emit("buzz_event", { squadra: socket.squadra, allenatore, ts: Date.now() });
  });
});

// Porta dinamica per Render/Heroku
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Server avviato su porta ${PORT}`);
});
