import { fetch } from "expo/fetch";

const API_URL = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/$/, "");

export interface RecipeSuggestion {
    id: string;
    name: string;
    total_minutes: number;
    matched: string[];
    missing: string[];
    priority: number;
    score: number;
}

export async function recommendRecipes(
    ingredients: string[]
): Promise<RecipeSuggestion[]> {
    if (!API_URL || !/^https?:\/\//.test(API_URL)) {
        throw new Error("Hãy kiểm tra EXPO_PUBLIC_API_URL trong mobile/.env.local.");
    }

    const response = await fetch(`${API_URL}/recipes/recommend`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ ingredients }),
    });

    if (!response.ok) {
        throw new Error(`Tìm món ăn thất bại (HTTP ${response.status}).`);
    }

    return response.json();
}

export interface NutritionPerServing {
    calories_kcal: number | null;
    protein_g: number | null;
    fat_g: number | null;
    carbs_g: number | null;
    source: string | null;
}

export interface RecipeDetail {
    id: string;
    name: string;
    category: string;
    servings: number;
    total_minutes: number;
    description: string | null;
    method: string | null;
    prep_minutes: number | null;
    marinate_minutes: number | null;
    cook_minutes: number | null;
    uses_added_oil: boolean | null;
    nutrition_per_serving: NutritionPerServing | null;
    ingredients: {
        slug: string;
        role: string;
        required: boolean;
        amount: number;
        unit: string;
    }[];
    pantry_items: string[];
    steps: string[];
}

export async function getRecipeById(id: string): Promise<RecipeDetail> {
    if (!API_URL || !/^https?:\/\//.test(API_URL)) {
        throw new Error("Hãy kiểm tra EXPO_PUBLIC_API_URL trong mobile/.env.local.");
    }

    // Gửi ID món ăn trong đường dẫn, giống như khi thử trên Swagger
    const response = await fetch(`${API_URL}/recipes/${encodeURIComponent(id)}`);

    if (response.status === 404) {
        throw new Error("Không tìm thấy công thức món ăn.");
    }

    if (!response.ok) {
        throw new Error(`Không thể tải công thức (HTTP ${response.status}).`);
    }

    return response.json();
}

export interface RecipeAdvice {
    selected_recipe_ids: string[];
    answer: string;
}

export async function getRecipeAdvice(
    question: string,
    ingredients: string[],
    recipeIds: string[],
): Promise<RecipeAdvice> {
    if (!API_URL || !/^https?:\/\//.test(API_URL)) {
        throw new Error("Hãy kiểm tra EXPO_PUBLIC_API_URL trong mobile/.env.local.");
    }

    const response = await fetch(`${API_URL}/recipes/advise`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            question: question.trim(),
            ingredients,
            recipe_ids: recipeIds,
        }),
    });

    if (!response.ok) {
        throw new Error(`Không thể lấy tư vấn món ăn (HTTP ${response.status}).`);
    }

    return response.json();
}