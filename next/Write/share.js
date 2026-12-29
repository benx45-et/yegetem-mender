function sharePoem() {
    if (navigator.share) {
        navigator.share({
            title: 'The Elegy of Night',
            text: 'Check out this poem!',
            url: window.location.href
        })
        .then(() => console.log('Share was successful.'))
        .catch((error) => console.log('Share failed:', error));
    } else {
        // Fallback for browsers that do not support the Web Share API
        alert('Share functionality is not supported on this browser.');
    }
}


