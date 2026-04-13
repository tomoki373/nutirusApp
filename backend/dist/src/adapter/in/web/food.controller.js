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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FoodController = void 0;
const common_1 = require("@nestjs/common");
const search_food_usecase_1 = require("../../../application/port/in/search-food.usecase");
const get_food_detail_usecase_1 = require("../../../application/port/in/get-food-detail.usecase");
let FoodController = class FoodController {
    constructor(searchFood, getFoodDetail) {
        this.searchFood = searchFood;
        this.getFoodDetail = getFoodDetail;
    }
    async search(name, nutrient, min) {
        const query = this.buildQuery({ name, nutrient, min });
        const result = await this.searchFood.execute(query);
        return result.map((item) => this.toResponse(item));
    }
    async getById(id) {
        const result = await this.getFoodDetail.execute(id);
        if (!result) {
            throw new common_1.NotFoundException('Food not found');
        }
        return this.toResponse(result);
    }
    buildQuery(input) {
        if (input.name && input.name.trim().length > 0) {
            return { type: 'name', name: input.name.trim() };
        }
        if (input.nutrient && input.min) {
            const min = Number(input.min);
            if (!Number.isFinite(min)) {
                throw new common_1.BadRequestException('min must be a number');
            }
            return { type: 'nutrient', nutrient: input.nutrient.trim(), min };
        }
        throw new common_1.BadRequestException('name or (nutrient & min) is required');
    }
    toResponse(food) {
        return {
            id: food.id,
            name: food.name.value,
            category: food.category,
            nutrients: food.nutrients.map((item) => ({
                id: item.nutrient.id,
                name: item.nutrient.name,
                unit: item.nutrient.unit,
                amount: item.amount.value
            }))
        };
    }
};
exports.FoodController = FoodController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('name')),
    __param(1, (0, common_1.Query)('nutrient')),
    __param(2, (0, common_1.Query)('min')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], FoodController.prototype, "search", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FoodController.prototype, "getById", null);
exports.FoodController = FoodController = __decorate([
    (0, common_1.Controller)('foods'),
    __metadata("design:paramtypes", [search_food_usecase_1.SearchFoodUseCase,
        get_food_detail_usecase_1.GetFoodDetailUseCase])
], FoodController);
//# sourceMappingURL=food.controller.js.map