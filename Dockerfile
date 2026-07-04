# # Build stage
# FROM node:20-alpine AS builder

# WORKDIR /app

# RUN apk add --no-cache openssl

# COPY package*.json ./
# COPY prisma ./prisma/

# RUN npm ci

# COPY . .

# RUN npm run prisma:generate
# RUN npm run build

# # Production stage
# FROM node:20-alpine

# WORKDIR /app

# RUN apk add --no-cache openssl

# COPY --from=builder /app/package*.json ./
# COPY --from=builder /app/node_modules ./node_modules
# COPY --from=builder /app/dist ./dist
# COPY --from=builder /app/prisma ./prisma

# EXPOSE 4000

# CMD sh -c "npx prisma db push --accept-data-loss && npm run start:prod"
# -------------------------
# 1. Build stage
# -------------------------
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy source code
COPY . .

# Build NestJS app
RUN npm run build


# -------------------------
# 2. Production stage
# -------------------------
FROM node:20-alpine

WORKDIR /app

# Install only production dependencies
COPY package*.json ./
RUN npm install --only=production

# Copy built files from builder
COPY --from=builder /app/dist ./dist

# IMPORTANT: Fly uses PORT env variable
ENV PORT=4000

# Expose port (must match NestJS port)
EXPOSE 4000

# Start app
CMD ["node", "dist/main.js"]
