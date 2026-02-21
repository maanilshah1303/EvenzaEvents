// DOM Elements
const themeToggle = document.querySelector('.theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');
const featuredEventsContainer = document.getElementById('featured-events');
const newsletterForm = document.getElementById('newsletter-form');

// Theme Toggle Functionality
themeToggle.addEventListener('click', () => {
    document.body.setAttribute('data-theme', 
        document.body.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    
    // Update icon
    if (document.body.getAttribute('data-theme') === 'dark') {
        themeIcon.classList.remove('fa-moon');
        themeIcon.classList.add('fa-sun');
    } else {
        themeIcon.classList.remove('fa-sun');
        themeIcon.classList.add('fa-moon');
    }

    // Save preference to localStorage
    localStorage.setItem('theme', document.body.getAttribute('data-theme'));
});

// Check for saved theme preference
const savedTheme = localStorage.getItem('theme');
if (savedTheme) {
    document.body.setAttribute('data-theme', savedTheme);
    if (savedTheme === 'dark') {
        themeIcon.classList.remove('fa-moon');
        themeIcon.classList.add('fa-sun');
    }
}

// Mobile Navigation Toggle
hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('active');
});

// Close mobile menu when a link is clicked
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinks.classList.remove('active');
    });
});

// Sample Featured Events Data (In a real app, this would come from an API)
const featuredEvents = [
    {
        id: 1,
        title: 'Tech Conference 2023',
        date: '2023-12-15',
        venue: 'Convention Center, Mumbai',
        description: 'Join us for the biggest tech conference of the year featuring industry leaders.',
        image: 'assets/images/event1.jpg'
    },
    {
        id: 2,
        title: 'College Cultural Fest',
        date: '2023-11-20',
        venue: 'University Auditorium, Delhi',
        description: 'A celebration of art, music, and culture with performances from talented students.',
        image: 'assets/images/event2.jpg'
    },
    {
        id: 3,
        title: 'Corporate Leadership Summit',
        date: '2023-12-05',
        venue: 'Business Center, Bangalore',
        description: 'Network with top executives and learn leadership strategies for the modern workplace.',
        image: 'assets/images/event3.jpg'
    }
];

// Function to format date
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// Load Featured Events
function loadFeaturedEvents() {
    if (featuredEventsContainer) {
        featuredEventsContainer.innerHTML = '';
        
        featuredEvents.forEach(event => {
            const eventCard = document.createElement('div');
            eventCard.classList.add('event-card');
            
            eventCard.innerHTML = `
                <div class="event-image">
                    <img src="${event.image}" alt="${event.title}">
                </div>
                <div class="event-details">
                    <span class="event-date">${formatDate(event.date)}</span>
                    <h3 class="event-title">${event.title}</h3>
                    <p class="event-location"><i class="fas fa-map-marker-alt"></i> ${event.venue}</p>
                    <p class="event-description">${event.description}</p>
                    <a href="pages/event-details.html?id=${event.id}" class="btn btn-primary">View Details</a>
                </div>
            `;
            
            featuredEventsContainer.appendChild(eventCard);
        });
    }
}

// Newsletter Form Submission
if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = newsletterForm.querySelector('input[type="email"]').value;
        
        // In a real app, you would send this to your backend
        console.log(`Newsletter subscription for: ${email}`);
        
        // Show success message
        alert('Thank you for subscribing to our newsletter!');
        newsletterForm.reset();
    });
}

// Initialize when DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
    loadFeaturedEvents();
});

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        
        const targetId = this.getAttribute('href');
        const targetElement = document.querySelector(targetId);
        
        if (targetElement) {
            window.scrollTo({
                top: targetElement.offsetTop - 100,
                behavior: 'smooth'
            });
        }
    });
});

// Add animation on scroll
function animateOnScroll() {
    const elements = document.querySelectorAll('.feature-card, .event-card, .testimonial');
    
    elements.forEach(element => {
        const elementPosition = element.getBoundingClientRect().top;
        const screenPosition = window.innerHeight / 1.3;
        
        if (elementPosition < screenPosition) {
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }
    });
}

// Set initial styles for animation
document.querySelectorAll('.feature-card, .event-card, .testimonial').forEach(element => {
    element.style.opacity = '0';
    element.style.transform = 'translateY(20px)';
    element.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
});

// Listen for scroll events
window.addEventListener('scroll', animateOnScroll);
window.addEventListener('load', animateOnScroll);

// FAQ Toggle Functionality
document.querySelectorAll('.faq-question').forEach(question => {
    question.addEventListener('click', () => {
        const answer = question.nextElementSibling;
        const icon = question.querySelector('i');
        
        // Toggle answer visibility
        answer.style.display = answer.style.display === 'block' ? 'none' : 'block';
        
        // Rotate icon
        icon.style.transform = answer.style.display === 'block' ? 'rotate(180deg)' : 'rotate(0)';
    });
});