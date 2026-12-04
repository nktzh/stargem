use chrono::Utc;
use sea_orm::sea_query::OnConflict;
use sea_orm::{
    ActiveModelTrait, ActiveValue::Set, ColumnTrait, ConnectionTrait, DatabaseConnection, DatabaseTransaction,
    EntityTrait, IntoActiveModel, QueryFilter, QuerySelect, TransactionTrait,
};
use stargem_common::{ApiResult, OrInternal};
use uuid::Uuid;

use crate::entities::{account, balance, model, operation};
use crate::services::pricing::cost_rub;

pub struct Entry<'a> {
    pub user_id: Uuid,
    pub model_id: &'a str,
    pub kind: &'a str,
    pub title: &'a str,
    pub tokens: i64,
    pub amount_rub: i64,
    pub external_id: Option<String>,
}

pub struct Debit {
    pub charged: i64,
    pub balance: i64,
    pub duplicate: bool,
}

pub async fn ensure_account(db: &DatabaseConnection, user_id: Uuid, welcome_bonus: i64) -> ApiResult<()> {
    if account::Entity::find_by_id(user_id).one(db).await.or_internal()?.is_some() {
        return Ok(());
    }
    let txn = db.begin().await.or_internal()?;
    let inserted = account::Entity::insert(account::ActiveModel { user_id: Set(user_id), created_at: Set(Utc::now()) })
        .on_conflict(OnConflict::column(account::Column::UserId).do_nothing().to_owned())
        .exec_without_returning(&txn)
        .await
        .or_internal()?;
    if inserted == 0 {
        return Ok(());
    }
    if welcome_bonus > 0 {
        grant_welcome_bonus(&txn, user_id, welcome_bonus).await?;
    }
    txn.commit().await.or_internal()?;
    tracing::info!(%user_id, "открыт счёт в маркете");
    Ok(())
}

async fn grant_welcome_bonus(txn: &DatabaseTransaction, user_id: Uuid, tokens: i64) -> ApiResult<()> {
    let paid_agent_models = model::Entity::find()
        .filter(model::Column::AgentReady.eq(true))
        .filter(model::Column::IsFree.eq(false))
        .all(txn)
        .await
        .or_internal()?;
    for model in paid_agent_models {
        let title = format!("Приветственный бонус · {}", model.name);
        let entry = Entry {
            user_id,
            model_id: &model.id,
            kind: operation::BONUS,
            title: &title,
            tokens,
            amount_rub: 0,
            external_id: None,
        };
        credit(txn, entry).await?;
    }
    Ok(())
}

pub async fn balance_of<C: ConnectionTrait>(db: &C, user_id: Uuid, model_id: &str) -> ApiResult<i64> {
    let row = balance::Entity::find_by_id((user_id, model_id.to_owned())).one(db).await.or_internal()?;
    Ok(row.map_or(0, |b| b.tokens))
}

async fn locked_balance(txn: &DatabaseTransaction, user_id: Uuid, model_id: &str) -> ApiResult<Option<balance::Model>> {
    balance::Entity::find_by_id((user_id, model_id.to_owned())).lock_exclusive().one(txn).await.or_internal()
}

async fn set_balance(txn: &DatabaseTransaction, current: balance::Model, tokens: i64) -> ApiResult<()> {
    let mut active = current.into_active_model();
    active.tokens = Set(tokens);
    active.updated_at = Set(Utc::now());
    active.update(txn).await.or_internal()?;
    Ok(())
}

pub async fn credit(txn: &DatabaseTransaction, entry: Entry<'_>) -> ApiResult<i64> {
    let new_balance = match locked_balance(txn, entry.user_id, entry.model_id).await? {
        Some(current) => {
            let total = current.tokens + entry.tokens;
            set_balance(txn, current, total).await?;
            total
        }
        None => {
            balance::ActiveModel {
                user_id: Set(entry.user_id),
                model_id: Set(entry.model_id.to_owned()),
                tokens: Set(entry.tokens),
                updated_at: Set(Utc::now()),
            }
            .insert(txn)
            .await
            .or_internal()?;
            entry.tokens
        }
    };
    record(txn, entry).await?;
    Ok(new_balance)
}

pub async fn debit(
    db: &DatabaseConnection,
    user_id: Uuid,
    model: &model::Model,
    tokens: i64,
    title: &str,
    external_id: &str,
) -> ApiResult<Debit> {
    let txn = db.begin().await.or_internal()?;
    let already_charged = operation::Entity::find()
        .filter(operation::Column::ExternalId.eq(external_id))
        .one(&txn)
        .await
        .or_internal()?
        .is_some();
    let current = locked_balance(&txn, user_id, &model.id).await?;
    let available = current.as_ref().map_or(0, |b| b.tokens);
    if already_charged {
        return Ok(Debit { charged: 0, balance: available, duplicate: true });
    }

    let charged = tokens.clamp(0, available);
    if let Some(current) = current {
        set_balance(&txn, current, available - charged).await?;
    }
    let entry = Entry {
        user_id,
        model_id: &model.id,
        kind: operation::SPEND,
        title,
        tokens: -charged,
        amount_rub: cost_rub(charged, model.price_rub_per_million),
        external_id: Some(external_id.to_owned()),
    };
    record(&txn, entry).await?;
    txn.commit().await.or_internal()?;
    Ok(Debit { charged, balance: available - charged, duplicate: false })
}

async fn record<C: ConnectionTrait>(db: &C, entry: Entry<'_>) -> ApiResult<()> {
    operation::ActiveModel {
        id: Set(Uuid::new_v4()),
        user_id: Set(entry.user_id),
        kind: Set(entry.kind.to_owned()),
        model_id: Set(entry.model_id.to_owned()),
        title: Set(entry.title.to_owned()),
        tokens: Set(entry.tokens),
        amount_rub: Set(entry.amount_rub),
        external_id: Set(entry.external_id),
        created_at: Set(Utc::now()),
    }
    .insert(db)
    .await
    .or_internal()?;
    Ok(())
}
