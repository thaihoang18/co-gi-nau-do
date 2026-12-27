from pydantic import BaseModel, Field


class RecipeRequest(BaseModel):
    # Người dùng cần chọn ít nhất một nguyên liệu
    ingredients: list[str] = Field(min_length=1)


class RecipeSuggestionResponse(BaseModel):
    id: str
    name: str
    total_minutes: int
    matched: list[str]
    missing: list[str]
    priority: int
    score: int

class RecipeIngredientResponse(BaseModel):
    slug: str
    role: str
    required: bool
    amount: float
    unit: str

class NutritionPerServingResponse(BaseModel):
    calories_kcal: float | None = Field(default=None, ge=0)
    protein_g: float | None = Field(default=None, ge=0)
    fat_g: float | None = Field(default=None, ge=0)
    carbs_g: float | None = Field(default=None, ge=0)
    source: str | None = None

class RecipeDetailResponse(BaseModel):
    id: str
    name: str
    category: str
    servings: int
    total_minutes: int
    description: str | None = None
    method: str | None = None
    prep_minutes: int | None = Field(default=None, ge=0)
    marinate_minutes: int | None = Field(default=None, ge=0)
    cook_minutes: int | None = Field(default=None, ge=0)
    uses_added_oil: bool | None = None
    nutrition_per_serving: NutritionPerServingResponse | None = None
    ingredients: list[RecipeIngredientResponse]
    pantry_items: list[str]
    steps: list[str]

class RecipeAdviceRequest(BaseModel):
    # Câu hỏi người dùng nhập trên màn hình đề xuất
    question: str = Field(min_length=1, max_length=500)

    # Nguyên liệu đã xác nhận và các món đang hiển thị
    ingredients: list[str] = Field(min_length=1)
    recipe_ids: list[str] = Field(min_length=1)


class RecipeAdviceResponse(BaseModel):
    # App dùng ID để làm nổi bật đúng thẻ món được gợi ý
    selected_recipe_ids: list[str]
    answer: str