use sea_orm::{Database, DatabaseConnection};
use sea_orm_migration::MigratorTrait;

pub async fn connect<M: MigratorTrait>(service: &str, database_url: &str) -> DatabaseConnection {
    let db = Database::connect(database_url).await.unwrap_or_else(|e| panic!("{service}: нет подключения к БД: {e}"));
    M::up(&db, None).await.unwrap_or_else(|e| panic!("{service}: миграции не применились: {e}"));
    db
}
