"use client";

import { useEffect, useState } from "react";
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

export function StudioMcpPage() {
  const t = useTranslations("studio.mcp");
  const [endpoint, setEndpoint] = useState("");
  const [tools, setTools] = useState<Array<{ name: string; description: string }>>(
    [],
  );
  const [tokens, setTokens] = useState<McpTokenListItem[]>([]);
  const [servers, setServers] = useState<McpServerListItem[]>([]);
  const [freshToken, setFreshToken] = useState<string | null>(null);
  const [tokenName, setTokenName] = useState("Cursor");
  const [serverName, setServerName] = useState("");
  const [serverUrl, setServerUrl] = useState("");
  const [serverAuth, setServerAuth] = useState("");
  const [busy, setBusy] = useState(false);
  const [callServerId, setCallServerId] = useState("");
  const [callTool, setCallTool] = useState("");
  const [callArgs, setCallArgs] = useState("{\n  \"query\": \"\"\n}");
  const [callResult, setCallResult] = useState("");

  const reload = async () => {
    const result = await getMcpOverview();
    if (result.success === false) {
      toast.error(result.error);
      return;
    }
    setEndpoint(result.endpoint);
    setTools(result.tools);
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

  return (
    <div className={cn(gammaMainPad, "mx-auto w-full max-w-3xl")}>
      <div>
        <h1 className={cn(gammaMobileTitle, "md:text-[28px]")}>{t("title")}</h1>
        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
          {t("lead")}
        </p>
      </div>

      <section className="rounded-2xl bg-muted/30 p-4 sm:p-5">
        <h2 className="text-[15px] font-normal text-foreground">{t("serverTitle")}</h2>
        <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
          {t("serverBody")}
        </p>
        <p className="mt-3 break-all rounded-md bg-background px-3 py-2 text-[13px] text-foreground">
          {endpoint || "…"}
        </p>
        <ul className="mt-3 space-y-1.5">
          {tools.map((tool) => (
            <li key={tool.name} className="text-[13px] text-muted-foreground">
              <span className="text-foreground">{tool.name}</span>
              {" — "}
              {tool.description}
            </li>
          ))}
        </ul>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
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
          <p className="mt-3 break-all rounded-md bg-background px-3 py-2 text-[13px]">
            {freshToken}
          </p>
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
      </section>

      <section className="rounded-2xl bg-muted/30 p-4 sm:p-5">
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
