FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.29-alpine
# The nginx image fills in ${VARS} from the environment and writes conf.d/default.conf at startup.
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
ENV API_UPSTREAM=http://api:8080
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
