# base stage to have pnpm installed
FROM node:22-bullseye-slim AS base
RUN apt-get update
RUN apt-get install -y build-essential python3
RUN npm -g i pnpm

# The installer requires curl (and certificates) to download the release archive
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates

# Ensure the installed binary is on the `PATH`
ENV PATH="/root/.local/bin/:$PATH"

# development stage
FROM base AS development 
ARG NODE_ENV=development 
ENV NODE_ENV=${NODE_ENV}

ENV NPM_CONFIG_STORE_DIR=/pnpm
ENV NPM_CONFIG_PACKAGE_IMPORT_METHOD=copy

WORKDIR /app 
COPY package.json pnpm-lock.yaml ./ 

RUN --mount=type=cache,id=pnmcache,target=/pnpm \
  pnpm i --prefer-offline --frozen-lockfile
COPY . /app

# build stage
FROM base AS build
ARG NODE_ENV=development 
ENV NODE_ENV=${NODE_ENV}
WORKDIR /app
COPY --from=development /app/node_modules ./node_modules
COPY . /app
RUN pnpm run build

# production stage
FROM base AS production 
ARG NODE_ENV=production 
ENV NODE_ENV=${NODE_ENV} 

WORKDIR /app 
COPY package.json pnpm-lock.yaml ./ 
RUN --mount=type=cache,id=pnmcache,target=/pnpm \
  pnpm i --prod --prefer-offline --frozen-lockfile
COPY --from=build /app/dist ./dist 
 
CMD ["sh", "-c", "node dist/index.js"]
