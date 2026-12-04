use sea_orm::{ActiveValue::Set, EntityTrait};
use sea_orm_migration::prelude::*;

use crate::demo::{LABS, MODELS};
use crate::entities::{lab, model};

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        let db = manager.get_connection();
        lab::Entity::insert_many(LABS.iter().enumerate().map(|(i, (id, name))| lab::ActiveModel {
            id: Set((*id).to_owned()),
            name: Set((*name).to_owned()),
            sort: Set(i as i32 + 10),
        }))
        .exec(db)
        .await?;
        let now = chrono::Utc::now();
        model::Entity::insert_many(MODELS.iter().enumerate().map(|(i, m)| model::ActiveModel {
            id: Set(m.id.to_owned()),
            name: Set(m.name.to_owned()),
            lab_id: Set(m.lab.to_owned()),
            purpose: Set(m.purpose.to_owned()),
            context_label: Set(m.context_label.to_owned()),
            context_tokens: Set(m.context_tokens),
            price_rub_per_million: Set(m.price),
            is_free: Set(false),
            agent_ready: Set(false),
            sort: Set(i as i32 + 100),
            updated_at: Set(now),
        }))
        .exec(db)
        .await?;
        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        let db = manager.get_connection();
        model::Entity::delete_many().exec(db).await?;
        lab::Entity::delete_many().exec(db).await?;
        Ok(())
    }
}
