"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FoodName = void 0;
class FoodName {
    constructor(value) {
        this.value = value;
        if (!value || value.trim().length === 0) {
            throw new Error('FoodName must not be empty');
        }
        if (value.length > FoodName.MAX_LENGTH) {
            throw new Error('FoodName is too long');
        }
    }
}
exports.FoodName = FoodName;
FoodName.MAX_LENGTH = 100;
//# sourceMappingURL=food-name.js.map