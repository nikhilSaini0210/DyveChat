export function capitalizeFirstWord(sentence) {
  return sentence.replace(
    /^(\w)(\w*)/,
    (match, first, rest) => first.toUpperCase() + rest
  );
}

export const capitalize = (str) => {
  return str && str?.charAt(0).toUpperCase() + str.slice(1);
};
