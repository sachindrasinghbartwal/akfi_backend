import prisma from '../config/prisma';
import { hashPassword, comparePassword } from '../utils/bcrypt';
import { signToken } from '../utils/jwt';
import { ApiError } from '../utils/ApiError';
import { RegisterInput, LoginInput } from '../utils/schemas/auth.schema';

// Safe user type — never exposes password
export interface SafeUser {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
}

export interface LoginResult {
  token: string;
  user: SafeUser;
}

/**
 * Registers a new user.
 * Checks email uniqueness, hashes password, persists to DB.
 */
export async function registerUser(data: RegisterInput): Promise<SafeUser> {
  const existing = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const hashedPassword = await hashPassword(data.password);

  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: hashedPassword,
    },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
    },
  });

  return user;
}

/**
 * Authenticates a user by email/password and returns a signed JWT.
 */
export async function loginUser(data: LoginInput): Promise<LoginResult> {
  const user = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (!user) {
    // Generic message to prevent user enumeration
    throw new ApiError(401, 'Invalid email or password');
  }

  const isPasswordValid = await comparePassword(data.password, user.password);

  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = signToken({ userId: user.id, email: user.email });

  const safeUser: SafeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };

  return { token, user: safeUser };
}
