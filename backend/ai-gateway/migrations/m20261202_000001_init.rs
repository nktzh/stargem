use sea_orm::Schema;
use sea_orm_migration::prelude::*;

use crate::entities::request_log;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        let schema = Schema::new(manager.get_database_backend());
        manager.create_table(schema.create_table_from_entity(request_log::Entity)).await?;
        for idx in schema.create_index_from_entity(request_log::Entity) {
            manager.create_index(idx).await?;
        }
        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager.drop_table(Table::drop().table(Alias::new("request_logs")).to_owned()).await
    }
}
