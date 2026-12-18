import { Request, Response } from 'express';

import { UnauthorizedError, ValidationError } from '../../shared/errors';
import { ImportsService } from './imports.service';

export class ImportsController {
    constructor(private readonly service: ImportsService) {}

    async preview(req: Request, res: Response) {
        const { userId } = req;

        if (!req.file) {
            throw new ValidationError('Invalid file', { file: ['File is required'] });
        }

        if (req.file.size === 0) {
            throw new ValidationError('Invalid file', { file: ["The file can't be empty"] });
        }

        if (!userId) throw new UnauthorizedError();

        const response = await this.service.getTransactionsPreview(req.file.buffer, userId);
        return res.status(200).send(response);
    }

    async confirm(req: Request, res: Response) {
        const { userId } = req;
        const { bankAccountId } = req.params;

        if (!userId) throw new UnauthorizedError();

        const response = await this.service.confirm(req.body, Number(bankAccountId), userId);
        return res.status(201).send(response);
    }
}
