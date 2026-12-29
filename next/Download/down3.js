// Function to show the popup message
function showPopup(message) {
    // Create popup element
    const popup = document.createElement('div');
    popup.className = 'popup';
    
    // Create header with close button
    const header = document.createElement('div');
    header.className = 'popup-header';
    header.innerHTML = '<span>Connection Error</span><span class="close-btn">&times;</span>';
    
    // Create content element
    const content = document.createElement('div');
    content.className = 'popup-content';
    content.textContent = message;
    
    // Append header and content to popup
    popup.appendChild(header);
    popup.appendChild(content);
    
    // Add popup to body
    document.body.appendChild(popup);
    
    // Show the popup
    popup.classList.add('show');
    
    // Add click event to close button
    header.querySelector('.close-btn').addEventListener('click', removePopup);
}

// Function to remove the popup message
function removePopup() {
    const popup = document.querySelector('.popup');
    if (popup) {
        popup.classList.remove('show');
        setTimeout(() => {
            popup.remove();
        }, 300); // Wait for the transition to finish
    }
}

// Event listener for when the user goes offline
window.addEventListener('offline', () => {
    showPopup('No internet connection. Please check your connection.');
});

// Event listener for when the user comes back online
window.addEventListener('online', () => {
    removePopup();
});


