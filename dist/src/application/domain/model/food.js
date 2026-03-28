"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Food = void 0;
class Food {
    constructor(id, name, category, nutrients = []) {
        this.id = id;
        this.name = name;
        this.category = category;
        this.nutrients = nutrients;
    }
}
exports.Food = Food;
//# sourceMappingURL=food.js.map