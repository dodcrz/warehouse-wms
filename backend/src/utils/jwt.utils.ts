import { sign, verify } from 'jsonwebtoken';
import { JWTPayload } from '../types/auth.types';

export const generateToken = (payload: JWTPayload): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET is not defined');
  }

  return sign(payload, secret, { 
    expiresIn: '7d'
  });
};

export const verifyToken = (token: string): JWTPayload => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET is not defined');
  }

  return verify(token, secret) as JWTPayload;
};