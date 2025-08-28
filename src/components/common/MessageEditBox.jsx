import React, { useState, useRef, useEffect } from "react";
import {
  Bold,
  Italic,
  Link,
  List,
  ListOrdered,
  Code,
  Code2,
  Image,
  Check,
  X,
  File,
  Smile
} from "lucide-react";
import EmojiPicker from "emoji-picker-react"; // New import for emoji-picker-react

/**
 * MessageEditBox - Enhanced with behavior matching InputBox
 * A specialized version of InputBox for editing existing messages
 */
const MessageEditBox = ({
  initialText,
  onSave,
  onCancel,
  attachments = [],
  setAttachments = () => {}
}) => {
  // Text state
  const [editedText, setEditedText] = useState(initialText || "");
  
  // Format tracking states
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isCode, setIsCode] = useState(false);
  const [isCodeBlock, setIsCodeBlock] = useState(false);
  
  // List state variables - matching InputBox
  const [isInList, setIsInList] = useState(false);
  const [listType, setListType] = useState(null); // 'ordered' or 'unordered'
  const [listItemCounter, setListItemCounter] = useState(1); // For ordered lists
  
  // State for emoji picker
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // Refs
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const emojiPickerRef = useRef(null);
  
  // Detect dark mode
  useEffect(() => {
    const isDark =
      document.documentElement.classList.contains("dark") ||
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    setIsDarkMode(isDark);
    
    // Listen for class changes on the HTML element (for theme toggles)
    const observer = new MutationObserver(() => {
      const isDark =
        document.documentElement.classList.contains("dark") ||
        window.matchMedia("(prefers-color-scheme: dark)").matches;
      setIsDarkMode(isDark);
    });
    
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    
    return () => observer.disconnect();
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
  
  // Focus textarea on mount
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
      // Place cursor at the end of text
      textareaRef.current.selectionStart = textareaRef.current.value.length;
      textareaRef.current.selectionEnd = textareaRef.current.value.length;
    }
  }, []);
  
  // Detect if cursor is within a list context - Matches InputBox
  useEffect(() => {
    if (!textareaRef.current) return;

    const checkForList = () => {
      const cursorPos = textareaRef.current.selectionStart;
      const textBeforeCursor = editedText.substring(0, cursorPos);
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
    const textarea = textareaRef.current;
    textarea.addEventListener("click", checkForList);
    textarea.addEventListener("keyup", checkForList);

    return () => {
      textarea.removeEventListener("click", checkForList);
      textarea.removeEventListener("keyup", checkForList);
    };
  }, [editedText]);

  // Handle key combinations for lists
  useEffect(() => {
    const handleListKeyDown = (e) => {
      // Handle Shift+Enter for lists
      if (e.key === "Enter" && e.shiftKey && isInList) {
        e.preventDefault();

        const cursorPos = textareaRef.current.selectionStart;
        const textBeforeCursor = editedText.substring(0, cursorPos);
        const textAfterCursor = editedText.substring(cursorPos);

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
        setEditedText(newText);

        // Set cursor position after the new list marker
        setTimeout(() => {
          textareaRef.current.focus();
          const newPosition = cursorPos + newListItem.length;
          textareaRef.current.selectionStart = newPosition;
          textareaRef.current.selectionEnd = newPosition;
        }, 0);
      }

      // Handle Tab/Shift+Tab for indentation in lists
      if (e.key === "Tab" && isInList) {
        e.preventDefault();

        const cursorPos = textareaRef.current.selectionStart;
        const textBeforeCursor = editedText.substring(0, cursorPos);
        const textAfterCursor = editedText.substring(cursorPos);

        // Get the current line
        const lines = textBeforeCursor.split("\n");
        const currentLineIndex = lines.length - 1;
        const currentLine = lines[currentLineIndex];

        if (e.shiftKey) {
          // Decrease indentation (Shift+Tab)
          if (/^\s{2,}/.test(currentLine)) {
            lines[currentLineIndex] = currentLine.replace(/^\s{2}/, "");
            const newText = lines.join("\n") + textAfterCursor;
            setEditedText(newText);

            // Adjust cursor position
            setTimeout(() => {
              textareaRef.current.focus();
              textareaRef.current.selectionStart = cursorPos - 2;
              textareaRef.current.selectionEnd = cursorPos - 2;
            }, 0);
          }
        } else {
          // Increase indentation (Tab)
          lines[currentLineIndex] = "  " + currentLine;
          const newText = lines.join("\n") + textAfterCursor;
          setEditedText(newText);

          // Adjust cursor position
          setTimeout(() => {
            textareaRef.current.focus();
            textareaRef.current.selectionStart = cursorPos + 2;
            textareaRef.current.selectionEnd = cursorPos + 2;
          }, 0);
        }
      }
    };

    const textarea = textareaRef.current;
    if (textarea) {
      textarea.addEventListener("keydown", handleListKeyDown);

      return () => {
        textarea.removeEventListener("keydown", handleListKeyDown);
      };
    }
  }, [isInList, listType, listItemCounter, editedText]);
  
  // Helper function to handle attachments
  const handleFiles = (files) => {
    // Create attachments from the files
    const newAttachments = Array.from(files).map((file) => {
      // Generate a preview URL for image/video files
      const isImage = file.type.startsWith("image/");
      const isVideo = file.type.startsWith("video/");
      const preview = isImage || isVideo ? URL.createObjectURL(file) : null;

      return {
        id: Date.now() + Math.random().toString(36).substr(2, 9),
        file,
        name: file.name,
        type: file.type,
        size: file.size,
        preview,
        isImage,
        isVideo,
      };
    });

    // Update the attachments state
    setAttachments([...attachments, ...newAttachments]);
  };
  
  // Remove attachment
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
  
  // Format file size for display
  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
    else return (bytes / 1048576).toFixed(1) + " MB";
  };
  
  // Helper function to get selected text
  const getSelectedText = () => {
    const textarea = textareaRef.current;
    if (!textarea) return { text: "", start: 0, end: 0 };

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    return {
      text: editedText.substring(start, end),
      start,
      end,
    };
  };
  
  // Helper function to check if cursor is at line start - From InputBox
  const isCursorAtLineStart = () => {
    const textarea = textareaRef.current;
    if (!textarea) return false;

    const cursorPos = textarea.selectionStart;

    // If at the very beginning of the text
    if (cursorPos === 0) return true;

    // Check if there's a newline just before the cursor
    const textBeforeCursor = editedText.substring(0, cursorPos);
    const lastChar = textBeforeCursor.charAt(textBeforeCursor.length - 1);

    return lastChar === "\n";
  };
  
  // Helper function to check if line is empty - From InputBox
  const isLineEmpty = () => {
    const textarea = textareaRef.current;
    if (!textarea) return false;

    const cursorPos = textarea.selectionStart;
    const textBeforeCursor = editedText.substring(0, cursorPos);

    // If at the beginning of the text
    if (cursorPos === 0) return true;

    // Split the text by lines and check if the current line is empty
    const lines = textBeforeCursor.split("\n");
    const currentLine = lines[lines.length - 1];

    return currentLine.trim() === "";
  };
  
  // Helper function to insert or wrap text
  const insertOrWrapText = (prefix, suffix = "") => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const { text, start, end } = getSelectedText();

    const beforeText = editedText.substring(0, start);
    const afterText = editedText.substring(end);

    const newText = `${beforeText}${prefix}${text}${suffix}${afterText}`;
    setEditedText(newText);

    // Set cursor position after operation
    setTimeout(() => {
      textarea.focus();
      const newPosition = start + prefix.length + text.length + suffix.length;
      textarea.selectionStart = newPosition;
      textarea.selectionEnd = newPosition;
    }, 0);
  };
  
  // File upload handlers
  const handleAttachmentClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageClick = () => {
    imageInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
      // Reset the input so the same file can be selected again
      e.target.value = "";
    }
  };
  
  // Formatting handlers
  const handleBoldClick = () => {
    setIsBold((prev) => !prev);
    insertOrWrapText("**", "**");
  };

  const handleItalicClick = () => {
    setIsItalic((prev) => !prev);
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

  // Enhanced ordered list handling - matches InputBox
  const handleOrderedListClick = () => {
    const atLineStart = isCursorAtLineStart();
    const lineEmpty = isLineEmpty();

    // Check if already in a list
    if (isInList && listType === "ordered") {
      // Continue the list with the next number
      insertOrWrapText(`${listItemCounter}. `);
      setListItemCounter(listItemCounter + 1);
    } else {
      // Start a new list - add newline if not at beginning
      const prefix = atLineStart || lineEmpty ? "" : "\n";
      insertOrWrapText(`${prefix}1. `);
      setListType("ordered");
      setListItemCounter(2);
      setIsInList(true);
    }
  };

  // Enhanced unordered list handling - matches InputBox
  const handleUnorderedListClick = () => {
    const atLineStart = isCursorAtLineStart();
    const lineEmpty = isLineEmpty();

    // Check if already in a list
    if (isInList && listType === "unordered") {
      // Continue the list with the same bullet
      insertOrWrapText(`- `);
    } else {
      // Start a new list - add newline if not at beginning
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
  
  // Emoji handlers
  const handleEmojiClick = () => {
    setShowEmojiPicker((prev) => !prev);
  };

  // Updated handler for emoji-picker-react
  const handleEmojiSelect = (emojiData, event) => {
    // Insert the emoji at cursor position - emoji-picker-react uses emoji property
    insertOrWrapText(emojiData.emoji);
    setShowEmojiPicker(false);
  };
  
  // Input handler
  const handleInputChange = (e) => {
    setEditedText(e.target.value);
  };
  
  // Original key down handler for shortcuts
  const handleKeyDown = (e) => {
    // Handle Shift+Enter for regular line breaks (when not in a list)
    if (e.key === "Enter" && e.shiftKey && !isInList) {
      e.preventDefault();
      // Insert a simple line break
      const cursorPos = textareaRef.current.selectionStart;
      const textBeforeCursor = editedText.substring(0, cursorPos);
      const textAfterCursor = editedText.substring(cursorPos);
      
      // Insert a newline character
      const newText = textBeforeCursor + "\n" + textAfterCursor;
      setEditedText(newText);
      
      // Position cursor after the newline
      setTimeout(() => {
        textareaRef.current.focus();
        const newPosition = cursorPos + 1;
        textareaRef.current.selectionStart = newPosition;
        textareaRef.current.selectionEnd = newPosition;
      }, 0);
      return;
    }
    
    // Ctrl+Enter to save
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      onSave(editedText);
      return;
    }
    
    // Escape to cancel
    if (e.key === 'Escape') {
      e.preventDefault();
      onCancel();
      return;
    }
  };
  
  return (
    <div className="w-full border border-blue-400 dark:border-blue-600 rounded-lg bg-white overflow-hidden dark:bg-[#1F2225] mt-1">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-2 py-1 bg-gray-50 dark:bg-transparent border-b border-b-gray-200 dark:border-b-gray-700">
        <Bold
          className={`${
            isBold ? "text-blue-500" : "text-gray-600 dark:text-[#424547]"
          } hover:text-black dark:hover:text-white cursor-pointer`}
          size={16}
          onClick={handleBoldClick}
        />
        <Italic
          className={`${
            isItalic ? "text-blue-500" : "text-gray-600 dark:text-[#424547]"
          } hover:text-black dark:hover:text-white cursor-pointer`}
          size={16}
          onClick={handleItalicClick}
        />
        <Link
          className="text-gray-600 dark:text-[#424547] hover:text-black dark:hover:text-white cursor-pointer"
          size={16}
          onClick={handleLinkClick}
        />
        <ListOrdered
          className={`${
            isInList && listType === "ordered"
              ? "text-blue-500"
              : "text-gray-600 dark:text-[#424547]"
          } hover:text-black dark:hover:text-white cursor-pointer`}
          size={16}
          onClick={handleOrderedListClick}
        />
        <List
          className={`${
            isInList && listType === "unordered"
              ? "text-blue-500"
              : "text-gray-600 dark:text-[#424547]"
          } hover:text-black dark:hover:text-white cursor-pointer`}
          size={16}
          onClick={handleUnorderedListClick}
        />
        {/* <Code
          className={`${
            isCode ? "text-blue-500" : "text-gray-600 dark:text-[#424547]"
          } hover:text-black dark:hover:text-white cursor-pointer`}
          size={16}
          onClick={handleCodeClick}
        />
        <Code2
          className={`${
            isCodeBlock ? "text-blue-500" : "text-gray-600 dark:text-[#424547]"
          } hover:text-black dark:hover:text-white cursor-pointer`}
          size={16}
          onClick={handleCodeBlockClick}
        />
        <Image
          className="text-gray-600 dark:text-[#424547] hover:text-black dark:hover:text-white cursor-pointer"
          size={16}
          onClick={handleImageClick}
        /> */}
        {/* <Smile
          id="emoji-button"
          size={16}
          className={`${
            showEmojiPicker
              ? "text-blue-500"
              : "text-gray-500 dark:text-[#A3A4A5]"
          } hover:text-black dark:hover:text-white cursor-pointer`}
          onClick={handleEmojiClick}
        /> */}
      </div>
      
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
      
      {/* Textarea */}
      <div className="px-3 pt-2">
        <textarea
          ref={textareaRef}
          value={editedText}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          className="flex-1 resize-none w-full outline-none py-2 text-sm dark:placeholder:text-[#6F7072] text-[#1c1d1c] dark:text-[#CBCCCD]"
          rows={Math.max(3, editedText.split("\n").length)}
        />
        
        {/* Attachments preview */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2 pb-2">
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
      </div>
      
      {/* Action buttons */}
      <div className="flex justify-end px-3 py-2 gap-2 border-t border-t-gray-200 dark:border-t-gray-700">
        <button
          onClick={onCancel}
          className="msg-cancel"
        >
          <X size={14} /> Cancel
        </button>
        <button
          onClick={() => onSave(editedText)}
          className="flex items-center gap-1 border text-white px-4 cursor-pointer dark:bg-[#1280C4] bg-dark-900 hover:bg-transparent duration-300 py-2 rounded-md font-bold hover:text-dark-900 dark:text-white text-sm dark:hover:bg-white dark:hover:text-dark-900 text-nowrap"
        >
          <Check size={14} /> Save Changes
        </button>
      </div>
      
      {/* Emoji Picker - Updated for emoji-picker-react */}
      {/* {showEmojiPicker && (
        <div
          className="absolute z-50 shadow-lg rounded-lg overflow-hidden"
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
            height={350}
          />
        </div>
      )} */}
    </div>
  );
};

export default MessageEditBox;