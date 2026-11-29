FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json ./
COPY shared ./shared
COPY backend/package*.json ./backend/
COPY backend/prisma ./backend/prisma
WORKDIR /app/backend
RUN npm ci && npm run prisma:generate
COPY backend/src ./src
COPY backend/server.mjs ./
ENV CHECKOUT_HOST=0.0.0.0
ENV PORT=5000
EXPOSE 5000
CMD ["npm", "start"]
