// Rate limiter middleware to prevent abuse
const rateLimit = require('express-rate-limit');

// Create rate limiters for different routes
const createAccountLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // 5 requests per hour
  message: {
    message:
      'Quá nhiều tài khoản đã được tạo từ IP này, vui lòng thử lại sau 1 giờ',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 login attempts per 15 minutes
  message: {
    message:
      'Quá nhiều lần đăng nhập không thành công, vui lòng thử lại sau 15 phút',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per 15 minutes
  message: {
    message: 'Quá nhiều yêu cầu từ IP này, vui lòng thử lại sau 15 phút',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = {
  createAccountLimiter,
  loginLimiter,
  apiLimiter,
};
