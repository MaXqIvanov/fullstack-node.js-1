FROM node:24.11.0

WORKDIR /opt/app

# Install build dependencies and clean up apt cache in one layer
RUN apt-get update && apt-get install -y \
    yarn \
    python3 \
    make \
    g++ \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Copy only package files first (better Docker layer caching)
COPY package.json yarn.lock ./

# Install dependencies with frozen lockfile
RUN yarn install --frozen-lockfile

# Copy application code
COPY . .

# Build Nuxt project
RUN yarn build

# Expose port
EXPOSE 3000


# Старт приложения
ENTRYPOINT ["yarn","run","start"]

