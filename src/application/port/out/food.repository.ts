import { Food } from '../../domain/model/food';

export const FOOD_REPOSITORY = Symbol('FOOD_REPOSITORY');

export interface FoodRepository {
  searchByName(name: string): Promise<Food[]>;
  searchByNutrient(nutrient: string, min: number): Promise<Food[]>;
  findById(id: string): Promise<Food | null>;
}
