import { Request, Response } from 'express';
export declare function listMenu(req: Request, res: Response): Promise<void>;
export declare function createMenuItem(req: Request, res: Response): Promise<void>;
export declare function updateMenuItem(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
export declare function deleteMenuItem(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=menuController.d.ts.map