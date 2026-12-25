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

export interface RecipeDetail {
    id: string;
    name: string;
    category: string;
    servings: number;
    total_minutes: number;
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