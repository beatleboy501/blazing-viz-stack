FROM node:26-alpine
WORKDIR /app
COPY package*.json ./
COPY apps/api/package*.json apps/api/
COPY packages packages
COPY apps/api apps/api
RUN npm install
EXPOSE 4000
CMD ["npm", "run", "dev", "-w", "apps/api"]