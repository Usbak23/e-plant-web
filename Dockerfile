# ===== STAGE 1: Build =====
FROM node:18-alpine AS builder

# Install build dependencies for sharp
RUN apk add --no-cache \
    libc6-compat \
    vips-dev \
    build-base \
    python3 \
    make \
    g++

# Accept build args
ARG NODE_OPTIONS=--max-old-space-size=4096
ENV NODE_OPTIONS=$NODE_OPTIONS

WORKDIR /app
COPY app12/package*.json ./
RUN npm install --legacy-peer-deps

COPY app12 ./
RUN npm run build

# ===== STAGE 2: Run Next.js server =====
FROM node:18-alpine

# Install runtime dependencies for sharp
RUN apk add --no-cache \
    libc6-compat \
    vips

WORKDIR /app

# Copy everything from builder stage
COPY --from=builder /app ./

# Install only production dependencies
RUN npm prune --production && npm cache clean --force

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001
USER nextjs

EXPOSE 3009
CMD ["npm", "run", "start"]
