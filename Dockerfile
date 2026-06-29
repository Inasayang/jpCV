# ==========================================
# Stage 1: Build the frontend with Bun
# ==========================================
FROM oven/bun:1 AS frontend-builder

WORKDIR /app/frontend

# Copy package files
COPY frontend/package.json frontend/bun.lock ./

# Install dependencies
RUN bun install --frozen-lockfile

# Copy the rest of the source code
COPY frontend/ .

# Build the application
RUN bun run build

# ==========================================
# Stage 2: Build the backend with Go
# ==========================================
FROM golang:1.26.1-alpine AS backend-builder

WORKDIR /app/backend

# Install build dependencies
RUN apk add --no-cache build-base

# Copy go mod files
COPY backend/go.mod backend/go.sum ./

# Download dependencies
RUN go mod download

# Copy the source code
COPY backend/ .

# Build the application
RUN CGO_ENABLED=0 GOOS=linux go build -o server ./cmd/server

# ==========================================
# Stage 3: Final lightweight image
# ==========================================
FROM alpine:latest

WORKDIR /app

# Install chromium and Japanese fonts for chromedp PDF generation
RUN apk add --no-cache chromium font-noto-cjk tzdata

# Copy the binary from the backend builder stage
COPY --from=backend-builder /app/backend/server .

# Copy the static frontend files from the frontend builder stage
COPY --from=frontend-builder /app/frontend/dist ./dist

# Expose port 8080 to the outside world
EXPOSE 8080

# Command to run the executable
CMD ["./server"]
