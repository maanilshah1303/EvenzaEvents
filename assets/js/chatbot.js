// DOM Elements
const chatbotToggle = document.getElementById('chatbot-toggle');
const chatbotWidget = document.getElementById('chatbot-widget');
const closeButton = document.getElementById('close-chatbot');
const sendButton = document.getElementById('send-message');
const inputField = document.getElementById('chatbot-input-field');
const messagesContainer = document.getElementById('chatbot-messages');

// Toggle chatbot visibility
chatbotToggle.addEventListener('click', () => {
    chatbotWidget.style.display = 'flex';
    chatbotToggle.style.display = 'none';
    scrollToBottom();
});

// Close chatbot
closeButton.addEventListener('click', () => {
    chatbotWidget.style.display = 'none';
    chatbotToggle.style.display = 'flex';
});

// Send message when button is clicked
sendButton.addEventListener('click', sendMessage);

// Send message when Enter key is pressed
inputField.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

// Function to send message
function sendMessage() {
    const message = inputField.value.trim();
    if (message === '') return;
    
    // Add user message to chat
    addMessage(message, 'user');
    
    // Clear input field
    inputField.value = '';
    
    // Get bot response (with a slight delay to simulate thinking)
    setTimeout(() => {
        const response = getBotResponse(message);
        addMessage(response, 'bot');
    }, 600);
}

// Function to add message to chat
function addMessage(text, sender) {
    const messageElement = document.createElement('div');
    messageElement.classList.add('message', `${sender}-message`);
    
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    
    messageElement.appendChild(paragraph);
    messagesContainer.appendChild(messageElement);
    
    scrollToBottom();
}

// Function to scroll chat to bottom
function scrollToBottom() {
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Simple AI response function (in a real app, this would use a more sophisticated AI model or API)
function getBotResponse(message) {
    // Convert message to lowercase for easier matching
    const lowerMessage = message.toLowerCase();
    
    // Common greetings
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
        return 'Hello! How can I help you with event planning today?';
    }
    
    // Questions about events
    if (lowerMessage.includes('event') && (lowerMessage.includes('create') || lowerMessage.includes('make') || lowerMessage.includes('organize'))) {
        return 'To create an event, please log in as an organizer and click on "Create Event" in your dashboard. You can then fill in all the event details including name, date, venue, and description.';
    }
    
    if (lowerMessage.includes('register') || lowerMessage.includes('sign up') || lowerMessage.includes('join event')) {
        return 'To register for an event, navigate to the event details page and click the "Register" button. You\'ll need to be logged in as an attendee first.';
    }
    
    if (lowerMessage.includes('ticket') || lowerMessage.includes('qr code')) {
        return 'After registering for an event, you can find your e-tickets with QR codes in your attendee dashboard under "My Tickets". You can download them or show them directly from your phone at the event.';
    }
    
    if (lowerMessage.includes('payment') || lowerMessage.includes('pay') || lowerMessage.includes('fee')) {
        return 'We accept payments via UPI, credit card, and debit card. All payment information is securely processed. For free events, no payment is required.';
    }
    
    if (lowerMessage.includes('cancel') || lowerMessage.includes('refund')) {
        return 'To cancel your registration, go to "My Tickets" in your dashboard and select the cancel option. Refund policies vary by event and are set by the organizer.';
    }
    
    // Questions about the platform
    if (lowerMessage.includes('about') || lowerMessage.includes('evenza')) {
        return 'Evenza Event Planners is a comprehensive platform for managing college and corporate events. We provide tools for event creation, registration, ticketing, and analytics.';
    }
    
    // Update contact information in responses
    if (lowerMessage.includes('contact') || lowerMessage.includes('support') || lowerMessage.includes('help')) {
        return 'For support, please email us at support@evenza.com or call +91 8347435834 / +91 9099990067. You can also visit our Contact page for more options.';
    }
    
    // Default responses
    const defaultResponses = [
        'I\'m not sure I understand. Could you rephrase that?',
        'That\'s an interesting question. Let me help you find more information about that.',
        'I\'m still learning about event planning. Could you be more specific?',
        'For detailed information on that topic, you might want to check our FAQ section or contact our support team.',
        'I\'d be happy to help with that. Could you provide more details?'
    ];
    
    // Return a random default response
    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
}