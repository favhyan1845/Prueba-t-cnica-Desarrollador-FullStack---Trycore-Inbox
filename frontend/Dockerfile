# Stage 1: Build static React Native Web bundle via Expo
FROM node:22-alpine AS builder
WORKDIR /app

ARG EXPO_PUBLIC_API_URL=http://localhost:3000/api
ENV EXPO_PUBLIC_API_URL=${EXPO_PUBLIC_API_URL}

COPY package*.json ./
RUN npm ci

COPY . .
RUN npx expo export --platform web

# Stage 2: Serve static bundle via Nginx
FROM nginx:1.27-alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 8081
CMD ["nginx", "-g", "daemon off;"]
