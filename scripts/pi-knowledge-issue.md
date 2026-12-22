# Support quantized (q8) local embeddings via a dtype env var

## Summary

`pi-knowledge` hardcodes the local embedding dtype to `fp32`, and there is no
way to switch to the smaller/faster quantized `model_quantized.onnx` without
editing the published `node_modules` files. The existing `quantized: true`
option is silently ignored by `@huggingface/transformers` v3, so the fp32 model
(~470 MB) is always downloaded and loaded.

## Where

`dist/src/model-worker.js`, `loadEmbeddingPipeline()`:

```js
const loaded = (await createPipeline("feature-extraction", "Xenova/multilingual-e5-small", {
    quantized: true,   // ignored by transformers v3
    dtype: "fp32",     // hardcoded
}));
```

## Problem

1. **No env var for the embedding dtype.** The reranker already exposes
   `PI_KNOWLEDGE_RERANKER_DTYPE` (`dist/src/search/reranker-config.js`), but
   there is no equivalent `PI_KNOWLEDGE_EMBEDDING_DTYPE`. The embedding dtype
   can only be changed by editing `model-worker.js` directly, which is lost on
   every `pi update` / reinstall.

2. **`quantized: true` no longer works with transformers v3.**
   `pi-knowledge@0.10.0` depends on `@huggingface/transformers@3.8.1`, where the
   `quantized` load option is ignored; the correct way is to pass
   `dtype: "q8"` (which then loads `onnx/model_quantized.onnx`).

3. **Bonus bug — the embedding signature ignores dtype.**
   `embeddingSignature()` in `dist/src/embedding/provider.js` does not include
   `dtype`. If a user switches fp32 → q8, the index signature stays identical
   even though q8 and fp32 vectors are different, so the stale index is not
   detected and `rebuild_kb` never fires. Search then returns invalid results.

## Proposed fix

- Add a `PI_KNOWLEDGE_EMBEDDING_DTYPE` env var (default `"fp32"` to preserve
  current behavior) and thread it through `localEmbeddingConfig()` in
  `dist/src/embedding/provider.js` and into the pipeline options in
  `dist/src/model-worker.js`.
- Include `dtype` in `embeddingSignature()` so a dtype change invalidates the
  existing index and triggers a rebuild.

## Environment

- `pi-knowledge`: 0.10.0
- `@huggingface/transformers`: 3.8.1
- Model: `Xenova/multilingual-e5-small`
- `onnx/model.onnx` (fp32): 470 268 533 bytes
- `onnx/model_quantized.onnx` (q8): 118 308 185 bytes

## Workaround (documented for now)

Until this is fixed, users can patch one line and re-download the q8 model:

```bash
sed -i 's/dtype: "fp32"/dtype: "q8"/' \
  "$HOME/.pi/agent/npm/node_modules/pi-knowledge/dist/src/model-worker.js"

curl -fL -C - -o \
  "$HOME/.pi/knowledge/models/Xenova/multilingual-e5-small/onnx/model_quantized.onnx" \
  "https://huggingface.co/Xenova/multilingual-e5-small/resolve/main/onnx/model_quantized.onnx"
```

…then rebuild the knowledge base.
