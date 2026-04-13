import { Module } from '@nestjs/common';
import { FoodController } from './adapter/in/web/food.controller';
import { SearchFoodUseCase } from './application/port/in/search-food.usecase';
import { GetFoodDetailUseCase } from './application/port/in/get-food-detail.usecase';
import { FOOD_REPOSITORY } from './application/port/out/food.repository';
import { FdcFoodRepository } from './adapter/out/repository/fdc-food.repository';

@Module({
  imports: [],
  controllers: [FoodController],
  providers: [
    SearchFoodUseCase,
    GetFoodDetailUseCase,
    { provide: FOOD_REPOSITORY, useClass: FdcFoodRepository }
  ]
})
export class NutritionModule {}
