FROM node:22-alpine

WORKDIR /app

COPY package.json ./
COPY build/app ./build/app

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=4178
ENV SHANWU_DATA_DIR=/data

RUN mkdir -p /data && chown -R node:node /app /data

USER node

EXPOSE 4178
VOLUME ["/data"]

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 4178) + '/api/health').then(r => { if (!r.ok) process.exit(1) }).catch(() => process.exit(1))"

CMD ["node", "build/app/server.mjs"]
