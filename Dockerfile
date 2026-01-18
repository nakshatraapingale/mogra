FROM node:20-alpine

WORKDIR /app

# Copy server package files
COPY server/package*.json ./server/
RUN cd server && npm install --production

# Copy client build
COPY client/dist ./client/dist

# Copy server code
COPY server ./server

EXPOSE 3001

CMD ["node", "server/index.js"]
