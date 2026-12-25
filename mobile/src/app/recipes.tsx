import { useEffect, useState } from "react";
import { ScrollView, Text, Pressable } from "react-native";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { getIngredientName } from "../constants/ingredients";
import {
    recommendRecipes,
    type RecipeSuggestion,
} from "../services/recipe-api";

export default function RecipesScreen() {
    const { ingredients } = useLocalSearchParams<{
        ingredients?: string;
    }>();

    const ingredientList = ingredients?.split(",").filter(Boolean) ?? [];

    // null = đang chờ kết quả, [] = đã nhận kết quả nhưng không có món
    const [recipes, setRecipes] = useState<RecipeSuggestion[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // Bỏ qua phản hồi cũ nếu người dùng đã rời màn hình
        // hoặc chuyển sang danh sách nguyên liệu khác
        let active = true;

        setRecipes(null);
        setError(null);

        const labels = ingredients?.split(",").filter(Boolean) ?? [];

        if (labels.length === 0) {
            setRecipes([]);
            return;
        }

        recommendRecipes(labels)
            .then((data) => {
                if (active) {
                    setRecipes(data);
                }
            })
            .catch((err: unknown) => {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Có lỗi khi tìm món ăn."
                    );
                }
            });

        return () => {
            active = false;
        };
    }, [ingredients]);

    return (
        <ScrollView contentContainerStyle={{ padding: 16 }}>
            <Stack.Screen options={{ title: "Tìm món ăn" }} />

            <Text style={{ fontSize: 20, fontWeight: "bold" }}>
                Nguyên liệu đã xác nhận
            </Text>
            <Text style={{ marginTop: 8 }}>
                {ingredientList.map(getIngredientName).join(", ")}
            </Text>

            <Text style={{ fontSize: 20, fontWeight: "bold", marginTop: 24 }}>
                Món ăn đề xuất
            </Text>

            {error !== null ? (
                <Text style={{ color: "#b42318" }}>{error}</Text>
            ) : recipes === null ? (
                <Text>Đang tìm món ăn...</Text>
            ) : recipes.length === 0 ? (
                <Text>Chưa tìm thấy món phù hợp. Bạn thử thêm nguyên liệu nhé.</Text>
            ) : (
                recipes.map((recipe, index) => (
                    <Pressable
                        key={recipe.id}
                        accessibilityRole="button"
                        accessibilityLabel={`Xem công thức ${recipe.name}`}
                        onPress={() => router.push({
                            pathname: "/recipe-detail",
                            params: { id: recipe.id },
                        })}
                        style={({ pressed }) => ({
                            marginTop: 16,
                            padding: 12,
                            backgroundColor: pressed ? "#e8f2ff" : "#fff",
                        })}
                    >
                        <Text style={{ fontSize: 18, fontWeight: "bold" }}>
                            {index + 1}. {recipe.name}
                        </Text>

                        <Text>Thời gian nấu: {recipe.total_minutes} phút</Text>
                        <Text>
                            Tận dụng được: {recipe.matched.map(getIngredientName).join(", ")}
                        </Text>

                        {recipe.missing.length === 0 ? (
                            <Text style={{ color: "#207536" }}>
                                Đủ nguyên liệu
                            </Text>
                        ) : (
                            <Text style={{ color: "#9a4800" }}>
                                Cần thêm: {recipe.missing.map(getIngredientName).join(", ")}
                            </Text>
                        )}
                    </Pressable>
                ))
            )}
        </ScrollView>
    );
}
