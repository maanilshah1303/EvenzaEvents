document.addEventListener('DOMContentLoaded', function() {
    const registerForm = document.getElementById('register-form');
    const registerAlert = document.getElementById('register-alert');
    const togglePasswordBtn = document.getElementById('toggle-password');
    const toggleConfirmPasswordBtn = document.getElementById('toggle-confirm-password');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirm-password');
    
    // Toggle password visibility
    if (togglePasswordBtn) {
        togglePasswordBtn.addEventListener('click', function() {
            togglePasswordVisibility(passwordInput, togglePasswordBtn);
        });
    }
    
    if (toggleConfirmPasswordBtn) {
        toggleConfirmPasswordBtn.addEventListener('click', function() {
            togglePasswordVisibility(confirmPasswordInput, toggleConfirmPasswordBtn);
        });
    }
    
    function togglePasswordVisibility(input, button) {
        const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
        input.setAttribute('type', type);
        
        // Toggle eye icon
        const eyeIcon = button.querySelector('i');
        eyeIcon.classList.toggle('fa-eye');
        eyeIcon.classList.toggle('fa-eye-slash');
    }
    
    // Handle registration form submission
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const firstName = document.getElementById('first-name').value;
            const lastName = document.getElementById('last-name').value;
            const email = document.getElementById('email').value;
            const phone = document.getElementById('phone').value;
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirm-password').value;
            const role = document.getElementById('role').value;
            const termsAgreed = document.getElementById('terms').checked;
            
            // Validate form
            if (!termsAgreed) {
                showAlert('You must agree to the Terms and Conditions', 'danger');
                return;
            }
            
            if (password !== confirmPassword) {
                showAlert('Passwords do not match', 'danger');
                return;
            }
            
            if (password.length < 6) {
                showAlert('Password must be at least 6 characters long', 'danger');
                return;
            }
            
            // In a real application, this would be an API call to the backend
            // For demo purposes, we'll use mock registration
            const userData = {
                firstName,
                lastName,
                email,
                phone,
                password,
                role
            };
            
            // Check if API is available
            if (typeof API_URL !== 'undefined') {
                // Real API call
                fetch(`${API_URL}/api/auth/register`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(userData)
                })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        // Store token in localStorage
                        localStorage.setItem('token', data.token);
                        localStorage.setItem('userRole', data.user.role);
                        localStorage.setItem('userId', data.user.id);
                        
                        showAlert('Registration successful! Redirecting...', 'success');
                        
                        // Redirect based on user role
                        setTimeout(() => {
                            if (data.user.role === 'admin') {
                                window.location.href = 'admin-dashboard.html';
                            } else if (data.user.role === 'organizer') {
                                window.location.href = 'organizer-dashboard.html';
                            } else {
                                window.location.href = 'attendee-dashboard.html';
                            }
                        }, 1500);
                    } else {
                        showAlert(data.message, 'danger');
                    }
                })
                .catch(error => {
                    showAlert('An error occurred. Please try again.', 'danger');
                    console.error('Registration error:', error);
                });
            } else {
                // Mock registration
                mockRegister(userData)
                    .then(response => {
                        if (response.success) {
                            // Store user info in localStorage
                            localStorage.setItem('isLoggedIn', 'true');
                            localStorage.setItem('userRole', response.user.role);
                            localStorage.setItem('userId', response.user.id);
                            
                            showAlert('Registration successful! Redirecting...', 'success');
                            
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
                        console.error('Registration error:', error);
                    });
            }
        });
    }
    
    // Function to show alert messages
    function showAlert(message, type) {
        registerAlert.textContent = message;
        registerAlert.classList.remove('d-none', 'alert-danger', 'alert-success');
        registerAlert.classList.add(`alert-${type}`);
    }
    
    // Mock registration function (simulates API call)
    function mockRegister(userData) {
        return new Promise((resolve, reject) => {
            // Simulate API delay
            setTimeout(() => {
                // Mock user database
                const users = [
                    { id: 1, email: 'admin@evenza.com', password: 'admin123', role: 'admin' },
                    { id: 2, email: 'organizer@evenza.com', password: 'organizer123', role: 'organizer' },
                    { id: 3, email: 'attendee@evenza.com', password: 'attendee123', role: 'attendee' }
                ];
                
                // Check if email already exists
                const existingUser = users.find(u => u.email === userData.email);
                
                if (existingUser) {
                    resolve({
                        success: false,
                        message: 'Email already registered'
                    });
                } else {
                    // Simulate successful registration
                    const newUser = {
                        id: users.length + 1,
                        email: userData.email,
                        firstName: userData.firstName,
                        lastName: userData.lastName,
                        role: userData.role
                    };
                    
                    resolve({
                        success: true,
                        message: 'Registration successful',
                        user: newUser
                    });
                }
            }, 1000);
        });
    }
});