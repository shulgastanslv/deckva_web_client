"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  addMcpServer,
  callMcpServerTool,
  createMcpToken,
  getMcpOverview,
  refreshMcpServer,
  removeMcpServer,
  revokeMcpToken,
  setMcpServerEnabled,
  type McpServerListItem,
  type McpTokenListItem,
} from "@/actions/mcp";
import { MoreIcon } from "@/components/icons/more";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  gammaMainPad,
  gammaMobileTitle,
} from "@/components/studio/ui/gamma-page-shell";
import { cn } from "@/lib/utils";

const CLIENTS = ["claude", "chatgpt", "cursor", "codex", "v0", "other"] as const;
type McpClientId = (typeof CLIENTS)[number];

const TOKEN_PLACEHOLDER = "YOUR_DECKVA_TOKEN";

function clientConfig(client: McpClientId, endpoint: string, token: string) {
  const url = endpoint || "https://deckva.by/api/mcp";
  const bearer = `Bearer ${token}`;

  if (client === "codex") {
    return `[mcp_servers.deckva]
url = "${url}"
bearer_token_env_var = "DECKVA_MCP_TOKEN"`;
  }

  if (client === "claude") {
    return `{
  "url": "${url}",
  "headers": {
    "Authorization": "${bearer}"
  }
}`;
  }

  if (client === "chatgpt") {
    return `{
  "type": "mcp",
  "server_label": "deckva",
  "server_url": "${url}",
  "headers": {
    "Authorization": "${bearer}"
  }
}`;
  }

  if (client === "v0") {
    return `{
  "name": "deckva",
  "url": "${url}",
  "auth": "bearer",
  "token": "${token}"
}`;
  }

  if (client === "other") {
    return `POST ${url}
Authorization: ${bearer}
Content-Type: application/json
Accept: application/json, text/event-stream`;
  }

  return `{
  "mcpServers": {
    "deckva": {
      "url": "${url}",
      "headers": {
        "Authorization": "${bearer}"
      }
    }
  }
}`;
}

function ClientMark({ id }: { id: McpClientId }) {
  if (id === "other") {
    return <MoreIcon className="size-5 stroke-[1.5]" />;
  }

  const paths: Record<Exclude<McpClientId, "other">, ReactNode> = {
    claude: (
      <path
        d="M12 3.5 13.2 9l5.3-1.8-3.4 4.4 4.4 3.4-5.3-1.8L12 20.5 10.8 13.2 5.5 15l3.4-4.4L4.5 7.2 9.8 9 12 3.5Z"
        fill="currentColor"
      />
    ),
    chatgpt: (
      <path
        d="M12 4.2c1.4-1.6 4-.9 4.4 1.2 2.1.2 3.4 2.5 2.4 4.3 1.4 1.5.8 4.1-1.2 4.7-.2 2.1-2.6 3.3-4.4 2.2-1.5 1.4-4.1.8-4.7-1.2-2.1-.2-3.3-2.6-2.2-4.4C4.9 9.5 5.5 6.9 7.6 6.3 7.8 4.2 10.2 3 12 4.2Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    ),
    cursor: (
      <path
        d="M7 5.5 17.5 12 12.2 13.4 10.4 18.5 7 5.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    ),
    codex: (
      <path
        d="M12 4.5 18.5 8v8L12 19.5 5.5 16V8L12 4.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    ),
    v0: (
      <path
        d="M6 7.5h3.2L12 15l2.8-7.5H18L13.4 18h-2.8L6 7.5Z"
        fill="currentColor"
      />
    ),
  };

  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      {paths[id]}
    </svg>
  );
}

function SetupStep({
  index,
  title,
  body,
  last,
  children,
}: {
  index: number;
  title: string;
  body?: string;
  last?: boolean;
  children?: ReactNode;
}) {
  return (
    <li className="relative flex gap-3.5 pb-8 last:pb-0">
      {last ? null : (
        <span
          aria-hidden
          className="absolute top-8 bottom-0 left-[13px] w-px bg-border/70"
        />
      )}
      <span className="relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-[12px] font-normal text-foreground">
        {index}
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <h2 className="text-[15px] font-normal text-foreground">{title}</h2>
        {body ? (
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
            {body}
          </p>
        ) : null}
        {children ? <div className="mt-3">{children}</div> : null}
      </div>
    </li>
  );
}

export function StudioMcpPage() {
  const t = useTranslations("studio.mcp");
  const [endpoint, setEndpoint] = useState("");
  const [tokens, setTokens] = useState<McpTokenListItem[]>([]);
  const [servers, setServers] = useState<McpServerListItem[]>([]);
  const [freshToken, setFreshToken] = useState<string | null>(null);
  const [tokenName, setTokenName] = useState("Cursor");
  const [client, setClient] = useState<McpClientId>("cursor");
  const [copied, setCopied] = useState(false);
  const [serverName, setServerName] = useState("");
  const [serverUrl, setServerUrl] = useState("");
  const [serverAuth, setServerAuth] = useState("");
  const [busy, setBusy] = useState(false);
  const [callServerId, setCallServerId] = useState("");
  const [callTool, setCallTool] = useState("");
  const [callArgs, setCallArgs] = useState('{\n  "query": ""\n}');
  const [callResult, setCallResult] = useState("");

  const reload = async () => {
    const result = await getMcpOverview();
    if (result.success === false) {
      toast.error(result.error);
      return;
    }
    setEndpoint(result.endpoint);
    setTokens(result.tokens);
    setServers(result.servers);
    if (!callServerId && result.servers[0]) {
      setCallServerId(result.servers[0].id);
      setCallTool(result.servers[0].catalog?.tools[0]?.name ?? "");
    }
  };

  useEffect(() => {
    void reload();
    // Load once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selected = servers.find((row) => row.id === callServerId) ?? null;
  const tokenValue = freshToken ?? TOKEN_PLACEHOLDER;
  const config = clientConfig(client, endpoint, tokenValue);

  const copyConfig = async () => {
    try {
      await navigator.clipboard.writeText(config);
      setCopied(true);
      toast.success(t("copied"));
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error(t("copy"));
    }
  };

  return (
    <div className={cn(gammaMainPad, "mx-auto w-full max-w-3xl")}>
      <div>
        <h1 className={cn(gammaMobileTitle, "md:text-[28px]")}>{t("title")}</h1>
        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
          {t("lead")}
        </p>
        <Link
          href="/help/mcp"
          className="mt-3 inline-flex text-[13px] text-foreground underline-offset-2 hover:underline"
        >
          {t("docs")}
        </Link>
      </div>

      <ol className="mt-2">
        <SetupStep index={1} title={t("step1Title")} body={t("step1Body")}>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              value={tokenName}
              onChange={(event) => setTokenName(event.target.value)}
              placeholder={t("tokenName")}
              aria-label={t("tokenName")}
            />
            <Button
              type="button"
              disabled={busy}
              onClick={() => {
                setBusy(true);
                void createMcpToken({ name: tokenName.trim() || "MCP" })
                  .then((result) => {
                    if (result.success === false) {
                      toast.error(result.error);
                      return;
                    }
                    setFreshToken(result.token);
                    return reload();
                  })
                  .finally(() => setBusy(false));
              }}
            >
              {t("createToken")}
            </Button>
          </div>
          {freshToken ? (
            <p className="mt-3 break-all rounded-md bg-muted/40 px-3 py-2 text-[13px]">
              {freshToken}
            </p>
          ) : null}
          {freshToken ? (
            <p className="mt-2 text-[12px] text-muted-foreground">{t("tokenOnce")}</p>
          ) : tokens.length === 0 ? (
            <p className="mt-2 text-[12px] text-muted-foreground">{t("needToken")}</p>
          ) : null}
          <ul className="mt-3 space-y-2">
            {tokens.map((token) => (
              <li
                key={token.id}
                className="flex items-center justify-between gap-3 text-[13px]"
              >
                <span className="min-w-0 truncate text-foreground">
                  {token.name} · {token.prefix}…
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    void revokeMcpToken(token.id).then((result) => {
                      if (result.success === false) toast.error(result.error);
                      else void reload();
                    });
                  }}
                >
                  {t("revoke")}
                </Button>
              </li>
            ))}
          </ul>
        </SetupStep>

        <SetupStep index={2} title={t("step2Title")} body={t("step2Body")}>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {CLIENTS.map((id) => {
              const active = client === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setClient(id)}
                  className={cn(
                    "flex min-h-[5.5rem] flex-col items-center justify-center gap-2 rounded-md px-3 py-3 text-[13px] font-normal transition-colors",
                    active
                      ? "bg-muted/70 text-foreground"
                      : "bg-muted/30 text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                  )}
                >
                  <ClientMark id={id} />
                  {t(`clients.${id}`)}
                </button>
              );
            })}
          </div>
        </SetupStep>

        <SetupStep index={3} title={t("step3Title")} body={t(`open.${client}`)} />

        <SetupStep index={4} title={t("step4Title")} body={t(`add.${client}`)}>
          <div className="relative rounded-md bg-muted/40 p-3.5 sm:p-4">
            <pre className="overflow-x-auto pb-12 text-[12px] leading-relaxed text-foreground sm:text-[13px]">
              <code>{config}</code>
            </pre>
            <Button
              type="button"
              variant="secondary"
              className="absolute right-3 bottom-3"
              onClick={() => void copyConfig()}
            >
              {copied ? t("copied") : t("copy")}
            </Button>
          </div>
        </SetupStep>

        <SetupStep
          index={5}
          title={t("step5Title")}
          body={t(`connectStep.${client}`)}
        />

        <SetupStep
          index={6}
          title={t("step6Title")}
          body={t(`ready.${client}`)}
          last
        />
      </ol>

      <section className="mt-4 rounded-2xl bg-muted/30 p-4 sm:p-5">
        <h2 className="text-[15px] font-normal text-foreground">{t("clientTitle")}</h2>
        <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
          {t("clientBody")}
        </p>
        <div className="mt-4 grid gap-2">
          <Input
            value={serverName}
            onChange={(event) => setServerName(event.target.value)}
            placeholder={t("serverName")}
            aria-label={t("serverName")}
          />
          <Input
            value={serverUrl}
            onChange={(event) => setServerUrl(event.target.value)}
            placeholder="https://"
            aria-label={t("serverUrl")}
          />
          <Input
            value={serverAuth}
            onChange={(event) => setServerAuth(event.target.value)}
            placeholder={t("serverAuth")}
            aria-label={t("serverAuth")}
          />
          <Button
            type="button"
            className="w-fit"
            disabled={busy}
            onClick={() => {
              setBusy(true);
              void addMcpServer({
                name: serverName.trim() || "MCP",
                url: serverUrl.trim(),
                auth: serverAuth.trim() || null,
              })
                .then((result) => {
                  if (result.success === false) {
                    toast.error(result.error);
                    return;
                  }
                  setServerName("");
                  setServerUrl("");
                  setServerAuth("");
                  return reload();
                })
                .finally(() => setBusy(false));
            }}
          >
            {t("connect")}
          </Button>
        </div>

        <ul className="mt-4 space-y-3">
          {servers.map((server) => (
            <li key={server.id} className="rounded-md bg-background px-3 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-[14px] text-foreground">{server.name}</p>
                  <p className="truncate text-[12px] text-muted-foreground">
                    {server.url}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      void refreshMcpServer(server.id).then((result) => {
                        if (result.success === false) toast.error(result.error);
                        void reload();
                      });
                    }}
                  >
                    {t("refresh")}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      void setMcpServerEnabled(server.id, !server.enabled).then(
                        () => reload(),
                      );
                    }}
                  >
                    {server.enabled ? t("disable") : t("enable")}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      void removeMcpServer(server.id).then(() => reload());
                    }}
                  >
                    {t("remove")}
                  </Button>
                </div>
              </div>
              {server.lastError ? (
                <p className="mt-2 text-[12px] text-muted-foreground">
                  {server.lastError}
                </p>
              ) : null}
              {server.catalog ? (
                <p className="mt-2 text-[12px] text-muted-foreground">
                  {t("catalog", {
                    tools: server.catalog.tools.length,
                    resources: server.catalog.resources.length,
                    prompts: server.catalog.prompts.length,
                  })}
                </p>
              ) : null}
            </li>
          ))}
        </ul>

        {servers.length > 0 ? (
          <div className="mt-4 grid gap-2">
            <Select
              value={callServerId}
              onValueChange={(id) => {
                setCallServerId(id);
                const next = servers.find((row) => row.id === id);
                setCallTool(next?.catalog?.tools[0]?.name ?? "");
              }}
            >
              <SelectTrigger aria-label={t("serverName")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {servers.map((server) => (
                  <SelectItem key={server.id} value={server.id}>
                    {server.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {callTool ? (
              <Select value={callTool} onValueChange={setCallTool}>
                <SelectTrigger aria-label={t("tool")}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(selected?.catalog?.tools ?? []).map((tool) => (
                    <SelectItem key={tool.name} value={tool.name}>
                      {tool.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : null}
            <Textarea
              value={callArgs}
              onChange={(event) => setCallArgs(event.target.value)}
              className="min-h-24 rounded-md border-none bg-muted/40 text-[13px] shadow-none"
              aria-label={t("args")}
            />
            <Button
              type="button"
              className="w-fit"
              disabled={busy || !callServerId || !callTool}
              onClick={() => {
                setBusy(true);
                void callMcpServerTool({
                  serverId: callServerId,
                  name: callTool,
                  argsJson: callArgs,
                })
                  .then((result) => {
                    if (result.success === false) {
                      toast.error(result.error);
                      return;
                    }
                    setCallResult(result.text);
                  })
                  .finally(() => setBusy(false));
              }}
            >
              {t("call")}
            </Button>
            {callResult ? (
              <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-md bg-background px-3 py-2 text-[12px] text-foreground">
                {callResult}
              </pre>
            ) : null}
          </div>
        ) : null}
      </section>
    </div>
  );
}
