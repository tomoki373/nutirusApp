"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Amount = void 0;
class Amount {
    constructor(value, unit) {
        this.value = value;
        this.unit = unit;
        if (!Number.isFinite(value) || value < 0) {
            throw new Error('Amount must be a non-negative number');
        }
        if (!unit || unit.trim().length === 0) {
            throw new Error('Amount unit must not be empty');
        }
    }
}
exports.Amount = Amount;
//# sourceMappingURL=amount.js.map