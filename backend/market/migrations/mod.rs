use sea_orm_migration::prelude::*;

mod m20261202_000001_init;
mod m20261202_000002_demo_catalog;
mod m20261203_000003_remove_demo_catalog;

pub struct Migrator;

#[async_trait::async_trait]
impl MigratorTrait for Migrator {
    fn migrations() -> Vec<Box<dyn MigrationTrait>> {
        vec![
            Box::new(m20261202_000001_init::Migration),
            Box::new(m20261202_000002_demo_catalog::Migration),
            Box::new(m20261203_000003_remove_demo_catalog::Migration),
        ]
    }
}
