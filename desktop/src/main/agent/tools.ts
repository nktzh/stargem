function str(description: string) {
  return { type: "string", description };
}

function int(description: string) {
  return { type: "integer", description };
}

function fn(name: string, description: string, properties: Record<string, unknown>, required: string[]) {
  return { type: "function", function: { name, description, parameters: { type: "object", properties, required } } };
}

export const TOOLS = [
  fn("list_dir", "Список файлов и папок в каталоге проекта.", { path: str("Путь относительно корня, '' — корень") }, []),
  fn("find_files", "Найти файлы по части пути или имени (без учёта регистра).", { pattern: str("Часть пути, например 'agent' или '.tsx'") }, ["pattern"]),
  fn("read_file", "Прочитать текстовый файл.", { path: str("Путь относительно корня"), start_line: int("Первая строка, с 1"), end_line: int("Последняя строка") }, ["path"]),
  fn("search", "Поиск текста по файлам проекта (без учёта регистра).", { query: str("Искомая строка") }, ["query"]),
  fn("edit_file", "Заменить в файле ровно один фрагмент. Пользователь подтверждает правку.", { path: str("Путь"), old_string: str("Точный фрагмент из файла, уникальный"), new_string: str("Новый текст") }, ["path", "old_string", "new_string"]),
  fn("write_file", "Создать файл или полностью перезаписать его. Пользователь подтверждает.", { path: str("Путь"), content: str("Полное содержимое файла") }, ["path", "content"]),
  fn("run_command", "Выполнить команду оболочки в корне проекта (тесты, сборка, git). Пользователь подтверждает.", { command: str("Команда") }, ["command"]),
  fn(
    "update_plan",
    "Показать пользователю план задачи и отметить прогресс. Вызывай в начале многошаговой задачи и по мере выполнения шагов.",
    { items: { type: "array", items: { type: "object", properties: { title: str("Шаг"), status: { type: "string", enum: ["pending", "in_progress", "done"] } }, required: ["title", "status"] } } },
    ["items"],
  ),
];
