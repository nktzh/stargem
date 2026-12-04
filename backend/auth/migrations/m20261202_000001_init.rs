use sea_orm::Schema;
use sea_orm_migration::prelude::*;

use crate::entities::{login_request, refresh_session, user};

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        let schema = Schema::new(manager.get_database_backend());
        manager.create_table(schema.create_table_from_entity(user::Entity)).await?;
        manager.create_table(schema.create_table_from_entity(login_request::Entity)).await?;
        manager.create_table(schema.create_table_from_entity(refresh_session::Entity)).await?;
        for e in [
            schema.create_index_from_entity(login_request::Entity),
            schema.create_index_from_entity(refresh_session::Entity),
        ] {
            for idx in e {
                manager.create_index(idx).await?;
            }
        }
        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        for t in ["refresh_sessions", "login_requests", "users"] {
            manager.drop_table(Table::drop().table(Alias::new(t)).to_owned()).await?;
        }
        Ok(())
    }
}
