use std::sync::Arc;

pub type LinkSender = Arc<dyn Fn(&str, &str) + Send + Sync>;

pub fn console_link_sender(ttl_minutes: i64) -> LinkSender {
    Arc::new(move |email: &str, link: &str| {
        println!("\n================ MAGIC LINK ================");
        println!("Почта: {email}");
        println!("Ссылка для входа (действует {ttl_minutes} мин):");
        println!("{link}");
        println!("============================================\n");
    })
}
