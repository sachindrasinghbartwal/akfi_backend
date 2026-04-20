import { Request, Response, NextFunction } from 'express';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { verifyToken, JwtPayload } from '../utils/jwt';
import { ApiError } from '../utils/ApiError';

// Extend Express Request to carry the authenticated user
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

/**
 * Auth guard middleware.
 * Extracts the Bearer token from Authorization header, verifies it,
 * and attaches the decoded payload to req.user.
 */
export function authMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers['authorization'];

  if (!authHeader?.startsWith('Bearer ')) {
    return next(
      new ApiError(401, 'Authorization header missing or malformed')
    );
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    return next(new ApiError(401, 'Bearer token not found'));
  }

  try {
    const payload = verifyToken(token);
    req.user = payload;
    next();
  } catch (err) {
    if (err instanceof TokenExpiredError) {
      return next(new ApiError(401, 'Token has expired'));
    }
    if (err instanceof JsonWebTokenError) {
      return next(new ApiError(401, 'Invalid token'));
    }
    next(err);
  }
}
