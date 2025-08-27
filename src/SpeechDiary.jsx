import React, { useState, useRef } from "react";
import {
  Box,
  Button,
  Typography,
  Paper,
  TextField,
  CircularProgress,
} from "@mui/material";
import MicIcon from "@mui/icons-material/Mic";
import StopIcon from "@mui/icons-material/Stop";

const SpeechDiary = () => {
  const [isListening, setIsListening] = useState(false);
  const [finalTranscript, setFinalTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [error, setError] = useState("");
  const recognitionRef = useRef(null);

  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  const startListening = () => {
    if (!SpeechRecognition) {
      setError("Your browser does not support Speech Recognition.");
      return;
    }
    setError("");
    setFinalTranscript("");
    setInterimTranscript("");

    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = "en-US";

    recognitionRef.current.onstart = () => setIsListening(true);

    recognitionRef.current.onerror = (event) => {
      setError("Error occurred in recognition: " + event.error);
      setIsListening(false);
    };

    recognitionRef.current.onend = () => setIsListening(false);

    recognitionRef.current.onresult = (event) => {
      let interim = "";
      let final = finalTranscript;

      for (let i = event.resultIndex; i < event.results.length; i++) {
        let transcript = event.results[i][0].transcript;

        transcript = transcript
          .replace(/\scomma\s/gi, ", ")
          .replace(/\speriod\s/gi, ". ")
          .replace(/\squestion mark\s/gi, "? ")
          .replace(/\sexclamation point\s/gi, "! ")
          .replace(/\scolon\s/gi, ": ")
          .replace(/\ssemicolon\s/gi, "; ")
          .replace(/\snew line\s/gi, "\n");

        if (event.results[i].isFinal) {
          final += transcript;
        } else {
          interim += transcript;
        }
      }
      setInterimTranscript(interim);
      setFinalTranscript(final);
    };

    recognitionRef.current.start();
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#f3f4f6",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        p: 3,
      }}
    >
      <Paper
        elevation={10}
        sx={{
          width: "100%",
          maxWidth: 600,
          p: 4,
          borderRadius: 3,
          bgcolor: "#ffffff",
          boxShadow: "0 12px 30px rgba(0,0,0,0.1)",
        }}
      >
        <Typography
          variant="h4"
          color="primary"
          fontWeight="700"
          align="center"
          gutterBottom
        >
          Voice Diary
        </Typography>

        <TextField
          multiline
          minRows={7}
          maxRows={12}
          fullWidth
          variant="outlined"
          placeholder="Your spoken words will appear here. You can also edit the text."
          value={finalTranscript + interimTranscript}
          onChange={(e) => setFinalTranscript(e.target.value)}
          sx={{ mb: 3, fontSize: 16, lineHeight: 1.5 }}
        />

        <Box sx={{ display: "flex", justifyContent: "center", gap: 3, mb: 2 }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<MicIcon />}
            onClick={startListening}
            disabled={isListening}
            size="large"
            sx={{ borderRadius: 2, px: 4 }}
          >
            {isListening ? "Listening..." : "Start Speaking"}
          </Button>
          <Button
            variant="outlined"
            color="error"
            startIcon={<StopIcon />}
            onClick={stopListening}
            disabled={!isListening}
            size="large"
            sx={{ borderRadius: 2, px: 4 }}
          >
            Stop
          </Button>
        </Box>

        {error && (
          <Typography
            variant="body2"
            color="error"
            align="center"
            sx={{ fontWeight: 600, mb: 2 }}
          >
            {error}
          </Typography>
        )}

        <Typography
          variant="body2"
          color="text.secondary"
          align="center"
          sx={{ fontStyle: "italic" }}
        >
          Say “comma”, “period”, “question mark”, or “new line” to add punctuation.
        </Typography>
      </Paper>
    </Box>
  );
};

export default SpeechDiary;
