import request from 'supertest';
import { app } from '../src/app';
import { prismaMock } from './setup';
import bcrypt from 'bcryptjs';

describe('Auth API', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
      };

      prismaMock.user.findUnique.mockResolvedValue(null);
      prismaMock.user.create.mockResolvedValue({
        id: 'user_123',
        ...userData,
        password: 'hashed_password',
        role: 'USER',
        isVerified: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        passwordResetToken: null,
        passwordResetExpires: null,
        verificationToken: 'v_token',
      } as any);

      const response = await request(app).post('/api/auth/register').send(userData);

      expect(response.status).toBe(201);
      expect(response.body.status).toBe('success');
      expect(response.body.data.user.email).toBe(userData.email);
    });

    it('should return error if email already exists', async () => {
      const userData = {
        email: 'existing@example.com',
        password: 'password123',
      };

      prismaMock.user.findUnique.mockResolvedValue({ id: '1' } as any);

      const response = await request(app).post('/api/auth/register').send(userData);

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('already exists');
    });
  });
});
