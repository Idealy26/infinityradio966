# ─── Étape 1 : build (client Vite + serveur TypeScript) ───────────────────────
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# ─── Étape 2 : image d'exécution (dépendances de production uniquement) ───────
FROM node:22-alpine
ENV NODE_ENV=production \
    PORT=3001 \
    UPLOAD_DIR=/app/uploads
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/build ./build
COPY --from=build /app/dist ./dist
RUN mkdir -p /app/uploads && chown -R node:node /app/uploads
USER node
EXPOSE 3001
VOLUME ["/app/uploads"]
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s \
  CMD wget -qO- http://127.0.0.1:${PORT}/api/health >/dev/null || exit 1
# Les migrations s'appliquent automatiquement au démarrage.
CMD ["node", "build/server/index.js"]
