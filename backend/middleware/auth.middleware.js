import UserService from '../services/user.service.js';

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = UserService.verifyAccessToken(token);
    const user = await UserService.getUserById(decoded.userId);

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid or expired access token' });
  }
};

export default authMiddleware;