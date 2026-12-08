import { useCallback, useEffect, useSyncExternalStore } from 'react'

export type SpeechMode = 'word' | 'definition' | 'example' | null

interface DictionaryPhonetic {
  audio?: string
}

interface DictionaryApiEntry {
  phonetics?: DictionaryPhonetic[]
}

const VOICE_STORAGE_KEY = 'crumbs-dictionary:voice-uri'

// In-memory cache of fetched human pronunciation MP3 URLs (null = confirmed no MP3)
const audioUrlCache = new Map<string, string | null>()
const inflightLookups = new Map<string, Promise<string | null>>()

// On macOS Chrome, Chromium's built-in Google voices avoid macOS NSSpeechSynthesizer freezes after 1 utterance.
const CHROME_PREFERRED_VOICES = [
  'Google UK English Female',
  'Google UK English Male',
  'Google US English',
  'Microsoft Libby',
  'Microsoft Sonia',
  'Microsoft Aria',
  'Microsoft Jenny',
  'Microsoft Ana',
  'Daniel',
]

const SAFARI_PREFERRED_VOICES = [
  'Daniel',
  'Serena',
  'Kate',
  'Oliver',
  'Martha',
  'Arthur',
  'Karen',
  'Moira',
  'Samantha',
]

const EXCLUDED_NOVELTY_VOICES = [
  'albert',
  'bad news',
  'bahh',
  'bells',
  'boing',
  'bubbles',
  'cellos',
  'deranged',
  'eddy',
  'flo',
  'good news',
  'grandma',
  'grandpa',
  'hysterical',
  'jester',
  'kathy',
  'organ',
  'reed',
  'rocko',
  'sandy',
  'shelley',
  'superstar',
  'trinoids',
  'whisper',
  'wobble',
  'zarvox',
]

interface SpeechSnapshot {
  speakingMode: SpeechMode
  activeId: string | null
  speechError: string | null
  voices: SpeechSynthesisVoice[]
  selectedVoiceUri: string
}

function readSavedVoiceUri(): string {
  try {
    const saved = localStorage.getItem(VOICE_STORAGE_KEY)
    if (!saved || saved === 'system-default') return 'auto'
    return saved
  } catch {
    return 'auto'
  }
}

let state: SpeechSnapshot = {
  speakingMode: null,
  activeId: null,
  speechError: null,
  voices: [],
  selectedVoiceUri: typeof window !== 'undefined' ? readSavedVoiceUri() : 'auto',
}

let activeAudio: HTMLAudioElement | null = null
let activeUtterance: SpeechSynthesisUtterance | null = null
let isUtteranceActive = false
let playbackToken = 0
let voiceListenerAttached = false
const listeners = new Set<() => void>()

function emitChange() {
  for (const listener of listeners) {
    listener()
  }
}

function updateState(partial: Partial<SpeechSnapshot>) {
  state = { ...state, ...partial }
  emitChange()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot(): SpeechSnapshot {
  return state
}

function getSpeechSynthesis(): SpeechSynthesis | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null
  }
  return window.speechSynthesis
}

function isChromiumBrowser(): boolean {
  if (typeof navigator === 'undefined') return false
  return /Chrome|Chromium|Edg/i.test(navigator.userAgent)
}

function isMobileBrowser(): boolean {
  if (typeof navigator === 'undefined') return false
  return (
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  )
}

function filterCleanEnglishVoices(
  voices: SpeechSynthesisVoice[],
): SpeechSynthesisVoice[] {
  const clean = voices.filter((voice) => {
    if (!voice.lang.toLowerCase().startsWith('en')) return false
    const lower = voice.name.toLowerCase()
    return !EXCLUDED_NOVELTY_VOICES.some((excluded) => lower.includes(excluded))
  })

  // On macOS Chrome, local voices use the buggy NSSpeechSynthesizer bridge;
  // when Chromium's built-in Google/Microsoft voices exist, expose only those stable voices.
  if (isChromiumBrowser()) {
    const stableNetworkVoices = clean.filter((voice) => !voice.localService)
    if (stableNetworkVoices.length > 0) {
      return stableNetworkVoices
    }
  }

  return clean
}

function syncVoices(): SpeechSynthesisVoice[] {
  const synth = getSpeechSynthesis()
  if (!synth) return []

  const rawVoices = synth.getVoices()
  const cleanVoices = filterCleanEnglishVoices(rawVoices)
  if (cleanVoices.length > 0 && cleanVoices.length !== state.voices.length) {
    updateState({ voices: cleanVoices })
  }

  if (!voiceListenerAttached) {
    voiceListenerAttached = true
    const handleVoicesChanged = () => {
      const updated = filterCleanEnglishVoices(synth.getVoices())
      if (updated.length > 0) {
        updateState({ voices: updated })
      }
    }
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', handleVoicesChanged)
    } else {
      synth.onvoiceschanged = handleVoicesChanged
    }
  }

  return cleanVoices.length > 0 ? cleanVoices : state.voices
}

if (typeof window !== 'undefined') {
  syncVoices()
}

export function setPreferredVoiceUri(uri: string) {
  try {
    localStorage.setItem(VOICE_STORAGE_KEY, uri)
  } catch {
    // ignore storage errors
  }
  updateState({ selectedVoiceUri: uri })
}

function normalizeAudioUrl(raw: string): string {
  const trimmed = raw.trim()
  if (trimmed.startsWith('//')) {
    return `https:${trimmed}`
  }
  return trimmed
}

export function prefetchWordPronunciation(word: string): Promise<string | null> {
  const key = word.trim().toLowerCase()
  if (!key || key.includes(' ')) return Promise.resolve(null)

  if (audioUrlCache.has(key)) {
    return Promise.resolve(audioUrlCache.get(key) ?? null)
  }

  const existingRequest = inflightLookups.get(key)
  if (existingRequest) {
    return existingRequest
  }

  const request = (async () => {
    const controller = new AbortController()
    const timeoutId = window.setTimeout(() => controller.abort(), 4000)

    try {
      const response = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(key)}`,
        { signal: controller.signal },
      )
      if (!response.ok) {
        if (response.status === 404) {
          audioUrlCache.set(key, null)
        }
        return null
      }

      const data = (await response.json()) as DictionaryApiEntry[]
      if (!Array.isArray(data)) {
        audioUrlCache.set(key, null)
        return null
      }

      for (const entry of data) {
        for (const phonetic of entry.phonetics ?? []) {
          if (typeof phonetic.audio === 'string' && phonetic.audio.trim().length > 0) {
            const url = normalizeAudioUrl(phonetic.audio)
            audioUrlCache.set(key, url)
            return url
          }
        }
      }

      audioUrlCache.set(key, null)
      return null
    } catch {
      return null
    } finally {
      window.clearTimeout(timeoutId)
      inflightLookups.delete(key)
    }
  })()

  inflightLookups.set(key, request)
  return request
}

function selectWarmKidVoice(
  voices: SpeechSynthesisVoice[],
  uriOverride: string,
): SpeechSynthesisVoice | null {
  if (voices.length === 0 || uriOverride === 'system-default') return null

  if (uriOverride !== 'auto') {
    const chosen = voices.find((voice) => voice.voiceURI === uriOverride)
    if (chosen) return chosen
  }

  const preferredList = isChromiumBrowser()
    ? CHROME_PREFERRED_VOICES
    : SAFARI_PREFERRED_VOICES

  for (const preferred of preferredList) {
    const match = voices.find((voice) =>
      voice.name.toLowerCase().includes(preferred.toLowerCase()),
    )
    if (match) return match
  }

  const isEnGb = (voice: SpeechSynthesisVoice) =>
    voice.lang.toLowerCase().startsWith('en-gb')

  return (
    voices.find((voice) => voice.default && isEnGb(voice)) ||
    voices.find(isEnGb) ||
    voices[0] ||
    null
  )
}

function stopAudioElementOnly() {
  if (activeAudio) {
    activeAudio.onended = null
    activeAudio.onerror = null
    activeAudio.pause()
    activeAudio = null
  }
}

function stopAllPlayback(cancelIfUtteranceActive = true) {
  playbackToken += 1
  stopAudioElementOnly()
  activeUtterance = null

  const synth = getSpeechSynthesis()
  if (synth && (!cancelIfUtteranceActive || isUtteranceActive)) {
    isUtteranceActive = false
    synth.cancel()
  }

  updateState({ speakingMode: null, activeId: null })
}

function speakWithWarmTTS(
  text: string,
  mode: Exclude<SpeechMode, null>,
  token: number,
  activeId: string,
): boolean {
  const synth = getSpeechSynthesis()
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
    if (playbackToken === token) {
      updateState({ speakingMode: null, activeId: null })
    }
    return false
  }

  const attemptSpeak = (useDefaultFallback: boolean) => {
    if (playbackToken !== token) return

    const utterance = new SpeechSynthesisUtterance(text)
    const chromium = isChromiumBrowser()

    utterance.pitch = useDefaultFallback || chromium ? 1.0 : 1.06
    utterance.rate = useDefaultFallback ? 0.95 : chromium ? 0.94 : 0.86
    utterance.volume = 1

    if (!useDefaultFallback) {
      const voices = syncVoices()
      const selectedVoice = selectWarmKidVoice(voices, state.selectedVoiceUri)
      if (selectedVoice) {
        utterance.voice = selectedVoice
        utterance.lang = selectedVoice.lang || 'en-GB'
      } else {
        utterance.lang = 'en-GB'
      }
    } else {
      utterance.lang = 'en-GB'
    }

    utterance.onstart = () => {
      if (playbackToken === token) {
        isUtteranceActive = true
        updateState({ speakingMode: mode, activeId, speechError: null })
      }
    }

    utterance.onend = () => {
      if (playbackToken === token) {
        isUtteranceActive = false
        activeUtterance = null
        updateState({ speakingMode: null, activeId: null })
      }
    }

    utterance.onerror = (event) => {
      if (playbackToken !== token) return
      isUtteranceActive = false

      if (event.error === 'canceled' || event.error === 'interrupted') {
        activeUtterance = null
        updateState({ speakingMode: null, activeId: null })
        return
      }

      if (!useDefaultFallback) {
        attemptSpeak(true)
        return
      }

      activeUtterance = null
      updateState({
        speakingMode: null,
        activeId: null,
        speechError: `Speech failed (${event.error || 'unknown'}). Try selecting Google UK English in the Voice menu.`,
      })
    }

    activeUtterance = utterance
    isUtteranceActive = true
    updateState({ speakingMode: mode, activeId, speechError: null })

    if (synth.paused) {
      synth.resume()
    }
    synth.speak(utterance)
  }

  // Only cancel if our own tracked utterance is mid-speech (avoids wedging macOS Chrome TTS)
  if (isUtteranceActive) {
    isUtteranceActive = false
    synth.cancel()
  }

  attemptSpeak(false)
  return true
}

export function useSpeech() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  const isSupported =
    typeof window !== 'undefined' &&
    ('speechSynthesis' in window || typeof Audio !== 'undefined')

  useEffect(() => {
    syncVoices()
  }, [])

  const speakWord = useCallback(async (word: string) => {
    stopAllPlayback(true)
    const token = playbackToken
    const key = word.trim().toLowerCase()
    const isSingleWord = Boolean(key) && !key.includes(' ')

    // Mobile browsers can reject media playback after an async lookup ends the tap gesture.
    if (
      isMobileBrowser() &&
      getSpeechSynthesis() &&
      typeof SpeechSynthesisUtterance !== 'undefined'
    ) {
      return speakWithWarmTTS(word, 'word', token, key)
    }

    // 1. Multi-word entries or confirmed misses -> synchronous TTS
    if (!isSingleWord || (audioUrlCache.has(key) && !audioUrlCache.get(key))) {
      return speakWithWarmTTS(word, 'word', token, key)
    }

    const playFreshAudio = async (url: string): Promise<boolean> => {
      if (typeof Audio === 'undefined') return false

      const audio = new Audio(url)
      audio.preload = 'auto'
      audio.muted = false
      audio.volume = 1
      activeAudio = audio

      audio.onended = () => {
        if (playbackToken === token) {
          activeAudio = null
          updateState({ speakingMode: null, activeId: null })
        }
      }
      audio.onerror = () => {
        if (playbackToken === token) {
          activeAudio = null
          speakWithWarmTTS(word, 'word', token, key)
        }
      }

      updateState({ speakingMode: 'word', activeId: key, speechError: null })
      try {
        await audio.play()
        return true
      } catch {
        audio.onended = null
        audio.onerror = null
        activeAudio = null
        return false
      }
    }

    // 2. Cached MP3 URL -> play immediately
    const cachedUrl = audioUrlCache.get(key)
    if (cachedUrl) {
      const played = await playFreshAudio(cachedUrl)
      if (!played && playbackToken === token) {
        return speakWithWarmTTS(word, 'word', token, key)
      }
      return played
    }

    // 3. Fetch MP3 URL and play (falls back to TTS if unavailable or blocked)
    updateState({ speakingMode: 'word', activeId: key, speechError: null })
    const mp3Url = await prefetchWordPronunciation(word)
    if (playbackToken !== token) {
      return false
    }

    if (mp3Url) {
      const played = await playFreshAudio(mp3Url)
      if (played) return true
    }

    return speakWithWarmTTS(word, 'word', token, key)
  }, [])

  const speakDefinition = useCallback((word: string, meaning: string) => {
    stopAllPlayback(true)
    const token = playbackToken
    return speakWithWarmTTS(
      `${word}. ${meaning}`,
      'definition',
      token,
      word.trim().toLowerCase(),
    )
  }, [])

  const speakExample = useCallback((example: string) => {
    stopAllPlayback(true)
    const token = playbackToken
    return speakWithWarmTTS(example, 'example', token, 'example')
  }, [])

  const stopSpeech = useCallback(() => {
    stopAllPlayback(true)
  }, [])

  return {
    isSupported,
    isSpeaking: snapshot.speakingMode !== null,
    speakingMode: snapshot.speakingMode,
    activeWordKey: snapshot.activeId,
    speechError: snapshot.speechError,
    voices: snapshot.voices,
    selectedVoiceUri: snapshot.selectedVoiceUri,
    setSelectedVoiceUri: setPreferredVoiceUri,
    speakWord,
    speakDefinition,
    speakExample,
    stopSpeech,
  }
}

export function getActiveUtterance() {
  return activeUtterance
}
