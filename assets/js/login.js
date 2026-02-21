document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('login-form');
    const loginAlert = document.getElementById('login-alert');
    const togglePasswordBtn = document.getElementById('toggle-password');
    const passwordInput = document.getElementById('password');
    
    // Toggle password visibility
    if (togglePasswordBtn) {
        togglePasswordBtn.addEventListener('click', function() {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            
            // Toggle eye icon
            const eyeIcon = togglePasswordBtn.querySelector('i');
            eyeIcon.classList.toggle('fa-eye');
            eyeIcon.classList.toggle('fa-eye-slash');
        });
    }
    
    // Handle login form submission
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const rememberMe = document.getElementById('remember-me').checked;
            
            // In a real application, this would be an API call to the backend
            // For demo purposes, we'll use mock authentication
            mockAuthenticate(email, password)
                .then(response => {
                    if (response.success) {
                        // Store user info in localStorage
                        localStorage.setItem('isLoggedIn', 'true');
                        localStorage.setItem('userRole', response.user.role);
                        localStorage.setItem('userId', response.user.id);
                        
                        if (rememberMe) {
                            localStorage.setItem('rememberedEmail', email);
                        } else {
                            localStorage.removeItem('rememberedEmail');
                        }
                        
                        // Show success message
                        showAlert('Login successful! Redirecting...', 'success');
                        
                        // Redirect based on user role
                        setTimeout(() => {
                            if (response.user.role === 'admin') {
                                window.location.href = 'admin-dashboard.html';
                            } else if (response.user.role === 'organizer') {
                                window.location.href = 'organizer-dashboard.html';
                            } else {
                                window.location.href = 'attendee-dashboard.html';
                            }
                        }, 1500);
                    } else {
                        showAlert(response.message, 'danger');
                    }
                })
                .catch(error => {
                    showAlert('An error occurred. Please try again.', 'danger');
                    console.error('Login error:', error);
                });
        });
    }
    
    // Check for remembered email
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    if (rememberedEmail && document.getElementById('email')) {
        document.getElementById('email').value = rememberedEmail;
        document.getElementById('remember-me').checked = true;
    }
    
    // Function to show alert messages
    function showAlert(message, type) {
        loginAlert.textContent = message;
        loginAlert.classList.remove('d-none', 'alert-danger', 'alert-success');
        loginAlert.classList.add(`alert-${type}`);
    }
    
    // Mock authentication function (simulates API call)
    function mockAuthenticate(email, password) {
        return new Promise((resolve, reject) => {
            // Simulate API delay
            setTimeout(() => {
                // Mock user database
                const users = [
                    { id: 1, email: 'admin@evenza.com', password: 'admin123', role: 'admin' },
                    { id: 2, email: 'organizer@evenza.com', password: 'organizer123', role: 'organizer' },
                    { id: 3, email: 'attendee@evenza.com', password: 'attendee123', role: 'attendee' }
                ];
                
                // Find user by email
                const user = users.find(u => u.email === email);
                
                if (user && user.password === password) {
                    // Successful login
                    resolve({
                        success: true,
                        user: {
                            id: user.id,
                            email: user.email,
                            role: user.role
                        }
                    });
                } else if (user) {
                    // Incorrect password
                    resolve({
                        success: false,
                        message: 'Incorrect password. Please try again.'
                    });
                } else {
                    // User not found
                    resolve({
                        success: false,
                        message: 'Email not found. Please register or check your email.'
                    });
                }
            }, 1000); // Simulate 1 second delay
        });
    }
});