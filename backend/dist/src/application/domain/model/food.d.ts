import { FoodName } from './food-name';
import { FoodNutrient } from './food-nutrient';
export declare class Food {
    readonly id: string;
    readonly name: FoodName;
    readonly category: string | null;
    readonly nutrients: FoodNutrient[];
    constructor(id: string, name: FoodName, category: string | null, nutrients?: FoodNutrient[]);
}
