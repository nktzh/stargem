pub mod config;
pub mod dto;
pub mod email;
pub mod entities;
pub mod errors;
mod handlers;
pub mod link_sender;
mod pages;
mod routes;
mod services;
pub mod state;

#[path = "../migrations/mod.rs"]
pub mod migrations;

pub use config::Config;
pub use email::{default_display_name, normalize_email};
pub use link_sender::{LinkSender, console_link_sender};
pub use routes::router;
pub use state::{AppState, connect};
