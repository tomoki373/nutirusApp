export type SearchFoodQuery = {
    type: 'name';
    name: string;
} | {
    type: 'nutrient';
    nutrient: string;
    min: number;
};
