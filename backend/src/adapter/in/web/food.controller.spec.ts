import { BadRequestException, NotFoundException } from '@nestjs/common';
import { FoodController } from './food.controller';
import { SearchFoodUseCase } from '../../../application/port/in/search-food.usecase';
import { GetFoodDetailUseCase } from '../../../application/port/in/get-food-detail.usecase';
import { Food } from '../../../application/domain/model/food';
import { FoodName } from '../../../application/domain/model/food-name';
import { FoodNutrient } from '../../../application/domain/model/food-nutrient';
import { Nutrient } from '../../../application/domain/model/nutrient';
import { Amount } from '../../../application/domain/model/amount';

describe('FoodController', () => {
  const searchFood = {
    execute: jest.fn()
  } as unknown as SearchFoodUseCase;
  const getFoodDetail = {
    execute: jest.fn()
  } as unknown as GetFoodDetailUseCase;

  const controller = new FoodController(searchFood, getFoodDetail);

  const buildFood = () =>
    new Food(
      'food-1',
      new FoodName('バナナ'),
      '果物',
      [new FoodNutrient(new Nutrient('nutrient-1', 'protein', 'g'), new Amount(1.1, 'g'))]
    );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('searches by name', async () => {
    const food = buildFood();
    searchFood.execute = jest.fn().mockResolvedValue([food]);

    const result = await controller.search(' バナナ ', undefined, undefined);

    expect(searchFood.execute).toHaveBeenCalledWith({ type: 'name', name: 'バナナ' });
    expect(result).toEqual([
      {
        id: 'food-1',
        name: 'バナナ',
        category: '果物',
        nutrients: [
          { id: 'nutrient-1', name: 'protein', unit: 'g', amount: 1.1 }
        ]
      }
    ]);
  });

  it('searches by nutrient and min', async () => {
    const food = buildFood();
    searchFood.execute = jest.fn().mockResolvedValue([food]);

    const result = await controller.search(undefined, 'protein', '5');

    expect(searchFood.execute).toHaveBeenCalledWith({ type: 'nutrient', nutrient: 'protein', min: 5 });
    expect(result).toHaveLength(1);
  });

  it('throws when min is not a number', async () => {
    await expect(controller.search(undefined, 'protein', 'abc')).rejects.toBeInstanceOf(
      BadRequestException
    );
  });

  it('throws when query is missing', async () => {
    await expect(controller.search(undefined, undefined, undefined)).rejects.toBeInstanceOf(
      BadRequestException
    );
  });

  it('returns food detail by id', async () => {
    const food = buildFood();
    getFoodDetail.execute = jest.fn().mockResolvedValue(food);

    const result = await controller.getById('food-1');

    expect(getFoodDetail.execute).toHaveBeenCalledWith('food-1');
    expect(result).toEqual({
      id: 'food-1',
      name: 'バナナ',
      category: '果物',
      nutrients: [
        { id: 'nutrient-1', name: 'protein', unit: 'g', amount: 1.1 }
      ]
    });
  });

  it('throws when food is not found', async () => {
    getFoodDetail.execute = jest.fn().mockResolvedValue(null);

    await expect(controller.getById('missing')).rejects.toBeInstanceOf(NotFoundException);
  });
});
