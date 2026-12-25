import { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { getIngredientName } from "../constants/ingredients";
import { getRecipeById, type RecipeDetail } from "../services/recipe-api";

export default function RecipeDetailScreen() {
    // Nhận ID của món người dùng vừa bấm
    const { id } = useLocalSearchParams<{ id?: string }>();

    const [recipe, setRecipe] = useState<RecipeDetail | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!id) {
            setError("Thiếu mã món ăn.");
            return;
        }

        let active = true;
        setRecipe(null);
        setError(null);

        getRecipeById(id)
            .then((data) => {
                if (active) setRecipe(data);
            })
            .catch((err: unknown) => {
                if (active) {
                    setError(
                        err instanceof Error ? err.message : "Lỗi tải công thức."
                    );
                }
            });

        // Bỏ qua kết quả cũ khi người dùng quay lại hoặc đổi món
        return () => {
            active = false;
        };
    }, [id]);

    return (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
            <Stack.Screen options={{ title: "Chi tiết công thức" }} />

            {error !== null ? (
                <Text style={{ color: "#b42318" }}>{error}</Text>
            ) : recipe === null ? (
                <Text>Đang tải công thức...</Text>
            ) : (
                <View>
                    <Text style={{ fontSize: 24, fontWeight: "bold" }}>
                        {recipe.name}
                    </Text>
                    <Text style={{ marginTop: 8 }}>
                        {recipe.servings} khẩu phần · {recipe.total_minutes} phút
                    </Text>

                    <Text style={{ marginTop: 20, fontSize: 18, fontWeight: "bold" }}>
                        Nguyên liệu
                    </Text>
                    {recipe.ingredients.map((item) => (
                        <Text key={item.slug} style={{ marginTop: 8 }}>
                            {getIngredientName(item.slug)}: {item.amount} {item.unit}
                            {item.required ? "" : " (tùy chọn)"}
                        </Text>
                    ))}

                    <Text style={{ marginTop: 20, fontSize: 18, fontWeight: "bold" }}>
                        Gia vị và nguyên liệu dùng thêm
                    </Text>
                    {recipe.pantry_items.map((item, index) => (
                        <Text key={index} style={{ marginTop: 8 }}>
                            • {item}
                        </Text>
                    ))}

                    <Text style={{ marginTop: 20, fontSize: 18, fontWeight: "bold" }}>
                        Cách chế biến
                    </Text>
                    {recipe.steps.map((step, index) => (
                        <Text key={index} style={{ marginTop: 12, lineHeight: 24 }}>
                            {index + 1}. {step}
                        </Text>
                    ))}
                </View>
            )}
        </ScrollView>
    );
}