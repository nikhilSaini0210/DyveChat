import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Bold,
  Italic,
  Undo,
  Redo,
  Link,
  List,
  ListOrdered,
  Code,
  Code2,
  Smile,
  AtSign,
  Video,
  Mic,
  Send,
  ChevronDown,
  Plus,
  Type,
  X,
  Image,
  File,
  ExternalLink,
  Loader,
  Check,
  Play,
  Pause,
  Square,
  Camera,
  MicOff,
  VideoOff,
} from "lucide-react";
import EmojiPicker from "emoji-picker-react";
import { onEmitSocket } from "../../service/Sockets/socket";
import { SOCKET_EVENTS } from "../../service/config";
import { useSelector } from "react-redux";
import { workspaceProfile } from "../../store/workspaceProfile/slice";
import { user } from "../../store/auth/slice";

/**
 * Enhanced InputBox component with rich text editing capabilities and audio/video recording
 * Displays bold and italic formatting visually while hiding markdown symbols
 *
 * Alternative Libraries you can use for better file handling:
 * 1. npm install file-saver - for downloading/saving files
 * 2. npm install recordrtc - advanced recording library with more features
 * 3. npm install file-api - polyfill for File API support
 * 4. npm install jszip - for handling multiple files
 *
 * Example with RecordRTC:
 * import RecordRTC from 'recordrtc';
 * const recorder = new RecordRTC(stream, { type: 'audio' });
 */
export default function EnhancedInputBox({
  setNewMessage,
  newMessageToMember,
  newMessage,
  senderTo,
  threadsMessages,
  // Props to manage attachments from the parent component
  attachments = [],
  setAttachments = () => {},
  // Prop to handle sending messages
  onSendMessage = () => {},
  typeId,
  isType,
}) {
  // Format tracking states
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isCode, setIsCode] = useState(false);
  const [isCodeBlock, setIsCodeBlock] = useState(false);
  const [isInList, setIsInList] = useState(false);
  const [listType, setListType] = useState(null); // 'ordered' or 'unordered'
  const [listItemCounter, setListItemCounter] = useState(1); // For ordered lists

  // Selection and formatting states
  const [selectionStart, setSelectionStart] = useState(0);
  const [selectionEnd, setSelectionEnd] = useState(0);
  const [activeFormats, setActiveFormats] = useState([]);

  // History tracking
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // UI states
  const [isDragging, setIsDragging] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [linkPreviews, setLinkPreviews] = useState([]);
  const [fetchingPreview, setFetchingPreview] = useState(false);
  const [showToolbar, setShowToolbar] = useState(true);

  // Recording states
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordingType, setRecordingType] = useState(null); // 'audio' or 'video'
  const [isPaused, setIsPaused] = useState(false);
  const [showVideoPreview, setShowVideoPreview] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [recordedChunks, setRecordedChunks] = useState([]);
  const [stream, setStream] = useState(null);
  const [recordingError, setRecordingError] = useState(null);

  // Replace the displayFormattedText state with cursorPosition state
  const [cursorPosition, setCursorPosition] = useState({ start: 0, end: 0 });

  // Redux selectors
  const { workspaceProfileInfo } = useSelector(workspaceProfile);
  const { userInfo } = useSelector(user);

  // Refs
  const inputRef = useRef(null);
  const editableRef = useRef(null);
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const emojiPickerRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const cursorUpdateTimeoutRef = useRef(null);
  const videoPreviewRef = useRef(null);
  const recordingIntervalRef = useRef(null);

  // Detect dark mode
  const detectDarkMode = useCallback(() => {
    const isDark =
      document.documentElement.classList.contains("dark") ||
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    setIsDarkMode(isDark);
  }, []);

  // Auto-resize textarea function
  const autoResizeTextarea = () => {
    if (!inputRef.current) return;

    // Reset height temporarily to get the correct scrollHeight
    inputRef.current.style.height = "auto";

    // Get the scrollHeight and set the new height
    const scrollHeight = inputRef.current.scrollHeight;

    // Set the height with a max of 400px
    inputRef.current.style.height = `${Math.min(scrollHeight, 400)}px`;
  };

  // Track cursor position when it changes
  const trackCursorPosition = () => {
    if (!inputRef.current) return;

    const start = inputRef.current.selectionStart;
    const end = inputRef.current.selectionEnd;

    setCursorPosition({ start, end });
    setSelectionStart(start);
    setSelectionEnd(end);

    // Detect active formats at cursor position
    detectActiveFormats();
  };

  // Detect active formats at cursor position
  const detectActiveFormats = () => {
    if (!inputRef.current) return;

    const start = inputRef.current.selectionStart;
    const end = inputRef.current.selectionEnd;
    const text = newMessage;

    const formats = [];

    // Check if selection is within bold marks
    const boldRegex = /\*\*(.*?)\*\*/g;
    let boldMatch;
    while ((boldMatch = boldRegex.exec(text)) !== null) {
      const matchStart = boldMatch.index;
      const matchEnd = matchStart + boldMatch[0].length;

      if (start >= matchStart && end <= matchEnd) {
        formats.push("bold");
        break;
      }
    }

    // Check if selection is within italic marks
    const italicRegex = /_(.*?)_/g;
    let italicMatch;
    while ((italicMatch = italicRegex.exec(text)) !== null) {
      const matchStart = italicMatch.index;
      const matchEnd = matchStart + italicMatch[0].length;

      if (start >= matchStart && end <= matchEnd) {
        formats.push("italic");
        break;
      }
    }

    // Update active formats
    setActiveFormats(formats);
    setIsBold(formats.includes("bold"));
    setIsItalic(formats.includes("italic"));
  };

  // Check browser capabilities on component mount
  useEffect(() => {
    // Log browser capabilities for debugging
    console.log("Browser recording capabilities:", {
      hasMediaDevices: !!navigator.mediaDevices,
      hasGetUserMedia: !!navigator.mediaDevices?.getUserMedia,
      hasMediaRecorder: !!window.MediaRecorder,
      hasFileConstructor: typeof File !== "undefined",
      supportedVideoTypes: [
        "video/webm;codecs=vp9,opus",
        "video/webm;codecs=vp8,opus",
        "video/webm",
        "video/mp4",
      ].filter((type) => window.MediaRecorder?.isTypeSupported?.(type)),
      supportedAudioTypes: [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/ogg",
      ].filter((type) => window.MediaRecorder?.isTypeSupported?.(type)),
    });
  }, []);

  // Initialize dark mode detection
  useEffect(() => {
    detectDarkMode();

    // Listen for class changes on the HTML element (for theme toggles)
    const observer = new MutationObserver(detectDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    // Listen for system preference changes
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => detectDarkMode();

    // Add listener based on browser support
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", handleChange);
    } else {
      // Fallback for older browsers
      mediaQuery.addListener(handleChange);
    }

    return () => {
      observer.disconnect();
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener("change", handleChange);
      } else {
        mediaQuery.removeListener(handleChange);
      }
    };
  }, [detectDarkMode]);

  // Track history for undo/redo
  useEffect(() => {
    if (
      newMessage &&
      (history.length === 0 || history[history.length - 1] !== newMessage)
    ) {
      setHistory((prev) => [...prev.slice(0, historyIndex + 1), newMessage]);
      setHistoryIndex((prev) => prev + 1);
    }
  }, [newMessage, history, historyIndex]);

  // Auto-resize the textarea when the content changes
  useEffect(() => {
    autoResizeTextarea();
  }, [newMessage]);

  // Set up event listeners for cursor tracking
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
      autoResizeTextarea();

      // Set up selection tracking
      const input = inputRef.current;

      const handleSelectionChange = () => {
        // Use requestAnimationFrame to avoid performance issues
        if (cursorUpdateTimeoutRef.current) {
          cancelAnimationFrame(cursorUpdateTimeoutRef.current);
        }
        cursorUpdateTimeoutRef.current =
          requestAnimationFrame(trackCursorPosition);
      };

      input.addEventListener("mouseup", handleSelectionChange);
      input.addEventListener("keyup", handleSelectionChange);
      input.addEventListener("click", handleSelectionChange);
      input.addEventListener("focus", handleSelectionChange);

      // Initial tracking
      trackCursorPosition();

      return () => {
        input.removeEventListener("mouseup", handleSelectionChange);
        input.removeEventListener("keyup", handleSelectionChange);
        input.removeEventListener("click", handleSelectionChange);
        input.removeEventListener("focus", handleSelectionChange);

        if (cursorUpdateTimeoutRef.current) {
          cancelAnimationFrame(cursorUpdateTimeoutRef.current);
        }
      };
    }
  }, []);

  // Close emoji picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        emojiPickerRef.current &&
        !emojiPickerRef.current.contains(event.target) &&
        event.target.id !== "emoji-button"
      ) {
        setShowEmojiPicker(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Detect if cursor is within a list context
  useEffect(() => {
    if (!inputRef.current) return;

    const checkForList = () => {
      const cursorPos = inputRef.current.selectionStart;
      const textBeforeCursor = newMessage.substring(0, cursorPos);
      const lines = textBeforeCursor.split("\n");
      const currentLine = lines[lines.length - 1];

      // Check if the current line starts with list markers
      const isUnorderedListItem = /^\s*[-*•]\s/.test(currentLine);
      const isOrderedListItem = /^\s*\d+\.\s/.test(currentLine);

      setIsInList(isUnorderedListItem || isOrderedListItem);

      if (isOrderedListItem) {
        setListType("ordered");
        // Extract the current number
        const match = currentLine.match(/^\s*(\d+)\.\s/);
        if (match) {
          setListItemCounter(parseInt(match[1], 10) + 1);
        }
      } else if (isUnorderedListItem) {
        setListType("unordered");
      } else {
        setListType(null);
        setListItemCounter(1);
      }
    };

    // Set up event listeners for cursor movement and edits
    const textarea = inputRef.current;
    textarea.addEventListener("click", checkForList);
    textarea.addEventListener("keyup", checkForList);

    return () => {
      textarea.removeEventListener("click", checkForList);
      textarea.removeEventListener("keyup", checkForList);
    };
  }, [newMessage]);

  // Recording timer
  useEffect(() => {
    if (isRecording && !isPaused) {
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime((prev) => {
          if (prev >= 300) {
            // 5 minutes = 300 seconds
            stopRecording();
            return 300;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
    }

    return () => {
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
    };
  }, [isRecording, isPaused]);

  // Drag and drop handlers
  useEffect(() => {
    const handleDragOver = (e) => {
      e.preventDefault();
      setIsDragging(true);
    };

    const handleDragLeave = () => {
      setIsDragging(false);
    };

    const handleDrop = (e) => {
      e.preventDefault();
      setIsDragging(false);

      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        handleFiles(e.dataTransfer.files);
      }
    };

    const textarea = inputRef.current;
    if (textarea) {
      textarea.addEventListener("dragover", handleDragOver);
      textarea.addEventListener("dragleave", handleDragLeave);
      textarea.addEventListener("drop", handleDrop);

      return () => {
        textarea.removeEventListener("dragover", handleDragOver);
        textarea.removeEventListener("dragleave", handleDragLeave);
        textarea.removeEventListener("drop", handleDrop);
      };
    }
  }, []);

  // Handle key combinations for lists
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Handle Shift+Enter for lists
      if (e.key === "Enter" && e.shiftKey && isInList) {
        e.preventDefault();

        const textarea = inputRef.current;
        const cursorPos = textarea.selectionStart;
        const textBeforeCursor = newMessage.substring(0, cursorPos);
        const textAfterCursor = newMessage.substring(cursorPos);

        // Get the current line's indentation and list marker
        const lines = textBeforeCursor.split("\n");
        const currentLine = lines[lines.length - 1];
        const indentation = currentLine.match(/^\s*/)[0];

        let newListItem;
        if (listType === "ordered") {
          newListItem = `\n${indentation}${listItemCounter}. `;
          setListItemCounter(listItemCounter + 1);
        } else {
          // Extract the bullet character used (-, *, or •)
          const bulletMatch = currentLine.match(/^\s*([-*•])\s/);
          const bullet = bulletMatch ? bulletMatch[1] : "-";
          newListItem = `\n${indentation}${bullet} `;
        }

        const newText = textBeforeCursor + newListItem + textAfterCursor;
        setNewMessage(newText);

        // Set cursor position after the new list marker
        setTimeout(() => {
          textarea.focus();
          const newPosition = cursorPos + newListItem.length;
          textarea.selectionStart = newPosition;
          textarea.selectionEnd = newPosition;
          trackCursorPosition();
        }, 0);
      }

      // Handle Tab/Shift+Tab for indentation in lists
      if (e.key === "Tab" && isInList) {
        e.preventDefault();

        const textarea = inputRef.current;
        const cursorPos = textarea.selectionStart;
        const textBeforeCursor = newMessage.substring(0, cursorPos);
        const textAfterCursor = newMessage.substring(cursorPos);

        // Get the current line
        const lines = textBeforeCursor.split("\n");
        const currentLineIndex = lines.length - 1;
        const currentLine = lines[currentLineIndex];

        if (e.shiftKey) {
          // Decrease indentation (Shift+Tab)
          if (/^\s{2,}/.test(currentLine)) {
            lines[currentLineIndex] = currentLine.replace(/^\s{2}/, "");
            const newText = lines.join("\n") + textAfterCursor;
            setNewMessage(newText);

            // Adjust cursor position
            setTimeout(() => {
              textarea.focus();
              textarea.selectionStart = cursorPos - 2;
              textarea.selectionEnd = cursorPos - 2;
              trackCursorPosition();
            }, 0);
          }
        } else {
          // Increase indentation (Tab)
          lines[currentLineIndex] = "  " + currentLine;
          const newText = lines.join("\n") + textAfterCursor;
          setNewMessage(newText);

          // Adjust cursor position
          setTimeout(() => {
            textarea.focus();
            textarea.selectionStart = cursorPos + 2;
            textarea.selectionEnd = cursorPos + 2;
            trackCursorPosition();
          }, 0);
        }
      }
    };

    const textarea = inputRef.current;
    if (textarea) {
      textarea.addEventListener("keydown", handleKeyDown);

      return () => {
        textarea.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [isInList, listType, listItemCounter, newMessage]);

  // Cleanup media stream on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
    };
  }, [stream]);

  // Helper function to convert markdown text to HTML for preview
  const convertMarkdownToHtml = (text) => {
    if (!text) return "";

    // Clone the text to avoid modifying the original
    let formattedText = text;

    // Replace bold markdown
    formattedText = formattedText.replace(
      /\*\*(.*?)\*\*/g,
      "<strong>$1</strong>"
    );

    // Replace italic markdown
    formattedText = formattedText.replace(/_(.*?)_/g, "<em>$1</em>");

    // Replace code blocks
    formattedText = formattedText.replace(/`(.*?)`/g, "<code>$1</code>");

    // Replace line breaks
    formattedText = formattedText.replace(/\n/g, "<br>");

    return formattedText;
  };

  // Helper function to get selected text
  const getSelectedText = () => {
    const textarea = inputRef.current;
    if (!textarea) return { text: "", start: 0, end: 0 };

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    return {
      text: newMessage.substring(start, end),
      start,
      end,
    };
  };

  // Helper function to check if cursor is at the beginning of a line
  const isCursorAtLineStart = () => {
    const textarea = inputRef.current;
    if (!textarea) return false;

    const cursorPos = textarea.selectionStart;

    // If at the very beginning of the text
    if (cursorPos === 0) return true;

    // Check if there's a newline just before the cursor
    const textBeforeCursor = newMessage.substring(0, cursorPos);
    const lastChar = textBeforeCursor.charAt(textBeforeCursor.length - 1);

    return lastChar === "\n";
  };

  // Helper function to check if the line before cursor is empty
  const isLineEmpty = () => {
    const textarea = inputRef.current;
    if (!textarea) return false;

    const cursorPos = textarea.selectionStart;
    const textBeforeCursor = newMessage.substring(0, cursorPos);

    // If at the beginning of the text
    if (cursorPos === 0) return true;

    // Split the text by lines and check if the current line is empty
    const lines = textBeforeCursor.split("\n");
    const currentLine = lines[lines.length - 1];

    return currentLine.trim() === "";
  };

  // Helper function to extract blob from file for uploads
  const getFileBlob = (file) => {
    // If it's our FileWrapper, get the internal blob
    if (file._blob) {
      return file._blob;
    }
    // If it's a regular File or Blob, return as-is
    return file;
  };

  // Helper function to convert file to uploadable format
  const processFileForUpload = async (attachment) => {
    try {
      // Get the actual file/blob
      const fileBlob = getFileBlob(attachment.file);

      // For recorded files, we need to handle them specially
      if (attachment.isRecorded) {
        // Create a FormData entry or convert to base64 for upload
        const reader = new FileReader();

        return new Promise((resolve) => {
          reader.onload = () => {
            resolve({
              filename: attachment.name,
              type: attachment.isVideo ? "video" : "audio",
              extension:
                attachment.name?.split(".").pop()?.toLowerCase() || "webm",
              data: reader.result, // base64 data
              size: attachment.size,
              duration: attachment.duration,
              isRecorded: true,
              recordedAt: attachment.recordedAt,
              // For video recordings, we might want to include dimensions
              ...(attachment.isVideo && {
                width: 1280, // Default from recording settings
                height: 720,
              }),
            });
          };
          reader.readAsDataURL(fileBlob);
        });
      } else {
        // Handle regular uploaded files
        return {
          filename: attachment.name,
          type: attachment.isImage
            ? "image"
            : attachment.isVideo
            ? "video"
            : attachment.isAudio
            ? "audio"
            : "file",
          extension: attachment.name?.split(".").pop()?.toLowerCase(),
          url: attachment.preview || "#",
          size: attachment.size,
          ...(attachment.duration && { duration: attachment.duration }),
        };
      }
    } catch (error) {
      console.error("Error processing file for upload:", error);
      return null;
    }
  };

  // Helper function to get supported MIME types
  const getSupportedMimeType = (type) => {
    const types =
      type === "video"
        ? [
            "video/webm;codecs=vp9,opus",
            "video/webm;codecs=vp8,opus",
            "video/webm;codecs=h264,opus",
            "video/webm",
            "video/mp4;codecs=h264,aac",
            "video/mp4",
          ]
        : [
            "audio/webm;codecs=opus",
            "audio/webm;codecs=vorbis",
            "audio/webm",
            "audio/mp4;codecs=aac",
            "audio/mp4",
            "audio/ogg;codecs=opus",
          ];

    for (const mimeType of types) {
      if (MediaRecorder.isTypeSupported(mimeType)) {
        console.log(`Using MIME type: ${mimeType}`);
        return mimeType;
      }
    }

    // Fallback to basic type
    const fallback = type === "video" ? "video/webm" : "audio/webm";
    console.warn(`No supported MIME type found, using fallback: ${fallback}`);
    return fallback;
  };

  // Helper function to check browser support for recording
  const checkRecordingSupport = () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return {
        supported: false,
        message:
          "Your browser does not support media recording. Please use a modern browser like Chrome, Firefox, or Safari.",
      };
    }

    if (!window.MediaRecorder) {
      return {
        supported: false,
        message:
          "MediaRecorder API is not supported in your browser. Please update your browser or try a different one.",
      };
    }

    // Check if any supported formats are available
    const hasAudioSupport = [
      "audio/webm;codecs=opus",
      "audio/webm",
      "audio/mp4",
      "audio/ogg",
    ].some((type) => MediaRecorder.isTypeSupported(type));

    const hasVideoSupport = [
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm",
      "video/mp4",
    ].some((type) => MediaRecorder.isTypeSupported(type));

    if (!hasAudioSupport && !hasVideoSupport) {
      return {
        supported: false,
        message:
          "No supported audio/video formats found. Your browser may be too old or have limited codec support.",
      };
    }

    return { supported: true, message: "" };
  };

  // Helper function to create a proper file from recorded blob
  const createRecordedFile = (blob, recordingType, recordingTime) => {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const extension = recordingType === "video" ? "webm" : "webm";
    const fileName = `${recordingType}-recording-${timestamp}.${extension}`;
    const mimeType = recordingType === "video" ? "video/webm" : "audio/webm";

    // Method 1: Try native File constructor
    if (typeof File !== "undefined") {
      try {
        const file = new File([blob], fileName, {
          type: mimeType,
          lastModified: Date.now(),
        });

        // Add custom properties safely
        file.isRecorded = true;
        file.recordingDuration = recordingTime;

        return file;
      } catch (error) {
        console.warn("File constructor failed, using wrapper approach:", error);
      }
    }

    // Method 2: Create a proper file wrapper class
    class FileWrapper {
      constructor(blob, name, options = {}) {
        this._blob = blob;
        this.name = name;
        this.type = options.type || blob.type;
        this.size = blob.size;
        this.lastModified = options.lastModified || Date.now();
        this.webkitRelativePath = "";

        // Custom properties
        this.isRecorded = true;
        this.recordingDuration = recordingTime;
      }

      // Implement File-like methods
      slice(start, end, contentType) {
        return this._blob.slice(start, end, contentType);
      }

      stream() {
        return this._blob.stream();
      }

      text() {
        return this._blob.text();
      }

      arrayBuffer() {
        return this._blob.arrayBuffer();
      }

      // Make it work with FormData
      valueOf() {
        return this._blob;
      }

      toString() {
        return `[object File]`;
      }

      // Ensure it's treated as a File
      get [Symbol.toStringTag]() {
        return "File";
      }
    }

    return new FileWrapper(blob, fileName, { type: mimeType });
  };

  // Recording functions
  const startAudioRecording = async () => {
    try {
      // Check browser support first
      const support = checkRecordingSupport();
      if (!support.supported) {
        setRecordingError(support.message);
        return;
      }

      setRecordingError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        },
      });

      setStream(mediaStream);
      setRecordingType("audio");
      setIsRecording(true);
      setRecordingTime(0);
      setRecordedChunks([]);

      // Choose the best available codec
      const mimeType = getSupportedMimeType("audio");

      const recorder = new MediaRecorder(mediaStream, { mimeType });

      recorder.ondataavailable = (event) => {
        console.log("Audio data available:", event.data.size, "bytes");
        if (event.data.size > 0) {
          setRecordedChunks((prev) => {
            const newChunks = [...prev, event.data];
            console.log("Total audio chunks:", newChunks.length);
            return newChunks;
          });
        }
      };

      recorder.onstop = () => {
        console.log("Audio recorder stopped");
        mediaStream.getTracks().forEach((track) => track.stop());
      };

      recorder.onerror = (event) => {
        console.error("MediaRecorder error:", event.error);
        setRecordingError("Recording failed: " + event.error.message);
        cancelRecording();
      };

      recorder.onstart = () => {
        console.log("Audio recording started");
      };

      setMediaRecorder(recorder);
      // Start recording with timeslice to ensure data is captured regularly
      recorder.start(1000); // Capture data every 1 second
    } catch (error) {
      console.error("Error starting audio recording:", error);
      if (error.name === "NotAllowedError") {
        setRecordingError(
          "Microphone access denied. Please allow microphone permissions and try again."
        );
      } else if (error.name === "NotFoundError") {
        setRecordingError(
          "No microphone found. Please connect a microphone and try again."
        );
      } else {
        setRecordingError("Failed to start audio recording: " + error.message);
      }
    }
  };

  // Updated startVideoRecording function with proper video preview handling
  const startVideoRecording = async () => {
    try {
      // Check browser support first
      const support = checkRecordingSupport();
      if (!support.supported) {
        setRecordingError(support.message);
        return;
      }

      setRecordingError(null);

      // Get user media first
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 },
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        },
      });

      // Set stream state first
      setStream(mediaStream);
      setRecordingType("video");
      setIsRecording(true);
      setShowVideoPreview(true);
      setRecordingTime(0);
      setRecordedChunks([]);

      // Use setTimeout to ensure the video element is rendered before setting the stream
      setTimeout(() => {
        if (videoPreviewRef.current && mediaStream) {
          videoPreviewRef.current.srcObject = mediaStream;

          // Ensure video starts playing
          videoPreviewRef.current.onloadedmetadata = () => {
            videoPreviewRef.current.play().catch((error) => {
              console.error("Error playing video preview:", error);
            });
          };
        }
      }, 100);

      // Choose the best available codec
      const mimeType = getSupportedMimeType("video");

      const recorder = new MediaRecorder(mediaStream, { mimeType });

      recorder.ondataavailable = (event) => {
        console.log("Video data available:", event.data.size, "bytes");
        if (event.data.size > 0) {
          setRecordedChunks((prev) => {
            const newChunks = [...prev, event.data];
            console.log("Total video chunks:", newChunks.length);
            return newChunks;
          });
        }
      };

      recorder.onstop = () => {
        console.log("Video recorder stopped");
        mediaStream.getTracks().forEach((track) => track.stop());
        setShowVideoPreview(false);
      };

      recorder.onerror = (event) => {
        console.error("MediaRecorder error:", event.error);
        setRecordingError("Recording failed: " + event.error.message);
        cancelRecording();
      };

      recorder.onstart = () => {
        console.log("Video recording started");
      };

      setMediaRecorder(recorder);
      // Start recording with timeslice to ensure data is captured regularly
      recorder.start(1000); // Capture data every 1 second
    } catch (error) {
      console.error("Error starting video recording:", error);
      if (error.name === "NotAllowedError") {
        setRecordingError(
          "Camera/microphone access denied. Please allow permissions and try again."
        );
      } else if (error.name === "NotFoundError") {
        setRecordingError(
          "No camera/microphone found. Please connect devices and try again."
        );
      } else {
        setRecordingError("Failed to start video recording: " + error.message);
      }
    }
  };

  const pauseRecording = () => {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.pause();
      setIsPaused(true);
    }
  };

  const resumeRecording = () => {
    if (mediaRecorder && mediaRecorder.state === "paused") {
      mediaRecorder.resume();
      setIsPaused(false);
    }
  };

  const stopRecording = () => {
    console.log("Stopping recording...", {
      recordingType,
      chunksCount: recordedChunks.length,
      recorderState: mediaRecorder?.state,
    });

    // Force data collection before stopping
    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.requestData(); // Force collection of any pending data

      setTimeout(() => {
        if (mediaRecorder.state !== "inactive") {
          mediaRecorder.stop();
        }
      }, 100);
    } else if (mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
    }

    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }

    // Give MediaRecorder more time to finish and fire final ondataavailable
    setTimeout(() => {
      console.log("Processing recorded chunks:", recordedChunks.length);

      if (recordedChunks.length === 0) {
        console.error("No recorded chunks available");
        setRecordingError(
          "Recording failed - no data captured. Try recording for at least 2-3 seconds."
        );

        // Reset recording states
        setIsRecording(false);
        setIsPaused(false);
        setRecordingTime(0);
        setRecordingType(null);
        setMediaRecorder(null);
        setRecordedChunks([]);
        setShowVideoPreview(false);
        return;
      }

      try {
        // Use the same MIME type that was used for recording
        // const mimeType = getSupportedMimeType(recordingType);
        // const blob = new Blob(recordedChunks, { type: mimeType });

        // console.log('Created blob:', {
        //   size: blob.size,
        //   type: blob.type,
        //   chunksUsed: recordedChunks.length
        // });

        // if (blob.size === 0) {
        //   setRecordingError('Recording failed - empty file created. Please try again.');
        //   return;
        // }

        // // Create file using robust wrapper method
        // // const file = createRecordedFile(blob, recordingType, recordingTime);

        // console.log('File created successfully:', {
        //   name: file.name,
        //   type: file.type,
        //   size: file.size,
        //   constructor: file.constructor.name,
        // //   isRecorded: file.isRecorded
        // });

        // Create preview URL for the recorded file

        // Create a Blob from the recorded chunks
        const mimeType = getSupportedMimeType(recordingType);
        const blob = new Blob(recordedChunks, { type: mimeType });

        let recordedFile;
        let fileName = `${recordingType}-recording-${Date.now()}.${
          recordingType === "video" ? "webm" : "webm"
        }`;
        try {
          recordedFile = new File([blob], fileName, { type: mimeType });
        } catch (e) {
          // Fallback: use the Blob directly if File is not available
          recordedFile = blob;
          recordedFile.name = fileName;
        }

        // Add custom properties if needed
        recordedFile.isRecorded = true;
        recordedFile.recordingDuration = recordingTime;

        const preview = URL.createObjectURL(blob);

        const attachment = {
          id: Date.now() + Math.random().toString(36).substr(2, 9),
          file: recordedFile, // File object or FileWrapper
          name: recordedFile.name || fileName,
          type: recordedFile.type || mimeType,
          size: recordedFile.size,
          preview: preview,
          isVideo: recordingType === "video",
          isAudio: recordingType === "audio",
          duration: recordingTime,
          // Add metadata for better handling
          recordedAt: new Date().toISOString(),
          recordingDuration: recordingTime,
          isRecorded: true, // Flag to identify recorded files
        };

        setAttachments((prev) => [...prev, attachment]);

        // Show success message
        console.log(`${recordingType} recording completed successfully:`, {
          fileName: recordedFile.name,
          size: (blob.size / 1024 / 1024).toFixed(2) + "MB",
          duration: formatTime(recordingTime),
          type: recordingType,
          fileWrapper: recordedFile.constructor.name,
        });
      } catch (error) {
        console.error("Error processing recording:", error);
        setRecordingError("Failed to process recording: " + error.message);
      }

      // Reset recording states
      setIsRecording(false);
      setIsPaused(false);
      setRecordingTime(0);
      setRecordingType(null);
      setMediaRecorder(null);
      setRecordedChunks([]);
      setShowVideoPreview(false);
    }, 1000); // Increased timeout to ensure all data is captured
  };

  const cancelRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
    }

    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }

    // Reset states without creating attachment
    setIsRecording(false);
    setIsPaused(false);
    setRecordingTime(0);
    setRecordingType(null);
    setMediaRecorder(null);
    setRecordedChunks([]);
    setShowVideoPreview(false);
  };

  // Helper function to insert or wrap text with proper selection restoration
  const insertOrWrapText = (prefix, suffix = "") => {
    const textarea = inputRef.current;
    if (!textarea) return;

    const { text, start, end } = getSelectedText();

    // If there's already formatting, check if we should remove it instead
    // For example, if text is already bold and user clicks bold button
    if (text && prefix === "**" && suffix === "**") {
      if (isBold) {
        // Find the full bold text including markers
        const fullText = newMessage;
        const boldRegex = /\*\*(.*?)\*\*/g;
        let match;
        while ((match = boldRegex.exec(fullText)) !== null) {
          const matchStart = match.index;
          const matchEnd = matchStart + match[0].length;
          const innerText = match[1];

          // Check if our selection is inside this bold text
          if (start >= matchStart && end <= matchEnd) {
            // Remove the bold markers
            const beforeBold = fullText.substring(0, matchStart);
            const afterBold = fullText.substring(matchEnd);
            const newText = beforeBold + innerText + afterBold;

            setNewMessage(newText);

            // Adjust selection position
            setTimeout(() => {
              textarea.focus();
              const newSelStart = start - 2;
              const newSelEnd = end - 2;
              textarea.selectionStart = newSelStart;
              textarea.selectionEnd = newSelEnd;
              trackCursorPosition();
            }, 0);

            setIsBold(false);
            return;
          }
        }
      }
    }

    // Same check for italic formatting
    if (text && prefix === "_" && suffix === "_") {
      if (isItalic) {
        // Find the full italic text including markers
        const fullText = newMessage;
        const italicRegex = /_(.*?)_/g;
        let match;
        while ((match = italicRegex.exec(fullText)) !== null) {
          const matchStart = match.index;
          const matchEnd = matchStart + match[0].length;
          const innerText = match[1];

          // Check if our selection is inside this italic text
          if (start >= matchStart && end <= matchEnd) {
            // Remove the italic markers
            const beforeItalic = fullText.substring(0, matchStart);
            const afterItalic = fullText.substring(matchEnd);
            const newText = beforeItalic + innerText + afterItalic;

            setNewMessage(newText);

            // Adjust selection position
            setTimeout(() => {
              textarea.focus();
              const newSelStart = start - 1;
              const newSelEnd = end - 1;
              textarea.selectionStart = newSelStart;
              textarea.selectionEnd = newSelEnd;
              trackCursorPosition();
            }, 0);

            setIsItalic(false);
            return;
          }
        }
      }
    }

    // Normal insert or wrap
    const beforeText = newMessage.substring(0, start);
    const afterText = newMessage.substring(end);

    // Create the new text with the formatting
    const newText = `${beforeText}${prefix}${text}${suffix}${afterText}`;
    setNewMessage(newText);

    // Set cursor position after operation
    setTimeout(() => {
      textarea.focus();
      if (text) {
        // If text was selected, place cursor after the formatted text
        textarea.selectionStart =
          start + prefix.length + text.length + suffix.length;
        textarea.selectionEnd =
          start + prefix.length + text.length + suffix.length;
      } else {
        // If no text was selected, place cursor between the formatting markers
        const cursorPos = start + prefix.length;
        textarea.selectionStart = cursorPos;
        textarea.selectionEnd = cursorPos;
      }
      trackCursorPosition();
    }, 0);
  };

  // File handling with parent state
  const handleFiles = (files) => {
    // Create attachments from the files
    const newAttachments = Array.from(files).map((file) => {
      // Generate a preview URL for image/video files
      const isImage = file.type.startsWith("image/");
      const isVideo = file.type.startsWith("video/");
      const isAudio = file.type.startsWith("audio/");
      const preview =
        isImage || isVideo || isAudio ? URL.createObjectURL(file) : null;

      return {
        id: Date.now() + Math.random().toString(36).substr(2, 9),
        file,
        name: file.name,
        type: file.type,
        size: file.size,
        preview,
        isImage,
        isVideo,
        isAudio,
      };
    });

    // Update the parent component's attachments state
    setAttachments([...attachments, ...newAttachments]);
  };

  // Remove attachment using parent state
  const removeAttachment = (id) => {
    setAttachments((prev) => {
      const updated = prev.filter((att) => att.id !== id);

      // Revoke object URLs to prevent memory leaks
      const removed = prev.find((att) => att.id === id);
      if (removed && removed.preview) {
        URL.revokeObjectURL(removed.preview);
      }

      return updated;
    });
  };

  // Remove link preview
  const removeLinkPreview = (url) => {
    setLinkPreviews((prev) => prev.filter((preview) => preview.url !== url));
  };

  // Formatting handlers
  const handleBoldClick = () => {
    const { text } = getSelectedText();

    // Toggle bold state for visual feedback
    setIsBold(!isBold);

    // Apply or remove bold formatting
    insertOrWrapText("**", "**");
  };

  const handleItalicClick = () => {
    const { text } = getSelectedText();

    // Toggle italic state for visual feedback
    setIsItalic(!isItalic);

    // Apply or remove italic formatting
    insertOrWrapText("_", "_");
  };

  const handleLinkClick = () => {
    const { text, start, end } = getSelectedText();

    if (text) {
      // If text is selected, wrap it in link markdown
      const url = prompt("Enter URL:", "https://");
      if (url) {
        insertOrWrapText(`[`, `](${url})`);
      }
    } else {
      // If no text is selected, insert a link template
      const linkText = prompt("Enter link text:", "Link text");
      const url = prompt("Enter URL:", "https://");

      if (linkText && url) {
        insertOrWrapText(`[${linkText}](${url})`);
      }
    }
  };

  const handleOrderedListClick = () => {
    const cursorPos = inputRef.current?.selectionStart || 0;
    const atLineStart = isCursorAtLineStart();
    const lineEmpty = isLineEmpty();

    // Check if already in a list
    if (isInList && listType === "ordered") {
      // Continue the list with the next number
      insertOrWrapText(`${listItemCounter}. `);
      setListItemCounter(listItemCounter + 1);
    } else {
      // Start a new list
      const prefix = atLineStart || lineEmpty ? "" : "\n";
      insertOrWrapText(`${prefix}1. `);
      setListType("ordered");
      setListItemCounter(2);
      setIsInList(true);
    }
  };

  const handleUnorderedListClick = () => {
    const cursorPos = inputRef.current?.selectionStart || 0;
    const atLineStart = isCursorAtLineStart();
    const lineEmpty = isLineEmpty();

    // Check if already in a list
    if (isInList && listType === "unordered") {
      // Continue the list with the same bullet
      insertOrWrapText(`- `);
    } else {
      // Start a new list
      const prefix = atLineStart || lineEmpty ? "" : "\n";
      insertOrWrapText(`${prefix}- `);
      setListType("unordered");
      setIsInList(true);
    }
  };

  const handleCodeClick = () => {
    setIsCode((prev) => !prev);
    insertOrWrapText("`", "`");
  };

  const handleCodeBlockClick = () => {
    setIsCodeBlock((prev) => !prev);
    insertOrWrapText("\n```\n", "\n```\n");
  };

  // Undo/Redo handlers
  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setNewMessage(history[historyIndex - 1]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setNewMessage(history[historyIndex + 1]);
    }
  };

  // File upload handlers
  const handleAttachmentClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageClick = () => {
    imageInputRef.current?.click();
  };

  const handleVideoClick = () => {
    videoInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
      // Reset the input so the same file can be selected again
      e.target.value = "";
    }
  };

  // Emoji and other handlers
  const handleEmojiClick = () => {
    // Toggle emoji picker
    setShowEmojiPicker((prev) => !prev);
  };

  // Updated handler for emoji-picker-react
  const handleEmojiSelect = (emojiData, event) => {
    // Insert the emoji at cursor position - emoji-picker-react uses emoji property
    insertOrWrapText(emojiData.emoji);
    // Close the picker
    setShowEmojiPicker(false);
  };

  const handleAtMentionClick = () => {
    insertOrWrapText("@");
  };

  const handleMicClick = () => {
    if (isRecording && recordingType === "audio") {
      if (isPaused) {
        resumeRecording();
      } else {
        pauseRecording();
      }
    } else if (isRecording) {
      // Stop other recording
      stopRecording();
      setTimeout(() => startAudioRecording(), 100);
    } else {
      startAudioRecording();
    }
  };

  const handleVideoRecordClick = () => {
    if (isRecording && recordingType === "video") {
      if (isPaused) {
        resumeRecording();
      } else {
        pauseRecording();
      }
    } else if (isRecording) {
      // Stop other recording
      stopRecording();
      setTimeout(() => startVideoRecording(), 100);
    } else {
      startVideoRecording();
    }
  };

  // Toggle toolbar visibility
  const handleTypeClick = () => {
    setShowToolbar((prev) => !prev);
    inputRef.current?.focus();
  };

  const handleTypingStatus = useCallback(
    (isTyping) => {
      if (isType === "DM" && typeId) {
        onEmitSocket({
          event: isTyping
            ? SOCKET_EVENTS.EMITTER.TYPING_START
            : SOCKET_EVENTS.EMITTER.TYPING_STOP,
          data: {
            dmId: typeId._id,
            userId: userInfo?._id,
          },
        });
      } else if (isType === "CHANNEL" && typeId) {
        onEmitSocket({
          event: isTyping
            ? SOCKET_EVENTS.EMITTER.CHANNEL_TYPING_START
            : SOCKET_EVENTS.EMITTER.CHANNEL_TYPING_STOP,
          data: {
            channelId: typeId._id,
            userId: userInfo?._id,
          },
        });
      }
    },
    [isType, typeId, userInfo?._id]
  );

  // Function to extract URLs from text
  const extractURLs = (text) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return text.match(urlRegex) || [];
  };

  // Function to fetch metadata for a URL using LinkPreview.net API
  const fetchLinkPreview = async (url) => {
    // Check if we already have a preview for this URL
    if (linkPreviews.find((preview) => preview.url === url)) {
      return;
    }

    setFetchingPreview(true);

    try {
      // Use the LinkPreview.net API
      const apiKey = "d5bbaf896c26d6d0390ad5ac751af6ae"; // Replace with your actual API key
      const apiUrl = `https://api.linkpreview.net/?key=${apiKey}&q=${encodeURIComponent(
        url
      )}`;

      const response = await fetch(apiUrl);

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();

      // Format the response
      const previewData = {
        url: url,
        title: data.title || "No title available",
        description: data.description || "No description available",
        image: data.image || null,
        domain: new URL(url).hostname,
      };

      // Add the preview to state
      setLinkPreviews((prev) => [...prev, previewData]);
    } catch (error) {
      console.error("Error fetching link preview:", error);

      // Fallback to a basic preview if the API fails
      const domain = new URL(url).hostname;
      setLinkPreviews((prev) => [
        ...prev,
        {
          url: url,
          title: domain,
          description: "Preview unavailable",
          image: null,
          domain: domain,
        },
      ]);
    } finally {
      setFetchingPreview(false);
    }
  };

  // Handle input changes and URL detection
  const handleInputChange = (e) => {
    const newValue = e.target.value;

    // Handle typing indicator
    if (newValue.length > 0) {
      // Clear any existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Emit typing start
      handleTypingStatus(true);

      // Set timeout to emit typing stop after 800ms of no input
      typingTimeoutRef.current = setTimeout(() => {
        handleTypingStatus(false);
      }, 400);
    }

    // Don't apply special handling if we're in the middle of undo/redo
    if (newMessage === newValue) return;

    // Check for pasted URL pattern - detect the problematic duplicated pattern
    const duplicateURLPattern = /(\S+)\[\1\]\(\1\)/g;
    if (duplicateURLPattern.test(newValue)) {
      // Fix the duplicated URL syntax
      const fixedValue = newValue.replace(
        duplicateURLPattern,
        (match, url) => url
      );
      setNewMessage(fixedValue);
      return;
    }

    // Check for any pasted URLs that aren't already being previewed
    const urls = extractURLs(newValue);
    // Only fetch preview for the last URL found (to avoid too many requests)
    if (urls.length > 0) {
      const lastUrl = urls[urls.length - 1];
      if (!linkPreviews.find((preview) => preview.url === lastUrl)) {
        fetchLinkPreview(lastUrl);
      }
    }

    // Store the new value
    setNewMessage(newValue);

    // Update cursor position tracking
    trackCursorPosition();

    // Auto-resize the textarea
    autoResizeTextarea();
  };

  // Handle sending messages with proper file upload support
  const handleSendMessage = async () => {
    if (newMessage.trim() || attachments.length > 0) {
      // Process attachments to ensure they're ready for sending
      const processedAttachments = attachments.map((attachment) => {
        // For recorded files, ensure we have all necessary metadata
        if (attachment.recordedAt) {
          // Option 1: Use the file directly (works with our FileWrapper)
          return {
            ...attachment,
            isRecorded: true,
            originalDuration:
              attachment.recordingDuration || attachment.duration,
          };
        }
        return attachment;
      });

      // Option 2: If you need FormData for upload (for server uploads), you can do this:
      // const formData = new FormData();
      // formData.append('message', newMessage);
      // processedAttachments.forEach((attachment, index) => {
      //   if (attachment.file) {
      //     // Works with both File objects and our FileWrapper class
      //     const fileBlob = getFileBlob(attachment.file);
      //     formData.append(`file_${index}`, fileBlob, attachment.name);
      //     formData.append(`file_${index}_metadata`, JSON.stringify({
      //       isRecorded: attachment.isRecorded,
      //       duration: attachment.duration,
      //       recordedAt: attachment.recordedAt
      //     }));
      //   }
      // });
      //
      // Example server upload:
      // fetch('/api/upload-message', {
      //   method: 'POST',
      //   body: formData
      // });

      // Option 3: Using a library like RecordRTC (install: npm install recordrtc)
      // import RecordRTC from 'recordrtc';
      // const recorder = new RecordRTC(stream, {
      //   type: 'audio',
      //   mimeType: 'audio/wav',
      //   recorderType: RecordRTC.StereoAudioRecorder
      // });
      // const blob = recorder.getBlob();
      // const file = new File([blob], 'recording.wav', { type: 'audio/wav' });

      // Call the parent's onSendMessage function
      onSendMessage({
        text: newMessage,
        attachments: processedAttachments,
        linkPreviews: [...linkPreviews],
        timestamp: new Date(),
      });

      // Clear the message, attachments, and link previews
      setNewMessage("");
      setAttachments([]);
      setLinkPreviews([]);

      // Reset formatting states
      setIsBold(false);
      setIsItalic(false);
      setIsCode(false);
      setIsCodeBlock(false);
      setIsInList(false);
      setListType(null);
      setListItemCounter(1);

      // Reset cursor position
      setCursorPosition({ start: 0, end: 0 });

      // Reset textarea height
      if (inputRef.current) {
        inputRef.current.style.height = "auto";
      }

      // Reset history
      setHistory([]);
      setHistoryIndex(-1);

      // Show toolbar again after sending a message
      setShowToolbar(true);
    }
  };

  // Handle key press for sending
  const handleKeyPress = (e) => {
    // Handle Enter key to send message (unless Shift is pressed for new line)
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }

    // Keep the existing behavior for lists
    if (e.key === "Enter" && e.shiftKey && isInList) {
      // The list handling behavior is in the other effect
    }
  };

  // Handle paste event to detect URLs directly
  const handlePaste = (e) => {
    // Get pasted text from clipboard
    const pastedText = e.clipboardData.getData("text");

    // Check if pasted content is a URL
    const urls = extractURLs(pastedText);
    if (urls.length > 0) {
      urls.forEach((url) => {
        if (!linkPreviews.find((preview) => preview.url === url)) {
          fetchLinkPreview(url);
        }
      });
    }
  };

  // Format file size nicely
  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
    else return (bytes / 1048576).toFixed(1) + " MB";
  };

  // Format recording time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  // Clean up typing timeout on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      if (cursorUpdateTimeoutRef.current) {
        cancelAnimationFrame(cursorUpdateTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div
      className={`border border-[#e5e5e5] dark:!border-[#4C4E4C] rounded-lg bg-white w-full dark:bg-[#1F2225] relative`}
    >
      {/* Video Preview Modal */}
      {showVideoPreview && (
        <div className="fixed inset-0 bg-black/40 bg-opacity-75 flex items-center justify-center z-[999]">
          <div className="bg-white dark:bg-[#1F2225] rounded-lg p-4 max-w-2xl w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Video Recording
              </h3>
              <button
                onClick={cancelRecording}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <X size={24} />
              </button>
            </div>

            <div className="relative bg-black rounded-lg overflow-hidden mb-4">
              <video
                ref={videoPreviewRef}
                autoPlay
                muted
                className="w-full h-64 object-cover"
              />

              {/* Recording indicator */}
              <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-600 text-white px-3 py-1 rounded-full">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                <span className="text-sm font-medium">
                  REC {formatTime(recordingTime)}
                </span>
              </div>

              {/* Max time indicator */}
              <div className="absolute top-4 right-4 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                {formatTime(recordingTime)} / 5:00
              </div>

              {isPaused && (
                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
                  <div className="text-white text-xl font-semibold">PAUSED</div>
                </div>
              )}
            </div>

            {/* Recording controls */}
            <div className="flex justify-center gap-4">
              <button
                onClick={isPaused ? resumeRecording : pauseRecording}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                {isPaused ? <Play size={18} /> : <Pause size={18} />}
                {isPaused ? "Resume" : "Pause"}
              </button>

              <button
                onClick={stopRecording}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                <Square size={18} />
                Stop
              </button>

              <button
                onClick={cancelRecording}
                className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Recording Error */}
      {recordingError && (
        <div className="absolute top-0 left-0 right-0 bg-red-100 dark:bg-red-900 border border-red-400 text-red-700 dark:text-red-100 px-4 py-3 rounded-t-lg">
          <div className="flex justify-between items-center">
            <span className="text-sm">{recordingError}</span>
            <button
              onClick={() => setRecordingError(null)}
              className="text-red-500 hover:text-red-700 dark:text-red-300 dark:hover:text-red-100"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Toolbar - only shown when showToolbar is true */}
      {showToolbar && (
        <div className="flex items-center gap-4 px-2 py-1.5 sm:py-2 md:py-3 dark:bg-transparent rounded-t-lg bg-gray-50 border-b-[#e5e5e5] border-b">
          <Bold
            className={`${
              isBold ? "text-blue-500" : "text-gray-600 dark:text-[#424547]"
            } hover:text-black dark:hover:text-white cursor-pointer`}
            size={20}
            onClick={handleBoldClick}
          />
          <Italic
            className={`${
              isItalic ? "text-blue-500" : "text-gray-600 dark:text-[#424547]"
            } hover:text-black dark:hover:text-white cursor-pointer`}
            size={20}
            onClick={handleItalicClick}
          />
          <Undo
            className="text-gray-600 dark:text-[#424547] hover:text-black dark:hover:text-white cursor-pointer"
            size={20}
            onClick={handleUndo}
          />
          <Redo
            className="text-gray-600 dark:text-[#424547] hover:text-black dark:hover:text-white cursor-pointer"
            size={20}
            onClick={handleRedo}
          />
          <ListOrdered
            className={`${
              isInList && listType === "ordered"
                ? "text-blue-500"
                : "text-gray-600 dark:text-[#424547]"
            } hover:text-black dark:hover:text-white cursor-pointer`}
            size={20}
            onClick={handleOrderedListClick}
          />
          <List
            className={`${
              isInList && listType === "unordered"
                ? "text-blue-500"
                : "text-gray-600 dark:text-[#424547]"
            } hover:text-black dark:hover:text-white cursor-pointer`}
            size={20}
            onClick={handleUnorderedListClick}
          />
          <Image
            className="text-gray-600 dark:text-[#424547] hover:text-black dark:hover:text-white cursor-pointer"
            size={20}
            onClick={handleImageClick}
          />
        </div>
      )}

      {/* Hidden file inputs */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        style={{ display: "none" }}
        multiple
      />
      <input
        type="file"
        ref={imageInputRef}
        onChange={handleFileChange}
        accept="image/*"
        style={{ display: "none" }}
        multiple
      />
      <input
        type="file"
        ref={videoInputRef}
        onChange={handleFileChange}
        accept="video/*"
        style={{ display: "none" }}
        multiple
      />

      {/* Input area with visible cursor */}
      <div className="px-3 pt-2 pb-2 relative">
        {/* The actual editable textarea */}
        <textarea
          ref={inputRef}
          value={newMessage}
          onChange={handleInputChange}
          onKeyDown={handleKeyPress}
          onPaste={handlePaste}
          className={`w-full resize-none outline-none text-sm dark:text-white dark:bg-[#1F2225] bg-transparent transition-all ${
            isDragging ? "bg-gray-100 dark:bg-gray-800" : ""
          }`}
          style={{
            minHeight: "40px",
            maxHeight: "400px",
          }}
          placeholder={`${
            threadsMessages
              ? "Reply..."
              : `Message #${senderTo}${isDragging ? " - Drop files here" : ""}`
          }`}
        />
        {threadsMessages && (
          <div className="relative w-fit flex items-center gap-2 group">
            {/* Custom checkbox wrapper */}
            <div className="relative">
              <input type="checkbox" id="sendToMain" className="peer hidden" />
              <div className="w-4 h-4 rounded border-2 border-gray-400 dark:border-gray-600 flex items-center justify-center cursor-pointer peer-checked:bg-blue-600 peer-checked:border-blue-600 transition-colors" />
              <Check className="absolute top-1/2 -translate-1/2 left-1/2 w-3 h-4 text-white pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" />
            </div>

            {/* Label */}
            <label
              htmlFor="sendToMain"
              className="text-sm cursor-pointer dark:text-[#CBCCCD] text-[#1d1c1db3]"
            >
              Also send to the group
            </label>

            {/* Tooltip */}
            <div className="absolute bottom-full mb-2 left-0 bg-dark-900 text-white text-[10px] rounded p-2 opacity-0 text-center group-hover:opacity-100 transition-opacity pointer-events-none z-10">
              Choose this if you'd like your reply to post in the main
              conversation, too
              <div className="absolute -bottom-[3px] left-2 w-2 h-2 bg-dark-900 rotate-45" />
            </div>
          </div>
        )}

        {/* Link Preview */}
        {linkPreviews.length > 0 && (
          <div className="mt-2">
            {(() => {
              const preview = linkPreviews[0];
              return (
                <div
                  key={preview.url}
                  className="border border-gray-200 w-[300px] h-[80px] dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 mb-2 relative"
                >
                  {/* Close button */}
                  <button
                    onClick={() => removeLinkPreview(preview.url)}
                    className="absolute -top-2 -right-2 bg-gray-700 bg-opacity-70 rounded-full p-1 text-white z-10"
                  >
                    <X size={14} />
                  </button>

                  <div className="flex flex-col sm:flex-row">
                    {/* Preview image */}
                    {preview.image && (
                      <div className="w-full sm:w-1/3 h-20 sm:max-h-none overflow-hidden rounded-md bg-gray-200 dark:bg-gray-700">
                        <img
                          src={preview.image}
                          alt={preview.title || "Link preview"}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    {/* Preview content */}
                    <div className="p-2 flex-1">
                      {/* Domain */}
                      <div className="text-[6px] text-gray-500 dark:text-gray-400 flex items-center mb-1">
                        <ExternalLink size={12} className="mr-1" />
                        {preview.domain}
                      </div>

                      {/* Title */}
                      <h3 className="font-medium text-[7px] text-gray-900 dark:text-gray-100 mb-1">
                        {preview.title || "No title available"}
                      </h3>

                      {/* Description */}
                      <p className="text-[7px] text-gray-700 dark:text-gray-300 line-clamp-2">
                        {preview.description || "No description available"}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* Loading indicator for link preview */}
        {fetchingPreview && (
          <div className="flex items-center gap-2 mt-2 text-sm text-gray-500 dark:text-gray-400">
            <Loader size={14} className="animate-spin" />
            <span>Loading link preview...</span>
          </div>
        )}

        {/* Attachments preview */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {attachments.map((attachment) => (
              <div key={attachment.id} className="relative group">
                {attachment.isImage ? (
                  <div className="relative w-24 h-24 border border-gray-200 dark:border-gray-700 rounded overflow-hidden">
                    <img
                      src={attachment.preview}
                      alt={attachment.name}
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => removeAttachment(attachment.id)}
                      className="absolute top-1 right-1 bg-gray-800 bg-opacity-70 rounded-full p-0.5 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ) : attachment.isVideo ? (
                  <div className="relative w-24 h-24 border border-gray-200 dark:border-gray-700 rounded overflow-hidden">
                    <video
                      src={attachment.preview}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30">
                      <Video className="text-white" size={20} />
                    </div>
                    {/* Show REC indicator for recorded videos */}
                    {attachment.recordedAt && (
                      <div className="absolute top-1 left-1 text-red-500 text-[8px] bg-red-50 dark:bg-red-900/20 px-1 rounded">
                        REC
                      </div>
                    )}
                    {attachment.duration && (
                      <div className="absolute bottom-1 right-1 bg-black bg-opacity-70 text-white text-xs px-1 rounded">
                        {formatTime(attachment.duration)}
                      </div>
                    )}
                    <button
                      onClick={() => removeAttachment(attachment.id)}
                      className="absolute top-1 right-1 bg-gray-800 bg-opacity-70 rounded-full p-0.5 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ) : attachment.isAudio ? (
                  <div className="relative flex items-center bg-gray-100 dark:bg-gray-800 rounded p-2 pr-6 min-w-[120px]">
                    <Mic className="text-gray-500 mr-2" size={16} />
                    <div className="text-xs overflow-hidden flex-1">
                      <div className="truncate max-w-[120px] flex items-center gap-1">
                        {attachment.recordedAt && (
                          <span className="text-red-500 text-[10px] bg-red-50 dark:bg-red-900/20 px-1 rounded">
                            REC
                          </span>
                        )}
                        <span>{attachment.name}</span>
                      </div>
                      <div className="text-gray-500 flex items-center gap-1">
                        {attachment.duration && (
                          <span>{formatTime(attachment.duration)}</span>
                        )}
                        <span>•</span>
                        <span>{formatFileSize(attachment.size)}</span>
                      </div>
                    </div>
                    {/* Preview audio controls for recorded files */}
                    {attachment.recordedAt && attachment.preview && (
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 bg-black bg-opacity-50 rounded transition-opacity">
                        <audio
                          controls
                          className="hidden"
                          id={`audio-${attachment.id}`}
                        >
                          <source
                            src={attachment.preview}
                            type={attachment.type}
                          />
                        </audio>
                        <button
                          onClick={() => {
                            const audio = document.getElementById(
                              `audio-${attachment.id}`
                            );
                            if (audio) {
                              audio.currentTime = 0;
                              audio
                                .play()
                                .catch((e) => console.log("Play failed:", e));
                            }
                          }}
                          className="text-white hover:text-gray-300 transition-colors"
                          title="Preview audio"
                        >
                          <Play size={16} />
                        </button>
                      </div>
                    )}
                    <button
                      onClick={() => removeAttachment(attachment.id)}
                      className="absolute top-1 right-1 text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ) : (
                  <div className="relative flex items-center bg-gray-100 dark:bg-gray-800 rounded p-2 pr-6">
                    <File className="text-gray-500 mr-2" size={16} />
                    <div className="text-xs overflow-hidden">
                      <div className="truncate max-w-[120px]">
                        {attachment.name}
                      </div>
                      <div className="text-gray-500">
                        {formatFileSize(attachment.size)}
                      </div>
                    </div>
                    <button
                      onClick={() => removeAttachment(attachment.id)}
                      className="absolute top-1 right-1 text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={12} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Recording indicator for audio */}
        {isRecording && recordingType === "audio" && (
          <div className="mt-2 flex items-center justify-between bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
            <div className="flex items-center text-red-600 dark:text-red-400 gap-2">
              <div className="flex items-center gap-2">
                <span className="animate-pulse h-2 w-2 bg-red-500 rounded-full"></span>
                <span className="text-sm font-medium">
                  Recording {formatTime(recordingTime)} / 5:00
                </span>
              </div>
              {isPaused && (
                <span className="text-xs bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 px-2 py-1 rounded">
                  PAUSED
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={isPaused ? resumeRecording : pauseRecording}
                className="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm"
              >
                {isPaused ? <Play size={14} /> : <Pause size={14} />}
                {isPaused ? "Resume" : "Pause"}
              </button>

              <button
                onClick={stopRecording}
                className="flex items-center gap-1 px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition-colors text-sm"
              >
                <Square size={14} />
                Stop
              </button>

              <button
                onClick={cancelRecording}
                className="flex items-center gap-1 px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom toolbar with message actions */}
      <div className="flex items-center justify-between px-3 py-2 relative">
        <div className="flex items-center gap-2">
          <Plus
            size={18}
            className="text-gray-500 dark:text-[#A3A4A5] hover:text-black dark:hover:text-white cursor-pointer"
            onClick={handleAttachmentClick}
          />
          <Type
            size={18}
            className="text-gray-500 dark:text-[#A3A4A5] hover:text-black dark:hover:text-white cursor-pointer"
            onClick={handleTypeClick}
            title="Toggle toolbar"
          />
          <Smile
            id="emoji-button"
            size={18}
            className={`${
              showEmojiPicker
                ? "text-blue-500"
                : "text-gray-500 dark:text-[#A3A4A5]"
            } hover:text-black dark:hover:text-white cursor-pointer`}
            onClick={handleEmojiClick}
          />

          {/* Audio Recording Button */}
          <button
            onClick={handleMicClick}
            className={`p-1 rounded transition-colors ${
              isRecording && recordingType === "audio"
                ? isPaused
                  ? "text-yellow-500 hover:text-yellow-600"
                  : "text-red-500 hover:text-red-600"
                : "text-gray-500 dark:text-[#A3A4A5] hover:text-black dark:hover:text-white"
            }`}
            title={
              isRecording && recordingType === "audio"
                ? isPaused
                  ? "Resume audio recording"
                  : "Pause audio recording"
                : "Start audio recording"
            }
          >
            {isRecording && recordingType === "audio" ? (
              isPaused ? (
                <Play size={18} />
              ) : (
                <Pause size={18} />
              )
            ) : (
              <Mic size={18} />
            )}
          </button>

          {/* Video Recording Button */}
          <button
            onClick={handleVideoRecordClick}
            className={`p-1 rounded transition-colors ${
              isRecording && recordingType === "video"
                ? isPaused
                  ? "text-yellow-500 hover:text-yellow-600"
                  : "text-red-500 hover:text-red-600"
                : "text-gray-500 dark:text-[#A3A4A5] hover:text-black dark:hover:text-white"
            }`}
            title={
              isRecording && recordingType === "video"
                ? isPaused
                  ? "Resume video recording"
                  : "Pause video recording"
                : "Start video recording"
            }
          >
            {isRecording && recordingType === "video" ? (
              isPaused ? (
                <Play size={18} />
              ) : (
                <Pause size={18} />
              )
            ) : (
              <Camera size={18} />
            )}
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button type="submit" className="pr-2" onClick={handleSendMessage}>
            <Send
              size={18}
              className="text-gray-500 dark:text-[#A3A4A5] dark:hover:!text-white hover:text-black cursor-pointer"
            />
          </button>
        </div>

        {/* Emoji Picker - Updated for emoji-picker-react */}
        {showEmojiPicker && (
          <div
            className="absolute bottom-12 left-0 z-10 shadow-lg rounded-lg overflow-hidden"
            ref={emojiPickerRef}
            style={{
              boxShadow: isDarkMode
                ? "0 0 10px rgba(0, 0, 0, 0.5)"
                : "0 0 10px rgba(0, 0, 0, 0.1)",
            }}
          >
            <EmojiPicker
              onEmojiClick={handleEmojiSelect}
              theme={isDarkMode ? "dark" : "light"}
              lazyLoadEmojis={true}
              searchDisabled={false}
              width={300}
              height={400}
            />
          </div>
        )}
      </div>
    </div>
  );
}
