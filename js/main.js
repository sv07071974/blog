// Main JavaScript functionality for the blog

// Reading time calculation (approximate)
function calculateReadingTime(text) {
    const wordsPerMinute = 200;
    const wordCount = text.trim().split(/\s+/).length;
    const readingTime = Math.ceil(wordCount / wordsPerMinute);
    return readingTime;
}

// Utility function to format dates
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

document.addEventListener('DOMContentLoaded', function() {
    // Smooth scrolling for navigation links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (!href || href === '#') {
                e.preventDefault();
                return;
            }
            
            // If it's a link to another page, navigate normally
            if (href.startsWith('http') || href.startsWith('/') || href.includes('.html')) {
                return; // Let it navigate normally
            }
            
            // Smooth scroll to anchor
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Article card hover effects
    const articleCards = document.querySelectorAll('.article-card');
    articleCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-4px)';
            this.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)';
        });
    });

    // Search functionality (if search input exists)
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            const articles = document.querySelectorAll('.article-card');
            
            articles.forEach(article => {
                const title = article.querySelector('.article-title').textContent.toLowerCase();
                const excerpt = article.querySelector('.article-excerpt').textContent.toLowerCase();
                
                if (title.includes(searchTerm) || excerpt.includes(searchTerm)) {
                    article.style.display = 'block';
                } else {
                    article.style.display = 'none';
                }
            });
        });
    }
    
    // Mobile menu toggle (if menu exists)
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const siteNavigation = document.querySelector('.site-navigation');
    
    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', function() {
            siteNavigation.classList.toggle('mobile-active');
        });
    }

    // Add loading states for article links
    const articleLinks = document.querySelectorAll('.article-title a');
    articleLinks.forEach(link => {
        link.addEventListener('click', function() {
            this.style.opacity = '0.7';
            this.style.pointerEvents = 'none';
        });
    });

    // Intersection Observer for article cards animation
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe all article cards
    articleCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });

    // Update article dates with formatted dates
    const articleDates = document.querySelectorAll('.article-date');
    articleDates.forEach(dateElement => {
        const dateText = dateElement.textContent;
        if (dateText && !dateText.includes(', ')) {
            const formattedDate = formatDate(dateText);
            dateElement.textContent = formattedDate;
        }
    });

    // Auto-load comments.js and feedback.css on article pages
    (function() {
        const isArticle = window.location.pathname.includes('/articles/') || 
                         document.querySelector('.article-container') ||
                         document.querySelector('article');
        
        if (isArticle) {
            // Load engagement strip CSS and JS
            const engagementCSS = document.createElement('link');
            engagementCSS.rel = 'stylesheet';
            engagementCSS.href = '../css/article-engagement.css';
            document.head.appendChild(engagementCSS);
            
            const engagementJS = document.createElement('script');
            engagementJS.src = '../js/article-engagement.js';
            document.head.appendChild(engagementJS);
            
            // Load feedback CSS
            const hasCommentsCSS = Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
                .some(link => link.href.includes('feedback.css'));
            
            if (!hasCommentsCSS) {
                const link = document.createElement('link');
                link.rel = 'stylesheet';
                link.href = '../css/feedback.css';
                document.head.appendChild(link);
            }
            
            // Load comments.js
            const hasCommentsJs = Array.from(document.querySelectorAll('script'))
                .some(script => script.src.includes('comments.js'));
            
            if (!hasCommentsJs) {
                const script = document.createElement('script');
                script.src = '../js/comments.js';
                document.head.appendChild(script);
            }
        }
    })();    console.log('Blog JavaScript loaded successfully!');
});

// Utility function to create article HTML
function createArticleCard(articleData) {
    return `
        <article class="article-card">
            <div class="article-content">
                <h2 class="article-title">
                    <a href="${articleData.url}">${articleData.title}</a>
                </h2>
                <p class="article-excerpt">${articleData.excerpt}</p>
                <div class="article-meta">
                    <span class="article-date">${articleData.date}</span>
                    <span class="article-reading-time">${articleData.readingTime} min read</span>
                </div>
            </div>
        </article>
    `;
}

// Function to load more articles (for pagination)
function loadMoreArticles(page) {
    console.log(`Loading page ${page} of articles...`);
}

// Export functions for global use
window.blogUtils = {
    createArticleCard,
    calculateReadingTime,
    formatDate,
    loadMoreArticles
};
