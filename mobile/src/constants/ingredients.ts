export const INGREDIENT_NAMES: Record<string, string> = {
    // Nhóm đạm
    beef: "Thịt bò",
    chicken: "Thịt gà",
    pork: "Thịt lợn",
    tofu: "Đậu phụ",
    egg: "Trứng",

    // Nhóm rau củ
    tomato: "Cà chua",
    carrot: "Cà rốt",
    cabbage: "Bắp cải",
    potato: "Khoai tây",

    // Nhóm tạo hương vị
    onion: "Hành tây",
    garlic: "Tỏi",
    ginger: "Gừng",
    scallion: "Hành lá",
    chilli_pepper: "Ớt",
    lime: "Chanh",
    lemongrass: "Sả",
};

export function getIngredientName(label: string): string {
    const normalizedLabel = label.trim().toLowerCase();
    return INGREDIENT_NAMES[normalizedLabel] ?? label;
}

// Các nguyên liệu được giả định có sẵn khi tìm món ăn.
export const DEFAULT_INGREDIENTS = [
    "onion",
    "garlic",
    "ginger",
    "scallion",
    "chilli_pepper",
    "lime",
    "lemongrass",
];

export const SELECTABLE_INGREDIENTS = Object.entries(INGREDIENT_NAMES)
    .filter(([label]) => !DEFAULT_INGREDIENTS.includes(label));
