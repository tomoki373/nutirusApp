import { Injectable } from '@nestjs/common';
import { and, eq, gte, ilike, inArray } from 'drizzle-orm';
import { DrizzleService } from '../../../infrastructure/drizzle/drizzle.service';
import { foods, foodNutrients, nutrients } from '../../../../schema';
import { FoodRepository } from '../../../application/port/out/food.repository';
import { Food } from '../../../application/domain/model/food';
import { FoodName } from '../../../application/domain/model/food-name';
import { FoodNutrient } from '../../../application/domain/model/food-nutrient';
import { Nutrient } from '../../../application/domain/model/nutrient';
import { Amount } from '../../../application/domain/model/amount';

type FoodRow = {
  foodId: string;
  foodName: string;
  foodCategory: string | null;
  nutrientId: string | null;
  nutrientName: string | null;
  nutrientUnit: string | null;
  amount: string | null;
};

@Injectable()
export class DrizzleFoodRepository implements FoodRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  async searchByName(name: string): Promise<Food[]> {
    const rows = await this.drizzle.db
      .select({
        foodId: foods.id,
        foodName: foods.name,
        foodCategory: foods.category,
        nutrientId: nutrients.id,
        nutrientName: nutrients.name,
        nutrientUnit: nutrients.unit,
        amount: foodNutrients.amount
      })
      .from(foods)
      .leftJoin(foodNutrients, eq(foodNutrients.foodId, foods.id))
      .leftJoin(nutrients, eq(foodNutrients.nutrientId, nutrients.id))
      .where(ilike(foods.name, `%${name}%`));

    return this.mapFoods(rows);
  }

  async searchByNutrient(nutrient: string, min: number): Promise<Food[]> {
    const matches = await this.drizzle.db
      .select({ id: foods.id })
      .from(foods)
      .innerJoin(foodNutrients, eq(foodNutrients.foodId, foods.id))
      .innerJoin(nutrients, eq(foodNutrients.nutrientId, nutrients.id))
      .where(and(ilike(nutrients.name, nutrient), gte(foodNutrients.amount, min.toString())));

    const ids = Array.from(new Set(matches.map((match) => match.id)));
    if (ids.length === 0) {
      return [];
    }

    const rows = await this.drizzle.db
      .select({
        foodId: foods.id,
        foodName: foods.name,
        foodCategory: foods.category,
        nutrientId: nutrients.id,
        nutrientName: nutrients.name,
        nutrientUnit: nutrients.unit,
        amount: foodNutrients.amount
      })
      .from(foods)
      .leftJoin(foodNutrients, eq(foodNutrients.foodId, foods.id))
      .leftJoin(nutrients, eq(foodNutrients.nutrientId, nutrients.id))
      .where(inArray(foods.id, ids));

    return this.mapFoods(rows);
  }

  async findById(id: string): Promise<Food | null> {
    const rows = await this.drizzle.db
      .select({
        foodId: foods.id,
        foodName: foods.name,
        foodCategory: foods.category,
        nutrientId: nutrients.id,
        nutrientName: nutrients.name,
        nutrientUnit: nutrients.unit,
        amount: foodNutrients.amount
      })
      .from(foods)
      .leftJoin(foodNutrients, eq(foodNutrients.foodId, foods.id))
      .leftJoin(nutrients, eq(foodNutrients.nutrientId, nutrients.id))
      .where(eq(foods.id, id));

    if (rows.length === 0) {
      return null;
    }

    return this.mapFoods(rows)[0] ?? null;
  }

  private mapFoods(rows: FoodRow[]): Food[] {
    const grouped = new Map<
      string,
      { id: string; name: string; category: string | null; nutrients: FoodNutrient[] }
    >();

    for (const row of rows) {
      const existing =
        grouped.get(row.foodId) ?? {
          id: row.foodId,
          name: row.foodName,
          category: row.foodCategory,
          nutrients: []
        };

      if (row.nutrientId && row.nutrientName && row.nutrientUnit && row.amount !== null) {
        existing.nutrients.push(
          new FoodNutrient(
            new Nutrient(row.nutrientId, row.nutrientName, row.nutrientUnit),
            new Amount(Number(row.amount), row.nutrientUnit)
          )
        );
      }

      grouped.set(row.foodId, existing);
    }

    return Array.from(grouped.values()).map(
      (item) => new Food(item.id, new FoodName(item.name), item.category, item.nutrients)
    );
  }
}
