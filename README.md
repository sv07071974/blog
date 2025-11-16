# Santosh Vaidya's Blog

A clean, Medium-style blog website for hosting your Medium articles on your Synology NAS.

## Features

- **Medium-inspired design** - Clean, typography-focused layout
- **Responsive design** - Works perfectly on desktop, tablet, and mobile
- **SEO optimized** - Proper meta tags and semantic HTML structure
- **Fast loading** - Optimized CSS and JavaScript
- **Easy deployment** - Simple static files for Synology NAS hosting
- **Reading time calculation** - Automatically estimates reading time for articles
- **Smooth animations** - Subtle hover effects and transitions

## File Structure

```
/
├── index.html                              # Main blog homepage
├── article-template.html                   # Template for individual articles
├── css/
│   └── style.css                          # Main stylesheet with Medium-inspired design
├── js/
│   └── main.js                            # Main JavaScript functionality
├── articles/                              # Individual article pages
│   ├── 2021-02-20_Good-way-of-optimisation----thanks-for-sharing-----c95cfdaebc55.html
│   ├── 2025-08-21_Small-Habits--Big-Results--7-Productivity-Hacks-for-Daily-Life-fa78680be617.html
│   └── [other articles...]
└── README.md                              # This file
```

## Deployment Instructions for Synology NAS

### Method 1: Using Web Station (Recommended)

1. **Enable Web Station on your Synology NAS:**
   - Open DSM Control Panel
   - Go to "Web Services"
   - Enable "Web Station"

2. **Create your website directory:**
   - Create a folder in your Synology NAS (e.g., `/volume1/web/blog`)
   - Upload all blog files to this directory

3. **Configure Web Station:**
   - Open Web Station from the main menu
   - Click "Create" to add a new virtual host
   - Set the document root to your blog directory
   - Choose a port (default: 80 for HTTP, 443 for HTTPS)
   - Save the configuration

4. **Access your blog:**
   - Open your browser and go to `http://your-synology-ip:port`
   - Or use your Synology DDNS: `http://your-synology-name.synology.me:port`

### Method 2: Using File Station (Manual Upload)

1. **Connect to your Synology NAS:**
   - Use File Station or FTP client
   - Navigate to the web directory (usually `/volume1/web/`)

2. **Upload files:**
   - Create a new folder for your blog (e.g., `blog`)
   - Upload all files maintaining the directory structure

3. **Set permissions:**
   - Right-click on the blog folder
   - Set permissions to allow web access
   - Ensure files are readable by the web server

### Method 3: Using Git (Advanced)

If you have Git installed on your Synology NAS:

1. **SSH into your NAS:**
   ```bash
   ssh username@your-synology-ip
   ```

2. **Clone your repository:**
   ```bash
   cd /volume1/web/
   git clone https://github.com/your-username/your-blog-repo.git blog
   ```

3. **Set up auto-pull (optional):**
   - Set up a cron job to periodically pull updates
   - Or use Git hooks for automatic deployment

## Customization

### Changing the Blog Title and Description

Edit `index.html` and find these lines:
```html
<h1 class="site-title">Santosh Vaidya</h1>
<p class="site-description">Thoughts on technology, AI, and life</p>
```

### Adding New Articles

1. **Create a new HTML file** in the `articles/` directory
2. **Use the article template** as a base (copy from `article-template.html`)
3. **Update the content**:
   - Title in the `<title>` tag and `<h1 class="article-title">`
   - Article content in `<div class="article-content">`
   - Date in `<span class="article-date">`

### Updating the Homepage

Add new article cards to `index.html`:
```html
<article class="article-card">
    <div class="article-content">
        <h2 class="article-title">
            <a href="articles/your-new-article.html">Your Article Title</a>
        </h2>
        <p class="article-excerpt">Brief description of your article...</p>
        <div class="article-meta">
            <span class="article-date">Publication Date</span>
            <span class="article-reading-time">Estimated read time</span>
        </div>
    </div>
</article>
```

## Styling Options

### Colors
The blog uses a clean color scheme inspired by Medium:
- Primary text: `#292929`
- Secondary text: `#757575`
- Accent color: `#03a87c`
- Background: `#ffffff`

### Typography
- Headings: Source Serif Pro
- Body text: Inter (fallback to system fonts)
- Article content: Georgia, Cambria (serif fonts for readability)

## Performance Optimization

### Caching
For better performance on your Synology NAS:
- Enable caching in Web Station settings
- Use browser caching headers
- Consider using a CDN for static assets

### Image Optimization
- Images are automatically sized to fit the container
- Use modern formats (WebP) when possible
- Compress images before uploading

## Security Considerations

1. **Keep your Synology DSM updated**
2. **Use HTTPS when possible** (requires SSL certificate)
3. **Set proper file permissions**
4. **Regular backups** of your blog files
5. **Consider using a reverse proxy** for additional security

## Troubleshooting

### Common Issues

**404 Not Found:**
- Check file paths and directory structure
- Ensure Web Station is enabled and configured
- Verify file permissions

**Styles not loading:**
- Check CSS file path in HTML files
- Ensure CSS files are uploaded to the correct directory
- Check browser console for 404 errors

**JavaScript not working:**
- Verify JavaScript file paths
- Check browser console for errors
- Ensure JavaScript is enabled in browser

### Getting Help

If you encounter issues:
1. Check Synology documentation
2. Review Web Station logs in DSM
3. Test with a simple HTML file first
4. Check file permissions and ownership

## Future Enhancements

Potential features you could add:
- Search functionality
- Article categories/tags
- Comments system
- Social sharing buttons
- Analytics integration
- RSS feed
- Newsletter signup
- Related articles
- Dark mode toggle

## License

This blog template is provided as-is for personal use on your Synology NAS.

---

**Happy blogging!** 📝