"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DrizzleFoodRepository = void 0;
const common_1 = require("@nestjs/common");
const drizzle_orm_1 = require("drizzle-orm");
const drizzle_service_1 = require("../../../infrastructure/drizzle/drizzle.service");
const schema_1 = require("../../../../schema");
const food_1 = require("../../../application/domain/model/food");
const food_name_1 = require("../../../application/domain/model/food-name");
const food_nutrient_1 = require("../../../application/domain/model/food-nutrient");
const nutrient_1 = require("../../../application/domain/model/nutrient");
const amount_1 = require("../../../application/domain/model/amount");
let DrizzleFoodRepository = class DrizzleFoodRepository {
    constructor(drizzle) {
        this.drizzle = drizzle;
    }
    async searchByName(name) {
        const rows = await this.drizzle.db
            .select({
            foodId: schema_1.foods.id,
            foodName: schema_1.foods.name,
            foodCategory: schema_1.foods.category,
            nutrientId: schema_1.nutrients.id,
            nutrientName: schema_1.nutrients.name,
            nutrientUnit: schema_1.nutrients.unit,
            amount: schema_1.foodNutrients.amount
        })
            .from(schema_1.foods)
            .leftJoin(schema_1.foodNutrients, (0, drizzle_orm_1.eq)(schema_1.foodNutrients.foodId, schema_1.foods.id))
            .leftJoin(schema_1.nutrients, (0, drizzle_orm_1.eq)(schema_1.foodNutrients.nutrientId, schema_1.nutrients.id))
            .where((0, drizzle_orm_1.ilike)(schema_1.foods.name, `%${name}%`));
        return this.mapFoods(rows);
    }
    async searchByNutrient(nutrient, min) {
        const matches = await this.drizzle.db
            .select({ id: schema_1.foods.id })
            .from(schema_1.foods)
            .innerJoin(schema_1.foodNutrients, (0, drizzle_orm_1.eq)(schema_1.foodNutrients.foodId, schema_1.foods.id))
            .innerJoin(schema_1.nutrients, (0, drizzle_orm_1.eq)(schema_1.foodNutrients.nutrientId, schema_1.nutrients.id))
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.ilike)(schema_1.nutrients.name, nutrient), (0, drizzle_orm_1.gte)(schema_1.foodNutrients.amount, min.toString())));
        const ids = Array.from(new Set(matches.map((match) => match.id)));
        if (ids.length === 0) {
            return [];
        }
        const rows = await this.drizzle.db
            .select({
            foodId: schema_1.foods.id,
            foodName: schema_1.foods.name,
            foodCategory: schema_1.foods.category,
            nutrientId: schema_1.nutrients.id,
            nutrientName: schema_1.nutrients.name,
            nutrientUnit: schema_1.nutrients.unit,
            amount: schema_1.foodNutrients.amount
        })
            .from(schema_1.foods)
            .leftJoin(schema_1.foodNutrients, (0, drizzle_orm_1.eq)(schema_1.foodNutrients.foodId, schema_1.foods.id))
            .leftJoin(schema_1.nutrients, (0, drizzle_orm_1.eq)(schema_1.foodNutrients.nutrientId, schema_1.nutrients.id))
            .where((0, drizzle_orm_1.inArray)(schema_1.foods.id, ids));
        return this.mapFoods(rows);
    }
    async findById(id) {
        const rows = await this.drizzle.db
            .select({
            foodId: schema_1.foods.id,
            foodName: schema_1.foods.name,
            foodCategory: schema_1.foods.category,
            nutrientId: schema_1.nutrients.id,
            nutrientName: schema_1.nutrients.name,
            nutrientUnit: schema_1.nutrients.unit,
            amount: schema_1.foodNutrients.amount
        })
            .from(schema_1.foods)
            .leftJoin(schema_1.foodNutrients, (0, drizzle_orm_1.eq)(schema_1.foodNutrients.foodId, schema_1.foods.id))
            .leftJoin(schema_1.nutrients, (0, drizzle_orm_1.eq)(schema_1.foodNutrients.nutrientId, schema_1.nutrients.id))
            .where((0, drizzle_orm_1.eq)(schema_1.foods.id, id));
        if (rows.length === 0) {
            return null;
        }
        return this.mapFoods(rows)[0] ?? null;
    }
    mapFoods(rows) {
        const grouped = new Map();
        for (const row of rows) {
            const existing = grouped.get(row.foodId) ?? {
                id: row.foodId,
                name: row.foodName,
                category: row.foodCategory,
                nutrients: []
            };
            if (row.nutrientId && row.nutrientName && row.nutrientUnit && row.amount !== null) {
                existing.nutrients.push(new food_nutrient_1.FoodNutrient(new nutrient_1.Nutrient(row.nutrientId, row.nutrientName, row.nutrientUnit), new amount_1.Amount(Number(row.amount), row.nutrientUnit)));
            }
            grouped.set(row.foodId, existing);
        }
        return Array.from(grouped.values()).map((item) => new food_1.Food(item.id, new food_name_1.FoodName(item.name), item.category, item.nutrients));
    }
};
exports.DrizzleFoodRepository = DrizzleFoodRepository;
exports.DrizzleFoodRepository = DrizzleFoodRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [drizzle_service_1.DrizzleService])
], DrizzleFoodRepository);
//# sourceMappingURL=food.drizzle.repository.js.map