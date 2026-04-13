import { DrizzleService } from '../../../infrastructure/drizzle/drizzle.service';
import { FoodRepository } from '../../../application/port/out/food.repository';
import { Food } from '../../../application/domain/model/food';
export declare class DrizzleFoodRepository implements FoodRepository {
    private readonly drizzle;
    constructor(drizzle: DrizzleService);
    searchByName(name: string): Promise<Food[]>;
    searchByNutrient(nutrient: string, min: number): Promise<Food[]>;
    findById(id: string): Promise<Food | null>;
    private mapFoods;
}
