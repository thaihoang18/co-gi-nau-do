import type { RecipeDetail } from "./recipe-api";

interface MenuIngredient {
    slug: string;
    amount: number;
    unit: string;
    required: boolean;
}



export function getMenuIngredients(
    recipes: RecipeDetail[],
    servingsByRecipe: Record<string, number> = {},
): MenuIngredient[] {
    const totals = new Map<string, MenuIngredient>();

    for (const recipe of recipes) {
        // Nếu người dùng chưa chỉnh món này, dùng khẩu phần gốc
        const servings = servingsByRecipe[recipe.id] ?? recipe.servings;
        const ratio = servings / recipe.servings;
        
        
        for (const item of recipe.ingredients) {
            // Chỉ cộng khi trùng cả nguyên liệu và đơn vị
            const key = `${item.slug}:${item.unit}`;
            const existing = totals.get(key);
            // Điều chỉnh lượng nguyên liệu của riêng món này trước khi gộp
            const amount = item.amount * ratio;

            if (existing) {
                existing.amount += amount;

                // Chỉ cần một món bắt buộc dùng thì cả bữa cần có
                existing.required = existing.required || item.required;
            } else {
                // Tạo bản sao để khi cộng dồn không sửa công thức gốc
                totals.set(key, {
                    slug: item.slug,
                    amount: amount,
                    unit: item.unit,
                    required: item.required,
                });
            }
        }
    }

    return Array.from(totals.values());
}