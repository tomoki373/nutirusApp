import { SearchFoodUseCase } from '../../../application/port/in/search-food.usecase';
import { GetFoodDetailUseCase } from '../../../application/port/in/get-food-detail.usecase';
export declare class FoodController {
    private readonly searchFood;
    private readonly getFoodDetail;
    constructor(searchFood: SearchFoodUseCase, getFoodDetail: GetFoodDetailUseCase);
    search(name?: string, nutrient?: string, min?: string): Promise<{
        id: string;
        name: string;
        category: string | null;
        nutrients: {
            id: string;
            name: string;
            unit: string;
            amount: number;
        }[];
    }[]>;
    getById(id: string): Promise<{
        id: string;
        name: string;
        category: string | null;
        nutrients: {
            id: string;
            name: string;
            unit: string;
            amount: number;
        }[];
    }>;
    private buildQuery;
    private toResponse;
}
