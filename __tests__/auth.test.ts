process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'testsecret';

import request from 'supertest';
import bcrypt from 'bcrypt';
import app from '../app';
import Users from '../models/users';
import models from '../models/index';

describe('Signup and Login API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('Signup API should create user successfully', async () => {
    const findOneSpy = jest.spyOn(Users, 'findOne').mockResolvedValue(null as any);
    const hashSpy = jest.spyOn(bcrypt as any, 'hash').mockResolvedValue('hashedpassword');
    const createSpy = jest.spyOn(models.Users as any, 'create').mockResolvedValue({
      userId: 1,
      fullname: 'Test User',
      email: 'test@example.com',
      password: 'hashedpassword',
      gender: 'male',
      mobile: '1234567890',
      status: false,
      createdAt: 0,
      updatedAt: 0,
    } as any);

    const response = await request(app)
      .post('/api/v1/users/register')
      .send({
        fullname: 'Test User',
        email: 'test@example.com',
        password: 'secret123',
        confirmPassword: 'secret123',
        gender: 'male',
        mobile: '1234567890',
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe(true);
    expect(response.body.data).toHaveProperty('token');
    expect(findOneSpy).toHaveBeenCalled();
    expect(createSpy).toHaveBeenCalled();
    expect(hashSpy).toHaveBeenCalledWith('secret123', 10);
  });

  it('Signup API should validate missing or invalid fields', async () => {
    const response = await request(app)
      .post('/api/v1/users/register')
      .send({
        fullname: '',
        email: 'invalid-email',
        password: '123',
        confirmPassword: '321',
        gender: 'invalid',
        mobile: 'not-a-phone',
      });

    expect(response.status).toBe(200);
    expect(response.body.message).toMatch(/required|valid/i);
    expect(response.body.code).toBeDefined();
  });

  it('Login API should authenticate valid user', async () => {
    const userMock = {
      userId: 1,
      fullname: 'Logged In User',
      email: 'login@example.com',
      password: 'hashedpassword',
      status: true,
    } as any;

    jest.spyOn(Users, 'findOne').mockResolvedValue(userMock);
    jest.spyOn(bcrypt as any, 'compare').mockResolvedValue(true);

    const response = await request(app)
      .post('/api/v1/users/login')
      .send({
        email: 'login@example.com',
        password: 'secret123',
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe(true);
    expect(response.body.data).toHaveProperty('token');
  });

  it('Login API should fail for wrong credentials', async () => {
    const userMock = {
      userId: 1,
      fullname: 'Logged In User',
      email: 'login@example.com',
      password: 'hashedpassword',
      status: true,
    } as any;

    jest.spyOn(Users, 'findOne').mockResolvedValue(userMock);
    jest.spyOn(bcrypt as any, 'compare').mockResolvedValue(false);

    const response = await request(app)
      .post('/api/v1/users/login')
      .send({
        email: 'login@example.com',
        password: 'wrongpassword',
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe(false);
    expect(response.body.message).toMatch(/invalid email or password/i);
  });
});
