import { Nutrient } from './nutrient';
import { Amount } from './amount';
export declare class FoodNutrient {
    readonly nutrient: Nutrient;
    readonly amount: Amount;
    constructor(nutrient: Nutrient, amount: Amount);
}
