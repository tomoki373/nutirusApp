import { BadRequestException, Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { SearchFoodUseCase } from '../../../application/port/in/search-food.usecase';
import { GetFoodDetailUseCase } from '../../../application/port/in/get-food-detail.usecase';
import { SearchFoodQuery } from '../../../application/port/in/search-food.query';
import { Food } from '../../../application/domain/model/food';
import { SearchFoodRequest } from './request/search-food.request';

@Controller('foods')
export class FoodController {
  constructor(
    private readonly searchFood: SearchFoodUseCase,
    private readonly getFoodDetail: GetFoodDetailUseCase
  ) {}

  @Get()
  async search(
    @Query('name') name?: string,
    @Query('nutrient') nutrient?: string,
    @Query('min') min?: string
  ) {
    const query = this.buildQuery({ name, nutrient, min });
    const result = await this.searchFood.execute(query);
    return result.map((item) => this.toResponse(item));
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    const result = await this.getFoodDetail.execute(id);
    if (!result) {
      throw new NotFoundException('Food not found');
    }
    return this.toResponse(result);
  }

  private buildQuery(input: SearchFoodRequest): SearchFoodQuery {
    if (input.name && input.name.trim().length > 0) {
      return { type: 'name', name: input.name.trim() };
    }

    if (input.nutrient && input.min) {
      const min = Number(input.min);
      if (!Number.isFinite(min)) {
        throw new BadRequestException('min must be a number');
      }
      return { type: 'nutrient', nutrient: input.nutrient.trim(), min };
    }

    throw new BadRequestException('name or (nutrient & min) is required');
  }

  private toResponse(food: Food) {
    return {
      id: food.id,
      name: food.name.value,
      category: food.category,
      nutrients: food.nutrients.map((item) => ({
        id: item.nutrient.id,
        name: item.nutrient.name,
        unit: item.nutrient.unit,
        amount: item.amount.value
      }))
    };
  }
}
