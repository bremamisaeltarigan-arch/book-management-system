
FROM node:18-alpine


WORKDIR /app

RUN apk add --no-cache python3 make g++


COPY package*.json ./

RUN npm install --production

COPY . .
RUN mkdir -p logs

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:5000/health || exit 1

CMD ["node", "server.js"]
