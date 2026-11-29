const winston = require('winston');
const path = require('node:path');
const fs = require('node:fs');
const logDir = process.env.LOG_DIR || path.join(__dirname, 'logs');
fs.mkdirSync(logDir, { recursive: true });
module.exports = winston.createLogger({
  level: 'info',
  format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
  transports: [new winston.transports.Console(), new winston.transports.File({ filename: path.join(logDir, 'app.log'), maxsize: 5 * 1024 * 1024, maxFiles: 3 })]
});
