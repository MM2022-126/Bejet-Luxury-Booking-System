// DOM elements
const chatToggle = document.getElementById('chatToggle');
const chatBot = document.getElementById('chatbot');
const chatClose = document.getElementById('chatClose');
const chatBody = document.getElementById('chatBody');
const chatInput = document.getElementById('chatInput');
const chatSend = document.getElementById('chatSend');

// Store temporary user info for out-of-context questions
let userInfo = [];

// Open chatbot
chatToggle.addEventListener('click', () => {
    chatBot.style.display = 'flex';
});

// Close chatbot
chatClose.addEventListener('click', () => {
    chatBot.style.display = 'none';
});

// Add a message to chat window
function addMessage(text, sender, isTyping = false) {
    const div = document.createElement('div');
    div.classList.add('chat-message', sender);
    if (isTyping) div.classList.add('typing'); // special class for typing
    div.textContent = text;
    chatBody.appendChild(div);
    chatBody.scrollTop = chatBody.scrollHeight;
}

// Send message to bot
async function botReplyAPI(input) {
    // Add typing indicator
    addMessage("Typing...", "bot", true);

    try {
        const res = await fetch('http://localhost:3000/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: input })
        });

        const data = await res.json();

        // Remove typing message
        const typingMsg = chatBody.querySelector('.chat-message.typing');
        if (typingMsg) typingMsg.remove();

        let reply = data.reply;

        // Check if out-of-context response (asks for name/email)
        if (reply.includes("name and email")) {
            if (userInfo.length === 0) {
                reply = "Thank you! We received your name. Please provide your email.";
                userInfo.push(input);
            } else if (userInfo.length === 1) {
                userInfo.push(input);
                reply = `Thank you! We received your info: ${userInfo.join(', ')}. Our team will contact you soon.`;
                userInfo = []; // reset after collecting
            }
        }

        // Optional: Plan-aware responses
        if (/starter|pro|premium/i.test(input)) {
            const plan = input.match(/starter|pro|premium/i)[0];
            const price = plan.toLowerCase() === 'pro' ? 699 : 299;
            reply += `\n👉 [Buy ${plan} Plan](payment.html?plan=${encodeURIComponent(plan)}&price=${price})`;
        }

        addMessage(reply, 'bot');

    } catch (err) {
        const typingMsg = chatBody.querySelector('.chat-message.typing');
        if (typingMsg) typingMsg.remove();
        addMessage("Sorry, I cannot respond now.", 'bot');
        console.error(err);
    }
}

// Send message when clicking send
chatSend.addEventListener('click', () => {
    const input = chatInput.value.trim();
    if (!input) return;
    addMessage(input, 'user');
    chatInput.value = '';
    botReplyAPI(input);
});

// Send message on Enter key
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') chatSend.click();
});
