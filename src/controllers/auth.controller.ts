import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/auth.service';
import { ApiResponse } from '../utils/ApiResponse';
import { RegisterInput, LoginInput } from '../utils/schemas/auth.schema';

/**
 * POST /api/v1/auth/register
 */
export async function register(
  req: Request<unknown, unknown, RegisterInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await authService.registerUser(req.body);
    res.status(201).json(ApiResponse('User registered successfully', user));
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/v1/auth/login
 */
export async function login(
  req: Request<unknown, unknown, LoginInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await authService.loginUser(req.body);
    res.status(200).json(ApiResponse('Login successful', result));
  } catch (err) {
    next(err);
  }
}
