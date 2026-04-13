import { Nutrient } from './nutrient';
import { Amount } from './amount';

export class FoodNutrient {
  constructor(
    readonly nutrient: Nutrient,
    readonly amount: Amount
  ) {}
}
