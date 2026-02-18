import { Request, Response, NextFunction } from 'express';

export function requireLogin(req: Request, res: Response, next: NextFunction) {
  if (!req.cookies?.userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}
