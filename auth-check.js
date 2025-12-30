// Immediately check authentication status
document.addEventListener('DOMContentLoaded', function() {
    const activeUser = JSON.parse(sessionStorage.getItem('activeUser'));
    const currentPage = window.location.pathname.split('/').pop();
    
    // If on protected page and not logged in
    if (['index.html', ''].includes(currentPage) && !activeUser) {
        window.location.href = 'login.html';
        return;
    }
    
    // If on auth page and already logged in
    if (['login.html', 'signup.html'].includes(currentPage) && activeUser) {
        window.location.href = 'index.html';
    }
});