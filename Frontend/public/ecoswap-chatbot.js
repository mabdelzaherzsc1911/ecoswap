(function () {
  const DEFAULTS = {
    apiUrl: "http://localhost:8000/chat",
    locale: "auto",
    position: "right",
    userId: null,
    title: "EcoSwap Assistant",
    subtitle: "Smart swap support",
  };

  function createElement(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }

  function getUserId() {
    const key = "ecs_chatbot_user";
    let value = localStorage.getItem(key);
    if (!value) {
      value = "ecs_" + Math.random().toString(36).slice(2);
      localStorage.setItem(key, value);
    }
    return value;
  }

  // Mirrors getStoredAuthToken() from ecoswapAuthApi.js (key: ecoswap_token, fallback: token).
  function isUserLoggedIn() {
    try {
      return Boolean(
        localStorage.getItem("ecoswap_token") || localStorage.getItem("token")
      );
    } catch {
      return false;
    }
  }

  function detectLocale(text) {
    if (!text) return "en";
    return /[\u0600-\u06FF]/.test(text) ? "ar-eg" : "en";
  }

  function formatActionMessage(action, language) {
    if (!action || !action.url) return "";
    const isArabic = (language || "").startsWith("ar");
    const route = action.url;
    if (route === "/requests") {
      return isArabic
        ? "تقدر تروح لصفحة الطلبات من القائمة."
        : "You can open the Requests page from the menu.";
    }
    if (route === "/add-item") {
      return isArabic
        ? "تقدر تروح لصفحة اضافة منتج من القائمة."
        : "You can open the Add Item page from the menu.";
    }
    if (route === "/items") {
      return isArabic
        ? "تقدر تروح لصفحة التصفح من القائمة."
        : "You can open the Browse page from the menu.";
    }
    if (route === "/profile") {
      return isArabic
        ? "تقدر تروح لصفحة البروفايل من القائمة."
        : "You can open the Profile page from the menu.";
    }
    return isArabic
      ? "تقدر تروح للصفحة المطلوبة من القائمة."
      : "You can open the page from the menu.";
  }

  class EcoSwapChatbot {
    constructor(options) {
      this.options = Object.assign({}, DEFAULTS, options || {});
      this.state = {
        isOpen: false,
        isTyping: false,
        history: [],
        lastIntent: null,
        lastTopic: null,
      };
      this.userId = this.options.userId || getUserId();
      this.root = this.buildUI();
      document.body.appendChild(this.root);
      this.addMessage("bot", this.getWelcomeMessage());

      // Hide the whole widget unless the user is logged in; react to login/logout live.
      this.applyAuthVisibility();
      this.startAuthWatch();
    }

    // Show the widget only when logged in; hide (and close) it otherwise.
    applyAuthVisibility() {
      const loggedIn = isUserLoggedIn();
      this.root.style.display = loggedIn ? "" : "none";
      if (!loggedIn && this.state.isOpen) {
        this.toggleOpen(false);
      }
    }

    // Watch login state: same-tab polling + cross-tab storage event + focus.
    startAuthWatch() {
      this._lastAuth = isUserLoggedIn();
      const check = () => {
        const now = isUserLoggedIn();
        if (now !== this._lastAuth) {
          this._lastAuth = now;
          this.applyAuthVisibility();
        }
      };
      this._authInterval = setInterval(check, 1000);
      window.addEventListener("storage", check);
      window.addEventListener("focus", check);
      document.addEventListener("visibilitychange", check);
    }

    getWelcomeMessage() {
      return "Welcome to EcoSwap! Ask me about uploading items, browsing, or exchanges.";
    }

    buildUI() {
      const root = createElement("div", "ecs-chatbot");

      const toggle = createElement("button", "ecs-chatbot-toggle");
      toggle.setAttribute("aria-label", "Open EcoSwap chat");
     toggle.innerHTML =
  '<img src="/chat-icon3.png" alt="" style="width:50px;height:50px;object-fit:contain;" />';
      const panel = createElement("div", "ecs-chatbot-panel");
      const header = createElement("div", "ecs-chatbot-header");
      const headerText = createElement("div", "ecs-chatbot-header-text");
      const title = createElement("div", "ecs-chatbot-title", this.options.title);
      const subtitle = createElement("div", "ecs-chatbot-subtitle", this.options.subtitle);
      headerText.appendChild(title);
      headerText.appendChild(subtitle);
      const closeBtn = createElement("button", "ecs-chatbot-close", "×");
      closeBtn.setAttribute("aria-label", "Close chat");
      header.appendChild(headerText);
      header.appendChild(closeBtn);

      const messages = createElement("div", "ecs-chatbot-messages");
      const quickReplies = createElement("div", "ecs-chatbot-quickreplies");
      const inputWrap = createElement("div", "ecs-chatbot-input");
      const textarea = createElement("textarea", "ecs-chatbot-textarea");
      textarea.placeholder = "Ask about anything";
      const send = createElement("button", "ecs-chatbot-send", "Send");

      inputWrap.appendChild(textarea);
      inputWrap.appendChild(send);

      panel.appendChild(header);
      panel.appendChild(messages);
      panel.appendChild(quickReplies);
      panel.appendChild(inputWrap);

      root.appendChild(panel);
      root.appendChild(toggle);

      toggle.addEventListener("click", () => this.toggleOpen());
      closeBtn.addEventListener("click", () => this.toggleOpen(false));
      send.addEventListener("click", () => this.handleSend());
      textarea.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && !event.shiftKey) {
          event.preventDefault();
          this.handleSend();
        }
      });

      this.elements = { panel, messages, quickReplies, textarea, send };

      return root;
    }

    toggleOpen(force) {
      this.state.isOpen = typeof force === "boolean" ? force : !this.state.isOpen;
      this.root.classList.toggle("is-open", this.state.isOpen);
      if (this.state.isOpen) {
        this.elements.textarea.focus();
      }
    }

    addMessage(role, text) {
      const message = createElement("div", "ecs-chatbot-message " + role);
      message.textContent = text;
      this.elements.messages.appendChild(message);
      this.elements.messages.scrollTop = this.elements.messages.scrollHeight;
      this.state.history.push({ role, text });
    }

    setTyping(isTyping) {
      this.state.isTyping = isTyping;
      const existing = this.elements.messages.querySelector(".ecs-chatbot-message.typing");
      if (existing) {
        existing.remove();
      }
      if (isTyping) {
        const typing = createElement("div", "ecs-chatbot-message bot typing");
        const dots = createElement("div", "ecs-chatbot-typing");
        dots.innerHTML = "<span></span><span></span><span></span>";
        typing.appendChild(dots);
        this.elements.messages.appendChild(typing);
        this.elements.messages.scrollTop = this.elements.messages.scrollHeight;
      }
    }

    renderQuickReplies(suggestions) {
      this.elements.quickReplies.innerHTML = "";
      if (!suggestions || suggestions.length === 0) return;
      suggestions.slice(0, 4).forEach((label) => {
        const chip = createElement("button", "ecs-chatbot-chip", label);
        chip.addEventListener("click", () => {
          this.elements.textarea.value = label;
          this.handleSend();
        });
        this.elements.quickReplies.appendChild(chip);
      });
    }

    async handleSend() {
      const value = this.elements.textarea.value.trim();
      if (!value || this.state.isTyping) return;
      this.elements.textarea.value = "";
      this.addMessage("user", value);

      const locale = this.options.locale === "auto" ? detectLocale(value) : this.options.locale;
      this.state.lastLocale = locale;

      this.setTyping(true);

      try {
        const response = await fetch(this.options.apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: value,
            user_id: this.userId,
            locale: locale,
          }),
        });
        if (!response.ok) {
          throw new Error("Request failed");
        }
        const payload = await response.json();
        if (payload.language) {
          this.state.lastLocale = payload.language;
        }
        this.state.lastIntent = payload.intent;
        this.state.lastTopic = payload.topic;
        this.addMessage("bot", payload.response);
        this.renderQuickReplies(payload.suggestions || []);
        if (payload.actions && payload.actions.length) {
          const action = payload.actions[0];
          if (action.type === "navigate" && action.url) {
          const actionMessage = formatActionMessage(action, payload.language || this.state.lastLocale || locale);
            if (actionMessage) {
              this.addMessage("bot", actionMessage);
            }
          }
        }
      } catch (error) {
        this.addMessage(
          "bot",
          locale.startsWith("ar")
            ? "حصلت مشكلة بسيطة. جرب تاني بعد شوية."
            : "Something went wrong. Please try again."
        );
      } finally {
        this.setTyping(false);
      }
    }
  }

  window.EcoSwapChatbot = EcoSwapChatbot;
})();
