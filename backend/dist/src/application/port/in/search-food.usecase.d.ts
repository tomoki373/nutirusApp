import { FoodRepository } from '../out/food.repository';
import { Food } from '../../domain/model/food';
import { SearchFoodQuery } from './search-food.query';
export declare class SearchFoodUseCase {
    private readonly foodRepo;
    constructor(foodRepo: FoodRepository);
    execute(query: SearchFoodQuery): Promise<Food[]>;
}
