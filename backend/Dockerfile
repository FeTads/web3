FROM node:24-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .


CMD ["sh", "-c", "npx sequelize-cli db:migrate && npx sequelize-cli db:seed:all && node src/server.js"]
