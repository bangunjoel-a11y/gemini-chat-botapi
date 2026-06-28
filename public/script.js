const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const submitButton = form.querySelector('button[type="submit"]');

let conversation = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage('user', userMessage);
  conversation.push({ role: 'user', text: userMessage });

  input.value = '';
  input.disabled = true;
  submitButton.disabled = true;

  const thinkingMessage = appendMessage('bot', 'Thinking...');

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ conversation })
    });

    if (!response.ok) {
      throw new Error(`Server responded with ${response.status}`);
    }

    const data = await response.json();
    const aiReply = data && typeof data.result === 'string' ? data.result.trim() : '';

    if (aiReply) {
      conversation.push({ role: 'model', text: aiReply });
      updateMessage(thinkingMessage, aiReply);
    } else {
      conversation.push({ role: 'model', text: 'Sorry, no response received.' });
      updateMessage(thinkingMessage, 'Sorry, no response received.');
    }
  } catch (error) {
    updateMessage(thinkingMessage, 'Failed to get response from server.');
  } finally {
    input.disabled = false;
    submitButton.disabled = false;
    input.focus();
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  scrollChatToBottom();
  return msg;
}

function updateMessage(element, text) {
  if (element) {
    element.textContent = text;
  }
  scrollChatToBottom();
}

function scrollChatToBottom() {
  chatBox.scrollTop = chatBox.scrollHeight;
}
