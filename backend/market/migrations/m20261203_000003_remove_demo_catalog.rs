use sea_orm::{ColumnTrait, EntityTrait, QueryFilter};
use sea_orm_migration::prelude::*;

use crate::demo::{LABS, MODELS};
use crate::entities::{balance, lab, model, operation};

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        let db = manager.get_connection();
        let ids: Vec<&str> = MODELS.iter().map(|m| m.id).collect();
        operation::Entity::delete_many().filter(operation::Column::ModelId.is_in(ids.clone())).exec(db).await?;
        balance::Entity::delete_many().filter(balance::Column::ModelId.is_in(ids.clone())).exec(db).await?;
        model::Entity::delete_many()
            .filter(model::Column::Id.is_in(ids))
            .filter(model::Column::AgentReady.eq(false))
            .exec(db)
            .await?;
        for (lab_id, _) in LABS {
            let used = model::Entity::find().filter(model::Column::LabId.eq(*lab_id)).one(db).await?.is_some();
            if !used {
                lab::Entity::delete_by_id((*lab_id).to_owned()).exec(db).await?;
            }
        }
        Ok(())
    }

    async fn down(&self, _manager: &SchemaManager) -> Result<(), DbErr> {
        Ok(())
    }
}
