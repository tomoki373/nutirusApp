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
exports.SearchFoodUseCase = void 0;
const common_1 = require("@nestjs/common");
const food_repository_1 = require("../out/food.repository");
let SearchFoodUseCase = class SearchFoodUseCase {
    constructor(foodRepo) {
        this.foodRepo = foodRepo;
    }
    execute(query) {
        if (query.type === 'name') {
            return this.foodRepo.searchByName(query.name);
        }
        return this.foodRepo.searchByNutrient(query.nutrient, query.min);
    }
};
exports.SearchFoodUseCase = SearchFoodUseCase;
exports.SearchFoodUseCase = SearchFoodUseCase = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(food_repository_1.FOOD_REPOSITORY)),
    __metadata("design:paramtypes", [Object])
], SearchFoodUseCase);
//# sourceMappingURL=search-food.usecase.js.map