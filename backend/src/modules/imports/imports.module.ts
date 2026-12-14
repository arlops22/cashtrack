import { ImportsController } from './imports.controller';
import { ImportsRoutes } from './imports.routes';
import { ImportsService } from './imports.service';

export class ImportsModule {
    public readonly routes: ImportsRoutes;

    constructor() {
        const service = new ImportsService();
        const controller = new ImportsController(service);
        this.routes = new ImportsRoutes(controller);
    }
}
