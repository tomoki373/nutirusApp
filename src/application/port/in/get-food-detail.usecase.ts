import { Inject, Injectable } from '@nestjs/common';
import { FOOD_REPOSITORY, FoodRepository } from '../out/food.repository';
import { Food } from '../../domain/model/food';

@Injectable()
export class GetFoodDetailUseCase {
  constructor(
    @Inject(FOOD_REPOSITORY)
    private readonly foodRepo: FoodRepository
  ) {}

  execute(id: string): Promise<Food | null> {
    return this.foodRepo.findById(id);
  }
}
