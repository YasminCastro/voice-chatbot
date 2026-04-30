import { useState, useEffect } from "react";
import "./App.css";
import {
  stopTranscription,
  startRecord,
  setup,
  setProcessingCallback,
} from "./chatbot";

function App() {
  const [recording, setRecording] = useState(false);
  const [ready, setReady] = useState(false);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    setProcessingCallback(setProcessing);
    setup().then(() => setReady(true));
  }, []);

  async function handlePressStart() {
    setRecording(true);
    startRecord();
  }

  function handlePressEnd() {
    setRecording(false);
    stopTranscription();
  }

  return (
    <div id="center">
      <button
        type="button"
        className={`record-btn ${recording ? "recording" : ""} ${!ready || processing ? "loading" : ""}`}
        onMouseDown={handlePressStart}
        onMouseUp={handlePressEnd}
        onMouseLeave={handlePressEnd}
        onTouchStart={handlePressStart}
        onTouchEnd={handlePressEnd}
        aria-label="Segure para gravar"
        disabled={!ready || processing}
      >
        <span className="mic-icon">{!ready || processing ? "⏳" : "🎙"}</span>
      </button>
      <p className="record-label">
        {!ready
          ? "Carregando..."
          : processing
            ? "Processando..."
            : recording
              ? "Gravando..."
              : "Segure para gravar"}
      </p>
    </div>
  );
}

export default App;
