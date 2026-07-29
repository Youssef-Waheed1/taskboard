FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma
RUN npm install --omit=dev

COPY . .

EXPOSE 5000

# Applies any pending migrations, then starts the API
CMD sh -c "npx prisma migrate deploy && node src/server.js"
