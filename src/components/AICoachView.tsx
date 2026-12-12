import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  FileAudio,
  ImagePlus,
  Loader2,
  MessageSquare,
  Mic,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Square,
  X,
  XCircle,
} from 'lucide-react';
import { OBJECTIONS } from '../data/objections';
import { CATEGORIES } from '../data/playbookReference';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import {
  blobToBase64,
  gradeSalesReply,
  sendCoachChatMessage,
  smartMatchObjections,
  triageProspectObjection,
} from '../services/aiApi';
import type {
  ChatTurn,
  CoachMode,
  ObjectionTriageResult,
  ReplyGradeResult,
  SmartMatchItem,
} from '../types/playbook';

export type AICoachTab = 'chat' | 'smart-match' | 'grader';

interface AICoachViewProps {
  initialTab?: AICoachTab;
  initialFocusQuestion?: number | null;
  onSelectQuestion: (questionNumber: number) => void;
  onNavigateOverview: () => void;
}

const COACH_STARTERS = [
  'A clinic owner says a local freelancer offered a website for ₹5,000. Give me a crisp 3-line WhatsApp reply.',
  'How should I answer when a doctor asks if ₹10,000 includes 18% GST and what Year 2 renewal costs?',
  'A dentist already gets calls from Google Business Profile and says they do not need a website. How do I respond?',
];

const ROLEPLAY_STARTERS = [
  'Hi Doctor, I am calling from Dental Monkey about our ₹10,000 5-page clinic website package.',
  'Doctor, we have a 14-day clinic website package for ₹10,000 that covers 5 pages, 3 blogs, and local SEO setup. Would you like to see our sample clinic site?',
];

const SAMPLE_MATCH_PROMPTS = [
  'Doctor says he got burned by an agency last year who took money and disappeared.',
  'Will my clinic rank number one on Google for root canal in my city if I buy this?',
  'Clinic owner wants to know if he keeps control of his domain and can leave after year one.',
];

function formatNow(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function getCategoryTitle(categoryId: string): string {
  return CATEGORIES.find((c) => c.id === categoryId)?.title ?? 'General / Other';
}

function renderFormattedText(text: string) {
  const cleaned = text.replace(/^>\s?/gm, '');
  const parts = cleaned.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function AICoachView({
  initialTab = 'chat',
  initialFocusQuestion = null,
  onSelectQuestion,
  onNavigateOverview,
}: AICoachViewProps) {
  const [activeTab, setActiveTab] = useState<AICoachTab>(initialTab);

  // --- Tab 1: Multi-Turn Sales Coach Chatbot ---
  const [coachMode, setCoachMode] = useState<CoachMode>('coach');
  const [chatFocusQuestion, setChatFocusQuestion] = useState<number | ''>(
    initialFocusQuestion ?? ''
  );
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [copiedTurnId, setCopiedTurnId] = useState<string | null>(null);
  const threadEndRef = useRef<HTMLDivElement>(null);

  // --- Tab 2: Smart Match & Voice Lookup ---
  const [matchQuery, setMatchQuery] = useState('');
  const [matchMedia, setMatchMedia] = useState<{
    name: string;
    base64: string;
    mimeType: string;
    kind: 'image' | 'audio';
  } | null>(null);
  const [matchLoading, setMatchLoading] = useState(false);
  const [matchError, setMatchError] = useState<string | null>(null);
  const [matchResults, setMatchResults] = useState<SmartMatchItem[]>([]);
  const [triageResult, setTriageResult] = useState<ObjectionTriageResult | null>(null);

  // --- Tab 3: Pitch & Reply Grader ---
  const [graderQuestionNumber, setGraderQuestionNumber] = useState<number>(
    initialFocusQuestion ?? 3
  );
  const [graderCustomObjection, setGraderCustomObjection] = useState('');
  const [graderReply, setGraderReply] = useState('');
  const [gradeLoading, setGradeLoading] = useState(false);
  const [gradeError, setGradeError] = useState<string | null>(null);
  const [gradeResult, setGradeResult] = useState<ReplyGradeResult | null>(null);
  const matchResultsRef = useRef<HTMLDivElement>(null);
  const gradeResultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialFocusQuestion !== null) {
      setChatFocusQuestion(initialFocusQuestion);
      setGraderQuestionNumber(initialFocusQuestion);
    }
  }, [initialFocusQuestion]);

  useEffect(() => {
    if (messages.length > 0) {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [messages, chatLoading]);

  // Voice recorders (backed by /api/transcribe -> gemini-3.5-transcribe)
  const chatRecorder = useVoiceRecorder({
    context: 'rep',
    onTranscribed: (transcript) => {
      setChatInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    },
  });

  const matchRecorder = useVoiceRecorder({
    context: 'prospect',
    onTranscribed: (transcript, meta) => {
      setMatchQuery(transcript);
      if (meta) {
        setMatchMedia({
          name: 'Recorded voice clip',
          base64: meta.base64,
          mimeType: meta.mimeType,
          kind: 'audio',
        });
      }
    },
  });

  const graderRecorder = useVoiceRecorder({
    context: 'rep',
    onTranscribed: (transcript) => {
      setGraderReply((prev) => (prev ? `${prev} ${transcript}` : transcript));
    },
  });

  const handleSendChat = async (overrideText?: string) => {
    const text = (overrideText ?? chatInput).trim();
    if (!text || chatLoading) return;

    setChatError(null);
    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      timestamp: formatNow(),
    };

    const nextHistory = [...messages, userTurn];
    setMessages(nextHistory);
    setChatInput('');
    setChatLoading(true);

    try {
      const replyText = await sendCoachChatMessage({
        mode: coachMode,
        messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
        focusQuestionNumber: typeof chatFocusQuestion === 'number' ? chatFocusQuestion : undefined,
      });

      const modelTurn: ChatTurn = {
        id: `m-${Date.now()}`,
        role: 'model',
        text: replyText,
        timestamp: formatNow(),
      };
      setMessages((prev) => [...prev, modelTurn]);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Could not reach the Sales Coach.');
    } finally {
      setChatLoading(false);
    }
  };

  const handleCopyTurn = async (turn: ChatTurn) => {
    try {
      await navigator.clipboard.writeText(turn.text);
      setCopiedTurnId(turn.id);
      window.setTimeout(() => setCopiedTurnId((p) => (p === turn.id ? null : p)), 1600);
    } catch {
      setCopiedTurnId(null);
    }
  };

  const handleMatchFileUpload = async (file: File | undefined) => {
    if (!file) return;
    setMatchError(null);

    if (file.type.startsWith('audio/')) {
      await matchRecorder.transcribeUploadedFile(file);
      return;
    }

    if (file.type.startsWith('image/')) {
      try {
        const base64 = await blobToBase64(file);
        setMatchMedia({
          name: file.name,
          base64,
          mimeType: file.type,
          kind: 'image',
        });
      } catch (err) {
        setMatchError(err instanceof Error ? err.message : 'Could not read image file.');
      }
      return;
    }

    setMatchError('Please upload an audio clip (MP3, WAV, M4A, WebM) or image screenshot (PNG, JPG, WebP).');
  };

  const handleRunSmartMatch = async (overrideQuery?: string) => {
    const q = (overrideQuery ?? matchQuery).trim();
    if (!q && !matchMedia) {
      setMatchError('Enter a prospect doubt, record audio, or attach a WhatsApp screenshot first.');
      return;
    }

    setMatchError(null);
    setMatchLoading(true);
    if (overrideQuery !== undefined) {
      setMatchQuery(overrideQuery);
    }

    try {
      const matchPromise = smartMatchObjections({
        query: q || undefined,
        mediaBase64: matchMedia?.base64,
        mediaMimeType: matchMedia?.mimeType,
        topK: 5,
      });

      const triagePromise = q
        ? triageProspectObjection(q).catch(() => null)
        : Promise.resolve(null);

      const [matches, triage] = await Promise.all([matchPromise, triagePromise]);
      setMatchResults(matches);
      setTriageResult(triage);
      window.setTimeout(() => {
        matchResultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    } catch (err) {
      setMatchError(err instanceof Error ? err.message : 'Smart match failed.');
    } finally {
      setMatchLoading(false);
    }
  };

  const handleGradeSubmit = async () => {
    const cleanReply = graderReply.trim();
    if (cleanReply.length < 5) {
      setGradeError('Speak or type your sales response first so it can be scored.');
      return;
    }

    setGradeError(null);
    setGradeLoading(true);

    try {
      const selectedObj = OBJECTIONS.find((o) => o.number === graderQuestionNumber);
      const result = await gradeSalesReply({
        replyText: cleanReply,
        objectionText: graderCustomObjection.trim() || selectedObj?.question,
        questionNumber: graderCustomObjection.trim() ? undefined : graderQuestionNumber,
      });
      setGradeResult(result);
      window.setTimeout(() => {
        gradeResultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    } catch (err) {
      setGradeError(err instanceof Error ? err.message : 'Could not score response.');
    } finally {
      setGradeLoading(false);
    }
  };

  const selectedGraderObjection = OBJECTIONS.find((o) => o.number === graderQuestionNumber);

  return (
    <div className="max-w-[1020px] mx-auto px-4 sm:px-8 py-8 space-y-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-sm text-[#5F6368] flex items-center gap-1.5">
        <button
          type="button"
          onClick={onNavigateOverview}
          className="hover:text-[#1A73E8] hover:underline"
        >
          Sales Central
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-[#202124] font-medium">AI Sales Coach</span>
      </nav>

      {/* Header + 3-Tab Switcher on clean single-line row */}
      <div className="space-y-4 pb-5 border-b border-[#DADCE0]">
        <div className="space-y-1.5">
          <h1 className="text-[30px] sm:text-[36px] font-semibold tracking-tight text-[#202124]">
            AI Sales Coach &amp; Call Assistant
          </h1>
          <p className="text-base text-[#5F6368] max-w-3xl leading-relaxed">
            Transcribe live call objections, semantically match messy clinic doubts to the 50
            scripts, chat with a playbook-grounded coach, and score your replies against Dental
            Monkey guardrails.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="AI Sales Coach tools"
          className="inline-flex max-w-full overflow-x-auto p-1 rounded-lg bg-[#F1F3F4] border border-[#DADCE0]"
        >
          {(
            [
              { id: 'chat', label: 'Coach Chat' },
              { id: 'smart-match', label: 'Smart Match & Voice' },
              { id: 'grader', label: 'Pitch Grader' },
            ] as { id: AICoachTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeTab === tab.id
                  ? 'bg-white text-[#1A73E8] shadow-xs'
                  : 'text-[#5F6368] hover:text-[#202124]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: MULTI-TURN GEMINI SALES COACH CHATBOT */}
      {activeTab === 'chat' && (
        <div className="space-y-4">
          {/* Controls bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-lg border border-[#DADCE0] bg-[#F8F9FA]">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex rounded-md border border-[#DADCE0] bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    if (coachMode !== 'coach') {
                      setCoachMode('coach');
                      setMessages([]);
                      setChatError(null);
                    }
                  }}
                  className={`px-4 h-10 text-sm font-medium whitespace-nowrap ${
                    coachMode === 'coach'
                      ? 'bg-[#E8F0FE] text-[#1A73E8]'
                      : 'text-[#5F6368] hover:bg-[#F8F9FA]'
                  }`}
                >
                  Sales Coach
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (coachMode !== 'clinic-roleplay') {
                      setCoachMode('clinic-roleplay');
                      setMessages([]);
                      setChatError(null);
                    }
                  }}
                  className={`px-4 h-10 text-sm font-medium border-l border-[#DADCE0] whitespace-nowrap ${
                    coachMode === 'clinic-roleplay'
                      ? 'bg-[#E8F0FE] text-[#1A73E8]'
                      : 'text-[#5F6368] hover:bg-[#F8F9FA]'
                  }`}
                >
                  Clinic Owner Roleplay
                </button>
              </div>

              <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2 min-w-0">
                <label htmlFor="chat-focus-select" className="text-sm text-[#5F6368] whitespace-nowrap">
                  Focus script:
                </label>
                <select
                  id="chat-focus-select"
                  value={chatFocusQuestion}
                  onChange={(e) =>
                    setChatFocusQuestion(e.target.value ? Number(e.target.value) : '')
                  }
                  className="h-10 w-full sm:w-[290px] min-w-0 px-3 rounded-md border border-[#DADCE0] bg-white text-sm text-[#202124] focus:border-[#1A73E8] focus:outline-none"
                >
                  <option value="">All 50 scripts (general)</option>
                  {OBJECTIONS.map((o) => (
                    <option key={o.number} value={o.number}>
                      {o.code} — {o.question}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMessages([]);
                  setChatError(null);
                }}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5F6368] hover:text-[#202124]"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Clear thread</span>
              </button>
            )}
          </div>

          {/* Scrollable Conversation Thread */}
          <div className="border border-[#DADCE0] rounded-lg bg-white overflow-hidden flex flex-col">
            <div
              role="log"
              aria-live="polite"
              aria-label="Sales coach conversation"
              className="h-[440px] overflow-y-auto doc-scroll p-5 sm:p-6 space-y-5 bg-white"
            >
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center max-w-xl mx-auto space-y-5 py-6">
                  <div className="w-12 h-12 rounded-lg bg-[#E8F0FE] text-[#1A73E8] flex items-center justify-center">
                    <MessageSquare className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="text-xl font-semibold text-[#202124]">
                      {coachMode === 'coach'
                        ? 'Ask your Dental Monkey Sales Coach'
                        : 'Practice live with a skeptical clinic owner'}
                    </h2>
                    <p className="text-[15.5px] text-[#5F6368] leading-relaxed">
                      {coachMode === 'coach'
                        ? 'Draft compliant WhatsApp replies, combine answers for multi-part doctor doubts, or verify what requires Finance/Tech written confirmation.'
                        : 'Pitch the ₹10,000 clinic website package and handle realistic pushback across multiple turns. Speak via mic or type your responses.'}
                    </p>
                  </div>

                  <div className="w-full space-y-2 text-left">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#5F6368]">
                      Try a starter prompt
                    </p>
                    {(coachMode === 'coach' ? COACH_STARTERS : ROLEPLAY_STARTERS).map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => handleSendChat(prompt)}
                        className="w-full text-left p-3.5 rounded-md border border-[#DADCE0] bg-[#F8F9FA] hover:bg-[#E8F0FE]/50 hover:border-[#1A73E8] text-[15px] text-[#202124] transition-colors flex items-center justify-between gap-3"
                      >
                        <span>{prompt}</span>
                        <ArrowRight className="w-4 h-4 text-[#1A73E8] shrink-0" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((turn) => {
                    const isUser = turn.role === 'user';
                    const isCopied = copiedTurnId === turn.id;
                    return (
                      <div
                        key={turn.id}
                        className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                      >
                        <div className="flex items-center gap-2 mb-1 text-xs text-[#5F6368]">
                          <span className="font-semibold text-[#202124]">
                            {isUser
                              ? 'You (Sales Rep)'
                              : coachMode === 'coach'
                              ? 'Dental Monkey Sales Coach'
                              : 'Dr. Sharma (Clinic Owner)'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{turn.timestamp}</span>
                        </div>

                        <div
                          className={`max-w-[88%] sm:max-w-[80%] rounded-lg px-4.5 py-3.5 text-[16px] leading-[1.68] whitespace-pre-wrap ${
                            isUser
                              ? 'bg-[#1A73E8] text-white'
                              : 'bg-[#F8F9FA] border border-[#DADCE0] text-[#202124]'
                          }`}
                        >
                          {isUser ? turn.text : renderFormattedText(turn.text)}
                        </div>

                        {!isUser && (
                          <button
                            type="button"
                            onClick={() => handleCopyTurn(turn)}
                            className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-[#5F6368] hover:text-[#1A73E8]"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-[#137333]" aria-hidden="true" />
                                <span className="text-[#137333]">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Copy reply</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    );
                  })}

                  {chatLoading && (
                    <div className="flex items-center gap-2.5 text-[15px] text-[#5F6368]">
                      <Loader2 className="w-4 h-4 animate-spin text-[#1A73E8]" aria-hidden="true" />
                      <span>
                        {coachMode === 'coach'
                          ? 'Checking playbook and drafting guidance...'
                          : 'Clinic owner is thinking...'}
                      </span>
                    </div>
                  )}
                  <div ref={threadEndRef} />
                </>
              )}
            </div>

            {/* Chat Error */}
            {(chatError || chatRecorder.error) && (
              <div
                role="alert"
                className="mx-5 mb-3 px-4 py-3 rounded-md bg-[#FCE8E6] border border-[#C5221F]/30 text-sm text-[#C5221F] flex items-center justify-between gap-2"
              >
                <span>{chatError || chatRecorder.error}</span>
                <button
                  type="button"
                  onClick={() => {
                    setChatError(null);
                    chatRecorder.clearError();
                  }}
                  aria-label="Dismiss error"
                  className="p-1 hover:bg-white/50 rounded"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}

            {/* Composer with Voice Transcription */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendChat();
              }}
              className="p-4 border-t border-[#DADCE0] bg-[#F8F9FA] flex flex-col sm:flex-row gap-2.5"
            >
              <div className="flex-1 flex items-center gap-2 bg-white border border-[#DADCE0] rounded-md px-3 focus-within:border-[#1A73E8] focus-within:ring-2 focus-within:ring-[#1A73E8]/20">
                <label htmlFor="coach-chat-input" className="sr-only">
                  Message the Dental Monkey Sales Coach
                </label>
                <input
                  id="coach-chat-input"
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={
                    coachMode === 'coach'
                      ? 'Ask how to handle a prospect doubt or paste a doctor message...'
                      : 'Speak or type your reply to the clinic owner...'
                  }
                  className="flex-1 h-12 bg-transparent text-[15.5px] text-[#202124] placeholder:text-[#5F6368] focus:outline-none"
                />

                <button
                  type="button"
                  onClick={
                    chatRecorder.recording ? chatRecorder.stopRecording : chatRecorder.startRecording
                  }
                  disabled={chatRecorder.transcribing || chatLoading}
                  aria-label={chatRecorder.recording ? 'Stop voice recording' : 'Dictate message with microphone'}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
                    chatRecorder.recording
                      ? 'bg-[#FCE8E6] text-[#C5221F]'
                      : 'text-[#5F6368] hover:text-[#1A73E8] hover:bg-[#F1F3F4]'
                  }`}
                >
                  {chatRecorder.transcribing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Transcribing...</span>
                    </>
                  ) : chatRecorder.recording ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      <span className="tabular-nums">Stop ({chatRecorder.elapsedSeconds}s)</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" aria-hidden="true" />
                      <span className="hidden sm:inline">Speak</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="submit"
                disabled={!chatInput.trim() || chatLoading}
                className="h-12 px-5 rounded-md bg-[#1A73E8] hover:bg-[#1557B0] disabled:bg-[#DADCE0] disabled:text-[#5F6368] text-white text-[15.5px] font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: SMART SEARCH, VOICE TRANSCRIPTION & MULTIMODAL MATCH */}
      {activeTab === 'smart-match' && (
        <div className="space-y-6">
          <div className="p-5 sm:p-6 rounded-lg border border-[#DADCE0] bg-white space-y-4">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold text-[#202124]">
                Match any doctor quote, voice note, or WhatsApp screenshot
              </h2>
              <p className="text-[15.5px] text-[#5F6368]">
                Uses semantic similarity across all 50 scripts even when a clinic phrases the
                objection differently from the exact wording in the playbook.
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="smart-match-textarea" className="sr-only">
                Describe or paste the prospect objection
              </label>
              <textarea
                id="smart-match-textarea"
                rows={3}
                value={matchQuery}
                onChange={(e) => setMatchQuery(e.target.value)}
                placeholder="Paste a doctor's WhatsApp message, describe what they said on the call, or record/upload a voice note..."
                className="w-full p-4 rounded-md border border-[#DADCE0] bg-[#F8F9FA] focus:bg-white focus:border-[#1A73E8] focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/20 text-base text-[#202124] placeholder:text-[#5F6368]"
              />
            </div>

            {/* Attached audio/image preview */}
            {matchMedia && (
              <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-md bg-[#E8F0FE]/60 border border-[#D2E3FC] text-sm text-[#174EA6]">
                <span className="truncate font-medium">
                  Attached {matchMedia.kind === 'image' ? 'screenshot' : 'audio'}: {matchMedia.name}
                </span>
                <button
                  type="button"
                  onClick={() => setMatchMedia(null)}
                  className="inline-flex items-center gap-1 text-xs font-medium hover:underline shrink-0"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              </div>
            )}

            {/* Action toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={
                    matchRecorder.recording
                      ? matchRecorder.stopRecording
                      : matchRecorder.startRecording
                  }
                  disabled={matchRecorder.transcribing || matchLoading}
                  className={`h-11 px-4 rounded-md border text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap transition-colors ${
                    matchRecorder.recording
                      ? 'bg-[#FCE8E6] border-[#C5221F] text-[#C5221F]'
                      : 'bg-white border-[#DADCE0] text-[#202124] hover:bg-[#F8F9FA]'
                  }`}
                >
                  {matchRecorder.transcribing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#1A73E8]" aria-hidden="true" />
                      <span>Transcribing audio...</span>
                    </>
                  ) : matchRecorder.recording ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      <span className="tabular-nums">
                        Stop Recording ({matchRecorder.elapsedSeconds}s)
                      </span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4 text-[#1A73E8]" aria-hidden="true" />
                      <span>Record Voice Clip</span>
                    </>
                  )}
                </button>

                <label className="h-11 px-4 rounded-md border border-[#DADCE0] bg-white hover:bg-[#F8F9FA] text-sm font-medium text-[#202124] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap transition-colors">
                  <FileAudio className="w-4 h-4 text-[#5F6368]" aria-hidden="true" />
                  <span>Upload Audio</span>
                  <input
                    type="file"
                    accept="audio/*"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      void handleMatchFileUpload(f);
                      e.target.value = '';
                    }}
                  />
                </label>

                <label className="h-11 px-4 rounded-md border border-[#DADCE0] bg-white hover:bg-[#F8F9FA] text-sm font-medium text-[#202124] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap transition-colors">
                  <ImagePlus className="w-4 h-4 text-[#5F6368]" aria-hidden="true" />
                  <span>Upload Screenshot</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      void handleMatchFileUpload(f);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>

              <button
                type="button"
                onClick={() => handleRunSmartMatch()}
                disabled={matchLoading || matchRecorder.transcribing}
                className="h-11 px-5 rounded-md bg-[#1A73E8] hover:bg-[#1557B0] disabled:bg-[#DADCE0] text-white text-[15px] font-medium inline-flex items-center gap-2 whitespace-nowrap transition-colors"
              >
                {matchLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Matching scripts...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" aria-hidden="true" />
                    <span>Find Matching Scripts</span>
                  </>
                )}
              </button>
            </div>

            {/* Sample prompts */}
            <div className="pt-2 border-t border-[#E8EAED] space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#5F6368]">
                Try realistic doctor objections
              </p>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_MATCH_PROMPTS.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => handleRunSmartMatch(sample)}
                    className="text-left px-3.5 py-2 rounded-md border border-[#DADCE0] bg-[#F8F9FA] hover:border-[#1A73E8] hover:bg-[#E8F0FE]/40 text-sm text-[#3C4043] transition-colors"
                  >
                    “{sample}”
                  </button>
                ))}
              </div>
            </div>

            {(matchError || matchRecorder.error) && (
              <div
                role="alert"
                className="px-4 py-3 rounded-md bg-[#FCE8E6] border border-[#C5221F]/30 text-sm text-[#C5221F]"
              >
                {matchError || matchRecorder.error}
              </div>
            )}
          </div>

          {/* Triage Summary (from gemini-decision-1) */}
          {triageResult && (
            <div
              ref={matchResultsRef}
              className="p-5 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#5F6368]">
                  Detected Category
                </p>
                <p className="text-base font-semibold text-[#202124]">
                  {getCategoryTitle(triageResult.categoryId)}
                </p>
                <p className="text-xs text-[#5F6368] tabular-nums">
                  {Math.round(triageResult.categoryConfidence * 100)}% calibrated confidence
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#5F6368]">
                  Deal-Blocker Risk
                </p>
                <p className="text-base font-semibold text-[#202124] tabular-nums">
                  {triageResult.urgencyPercent}% risk index
                </p>
                <p className="text-xs text-[#5F6368] leading-snug">{triageResult.urgencyLabel}</p>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#5F6368]">
                  Commercial Guardrail Check
                </p>
                <p
                  className={`text-base font-semibold ${
                    triageResult.needsCommercialConfirmation ? 'text-[#B06000]' : 'text-[#137333]'
                  }`}
                >
                  {triageResult.needsCommercialConfirmation
                    ? 'Confirm terms in writing first'
                    : 'Standard confirmed scope'}
                </p>
                <p className="text-xs text-[#5F6368] leading-snug">
                  {triageResult.needsCommercialConfirmation
                    ? 'Touches tax, renewal, or commercial items requiring Finance/Tech confirmation.'
                    : 'No unconfirmed commercial/tax figures flagged.'}
                </p>
              </div>
            </div>
          )}

          {/* Ranked Semantic Matches (from gemini-embedding-2) */}
          {matchResults.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-[#202124]">
                Top {matchResults.length} Playbook Matches
              </h3>
              <ul className="divide-y divide-[#DADCE0] border border-[#DADCE0] rounded-lg bg-white overflow-hidden">
                {matchResults.map((item) => (
                  <li
                    key={item.questionNumber}
                    className="p-5 sm:p-6 hover:bg-[#F8F9FA] transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-sm text-[#5F6368] tabular-nums">
                        <span className="font-mono font-semibold text-[#1A73E8]">{item.code}</span>
                        <span aria-hidden="true">·</span>
                        <span>{getCategoryTitle(item.categoryId)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#137333]">
                          {item.matchPercent}% semantic match
                        </span>
                      </div>

                      <h4 className="text-[18px] font-semibold text-[#202124] leading-snug">
                        {item.question}
                      </h4>

                      <p className="text-[15.5px] text-[#3C4043] leading-relaxed">
                        {item.directAnswer}
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSelectQuestion(item.questionNumber)}
                        className="px-4 py-2.5 rounded-md bg-[#1A73E8] hover:bg-[#1557B0] text-white text-sm font-medium whitespace-nowrap"
                      >
                        Open full script
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setChatFocusQuestion(item.questionNumber);
                          setCoachMode('coach');
                          setActiveTab('chat');
                          setChatInput(
                            `Help me adapt ${item.code} for this clinic objection: "${matchQuery.trim() || item.question}"`
                          );
                        }}
                        className="px-3.5 py-2 rounded-md border border-[#DADCE0] bg-white hover:bg-[#F1F3F4] text-sm font-medium text-[#202124] whitespace-nowrap"
                      >
                        Ask Coach
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: CALIBRATED PITCH & REPLY GRADER (gemini-decision-1) */}
      {activeTab === 'grader' && (
        <div className="space-y-6">
          <div className="p-5 sm:p-6 rounded-lg border border-[#DADCE0] bg-white space-y-5">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold text-[#202124]">
                Score your call response or WhatsApp reply before sending
              </h2>
              <p className="text-[15.5px] text-[#5F6368]">
                Evaluates your spoken or written response against Dental Monkey’s exact playbook
                rules: directness, zero ranking/patient guarantees, commercial confirmation
                discipline, and next-step clarity.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="grader-objection-select"
                  className="block text-sm font-medium text-[#202124]"
                >
                  Select playbook objection
                </label>
                <select
                  id="grader-objection-select"
                  value={graderQuestionNumber}
                  onChange={(e) => {
                    setGraderQuestionNumber(Number(e.target.value));
                    setGraderCustomObjection('');
                  }}
                  className="w-full h-11 px-3.5 rounded-md border border-[#DADCE0] bg-white text-[15px] text-[#202124] focus:border-[#1A73E8] focus:outline-none"
                >
                  {OBJECTIONS.map((o) => (
                    <option key={o.number} value={o.number}>
                      {o.code} — {o.question}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="grader-custom-objection"
                  className="block text-sm font-medium text-[#202124]"
                >
                  Or override with a custom clinic question (optional)
                </label>
                <input
                  id="grader-custom-objection"
                  type="text"
                  value={graderCustomObjection}
                  onChange={(e) => setGraderCustomObjection(e.target.value)}
                  placeholder="Leave blank to use selected objection above..."
                  className="w-full h-11 px-3.5 rounded-md border border-[#DADCE0] bg-white text-[15px] text-[#202124] placeholder:text-[#5F6368] focus:border-[#1A73E8] focus:outline-none"
                />
              </div>
            </div>

            {selectedGraderObjection && !graderCustomObjection.trim() && (
              <div className="p-4 rounded-md bg-[#F8F9FA] border border-[#DADCE0] text-[15.5px] text-[#202124]">
                <span className="font-mono font-semibold text-[#1A73E8] mr-2">
                  {selectedGraderObjection.code}
                </span>
                “{selectedGraderObjection.question}”
              </div>
            )}

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="grader-reply-textarea"
                  className="text-sm font-medium text-[#202124]"
                >
                  Your spoken or written sales reply
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={
                      graderRecorder.recording
                        ? graderRecorder.stopRecording
                        : graderRecorder.startRecording
                    }
                    disabled={graderRecorder.transcribing || gradeLoading}
                    className={`px-3.5 py-1.5 rounded-md border text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                      graderRecorder.recording
                        ? 'bg-[#FCE8E6] border-[#C5221F] text-[#C5221F]'
                        : 'bg-white border-[#DADCE0] text-[#202124] hover:bg-[#F8F9FA]'
                    }`}
                  >
                    {graderRecorder.transcribing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-[#1A73E8]" aria-hidden="true" />
                        <span>Transcribing...</span>
                      </>
                    ) : graderRecorder.recording ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                        <span className="tabular-nums">
                          Stop ({graderRecorder.elapsedSeconds}s)
                        </span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-4 h-4 text-[#1A73E8]" aria-hidden="true" />
                        <span>Record Spoken Pitch</span>
                      </>
                    )}
                  </button>

                  <label className="px-3.5 py-1.5 rounded-md border border-[#DADCE0] bg-white hover:bg-[#F8F9FA] text-sm font-medium text-[#202124] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
                    <FileAudio className="w-4 h-4 text-[#5F6368]" aria-hidden="true" />
                    <span>Upload Audio</span>
                    <input
                      type="file"
                      accept="audio/*"
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void graderRecorder.transcribeUploadedFile(f);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>

              <textarea
                id="grader-reply-textarea"
                rows={4}
                value={graderReply}
                onChange={(e) => setGraderReply(e.target.value)}
                placeholder="Example: I will confirm the exact invoice total and GST treatment in writing before payment so there are no surprises. Would you like me to share a sample invoice breakdown along with the 5-page scope?"
                className="w-full p-4 rounded-md border border-[#DADCE0] bg-[#F8F9FA] focus:bg-white focus:border-[#1A73E8] focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/20 text-base text-[#202124] placeholder:text-[#5F6368]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleGradeSubmit}
                disabled={gradeLoading || graderRecorder.transcribing}
                className="h-11 px-5 rounded-md bg-[#1A73E8] hover:bg-[#1557B0] disabled:bg-[#DADCE0] text-white text-[15.5px] font-medium inline-flex items-center gap-2 whitespace-nowrap transition-colors"
              >
                {gradeLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Scoring response...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    <span>Grade Response</span>
                  </>
                )}
              </button>

              {selectedGraderObjection && !graderCustomObjection.trim() && (
                <button
                  type="button"
                  onClick={() => onSelectQuestion(selectedGraderObjection.number)}
                  className="text-sm font-medium text-[#1A73E8] hover:underline"
                >
                  View official {selectedGraderObjection.code} script
                </button>
              )}
            </div>

            {(gradeError || graderRecorder.error) && (
              <div
                role="alert"
                className="px-4 py-3 rounded-md bg-[#FCE8E6] border border-[#C5221F]/30 text-sm text-[#C5221F]"
              >
                {gradeError || graderRecorder.error}
              </div>
            )}
          </div>

          {/* Calibrated Decision Scorecard */}
          {gradeResult && (
            <div
              ref={gradeResultRef}
              className="border border-[#DADCE0] rounded-lg bg-white overflow-hidden"
            >
              <div className="p-5 sm:p-6 bg-[#F8F9FA] border-b border-[#DADCE0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#5F6368]">
                    Call Readiness Rubric Score
                  </p>
                  <div className="flex items-baseline gap-3 tabular-nums">
                    <span
                      className={`text-3xl font-bold font-mono ${
                        gradeResult.markOutOf10 >= 8
                          ? 'text-[#137333]'
                          : gradeResult.markOutOf10 >= 6
                          ? 'text-[#B06000]'
                          : 'text-[#C5221F]'
                      }`}
                    >
                      {gradeResult.markOutOf10} / 10
                    </span>
                    <span className="text-sm text-[#5F6368]">
                      ({gradeResult.overallPercent}% readiness ·{' '}
                      {Math.round(gradeResult.rubricConfidence * 100)}% confidence)
                    </span>
                  </div>
                  <p className="text-[15.5px] text-[#202124] leading-relaxed">
                    {gradeResult.rubricLabel}
                  </p>
                </div>

                <div className="text-left sm:text-right shrink-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#5F6368]">
                    Detected Category
                  </p>
                  <p className="text-[15.5px] font-medium text-[#202124] mt-0.5">
                    {getCategoryTitle(gradeResult.detectedCategory)}
                  </p>
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-3">
                <p className="text-sm font-semibold text-[#202124]">
                  Playbook Compliance &amp; Quality Gates
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {gradeResult.gates.map((gate) => (
                    <div
                      key={gate.key}
                      className={`p-4 rounded-lg border flex items-start gap-3 ${
                        gate.passed
                          ? 'bg-[#E6F4EA]/50 border-[#137333]/35'
                          : 'bg-[#FCE8E6]/50 border-[#C5221F]/35'
                      }`}
                    >
                      {gate.passed ? (
                        <CheckCircle2
                          className="w-5 h-5 text-[#137333] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      ) : (
                        <XCircle
                          className="w-5 h-5 text-[#C5221F] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      )}
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="text-[15.5px] font-medium text-[#202124] leading-snug">
                          {gate.label}
                        </p>
                        <p className="text-xs text-[#5F6368] tabular-nums">
                          {gate.passed ? 'Pass' : 'Needs improvement'} ·{' '}
                          {Math.round(gate.probability * 100)}% calibrated score
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {gradeResult.gates.some((g) => !g.passed) && (
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#E8EAED]">
                    <div className="flex items-center gap-2 text-sm text-[#B06000]">
                      <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>
                        One or more playbook checks failed. Tighten the draft before sending.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCoachMode('coach');
                        setChatFocusQuestion(graderQuestionNumber);
                        setActiveTab('chat');
                        setChatInput(
                          `Please rewrite my reply to ${selectedGraderObjection?.code ?? 'this objection'} so it passes all Dental Monkey guardrails:\n\n"${graderReply.trim()}"`
                        );
                      }}
                      className="text-sm font-medium text-[#1A73E8] hover:underline"
                    >
                      Ask Coach to tighten this reply →
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
