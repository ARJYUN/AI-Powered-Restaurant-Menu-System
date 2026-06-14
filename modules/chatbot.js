export function initChatbot({ container }) {
  const messagesBox = container.querySelector("#chatMessages");
  const inputField = container.querySelector("#chatInput");
  const sendBtn = container.querySelector("#chatSend");
  const quickActions = container.querySelectorAll(".quick-action-btn");

  if (!messagesBox || !inputField || !sendBtn) return;

  function appendUserMessage(text) {
    const row = document.createElement("div");
    row.className = "chat-row";
    row.innerHTML = `
      <div class="bot-avatar" style="visibility: hidden;">🤖</div>
      <div class="chat-bubble user">
        ${escapeHtml(text)}
      </div>
    `;
    messagesBox.appendChild(row);
    messagesBox.scrollTop = messagesBox.scrollHeight;
  }

  function appendBotMessage(text) {
    const row = document.createElement("div");
    row.className = "chat-row";
    row.innerHTML = `
      <div class="bot-avatar">🤖</div>
      <div class="chat-bubble">
        ${escapeHtml(text)}
      </div>
    `;
    messagesBox.appendChild(row);
    messagesBox.scrollTop = messagesBox.scrollHeight;
  }

  async function submitQuestion(question) {
    appendUserMessage(question);
    inputField.disabled = true;
    sendBtn.disabled = true;
    sendBtn.textContent = "· · ·";

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question })
      });

      const data = await response.json();
      if (response.ok) {
        appendBotMessage(data.reply);
      } else {
        appendBotMessage(data.reply || data.error || "Sorry, I am offline right now.");
      }
    } catch (error) {
      appendBotMessage("Sorry, I couldn't reach the server.");
    } finally {
      inputField.disabled = false;
      sendBtn.disabled = false;
      sendBtn.textContent = "Send";
      inputField.focus();
    }
  }

  sendBtn.addEventListener("click", () => {
    const q = inputField.value.trim();
    if (!q) return;
    inputField.value = "";
    submitQuestion(q);
  });

  inputField.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      sendBtn.click();
    }
  });

  quickActions.forEach(btn => {
    btn.addEventListener("click", () => {
      const q = btn.dataset.query;
      if (q) submitQuestion(q);
    });
  });

  return {
    refresh: () => {} // Nothing to refresh manually as we aren't re-rendering everything
  };
}

function escapeHtml(text) {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  };
  return text.replace(/[&<>"']/g, function(m) { return map[m]; });
}
