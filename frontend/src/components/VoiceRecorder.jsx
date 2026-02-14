/**
 * Vakilix++ — Voice Recorder Component
 * Mic button with pulsing animation for recording state.
 */

import { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import useAppStore from '../store/appStore';

export default function VoiceRecorder() {
  const { askVoiceQuestion, chatLoading, analysis } = useAppStore();
  const [recording, setRecording] = useState(false);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4',
      });

      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: mediaRecorder.mimeType });
        stream.getTracks().forEach((track) => track.stop());

        try {
          await askVoiceQuestion(blob);
        } catch (err) {
          console.error('Voice QA failed:', err);
        }
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setRecording(true);

      // Auto-stop after 30 seconds
      setTimeout(() => {
        if (mediaRecorderRef.current?.state === 'recording') {
          stopRecording();
        }
      }, 30000);
    } catch (err) {
      console.error('Microphone access denied:', err);
      alert('Please allow microphone access to use voice questions.');
    }
  }, [askVoiceQuestion]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  }, []);

  const toggleRecording = () => {
    if (recording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  if (!analysis) return null;

  return (
    <motion.button
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={toggleRecording}
      disabled={chatLoading}
      className={`
        w-14 h-14 rounded-full flex items-center justify-center
        shadow-lg transition-all duration-200
        focus:outline-none focus:ring-4
        ${recording
          ? 'bg-red-500 hover:bg-red-600 focus:ring-red-300 voice-recording'
          : chatLoading
          ? 'bg-gray-400 cursor-not-allowed'
          : 'bg-primary hover:bg-blue-700 focus:ring-blue-300'
        }
      `}
      title={recording ? 'Stop recording' : 'Start voice question'}
    >
      {chatLoading ? (
        <Loader2 className="w-6 h-6 text-white animate-spin" />
      ) : recording ? (
        <MicOff className="w-6 h-6 text-white" />
      ) : (
        <Mic className="w-6 h-6 text-white" />
      )}
    </motion.button>
  );
}
