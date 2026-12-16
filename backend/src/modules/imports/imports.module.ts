import { PrismaClient } from '../../../prisma/generated/prisma/client';

import { CategoriesRepository } from '../categories/categories.repository';
import { GeminiSuggester } from './gemini-suggester.strategy';
import { ImportsController } from './imports.controller';
import { ImportsRoutes } from './imports.routes';
import { ImportsService } from './imports.service';

export class ImportsModule {
    public readonly routes: ImportsRoutes;

    constructor(
        private readonly prisma: PrismaClient,
        private readonly aiApiKey: string,
    ) {
        const categoriesRepo = new CategoriesRepository(this.prisma);
        const aiSuggester = new GeminiSuggester(this.aiApiKey);
        const service = new ImportsService(aiSuggester, categoriesRepo);
        const controller = new ImportsController(service);
        this.routes = new ImportsRoutes(controller);
    }
}
