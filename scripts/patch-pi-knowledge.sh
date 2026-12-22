#!/usr/bin/env bash
#
# patch-pi-knowledge.sh
# ----------------------
# Идемпотентный патч pi-knowledge@0.10.0: переключает dtype эмбеддинга
# между fp32 (по умолчанию) и q8 (квантованный).
#
# Контекст: pi-knowledge захардкоживает dtype: "fp32" в model-worker.js
# (опция `quantized: true` в transformers v3 игнорируется). Переменной
# окружения PI_KNOWLEDGE_EMBEDDING_DTYPE не существует — есть только
# PI_KNOWLEDGE_RERANKER_DTYPE (для ранкера). Поэтому переключение возможно
# только правкой одного файла.
#
# Использование:
#   ./scripts/patch-pi-knowledge.sh          # включить q8 (fp32 -> q8)
#   ./scripts/patch-pi-knowledge.sh --restore # откат на fp32 (q8 -> fp32)
#
# ВАЖНО:
#   * Патч живёт в node_modules и стирается при `pi update` / переустановке.
#     Запускайте этот скрипт после каждого обновления pi-knowledge.
#   * После смены dtype НЕОБХОДИМО пересоздать индекс (векторы q8 != fp32),
#     иначе поиск будет возвращать невалидные результаты.
#
set -euo pipefail

# --- Конфигурация -----------------------------------------------------------
PI_NPM_ROOT="${PI_NPM_ROOT:-$HOME/.pi/agent/npm}"
TARGET="${PI_NPM_ROOT}/node_modules/pi-knowledge/dist/src/model-worker.js"
MODEL_DIR="${HOME}/.pi/knowledge/models/Xenova/multilingual-e5-small/onnx"
Q8_URL="https://huggingface.co/Xenova/multilingual-e5-small/resolve/main/onnx/model_quantized.onnx"

MODE="q8"  # по умолчанию включаем квантование
if [[ "${1:-}" == "--restore" ]]; then
    MODE="fp32"
fi

# --- Проверка цели ----------------------------------------------------------
if [[ ! -f "$TARGET" ]]; then
    echo "❌ Не найден model-worker.js: $TARGET" >&2
    echo "   Убедитесь, что pi-knowledge установлен (pi install npm:pi-knowledge)." >&2
    exit 1
fi

CURRENT=""
if grep -q 'dtype: "fp32"' "$TARGET"; then
    CURRENT="fp32"
elif grep -q 'dtype: "q8"' "$TARGET"; then
    CURRENT="q8"
else
    echo "⚠️  Паттерн dtype не найден — файл, вероятно, уже изменён вручную." >&2
    echo "   Ожидался один из: dtype: \"fp32\" | dtype: \"q8\"" >&2
    exit 1
fi

if [[ "$CURRENT" == "$MODE" ]]; then
    echo "ℹ️  Уже установлен dtype: $MODE — ничего не меняю."
    exit 0
fi

# --- Применение патча -------------------------------------------------------
FROM='dtype: "fp32"'
TO='dtype: "q8"'
if [[ "$MODE" == "fp32" ]]; then
    FROM='dtype: "q8"'
    TO='dtype: "fp32"'
fi

sed -i.bak "s/$FROM/$TO/" "$TARGET"
echo "✅ Патч применён: $FROM → $TO"
echo "   Файл: $TARGET"

# --- Докачка модели (только при включении q8) -------------------------------
if [[ "$MODE" == "q8" ]]; then
    mkdir -p "$MODEL_DIR"
    if [[ -f "$MODEL_DIR/model_quantized.onnx" ]]; then
        echo "ℹ️  model_quantized.onnx уже есть — пропускаю загрузку."
    else
        echo "⬇️  Скачиваю model_quantized.onnx (~113 МБ)..."
        curl -fL --retry 3 -C - -o "$MODEL_DIR/model_quantized.onnx" "$Q8_URL"
        echo "✅ model_quantized.onnx загружен в $MODEL_DIR"
    fi
fi

echo ""
echo "⚠️  Не забудьте пересоздать индекс после смены dtype."
echo "    pi-knowledge сам предложит rebuild_kb (или выполните вручную)."
