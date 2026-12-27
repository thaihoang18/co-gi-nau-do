import { useEffect, useState } from "react";
import { ScrollView, Text, View, Pressable } from "react-native";
import { useServings } from "../context/servings";
import { Stack, useLocalSearchParams } from "expo-router";
import { getIngredientName } from "../constants/ingredients";
import { getRecipeById, type RecipeDetail } from "../services/recipe-api";

export default function RecipeDetailScreen() {
    // Nhận ID của món người dùng vừa bấm
    const { id } = useLocalSearchParams<{ id?: string }>();

    const [recipe, setRecipe] = useState<RecipeDetail | null>(null);
    const [error, setError] = useState<string | null>(null);

    const { servingsByRecipe, handleChangeServings } = useServings();

    // Khi mở món lần đầu, dùng số khẩu phần gốc từ API
    const servings = recipe
    ? (servingsByRecipe[recipe.id] ?? recipe.servings)
    : null;

    const ratio = recipe && servings !== null
    ? servings / recipe.servings
    : 1;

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
    
    // Trong lúc chờ API, recipe vẫn có thể là null
    const nutrition = recipe?.nutrition_per_serving;

    // Chỉ hiển thị công đoạn có thời gian lớn hơn 0 phút
    const timeBreakdown = [
    { label: "Sơ chế", minutes: recipe?.prep_minutes },
    { label: "Ướp", minutes: recipe?.marinate_minutes },
    { label: "Nấu", minutes: recipe?.cook_minutes },
    ]
    .filter(({ minutes }) => minutes != null && minutes > 0)
    .map(({ label, minutes }) => `${label} ${minutes} phút`)
    .join(" · ");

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
                    <View style={{ flexDirection: "row", alignItems: "center", marginTop: 8 }}>
                    <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Giảm khẩu phần"
                    disabled={servings === null || servings <= 1}
                    onPress={() => handleChangeServings(recipe, -1)}
                    style={{ padding: 12, opacity: servings === 1 ? 0.3 : 1 }}
                    >
                    <Text style={{ fontSize: 22 }}>−</Text>
                    </Pressable>

                    <Text style={{ marginHorizontal: 12 }}>{servings} khẩu phần</Text>

                    <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Tăng khẩu phần"
                    onPress={() => handleChangeServings(recipe, 1)}
                    style={{ padding: 12 }}
                >
                <Text style={{ fontSize: 22 }}>+</Text>
                </Pressable>
                </View>

                <Text>Thời gian theo công thức gốc: {recipe.total_minutes} phút</Text>
                    
                    {timeBreakdown.length > 0 && (
                    <Text style={{ marginTop: 4, color: "#555" }}>
                    {timeBreakdown}
                    </Text>
                    )}

                    {recipe.description && (
                    <Text style={{ marginTop: 12, lineHeight: 22 }}>
                        {recipe.description}
                    </Text>
                    )}

            {nutrition && (
            <View style={{ marginTop: 20, padding: 12, backgroundColor: "#fff" }}>
                    <Text style={{ fontSize: 18, fontWeight: "bold" }}>
                    Dinh dưỡng ước tính mỗi khẩu phần
                    </Text>

            {nutrition.calories_kcal != null && (
                    <Text style={{ marginTop: 8, fontSize: 20, fontWeight: "bold" }}>
                    {nutrition.calories_kcal} kcal
                    </Text>
            )}

            {nutrition.protein_g != null && (
                    <Text>Đạm: {nutrition.protein_g} g</Text>
            )}

            {nutrition.fat_g != null && (
                    <Text>Chất béo: {nutrition.fat_g} g</Text>
            )}

            {nutrition.carbs_g != null && (
                    <Text>Carbohydrate: {nutrition.carbs_g} g</Text>
            )}
            </View>
            )}

                    <Text style={{ marginTop: 20, fontSize: 18, fontWeight: "bold" }}>
                        Nguyên liệu
                    </Text>
                    {recipe.ingredients.map((item) => (
                        <Text key={item.slug} style={{ marginTop: 8 }}>
                            {getIngredientName(item.slug)}: {Number((item.amount * ratio).toFixed(2))} {item.unit}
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