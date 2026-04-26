// src/components/voice/VoiceButton.jsx
import { Mic, MicOff, Loader2 } from "lucide-react";
import clsx from "clsx";

export default function VoiceButton({ recording, transcribing, onStart, onStop, error }) {
  const handleClick = () => {
    if (recording) onStop();
    else onStart();
  };

  return (
    <div className="relative">
      <button
        onClick={handleClick}
        disabled={transcribing}
        title={recording ? "Stop recording" : "Voice input"}
        className={clsx(
          "flex items-center justify-center w-9 h-9 rounded-lg transition-all duration-200",
          recording
            ? "bg-red-500/20 border border-red-500/40 text-red-400 animate-glow"
            : "bg-raised border border-border text-muted hover:text-text hover:border-amber/30",
          transcribing && "opacity-50 cursor-not-allowed"
        )}
      >
        {transcribing ? (
          <Loader2 size={16} className="animate-spin" />
        ) : recording ? (
          <MicOff size={16} />
        ) : (
          <Mic size={16} />
        )}
      </button>

      {/* Recording indicator */}
      {recording && (
        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
      )}
    </div>
  );
}
