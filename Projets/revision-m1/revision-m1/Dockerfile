# ---------------------------------------------------------------
# Étape 1 : compilation du contenu et de l'application
# ---------------------------------------------------------------
FROM node:22-alpine AS build
WORKDIR /app

# pnpm via corepack (fourni avec Node)
RUN corepack enable

# Dépendances d'abord : cette couche reste en cache tant que le lockfile ne change pas
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# Sources, contenu pédagogique, puis build (contenu -> JSON, typage, Vite)
COPY . .
RUN pnpm build

# ---------------------------------------------------------------
# Étape 2 : image d'exécution minimale (aucune dépendance npm)
# ---------------------------------------------------------------
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    PORT=8080 \
    DATA_DIR=/data

COPY --from=build /app/dist ./dist
COPY server ./server

# La progression est stockée dans un volume ; l'appli tourne sans privilèges
RUN mkdir -p /data && chown -R node:node /data
USER node
VOLUME ["/data"]
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -qO- http://127.0.0.1:8080/api/health || exit 1

CMD ["node", "server/server.mjs"]
