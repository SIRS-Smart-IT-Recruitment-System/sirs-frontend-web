FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
ARG VITE_AUTH_OIDC_ISSUER
ARG VITE_AUTH_OIDC_CLIENT_ID
ENV VITE_AUTH_OIDC_ISSUER=${VITE_AUTH_OIDC_ISSUER}
ENV VITE_AUTH_OIDC_CLIENT_ID=${VITE_AUTH_OIDC_CLIENT_ID}

RUN npm run build

FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
