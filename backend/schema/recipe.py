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


class RecipeDetailResponse(BaseModel):
    id: str
    name: str
    category: str
    servings: int
    total_minutes: int
    ingredients: list[RecipeIngredientResponse]
    pantry_items: list[str]
    steps: list[str]