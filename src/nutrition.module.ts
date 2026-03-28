import { Module } from '@nestjs/common';
import { FoodController } from './adapter/in/web/food.controller';
import { SearchFoodUseCase } from './application/port/in/search-food.usecase';
import { GetFoodDetailUseCase } from './application/port/in/get-food-detail.usecase';
import { FOOD_REPOSITORY } from './application/port/out/food.repository';
import { DrizzleFoodRepository } from './adapter/out/repository/food.drizzle.repository';
import { DrizzleModule } from './drizzle.module';

@Module({
  imports: [DrizzleModule],
  controllers: [FoodController],
  providers: [
    SearchFoodUseCase,
    GetFoodDetailUseCase,
    { provide: FOOD_REPOSITORY, useClass: DrizzleFoodRepository }
  ]
})
export class NutritionModule {}
