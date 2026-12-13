import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { FIXFLOW_STORE } from '../storage/storage.tokens';
import { CategoryRecord, FixFlowStore } from '../storage/storage.types';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @Inject(FIXFLOW_STORE) private readonly store: FixFlowStore,
  ) {}

  async listActive(): Promise<CategoryRecord[]> {
    return this.store.listCategories(true);
  }

  async findById(id: number): Promise<CategoryRecord | undefined> {
    return this.store.findCategoryById(id);
  }

  async create(dto: CreateCategoryDto): Promise<CategoryRecord> {
    const normalizedName = dto.name.trim().toLowerCase();
    return this.store.withLock(`category-name:${normalizedName}`, async () => {
      const existing = await this.store.findCategoryByName(normalizedName);
      if (existing) {
        throw new ConflictException(`Category "${dto.name}" already exists`);
      }
      return this.store.createCategory({
        name: dto.name,
        description: dto.description,
        active: dto.active ?? true,
      });
    });
  }

  async update(id: number, dto: UpdateCategoryDto): Promise<CategoryRecord> {
    if (
      dto.name === undefined &&
      dto.description === undefined &&
      dto.active === undefined
    ) {
      throw new BadRequestException('Update body must not be empty');
    }

    return this.store.withLock(`category:${id}`, async () => {
      const existing = await this.store.findCategoryById(id);
      if (!existing) {
        throw new NotFoundException(`Category #${id} not found`);
      }

      if (dto.name !== undefined) {
        const normalizedName = dto.name.trim().toLowerCase();
        const duplicate = await this.store.findCategoryByName(normalizedName);
        if (duplicate && duplicate.id !== id) {
          throw new ConflictException(`Category "${dto.name}" already exists`);
        }
      }

      const updated = await this.store.updateCategory(id, {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.description !== undefined
          ? { description: dto.description }
          : {}),
        ...(dto.active !== undefined ? { active: dto.active } : {}),
      });

      if (!updated) {
        throw new NotFoundException(`Category #${id} not found`);
      }
      return updated;
    });
  }
}
