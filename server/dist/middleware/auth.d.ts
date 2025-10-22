import { Request, Response, NextFunction } from 'express';
export interface AuthUser {
    id: string;
    role: 'admin' | 'waiter' | 'kitchen';
    branch: string | undefined;
}
declare global {
    namespace Express {
        interface Request {
            user?: AuthUser;
        }
    }
}
export declare function auth(requiredRoles?: Array<AuthUser['role']>): (req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined;
//# sourceMappingURL=auth.d.ts.map