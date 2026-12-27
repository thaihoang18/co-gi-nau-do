import os
from services.recipe_services import load_recipes, recommend_recipes
from typing import TypedDict
import json
from pathlib import Path

from dotenv import dotenv_values
from google import genai

from schema.recipe import RecipeAdviceResponse

class RecipeCandidate(TypedDict):
    id: str
    name: str
    total_minutes: int
    uses_added_oil: bool | None
    ingredient_slugs: list[str]
    matched: list[str]
    missing: list[str]

def build_candidates(ingredients: list[str]) -> list[RecipeCandidate]: # type: ignore
    suggestions = recommend_recipes(ingredients) # type: ignore
    recipes_by_id = {recipe["id"]: recipe for recipe in load_recipes()}

    candidates: list[RecipeCandidate] = [] # type: ignore

    for suggestion in suggestions: # type: ignore
        recipe = recipes_by_id[suggestion["id"]]

        # Chỉ gửi thông tin cần cho câu hỏi chọn món
        candidates.append({ # type: ignore
            "id": recipe["id"],
            "name": recipe["name"],
            "total_minutes": recipe["total_minutes"],
            "uses_added_oil": recipe.get("uses_added_oil"),
            "ingredient_slugs": [item["slug"] for item in recipe["ingredients"]],
            "matched": suggestion["matched"],
            "missing": suggestion["missing"],
        })
    return candidates # type: ignore

def advise_recipes(question: str, candidates: list[RecipeCandidate]) -> RecipeAdviceResponse: # type: ignore
    config = dotenv_values(Path(__file__).resolve().parents[1] / ".env")
    api_key = (os.getenv("GEMINI_API_KEY") or config.get("GEMINI_API_KEY") or "").strip()
    if not api_key:
        raise RuntimeError("Chưa cấu hình GEMINI_API_KEY trong backend/.env")

    client = genai.Client(api_key=api_key)
    menu_json = json.dumps(candidates, ensure_ascii=False, indent=2)
    prompt = f"""
    Bạn là trợ lý chọn món cho ứng dụng Có Gì Nấu Đó.
    Chỉ chọn món trong danh sách bên dưới và giải thích ngắn gọn bằng tiếng Việt.
    Nếu không có món đáp ứng mọi điều kiện, hãy nói rõ lý do.
    Giá trị null nghĩa là chưa có thông tin.
    Nếu món còn thiếu nguyên liệu, hãy nêu tên nguyên liệu bằng tiếng Việt trong answer.
    Ví dụ: egg là trứng, pork là thịt lợn, beef là thịt bò.
    Giữ nguyên ID món trong selected_recipe_ids.
    Viết answer cho người đang chọn món, bằng tiếng Việt tự nhiên.
    Chỉ dùng tên trường, mã ID và giá trị true/false để xử lý dữ liệu nội bộ.
    Ví dụ lời tư vấn: “Nếu bạn muốn hạn chế dầu thêm vào khi nấu, có thể chọn thịt kho trứng. Bạn cần chuẩn bị thêm trứng.”
    Khi người dùng muốn ăn ít dầu mỡ, hãy giải thích lựa chọn dựa trên dữ liệu có sẵn.
    uses_added_oil cho biết công thức có dùng thêm dầu khi chế biến hay không.
    Chỉ so sánh lượng chất béo mỗi khẩu phần khi có số liệu fat_g.
    total_minutes là tổng thời gian chuẩn bị và chế biến.
    Chỉ đưa vào selected_recipe_ids những ID có trong danh sách được cung cấp.
    Khi người dùng nêu một nguyên liệu, kể cả câu ngắn như “có cà chua”, hãy hiểu là họ muốn tìm món dùng nguyên liệu đó. Đối chiếu tên tiếng Việt
    với ingredient_slugs của từng món, ví dụ cà chua tương ứng với tomato.
    Chỉ chọn món chứa nguyên liệu được yêu cầu. Nếu món còn thiếu nguyên liệu
    khác, vẫn có thể gợi ý và nói rõ cần thêm gì, trừ khi người dùng yêu cầu chỉ chọn món đã đủ nguyên liệu.
    Chỉ chọn món đứng đầu theo mặc định khi người dùng nói rõ món nào cũng được.
    Nếu không có món nào đáp ứng tất cả điều kiện, trả về danh sách ID rỗng và giải thích lý do trong answer.
    Nếu người dùng yêu cầu một số lượng món cụ thể, hãy chọn đủ số món đó khi có thể, mỗi ID chỉ xuất hiện một lần.
    Nếu số món phù hợp ít hơn yêu cầu, hãy chọn các món phù hợp hiện có và nói rõ còn thiếu bao nhiêu món.
    Chỉ nhận xét về độ khó, hương vị hoặc dinh dưỡng khi có dữ liệu tương ứng.

    Danh sách món:
    {menu_json}

    Câu hỏi của người dùng:
    {question}
    """

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt,
        config={
            "response_mime_type": "application/json",
            "response_json_schema": RecipeAdviceResponse.model_json_schema(),
        },
    )

    if not response.text:
        raise SystemExit("Gemini không trả về nội dung.")

    # Kiểm tra JSON và chuyển thành đối tượng Python
    advice = RecipeAdviceResponse.model_validate_json(response.text)

    # Kiểm tra các ID được chọn có thuộc danh sách đã gửi hay không
    allowed_ids = {item["id"] for item in candidates} # type: ignore
    invalid_ids = set(advice.selected_recipe_ids) - allowed_ids

    if invalid_ids:
        raise SystemExit(f"Gemini chọn ID ngoài danh sách: {invalid_ids}")

    print("Model:", response.model_version)
    if invalid_ids:
        raise RuntimeError(f"Gemini chọn ID ngoài danh sách: {invalid_ids}")

    return advice    