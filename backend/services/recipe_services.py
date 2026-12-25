import json
from pathlib import Path
from typing import TypedDict

# Mô tả một nguyên liệu trong công thức
class RecipeIngredient(TypedDict):
    slug: str
    role: str
    required: bool
    amount: float
    unit: str


# Mô tả một công thức trong recipes.json
class Recipe(TypedDict):
    id: str
    name: str
    category: str
    servings: int
    total_minutes: int
    ingredients: list[RecipeIngredient]
    pantry_items: list[str]
    steps: list[str]

class RecipeSuggestion(TypedDict):
    id: str
    name: str
    total_minutes: int
    matched: list[str]
    missing: list[str]
    priority: int
    score: int

# Từ thư mục services đi lên backend, rồi tìm file công thức
BASE_DIR = Path(__file__).resolve().parent.parent
RECIPES_PATH = BASE_DIR / "catalog" / "recipes.json"

# Nhóm tạo hương vị được mặc định có sẵn trong MVP
DEFAULT_INGREDIENTS = {
    "onion", "garlic", "ginger", "scallion",
    "chilli_pepper", "lime", "lemongrass"
}

PROTEIN_INGREDIENTS = {"beef", "chicken", "pork", "tofu", "egg"}
VEGETABLE_INGREDIENTS = {"tomato", "carrot", "cabbage", "potato"}


def load_recipes() -> list[Recipe]:
    with RECIPES_PATH.open(encoding="utf-8") as file:
        return json.load(file)


def get_missing_ingredients(
    recipe: Recipe,
    ingredients: list[str],
) -> list[str]:
    available = set(ingredients) | DEFAULT_INGREDIENTS
    missing: list[str] = []

    for item in recipe["ingredients"]:
        if item["required"] and item["slug"] not in available:
            missing.append(item["slug"])

    return missing

def get_matched_ingredients(
    recipe: Recipe, # type: ignore
    ingredients: list[str],
) -> list[str]:
    # Chỉ tính nguyên liệu người dùng có, loại nhóm mặc định có sẵn
    confirmed = set(ingredients) - DEFAULT_INGREDIENTS

    return [
        item["slug"]
        for item in recipe["ingredients"] # type: ignore
        if item["slug"] in confirmed
    ]

def get_recipe_priority(
    recipe: Recipe,
    matched: list[str],
    missing: list[str],
) -> int:
    # Kiểm tra người dùng có ít nhất một loại đạm chính của món hay chưa
    has_main_protein = any(
        item["role"] == "main"
        and item["slug"] in PROTEIN_INGREDIENTS
        and item["slug"] in matched
        for item in recipe["ingredients"]
    )

    # Số càng nhỏ, món càng được ưu tiên
    if has_main_protein and not missing:
        return 1

    if has_main_protein and len(missing) == 1:
        return 2

    if not missing:
        return 3

    return 4

def get_recipe_score(matched: list[str]) -> int:
    score = 0

    # Mỗi loại nguyên liệu khớp chỉ được cộng điểm một lần
    for label in set(matched):
        if label in PROTEIN_INGREDIENTS:
            score += 5
        elif label in VEGETABLE_INGREDIENTS:
            score += 3

    return score

def recommend_recipes(ingredients: list[str]) -> list[RecipeSuggestion]:
    suggestions: list[RecipeSuggestion] = []

    for recipe in load_recipes():
        matched = get_matched_ingredients(recipe, ingredients)

        # Bỏ qua món không dùng nguyên liệu nào người dùng đã chọn
        if not matched:
            continue

        missing = get_missing_ingredients(recipe, ingredients)

        suggestions.append({
            "id": recipe["id"],
            "name": recipe["name"],
            "total_minutes": recipe["total_minutes"],
            "matched": matched,
            "missing": missing,
            "priority": get_recipe_priority(recipe, matched, missing),
            "score": get_recipe_score(matched),
        })

    # Mức ưu tiên nhỏ hơn đứng trước. Cùng mức thì điểm cao hơn đứng trước.
    suggestions.sort(key=lambda item: (item["priority"], -item["score"]))

    # Màn hình MVP hiển thị tối đa 5 món
    return suggestions[:5]

def get_recipe_by_id(recipe_id: str) -> Recipe | None:
    # Duyệt kho công thức và trả về ngay khi tìm thấy ID khớp
    for recipe in load_recipes():
        if recipe["id"] == recipe_id:
            return recipe

    # Đã duyệt hết danh sách mà không tìm thấy món
    return None