fn escape(s: &str) -> String {
    s.replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;").replace('"', "&quot;")
}

fn page(title: &str, body: &str) -> String {
    format!(
        r#"<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} — Stargem</title>
<style>
  body {{ margin: 0; min-height: 100vh; display: grid; place-items: center; background: #090910; color: #E5E3ED;
         font: 15px/1.5 Inter, system-ui, sans-serif; padding: 16px; box-sizing: border-box; }}
  main {{ max-width: 420px; width: 100%; background: #14141F; border: 1px solid #514F6D; border-radius: 8px; padding: 24px; box-sizing: border-box; }}
  h1 {{ margin: 0 0 8px; font-size: 28px; font-weight: 400; text-transform: uppercase; letter-spacing: -0.01em; }}
  p {{ margin: 0; color: #AAA8BB; }}
  b {{ color: #E5E3ED; font-weight: 500; overflow-wrap: anywhere; }}
</style>
</head>
<body><main>{body}</main></body>
</html>"#
    )
}

pub fn approved(email: &str) -> String {
    page(
        "Вход подтверждён",
        &format!(
            "<h1>Вход подтверждён</h1><p>Вы вошли как <b>{}</b>. Вернитесь в приложение Stargem — оно уже открывает рабочее пространство. Эту вкладку можно закрыть.</p>",
            escape(email)
        ),
    )
}

pub fn failed(message: &str) -> String {
    page("Вход не выполнен", &format!("<h1>Вход не выполнен</h1><p>{}</p>", escape(message)))
}
