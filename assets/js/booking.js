document.addEventListener("DOMContentLoaded", () => {
  const hindi = document.documentElement.lang.startsWith("hi");
  const message = (english, translation) => hindi ? translation : english;
  const formSection = document.getElementById("booking-form-section")
    || document.getElementById("bookingFormSection");
  const qualifications = document.getElementById("qualifications");
  const controls = [
    document.getElementById("continue-booking-btn"),
    document.getElementById("openBookingForm"),
    document.getElementById("heroStartBooking"),
    document.querySelector("#qualifications .btn-primary")
  ].filter(Boolean);
  const sticky = document.getElementById("mobileStickyCtaBtn")
    || document.querySelector(".mobile-sticky-cta");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const consent = document.getElementById("booking-consent");
  const consentError = document.getElementById("booking-consent-error");
  const gate = document.querySelector("[data-booking-gate]");
  const iframe = document.querySelector("[data-booking-iframe]");
  const formWrapper = iframe?.closest(".form-wrapper");
  
  // Form loading timeout handling
  let formLoadTimeout;
  const FORM_LOAD_TIMEOUT = 15000; // 15 seconds

  const announce = (message) => {
    let region = document.getElementById("booking-live-region");
    if (!region) {
      region = document.createElement("div");
      region.id = "booking-live-region";
      region.setAttribute("role", "status");
      region.setAttribute("aria-live", "polite");
      region.className = "visually-hidden";
      document.body.appendChild(region);
    }
    region.textContent = message;
  };

  const markFormLoaded = () => {
    clearTimeout(formLoadTimeout);
    if (!iframe?.hasAttribute("src")) return;
    formWrapper?.classList.add("is-loaded");
    formWrapper?.classList.remove("is-error");
    announce(message("Appointment form loaded. Share only the basic details needed for routine appointment coordination.", "अपॉइंटमेंट फ़ॉर्म खुल गया है। अपॉइंटमेंट के लिए केवल ज़रूरी जानकारी साझा करें।"));
  };

  const markFormError = () => {
    clearTimeout(formLoadTimeout);
    formWrapper?.classList.add("is-error");
    announce(message("The appointment form could not be loaded. Please call or email the clinic for routine booking help.", "अपॉइंटमेंट फ़ॉर्म नहीं खुल सका। कृपया क्लिनिक को फ़ोन करें या ईमेल भेजें।"));
  };

  // Set timeout for form loading
  const setFormLoadTimeout = () => {
    formLoadTimeout = setTimeout(() => {
      if (!formWrapper?.classList.contains("is-loaded")) {
        markFormError();
      }
    }, FORM_LOAD_TIMEOUT);
  };

  iframe?.addEventListener("load", markFormLoaded);
  iframe?.addEventListener("error", markFormError);
  
  const revealBooking = (event) => {
    event?.preventDefault();
    if (!formSection) return;
    qualifications?.classList.add("hidden");
    formSection.classList.remove("hidden");
    formSection.removeAttribute("hidden");
    if (sticky) sticky.hidden = true;
    announce(message("Read the notice below before opening the appointment form.", "अपॉइंटमेंट फ़ॉर्म खोलने से पहले नीचे दी गई सूचना पढ़ें।"));
    formSection.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    requestAnimationFrame(() => formSection.querySelector("input, select, textarea")?.focus());
  };

  controls.forEach((control) => control.addEventListener("click", revealBooking));
  document.querySelector("[data-open-embedded-booking]")?.addEventListener("click", () => {
    if (!consent?.checked) {
      if (consentError) consentError.hidden = false;
      consent?.focus();
      announce(message("Please confirm the privacy and emergency-use notice before opening the form.", "फ़ॉर्म खोलने से पहले गोपनीयता और आपातकालीन उपयोग की सूचना पढ़कर पुष्टि करें।"));
      return;
    }
    if (consentError) consentError.hidden = true;
    if (!iframe?.dataset.src || iframe.hasAttribute("src")) return;
    if (gate) gate.hidden = true;
    iframe.src = iframe.dataset.src;
    iframe.hidden = false;
    setFormLoadTimeout();
    formWrapper?.classList.remove("is-error");
    iframe.focus();
    announce(message("Loading the appointment form.", "अपॉइंटमेंट फ़ॉर्म खुल रहा है।"));
  });
  const heroAction = document.getElementById("heroStartBooking");
  if (sticky && heroAction && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      const formIsClosed = formSection?.hasAttribute("hidden") || formSection?.classList.contains("hidden");
      sticky.hidden = !formIsClosed || entry.isIntersecting || entry.boundingClientRect.bottom > 0;
    });
    observer.observe(heroAction);
    sticky.addEventListener("click", revealBooking);
  }

  if (window.location.hash === "#booking-form-section") revealBooking();
});
