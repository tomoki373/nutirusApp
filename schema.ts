import {
  index,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid
} from 'drizzle-orm/pg-core';

export const foods = pgTable('Food', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  category: text('category'),
  createdAt: timestamp('createdAt').defaultNow().notNull(),
  updatedAt: timestamp('updatedAt').defaultNow().notNull()
});

export const nutrients = pgTable(
  'Nutrient',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: text('name').notNull(),
    unit: text('unit').notNull(),
    createdAt: timestamp('createdAt').defaultNow().notNull(),
    updatedAt: timestamp('updatedAt').defaultNow().notNull()
  },
  (table) => ({
    nameUnique: uniqueIndex('Nutrient_name_key').on(table.name)
  })
);

export const foodNutrients = pgTable(
  'FoodNutrient',
  {
    foodId: uuid('foodId')
      .notNull()
      .references(() => foods.id),
    nutrientId: uuid('nutrientId')
      .notNull()
      .references(() => nutrients.id),
    amount: numeric('amount').notNull()
  },
  (table) => ({
    pk: primaryKey({ columns: [table.foodId, table.nutrientId] }),
    nutrientAmountIdx: index('FoodNutrient_nutrientId_amount_idx').on(table.nutrientId, table.amount)
  })
);
