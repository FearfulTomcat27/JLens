// JSON 格式化与语法高亮工具

export function formatJsonWithHighlight(obj: unknown, indent = 0): string {
  const spaces = "  ".repeat(indent);

  if (obj === null) {
    return `<span class="json-null">null</span>`;
  }

  if (typeof obj === "boolean") {
    return `<span class="json-boolean">${obj}</span>`;
  }

  if (typeof obj === "number") {
    return `<span class="json-number">${obj}</span>`;
  }

  if (typeof obj === "string") {
    const escaped = obj
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
    return `<span class="json-string">"${escaped}"</span>`;
  }

  if (Array.isArray(obj)) {
    if (obj.length === 0) {
      return `<span class="json-bracket">[]</span>`;
    }
    const items = obj.map(
      (item) => `${spaces}  ${formatJsonWithHighlight(item, indent + 1)}`
    );
    return `<span class="json-bracket">[</span>\n${items.join('<span class="json-comma">,</span>\n')}\n${spaces}<span class="json-bracket">]</span>`;
  }

  if (typeof obj === "object") {
    const keys = Object.keys(obj as Record<string, unknown>);
    if (keys.length === 0) {
      return `<span class="json-bracket">{}</span>`;
    }
    const items = keys.map((key) => {
      const value = (obj as Record<string, unknown>)[key];
      return `${spaces}  <span class="json-key">"${key}"</span><span class="json-colon">:</span> ${formatJsonWithHighlight(value, indent + 1)}`;
    });
    return `<span class="json-bracket">{</span>\n${items.join('<span class="json-comma">,</span>\n')}\n${spaces}<span class="json-bracket">}</span>`;
  }

  return String(obj);
}
