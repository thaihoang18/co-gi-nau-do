import { createContext, useContext, useState, type ReactNode } from "react";
import type { RecipeDetail } from "../services/recipe-api";

interface ServingsContextValue {
    servingsByRecipe: Record<string, number>;
    handleChangeServings: (recipe: RecipeDetail, change: number) => void;
}

const ServingsContext = createContext<ServingsContextValue | null>(null);

export function ServingsProvider({ children }: { children: ReactNode }) {
    const [servingsByRecipe, setServingsByRecipe] =
        useState<Record<string, number>>({});

    function handleChangeServings(recipe: RecipeDetail, change: number) {
        setServingsByRecipe(previous => {
            const current = previous[recipe.id] ?? recipe.servings;

            return {
                ...previous,
                [recipe.id]: Math.max(1, current + change),
            };
        });
    }

    return (
        <ServingsContext.Provider value={{ servingsByRecipe, handleChangeServings }}>
            {children}
        </ServingsContext.Provider>
    );
}

export function useServings() {
    const context = useContext(ServingsContext);

    if (context === null) {
        throw new Error("Cần đặt ServingsProvider bên ngoài màn hình.");
    }

    return context;
}