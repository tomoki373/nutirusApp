import { Food } from '../model/food';
export declare class NutritionSearchService {
    meetsNutrientCondition(food: Food, nutrient: string, min: number): boolean;
}
