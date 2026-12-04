use serde_json::Value;

const CHARS_PER_TOKEN: i64 = 4;

#[derive(Debug, Default, Clone, Copy, PartialEq)]
pub struct Usage {
    pub prompt: i64,
    pub completion: i64,
    pub total: i64,
    pub estimated: bool,
}

impl Usage {
    pub fn from_json(v: &Value) -> Option<Self> {
        let u = v.get("usage").filter(|u| !u.is_null())?;
        let prompt = u.get("prompt_tokens").and_then(Value::as_i64).unwrap_or(0);
        let completion = u.get("completion_tokens").and_then(Value::as_i64).unwrap_or(0);
        let total = u.get("total_tokens").and_then(Value::as_i64).unwrap_or(prompt + completion);
        Some(Self { prompt, completion, total, estimated: false })
    }

    pub fn estimate(prompt_chars: usize, completion_chars: usize) -> Self {
        let prompt = chars_to_tokens(prompt_chars);
        let completion = chars_to_tokens(completion_chars);
        Self { prompt, completion, total: prompt + completion, estimated: true }
    }
}

fn chars_to_tokens(chars: usize) -> i64 {
    (chars as i64 + CHARS_PER_TOKEN - 1) / CHARS_PER_TOKEN
}

fn str_len(v: Option<&Value>) -> usize {
    v.and_then(Value::as_str).map_or(0, str::len)
}

pub fn generated_chars(v: &Value) -> usize {
    let Some(choices) = v.get("choices").and_then(Value::as_array) else {
        return 0;
    };
    choices
        .iter()
        .flat_map(|c| ["delta", "message"].into_iter().filter_map(move |key| c.get(key)))
        .map(|part| {
            let calls = part.get("tool_calls").and_then(Value::as_array).map_or(0, |calls| {
                calls
                    .iter()
                    .map(|call| str_len(call.pointer("/function/arguments")) + str_len(call.pointer("/function/name")))
                    .sum()
            });
            str_len(part.get("content")) + str_len(part.get("reasoning_content")) + calls
        })
        .sum()
}
