import { FoodName } from './food-name';
import { FoodNutrient } from './food-nutrient';

export class Food {
  constructor(
    readonly id: string,
    readonly name: FoodName,
    readonly category: string | null,
    readonly nutrients: FoodNutrient[] = []
  ) {}
}
