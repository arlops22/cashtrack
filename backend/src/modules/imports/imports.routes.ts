import { Router } from 'express';

import { upload } from '../../config/multer.config';
import { ImportsController } from './imports.controller';
import { validate } from '../../shared/middlewares/validate.middleware';
import { confirmImportDtoSchema } from './dto';

export class ImportsRoutes {
    public readonly router: Router;

    constructor(private readonly controller: ImportsController) {
        this.router = Router({ mergeParams: true });
        this.initializeRoutes();
    }

    protected initializeRoutes(): void {
        this.router.post('/preview', upload.single('file'), this.controller.preview.bind(this.controller));
        this.router.post(
            '/confirm',
            validate('body', confirmImportDtoSchema),
            this.controller.confirm.bind(this.controller),
        );
    }
}
