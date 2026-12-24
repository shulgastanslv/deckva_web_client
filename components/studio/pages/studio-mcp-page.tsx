"use client";

import { useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useSession } from "next-auth/react";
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
} from "@/actions/mcp";
import { BookOpenIcon } from "@/components/icons/book-open";
import { CheckIcon } from "@/components/icons/check";
import { CopyIcon } from "@/components/icons/copy";
import { PlugIcon } from "@/components/icons/plug";
import { ServerIcon } from "@/components/icons/server";
import {
  MCP_CLIENT_IDS,
  McpClientLogo,
  type McpClientId,
} from "@/components/mcp/mcp-client-logo";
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
  GammaPageShell,
  gammaMainPad,
  gammaMobileControls,
  gammaMobileTitle,
  gammaSideNav,
  gammaSideNavItem,
  gammaSideTitle,
} from "@/components/studio/ui/gamma-page-shell";
import { unwrapAction, type ActionResult } from "@/lib/action-result";
import { cn } from "@/lib/utils";

const panel = "min-w-0 rounded-2xl bg-muted/25 p-4 dark:bg-muted/20 sm:p-5";
const icon = "size-5 shrink-0 stroke-[1.5]";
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

function SetupStep({
  index,
  title,
  body,
  children,
}: {
  index: number;
  title: string;
  body?: string;
  children?: ReactNode;
}) {
  return (
    <li className="flex min-w-0 gap-3">
      <span aria-hidden className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-xs tabular-nums">
        {index}
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <h2 className="text-sm font-medium text-foreground">{title}</h2>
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
  const { data: session, status } = useSession();
  const userId = session?.user?.id;
  return <McpWorkspace key={userId} userId={userId} status={status} />;
}

function McpWorkspace({
  userId,
  status,
}: {
  userId?: string;
  status: "authenticated" | "unauthenticated" | "loading";
}) {
  const t = useTranslations("studio.mcp");
  const tc = useTranslations("common");
  const tMcp = useTranslations("landing.mcp");
  const [section, setSection] = useState<"setup" | "servers">("setup");
  const overview = useQuery({
    queryKey: ["studio", "mcp", userId],
    queryFn: async () => unwrapAction(await getMcpOverview()),
    enabled: status === "authenticated",
    gcTime: 0,
    retry: false,
  });
  const tokens = overview.data?.tokens ?? [];
  const servers = overview.data?.servers ?? [];
  const [freshToken, setFreshToken] = useState<{ id: string; value: string } | null>(null);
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

  const reload = overview.refetch;
  async function update<T extends object>(
    action: () => Promise<ActionResult<T>>,
    onSuccess?: (data: T) => void,
  ) {
    if (busy) return;
    setBusy(true);
    try {
      const result = await action();
      if (result.success === false) toast.error(result.error);
      else onSuccess?.(result);
      await reload({ throwOnError: true });
    } catch {
      toast.error(tc("error"));
    } finally {
      setBusy(false);
    }
  }

  const selected = servers.find((row) => row.id === callServerId) ?? servers[0];
  const tools = selected?.catalog?.tools ?? [];
  const toolName = tools.find((tool) => tool.name === callTool)?.name ?? tools[0]?.name;
  const config = clientConfig(
    client,
    overview.data?.endpoint ?? "",
    freshToken?.value ?? TOKEN_PLACEHOLDER,
  );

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

  const setup = (
    <div className="grid min-w-0 items-start gap-3 @min-[48rem]:grid-cols-2">
      <p className="col-span-full mb-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {t("lead")}
      </p>
      <ol className={cn(panel, "space-y-6")}>
        <SetupStep index={1} title={t("step1Title")} body={t("step1Body")}>
          <div className="flex flex-wrap gap-2">
            <Input
              className="min-w-0 flex-[1_1_8rem] bg-background"
              value={tokenName}
              onChange={(event) => setTokenName(event.target.value)}
              placeholder={t("tokenName")}
              aria-label={t("tokenName")}
            />
            <Button
              type="button"
              disabled={busy}
              onClick={() => void update(
                () => createMcpToken({ name: tokenName.trim() || "MCP" }),
                ({ item, token }) => {
                  setFreshToken({ id: item.id, value: token });
                  setCopied(false);
                },
              )}
            >
              {t("createToken")}
            </Button>
          </div>
          {freshToken ? (
            <code className="mt-3 block select-all break-all rounded-md bg-background px-3 py-2 text-xs">
              {freshToken.value}
            </code>
          ) : null}
          {freshToken ? (
            <p className="mt-2 text-[12px] text-muted-foreground">{t("tokenOnce")}</p>
          ) : tokens.length === 0 ? (
            <p className="mt-2 text-[12px] text-muted-foreground">{t("needToken")}</p>
          ) : null}
          <ul className="mt-3 space-y-1 empty:hidden">
            {tokens.map((token) => (
              <li
                key={token.id}
                className="flex items-center justify-between gap-3 text-[13px]"
              >
                <span className="min-w-0 truncate text-foreground">
                  {token.name} <span className="ml-1 font-mono text-xs text-muted-foreground">{token.prefix}…</span>
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={busy}
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => void update(
                    () => revokeMcpToken(token.id),
                    () => {
                      if (freshToken?.id !== token.id) return;
                      setFreshToken(null);
                      setCopied(false);
                    },
                  )}
                >
                  {t("revoke")}
                </Button>
              </li>
            ))}
          </ul>
        </SetupStep>

        <SetupStep index={2} title={t("step2Title")} body={t("step2Body")}>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-2">
            {MCP_CLIENT_IDS.map((id) => {
              const active = client === id;
              return (
                <Button
                  key={id}
                  type="button"
                  variant="ghost"
                  aria-pressed={active}
                  onClick={() => {
                    setClient(id);
                    setCopied(false);
                  }}
                  className={cn(
                    "justify-start gap-2 px-2.5 font-normal",
                    active
                      ? "bg-foreground text-background hover:bg-foreground/90 hover:text-background"
                      : "bg-background hover:bg-muted/60",
                  )}
                >
                  <McpClientLogo id={id} />
                  {t(`clients.${id}`)}
                  {active && <CheckIcon className="ml-auto size-3.5" />}
                </Button>
              );
            })}
          </div>
        </SetupStep>
      </ol>
      <ol start={3} className={cn(panel, "space-y-6")}>
        <SetupStep index={3} title={t("step3Title")} body={t(`open.${client}`)} />

        <SetupStep index={4} title={t("step4Title")} body={t(`add.${client}`)}>
          <div className="rounded-md bg-background p-3">
            <pre className="overflow-x-auto text-xs leading-relaxed text-foreground">
              <code>{config}</code>
            </pre>
            <Button
              type="button"
              variant="secondary"
              className="mt-3 ml-auto flex"
              onClick={() => void copyConfig()}
            >
              {copied ? <CheckIcon className={icon} /> : <CopyIcon className={icon} />}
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
        />
      </ol>
    </div>
  );

  const callSelectedTool = async () => {
    if (!selected?.enabled || !toolName || busy) return;
    setBusy(true);
    setCallResult("");
    try {
      const result = await callMcpServerTool({
        serverId: selected.id,
        name: toolName,
        argsJson: callArgs,
      });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      setCallResult(result.text);
    } catch {
      toast.error(tc("error"));
    } finally {
      setBusy(false);
    }
  };

  const externalServers = (
    <div className="flex min-w-0 flex-col gap-4">
      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">{t("clientBody")}</p>
      <section className={panel}>
        <div className="grid gap-2 @min-[36rem]:grid-cols-[1fr_2fr]">
          <Input
            className="bg-background"
            value={serverName}
            onChange={(event) => setServerName(event.target.value)}
            placeholder={t("serverName")}
            aria-label={t("serverName")}
          />
          <Input
            className="bg-background"
            type="url"
            value={serverUrl}
            onChange={(event) => setServerUrl(event.target.value)}
            placeholder="https://"
            aria-label={t("serverUrl")}
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          <Input
            type="password"
            autoComplete="off"
            className="min-w-0 flex-[1_1_14rem] bg-background"
            value={serverAuth}
            onChange={(event) => setServerAuth(event.target.value)}
            placeholder={t("serverAuth")}
            aria-label={t("serverAuth")}
          />
          <Button
            type="button"
            className="w-fit"
            disabled={busy || !serverUrl.trim()}
            onClick={() => void update(
              () => addMcpServer({
                name: serverName.trim() || "MCP",
                url: serverUrl.trim(),
                auth: serverAuth.trim() || null,
              }),
              ({ server }) => {
                setServerName("");
                setServerUrl("");
                setServerAuth("");
                setCallServerId(server.id);
                setCallTool("");
                setCallResult("");
              },
            )}
          >
            {t("connect")}
          </Button>
        </div>
      </section>
      {servers.length > 0 && (
        <ul className="grid gap-3 @min-[50rem]:grid-cols-2">
          {servers.map((server) => (
            <li key={server.id} className={panel}>
              <div className="flex items-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-background">
                  <ServerIcon className={cn(icon, !server.enabled && "text-muted-foreground")} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[14px] text-foreground">{server.name}</p>
                  <p className="truncate text-[12px] text-muted-foreground">
                    {server.url}
                  </p>
                </div>
              </div>
              <div className="mt-3">
                <div className="flex flex-wrap items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={busy}
                    onClick={() => void update(() => refreshMcpServer(server.id))}
                  >
                    {t("refresh")}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={busy}
                    onClick={() => void update(() => setMcpServerEnabled(server.id, !server.enabled))}
                  >
                    {server.enabled ? t("disable") : t("enable")}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="text-muted-foreground hover:text-destructive"
                    disabled={busy}
                    onClick={() => void update(
                      () => removeMcpServer(server.id),
                      () => {
                        if (selected?.id !== server.id) return;
                        setCallServerId("");
                        setCallTool("");
                        setCallResult("");
                      },
                    )}
                  >
                    {t("remove")}
                  </Button>
                </div>
              </div>
              {server.lastError ? (
                <p className="mt-2 break-words text-xs text-destructive">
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
      )}

      {selected ? (
        <section className={cn(panel, "grid gap-3")}>
          <h2 className="text-sm font-medium">{t("tool")}</h2>
          <div className="grid gap-2 @min-[36rem]:grid-cols-2">
            <Select
              value={selected.id}
              disabled={busy}
              onValueChange={(id) => {
                setCallServerId(id);
                setCallTool("");
                setCallResult("");
              }}
            >
              <SelectTrigger className="w-full min-w-0 bg-background" aria-label={t("serverName")}>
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
            {toolName ? (
              <Select
                value={toolName}
                disabled={busy}
                onValueChange={(name) => {
                  setCallTool(name);
                  setCallResult("");
                }}
              >
                <SelectTrigger className="w-full min-w-0 bg-background" aria-label={t("tool")}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {tools.map((tool) => (
                    <SelectItem key={tool.name} value={tool.name}>
                      {tool.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : null}
          </div>
          {toolName && selected.enabled ? (
            <>
              <Textarea
                value={callArgs}
                onChange={(event) => setCallArgs(event.target.value)}
                className="min-h-24 rounded-md border-none bg-background font-mono text-[13px] shadow-none"
                aria-label={t("args")}
              />
              <Button
                type="button"
                className="w-fit"
                disabled={busy}
                onClick={() => void callSelectedTool()}
              >
                {t("call")}
              </Button>
              {callResult ? (
                <pre className="max-h-64 overflow-auto rounded-md bg-background px-3 py-2 text-xs whitespace-pre-wrap break-all">
                  {callResult}
                </pre>
              ) : null}
            </>
          ) : null}
        </section>
      ) : null}
    </div>
  );

  const sections = [
    { id: "setup", label: tMcp("server.title"), Icon: PlugIcon },
    { id: "servers", label: t("clientTitle"), Icon: ServerIcon },
  ] as const;

  return (
    <GammaPageShell
      mobileNavLabel={t("title")}
      mobileBar={
        <div>
          <h1 className={gammaMobileTitle}>{t("title")}</h1>
          <div className={gammaMobileControls}>
            <Select value={section} onValueChange={(id) => setSection(id === "servers" ? id : "setup")}>
              <SelectTrigger className="min-w-0 flex-1" aria-label={t("title")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sections.map(({ id, label }) => (
                  <SelectItem key={id} value={id}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="secondary" size="icon" asChild>
              <Link href="/help/mcp" aria-label={t("docs")}><BookOpenIcon className={icon} /></Link>
            </Button>
          </div>
        </div>
      }
      sidebar={
        <>
          <h1 className={gammaSideTitle}>{t("title")}</h1>
          <nav className={gammaSideNav} aria-label={t("title")}>
            {sections.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                className={gammaSideNavItem(section === id)}
                aria-pressed={section === id}
                onClick={() => setSection(id)}
              >
                <Icon className={icon} />
                <span className="truncate">{label}</span>
              </button>
            ))}
            <Link href="/help/mcp" className={gammaSideNavItem(false)}>
              <BookOpenIcon className={icon} />
              <span className="truncate">{t("docs")}</span>
            </Link>
          </nav>
        </>
      }
    >
      <div className={cn(gammaMainPad, "@container")}>
        {status === "unauthenticated" ? (
          <p className="text-sm text-muted-foreground">{tc("signIn")}</p>
        ) : overview.isError && !overview.data ? (
          <div className="flex flex-wrap items-center gap-3">
            <p role="alert" className="text-sm text-destructive">{overview.error.message}</p>
            <Button variant="secondary" onClick={() => void reload()}>{tc("tryAgain")}</Button>
          </div>
        ) : !overview.data ? (
          <p role="status" className="text-sm text-muted-foreground">{tc("loading")}</p>
        ) : section === "setup" ? setup : externalServers}
      </div>
    </GammaPageShell>
  );
}
