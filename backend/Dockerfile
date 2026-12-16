# Stage 1: Build NestJS monorepo (api-gateway + evm-service)
FROM node:22-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig*.json nest-cli.json ./
COPY libs ./libs
COPY apps ./apps

RUN npm run build

# Stage 2: Production dependencies only
FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Stage 3: EVM Microservice runtime
FROM node:22-alpine AS evm-service
WORKDIR /app
ENV NODE_ENV=production

COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/dist ./dist
COPY --chown=node:node package.json ./

USER node
EXPOSE 4001
CMD ["node", "dist/apps/evm-service/apps/evm-service/src/main.js"]

# Stage 4: API Gateway runtime
FROM node:22-alpine AS api-gateway
WORKDIR /app
ENV NODE_ENV=production

COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/dist ./dist
COPY --chown=node:node package.json ./

USER node
EXPOSE 3000
CMD ["node", "dist/apps/api-gateway/apps/api-gateway/src/main.js"]
