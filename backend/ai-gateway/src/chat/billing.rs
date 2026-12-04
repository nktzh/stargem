use crate::chat::RequestContext;
use crate::chat::usage::Usage;
use crate::market_client::Charge;
use crate::state::AppState;

pub async fn charge(state: &AppState, ctx: &RequestContext, usage: Usage) -> Charge {
    let model = &ctx.prepared.model;
    let Some(user) = ctx.caller.user().filter(|_| !model.free && usage.total > 0) else {
        return Charge::default();
    };
    match state.market.charge(user.id, model, usage.total, ctx.id).await {
        Ok(charge) => charge,
        Err(e) => {
            tracing::error!(request_id = %ctx.id, error = %e, "не удалось списать токены");
            Charge::default()
        }
    }
}
