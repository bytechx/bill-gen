const info = (message) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] [INFO] ${message}`);
};

const error = (message, err = null) => {
  const timestamp = new Date().toISOString();
  console.error(`[${timestamp}] [ERROR] ${message}`);
  if (err && process.env.NODE_ENV !== 'production') {
    console.error(err);
  }
};

const warn = (message) => {
  const timestamp = new Date().toISOString();
  console.warn(`[${timestamp}] [WARN] ${message}`);
};

module.exports = {
  info,
  error,
  warn
};
