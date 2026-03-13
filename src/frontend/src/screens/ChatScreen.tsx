import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Image,
  MapPin,
  Mic,
  type Phone,
  Plus,
  Send,
  User,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Channel = "general" | "health" | "bills" | "kids" | "trips";

interface Message {
  id: number;
  sender: string;
  text: string;
  mine: boolean;
  time: string;
  attachmentType?: "photo" | "location" | "contact" | "audio";
}

interface ChatScreenProps {
  onUnreadChange?: (total: number) => void;
}

const CHANNELS: { id: Channel; label: string; emoji: string; ocid: string }[] =
  [
    { id: "general", label: "General", emoji: "💬", ocid: "chat.general_tab" },
    { id: "health", label: "Health", emoji: "🏥", ocid: "chat.health_tab" },
    { id: "bills", label: "Bills", emoji: "💵", ocid: "chat.bills_tab" },
    { id: "kids", label: "Kids", emoji: "👶", ocid: "chat.kids_tab" },
    { id: "trips", label: "Trips", emoji: "✈️", ocid: "chat.trips_tab" },
  ];

const DEMO_MESSAGES: Record<Channel, Message[]> = {
  general: [
    {
      id: 1,
      sender: "Mom",
      text: "Good morning everyone! 🌞",
      mine: false,
      time: "8:05 AM",
    },
    {
      id: 2,
      sender: "Dad",
      text: "Morning! Don't forget we have dinner at 7pm.",
      mine: false,
      time: "8:12 AM",
    },
    {
      id: 3,
      sender: "Me",
      text: "Got it, I'll be there!",
      mine: true,
      time: "8:15 AM",
    },
    {
      id: 4,
      sender: "Sarah",
      text: "Can I bring a friend?",
      mine: false,
      time: "8:20 AM",
    },
    {
      id: 5,
      sender: "Mom",
      text: "Of course! The more the merrier 🎉",
      mine: false,
      time: "8:22 AM",
    },
  ],
  health: [
    {
      id: 1,
      sender: "Mom",
      text: "Reminder: Grandpa's doctor appt tomorrow at 10am",
      mine: false,
      time: "Yesterday",
    },
    {
      id: 2,
      sender: "Dad",
      text: "I'll drive him there",
      mine: false,
      time: "Yesterday",
    },
    {
      id: 3,
      sender: "Me",
      text: "Thanks Dad! Should I come along?",
      mine: true,
      time: "Yesterday",
    },
    {
      id: 4,
      sender: "Dad",
      text: "No need, we'll manage 👍",
      mine: false,
      time: "Yesterday",
    },
  ],
  bills: [
    {
      id: 1,
      sender: "Dad",
      text: "Internet bill due Friday - $85",
      mine: false,
      time: "Mon",
    },
    { id: 2, sender: "Me", text: "I'll pay it today", mine: true, time: "Mon" },
    {
      id: 3,
      sender: "Dad",
      text: "Thanks! Electricity is also coming up next week.",
      mine: false,
      time: "Mon",
    },
  ],
  kids: [
    {
      id: 1,
      sender: "Sarah",
      text: "Jake got an A on his math test! 🎉",
      mine: false,
      time: "Tue",
    },
    {
      id: 2,
      sender: "Mom",
      text: "So proud of him! 🥰",
      mine: false,
      time: "Tue",
    },
    {
      id: 3,
      sender: "Me",
      text: "Amazing! We should celebrate",
      mine: true,
      time: "Tue",
    },
    {
      id: 4,
      sender: "Sarah",
      text: "School play is on Thursday at 6pm btw",
      mine: false,
      time: "Tue",
    },
  ],
  trips: [
    {
      id: 1,
      sender: "Dad",
      text: "How about a beach trip this weekend?",
      mine: false,
      time: "Wed",
    },
    {
      id: 2,
      sender: "Mom",
      text: "Love it! Let's go to Malibu 🏖️",
      mine: false,
      time: "Wed",
    },
    {
      id: 3,
      sender: "Me",
      text: "I'm in! Should I book a place?",
      mine: true,
      time: "Wed",
    },
    {
      id: 4,
      sender: "Dad",
      text: "Yes please, something with a BBQ area!",
      mine: false,
      time: "Wed",
    },
  ],
};

const INITIAL_UNREAD: Record<Channel, number> = {
  general: 0,
  health: 2,
  bills: 1,
  kids: 0,
  trips: 0,
};

const ATTACHMENT_OPTIONS = [
  {
    type: "photo" as const,
    label: "Photo",
    icon: Image,
    color: "bg-purple-500",
    text: "📷 Photo shared",
  },
  {
    type: "location" as const,
    label: "Location",
    icon: MapPin,
    color: "bg-green-500",
    text: "📍 Location shared",
  },
  {
    type: "contact" as const,
    label: "Contact",
    icon: User,
    color: "bg-blue-500",
    text: "👤 Contact shared",
  },
  {
    type: "audio" as const,
    label: "Audio",
    icon: Mic,
    color: "bg-orange-500",
    text: "🎵 Audio message",
  },
];

const AttachmentBubble = ({ type }: { type: Message["attachmentType"] }) => {
  const map: Record<string, { icon: typeof Phone; label: string; bg: string }> =
    {
      photo: {
        icon: Image,
        label: "Photo",
        bg: "bg-purple-100 text-purple-700",
      },
      location: {
        icon: MapPin,
        label: "Location shared",
        bg: "bg-green-100 text-green-700",
      },
      contact: {
        icon: User,
        label: "Contact shared",
        bg: "bg-blue-100 text-blue-700",
      },
      audio: {
        icon: Mic,
        label: "Audio message",
        bg: "bg-orange-100 text-orange-700",
      },
    };
  if (!type) return null;
  const { icon: Icon, label, bg } = map[type];
  return (
    <div
      className={`flex items-center gap-2 px-3 py-2 rounded-xl ${bg} text-sm font-body`}
    >
      <Icon size={15} />
      <span>{label}</span>
    </div>
  );
};

export default function ChatScreen({ onUnreadChange }: ChatScreenProps) {
  const [activeChannel, setActiveChannel] = useState<Channel>("general");
  const [messages, setMessages] =
    useState<Record<Channel, Message[]>>(DEMO_MESSAGES);
  const [unread, setUnread] = useState<Record<Channel, number>>(INITIAL_UNREAD);
  const [input, setInput] = useState("");
  const [attachOpen, setAttachOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const total = Object.values(unread).reduce((a, b) => a + b, 0);
    onUnreadChange?.(total);
  }, [unread, onUnreadChange]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional scroll trigger
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, activeChannel]);

  const handleChannelClick = (ch: Channel) => {
    setActiveChannel(ch);
    setUnread((prev) => ({ ...prev, [ch]: 0 }));
    setAttachOpen(false);
  };

  const sendMessage = (
    text?: string,
    attachmentType?: Message["attachmentType"],
  ) => {
    const content = text || input.trim();
    if (!content && !attachmentType) return;
    const newMsg: Message = {
      id: Date.now(),
      sender: "Me",
      text: content,
      mine: true,
      time: new Date().toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      }),
      attachmentType,
    };
    setMessages((prev) => ({
      ...prev,
      [activeChannel]: [...prev[activeChannel], newMsg],
    }));
    setInput("");
    setAttachOpen(false);
  };

  const handleAttachment = (opt: (typeof ATTACHMENT_OPTIONS)[0]) => {
    sendMessage(opt.text, opt.type);
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <div className="bg-primary px-5 pt-12 pb-4 rounded-b-[24px]">
        <h1 className="font-display text-2xl font-bold text-primary-foreground">
          Family Chat
        </h1>
      </div>

      {/* Channel tabs */}
      <div className="flex gap-2 px-4 py-3 overflow-x-auto no-scrollbar border-b border-border bg-card">
        {CHANNELS.map((ch) => {
          const channelUnread = unread[ch.id];
          return (
            <button
              type="button"
              key={ch.id}
              data-ocid={ch.ocid}
              onClick={() => handleChannelClick(ch.id)}
              className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-body font-medium transition-colors ${
                activeChannel === ch.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-secondary"
              }`}
            >
              <span>{ch.emoji}</span>
              <span>{ch.label}</span>
              {channelUnread > 0 && activeChannel !== ch.id && (
                <span className="min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none">
                  {channelUnread}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto px-4 py-4 space-y-3"
        style={{ paddingBottom: "80px" }}
      >
        {messages[activeChannel].map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.mine ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[75%] ${msg.mine ? "items-end" : "items-start"} flex flex-col gap-1`}
            >
              {!msg.mine && (
                <span className="font-body text-xs text-muted-foreground px-1">
                  {msg.sender}
                </span>
              )}
              <div
                className={`px-4 py-2.5 rounded-2xl font-body text-sm ${
                  msg.mine
                    ? "bg-primary text-primary-foreground rounded-br-sm"
                    : "bg-card border border-border text-foreground rounded-bl-sm shadow-xs"
                }`}
              >
                {msg.attachmentType ? (
                  <AttachmentBubble type={msg.attachmentType} />
                ) : (
                  msg.text
                )}
              </div>
              <span className="font-body text-xs text-muted-foreground px-1">
                {msg.time}
              </span>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Attachment tray */}
      {attachOpen && (
        <div className="fixed bottom-[128px] left-0 right-0 z-10">
          <div className="max-w-[430px] mx-auto px-4">
            <div className="bg-card border border-border rounded-2xl shadow-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="font-body text-sm font-semibold text-foreground">
                  Attach
                </span>
                <button
                  type="button"
                  data-ocid="chat.attach_close_button"
                  onClick={() => setAttachOpen(false)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="grid grid-cols-4 gap-3">
                {ATTACHMENT_OPTIONS.map((opt) => (
                  <button
                    key={opt.type}
                    type="button"
                    data-ocid={`chat.attach_${opt.type}_button`}
                    onClick={() => handleAttachment(opt)}
                    className="flex flex-col items-center gap-2 group"
                  >
                    <div
                      className={`w-12 h-12 rounded-full ${opt.color} flex items-center justify-center group-active:scale-95 transition-transform`}
                    >
                      <opt.icon size={22} className="text-white" />
                    </div>
                    <span className="font-body text-xs text-muted-foreground">
                      {opt.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Input */}
      <div className="fixed bottom-[72px] left-0 right-0 bg-card border-t border-border px-4 py-3">
        <div className="max-w-[430px] mx-auto flex gap-2 items-center">
          <Button
            data-ocid="chat.attach_button"
            type="button"
            size="icon"
            variant="ghost"
            onClick={() => setAttachOpen((v) => !v)}
            className={`rounded-full w-10 h-10 flex-shrink-0 transition-colors ${
              attachOpen
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {attachOpen ? <X size={18} /> : <Plus size={18} />}
          </Button>
          <Input
            data-ocid="chat.message_input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type a message…"
            className="flex-1 rounded-full font-body bg-muted border-0 focus-visible:ring-1"
          />
          <Button
            data-ocid="chat.send_button"
            onClick={() => sendMessage()}
            size="icon"
            className="rounded-full bg-primary w-10 h-10 flex-shrink-0"
          >
            <Send size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
}
