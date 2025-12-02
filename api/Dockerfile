FROM node:20-alpine

WORKDIR /app

# Copiar package files
COPY package*.json ./

# Instalar dependências
RUN npm install --production

# Copiar código da aplicação
COPY . .

# Expor porta da API
EXPOSE 4000

# Comando para iniciar
CMD ["node", "index.js"]
