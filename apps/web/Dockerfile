FROM node:26-alpine AS build

WORKDIR /app

COPY package*.json ./
COPY apps/web/package*.json apps/web/
COPY apps/web apps/web

RUN npm install
RUN npm run build -w apps/web

FROM nginx:alpine
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
EXPOSE 80