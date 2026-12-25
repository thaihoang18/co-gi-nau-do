from fastapi import APIRouter
from schema.recipe import RecipeRequest, RecipeSuggestionResponse
from services.recipe_services import RecipeSuggestion, recommend_recipes
from fastapi import APIRouter, HTTPException
from schema.recipe import (
    RecipeRequest,
    RecipeSuggestionResponse,
    RecipeDetailResponse,
)
from services.recipe_services import (
    Recipe,
    RecipeSuggestion,
    recommend_recipes,
    get_recipe_by_id,
)

router = APIRouter(
    prefix="/recipes",
    tags=["Recipes"],
)


@router.post("/recommend", response_model=list[RecipeSuggestionResponse])
def suggest_recipes(request: RecipeRequest) -> list[RecipeSuggestion]:
    # Chuyển danh sách đã xác nhận cho bộ luật lọc và xếp hạng
    return recommend_recipes(request.ingredients)

@router.get("/{recipe_id}", response_model=RecipeDetailResponse)
def get_recipe_detail(recipe_id: str) -> Recipe:
    recipe = get_recipe_by_id(recipe_id)

    if recipe is None:
        raise HTTPException(
            status_code=404,
            detail="Không tìm thấy công thức món ăn.",
        )

    return recipe