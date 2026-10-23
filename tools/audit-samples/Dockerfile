FROM node:20-alpine AS build
ENV NODE_ENV=production
RUN npm ci && npm run build
COPY --from=build /app /app
