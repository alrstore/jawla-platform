# Jawla platform — Hugging Face Spaces (Docker, free CPU, no card)
FROM node:20-slim
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/web/package.json ./apps/web/package.json
COPY apps/server/package.json ./apps/server/package.json
COPY packages/shared/package.json ./packages/shared/package.json
RUN npm install --ignore-scripts
COPY . .
RUN npm run build
ENV NODE_ENV=production
EXPOSE 7860
CMD ["npm", "run", "start", "--workspace=jawla-server"]
