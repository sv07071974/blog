// Comments integration - Simplified
(function() {
    function getArticleSlug() {
        const path = window.location.pathname;
        return path.split('/').pop().replace('.html', '') || 'index';
    }

    function createElement(tag, attrs, children) {
        const el = document.createElement(tag);
        Object.entries(attrs || {}).forEach(([key, val]) => {
            if (key === 'class') el.className = val;
            else if (key === 'html') el.innerHTML = val;
            else if (val != null) el.setAttribute(key, val);
        });
        (Array.isArray(children) ? children : [children]).forEach(child => {
            if (child && typeof child === 'string') el.textContent = child;
            else if (child) el.appendChild(child);
        });
        return el;
    }

    function renderStars(rating, clickable = false) {
        const container = createElement('div', { class: 'rating-stars' });
        for (let i = 1; i <= 5; i++) {
            const star = createElement('span', {
                class: `star ${i <= rating ? 'active' : ''}`,
                'data-rating': i
            });
            star.textContent = '★';
            if (clickable) {
                star.style.cursor = 'pointer';
                star.addEventListener('click', () => {
                    container.querySelectorAll('.star').forEach((s, idx) => {
                        s.classList.toggle('active', idx < i);
                    });
                    container.dispatchEvent(new CustomEvent('ratingChange', { detail: i }));
                });
            }
            container.appendChild(star);
        }
        return container;
    }

    function createForm() {
        const form = createElement('form', { class: 'feedback-form', id: 'comment-form' });

        // Name field
        const nameGroup = createElement('div', { class: 'form-group' });
        const nameLabel = createElement('label', { 
            class: 'form-label', 
            'data-required': 'true',
            for: 'cf-name' 
        });
        nameLabel.textContent = 'Name';
        const nameInput = createElement('input', {
            id: 'cf-name',
            class: 'form-input',
            type: 'text',
            required: '',
            maxlength: '100',
            placeholder: 'Your name'
        });
        nameGroup.appendChild(nameLabel);
        nameGroup.appendChild(nameInput);

        // Rating field
        const ratingGroup = createElement('div', { class: 'form-group' });
        const ratingLabel = createElement('label', {
            class: 'form-label',
            'data-required': 'true',
            for: 'cf-rating'
        });
        ratingLabel.textContent = 'Rating';
        const ratingContainer = createElement('div', { class: 'rating-container' });
        const stars = renderStars(0, true);
        const ratingText = createElement('span', { class: 'rating-text', id: 'cf-rating-text' });
        ratingText.textContent = 'Click to rate';
        
        let selectedRating = 0;
        stars.addEventListener('ratingChange', (e) => {
            selectedRating = e.detail;
            const labels = { 1: 'Poor', 2: 'Fair', 3: 'Good', 4: 'Very Good', 5: 'Excellent' };
            ratingText.textContent = labels[selectedRating] || '';
        });
        
        ratingContainer.appendChild(stars);
        ratingContainer.appendChild(ratingText);
        ratingGroup.appendChild(ratingLabel);
        ratingGroup.appendChild(ratingContainer);

        // Comment field
        const commentGroup = createElement('div', { class: 'form-group form-group--full' });
        const commentLabel = createElement('label', {
            class: 'form-label',
            'data-required': 'true',
            for: 'cf-comment'
        });
        commentLabel.textContent = 'Comment';
        const commentInput = createElement('textarea', {
            id: 'cf-comment',
            class: 'form-input form-textarea',
            required: '',
            maxlength: '4000',
            placeholder: 'Share your thoughts...'
        });
        commentGroup.appendChild(commentLabel);
        commentGroup.appendChild(commentInput);

        // Buttons
        const actions = createElement('div', { class: 'form-actions' });
        const cancelBtn = createElement('button', {
            type: 'button',
            class: 'btn btn-secondary'
        });
        cancelBtn.textContent = 'Cancel';
        const submitBtn = createElement('button', {
            type: 'submit',
            class: 'btn btn-primary'
        });
        submitBtn.textContent = 'Post comment';
        
        cancelBtn.addEventListener('click', () => {
            form.reset();
            selectedRating = 0;
            stars.querySelectorAll('.star').forEach(s => s.classList.remove('active'));
            ratingText.textContent = 'Click to rate';
        });
        
        actions.appendChild(cancelBtn);
        actions.appendChild(submitBtn);

        form.appendChild(nameGroup);
        form.appendChild(ratingGroup);
        form.appendChild(commentGroup);
        form.appendChild(actions);

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const name = nameInput.value.trim();
            const comment = commentInput.value.trim();
            
            if (!selectedRating) {
                alert('Please select a rating');
                return;
            }
            
            submitBtn.textContent = 'Posting...';
            submitBtn.disabled = true;

            try {
                const res = await fetch('/api/comments', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        article: getArticleSlug(),
                        name,
                        comment,
                        rating: selectedRating
                    })
                });
                
                if (res.ok) {
                    form.reset();
                    selectedRating = 0;
                    stars.querySelectorAll('.star').forEach(s => s.classList.remove('active'));
                    ratingText.textContent = 'Click to rate';
                    alert('Thank you for your feedback! It will appear after approval.');
                    loadComments();
                }
            } catch (err) {
                console.error('Error:', err);
                alert('Error posting comment. Please try again.');
            } finally {
                submitBtn.textContent = 'Post comment';
                submitBtn.disabled = false;
            }
        });

        return form;
    }

    async function loadComments() {
        const list = document.getElementById('feedback-list');
        if (!list) return;

        const articleSlug = getArticleSlug();
        console.log('Current article slug:', articleSlug);

        try {
            const res = await fetch('/api/comments');
            if (!res.ok) throw new Error('Failed to load comments');
            
            const comments = await res.json();
            console.log('All comments:', comments);
            console.log('Filtering for article:', articleSlug);
            
            // Filter by article: only show comments for this specific article
            const approved = comments.filter(c => {
                console.log(`Comment ${c.id}: article="${c.article}", approved=${c.approved}, match=${c.article === articleSlug}`);
                return c.approved !== false && c.article === articleSlug;
            });
            
            if (approved.length === 0) {
                list.innerHTML = '<div class="feedback-empty">No comments yet. Be the first to share your thoughts!</div>';
                return;
            }
            
            list.innerHTML = approved
                .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
                .map(comment => {
                    const initial = (comment.name || 'A').charAt(0).toUpperCase();
                    const date = comment.timestamp 
                        ? new Date(comment.timestamp * 1000).toLocaleDateString()
                        : '';
                    const stars = Array.from({ length: 5 }, (_, i) => 
                        `<span class="star ${i < (comment.rating || 0) ? 'active' : ''}">★</span>`
                    ).join('');
                    
                    const likes = comment.likes || 0;
                    const likedKey = `liked_${comment.id}`;
                    const hasLiked = localStorage.getItem(likedKey) === 'true';
                    
                    return `
                        <div class="feedback-item">
                            <div class="feedback-header">
                                <div class="feedback-author">
                                    <div class="feedback-avatar">${initial}</div>
                                    <div>
                                        <div class="feedback-name">${escapeHtml(comment.name || 'Anonymous')}</div>
                                        <div class="feedback-date">${date}</div>
                                    </div>
                                </div>
                                <div class="feedback-rating">${stars}</div>
                            </div>
                            <div class="feedback-comment">${escapeHtml(comment.comment || '')}</div>
                            <div class="feedback-actions">
                                <button class="like-btn ${hasLiked ? 'liked' : ''}" data-comment-id="${comment.id}" ${hasLiked ? 'disabled' : ''}>
                                    <span class="heart-icon">♥</span>
                                    <span class="like-count">${likes}</span>
                                </button>
                            </div>
                        </div>
                    `;
                }).join('');
            // Attach like button handlers
            document.querySelectorAll('.like-btn').forEach(btn => {
                btn.addEventListener('click', async function() {
                    const commentId = parseInt(this.dataset.commentId);
                    await handleLike(commentId, this);
                });
            });
        } catch (err) {
            console.error('Error loading comments:', err);
            list.innerHTML = '<div class="feedback-error">Unable to load comments. Please try again later.</div>';
        }
    }
    
    async function handleLike(commentId, btn) {
        try {
            const res = await fetch(`/api/comments/${commentId}/like`, {
                method: 'POST'
            });
            
            if (res.ok) {
                const data = await res.json();
                btn.querySelector('.like-count').textContent = data.likes;
                btn.classList.add('liked');
                btn.disabled = true;
                localStorage.setItem(`liked_${commentId}`, 'true');
            }
        } catch (err) {
            console.error('Error liking comment:', err);
        }
    }
    
    async function loadArticleLikes() {
        const articleSlug = getArticleSlug();
        try {
            const res = await fetch(`/api/articles/${encodeURIComponent(articleSlug)}/likes`);
            if (res.ok) {
                const data = await res.json();
                document.getElementById('article-like-count').textContent = data.likes || 0;
                
                // Check if user already liked
                const likedKey = `article_liked_${articleSlug}`;
                if (localStorage.getItem(likedKey) === 'true') {
                    const btn = document.getElementById('article-like-btn');
                    btn.classList.add('liked');
                    btn.disabled = true;
                }
            }
        } catch (err) {
            console.error('Error loading article likes:', err);
        }
    }
    
    async function handleArticleLike() {
        const articleSlug = getArticleSlug();
        const btn = document.getElementById('article-like-btn');
        const likedKey = `article_liked_${articleSlug}`;
        
        if (localStorage.getItem(likedKey) === 'true') return;
        
        try {
            const res = await fetch(`/api/articles/${encodeURIComponent(articleSlug)}/like`, {
                method: 'POST'
            });
            
            if (res.ok) {
                const data = await res.json();
                document.getElementById('article-like-count').textContent = data.likes;
                btn.classList.add('liked');
                btn.disabled = true;
                localStorage.setItem(likedKey, 'true');
            }
        } catch (err) {
            console.error('Error liking article:', err);
        }
    }
    
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function initComments() {
        let container = document.getElementById('feedback-container');
        if (!container) {
            container = createElement('section', {
                id: 'feedback-container',
                class: 'feedback-section'
            });
            const anchor = document.querySelector('.article-container') || 
                          document.querySelector('main') || 
                          document.body;
            anchor.appendChild(container);
        }

        // Article like widget
        const articleSlug = getArticleSlug();
        const articleLikeWidget = createElement('div', { class: 'article-like-widget' });
        articleLikeWidget.innerHTML = `
            <button class="article-like-btn" id="article-like-btn">
                <span class="heart-icon">♥</span>
                <span class="article-like-text">Like this article</span>
                <span class="article-like-count" id="article-like-count">0</span>
            </button>
        `;

        const header = createElement('div', { class: 'feedback-header' });
        const title = createElement('h2', { class: 'feedback-title' });
        title.textContent = 'Comments & Feedback';
        const subtitle = createElement('p', { class: 'feedback-subtitle' });
        subtitle.textContent = 'Join the discussion. Be respectful and constructive.';
        header.appendChild(title);
        header.appendChild(subtitle);

        const summary = createElement('div', { class: 'feedback-summary' });
        summary.textContent = 'No ratings yet';

        const form = createForm();

        const list = createElement('div', { class: 'feedback-list', id: 'feedback-list' });
        list.innerHTML = '<div class="feedback-loading">Loading comments...</div>';

        container.appendChild(articleLikeWidget);
        container.appendChild(header);
        container.appendChild(summary);
        container.appendChild(form);
        container.appendChild(list);
        
        // Load comments and article likes after rendering the structure
        loadComments();
        loadArticleLikes();
        
        // Attach article like handler
        document.getElementById('article-like-btn').addEventListener('click', handleArticleLike);
    }

    // Auto-initialize on article pages
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initComments);
    } else {
        initComments();
    }
})();
