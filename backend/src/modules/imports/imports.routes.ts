import { upload } from '../../config/multer.config';
import { BaseRoutes } from '../../shared/routes/base.routes';
import { ImportsController } from './imports.controller';

export class ImportsRoutes extends BaseRoutes {
    constructor(private readonly controller: ImportsController) {
        super();

        this.initializeRoutes();
    }

    protected initializeRoutes(): void {
        this.router.post('/preview', upload.single('file'), this.controller.preview.bind(this.controller));
    }
}
