import { useState, useEffect, useRef } from "react";
import "./App.css";

type TimerMode = "work" | "break";

const WORK_TIME = 25 * 60;
const BREAK_TIME = 5 * 60;

function App() {
  const [taskName, setTaskName] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [mode, setMode] = useState<TimerMode>("work");
  const [timeLeft, setTimeLeft] = useState(WORK_TIME);
  const [isRunning, setIsRunning] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!isRunning || timeLeft <= 0) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          playNotification();
          setIsRunning(false);
          const newMode = mode === "work" ? "break" : "work";
          setMode(newMode);
          return newMode === "work" ? WORK_TIME : BREAK_TIME;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, timeLeft, mode]);

  // Keyboard shortcuts effect
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" && !isEditing) {
        e.preventDefault();
        setIsRunning((prev) => !prev);
      }
      if (e.code === "Escape") {
        e.preventDefault();
        handleClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isEditing]);

  // Auto-focus input when editing
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  // Utility: Format seconds to MM:SS
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Play notification sound when timer completes
  const playNotification = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio(
        'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjGL0fPTgjMGHm7A7+OZURE'
      );
    }
    audioRef.current.play().catch(() => {
      console.log(`${mode === "work" ? "Work" : "Break"} session completed!`);
    });
  };

  // Close the application window
  const handleClose = async () => {
    try {
      const { getCurrentWindow } = await import("@tauri-apps/api/window");
      await getCurrentWindow().close();
    } catch (error) {
      console.error("Failed to close window:", error);
    }
  };

  return (
    <div className="app-container" data-tauri-drag-region>
      {/* Close Button */}
      <button onClick={handleClose} className="close-button" title="Close (Esc)">
        ✕
      </button>
      
      {/* Timer Display */}
      <div className="timer-display" data-tauri-drag-region>
        {formatTime(timeLeft)}
      </div>

      {/* Mode Indicator */}
      <div className="mode-indicator" data-tauri-drag-region>
        {mode === "work" ? "🎯 Focus" : "☕ Break"}
      </div>

      {/* Task Section */}
      <div className="task-section" data-tauri-drag-region>
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
            onBlur={() => setIsEditing(false)}
            onKeyDown={(e) => e.key === "Enter" && setIsEditing(false)}
            className="task-input"
            placeholder="Enter task..."
          />
        ) : (
          <div 
            onClick={() => !isRunning && setIsEditing(true)} 
            className="task-display"
          >
            {taskName || "Click to set task"}
          </div>
        )}
      </div>

      {/* Play/Pause Button */}
      <button 
        onClick={() => setIsRunning(!isRunning)} 
        className={`control-button ${isRunning ? "running" : ""}`}
        title={isRunning ? "Pause (Space)" : "Start (Space)"}
      >
        {isRunning ? "⏸" : "▶"}
      </button>
    </div>
  );
}

export default App;