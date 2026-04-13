import { Food } from '../model/food';

export class NutritionSearchService {
  meetsNutrientCondition(food: Food, nutrient: string, min: number): boolean {
    const target = nutrient.trim().toLowerCase();
    if (!target) {
      return false;
    }
    return food.nutrients.some(
      (item) => item.nutrient.name.toLowerCase() === target && item.amount.value >= min
    );
  }
}
