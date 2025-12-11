const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function getTimestamp() {
  return new Date().toISOString();
}

function log(level, message, data = null) {
  const timestamp = getTimestamp();
  let color = colors.reset;

  switch (level) {
    case 'ERROR':
      color = colors.red;
      break;
    case 'WARN':
      color = colors.yellow;
      break;
    case 'INFO':
      color = colors.cyan;
      break;
  }

  const logMessage = `${color}[${timestamp}] [${level}]${colors.reset} ${message}`;
  console.log(logMessage);

  if (data) {
    console.log(JSON.stringify(data, null, 2));
  }
}

module.exports = {
  info: (message, data) => log('INFO', message, data),
  warn: (message, data) => log('WARN', message, data),
  error: (message, data) => log('ERROR', message, data),
};
