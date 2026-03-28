"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const food_controller_1 = require("./food.controller");
const food_1 = require("../../../application/domain/model/food");
const food_name_1 = require("../../../application/domain/model/food-name");
const food_nutrient_1 = require("../../../application/domain/model/food-nutrient");
const nutrient_1 = require("../../../application/domain/model/nutrient");
const amount_1 = require("../../../application/domain/model/amount");
describe('FoodController', () => {
    const searchFood = {
        execute: jest.fn()
    };
    const getFoodDetail = {
        execute: jest.fn()
    };
    const controller = new food_controller_1.FoodController(searchFood, getFoodDetail);
    const buildFood = () => new food_1.Food('food-1', new food_name_1.FoodName('バナナ'), '果物', [new food_nutrient_1.FoodNutrient(new nutrient_1.Nutrient('nutrient-1', 'protein', 'g'), new amount_1.Amount(1.1, 'g'))]);
    beforeEach(() => {
        jest.clearAllMocks();
    });
    it('searches by name', async () => {
        const food = buildFood();
        searchFood.execute = jest.fn().mockResolvedValue([food]);
        const result = await controller.search(' バナナ ', undefined, undefined);
        expect(searchFood.execute).toHaveBeenCalledWith({ type: 'name', name: 'バナナ' });
        expect(result).toEqual([
            {
                id: 'food-1',
                name: 'バナナ',
                category: '果物',
                nutrients: [
                    { id: 'nutrient-1', name: 'protein', unit: 'g', amount: 1.1 }
                ]
            }
        ]);
    });
    it('searches by nutrient and min', async () => {
        const food = buildFood();
        searchFood.execute = jest.fn().mockResolvedValue([food]);
        const result = await controller.search(undefined, 'protein', '5');
        expect(searchFood.execute).toHaveBeenCalledWith({ type: 'nutrient', nutrient: 'protein', min: 5 });
        expect(result).toHaveLength(1);
    });
    it('throws when min is not a number', async () => {
        await expect(controller.search(undefined, 'protein', 'abc')).rejects.toBeInstanceOf(common_1.BadRequestException);
    });
    it('throws when query is missing', async () => {
        await expect(controller.search(undefined, undefined, undefined)).rejects.toBeInstanceOf(common_1.BadRequestException);
    });
    it('returns food detail by id', async () => {
        const food = buildFood();
        getFoodDetail.execute = jest.fn().mockResolvedValue(food);
        const result = await controller.getById('food-1');
        expect(getFoodDetail.execute).toHaveBeenCalledWith('food-1');
        expect(result).toEqual({
            id: 'food-1',
            name: 'バナナ',
            category: '果物',
            nutrients: [
                { id: 'nutrient-1', name: 'protein', unit: 'g', amount: 1.1 }
            ]
        });
    });
    it('throws when food is not found', async () => {
        getFoodDetail.execute = jest.fn().mockResolvedValue(null);
        await expect(controller.getById('missing')).rejects.toBeInstanceOf(common_1.NotFoundException);
    });
});
//# sourceMappingURL=food.controller.spec.js.map