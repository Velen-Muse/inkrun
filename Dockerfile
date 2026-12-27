FROM node:22-alpine AS build
WORKDIR /src
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm test && npm run build

FROM node:22-alpine
RUN adduser -D -h /home/container container
WORKDIR /app
COPY --from=build /src/dist ./dist
COPY server.mjs entrypoint.sh ./
USER container
ENV HOME=/home/container
CMD ["/bin/sh","/app/entrypoint.sh"]
