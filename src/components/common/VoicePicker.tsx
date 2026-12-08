import { Volume2 } from 'lucide-react'
import { useId, useState } from 'react'
import { useSpeech } from '../../hooks/useSpeech'

type VoicePickerProps = {
  compact?: boolean
}

export function VoicePicker({ compact = false }: VoicePickerProps) {
  const {
    voices,
    selectedVoiceUri,
    setSelectedVoiceUri,
    speakExample,
    speechError,
  } = useSpeech()
  const [isOpen, setIsOpen] = useState(false)
  const pickerId = useId()
  const panelId = `${pickerId}-panel`

  if (voices.length === 0) return null

  const controls = (
    <div className="inline-flex max-w-full items-center justify-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-xs shadow-sm ring-1 ring-[#eadcf8] sm:gap-2 sm:px-3.5 sm:py-1.5">
      <label
        htmlFor={pickerId}
        className="shrink-0 font-semibold text-[#6d56c1]"
      >
        Voice:
      </label>
      <select
        id={pickerId}
        value={selectedVoiceUri}
        onChange={(e) => {
          setSelectedVoiceUri(e.target.value)
          setIsOpen(false)
        }}
        className="min-w-0 max-w-[140px] truncate rounded-full bg-[#faf6f0] px-2 py-1 text-xs font-medium text-[#2a2238] ring-1 ring-[#eadcf8] focus:outline-none focus:ring-[#6d56c1] sm:max-w-[190px]"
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
  )

  if (compact) {
    return (
      <div className="shrink-0">
        <button
          type="button"
          aria-label="Voice settings"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setIsOpen((open) => !open)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#6d56c1] shadow-sm ring-1 ring-[#eadcf8] hover:bg-[#faf6ff]"
        >
          <Volume2 className="h-4 w-4" aria-hidden />
        </button>

        {isOpen ? (
          <div
            id={panelId}
            className="absolute right-0 top-full z-50 mt-2 w-[min(18rem,calc(100vw-1.5rem))] rounded-2xl border border-[#eadcf8] bg-[#fdf8f0] p-2 shadow-xl"
            role="group"
            aria-label="Voice settings"
          >
            {controls}
            {speechError ? (
              <p className="mt-2 text-xs font-medium text-rose-600">{speechError}</p>
            ) : null}
          </div>
        ) : null}
      </div>
    )
  }

  return (
    <div className="flex max-w-full shrink-0 flex-col items-center gap-1">
      {controls}

      {speechError ? (
        <p className="text-xs font-medium text-rose-600">{speechError}</p>
      ) : null}
    </div>
  )
}
