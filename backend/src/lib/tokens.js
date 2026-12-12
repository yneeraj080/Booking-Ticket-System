import jwt from 'jsonwebtoken';
import { config } from '../config.js';


export function signToken(user) {
  return jwt.sign({ role: user.role }, config.jwtSecret, {
    subject: String(user.id),
    expiresIn: config.jwtExpiresIn,
  });
}
export function verifyToken(token) {
  return jwt.verify(token, config.jwtSecret);
}
