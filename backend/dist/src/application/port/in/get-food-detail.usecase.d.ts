import { FoodRepository } from '../out/food.repository';
import { Food } from '../../domain/model/food';
export declare class GetFoodDetailUseCase {
    private readonly foodRepo;
    constructor(foodRepo: FoodRepository);
    execute(id: string): Promise<Food | null>;
}
