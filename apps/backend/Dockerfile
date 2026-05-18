FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json* ./
COPY apps/backend/package.json apps/backend/package.json
RUN npm install
COPY tsconfig.base.json ./tsconfig.base.json
COPY apps/backend ./apps/backend
RUN npm run build -w apps/backend

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/backend/dist ./dist
COPY --from=build /app/apps/backend/package.json ./package.json
EXPOSE 5000
CMD ["node", "dist/server.js"]
