import { useEffect, useState } from "react";
import { ScrollView, Text, TextInput, Pressable, Button, View, KeyboardAvoidingView } from "react-native";
import { useHeaderHeight } from "expo-router/react-navigation";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { getIngredientName } from "../constants/ingredients";
import {
    getRecipeAdvice,
    recommendRecipes,
    type RecipeAdvice,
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
    const [isMultiSelect, setIsMultiSelect] = useState(false);
    const [selectedRecipeIds, setSelectedRecipeIds] = useState<string[]>([]);
    const [question, setQuestion] = useState("");
    const [advice, setAdvice] = useState<RecipeAdvice | null>(null);
    const [adviceError, setAdviceError] = useState<string | null>(null);
    const [isAsking, setIsAsking] = useState(false);
    const [isAdviceOpen, setIsAdviceOpen] = useState(false);
    const headerHeight = useHeaderHeight();
    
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
        
        
        // Đây là phần cuối của useEffect
        return () => {
            active = false;
        };
        }, [ingredients]);

    // Hàm xử lý bấm vào thẻ món nằm bên ngoài useEffect
    function handleToggleRecipe(recipeId: string) {
        setSelectedRecipeIds(previous => {
            if (previous.includes(recipeId)) {
                return previous.filter(id => id !== recipeId);
            }

            return [...previous, recipeId];
        });
    }

    async function handleAskAdvice() {
        const text = question.trim();
        if (!text || !recipes?.length || isAsking) return;

        setIsAsking(true);
        setAdvice(null);
        setAdviceError(null);

        try {
            const visibleIds = recipes.map(recipe => recipe.id);
            const result = await getRecipeAdvice(text, ingredientList, visibleIds);
            setAdvice(result);
        } catch (err: unknown) {
            setAdviceError(
                err instanceof Error ? err.message : "Có lỗi khi hỏi AI."
            );
        } finally {
            setIsAsking(false);
        }
    }

    // Phần giao diện hiện có bắt đầu ở đây
    return (
    <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
        keyboardVerticalOffset={headerHeight}
    >
        <View style={{ flex: 1 }}>
        <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ padding: 16, paddingBottom: isAdviceOpen ? 16 : 96 }}
            keyboardShouldPersistTaps="handled"
        >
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

            {recipes !== null && recipes.length >= 2 && (
            <Button
                title={isMultiSelect ? "Hủy chọn nhiều món" : "Nấu nhiều món"}
                onPress={() => {
                setIsMultiSelect(!isMultiSelect);
                setSelectedRecipeIds([]);
            }}
            />
            )}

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
                        style={({ pressed }) => {
                            const selected = isMultiSelect && selectedRecipeIds.includes(recipe.id);

                            return {
                                marginTop: 12,
                                padding: 16,
                                gap: 4,
                                borderRadius: 14,
                                borderWidth: 1,
                                borderColor: selected ? "#28704a" : "#deded8",
                                backgroundColor: pressed || selected ? "#edf6ef" : "#ffffff",
                            };
                        }}
                        accessibilityRole="button"
                        accessibilityLabel={`Xem công thức ${recipe.name}`}
                        onPress={() => {
                            if (isMultiSelect) {
                            handleToggleRecipe(recipe.id);
                            return;
                            }

                        router.push({
                        pathname: "/recipe-detail",
                        params: { id: recipe.id },
                        });
                    }}
                    >
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                            <Text style={{ flex: 1, fontSize: 18, fontWeight: "bold" }}>
                                {isMultiSelect
                                    ? (selectedRecipeIds.includes(recipe.id) ? "☑ " : "☐ ")
                                    : `${index + 1}. `}
                                {recipe.name}
                            </Text>

                            {!isMultiSelect && (
                                <Text style={{ fontSize: 24, color: "#69736d" }}>›</Text>
                            )}
                        </View>

                        {advice?.selected_recipe_ids.includes(recipe.id) && (
                            <Text style={{ color: "#2455a4", fontWeight: "600" }}>
                                AI gợi ý
                            </Text>
                        )}                        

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
            {isMultiSelect && (
            <Button
            title={`Xem thực đơn (${selectedRecipeIds.length} món)`}
            disabled={selectedRecipeIds.length < 2}
            onPress={() => router.push({
            pathname: "/menu",
            params: { ids: selectedRecipeIds.join(",") },
            })}
            />
            )}
        </ScrollView>

            {recipes !== null && recipes.length > 0 && (
                isAdviceOpen ? (
                    <View
                        style={{
                            marginHorizontal: 12,
                            marginBottom: 12,
                            padding: 16,
                            gap: 12,
                            borderRadius: 18,
                            backgroundColor: "#ffffff",
                            borderWidth: 1,
                            borderColor: "#deded8",
                            elevation: 6,
                            maxHeight: "75%",
                        }}
                    >
                        <View style={{ flexDirection: "row", alignItems: "center" }}>
                            <Text style={{ flex: 1, fontSize: 18, fontWeight: "bold" }}>
                                Hỏi AI chọn món
                            </Text>
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel="Thu nhỏ bảng hỏi AI"
                                hitSlop={8}
                                onPress={() => setIsAdviceOpen(false)}
                                style={{ paddingHorizontal: 10, paddingVertical: 4 }}
                            >
                                <Text style={{ fontSize: 22 }}>⌄</Text>
                            </Pressable>
                        </View>

                        <ScrollView
                            style={{ flexShrink: 1 }}
                            keyboardShouldPersistTaps="handled"
                        >
                            <TextInput
                                accessibilityLabel="Câu hỏi chọn món"
                                placeholder="Ví dụ: Tôi có 20 phút, nên nấu món nào?"
                                value={question}
                                onChangeText={(text) => {
                                    setQuestion(text);
                                    setAdvice(null);
                                    setAdviceError(null);
                                }}
                                editable={!isAsking}
                                maxLength={500}
                                multiline
                                style={{
                                    backgroundColor: "#f4f5f2",
                                    borderRadius: 10,
                                    padding: 12,
                                    fontSize: 16,
                                }}
                            />

                            {adviceError !== null && (
                                <Text style={{ marginTop: 12, color: "#b42318" }}>
                                    {adviceError}
                                </Text>
                            )}
                            {advice !== null && (
                                <Text style={{ marginTop: 12, fontSize: 16, lineHeight: 23 }}>
                                    {advice.answer}
                                </Text>
                            )}
                        </ScrollView>

                        <Pressable
                            accessibilityRole="button"
                            disabled={isAsking || !question.trim()}
                            onPress={handleAskAdvice}
                            style={{
                                alignSelf: "flex-end",
                                paddingHorizontal: 18,
                                paddingVertical: 10,
                                borderRadius: 20,
                                backgroundColor: isAsking || !question.trim()
                                    ? "#66736b"
                                    : "#256344",
                            }}
                        >
                            <Text style={{ color: "#ffffff", fontWeight: "bold" }}>
                                {isAsking ? "Đang hỏi…" : "Gửi câu hỏi"}
                            </Text>
                        </Pressable>
                    </View>
                ) : (
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Mở bảng hỏi AI chọn món"
                        onPress={() => setIsAdviceOpen(true)}
                        style={({ pressed }) => ({
                            position: "absolute",
                            right: 16,
                            bottom: 16,
                            paddingHorizontal: 20,
                            paddingVertical: 13,
                            borderRadius: 24,
                            backgroundColor: pressed ? "#194c32" : "#256344",
                            elevation: 4,
                        })}
                    >
                        <Text style={{ color: "#ffffff", fontWeight: "bold" }}>Hỏi AI</Text>
                    </Pressable>
                )
            )}
            </View>
    </KeyboardAvoidingView>
    );
}
