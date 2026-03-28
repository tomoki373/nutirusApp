"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NutritionSearchService = void 0;
class NutritionSearchService {
    meetsNutrientCondition(food, nutrient, min) {
        const target = nutrient.trim().toLowerCase();
        if (!target) {
            return false;
        }
        return food.nutrients.some((item) => item.nutrient.name.toLowerCase() === target && item.amount.value >= min);
    }
}
exports.NutritionSearchService = NutritionSearchService;
//# sourceMappingURL=nutrition-search.service.js.map