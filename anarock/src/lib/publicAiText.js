// Builds the only AI text that may leave the server. The AIAttributes column
// holds a raw model report with CRM notes and negotiation terms, so it is
// never published as it is. Only the "PROPERTY DESCRIPTION" section (or the
// "description" key of a JSON value) is kept, minus any sentence that
// mentions a private term. Anything else gives an empty string.
const SECTION = /PROPERTY DESCRIPTION\s*\*\*([\s\S]*?)(?=\*\*[A-Z][A-Z &/()-]{4,}\*\*|$)/;
const PRIVATE =
  /achievable|deposit|lock[\s-]?in|escalat|notice period|rent[\s-]?free|brokerage|negotiat|\bCRM\b|unverified|conflict/i;

export function publicAiText(raw) {
  const source = String(raw ?? "").trim();
  if (!source) return "";

  let text = "";
  try {
    const parsed = JSON.parse(source);
    text = typeof parsed?.description === "string" ? parsed.description : "";
  } catch {
    text = source.match(SECTION)?.[1] ?? "";
  }

  return text
    .replace(/\*+|`+|^#+\s*/gm, "")
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?])\s+/)
    .filter((sentence) => sentence && !PRIVATE.test(sentence))
    .join(" ")
    .slice(0, 2000);
}
