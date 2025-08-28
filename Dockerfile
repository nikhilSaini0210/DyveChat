FROM node:20-slim
RUN useradd -m appuser
WORKDIR /app
COPY package*.json ./
RUN npm install
RUN npm install emoji-picker-react
COPY . .
RUN chown -R appuser:appuser /app
USER appuser
EXPOSE 5173
CMD ["npm", "run", "dev"]
