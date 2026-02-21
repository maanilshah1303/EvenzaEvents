document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const userRole = localStorage.getItem('userRole');
    
    if (!isLoggedIn || (userRole !== 'organizer' && userRole !== 'admin')) {
        window.location.href = '../pages/login.html';
        return;
    }

    // Set organizer name
    const organizerName = localStorage.getItem('firstName') || 'Organizer';
    document.getElementById('organizer-name').textContent = organizerName;

    // Load profile data
    loadProfileData();

    // Handle form submission
    const form = document.getElementById('profile-form');
    form.addEventListener('submit', handleSubmit);

    // Handle logout
    document.getElementById('logout-btn').addEventListener('click', handleLogout);

    // Load profile data
    function loadProfileData() {
        // In a real application, this would be an API call
        const userId = localStorage.getItem('userId');
        const token = localStorage.getItem('token');

        // Mock data for demonstration
        const mockProfileData = getMockProfileData();
        populateProfileForm(mockProfileData);
        updateProfileStats(mockProfileData.stats);
        updateAccountStatus(mockProfileData.account);
    }

    // Populate form with profile data
    function populateProfileForm(data) {
        document.getElementById('first-name').value = data.firstName;
        document.getElementById('last-name').value = data.lastName;
        document.getElementById('email').value = data.email;
        document.getElementById('phone').value = data.phone;
        document.getElementById('org-name').value = data.organization.name;
        document.getElementById('org-description').value = data.organization.description;
        document.getElementById('website').value = data.organization.website;
        document.getElementById('facebook').value = data.social.facebook;
        document.getElementById('twitter').value = data.social.twitter;
        document.getElementById('linkedin').value = data.social.linkedin;
        document.getElementById('instagram').value = data.social.instagram;
    }

    // Update profile stats
    function updateProfileStats(stats) {
        document.getElementById('total-events-count').textContent = stats.totalEvents;
        document.getElementById('total-attendees-count').textContent = stats.totalAttendees;
        document.getElementById('average-rating').textContent = stats.averageRating.toFixed(1);
        document.getElementById('total-revenue').textContent = '₹' + stats.totalRevenue.toLocaleString();
    }

    // Update account status
    function updateAccountStatus(account) {
        document.getElementById('member-since').textContent = new Date(account.memberSince).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        document.getElementById('account-type').textContent = account.type;
        document.getElementById('verification-status').textContent = account.isVerified ? 'Verified' : 'Unverified';
        document.getElementById('verification-status').className = `badge ${account.isVerified ? 'bg-success' : 'bg-warning'}`;
        document.getElementById('last-login').textContent = new Date(account.lastLogin).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    // Handle form submission
    function handleSubmit(e) {
        e.preventDefault();

        if (!form.checkValidity()) {
            e.stopPropagation();
            form.classList.add('was-validated');
            return;
        }

        const profileData = {
            firstName: document.getElementById('first-name').value,
            lastName: document.getElementById('last-name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            organization: {
                name: document.getElementById('org-name').value,
                description: document.getElementById('org-description').value,
                website: document.getElementById('website').value
            },
            social: {
                facebook: document.getElementById('facebook').value,
                twitter: document.getElementById('twitter').value,
                linkedin: document.getElementById('linkedin').value,
                instagram: document.getElementById('instagram').value
            }
        };

        updateProfile(profileData);
    }

    // Update profile
    function updateProfile(profileData) {
        // In a real application, this would be an API call
        console.log('Updating profile:', profileData);

        // Mock API call
        setTimeout(() => {
            alert('Profile updated successfully!');
            // Update local storage
            localStorage.setItem('firstName', profileData.firstName);
            document.getElementById('organizer-name').textContent = profileData.firstName;
        }, 1000);
    }

    // Mock data function
    function getMockProfileData() {
        return {
            firstName: 'John',
            lastName: 'Doe',
            email: 'john.doe@example.com',
            phone: '+91 9876543210',
            organization: {
                name: 'Event Masters',
                description: 'Professional event planning and management services',
                website: 'https://eventmasters.com'
            },
            social: {
                facebook: 'https://facebook.com/eventmasters',
                twitter: 'https://twitter.com/eventmasters',
                linkedin: 'https://linkedin.com/company/eventmasters',
                instagram: 'https://instagram.com/eventmasters'
            },
            stats: {
                totalEvents: 25,
                totalAttendees: 1500,
                averageRating: 4.8,
                totalRevenue: 750000
            },
            account: {
                memberSince: '2024-01-01',
                type: 'Organizer',
                isVerified: true,
                lastLogin: new Date().toISOString()
            }
        };
    }

    // Logout handler
    function handleLogout(e) {
        e.preventDefault();
        localStorage.clear();
        window.location.href = '../pages/login.html';
    }
});