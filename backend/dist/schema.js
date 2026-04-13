"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.foodNutrients = exports.nutrients = exports.foods = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
exports.foods = (0, pg_core_1.pgTable)('Food', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    name: (0, pg_core_1.text)('name').notNull(),
    category: (0, pg_core_1.text)('category'),
    createdAt: (0, pg_core_1.timestamp)('createdAt').defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updatedAt').defaultNow().notNull()
});
exports.nutrients = (0, pg_core_1.pgTable)('Nutrient', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    name: (0, pg_core_1.text)('name').notNull(),
    unit: (0, pg_core_1.text)('unit').notNull(),
    createdAt: (0, pg_core_1.timestamp)('createdAt').defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updatedAt').defaultNow().notNull()
}, (table) => ({
    nameUnique: (0, pg_core_1.uniqueIndex)('Nutrient_name_key').on(table.name)
}));
exports.foodNutrients = (0, pg_core_1.pgTable)('FoodNutrient', {
    foodId: (0, pg_core_1.uuid)('foodId')
        .notNull()
        .references(() => exports.foods.id),
    nutrientId: (0, pg_core_1.uuid)('nutrientId')
        .notNull()
        .references(() => exports.nutrients.id),
    amount: (0, pg_core_1.numeric)('amount').notNull()
}, (table) => ({
    pk: (0, pg_core_1.primaryKey)({ columns: [table.foodId, table.nutrientId] }),
    nutrientAmountIdx: (0, pg_core_1.index)('FoodNutrient_nutrientId_amount_idx').on(table.nutrientId, table.amount)
}));
//# sourceMappingURL=schema.js.map