(function () {
  const getFormattingLocale = (language) => {
    const deviceLocale = navigator.languages?.[0] || navigator.language || "en";
    const deviceParts = deviceLocale.replace("_", "-").split("-");
    const region = deviceParts.length > 1
      ? deviceParts.find((part) => /^[A-Z]{2}$/.test(part) || /^\d{3}$/.test(part))
      : new Intl.Locale(deviceLocale).maximize().region;
    const languageCode = (language || deviceParts[0]).split("-")[0];

    return languageCode && region
      ? `${languageCode}-${region}`
      : languageCode || deviceLocale;
  };

  const parseDate = (value) => {
    if (value instanceof Date) return value;
    if (value && typeof value === "object" && value.seconds != null) {
      return new Date(value.seconds * 1000);
    }
    if (typeof value !== "string") return new Date(value);

    const dmy = value.trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})(?:$|\s)/);
    if (dmy) return new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]));

    const iso = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})(?:$|T)/);
    if (iso) return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));

    return new Date(value);
  };

  const uses24HourClock = (language) => {
    const locale = getFormattingLocale(language);
    return new Intl.DateTimeFormat(locale, { hour: "numeric" })
      .resolvedOptions().hour12 === false;
  };

  const formatLocaleDate = (value, options = {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }, language) => {
    const date = parseDate(value);
    if (Number.isNaN(date.getTime())) return String(value || "");
    return new Intl.DateTimeFormat(getFormattingLocale(language), options).format(date);
  };

  const formatLocaleTime = (value, language) => {
    if (!value) return value;
    if (value instanceof Date) {
      return formatSingleTime(value, language);
    }

    return String(value)
      .split(/(\s*[-–—]\s*)/)
      .map((part) => (
        /^\s*[-–—]\s*$/.test(part)
          ? part
          : formatSingleTime(part, language)
      ))
      .join("");
  };

  const formatSingleTime = (value, language) => {
    let date;
    if (value instanceof Date) {
      date = value;
    } else {
      const match = String(value).trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
      if (!match) return value;

      let hour = Number(match[1]);
      const minute = Number(match[2]);
      const meridiem = match[3]?.toUpperCase();
      if (minute > 59 || hour > (meridiem ? 12 : 23) || (meridiem && hour === 0)) {
        return value;
      }
      if (meridiem) hour = (hour % 12) + (meridiem === "PM" ? 12 : 0);
      date = new Date(2000, 0, 1, hour, minute);
    }

    return new Intl.DateTimeFormat(getFormattingLocale(language), {
      hour: "2-digit",
      minute: "2-digit",
      hour12: !uses24HourClock(language),
    }).format(date);
  };

  window.LetsMeetDateTime = {
    formatLocaleDate,
    formatLocaleTime,
    parseDate,
  };
})();
