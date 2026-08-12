# ImpactZone Automation — Docker image
# Uses Microsoft's official Playwright image, which ships with matching
# browser binaries + OS dependencies pre-installed for @playwright/test 1.44.x.
FROM mcr.microsoft.com/playwright:v1.44.0-jammy

WORKDIR /app

# Install dependencies first for better layer caching
COPY package.json package-lock.json ./
RUN npm ci

# Copy the rest of the framework
COPY . .

# Playwright browsers are already present in this base image, but this is a
# harmless no-op safety net if the base image ever changes.
RUN npx playwright install --with-deps chromium

ENV CI=true

CMD ["npm", "test"]
