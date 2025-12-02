# 🐳 Garden Bot - Docker

Este guia explica como executar o Garden Bot usando Docker para facilitar a implantação em qualquer máquina.

## 📋 Pré-requisitos

- Docker instalado ([Instalar Docker](https://docs.docker.com/get-docker/))
- Docker Compose instalado (geralmente vem com Docker Desktop)
- Arduino conectado via USB (`/dev/ttyUSB0`)

## 🚀 Iniciar o Projeto

### Usando Docker Compose (Recomendado)

```bash
# Iniciar todos os serviços
docker-compose up -d

# Ver logs
docker-compose logs -f

# Parar os serviços
docker-compose down
```

### Comandos Individuais

```bash
# Construir a imagem da API
docker build -t garden-bot-api ./api

# Executar o container da API
docker run -d \
  --name garden-bot-api \
  -p 4000:4000 \
  --device=/dev/ttyUSB0:/dev/ttyUSB0 \
  --privileged \
  garden-bot-api
```

## 🌐 Acessar a Aplicação

- **Interface Web**: http://localhost:8080
- **API**: http://localhost:4000

## 🔧 Configuração

### Configurar Porta do Arduino

O projeto suporta múltiplas portas automaticamente, mas você pode especificar qual usar:

1. Copie o arquivo de exemplo:
   ```bash
   cp .env.example .env
   ```

2. Edite o `.env` com a porta correta:
   ```env
   # Linux USB
   CAMINHO_ARDUINO=/dev/ttyUSB0
   
   # ou Linux ACM (Arduino Uno/Mega)
   CAMINHO_ARDUINO=/dev/ttyACM0
   
   # ou Windows via WSL2
   CAMINHO_ARDUINO=/dev/ttyS3
   ```

### Portas Suportadas Automaticamente

O Docker Compose já está configurado para mapear:

**Linux:**
- `/dev/ttyUSB0`, `/dev/ttyUSB1`, `/dev/ttyUSB2` (adaptadores USB-Serial)
- `/dev/ttyACM0`, `/dev/ttyACM1` (Arduino Uno, Mega, etc)

**Windows (via WSL2):**
- `/dev/ttyS3`, `/dev/ttyS4`, `/dev/ttyS5`

### Descobrir a Porta do Arduino

**Linux:**
```bash
# Listar portas disponíveis
ls -l /dev/tty{USB,ACM}*

# Ver informações detalhadas
dmesg | grep tty
```

**Windows (PowerShell):**
```powershell
# Listar portas COM
Get-WmiObject Win32_SerialPort | Select-Object Name,DeviceID

# Ou no Device Manager
devmgmt.msc
```

**Windows WSL2:**
```bash
# As portas COM do Windows aparecem como ttyS
# COM3 = /dev/ttyS3
# COM4 = /dev/ttyS4
ls -l /dev/ttyS*
```

## 📱 App Mobile

O app React Native deve ser executado separadamente:

```bash
cd app
npm install
npm start
```

Configure o `API_URL` no app para apontar para o IP da máquina onde o Docker está rodando:

```typescript
// app/app/(tabs)/index.tsx
const API_URL = 'http://<IP_DA_MAQUINA>:4000';
```

## 🛠️ Comandos Úteis

```bash
# Ver logs da API
docker-compose logs -f api

# Ver logs do Web
docker-compose logs -f web

# Reiniciar serviços
docker-compose restart

# Reconstruir imagens
docker-compose up -d --build

# Remover tudo (containers, volumes, networks)
docker-compose down -v
```

## 🔍 Troubleshooting

### Arduino não conecta

1. Verifique se o Arduino está conectado:
   ```bash
   ls -l /dev/ttyUSB* /dev/ttyACM*
   ```

2. Dê permissão ao dispositivo:
   ```bash
   sudo chmod 666 /dev/ttyUSB0
   ```

3. Adicione seu usuário ao grupo dialout:
   ```bash
   sudo usermod -a -G dialout $USER
   ```
   (Faça logout e login novamente)

### CORS errors

Se houver problemas de CORS, verifique se o `cors` está configurado corretamente na API e se o container está acessível.

### Container não inicia

```bash
# Ver status dos containers
docker-compose ps

# Ver logs detalhados
docker-compose logs api
```

## 📦 Deploy em Nova Máquina

1. Clone o repositório
2. Conecte o Arduino
3. Execute `docker-compose up -d`
4. Acesse http://localhost:8080

Pronto! 🎉

## 🌟 Recursos

- **API**: Node.js + Express + Socket.IO
- **Web**: HTML + TailwindCSS + Socket.IO Client
- **Arduino**: Comunicação Serial
- **Docker**: Containerização completa
