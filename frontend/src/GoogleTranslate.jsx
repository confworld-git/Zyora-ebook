import { useEffect } from "react";

const GoogleTranslate = () => {
  useEffect(() => {
    const container = document.getElementById("google_translate_element");

    const setEnglishLabel = () => {
      const select = container?.querySelector("select.goog-te-combo");
      if (select && select.options[0] && select.options[0].text !== "English") {
        select.options[0].text = "English";
      }
    };

    const observer = new MutationObserver(setEnglishLabel);
    if (container) {
      observer.observe(container, { childList: true, subtree: true });
    }

    window.googleTranslateElementInit = () => {
      if (!window.google?.translate?.TranslateElement) {
        return;
      }

      new window.google.translate.TranslateElement(
        {
          pageLanguage: "en",
          autoDisplay: false,
        },
        "google_translate_element",
      );

      setEnglishLabel();
    };

    if (window.google?.translate?.TranslateElement) {
      window.googleTranslateElementInit();
    } else if (!document.getElementById("google-translate-script")) {
      const script = document.createElement("script");
      script.id = "google-translate-script";
      script.src =
        "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      document.body.appendChild(script);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div className="translate_control">
      <div id="google_translate_element"></div>
    </div>
  );
};

export default GoogleTranslate;
