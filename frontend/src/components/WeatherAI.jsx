
import { useEffect, useRef, useState } from "react";
import {
  Bot,
  X,
  Send,
  CloudSun,
  Volume2,
  VolumeX,
  Sparkles,
  LoaderCircle
} from "lucide-react";

import { apiUrl } from "../lib/api";

const welcome = {
  role: "assistant",
  content:
    "Hey! 👋 I'm your Weather AI assistant. Ask me about the weather, forecasts, or anything else. Search for a city first and I'll use its weather data to help you."
};

// Original synthesized arrival sound
function playArrivalChime() {
  try {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    const audio = new AudioContextClass();

    const play = () => {
      const now = audio.currentTime;
      const master = audio.createGain();

      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(0.15, now + 0.08);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 1);
      master.connect(audio.destination);

      // Falling swoosh
      const swoosh = audio.createOscillator();
      const swooshGain = audio.createGain();

      swoosh.type = "sine";
      swoosh.frequency.setValueAtTime(600, now);
      swoosh.frequency.exponentialRampToValueAtTime(180, now + 0.4);

      swooshGain.gain.setValueAtTime(0.0001, now);
      swooshGain.gain.linearRampToValueAtTime(0.25, now + 0.1);
      swooshGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);

      swoosh.connect(swooshGain);
      swooshGain.connect(master);

      swoosh.start(now);
      swoosh.stop(now + 0.42);

      // Two-note chime
      [660, 880].forEach((frequency, index) => {
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        const start = now + 0.35 + index * 0.12;

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.12, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);

        oscillator.connect(gain);
        gain.connect(master);

        oscillator.start(start);
        oscillator.stop(start + 0.6);
      });

      window.setTimeout(() => {
        audio.close().catch(() => {});
      }, 1800);
    };

    if (audio.state === "suspended") {
      audio.resume().then(play).catch(() => {});
    } else {
      play();
    }
  } catch (error) {
    console.warn("Audio unavailable:", error);
  }
}

export default function WeatherAI({ weather, forecast }) {
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(true);

  const [messages, setMessages] = useState([welcome]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // Show launcher after 4 seconds
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(true);

      if (soundOn) {
        playArrivalChime();
      }
    }, 4000);

    return () => window.clearTimeout(timer);
  }, []);

  // Scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, sending]);

  // Focus input when chat opens
  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  async function sendMessage(event) {
    event.preventDefault();

    const text = input.trim();

    if (!text || sending) return;

    const nextMessages = [
      ...messages,
      { role: "user", content: text }
    ];

    setMessages(nextMessages);
    setInput("");
    setSending(true);

    try {
      const response = await fetch(apiUrl("/api/ai/chat"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: text,

          history: nextMessages
            .slice(-9, -1)
            .filter(message => message.content !== welcome.content),

          weather: weather
            ? {
                city: weather.name,
                country: weather.sys?.country,
                temperatureC: weather.main?.temp,
                feelsLikeC: weather.main?.feels_like,
                condition: weather.weather?.[0]?.description,
                humidity: weather.main?.humidity,
                windSpeedMps: weather.wind?.speed
              }
            : null,

          forecast: (forecast || []).map(day => ({
            date: day.date,
            description: day.description,
            minC: day.min,
            maxC: day.max
          }))
        })
      });

      const raw = await response.text();

      let data;

      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        console.error("Invalid backend response:", raw);
        throw new Error("Backend returned an invalid response.");
      }

      if (!response.ok) {
        throw new Error(
          data.error || `Server error: ${response.status}`
        );
      }

      if (!data.reply) {
        throw new Error("AI returned an empty reply.");
      }

      setMessages(current => [
        ...current,
        {
          role: "assistant",
          content: data.reply
        }
      ]);

    } catch (error) {
      console.error("Weather AI error:", error);

      setMessages(current => [
        ...current,
        {
          role: "assistant",
          content: `Sorry! ${error.message}`
        }
      ]);

    } finally {
      setSending(false);
    }
  }

  if (!visible) return null;

  return (
    <>
      {open && (
        <section className="ai-panel" aria-label="Weather AI chat">

          <header className="ai-header">
            <div className="ai-avatar">
              <Bot size={22} />
            </div>

            <div className="ai-title">
              <strong>Weather AI</strong>
              <span><i /> AI assistant</span>
            </div>

            <button
              className="icon-button"
              onClick={() => {
                if (!soundOn) {
                  playArrivalChime();
                }

                setSoundOn(value => !value);
              }}
              aria-label="Toggle sound"
              title="Toggle sound"
            >
              {soundOn
                ? <Volume2 size={18} />
                : <VolumeX size={18} />
              }
            </button>

            <button
              className="icon-button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
            >
              <X size={20} />
            </button>
          </header>

          <div className="ai-context">
            <CloudSun size={16} />

            {weather
              ? `Using ${weather.name}, ${weather.sys?.country || ""} weather`
              : "Search a city to give me live weather context"
            }
          </div>

          <div className="ai-messages">

            {messages.map((message, index) => (
              <div
                className={`message-row ${message.role}`}
                key={`${index}-${message.role}`}
              >
                <div className="message-bubble">
                  {message.content}
                </div>
              </div>
            ))}

            {sending && (
              <div className="message-row assistant">
                <div className="message-bubble typing">
                  <LoaderCircle size={15} />
                  Thinking...
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          <form
            className="ai-input-form"
            onSubmit={sendMessage}
          >
            <input
              ref={inputRef}
              value={input}
              onChange={event => setInput(event.target.value)}
              placeholder="Ask me anything..."
              aria-label="Message Weather AI"
              maxLength={1200}
            />

            <button
              type="submit"
              disabled={!input.trim() || sending}
              aria-label="Send message"
            >
              <Send size={18} />
            </button>
          </form>

          <p className="ai-footnote">
            AI can make mistakes. Check important weather decisions
            against official forecasts.
          </p>

        </section>
      )}

      <button
        className={`ai-launcher ${open ? "is-open" : ""}`}
        onClick={() => setOpen(value => !value)}
        aria-label={open ? "Close Weather AI" : "Open Weather AI"}
        title="Chat with Weather AI"
      >
        {open
          ? <X size={27} />
          : (
            <>
              <Bot size={29} />
              <span className="launcher-sparkle">
                <Sparkles size={13} />
              </span>
            </>
          )
        }
      </button>
    </>
  );
}
