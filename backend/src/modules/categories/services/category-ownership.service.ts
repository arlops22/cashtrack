import { NotFoundError } from '../../../shared/errors';
import { ICategoriesRepository } from '../interface/categories-repository';

export class CategoryOwnershipService {
    constructor(private readonly repository: ICategoriesRepository) {}

    async validate(categoryId: number, userId: number) {
        const category = await this.repository.findFirst(categoryId, userId);
        if (!category) throw new NotFoundError('category');
    }

    async validateMany(categoryIds: number[], userId: number) {
        if (!categoryIds.length) return;

        const categoriesCount = await this.repository.countByIds(categoryIds, userId);

        if (categoriesCount !== categoryIds.length) throw new NotFoundError('category');
    }
}
