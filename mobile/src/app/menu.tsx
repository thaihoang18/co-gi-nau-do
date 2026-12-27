import { useEffect, useState } from "react";
import { ScrollView, Text, Pressable, View } from "react-native";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { getRecipeById, type RecipeDetail } from "../services/recipe-api";
import { getMenuIngredients } from "../services/menu";
import { getIngredientName } from "../constants/ingredients";
import { useServings } from "../context/servings";

export default function MenuScreen() {
    // Nhận chuỗi ID theo thứ tự người dùng đã tích
    const { ids } = useLocalSearchParams<{ ids?: string }>();

    const [recipes, setRecipes] = useState<RecipeDetail[] | null>(null);
    const [error, setError] = useState<string | null>(null);


    const {servingsByRecipe, handleChangeServings } = useServings();

    useEffect(() => {
        const recipeIds = ids?.split(",").filter(Boolean) ?? [];

        if (recipeIds.length < 2) {
            setError("Bạn cần chọn ít nhất 2 món để xem thực đơn.");
            return;
        }

        let active = true;
        setRecipes(null);
        setError(null);

        // Tải công thức của các món đã chọn cùng lúc
        Promise.all(recipeIds.map(getRecipeById))
            .then((data) => {
                if (active) setRecipes(data);
            })
            .catch((err: unknown) => {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Không thể tải thực đơn."
                    );
                }
            });

        return () => {
            active = false;
        };
    }, [ids]);

    const menuIngredients = getMenuIngredients(recipes ?? [], servingsByRecipe);

    // Tách riêng để người dùng biết phần nào có thể bỏ qua
    const requiredItems = menuIngredients.filter(item => item.required);
    const optionalItems = menuIngredients.filter(item => !item.required);

    return (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
            <Stack.Screen options={{ title: "Thực đơn đã chọn" }} />

            {error !== null ? (
                <Text style={{ color: "#b42318" }}>{error}</Text>
            ) : recipes === null ? (
                <Text>Đang tải thực đơn...</Text>
            ) : (
                <>
                    <Text style={{ fontSize: 20, fontWeight: "bold" }}>
                        Thực đơn của bạn ({recipes.length} món)
                    </Text>

            {recipes.map((recipe, index) => {
                const servings = servingsByRecipe[recipe.id] ?? recipe.servings;

                return (
                 <View
                key={recipe.id}
                style={{ marginTop: 16, padding: 12, backgroundColor: "#fff" }}
                >
                {/* Bấm tên món để xem công thức gốc */}
            <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Xem công thức ${recipe.name}`}
                onPress={() => router.push({
                    pathname: "/recipe-detail",
                    params: { id: recipe.id },
                })}
            >
                <Text style={{ fontSize: 18, fontWeight: "bold" }}>
                    {index + 1}. {recipe.name}
                </Text>
                <Text style={{ marginTop: 6 }}>
                    {recipe.total_minutes} phút
                </Text>
            </Pressable>

            {/* Đặt hai nút ngoài vùng bấm mở công thức */}
            <View style={{ flexDirection: "row", alignItems: "center", marginTop: 8 }}>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Giảm khẩu phần ${recipe.name}`}
                    disabled={servings <= 1}
                    onPress={() => handleChangeServings(recipe, -1)}
                    style={{ padding: 12, opacity: servings <= 1 ? 0.3 : 1 }}
                >
                    <Text style={{ fontSize: 22 }}>−</Text>
                </Pressable>

                <Text style={{ marginHorizontal: 12 }}>
                    {servings} khẩu phần
                </Text>

                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Tăng khẩu phần ${recipe.name}`}
                    onPress={() => handleChangeServings(recipe, 1)}
                    style={{ padding: 12 }}
                >
                    <Text style={{ fontSize: 22 }}>+</Text>
                </Pressable>
                </View>
            </View>
            );
            })}
                <View style={{ marginTop: 24 }}>
                    <Text style={{ fontSize: 20, fontWeight: "bold" }}>
                        Nguyên liệu cần chuẩn bị
                    </Text>
                    <Text style={{ marginTop: 4, color: "#555" }}>
                        Theo khẩu phần gốc của từng món
                    </Text>

                {requiredItems.map(item => (
                    <Text key={`${item.slug}:${item.unit}`} style={{ marginTop: 8 }}>
                {getIngredientName(item.slug)}: {item.amount} {item.unit}
                    </Text>
                ))}

                {optionalItems.length > 0 && (
                <View style={{ marginTop: 16 }}>
                    <Text style={{ fontSize: 18, fontWeight: "bold" }}>
                    Tùy chọn
                    </Text>

                {optionalItems.map(item => (
                <Text key={`${item.slug}:${item.unit}`} style={{ marginTop: 8 }}>
                    {getIngredientName(item.slug)}: {item.amount} {item.unit}
                </Text>
                ))}
                 </View>
                )}
            </View>
                </>
            )}
        </ScrollView>
    );
}