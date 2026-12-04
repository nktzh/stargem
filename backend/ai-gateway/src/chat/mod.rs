pub mod billing;
pub mod journal;
pub mod prepare;
pub mod stream;
pub mod upstream;
pub mod usage;

use std::time::Instant;

use uuid::Uuid;

use crate::caller::Caller;
use prepare::Prepared;

pub use upstream::is_transient;
pub use usage::{Usage, generated_chars};

pub struct RequestContext {
    pub id: Uuid,
    pub started: Instant,
    pub caller: Caller,
    pub prepared: Prepared,
}
