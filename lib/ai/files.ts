/** Document attachments for deckva_ai `/agent/*` and `/analyze`. */

export type AgentFile = {
  name: string;
  text?: string;
  dataUrl?: string;
};

export const AGENT_FILE_MAX = 6;
export const AGENT_FILE_MAX_BYTES = 8 * 1024 * 1024;
export const AGENT_FILE_MAX_DATA_URL = 12_000_000;

const DOC_EXT = /\.(txt|csv|json|md|pdf|docx)$/i;
const DOC_MIME = new Set([
  "text/plain",
  "text/csv",
  "text/markdown",
  "application/json",
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export function isAgentDocumentFile(file: File): boolean {
  if (file.size <= 0 || file.size > AGENT_FILE_MAX_BYTES) return false;
  if (DOC_EXT.test(file.name)) return true;
  return DOC_MIME.has(file.type.toLowerCase());
}

export function clipAgentFiles(files: readonly AgentFile[]): AgentFile[] {
  const out: AgentFile[] = [];
  for (const file of files) {
    const name = file.name.trim().slice(0, 240) || "file";
    const text = file.text?.trim();
    const dataUrl = file.dataUrl?.trim();
    if (text) {
      out.push({ name, text: text.slice(0, 20_000) });
    } else if (dataUrl && dataUrl.length >= 32 && dataUrl.length <= AGENT_FILE_MAX_DATA_URL) {
      out.push({ name, dataUrl });
    }
    if (out.length >= AGENT_FILE_MAX) break;
  }
  return out;
}
