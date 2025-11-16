// Feedback System - Simplified
class BlogFeedback {
    constructor(options = {}) {
        this.articleId = options.articleId || this.getArticleId();
        this.articleTitle = options.articleTitle || document.title;
        this.maxRating = 5;
        this.init();
    }
    
    getArticleId() {
        const path = window.location.pathname;
        return path.split('/').pop().replace('.html', '') || 'home';
    }
    
    init() {
        this.render();
        this.attachEvents();
        this.loadFeedback();
    }
    
    render() {
        const container = document.getElementById('feedback-container');
        if (!container) return;
        
        container.innerHTML = `
            <div class="feedback-header">
                <h2 class="feedback-title">Comments & Feedback</h2>
                <p class="feedback-subtitle">Join the discussion. Be respectful and constructive.</p>
            </div>
            
            <div id="feedback-summary" class="feedback-summary">
                <span>No ratings yet</span>
            </div>
            
            <form class="feedback-form" id="feedback-form">
                <div class="form-group">
                    <label class="form-label" data-required="true" for="name">Name</label>
                    <input type="text" id="name" class="form-input" required maxlength="100" placeholder="Your name">
                </div>
                
                <div class="form-group">
                    <label class="form-label" data-required="true" for="rating">Rating</label>
                    <div class="rating-container">
                        <div class="rating-stars" id="rating-stars">
                            ${[1,2,3,4,5].map(i => `<span class="star" data-rating="${i}">★</span>`).join('')}
                        </div>
                        <span class="rating-text" id="rating-text">Click to rate</span>
                    </div>
                    <input type="hidden" id="rating" required>
                </div>
                
                <div class="form-group form-group--full">
                    <label class="form-label" data-required="true" for="comment">Comment</label>
                    <textarea id="comment" class="form-input form-textarea" required maxlength="2000" placeholder="Share your thoughts..."></textarea>
                </div>
                
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" id="cancel-btn">Cancel</button>
                    <button type="submit" class="btn btn-primary">Post comment</button>
                </div>
            </form>
            
            <div class="feedback-list" id="feedback-list">
                <div class="feedback-loading">Loading comments...</div>
            </div>
        `;
    }
    
    attachEvents() {
        const form = document.getElementById('feedback-form');
        const stars = document.querySelectorAll('.star');
        const ratingInput = document.getElementById('rating');
        const ratingText = document.getElementById('rating-text');
        const cancelBtn = document.getElementById('cancel-btn');
        
        // Star rating
        stars.forEach(star => {
            star.addEventListener('click', () => {
                const rating = parseInt(star.dataset.rating);
                ratingInput.value = rating;
                this.updateStars(rating);
                const labels = ['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];
                ratingText.textContent = labels[rating - 1];
            });
        });
        
        // Form submit
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitFeedback();
        });
        
        // Cancel
        cancelBtn.addEventListener('click', () => {
            form.reset();
            ratingInput.value = '';
            this.updateStars(0);
            ratingText.textContent = 'Click to rate';
        });
    }
    
    updateStars(rating) {
        document.querySelectorAll('.star').forEach((star, index) => {
            star.classList.toggle('active', index < rating);
        });
    }
    
    async submitFeedback() {
        const name = document.getElementById('name').value.trim();
        const rating = parseInt(document.getElementById('rating').value);
        const comment = document.getElementById('comment').value.trim();
        
        if (!rating) {
            this.showMessage('Please select a rating', 'error');
            return;
        }
        
        const submitBtn = document.querySelector('.btn-primary');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Posting...';
        submitBtn.disabled = true;
        
        try {
            const response = await fetch('tables/feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    article_id: this.articleId,
                    article_title: this.articleTitle,
                    author_name: name,
                    rating: rating,
                    comment: comment,
                    is_public: true,
                    status: 'pending'
                })
            });
            
            if (!response.ok) throw new Error('Failed to submit');
            
            this.showMessage('Thank you! Your feedback will be reviewed and published soon.', 'success');
            document.getElementById('feedback-form').reset();
            document.getElementById('rating').value = '';
            this.updateStars(0);
            document.getElementById('rating-text').textContent = 'Click to rate';
            this.loadFeedback();
            
        } catch (error) {
            console.error('Error:', error);
            this.showMessage('Sorry, there was an error. Please try again.', 'error');
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    }
    
    showMessage(message, type) {
        const form = document.getElementById('feedback-form');
        const existing = document.querySelector('.feedback-success, .feedback-error');
        if (existing) existing.remove();
        
        const div = document.createElement('div');
        div.className = `feedback-${type}`;
        div.textContent = message;
        form.parentElement.insertBefore(div, form);
        
        setTimeout(() => div.remove(), 5000);
    }
    
    async loadFeedback() {
        const list = document.getElementById('feedback-list');
        
        try {
            const response = await fetch(`tables/feedback?search=${encodeURIComponent(this.articleId)}&limit=100`);
            if (!response.ok) throw new Error('Failed to load');
            
            const data = await response.json();
            const approved = data.data.filter(item => 
                item.article_id === this.articleId && 
                item.is_public && 
                item.status === 'approved'
            );
            
            if (approved.length === 0) {
                list.innerHTML = '<div class="feedback-empty">Be the first to comment!</div>';
                return;
            }
            
            list.innerHTML = approved.map(item => this.renderItem(item)).join('');
            
        } catch (error) {
            console.error('Error loading feedback:', error);
            list.innerHTML = '<div class="feedback-error">Error loading comments.</div>';
        }
    }
    
    renderItem(item) {
        const initial = item.author_name.charAt(0).toUpperCase();
        const date = new Date(item.created_at).toLocaleDateString();
        const stars = [1,2,3,4,5].map(i => 
            `<span class="star ${i <= item.rating ? 'active' : ''}">★</span>`
        ).join('');
        
        return `
            <div class="feedback-item">
                <div class="feedback-header">
                    <div class="feedback-author">
                        <div class="feedback-avatar">${initial}</div>
                        <div>
                            <div class="feedback-name">${this.escapeHtml(item.author_name)}</div>
                            <div class="feedback-date">${date}</div>
                        </div>
                    </div>
                    <div class="feedback-rating">${stars}</div>
                </div>
                <div class="feedback-comment">${this.escapeHtml(item.comment)}</div>
            </div>
        `;
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Auto-initialize
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('feedback-container')) {
        window.blogFeedback = new BlogFeedback();
    }
});
