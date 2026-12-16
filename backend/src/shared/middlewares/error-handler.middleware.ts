import { NextFunction, Request, Response } from 'express';
import z from 'zod';

import { AppError } from '../errors';
import { logger } from '../../config/logger.config';

export const errorHandler = (error: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof AppError) {
        return res.status(error.statusCode).json({
            error: error.message,
            ...('details' in error ? { details: error.details } : {}),
        });
    }

    if (error instanceof z.ZodError) {
        const { fieldErrors } = z.flattenError(error);
        const errors = Object.fromEntries(
            Object.entries(fieldErrors).filter(([, value]) => value !== undefined),
        ) as Record<string, string[]>;

        console.log(fieldErrors);

        return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    logger.error(error);

    return res.status(500).json({
        error: 'Internal Server Error',
    });
};
