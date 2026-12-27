import json

from services.recipe_advice import advise_recipes, build_candidates # type: ignore

ingredients = ["beef", "cabbage"]
candidates = build_candidates(ingredients) # type: ignore

print(json.dumps(candidates, ensure_ascii=False, indent=2))

if not candidates:
    raise SystemExit("Không có món phù hợp để tư vấn.")

question = input("Bạn muốn ăn thế nào? ").strip()
if not question:
    raise SystemExit("Bạn chưa nhập câu hỏi.")

try:
    advice = advise_recipes(question, candidates) # type: ignore
except RuntimeError as exc:
    raise SystemExit(str(exc)) from exc

print("ID món được chọn:", advice.selected_recipe_ids)
print("Lời tư vấn:", advice.answer)