import { prisma } from '../../config/prisma';
import { hashPassword, comparePassword } from '../../utils/password';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt';
import { generateRandomToken } from '../../utils/token';
import { AppError } from '../../middleware/error';
import { RegisterDto, LoginDto } from './auth.dto';

import { logger } from '../../utils/logger';

const REFRESH_TOKEN_EXPIRY_DAYS = 7;

export const register = async (data: RegisterDto) => {
  const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
  if (existingUser) throw new AppError('Email already in use', 400);

  const hashedPassword = await hashPassword(data.password);

  return prisma.user.create({
    data: { ...data, password: hashedPassword },
    select: { id: true, email: true, name: true, role: true, isVerified: true, createdAt: true },
  });
};

export const login = async (data: LoginDto) => {
  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user || !(await comparePassword(data.password, user.password))) {
    throw new AppError('Invalid email or password', 401);
  }

  const accessToken = signAccessToken({ id: user.id, role: user.role });
  const refreshToken = signRefreshToken({ id: user.id, role: user.role });

  // Store refresh token in DB
  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000),
    },
  });

  const { password: _password, ...userWithoutPassword } = user;
  return { user: userWithoutPassword, accessToken, refreshToken };
};

export const refreshToken = async (providedToken: string) => {
  try {
    verifyRefreshToken(providedToken);

    // Check if token exists in DB and is not revoked
    const dbToken = await prisma.refreshToken.findUnique({
      where: { token: providedToken },
      include: { user: true },
    });

    if (!dbToken || dbToken.revoked || dbToken.expiresAt < new Date()) {
      // If token is compromised or expired, revoke all tokens for this user (Security measure)
      if (dbToken)
        await prisma.refreshToken.updateMany({
          where: { userId: dbToken.userId },
          data: { revoked: true },
        });
      throw new AppError('Invalid or expired refresh token', 401);
    }

    // Refresh Token Rotation: Revoke old token and issue new ones
    await prisma.refreshToken.update({
      where: { id: dbToken.id },
      data: { revoked: true },
    });

    const newAccessToken = signAccessToken({ id: dbToken.user.id, role: dbToken.user.role });
    const newRefreshToken = signRefreshToken({ id: dbToken.user.id, role: dbToken.user.role });

    await prisma.refreshToken.create({
      data: {
        token: newRefreshToken,
        userId: dbToken.userId,
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000),
      },
    });

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  } catch (_error) {
    throw new AppError('Invalid refresh token', 401);
  }
};

export const logout = async (token: string) => {
  await prisma.refreshToken.update({
    where: { token },
    data: { revoked: true },
  });
};

export const logoutAll = async (userId: string) => {
  await prisma.refreshToken.updateMany({
    where: { userId },
    data: { revoked: true },
  });
};

export const forgotPassword = async (email: string) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new AppError('User not found', 404);

  const resetToken = generateRandomToken();
  const resetExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordResetToken: resetToken,
      passwordResetExpires: resetExpires,
    },
  });

  // Verification placeholder
  logger.info(`Password reset token for ${email}: ${resetToken}`);
  return resetToken;
};

export const resetPassword = async (token: string, password: string) => {
  const user = await prisma.user.findFirst({
    where: {
      passwordResetToken: token,
      passwordResetExpires: { gt: new Date() },
    },
  });

  if (!user) throw new AppError('Invalid or expired reset token', 400);

  const hashedPassword = await hashPassword(password);
  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hashedPassword,
      passwordResetToken: null,
      passwordResetExpires: null,
    },
  });

  // Revoke all sessions on password change
  await logoutAll(user.id);
};
