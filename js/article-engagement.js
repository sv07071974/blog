// Article engagement strip - Medium-style claps and comments
(function() {
    function getArticleSlug() {
        const path = window.location.pathname;
        return path.split('/').pop().replace('.html', '') || 'index';
    }

    async function loadEngagementData() {
        const articleSlug = getArticleSlug();
        
        try {
            // Load article likes
            const likesRes = await fetch(`/api/articles/${encodeURIComponent(articleSlug)}/likes`);
            const likesData = await likesRes.json();
            const likes = likesData.likes || 0;
            
            // Load comments count
            const commentsRes = await fetch('/api/comments');
            const allComments = await commentsRes.json();
            const articleComments = allComments.filter(c => 
                c.approved !== false && c.article === articleSlug
            );
            const commentsCount = articleComments.length;
            
            return { likes, commentsCount };
        } catch (err) {
            console.error('Error loading engagement data:', err);
            return { likes: 0, commentsCount: 0 };
        }
    }

    async function handleLike() {
        const articleSlug = getArticleSlug();
        const likeKey = `article_liked_${articleSlug}`;
        const likes = parseInt(localStorage.getItem(likeKey) || '0');
        
        // Allow up to 50 likes per user
        if (likes >= 50) return;
        
        try {
            const res = await fetch(`/api/articles/${encodeURIComponent(articleSlug)}/like`, {
                method: 'POST'
            });
            
            if (res.ok) {
                const data = await res.json();
                document.getElementById('engagement-likes').textContent = data.likes;
                localStorage.setItem(likeKey, (likes + 1).toString());
                
                // Add animation
                const likeBtn = document.getElementById('engagement-like-btn');
                likeBtn.classList.add('liking');
                setTimeout(() => likeBtn.classList.remove('liking'), 300);
            }
        } catch (err) {
            console.error('Error liking:', err);
        }
    }

    function createEngagementStrip() {
        // Check if we're on an article page
        if (!document.querySelector('.article-container') && !document.querySelector('article')) {
            return;
        }

        const strip = document.createElement('div');
        strip.className = 'engagement-strip';
        strip.innerHTML = `
            <button class="engagement-item" id="engagement-like-btn" title="Like this article">
                <svg class="engagement-icon" viewBox="0 0 24 24" width="24" height="24">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
                <span id="engagement-likes">0</span>
            </button>
            <button class="engagement-item" onclick="document.getElementById('feedback-container')?.scrollIntoView({behavior:'smooth'})" title="View comments">
                <svg class="engagement-icon" viewBox="0 0 24 24" width="24" height="24">
                    <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
                </svg>
                <span id="engagement-comments">0</span>
            </button>
        `;

        // Insert at the beginning of article or main content
        const article = document.querySelector('.article-container') || 
                       document.querySelector('article') || 
                       document.querySelector('main');
        
        if (article) {
            article.insertBefore(strip, article.firstChild);
            
            // Load data
            loadEngagementData().then(data => {
                document.getElementById('engagement-likes').textContent = data.likes;
                document.getElementById('engagement-comments').textContent = data.commentsCount;
            });
            
            // Attach like handler
            document.getElementById('engagement-like-btn').addEventListener('click', handleLike);
        }
    }

    // Initialize on page load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', createEngagementStrip);
    } else {
        createEngagementStrip();
    }
})();
