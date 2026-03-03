"use client";

import { useModelStore } from "@/lib/stores/use-model-store";
import type { ModelStatus } from "@/types/settings";

const STATUS_CONFIG: Record<ModelStatus, { dot: string; label: string; pill: string }> = {
  idle:    { dot: "bg-stone-400",               label: "대기",       pill: "bg-stone-100" },
  loading: { dot: "bg-yellow-400 animate-pulse", label: "다운로드 중", pill: "bg-yellow-50" },
  ready:   { dot: "bg-emerald-400",             label: "준비됨",     pill: "bg-emerald-50" },
  failed:  { dot: "bg-red-500",                 label: "AI 미사용",   pill: "bg-red-50" },
};

export function StatusBar() {
  const { textGenStatus, isWebGpu, isMobile, downloadProgress } = useModelStore();
  const cfg = STATUS_CONFIG[textGenStatus];
  const isLoading = textGenStatus === "loading";

  return (
    <div style={{ borderColor: "var(--ink)", backgroundColor: "var(--cream-dark)" }}>
      <div className="flex items-center gap-2 px-4 py-2 border-b-2 flex-wrap"
        style={{ borderColor: "var(--ink)" }}>

        {/* AI 상태 */}
        <span className={`status-pill ${cfg.pill}`} style={{ color: "var(--ink)" }}>
          <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} inline-block`} />
          AI · {cfg.label}
          {isLoading && downloadProgress > 0 && (
            <span className="ml-1 font-mono">{downloadProgress}%</span>
          )}
        </span>

        {/* 모바일 뱃지 */}
        {isMobile && (
          <span className="status-pill"
            style={{ background: "var(--mint)", color: "var(--ink)" }}>
            📱 경량 모드
          </span>
        )}

        {/* WebGPU 뱃지 */}
        {isWebGpu && (
          <span className="status-pill"
            style={{ background: "var(--blue-soft)", color: "var(--ink)" }}>
            ⚡ WebGPU
          </span>
        )}

        {/* AI failed → 룰베이스 안내 */}
        {textGenStatus === "failed" && (
          <span className="status-pill"
            style={{ background: "var(--yellow-light)", color: "var(--ink)" }}>
            💬 룰베이스 동작 중
          </span>
        )}

        <span className="ml-auto text-xs font-bold tracking-widest uppercase"
          style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)", fontSize: "0.65rem" }}>
          DumbBot v0.1
        </span>
      </div>

      {/* 다운로드 프로그레스 바 */}
      {isLoading && (
        <div className="h-1 w-full" style={{ backgroundColor: "var(--cream)" }}>
          <div
            className="h-full transition-all duration-300 ease-out"
            style={{ width: `${downloadProgress}%`, backgroundColor: "var(--coral)" }}
          />
        </div>
      )}
    </div>
  );
}
