FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY app.js logger.js ./
RUN mkdir -p /app/logs
ENV LOG_DIR=/app/logs
EXPOSE 3000
CMD ["node", "app.js"]
