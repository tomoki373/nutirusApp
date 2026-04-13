import { FoodRepository } from '../../../application/port/out/food.repository';
import { Food } from '../../../application/domain/model/food';
export declare class FdcFoodRepository implements FoodRepository {
    private readonly apiKey;
    constructor();
    searchByName(name: string): Promise<Food[]>;
    searchByNutrient(nutrient: string, min: number): Promise<Food[]>;
    findById(id: string): Promise<Food | null>;
    private ensureApiKey;
    private searchFdc;
    private fetchFoodsByIds;
}
