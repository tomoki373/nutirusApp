import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { FoodRepository } from '../../../application/port/out/food.repository';
import { Food } from '../../../application/domain/model/food';
import { FoodName } from '../../../application/domain/model/food-name';
import { FoodNutrient } from '../../../application/domain/model/food-nutrient';
import { Nutrient } from '../../../application/domain/model/nutrient';
import { Amount } from '../../../application/domain/model/amount';

const FDC_BASE = 'https://api.nal.usda.gov/fdc/v1';
const SEARCH_PAGE_SIZE = 25;
const NUTRIENT_SEARCH_PAGE_SIZE = 50;
const BATCH_SIZE = 20;

type FdcSearchHit = { fdcId?: number };

@Injectable()
export class FdcFoodRepository implements FoodRepository {
  private readonly apiKey: string;

  constructor() {
    this.apiKey = process.env.FDC_API_KEY ?? '';
  }

  async searchByName(name: string): Promise<Food[]> {
    this.ensureApiKey();
    const hits = await this.searchFdc(name, SEARCH_PAGE_SIZE);
    const ids = collectFdcIds(hits);
    return this.fetchFoodsByIds(ids);
  }

  async searchByNutrient(nutrient: string, min: number): Promise<Food[]> {
    this.ensureApiKey();
    const needle = nutrient.trim().toLowerCase();
    const hits = await this.searchFdc(nutrient, NUTRIENT_SEARCH_PAGE_SIZE);
    const ids = collectFdcIds(hits);
    const foods = await this.fetchFoodsByIds(ids);
    return foods.filter((food) =>
      food.nutrients.some(
        (item) =>
          item.nutrient.name.toLowerCase().includes(needle) && item.amount.value >= min
      )
    );
  }

  async findById(id: string): Promise<Food | null> {
    this.ensureApiKey();
    const url = `${FDC_BASE}/food/${encodeURIComponent(id)}?api_key=${encodeURIComponent(this.apiKey)}`;
    const res = await fetch(url);
    if (res.status === 404) {
      return null;
    }
    if (!res.ok) {
      throw new ServiceUnavailableException(`FoodData Central error: ${res.status}`);
    }
    const raw = (await res.json()) as Record<string, unknown>;
    return mapFdcFood(raw);
  }

  private ensureApiKey(): void {
    if (!this.apiKey) {
      throw new ServiceUnavailableException(
        'FDC_API_KEY is not set. Add it to backend/.env (see backend/.env.example).'
      );
    }
  }

  private async searchFdc(query: string, pageSize: number): Promise<FdcSearchHit[]> {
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
      throw new ServiceUnavailableException(`FoodData Central search error: ${res.status}`);
    }
    const json = (await res.json()) as { foods?: FdcSearchHit[] };
    return json.foods ?? [];
  }

  private async fetchFoodsByIds(fdcIds: number[]): Promise<Food[]> {
    if (fdcIds.length === 0) {
      return [];
    }
    const foods: Food[] = [];
    for (let i = 0; i < fdcIds.length; i += BATCH_SIZE) {
      const chunk = fdcIds.slice(i, i + BATCH_SIZE);
      const url = `${FDC_BASE}/foods?api_key=${encodeURIComponent(this.apiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fdcIds: chunk })
      });
      if (!res.ok) {
        throw new ServiceUnavailableException(`FoodData Central batch error: ${res.status}`);
      }
      const json = (await res.json()) as unknown;
      const items = Array.isArray(json) ? json : [];
      for (const item of items) {
        const food = mapFdcFood(item as Record<string, unknown>);
        if (food) {
          foods.push(food);
        }
      }
    }
    return foods;
  }
}

function collectFdcIds(hits: FdcSearchHit[]): number[] {
  const ids: number[] = [];
  for (const hit of hits) {
    if (typeof hit.fdcId === 'number' && Number.isFinite(hit.fdcId)) {
      ids.push(hit.fdcId);
    }
  }
  return ids;
}

function mapFdcFood(raw: Record<string, unknown>): Food | null {
  const fdcId = raw.fdcId;
  if (typeof fdcId !== 'number' && typeof fdcId !== 'string') {
    return null;
  }
  const id = String(fdcId);
  const description =
    typeof raw.description === 'string'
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
    return new Food(id, new FoodName(description), category, nutrients);
  } catch {
    return null;
  }
}

function extractCategory(raw: Record<string, unknown>): string | null {
  const dataType = typeof raw.dataType === 'string' ? raw.dataType : null;
  const foodCategory = raw.foodCategory as Record<string, unknown> | undefined;
  const label =
    foodCategory && typeof foodCategory.label === 'string' ? foodCategory.label : null;
  return label ?? dataType;
}

function mapFoodNutrients(value: unknown): FoodNutrient[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const out: FoodNutrient[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== 'object') {
      continue;
    }
    const row = entry as Record<string, unknown>;
    const nutrientObj =
      row.nutrient && typeof row.nutrient === 'object'
        ? (row.nutrient as Record<string, unknown>)
        : row;
    const idRaw = nutrientObj.id ?? row.nutrientId;
    const id = idRaw !== undefined && idRaw !== null ? String(idRaw) : '';
    const name =
      typeof nutrientObj.name === 'string'
        ? nutrientObj.name
        : typeof row.name === 'string'
          ? row.name
          : '';
    const unit =
      typeof nutrientObj.unitName === 'string'
        ? nutrientObj.unitName
        : typeof row.unitName === 'string'
          ? row.unitName
          : 'g';
    const amountRaw = row.amount ?? row.value;
    const amountNum =
      typeof amountRaw === 'number'
        ? amountRaw
        : typeof amountRaw === 'string'
          ? Number(amountRaw)
          : NaN;
    if (!id || !name || !Number.isFinite(amountNum)) {
      continue;
    }
    const safeAmount = Math.max(0, amountNum);
    try {
      out.push(new FoodNutrient(new Nutrient(id, name, unit), new Amount(safeAmount, unit)));
    } catch {
      continue;
    }
  }
  return out;
}
