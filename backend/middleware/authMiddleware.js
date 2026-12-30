const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  try {
    const bearerToken = req.headers.authorization;
    if (!bearerToken || !bearerToken.startsWith('Bearer ')) {
      return res
        .status(401)
        .json({ message: 'No token provided. Please login.' });
    }
    const token = bearerToken.split(' ')[1];
    const SECRET_KEY = process.env.SECRET_KEY;
    const decoded = jwt.verify(token, SECRET_KEY);
    req.user = decoded;
    next();
  } catch (error) {
    return res
      .status(401)
      .json({ message: 'Invalid token. Please login again.' });
  }
};

module.exports = authMiddleware;
