# Stage 1: frontend
FROM node:20-alpine AS frontend
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json* ./
RUN npm ci
COPY frontend/ .
RUN npm run build

# Stage 2: Go build
FROM golang:1.21-alpine AS builder
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN go build -o api ./cmd/api && go build -o seed ./cmd/seed

# Stage 3: runtime
FROM alpine:3.19
WORKDIR /app
RUN apk add --no-cache ca-certificates
COPY --from=builder /app/api /app/seed ./
COPY --from=frontend /app/frontend/dist ./web

ENV PORT=8080
ENV STATIC_DIR=/app/web
# Para persistencia en Railway: agregar volumen y DB_PATH=$RAILWAY_VOLUME_MOUNT_PATH/data.db
ENV DB_PATH=/app/data.db

EXPOSE 8080
CMD ./seed; exec ./api