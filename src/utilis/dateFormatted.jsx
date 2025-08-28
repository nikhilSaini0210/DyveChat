export const formattedDate = (dateString) => {
  try {
    const date = new Date(dateString);

    // Format the date
    const fdate = new Intl.DateTimeFormat("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }).format(date);

    return fdate;
  } catch (error) {
    console.log(error);
    return null;
  }
};

export function formatMessageDate(dateString) {
  const date = new Date(dateString);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const isSameDay = (d1, d2) =>
    d1.getDate() === d2.getDate() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getFullYear() === d2.getFullYear();

  if (isSameDay(date, today)) {
    return "Today";
  } else if (isSameDay(date, yesterday)) {
    return "Yesterday";
  } else {
    const options = { weekday: "long", day: "numeric", month: "short" }; // e.g. "Monday, 13 May"
    return date.toLocaleDateString("en-US", options);
  }
}

export function convertTo12HourTime(isoString) {
  const currentDate = new Date();
  const date = new Date(isoString);

  const differenceInMs = currentDate - date;
  const differenceInSeconds = Math.floor(differenceInMs / 1000);
  const differenceInMinutes = Math.floor(differenceInSeconds / 60);

  if (differenceInSeconds < 60) {
    return "Just now";
  }

  if (differenceInMinutes < 60) {
    return `${differenceInMinutes} min ago`;
  }

  let hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, "0");
  const amPm = hours >= 12 ? "PM" : "AM";

  hours = hours % 12 || 12;

  return `${hours}:${minutes} ${amPm}`;
}

export const formatedeDateForJoined = (originalDate) => {
  const formattedDate = new Date(originalDate).toISOString().split("T")[0];
  return formattedDate;
};
