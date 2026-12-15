FROM node:22.13.1-bookworm

USER node
WORKDIR /home/node

COPY --chown=node:node package.json package-lock.json ./
RUN SKIP_INSTALL_SIMPLE_GIT_HOOKS=1 npm ci --no-audit

COPY --chown=node:node gulpfile.js eslint.config.mjs ./
COPY --chown=node:node app/ ./app/
COPY --chown=node:node test/ ./test/

ENV BROWSERSYNC_OPEN=false

EXPOSE 3000
CMD ["npm", "start"]
