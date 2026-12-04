use std::convert::Infallible;

use axum::body::{Body, Bytes};
use axum::http::{StatusCode, header};
use axum::response::Response;
use futures::StreamExt;
use serde_json::{Value, json};
use tokio::sync::mpsc;

use crate::chat::RequestContext;
use crate::chat::billing;
use crate::chat::journal::{self, Outcome};
use crate::chat::usage::{Usage, generated_chars};
use crate::entities::request_log::{STATUS_CANCELLED, STATUS_OK, STATUS_UPSTREAM_ERROR};
use crate::state::AppState;

const CHANNEL_CAPACITY: usize = 64;
const DONE_MARKER: &str = "[DONE]";

struct StreamTotals {
    usage: Option<Usage>,
    out_chars: usize,
    status: &'static str,
    error: Option<String>,
}

pub fn stream_response(state: AppState, ctx: RequestContext, upstream: reqwest::Response) -> Response {
    let (tx, rx) = mpsc::channel::<Bytes>(CHANNEL_CAPACITY);
    tokio::spawn(async move {
        let totals = relay(upstream, &tx).await;
        finish(&state, &ctx, totals, &tx).await;
    });

    let body =
        futures::stream::unfold(rx, |mut rx| async move { rx.recv().await.map(|b| (Ok::<_, Infallible>(b), rx)) });
    Response::builder()
        .status(StatusCode::OK)
        .header(header::CONTENT_TYPE, "text/event-stream; charset=utf-8")
        .header(header::CACHE_CONTROL, "no-cache")
        .header("x-accel-buffering", "no")
        .body(Body::from_stream(body))
        .expect("ответ SSE")
}

async fn relay(upstream: reqwest::Response, tx: &mpsc::Sender<Bytes>) -> StreamTotals {
    let mut totals = StreamTotals { usage: None, out_chars: 0, status: STATUS_OK, error: None };
    let mut chunks = upstream.bytes_stream();
    let mut buf: Vec<u8> = Vec::new();

    while let Some(chunk) = chunks.next().await {
        let chunk = match chunk {
            Ok(c) => c,
            Err(e) => {
                totals.status = STATUS_UPSTREAM_ERROR;
                totals.error = Some(format!("обрыв потока провайдера: {e}"));
                return totals;
            }
        };
        buf.extend_from_slice(&chunk);
        while let Some(pos) = buf.iter().position(|&b| b == b'\n') {
            let line: Vec<u8> = buf.drain(..=pos).collect();
            if inspect_line(&line, &mut totals) == LineKind::Done {
                continue;
            }
            if tx.send(Bytes::from(line)).await.is_err() {
                totals.status = STATUS_CANCELLED;
                return totals;
            }
        }
    }
    totals
}

#[derive(PartialEq)]
enum LineKind {
    Done,
    Forward,
}

fn inspect_line(line: &[u8], totals: &mut StreamTotals) -> LineKind {
    let text = String::from_utf8_lossy(line);
    let Some(data) = text.trim_end_matches(['\r', '\n']).strip_prefix("data:").map(str::trim) else {
        return LineKind::Forward;
    };
    if data == DONE_MARKER {
        return LineKind::Done;
    }
    if let Ok(v) = serde_json::from_str::<Value>(data) {
        totals.out_chars += generated_chars(&v);
        if let Some(u) = Usage::from_json(&v) {
            totals.usage = Some(u);
        }
    }
    LineKind::Forward
}

async fn finish(state: &AppState, ctx: &RequestContext, totals: StreamTotals, tx: &mpsc::Sender<Bytes>) {
    let prepared = &ctx.prepared;
    let usage = totals.usage.unwrap_or_else(|| Usage::estimate(prepared.prompt_chars, totals.out_chars));
    let charge = billing::charge(state, ctx, usage).await;
    let outcome = Outcome { usage, charged: charge.charged, status: totals.status, error: totals.error.clone() };
    journal::write(state, ctx, outcome).await;

    if let Some(e) = totals.error {
        let payload = json!({ "error": { "code": "upstream_error", "message": format!("Ответ прерван: {e}") } });
        let _ = tx.send(sse_event("error", &payload)).await;
    }
    let summary = json!({
        "request_id": ctx.id,
        "model": prepared.model.id,
        "prompt_tokens": usage.prompt,
        "completion_tokens": usage.completion,
        "total_tokens": usage.total,
        "estimated": usage.estimated,
        "charged": charge.charged,
        "balance": charge.balance,
        "free": prepared.model.free,
    });
    let _ = tx.send(sse_event("stargem", &summary)).await;
    let _ = tx.send(Bytes::from(format!("data: {DONE_MARKER}\n\n"))).await;
}

fn sse_event(name: &str, payload: &Value) -> Bytes {
    Bytes::from(format!("event: {name}\ndata: {payload}\n\n"))
}
