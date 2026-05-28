# Etapa 1: Construir el Frontend
FROM node:18-alpine AS frontend-builder
WORKDIR /app/frontend
# Copiar dependencias del frontend
COPY package*.json ./
RUN npm install
# Copiar el codigo fuente
COPY src/ ./src/
COPY public/ ./public/
COPY postcss.config.js tailwind.config.js ./
# Construir la aplicacion de React
RUN npm run build

# Etapa 2: Configurar el Backend
FROM node:18-alpine
WORKDIR /app

# Copiar dependencias del backend
COPY backend/package*.json ./
RUN npm install

# Copiar el codigo del backend
COPY backend/ ./

# Copiar el build de React desde la etapa 1
COPY --from=frontend-builder /app/frontend/build /app/build

# Exponer el puerto del backend (internamente usa el 3001 por defecto, o el que le pasemos)
EXPOSE 3001

# Iniciar el backend (como esta configurado, hara npm start -> node server.js)
CMD ["npm", "start"]