use axum::Json;
use axum::extract::State;

use crate::dto::ModelView;
use crate::state::AppState;

pub async fn list(State(state): State<AppState>) -> Json<Vec<ModelView>> {
    let registry = &state.registry;
    Json(
        registry
            .models
            .iter()
            .map(|m| ModelView {
                id: m.id.clone(),
                name: m.name.clone(),
                provider: registry.provider_for(m).config.name.clone(),
                lab: m.lab_name.clone(),
                purpose: m.purpose.clone(),
                context_tokens: m.context_tokens,
                context_label: m.context_label(),
                price_rub_per_million: m.price_rub_per_million,
                free: m.free,
                tools: m.tools,
                available: registry.is_available(m),
            })
            .collect(),
    )
}
