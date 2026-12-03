# Byggsteg: installerar allt och bygger sajten med Vite.
FROM node:22.23.5-alpine3.24 AS bygg
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . ./
RUN npm run build && npm prune --omit=dev

# Körsteg: bara servern, den byggda sajten och det servern behöver.
FROM node:22.23.5-alpine3.24
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080
COPY --from=bygg /app/package.json ./
COPY --from=bygg /app/node_modules ./node_modules
COPY --from=bygg /app/server ./server
COPY --from=bygg /app/dist ./dist
COPY --from=bygg /app/images ./images
COPY --from=bygg /app/.well-known ./.well-known
# Versionen sätts av bygget (se .github/workflows) och visas på /version.json.
ARG VERSION=okand
ARG GIT_COMMIT=okand
RUN printf '{"version":"%s+%s"}\n' "$VERSION" "$(echo "$GIT_COMMIT" | cut -c1-7)" > version.json
# Inte root. Port 8080 eftersom portar under 1024 kräver root.
USER node
EXPOSE 8080
CMD ["node", "server"]
