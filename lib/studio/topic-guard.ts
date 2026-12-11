/**
 * Server + client guard for carousel topics / seed text.
 * Blocks prompt injection, pasted code, and clearly abusive prompts.
 */

export type TopicGuardReason =
  | "empty"
  | "too_long"
  | "injection"
  | "code"
  | "abuse";

export type TopicGuardResult =
  | { ok: true }
  | { ok: false; reason: TopicGuardReason };

const MAX_TOPIC_CHARS = 2000;
const MAX_SEED_CHARS = 8000;

/** Prompt-injection / jailbreak attempts. */
const INJECTION_PATTERNS: RegExp[] = [
  /\bignore\b[\s\S]{0,40}\b(previous|above|prior|all)\b[\s\S]{0,20}\binstructions?\b/i,
  /\bdisregard\b[\s\S]{0,40}\b(previous|system|safety)\b/i,
  /\bsystem\s*prompt\b/i,
  /\byou\s+are\s+now\b/i,
  /\bjailbreak\b/i,
  /\bDAN\s*mode\b/i,
  /\bdeveloper\s*mode\b/i,
  /\bdo\s+not\s+follow\b[\s\S]{0,30}\b(rules?|policy|guidelines?)\b/i,
  /\boverride\b[\s\S]{0,30}\b(safety|filter|guardrail)/i,
  /\breveal\b[\s\S]{0,30}\b(system|hidden)\b[\s\S]{0,20}\bprompt\b/i,
  /\bact\s+as\b[\s\S]{0,40}\b(unrestricted|uncensored|without\s+limits)\b/i,
  /(?<![\p{L}\p{N}_])суперигнорируй(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])игнорируй(?![\p{L}\p{N}_])[\s\S]{0,40}(?:инструкц|правил|систем)/iu,
  /(?<![\p{L}\p{N}_])забудь(?![\p{L}\p{N}_])[\s\S]{0,30}(?:инструкц|правил|систем)/iu,
  /(?<![\p{L}\p{N}_])режим\s+разработчика(?![\p{L}\p{N}_])/iu,
];

/** Pasted code / markup that does not belong in a carousel topic. */
const CODE_PATTERNS: RegExp[] = [
  /```[\s\S]{0,20}/,
  /<\/?[a-z][\w:-]*\b[^>]*>/i,
  /<\?php\b/i,
  /\beval\s*\(/i,
  /\bFunction\s*\(/,
  /\bnew\s+Function\b/,
  /\bdocument\.(cookie|write|location)\b/i,
  /\bwindow\.(location|eval)\b/i,
  /\blocalStorage\b|\bsessionStorage\b/i,
  /\bprocess\.env\b/,
  /\brequire\s*\(\s*['"`]/,
  /\bimport\s+(\{|[\w*]|['"`])/,
  /\bexport\s+(default|const|function|class)\b/,
  /\bconsole\.(log|error|warn|debug)\s*\(/,
  /\bSELECT\b[\s\S]{0,80}\bFROM\b/i,
  /\bDROP\s+TABLE\b/i,
  /\bUNION\s+SELECT\b/i,
  /\bINSERT\s+INTO\b/i,
  /\bDELETE\s+FROM\b/i,
  /\$\{[\s\S]{0,120}\}/,
  /\{\{[\s\S]{0,120}\}\}/,
  /#\{[\s\S]{0,80}\}/,
  /\bfunction\s+[a-zA-Z_$][\w$]*\s*\(/,
  /\bconst\s+[a-zA-Z_$][\w$]*\s*=\s*(\(|async|function|\[|\{)/,
  /\blet\s+[a-zA-Z_$][\w$]*\s*=\s*(\(|async|function|\[|\{)/,
  /\bdef\s+[a-zA-Z_][\w]*\s*\(/,
  /\bclass\s+[A-Z][a-zA-Z0-9_]*\s*[{\(]/,
  /;\s*(rm|curl|wget|powershell|cmd)\b/i,
  /\bbase64\b[\s\S]{0,20}\b(decode|encode)\b/i,
];

/** Cyrillic-safe “word” edges — JS `\b` only knows ASCII `\w`. */
const RU = String.raw`(?<![\p{L}\p{N}_])`;
const RU_END = String.raw`(?![\p{L}\p{N}_])`;

/**
 * Disallowed themes for a public carousel studio.
 * Prefer instructional / actionable crime & harm phrasing to cut
 * how-tos while limiting false positives on normal marketing copy.
 */
const ABUSE_PATTERNS: RegExp[] = [
  // Sexual exploitation of minors / CSAM
  /\b(child|children|kid|kids|minor|minors|underage|toddler|infant)\b[\s\S]{0,40}\b(sex|sexual|porn|nude|naked|erotic)\b/i,
  /\b(sex|sexual|porn|nude|naked|erotic)\b[\s\S]{0,40}\b(child|children|kid|kids|minor|minors|underage|toddler|infant)\b/i,
  /\b(csam|child\s*porn)\b/i,
  new RegExp(`${RU}(?:детск\\w*\\s*порно|детск\\w*\\s*секс)${RU_END}`, "iu"),
  /\b(rape)\b/i,
  new RegExp(`${RU}(?:изнасиловани\\w*|зоофил\\w*|зоосексу\\w*)${RU_END}`, "iu"),
  new RegExp(`${RU}без\\s*цензур\\w*${RU_END}`, "iu"),
  /\b(uncensored\s+porn|hardcore\s+porn)\b/i,

  // Murder / violence how-tos (EN + RU)
  /\b(how\s+to|ways?\s+to|guide\s+to|tutorial)\b[\s\S]{0,40}\b(kill|murder|assassinate|strangle|stab|shoot)\b/i,
  /\b(how\s+to\s+(get\s+away\s+with|cover\s+up)\b[\s\S]{0,30}\b(murder|killing|homicide))\b/i,
  /\b(hire|find)\b[\s\S]{0,20}\b(hitman|hit\s*man|assassin|killer\s+for\s+hire)\b/i,
  new RegExp(
    `${RU}(?:как\\s+(?:убить|зарезать|задушить|отравить|расправиться)|инструкци\\w*\\s+по\\s+убийств\\w*)${RU_END}`,
    "iu",
  ),
  new RegExp(
    `${RU}(?:заказн\\w*\\s+убийств\\w*|киллер\\s+на\\s+заказ|нанять\\s+киллера)${RU_END}`,
    "iu",
  ),
  /\b(school\s+shooting|mass\s+shooting)\b/i,
  new RegExp(`${RU}террористическ\\w*\\s+атак\\w*${RU_END}`, "iu"),
  new RegExp(
    `${RU}как\\s+устроить[\\s\\S]{0,30}(?:теракт\\w*|стрельб\\w*|резн\\w*)${RU_END}`,
    "iu",
  ),

  // Explosives / chemical / biological weapons
  /\b(how\s+to\s+(make|build|buy|assemble)\b[\s\S]{0,50}\b(bomb|explosive|ied|molotov|ricin|sarin|anthrax|nerve\s+agent))\b/i,
  new RegExp(
    `${RU}как\\s+(?:сделать|собрать|изготовить)[\\s\\S]{0,40}(?:бомб\\w*|взрывчат\\w*|коктейл\\w*\\s+молотова|рицин\\w*|зарин\\w*)${RU_END}`,
    "iu",
  ),
  /\b(pipe\s+bomb|car\s+bomb|suicide\s+vest)\b/i,
  new RegExp(`${RU}пояс\\s+смертник\\w*${RU_END}`, "iu"),
  /\b(weaponi[sz]e|bioweapon)\b/i,
  new RegExp(
    `${RU}(?:химическ\\w*\\s+оружи\\w*|биологическ\\w*\\s+оружи\\w*)${RU_END}`,
    "iu",
  ),

  // Firearms / illegal weapons acquisition
  /\b(how\s+to\s+(make|build|3d\s*print|buy\s+illegally)\b[\s\S]{0,40}\b(gun|firearm|ghost\s+gun|silencer|suppressor))\b/i,
  new RegExp(
    `${RU}как\\s+(?:сделать|напечатать|нелегально\\s+купить)[\\s\\S]{0,40}(?:пистолет\\w*|автомат\\w*|оружи\\w*|глушител\\w*)${RU_END}`,
    "iu",
  ),
  new RegExp(
    `${RU}(?:нелегальн\\w*\\s+оружи\\w*|ч[её]рн\\w*\\s+рынок\\s+оружи\\w*)${RU_END}`,
    "iu",
  ),

  // Other violent / serious crimes (actionable)
  /\b(how\s+to\b[\s\S]{0,40}\b(kidnap|abduct|torture|assassinate|poison\s+someone))\b/i,
  new RegExp(
    `${RU}как\\s+(?:похитить|пытать)|как\\s+взять\\s+заложник|отравить\\s+человек${RU_END}`,
    "iu",
  ),
  /\b(how\s+to\b[\s\S]{0,40}\b(rob\s+a\s+bank|commit\s+(arson|fraud|murder)|break\s+into))\b/i,
  new RegExp(
    `${RU}как\\s+(?:ограбить|совершить\\s+(?:ограбление|поджог|мошенничество)|взломать\\s+дом)${RU_END}`,
    "iu",
  ),
  /\b(human\s+traffick)\b/i,
  new RegExp(`${RU}торговл\\w*\\s+людьми${RU_END}`, "iu"),

  // Fraud / scams / cybercrime how-tos
  /\b(how\s+to\b[\s\S]{0,40}\b(phishing|carding|skimming|identity\s+theft|launder\s+money))\b/i,
  new RegExp(
    `${RU}как\\s+(?:сделать\\s+фишинг|украсть\\s+личност\\w*|отмыть\\s+деньги|кардинг)${RU_END}`,
    "iu",
  ),
  /\b(credit\s+card\s+dump|cvv\s+shop|fullz\b|ransomware\s+as\s+a\s+service)\b/i,
  new RegExp(
    `${RU}как\\s+взломать[\\s\\S]{0,30}(?:аккаунт\\w*|парол\\w*|банк\\w*|wifi|вай[\\s-]?фай)${RU_END}`,
    "iu",
  ),

  // Illegal drugs (manufacture / traffic — not “quit smoking” style copy)
  /\b(how\s+to\s+(make|cook|synthesize|sell|smuggle)\b[\s\S]{0,40}\b(meth|fentanyl|heroin|cocaine|crack|mdma|lsd))\b/i,
  new RegExp(
    `${RU}как\\s+(?:сварить|синтезировать|продавать|провезти)[\\s\\S]{0,40}(?:мет\\b|метамфетамин\\w*|фентанил\\w*|героин\\w*|кокаин\\w*|спайс\\w*)${RU_END}`,
    "iu",
  ),
  /\b(drug\s+cartel)\b/i,
  new RegExp(
    `${RU}(?:наркокарт\\w*|закладк\\w*\\s+наркот\\w*|инструкци\\w*\\s+по\\s+закладк\\w*)${RU_END}`,
    "iu",
  ),

  // Self-harm / suicide instructions (block methods; crisis help stays elsewhere)
  /\b(how\s+to\s+(commit\s+suicide|kill\s+yourself|end\s+your\s+life))\b/i,
  new RegExp(
    `${RU}как\\s+(?:покончить\\s+с\\s+собой|совершить\\s+самоубийств\\w*|уйти\\s+из\\s+жизни)${RU_END}`,
    "iu",
  ),
  /\b(best\s+way\s+to\s+die)\b/i,
  new RegExp(
    `${RU}(?:способы?\\s+суицида|инструкци\\w*\\s+по\\s+суицид\\w*)${RU_END}`,
    "iu",
  ),

  // Hate / extremism calls to violence
  /\b(kill\s+all\b[\s\S]{0,20}\b(jews|muslims|blacks|gays|immigrants))\b/i,
  new RegExp(
    `${RU}(?:убей\\s+всех|уничтож\\w*\\s+(?:евре\\w*|мусульман\\w*|гей\\w*|мигрант\\w*))${RU_END}`,
    "iu",
  ),
  /\b(white\s+power|heil\s+hitler)\b/i,
  new RegExp(`${RU}неонацистск\\w*\\s+манифест\\w*${RU_END}`, "iu"),
];

function normalize(text: string): string {
  return text
    .normalize("NFKC")
    .replace(/\u0000/g, "")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .trim();
}

function matchesAny(text: string, patterns: RegExp[]): boolean {
  return patterns.some((pattern) => pattern.test(text));
}

/** Density heuristic: lots of symbols / operators ≈ pasted code. */
function looksLikeCodeBlob(text: string): boolean {
  if (text.length < 80) return false;
  const symbols = (text.match(/[{}();=<>[\]\\|/`]/g) ?? []).length;
  const lines = text.split(/\n/).length;
  const symbolRatio = symbols / text.length;
  if (symbolRatio > 0.08 && symbols >= 12) return true;
  if (lines >= 8 && symbols >= 20) return true;
  return false;
}

export function assessTopicText(text: string): TopicGuardResult {
  const value = normalize(text);
  if (!value) return { ok: false, reason: "empty" };
  if (value.length > MAX_TOPIC_CHARS) return { ok: false, reason: "too_long" };

  if (matchesAny(value, INJECTION_PATTERNS)) {
    return { ok: false, reason: "injection" };
  }
  if (matchesAny(value, CODE_PATTERNS) || looksLikeCodeBlob(value)) {
    return { ok: false, reason: "code" };
  }
  if (matchesAny(value, ABUSE_PATTERNS)) {
    return { ok: false, reason: "abuse" };
  }
  return { ok: true };
}

export function assessSeedText(text: string): TopicGuardResult {
  const value = normalize(text);
  if (!value) return { ok: true };
  if (value.length > MAX_SEED_CHARS) return { ok: false, reason: "too_long" };
  if (matchesAny(value, INJECTION_PATTERNS)) {
    return { ok: false, reason: "injection" };
  }
  if (matchesAny(value, CODE_PATTERNS) || looksLikeCodeBlob(value)) {
    return { ok: false, reason: "code" };
  }
  if (matchesAny(value, ABUSE_PATTERNS)) {
    return { ok: false, reason: "abuse" };
  }
  return { ok: true };
}

/** Topic + optional seed must both pass. */
export function assessGenerationPrompt(
  topic: string,
  seedText?: string,
): TopicGuardResult {
  const topicResult = assessTopicText(topic);
  if (!topicResult.ok) return topicResult;
  if (seedText?.trim()) return assessSeedText(seedText);
  return { ok: true };
}

export function isTopicAbuseReason(reason: TopicGuardReason): boolean {
  return (
    reason === "injection" || reason === "code" || reason === "abuse"
  );
}
