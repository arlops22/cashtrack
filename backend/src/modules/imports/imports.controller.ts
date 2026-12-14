import { Request, Response } from 'express';

import { ValidationError } from '../../shared/errors';
import { ImportsService } from './imports.service';

export class ImportsController {
    constructor(private readonly service: ImportsService) {}

    async preview(req: Request, res: Response) {
        if (!req.file) {
            throw new ValidationError('Invalid file', { file: ['File is required'] });
        }

        if (req.file.size === 0) {
            throw new ValidationError('Invalid file', { file: ["The file can't be empty"] });
        }

        const response = await this.service.getTransactionsPreview(req.file.buffer);
        return res.status(200).send({ response });
    }
}
