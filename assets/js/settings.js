// Check authentication on page load
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in and is an organizer
    const userRole = localStorage.getItem('userRole');
    const isLoggedIn = localStorage.getItem('isLoggedIn');

    if (!isLoggedIn || userRole !== 'organizer') {
        window.location.href = 'login.html';
        return;
    }

    // Set organizer name in navigation
    const organizerName = localStorage.getItem('userName');
    document.getElementById('organizer-name').textContent = organizerName || 'Organizer';

    // Load saved settings
    loadSettings();

    // Initialize theme
    initializeTheme();

    // Add event listeners
    setupEventListeners();
});

// Load saved settings from localStorage or mock API
function loadSettings() {
    // Mock data - replace with API calls in production
    const mockSettings = {
        account: {
            email: 'organizer@example.com',
            username: 'EventOrganizer'
        },
        notifications: {
            emailNotifications: {
                newRegistration: true,
                eventReminder: true,
                payment: true,
                marketing: false
            },
            pushNotifications: {
                newRegistration: true,
                eventReminder: false
            }
        },
        payment: {
            accountHolder: 'John Doe',
            bankName: 'Example Bank',
            accountNumber: '1234567890',
            ifscCode: 'EXBK0012345',
            upiId: 'johndoe@exbank'
        },
        privacy: {
            profileVisibility: 'public',
            twoFactorAuth: false,
            dataSharing: true
        },
        appearance: {
            theme: localStorage.getItem('theme') || 'light',
            fontSize: 'medium',
            colorScheme: 'default'
        }
    };

    // Populate form fields
    populateAccountSettings(mockSettings.account);
    populateNotificationSettings(mockSettings.notifications);
    populatePaymentSettings(mockSettings.payment);
    populatePrivacySettings(mockSettings.privacy);
    populateAppearanceSettings(mockSettings.appearance);
}

// Setup event listeners for all forms and buttons
function setupEventListeners() {
    // Logout button
    document.getElementById('logout-btn').addEventListener('click', function() {
        localStorage.clear();
        window.location.href = 'login.html';
    });

    // Theme toggle
    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);

    // Form submissions
    document.getElementById('account-settings-form').addEventListener('submit', handleAccountSettingsSubmit);
    document.getElementById('notification-settings-form').addEventListener('submit', handleNotificationSettingsSubmit);
    document.getElementById('payment-settings-form').addEventListener('submit', handlePaymentSettingsSubmit);
    document.getElementById('privacy-settings-form').addEventListener('submit', handlePrivacySettingsSubmit);
    document.getElementById('appearance-settings-form').addEventListener('submit', handleAppearanceSettingsSubmit);
}

// Form submission handlers
function handleAccountSettingsSubmit(e) {
    e.preventDefault();
    const formData = {
        username: document.getElementById('username').value,
        currentPassword: document.getElementById('current-password').value,
        newPassword: document.getElementById('new-password').value,
        confirmPassword: document.getElementById('confirm-password').value
    };

    if (formData.newPassword !== formData.confirmPassword) {
        alert('New passwords do not match!');
        return;
    }

    // Mock API call - replace with actual API call
    console.log('Saving account settings:', formData);
    alert('Account settings saved successfully!');
}

function handleNotificationSettingsSubmit(e) {
    e.preventDefault();
    const formData = {
        emailNotifications: {
            newRegistration: document.getElementById('notify-new-registration').checked,
            eventReminder: document.getElementById('notify-event-reminder').checked,
            payment: document.getElementById('notify-payment').checked,
            marketing: document.getElementById('notify-marketing').checked
        },
        pushNotifications: {
            newRegistration: document.getElementById('push-new-registration').checked,
            eventReminder: document.getElementById('push-event-reminder').checked
        }
    };

    // Mock API call
    console.log('Saving notification settings:', formData);
    alert('Notification preferences saved successfully!');
}

function handlePaymentSettingsSubmit(e) {
    e.preventDefault();
    const formData = {
        accountHolder: document.getElementById('account-holder').value,
        bankName: document.getElementById('bank-name').value,
        accountNumber: document.getElementById('account-number').value,
        ifscCode: document.getElementById('ifsc-code').value,
        upiId: document.getElementById('upi-id').value
    };

    // Mock API call
    console.log('Saving payment settings:', formData);
    alert('Payment details saved successfully!');
}

function handlePrivacySettingsSubmit(e) {
    e.preventDefault();
    const formData = {
        profileVisibility: document.getElementById('profile-visibility').value,
        twoFactorAuth: document.getElementById('two-factor-auth').checked,
        dataSharing: document.getElementById('data-sharing').checked
    };

    // Mock API call
    console.log('Saving privacy settings:', formData);
    alert('Privacy settings saved successfully!');
}

// Helper functions for populating forms
function populateAccountSettings(settings) {
    document.getElementById('account-email').value = settings.email;
    document.getElementById('username').value = settings.username;
}

function populateNotificationSettings(settings) {
    const { emailNotifications, pushNotifications } = settings;
    document.getElementById('notify-new-registration').checked = emailNotifications.newRegistration;
    document.getElementById('notify-event-reminder').checked = emailNotifications.eventReminder;
    document.getElementById('notify-payment').checked = emailNotifications.payment;
    document.getElementById('notify-marketing').checked = emailNotifications.marketing;
    document.getElementById('push-new-registration').checked = pushNotifications.newRegistration;
    document.getElementById('push-event-reminder').checked = pushNotifications.eventReminder;
}

function populatePaymentSettings(settings) {
    document.getElementById('account-holder').value = settings.accountHolder;
    document.getElementById('bank-name').value = settings.bankName;
    document.getElementById('account-number').value = settings.accountNumber;
    document.getElementById('ifsc-code').value = settings.ifscCode;
    document.getElementById('upi-id').value = settings.upiId;
}

function populatePrivacySettings(settings) {
    document.getElementById('profile-visibility').value = settings.profileVisibility;
    document.getElementById('two-factor-auth').checked = settings.twoFactorAuth;
    document.getElementById('data-sharing').checked = settings.dataSharing;
}

// Theme management
function initializeTheme() {
    const theme = localStorage.getItem('theme') || 'light';
    document.body.setAttribute('data-theme', theme);
    updateThemeToggleButton(theme);
}

function toggleTheme() {
    const currentTheme = document.body.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.body.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeToggleButton(newTheme);
}

function updateThemeToggleButton(theme) {
    const button = document.getElementById('theme-toggle');
    const icon = button.querySelector('i');
    if (theme === 'dark') {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    } else {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    }
}