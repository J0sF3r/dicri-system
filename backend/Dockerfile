# =============================================
# Dockerfile para Backend (Node.js + Express)
# =============================================

FROM node:18-alpine

# Crear directorio de trabajo
WORKDIR /app

# Copiar package.json y package-lock.json
COPY package*.json ./

# Instalar dependencias
RUN npm install

# Copiar el resto del código
COPY . .

# Exponer puerto
EXPOSE 5000

# Comando de desarrollo con nodemon
CMD ["npm", "run", "dev"]