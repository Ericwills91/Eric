import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthUser {
  id: string;
  role: 'admin' | 'waiter' | 'kitchen';
  branch: string | undefined;
}

declare global {
  namespace Express {
    interface Request { user?: AuthUser }
  }
}

export function auth(requiredRoles?: Array<AuthUser['role']>) {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : undefined;
    if (!token) return res.status(401).json({ message: 'Missing token' });

    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET || 'devsecret') as AuthUser & { iat: number; exp: number };
      if (requiredRoles && !requiredRoles.includes(payload.role)) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      req.user = { id: payload.id, role: payload.role, branch: payload.branch };
      next();
    } catch (e) {
      return res.status(401).json({ message: 'Invalid token' });
    }
  };
}
