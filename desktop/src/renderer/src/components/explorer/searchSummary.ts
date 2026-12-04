import { formatInt, plural } from "../../lib/format";
import { FILES_SHOWN, TEXT_MAX, TEXT_MIN, type Mode } from "./types";
import type { TextGroup } from "./useExplorerSearch";

type SummaryInput = {
  mode: Mode;
  query: string;
  goto: number | null;
  active: string | null;
  onlyChanges: boolean;
  changeCount: number;
  hasIndex: boolean;
  indexError: string;
  fileTotal: number;
  textShort: boolean;
  textCurrent: boolean;
  textBusy: boolean;
  textGroups: TextGroup[];
  textResults: number;
};

function filesSummary(s: SummaryInput): string | null {
  if (s.goto !== null) return s.active ? "Переход к строке" : "Откройте файл, чтобы перейти к строке";
  if (!s.query) {
    if (!s.onlyChanges) return null;
    return `${s.changeCount} ${plural(s.changeCount, "изменённый файл", "изменённых файла", "изменённых файлов")}`;
  }
  if (!s.hasIndex && !s.onlyChanges) return s.indexError ? null : "Собираем список файлов…";
  const n = s.fileTotal;
  const shown = Math.min(n, FILES_SHOWN);
  return n > shown ? `Показаны ${shown} из ${formatInt(n)} — уточните запрос` : `${n} ${plural(n, "файл", "файла", "файлов")}`;
}

function textSummary(s: SummaryInput): string | null {
  if (s.textShort) return `Введите хотя бы ${TEXT_MIN} символа`;
  if (!s.textCurrent) return s.textBusy ? "Ищем…" : null;
  const files = s.textGroups.length;
  const count = s.textGroups.reduce((sum, [, matches]) => sum + matches.length, 0);
  const prefix = s.textResults >= TEXT_MAX ? "Первые " : "";
  return `${prefix}${count} ${plural(count, "совпадение", "совпадения", "совпадений")} в ${files} ${plural(files, "файле", "файлах", "файлах")}`;
}

export function searchSummary(s: SummaryInput): string | null {
  return s.mode === "files" ? filesSummary(s) : textSummary(s);
}
