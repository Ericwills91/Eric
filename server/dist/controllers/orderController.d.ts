import { Request, Response } from 'express';
export declare function createOrder(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
export declare function listOrders(req: Request, res: Response): Promise<void>;
export declare function updateOrderStatus(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
export declare function requestBill(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=orderController.d.ts.map