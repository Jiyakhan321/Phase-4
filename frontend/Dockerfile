FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies with limited concurrency to prevent resource exhaustion
RUN npm install --production --no-audit --no-fund --legacy-peer-deps

# Copy application code
COPY . .

# Build the Next.js application
RUN npx next build

# Expose port
EXPOSE 3000

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3000

# Start the application
CMD ["npx", "next", "start"]