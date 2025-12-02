const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const cors = require('cors');

const app = express();
app.use(cors()); 

const server = http.createServer(app);

// --- MIDDLEWARE ---
app.use(express.json());

// --- CORS para Socket.IO ---
const io = new Server(server, {
  cors: {
    origin: "*", 
    methods: ["GET", "POST"]
  }
});

// --- CONFIGURAÇÃO ---
const PORTA_API = process.env.PORTA_API || 4000;
const CAMINHO_ARDUINO = process.env.CAMINHO_ARDUINO || '/dev/ttyUSB0';
const VELOCIDADE = parseInt(process.env.VELOCIDADE) || 9600; 

let estadoJardim = {
  solo: 0,
  temp: 0,
  bomba: "Aguardando..."
};

// --- CONEXÃO SERIAL E SERVIDOR ---
try {
  const port = new SerialPort({ path: CAMINHO_ARDUINO, baudRate: VELOCIDADE });
  const parser = port.pipe(new ReadlineParser({ delimiter: '\r\n' }));

  console.log(`Conectado ao Arduino na porta ${CAMINHO_ARDUINO}`);

  parser.on('data', (linha) => {
    linha = linha.trim();
    console.log(`[Arduino]: ${linha}`); // Ótimo para depurar

    if (linha.includes("Umidade do solo:")) {
      const valor = linha.split(':')[1].replace('%', '').trim();
      estadoJardim.solo = parseInt(valor);
    } 
    else if (linha.includes("Temperatura:")) {
      const valor = linha.split(':')[1].replace('°C', '').trim();
      estadoJardim.temp = parseFloat(valor);
    }
    // Captura qualquer status da bomba, manual ou automático
    else if (linha.includes("Bomba LIGADA") || linha.includes("Bomba DESLIGADA")) {
      // Normaliza a resposta para sempre incluir o modo, se ausente
      if (!linha.includes("(")) {
        estadoJardim.bomba = `${linha} (Manual)`;
      } else {
        estadoJardim.bomba = linha;
      }
    }
    else if (linha.includes("Modo Automático ATIVADO")) {
        estadoJardim.bomba = linha;
    }


    // Envia o estado atualizado para todos os clientes conectados
    io.emit('dados-atualizados', estadoJardim);
  });

  // --- ENDPOINTS DA API ---
  app.post('/controlar-bomba', (req, res) => {
    const { acao } = req.body;
    let command = '';
    if (acao === 'ligar') command = 'RELAY_ON\n';
    else if (acao === 'desligar') command = 'RELAY_OFF\n';
    else return res.status(400).json({ error: 'Ação inválida.' });

    port.write(command, (err) => {
      if (err) return console.log('Erro ao escrever na porta: ', err.message);
      res.json({ status: `Comando ${acao} enviado` });
    });
  });

  app.get('/', (req, res) => {
    res.send("Servidor rodando!");
  });

  server.listen(PORTA_API, () => {
    console.log(`Servidor rodando em http://localhost:${PORTA_API}`);
  });

} catch (error) {
  console.error("Erro fatal ao conectar no Arduino:", error.message);
  // Se não conectar, a API não deve rodar
}