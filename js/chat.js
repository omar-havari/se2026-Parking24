/* chat.js — AI assistant chat widget, connected to chatbot.php (Claude API) */


/* Append a message bubble to the chat window */
function appendMessage(role, html) {
  const messages = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = 'msg ' + role;
  div.innerHTML = `
    <div class="msg-avatar ${role === 'bot' ? 'bot' : 'usr'}">${role === 'bot' ? 'AI' : 'U'}</div>
    <div class="msg-bubble">${html}</div>
  `;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
  return div;
}

/* Show the three-dot typing indicator; caller removes it when the reply arrives */
function showTyping() {
  return appendMessage('bot', '<div class="typing"><span></span><span></span><span></span></div>');
}

function sendChat() {
  const input = document.getElementById('chat-input');
  const msg   = input.value.trim();
  if (!msg) return;
  input.value = '';

  appendMessage('user', msg);
  const typingEl = showTyping();

  fetch('chatbot.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'message=' + encodeURIComponent(msg)
  })
  .then(r => r.json())
  .then(data => {
    typingEl.remove();
    appendMessage('bot', data.reply);
  })
  .catch(() => {
    typingEl.remove();
    appendMessage('bot', 'Sorry, something went wrong. Please try again.');
  });
}

/* Allow pressing Enter to send */
document.getElementById('chat-input')
  .addEventListener('keydown', (e) => { if (e.key === 'Enter') sendChat(); });
