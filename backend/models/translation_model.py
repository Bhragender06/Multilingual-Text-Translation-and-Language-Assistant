from functools import lru_cache
from transformers import MarianMTModel, MarianTokenizer

# Special MarianMT hub naming mappings for supported languages
MARIAN_CODE_MAP = {
    "zh": "zh",
    "ja": "jap",
}


def _to_marian_code(lang: str) -> str:
    return MARIAN_CODE_MAP.get(lang, lang)


def resolve_model_name(source_lang: str, target_lang: str) -> str:
    src = _to_marian_code(source_lang)
    tgt = _to_marian_code(target_lang)
    return f"Helsinki-NLP/opus-mt-{src}-{tgt}"


@lru_cache(maxsize=8)
def load_marian_model(model_name: str):
    """Load and cache MarianMT tokenizer and model for a language pair."""
    tokenizer = MarianTokenizer.from_pretrained(model_name)
    model = MarianMTModel.from_pretrained(model_name)
    return tokenizer, model


def run_marian_inference(text: str, source_lang: str, target_lang: str) -> tuple[str, str]:
    """Translate text with direct MarianMT pair or English-pivoted fallback."""
    if source_lang == target_lang:
        return text, "identity"

    direct_model = resolve_model_name(source_lang, target_lang)
    try:
        tokenizer, model = load_marian_model(direct_model)
        encoded = tokenizer([text], return_tensors="pt", padding=True, truncation=True, max_length=512)
        generated = model.generate(**encoded, max_new_tokens=512)
        translated = tokenizer.batch_decode(generated, skip_special_tokens=True)[0]
        return translated, direct_model
    except Exception:
        if source_lang != "en" and target_lang != "en":
            pivot_text, m1 = run_marian_inference(text, source_lang, "en")
            final_text, m2 = run_marian_inference(pivot_text, "en", target_lang)
            return final_text, f"{m1} -> {m2}"
        raise
