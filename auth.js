
// Redirect to login if not authenticated
if (window.location.pathname.endsWith('index.html')) {
    const activeUser = JSON.parse(sessionStorage.getItem('activeUser'));
    if (!activeUser) {
        window.location.href = 'login.html';
    } else {
        // Display username if logged in
        document.getElementById('username-display').textContent = activeUser.name;
    }
}// Signup functionality
if (window.location.pathname.endsWith('signup.html')) {
    const signupForm = document.getElementById('signup-form');
    const signupBtn = document.getElementById('signup-btn');
    const signupSpinner = document.getElementById('signup-spinner');
    const signupText = document.getElementById('signup-text');
    const authMessage = document.getElementById('auth-message');
    
    // Add interactive background elements
    document.querySelector('.auth-background').addEventListener('click', (e) => {
        const colors = ['rgba(52, 152, 219, 0.2)', 'rgba(155, 89, 182, 0.2)', 'rgba(46, 204, 113, 0.2)'];
        const shapes = ['circle', 'triangle', 'square'];
        const randomShape = shapes[Math.floor(Math.random() * shapes.length)];
        
        const shape = document.createElement('div');
        shape.className = randomShape;
        shape.style.left = `${e.clientX}px`;
        shape.style.top = `${e.clientY}px`;
        shape.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        
        // Random size
        const size = Math.random() * 100 + 50;
        if (randomShape === 'circle' || randomShape === 'square') {
            shape.style.width = `${size}px`;
            shape.style.height = `${size}px`;
        } else {
            shape.style.borderLeft = `${size/2}px solid transparent`;
            shape.style.borderRight = `${size/2}px solid transparent`;
            shape.style.borderBottom = `${size}px solid ${colors[Math.floor(Math.random() * colors.length)]}`;
        }
        
        // Random animation
        const duration = Math.random() * 20 + 10;
        shape.style.animation = `float ${duration}s infinite linear`;
        
        document.querySelector('.auth-background').appendChild(shape);
        
        // Remove shape after animation completes
        setTimeout(() => {
            shape.remove();
        }, duration * 1000);
    });
    
    // Add bubble effect on input focus
    const inputs = document.querySelectorAll('.auth-form input');
    inputs.forEach(input => {
        input.addEventListener('focus', () => {
            const bubble = document.createElement('div');
            bubble.className = 'circle';
            bubble.style.width = '10px';
            bubble.style.height = '10px';
            bubble.style.left = `${input.offsetLeft + input.offsetWidth/2}px`;
            bubble.style.top = `${input.offsetTop + input.offsetHeight}px`;
            bubble.style.background = 'rgba(52, 152, 219, 0.5)';
            bubble.style.animation = 'bubble 2s forwards';
            
            input.parentNode.appendChild(bubble);
            
            setTimeout(() => {
                bubble.remove();
            }, 2000);
        });
    });
    
    signupForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        
        // Validate passwords match
        if (password !== confirmPassword) {
            showMessage('error', 'Passwords do not match!');
            return;
        }
        
        // Show loading state
        signupBtn.disabled = true;
        signupText.style.display = 'none';
        signupSpinner.style.display = 'inline-block';
        
        // Get existing users or initialize empty array
        const users = JSON.parse(localStorage.getItem('users')) || [];
        
        // Check if user already exists
        if (users.some(user => user.email === email)) {
            hideLoading(signupBtn, signupSpinner, signupText);
            showMessage('error', 'User with this email already exists!');
            return;
        }
        
        // Simulate API call delay
        setTimeout(() => {
            // Add new user
            users.push({ 
                name, 
                email, 
                password, 
                transactions: [] 
            });
            
            localStorage.setItem('users', JSON.stringify(users));
            
            hideLoading(signupBtn, signupSpinner, signupText);
            showMessage('success', 'Account created successfully! Redirecting to login...');
            
            // Redirect after delay
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500);
        }, 1500);
    });
    
    function showMessage(type, message) {
        authMessage.textContent = message;
        authMessage.className = `auth-message ${type}`;
        authMessage.style.display = 'block';
        
        // Hide message after 5 seconds
        setTimeout(() => {
            authMessage.style.opacity = '1';
            let fadeOut = setInterval(() => {
                if (authMessage.style.opacity > 0) {
                    authMessage.style.opacity -= 0.1;
                } else {
                    clearInterval(fadeOut);
                    authMessage.style.display = 'none';
                    authMessage.style.opacity = '1';
                }
            }, 50);
        }, 5000);
    }
    
    function hideLoading(button, spinner, text) {
        button.disabled = false;
        spinner.style.display = 'none';
        text.style.display = 'inline';
    }
}

// Login functionality
if (window.location.pathname.endsWith('login.html')) {
    const loginForm = document.getElementById('login-form');
    const loginBtn = document.getElementById('login-btn');
    const loginSpinner = document.getElementById('login-spinner');
    const loginText = document.getElementById('login-text');
    const authMessage = document.getElementById('auth-message');
    
    // Add interactive background elements
    document.querySelector('.auth-background').addEventListener('click', (e) => {
        const colors = ['rgba(52, 152, 219, 0.2)', 'rgba(155, 89, 182, 0.2)', 'rgba(46, 204, 113, 0.2)'];
        const shapes = ['circle', 'triangle', 'square'];
        const randomShape = shapes[Math.floor(Math.random() * shapes.length)];
        
        const shape = document.createElement('div');
        shape.className = randomShape;
        shape.style.left = `${e.clientX}px`;
        shape.style.top = `${e.clientY}px`;
        shape.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        
        // Random size
        const size = Math.random() * 100 + 50;
        if (randomShape === 'circle' || randomShape === 'square') {
            shape.style.width = `${size}px`;
            shape.style.height = `${size}px`;
        } else {
            shape.style.borderLeft = `${size/2}px solid transparent`;
            shape.style.borderRight = `${size/2}px solid transparent`;
            shape.style.borderBottom = `${size}px solid ${colors[Math.floor(Math.random() * colors.length)]}`;
        }
        
        // Random animation
        const duration = Math.random() * 20 + 10;
        shape.style.animation = `float ${duration}s infinite linear`;
        
        document.querySelector('.auth-background').appendChild(shape);
        
        // Remove shape after animation completes
        setTimeout(() => {
            shape.remove();
        }, duration * 1000);
    });
    
    // Add bubble effect on input focus
    const inputs = document.querySelectorAll('.auth-form input');
    inputs.forEach(input => {
        input.addEventListener('focus', () => {
            const bubble = document.createElement('div');
            bubble.className = 'circle';
            bubble.style.width = '10px';
            bubble.style.height = '10px';
            bubble.style.left = `${input.offsetLeft + input.offsetWidth/2}px`;
            bubble.style.top = `${input.offsetTop + input.offsetHeight}px`;
            bubble.style.background = 'rgba(52, 152, 219, 0.5)';
            bubble.style.animation = 'bubble 2s forwards';
            
            input.parentNode.appendChild(bubble);
            
            setTimeout(() => {
                bubble.remove();
            }, 2000);
        });
    });
    
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        
        // Show loading state
        loginBtn.disabled = true;
        loginText.style.display = 'none';
        loginSpinner.style.display = 'inline-block';
        
        // Simulate API call delay
        setTimeout(() => {
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const user = users.find(user => user.email === email && user.password === password);
            
            if (user) {
                sessionStorage.setItem('activeUser', JSON.stringify({
                    email: user.email,
                    name: user.name
                }));
                
                hideLoading(loginBtn, loginSpinner, loginText);
                showMessage('success', 'Login successful! Redirecting...');
                
                // Redirect after delay
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            } else {
                hideLoading(loginBtn, loginSpinner, loginText);
                showMessage('error', 'Invalid email or password');
            }
        }, 1500);
    });
    
    function showMessage(type, message) {
        authMessage.textContent = message;
        authMessage.className = `auth-message ${type}`;
        authMessage.style.display = 'block';
        
        // Hide message after 5 seconds
        setTimeout(() => {
            authMessage.style.opacity = '1';
            let fadeOut = setInterval(() => {
                if (authMessage.style.opacity > 0) {
                    authMessage.style.opacity -= 0.1;
                } else {
                    clearInterval(fadeOut);
                    authMessage.style.display = 'none';
                    authMessage.style.opacity = '1';
                }
            }, 50);
        }, 5000);
    }
    
    function hideLoading(button, spinner, text) {
        button.disabled = false;
        spinner.style.display = 'none';
        text.style.display = 'inline';
    }
}

// Enhanced Logout Functionality
function setupLogoutButton() {
    const logoutBtn = document.getElementById('logout-btn');
    
    if (!logoutBtn) {
        console.error('Logout button not found!');
        return;
    }

    logoutBtn.addEventListener('click', function(e) {
        e.preventDefault();
        
        // Visual feedback
        const originalHTML = logoutBtn.innerHTML;
        logoutBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging out...';
        logoutBtn.disabled = true;
        
        // Fade out animation
        document.body.style.transition = 'opacity 0.5s ease';
        document.body.style.opacity = '0';
        
        // Clear session and redirect
        setTimeout(() => {
            sessionStorage.removeItem('activeUser');
            localStorage.removeItem('activeUser'); // For thoroughness
            
            // Ensure complete redirect
            window.location.href = 'login.html';
            
            // Force reload if still on same page
            setTimeout(() => {
                if (window.location.pathname.endsWith('index.html')) {
                    window.location.reload(true);
                }
            }, 1000);
        }, 500);
    });
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication status
    const activeUser = JSON.parse(sessionStorage.getItem('activeUser'));
    
    if (window.location.pathname.endsWith('index.html')) {
        if (!activeUser) {
            window.location.href = 'login.html';
            return;
        }
        
        // Set up username display
        document.getElementById('username-display').textContent = activeUser.name;
        
        // Initialize logout button
        setupLogoutButton();
    }
});
// - for login success handler:
if (user) {
    sessionStorage.setItem('activeUser', JSON.stringify({
        email: user.email,
        name: user.name
    }));
    // Redirect immediately without waiting for page load
    window.location.href = 'index.html';
}

//  for signup success handler:
users.push(newUser);
localStorage.setItem('users', JSON.stringify(users));
sessionStorage.setItem('activeUser', JSON.stringify({
    email: newUser.email,
    name: newUser.name
}));
window.location.href = 'index.html';