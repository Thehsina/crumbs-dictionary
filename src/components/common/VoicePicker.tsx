import { Volume2 } from 'lucide-react'
import { useSpeech } from '../../hooks/useSpeech'

export function VoicePicker() {
  const {
    voices,
    selectedVoiceUri,
    setSelectedVoiceUri,
    speakExample,
    speechError,
  } = useSpeech()

  if (voices.length === 0) return null

  return (
    <div className="flex max-w-full flex-col items-center gap-1">
      <div className="inline-flex max-w-full items-center justify-center gap-1.5 sm:gap-2 rounded-full bg-white/90 px-2.5 py-1 sm:px-3.5 sm:py-1.5 text-xs shadow-sm ring-1 ring-[#eadcf8]">
        <label
          htmlFor="voice-picker-select"
          className="shrink-0 font-semibold text-[#6d56c1]"
        >
          Voice:
        </label>
        <select
          id="voice-picker-select"
          value={selectedVoiceUri}
          onChange={(e) => setSelectedVoiceUri(e.target.value)}
          className="min-w-0 max-w-[140px] sm:max-w-[190px] truncate rounded-full bg-[#faf6f0] px-2 py-1 text-xs font-medium text-[#2a2238] ring-1 ring-[#eadcf8] focus:outline-none focus:ring-[#6d56c1]"
        >
          <option value="auto">Auto (Recommended)</option>
          {voices.map((voice) => (
            <option key={voice.voiceURI} value={voice.voiceURI}>
              {voice.name} ({voice.lang})
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => speakExample('Hello! Welcome to Crumb’s Dictionary.')}
          className="shrink-0 inline-flex items-center gap-1 rounded-full bg-[#6d56c1] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#5b46ab] cursor-pointer"
        >
          <Volume2 className="h-3 w-3" aria-hidden />
          <span>Test</span>
        </button>
      </div>

      {speechError ? (
        <p className="text-xs font-medium text-rose-600">{speechError}</p>
      ) : null}
    </div>
  )
}
