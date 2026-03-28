import 'dotenv/config';
import { Pool } from 'pg';
import { and, eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { foodNutrients, foods, nutrients } from '../../schema';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

async function main() {
  const nutrientSeeds = [
    { name: 'protein', unit: 'g' },
    { name: 'fat', unit: 'g' },
    { name: 'carbohydrate', unit: 'g' },
    { name: 'vitaminC', unit: 'mg' },
    { name: 'calorie', unit: 'kcal' }
  ];

  const nutrientMap = new Map<string, { id: string; name: string; unit: string }>();
  for (const nutrient of nutrientSeeds) {
    const existing = await db
      .select({ id: nutrients.id, name: nutrients.name, unit: nutrients.unit })
      .from(nutrients)
      .where(eq(nutrients.name, nutrient.name));

    if (existing.length > 0) {
      const record = existing[0];
      await db.update(nutrients).set({ unit: nutrient.unit }).where(eq(nutrients.id, record.id));
      nutrientMap.set(record.name, { ...record, unit: nutrient.unit });
      continue;
    }

    const inserted = await db
      .insert(nutrients)
      .values(nutrient)
      .returning({ id: nutrients.id, name: nutrients.name, unit: nutrients.unit });

    if (inserted[0]) {
      nutrientMap.set(inserted[0].name, inserted[0]);
    }
  }

  const foodSeeds = [
    {
      name: 'バナナ',
      category: '果物',
      nutrients: [
        { name: 'protein', amount: 1.1 },
        { name: 'fat', amount: 0.2 },
        { name: 'carbohydrate', amount: 22.8 },
        { name: 'vitaminC', amount: 8.7 },
        { name: 'calorie', amount: 93 }
      ]
    },
    {
      name: '鶏むね肉',
      category: '肉',
      nutrients: [
        { name: 'protein', amount: 23.3 },
        { name: 'fat', amount: 1.9 },
        { name: 'carbohydrate', amount: 0.1 },
        { name: 'vitaminC', amount: 0 },
        { name: 'calorie', amount: 108 }
      ]
    },
    {
      name: 'ブロッコリー',
      category: '野菜',
      nutrients: [
        { name: 'protein', amount: 4.3 },
        { name: 'fat', amount: 0.5 },
        { name: 'carbohydrate', amount: 5.2 },
        { name: 'vitaminC', amount: 120 },
        { name: 'calorie', amount: 33 }
      ]
    }
  ];

  for (const food of foodSeeds) {
    const existingFood = await db
      .select({ id: foods.id })
      .from(foods)
      .where(eq(foods.name, food.name));

    const foodId =
      existingFood[0]?.id ??
      (
        await db
          .insert(foods)
          .values({ name: food.name, category: food.category })
          .returning({ id: foods.id })
      )[0]?.id;

    if (!foodId) {
      continue;
    }

    if (existingFood.length > 0) {
      await db.update(foods).set({ category: food.category }).where(eq(foods.id, foodId));
    }

    for (const nutrient of food.nutrients) {
      const target = nutrientMap.get(nutrient.name);
      if (!target) {
        continue;
      }

      const existingLink = await db
        .select({ foodId: foodNutrients.foodId })
        .from(foodNutrients)
        .where(and(eq(foodNutrients.foodId, foodId), eq(foodNutrients.nutrientId, target.id)));

      if (existingLink.length > 0) {
        await db
          .update(foodNutrients)
          .set({ amount: nutrient.amount.toString() })
          .where(and(eq(foodNutrients.foodId, foodId), eq(foodNutrients.nutrientId, target.id)));
      } else {
        await db.insert(foodNutrients).values({
          foodId,
          nutrientId: target.id,
          amount: nutrient.amount.toString()
        });
      }
    }
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await pool.end();
  });
