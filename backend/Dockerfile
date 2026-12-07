FROM node:24-alpine

WORKDIR /app/backend

ADD https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem /etc/ssl/certs/rds-global-bundle.pem
ENV NODE_EXTRA_CA_CERTS=/etc/ssl/certs/rds-global-bundle.pem

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run prisma:generate && npm run build

EXPOSE 8000

CMD ["sh", "-c", "npm run migrate:deploy && npm start"]