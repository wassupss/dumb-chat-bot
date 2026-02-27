"use client";

import { Volume2, VolumeX, Mic, MicOff } from "lucide-react";
import { useSettingsStore } from "@/lib/stores/use-settings-store";

interface ToggleBtnProps {
  active: boolean;
  onClick: () => void;
  title: string;
  children: React.ReactNode;
  activeColor?: string;
}

function ToggleBtn({ active, onClick, title, children, activeColor = "var(--coral)" }: ToggleBtnProps) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="btn-chunky flex items-center justify-center w-8 h-8 text-sm"
      style={{
        background: active ? activeColor : "var(--white)",
        color: active ? "#fff" : "var(--ink)",
        borderColor: "var(--ink)",
      }}
    >
      {children}
    </button>
  );
}

export function VoiceControls() {
  const { autoTts, sttEnabled, ttsEnabled, update } = useSettingsStore();

  return (
    <div className="flex items-center gap-1.5">
      <ToggleBtn
        active={sttEnabled}
        onClick={() => update({ sttEnabled: !sttEnabled })}
        title={sttEnabled ? "마이크 끄기" : "마이크 켜기"}
        activeColor="var(--coral)"
      >
        {sttEnabled ? <Mic size={14} /> : <MicOff size={14} />}
      </ToggleBtn>

      <ToggleBtn
        active={ttsEnabled}
        onClick={() => update({ ttsEnabled: !ttsEnabled })}
        title={ttsEnabled ? "음성 끄기" : "음성 켜기"}
        activeColor="var(--coral)"
      >
        {ttsEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
      </ToggleBtn>

      <button
        onClick={() => update({ autoTts: !autoTts })}
        title={autoTts ? "자동 TTS 끄기" : "자동 TTS 켜기"}
        className="btn-chunky px-2 h-8 text-xs font-bold"
        style={{
          background: autoTts ? "var(--yellow)" : "var(--white)",
          color: "var(--ink)",
          borderColor: "var(--ink)",
          fontFamily: "var(--font-display)",
          letterSpacing: "0.03em",
        }}
      >
        AUTO
      </button>
    </div>
  );
}
