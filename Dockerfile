
FROM node:22-alpine

RUN apk add --no-cache git && npm install -g pnpm@10.34.5

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .

RUN pnpm next telemetry disable

CMD ["pnpm", "dev", "-H", "0.0.0.0"]
