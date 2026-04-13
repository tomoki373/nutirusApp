export class FoodName {
  private static readonly MAX_LENGTH = 512;

  constructor(readonly value: string) {
    if (!value || value.trim().length === 0) {
      throw new Error('FoodName must not be empty');
    }
    if (value.length > FoodName.MAX_LENGTH) {
      throw new Error('FoodName is too long');
    }
  }
}
