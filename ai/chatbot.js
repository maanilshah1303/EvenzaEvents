document.addEventListener('DOMContentLoaded', function() {
    const chatbotMessages = document.getElementById('chatbot-messages');
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    
    // Sample responses for the chatbot
    const responses = {
        greetings: [
            "Hello! How can I help you with event planning today?",
            "Hi there! What kind of event are you interested in?",
            "Welcome to Evenza Event Planners! How may I assist you?"
        ],
        events: [
            "We offer various types of events including college festivals, corporate conferences, seminars, and cultural programs.",
            "Our most popular events are tech conferences and college cultural fests. Would you like to know more about them?",
            "You can browse all our upcoming events on the Events page. Would you like me to direct you there?"
        ],
        registration: [
            "Registration is simple! Just create an account, browse events, and click on 'Register' for the event you're interested in.",
            "To register for an event, you'll need to log in first. Then select your event and complete the registration process.",
            "After registration, you'll receive a confirmation email with your e-ticket containing a QR code for entry."
        ],
        payment: [
            "We accept payments via UPI, credit cards, and debit cards. All transactions are secure.",
            "For free events, no payment is required. For paid events, you can complete payment during the registration process.",
            "If you're facing any issues with payment, please contact our support team at support@evenza.com."
        ],
        contact: [
            "You can reach us at info@evenza.com or call us at +91 98765 43210.",
            "Our office is located at 123 Event Street, Mumbai, India. Feel free to visit us during business hours.",
            "For urgent queries, please call our helpline at +91 98765 43210. We're available 24/7."
        ],
        default: [
            "I'm not sure I understand. Could you please rephrase your question?",
            "That's an interesting question. Let me connect you with our support team for more detailed information.",
            "I'm still learning! Could you try asking something about events, registration, or payment options?"
        ]
    };
    
    // Keywords to match user queries
    const keywords = {
        greetings: ['hello', 'hi', 'hey', 'greetings', 'howdy', 'hola'],
        events: ['event', 'events', 'festival', 'conference', 'seminar', 'workshop', 'program'],
        registration: ['register', 'registration', 'sign up', 'join', 'attend', 'ticket', 'booking'],
        payment: ['pay', 'payment', 'cost', 'price', 'fee', 'money', 'upi', 'card'],
        contact: ['contact', 'email', 'phone', 'call', 'reach', 'support', 'help']
    };
    
    // Function to get random response from category
    function getRandomResponse(category) {
        const categoryResponses = responses[category] || responses.default;
        const randomIndex = Math.floor(Math.random() * categoryResponses.length);
        return categoryResponses[randomIndex];
    }
    
    // Function to categorize user input
    function categorizeInput(input) {
        input = input.toLowerCase();
        
        for (const category in keywords) {
            for (const keyword of keywords[category]) {
                if (input.includes(keyword)) {
                    return category;
                }
            }
        }
        
        return 'default';
    }
    
    // Function to add message to chat
    function addMessage(message, isUser = false) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message');
        messageDiv.classList.add(isUser ? 'user-message' : 'bot-message');
        
        const messagePara = document.createElement('p');
        messagePara.textContent = message;
        
        messageDiv.appendChild(messagePara);
        chatbotMessages.appendChild(messageDiv);
        
        // Scroll to bottom of messages
        chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    }
    
    // Function to handle user input
    function handleUserInput() {
        const message = userInput.value.trim();
        
        if (message === '') return;
        
        // Add user message to chat
        addMessage(message, true);
        
        // Clear input field
        userInput.value = '';
        
        // Simulate thinking
        setTimeout(() => {
            // Categorize input and get response
            const category = categorizeInput(message);
            const response = getRandomResponse(category);
            
            // Add bot response to chat
            addMessage(response);
        }, 500);
    }
    
    // Event listeners
    if (sendBtn) {
        sendBtn.addEventListener('click', handleUserInput);
    }
    
    if (userInput) {
        userInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                handleUserInput();
            }
        });
    }
    
    // Suggest common questions after a delay
    setTimeout(() => {
        if (chatbotMessages) {
            addMessage("Here are some things you can ask me about:");
            addMessage("1. What types of events");