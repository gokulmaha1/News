# Use Node.js as the base image
FROM node:20-slim

# Set the working directory
WORKDIR /app

# Copy package files first to leverage Docker caching
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application code
COPY . .

# Expose the default Vite port
EXPOSE 5173

# Start the development server with host binding
# --host is required for Vite to be accessible from outside the container
CMD ["npm", "run", "dev", "--", "--host"]
