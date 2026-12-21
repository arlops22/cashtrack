import { NextFunction, Request, Response } from 'express';
import * as z from 'zod';

type RequestPart = 'params' | 'body' | 'query';

export const validate = <T extends z.ZodObject>(part: RequestPart, paramsSchema: T) => {
    return (req: Request, _: Response, next: NextFunction) => {
        const result = paramsSchema.parse(req[part]);

        const merged = { ...req[part], ...result };

        if (part === 'query') {
            Object.defineProperty(req, 'query', {
                value: merged,
                writable: true,
                configurable: true,
                enumerable: true,
            });
        } else if (part === 'params') {
            req.params = merged as typeof req.params;
        } else {
            req.body = merged;
        }

        next();
    };
};
