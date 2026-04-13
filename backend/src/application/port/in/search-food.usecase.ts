import { Inject, Injectable } from '@nestjs/common';
import { FOOD_REPOSITORY, FoodRepository } from '../out/food.repository';
import { Food } from '../../domain/model/food';
import { SearchFoodQuery } from './search-food.query';

@Injectable()
export class SearchFoodUseCase {
  constructor(
    @Inject(FOOD_REPOSITORY)
    private readonly foodRepo: FoodRepository
  ) {}

  execute(query: SearchFoodQuery): Promise<Food[]> {
    if (query.type === 'name') {
      return this.foodRepo.searchByName(query.name);
    }
    return this.foodRepo.searchByNutrient(query.nutrient, query.min);
  }
}
