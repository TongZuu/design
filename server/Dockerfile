FROM node:22-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy application files
COPY . .

# Set environment variables
ENV PORT=3000

# Expose backend port
EXPOSE 3000

CMD ["node", "server.js"]
