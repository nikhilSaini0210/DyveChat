export const emojiGetter = (currentStatusText) => {
  const emoji = currentStatusText?.match(/\p{Emoji}/gu)?.[0];
  if (emoji) {
    return emoji;
  } else {
    return null;
  }
};

export const textGetter = (currentStatusText) => {
  const statusText = currentStatusText?.replace(/\p{Emoji}/gu, "").trim();
  if (statusText && statusText.length > 0) {
    return statusText;
  }
  return null;
};
