import { Food } from '../../domain/model/food';
export declare const FOOD_REPOSITORY: unique symbol;
export interface FoodRepository {
    searchByName(name: string): Promise<Food[]>;
    searchByNutrient(nutrient: string, min: number): Promise<Food[]>;
    findById(id: string): Promise<Food | null>;
}
