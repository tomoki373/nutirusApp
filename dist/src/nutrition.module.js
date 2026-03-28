"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NutritionModule = void 0;
const common_1 = require("@nestjs/common");
const food_controller_1 = require("./adapter/in/web/food.controller");
const search_food_usecase_1 = require("./application/port/in/search-food.usecase");
const get_food_detail_usecase_1 = require("./application/port/in/get-food-detail.usecase");
const food_repository_1 = require("./application/port/out/food.repository");
const food_drizzle_repository_1 = require("./adapter/out/repository/food.drizzle.repository");
const drizzle_module_1 = require("./drizzle.module");
let NutritionModule = class NutritionModule {
};
exports.NutritionModule = NutritionModule;
exports.NutritionModule = NutritionModule = __decorate([
    (0, common_1.Module)({
        imports: [drizzle_module_1.DrizzleModule],
        controllers: [food_controller_1.FoodController],
        providers: [
            search_food_usecase_1.SearchFoodUseCase,
            get_food_detail_usecase_1.GetFoodDetailUseCase,
            { provide: food_repository_1.FOOD_REPOSITORY, useClass: food_drizzle_repository_1.DrizzleFoodRepository }
        ]
    })
], NutritionModule);
//# sourceMappingURL=nutrition.module.js.map