from services.recipe_advice import advise_recipes, build_candidates
from fastapi import APIRouter
from schema.recipe import RecipeRequest, RecipeSuggestionResponse
from services.recipe_services import RecipeSuggestion, recommend_recipes
from fastapi import APIRouter, HTTPException
from schema.recipe import (
    RecipeRequest,
    RecipeSuggestionResponse,
    RecipeDetailResponse,
    RecipeAdviceRequest,
    RecipeAdviceResponse,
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

@router.post("/advise")
def get_recipe_advice(request: RecipeAdviceRequest) -> RecipeAdviceResponse:
    question = request.question.strip()
    if not question:
        raise HTTPException(status_code=422, detail="Bạn chưa nhập câu hỏi.")

    candidates = build_candidates(request.ingredients)
    visible_ids = set(request.recipe_ids)
    candidates = [item for item in candidates if item["id"] in visible_ids]

    if not candidates:
        raise HTTPException(
            status_code=422,
            detail="Không có món nào trong danh sách phù hợp với nguyên liệu đã chọn.",
        )

    try:
        return advise_recipes(question, candidates)
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

@router.get("/{recipe_id}", response_model=RecipeDetailResponse)
def get_recipe_detail(recipe_id: str) -> Recipe:
    recipe = get_recipe_by_id(recipe_id)

    if recipe is None:
        raise HTTPException(
            status_code=404,
            detail="Không tìm thấy công thức món ăn.",
        )

    return recipe