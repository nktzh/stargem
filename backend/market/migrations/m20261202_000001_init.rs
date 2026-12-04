use sea_orm::Schema;
use sea_orm_migration::prelude::*;

use crate::entities::{account, balance, lab, model, operation};

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        let schema = Schema::new(manager.get_database_backend());
        manager.create_table(schema.create_table_from_entity(lab::Entity)).await?;
        manager.create_table(schema.create_table_from_entity(model::Entity)).await?;
        manager.create_table(schema.create_table_from_entity(account::Entity)).await?;
        manager.create_table(schema.create_table_from_entity(balance::Entity)).await?;
        manager.create_table(schema.create_table_from_entity(operation::Entity)).await?;
        for idx in schema
            .create_index_from_entity(model::Entity)
            .into_iter()
            .chain(schema.create_index_from_entity(operation::Entity))
        {
            manager.create_index(idx).await?;
        }
        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        for t in ["operations", "balances", "accounts", "models", "labs"] {
            manager.drop_table(Table::drop().table(Alias::new(t)).to_owned()).await?;
        }
        Ok(())
    }
}
