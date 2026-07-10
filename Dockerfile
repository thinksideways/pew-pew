# Use the official Node.js LTS release built on Alpine Linux for a lightweight and secure base image
FROM node:20-alpine AS base

# Install build dependencies if needed (none are currently needed, but nice to keep base clean)
RUN apk add --no-cache libc6-compat

# Set production environment
ENV NODE_ENV=production

# Define working directory
WORKDIR /usr/src/app

# Copy dependency manifests first to leverage Docker's build cache
COPY package.json package-lock.json ./

# Install only production dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy the rest of the source code (respecting .dockerignore)
COPY index.js deploy-commands.js ./
COPY src/ ./src/

# Ensure the database data directory exists and is owned by the non-root node user
RUN mkdir -p data && chown -R node:node /usr/src/app

# Switch to the non-root user for security
USER node

# Note: No port is EXPOSEd because a Discord bot establishes outbound connections 
# to Discord via WebSockets and does not need to accept inbound traffic.

# Command to run the application
CMD ["node", "index.js"]
