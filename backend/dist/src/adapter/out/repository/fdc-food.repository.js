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
exports.FdcFoodRepository = void 0;
const common_1 = require("@nestjs/common");
const food_1 = require("../../../application/domain/model/food");
const food_name_1 = require("../../../application/domain/model/food-name");
const food_nutrient_1 = require("../../../application/domain/model/food-nutrient");
const nutrient_1 = require("../../../application/domain/model/nutrient");
const amount_1 = require("../../../application/domain/model/amount");
const FDC_BASE = 'https://api.nal.usda.gov/fdc/v1';
const SEARCH_PAGE_SIZE = 25;
const NUTRIENT_SEARCH_PAGE_SIZE = 50;
const BATCH_SIZE = 20;
let FdcFoodRepository = class FdcFoodRepository {
    constructor() {
        this.apiKey = process.env.FDC_API_KEY ?? '';
    }
    async searchByName(name) {
        this.ensureApiKey();
        const hits = await this.searchFdc(name, SEARCH_PAGE_SIZE);
        const ids = collectFdcIds(hits);
        return this.fetchFoodsByIds(ids);
    }
    async searchByNutrient(nutrient, min) {
        this.ensureApiKey();
        const needle = nutrient.trim().toLowerCase();
        const hits = await this.searchFdc(nutrient, NUTRIENT_SEARCH_PAGE_SIZE);
        const ids = collectFdcIds(hits);
        const foods = await this.fetchFoodsByIds(ids);
        return foods.filter((food) => food.nutrients.some((item) => item.nutrient.name.toLowerCase().includes(needle) && item.amount.value >= min));
    }
    async findById(id) {
        this.ensureApiKey();
        const url = `${FDC_BASE}/food/${encodeURIComponent(id)}?api_key=${encodeURIComponent(this.apiKey)}`;
        const res = await fetch(url);
        if (res.status === 404) {
            return null;
        }
        if (!res.ok) {
            throw new common_1.ServiceUnavailableException(`FoodData Central error: ${res.status}`);
        }
        const raw = (await res.json());
        return mapFdcFood(raw);
    }
    ensureApiKey() {
        if (!this.apiKey) {
            throw new common_1.ServiceUnavailableException('FDC_API_KEY is not set. Add it to backend/.env (see backend/.env.example).');
        }
    }
    async searchFdc(query, pageSize) {
        const url = `${FDC_BASE}/foods/search?api_key=${encodeURIComponent(this.apiKey)}`;
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                query,
                pageSize,
                pageNumber: 1
            })
        });
        if (!res.ok) {
            throw new common_1.ServiceUnavailableException(`FoodData Central search error: ${res.status}`);
        }
        const json = (await res.json());
        return json.foods ?? [];
    }
    async fetchFoodsByIds(fdcIds) {
        if (fdcIds.length === 0) {
            return [];
        }
        const foods = [];
        for (let i = 0; i < fdcIds.length; i += BATCH_SIZE) {
            const chunk = fdcIds.slice(i, i + BATCH_SIZE);
            const url = `${FDC_BASE}/foods?api_key=${encodeURIComponent(this.apiKey)}`;
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fdcIds: chunk })
            });
            if (!res.ok) {
                throw new common_1.ServiceUnavailableException(`FoodData Central batch error: ${res.status}`);
            }
            const json = (await res.json());
            const items = Array.isArray(json) ? json : [];
            for (const item of items) {
                const food = mapFdcFood(item);
                if (food) {
                    foods.push(food);
                }
            }
        }
        return foods;
    }
};
exports.FdcFoodRepository = FdcFoodRepository;
exports.FdcFoodRepository = FdcFoodRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], FdcFoodRepository);
function collectFdcIds(hits) {
    const ids = [];
    for (const hit of hits) {
        if (typeof hit.fdcId === 'number' && Number.isFinite(hit.fdcId)) {
            ids.push(hit.fdcId);
        }
    }
    return ids;
}
function mapFdcFood(raw) {
    const fdcId = raw.fdcId;
    if (typeof fdcId !== 'number' && typeof fdcId !== 'string') {
        return null;
    }
    const id = String(fdcId);
    const description = typeof raw.description === 'string'
        ? raw.description
        : typeof raw.lowercaseDescription === 'string'
            ? raw.lowercaseDescription
            : '';
    if (!description) {
        return null;
    }
    const category = extractCategory(raw);
    const nutrients = mapFoodNutrients(raw.foodNutrients);
    try {
        return new food_1.Food(id, new food_name_1.FoodName(description), category, nutrients);
    }
    catch {
        return null;
    }
}
function extractCategory(raw) {
    const dataType = typeof raw.dataType === 'string' ? raw.dataType : null;
    const foodCategory = raw.foodCategory;
    const label = foodCategory && typeof foodCategory.label === 'string' ? foodCategory.label : null;
    return label ?? dataType;
}
function mapFoodNutrients(value) {
    if (!Array.isArray(value)) {
        return [];
    }
    const out = [];
    for (const entry of value) {
        if (!entry || typeof entry !== 'object') {
            continue;
        }
        const row = entry;
        const nutrientObj = row.nutrient && typeof row.nutrient === 'object'
            ? row.nutrient
            : row;
        const idRaw = nutrientObj.id ?? row.nutrientId;
        const id = idRaw !== undefined && idRaw !== null ? String(idRaw) : '';
        const name = typeof nutrientObj.name === 'string'
            ? nutrientObj.name
            : typeof row.name === 'string'
                ? row.name
                : '';
        const unit = typeof nutrientObj.unitName === 'string'
            ? nutrientObj.unitName
            : typeof row.unitName === 'string'
                ? row.unitName
                : 'g';
        const amountRaw = row.amount ?? row.value;
        const amountNum = typeof amountRaw === 'number'
            ? amountRaw
            : typeof amountRaw === 'string'
                ? Number(amountRaw)
                : NaN;
        if (!id || !name || !Number.isFinite(amountNum)) {
            continue;
        }
        const safeAmount = Math.max(0, amountNum);
        try {
            out.push(new food_nutrient_1.FoodNutrient(new nutrient_1.Nutrient(id, name, unit), new amount_1.Amount(safeAmount, unit)));
        }
        catch {
            continue;
        }
    }
    return out;
}
//# sourceMappingURL=fdc-food.repository.js.map