// Landing page interactive functionality
document.addEventListener('DOMContentLoaded', function() {
    initializeInteractiveBackground();
    setupFeatureCardAnimations();
    setupCTAButton();
});

// Interactive background effects
function initializeInteractiveBackground() {
    // Add mouse move effect for parallax
    document.addEventListener('mousemove', function(e) {
        const mouseX = e.clientX / window.innerWidth;
        const mouseY = e.clientY / window.innerHeight;
        
        // Move water drops slightly based on mouse position
        const drops = document.querySelectorAll('.water-drop');
        drops.forEach((drop, index) => {
            const speed = (index % 3 + 1) * 0.5;
            drop.style.transform = `translate(${mouseX * speed}px, ${mouseY * speed}px) rotate(-45deg)`;
        });
        
        // Move bubbles in opposite direction
        const bubbles = document.querySelectorAll('.bubble');
        bubbles.forEach((bubble, index) => {
            const speed = (index % 2 + 1) * 0.3;
            bubble.style.transform = `translate(${-mouseX * speed}px, ${-mouseY * speed}px)`;
        });
    });
    
    // Add click ripple effect to background
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('landing-container') || 
            e.target.classList.contains('water-background')) {
            createRipple(e.clientX, e.clientY);
        }
    });
}

// Create ripple effect on background click
function createRipple(x, y) {
    const ripple = document.createElement('div');
    ripple.style.position = 'absolute';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.style.width = '0px';
    ripple.style.height = '0px';
    ripple.style.background = 'rgba(255, 255, 255, 0.3)';
    ripple.style.borderRadius = '50%';
    ripple.style.transform = 'translate(-50%, -50%)';
    ripple.style.pointerEvents = 'none';
    ripple.style.zIndex = '5';
    
    document.querySelector('.water-background').appendChild(ripple);
    
    // Animate ripple
    ripple.animate([
        { width: '0px', height: '0px', opacity: 1 },
        { width: '200px', height: '200px', opacity: 0 }
    ], {
        duration: 800,
        easing: 'ease-out'
    }).onfinish = () => {
        ripple.remove();
    };
}

// Feature card hover animations
function setupFeatureCardAnimations() {
    const featureCards = document.querySelectorAll('.feature-card');
    
    featureCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            // Add floating animation
            this.style.animation = 'cardFloat 2s ease-in-out infinite';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.animation = '';
        });
        
        // Add click effect
        card.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
        });
    });
}

// CTA Button interactions
function setupCTAButton() {
    const ctaButton = document.querySelector('.cta-button');
    
    ctaButton.addEventListener('mouseenter', function() {
        // Add subtle glow effect
        this.style.boxShadow = '0 12px 35px rgba(102, 126, 234, 0.4), 0 0 20px rgba(102, 126, 234, 0.2)';
    });
    
    ctaButton.addEventListener('mouseleave', function() {
        this.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.3)';
    });
}

// Main function to enter the app
function enterApp() {
    // Add loading animation
    const button = document.querySelector('.cta-button');
    const originalText = button.innerHTML;
    
    button.innerHTML = '<span>Loading...</span>';
    button.style.background = 'linear-gradient(135deg, #4caf50 0%, #45a049 100%)';
    
    // Add page transition effect
    document.body.style.transition = 'opacity 0.5s ease-out';
    document.body.style.opacity = '0';
    
    // Navigate to main app after animation
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 500);
}

// Add floating animation keyframes dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes cardFloat {
        0%, 100% {
            transform: translateY(-10px);
        }
        50% {
            transform: translateY(-15px);
        }
    }
    
    @keyframes pulseGlow {
        0%, 100% {
            box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
        }
        50% {
            box-shadow: 0 12px 35px rgba(102, 126, 234, 0.5), 0 0 20px rgba(102, 126, 234, 0.3);
        }
    }
`;
document.head.appendChild(style);

// Add scroll-triggered animations for mobile
function setupScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'slideInUp 0.8s ease-out';
            }
        });
    }, { threshold: 0.1 });
    
    document.querySelectorAll('.feature-card').forEach(card => {
        observer.observe(card);
    });
}

// Add slide-in animation
const slideStyle = document.createElement('style');
slideStyle.textContent = `
    @keyframes slideInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;
document.head.appendChild(slideStyle);

// Initialize scroll animations
setupScrollAnimations();

// Add performance optimization for animations
function optimizeAnimations() {
    // Reduce animations on low-performance devices
    if (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4) {
        document.querySelectorAll('.water-drop, .bubble').forEach(element => {
            element.style.display = 'none';
        });
    }
    
    // Pause animations when page is not visible
    document.addEventListener('visibilitychange', function() {
        const elements = document.querySelectorAll('.water-drop, .bubble, .wave');
        if (document.hidden) {
            elements.forEach(el => el.style.animationPlayState = 'paused');
        } else {
            elements.forEach(el => el.style.animationPlayState = 'running');
        }
    });
}

// Initialize performance optimizations
optimizeAnimations();