import jwt, { SignOptions } from 'jsonwebtoken';
import config from '../config/env';

export interface JwtPayload {
  userId: string;
  email: string;
}

/**
 * Signs a JWT token with the JwtPayload.
 */
export function signToken(payload: JwtPayload): string {
  const options: SignOptions = {
    expiresIn: config.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  };
  return jwt.sign(payload, config.JWT_SECRET, options);
}

/**
 * Verifies a JWT token and returns the decoded payload.
 * Throws a JsonWebTokenError / TokenExpiredError on invalid tokens.
 */
export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, config.JWT_SECRET) as JwtPayload;
}
