module.exports = {
  session: {
    ttl: 3600, // 1 hour in seconds
    maxMessages: 50,
  },
  rateLimit: {
    windowMs: 60000,
    max: 30,
  },
};
