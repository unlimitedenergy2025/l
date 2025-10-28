// LegalMind Main Application
class LegalMindApp {
    constructor() {
        this.isInitialized = false;
        this.init();
    }

    async init() {
        try {
            // Show loading spinner
            this.showLoading();

            // Initialize components
            await this.initializeComponents();

            // Handle initial URL
            this.handleInitialURL();

            // Hide loading spinner
            this.hideLoading();

            // Mark as initialized
            this.isInitialized = true;

            // Log initialization
            console.log('✅ LegalMind initialized successfully');
            
        } catch (error) {
            console.error('❌ Failed to initialize LegalMind:', error);
            this.showError('فشل في تحميل التطبيق. يرجى تحديث الصفحة.');
        }
    }

    async initializeComponents() {
        // Load saved theme
        navigation.loadTheme();

        // Handle search from URL
        searchSystem.handleSearchURL();

        // Setup share functionality
        this.setupShareFunctionality();

        // Setup print functionality
        this.setupPrintFunctionality();

        // Setup analytics (optional)
        this.setupAnalytics();

        // Register service worker for PWA (optional)
        this.registerServiceWorker();
    }

    handleInitialURL() {
        const hash = window.location.hash.substring(1);
        
        if (!hash || hash === 'home') {
            navigation.goHome();
            return;
        }

        if (hash.startsWith('search?')) {
            // Let search system handle it
            return;
        }

        // Handle chapter/article URLs
        const parts = hash.split('-');
        const chapterId = parts[0];
        const articleId = parts[1];

        if (articleId) {
            navigation.loadArticle(articleId);
        } else if (chapterId) {
            navigation.loadChapter(chapterId);
        }
    }

    setupShareFunctionality() {
        const shareBtn = document.getElementById('shareBtn');
        if (shareBtn && navigator.share) {
            shareBtn.addEventListener('click', () => {
                this.shareContent();
            });
        } else if (shareBtn) {
            // Fallback for browsers that don't support Web Share API
            shareBtn.style.display = 'none';
        }
    }

    async shareContent() {
        const shareData = {
            title: 'النظام الداخلي لمجلس النواب الأردني',
            text: 'اطلع على النظام الداخلي لمجلس النواب الأردني عبر منصة LegalMind',
            url: window.location.href
        };

        try {
            await navigator.share(shareData);
        } catch (error) {
            // Fallback: copy to clipboard
            this.copyToClipboard(window.location.href);
        }
    }

    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            this.showNotification('تم نسخ الرابط إلى الحافظة');
        } catch (error) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showNotification('تم نسخ الرابط إلى الحافظة');
        }
    }

    setupPrintFunctionality() {
        // Add print styles dynamically
        const printStyle = document.createElement('style');
        printStyle.textContent = `
            @media print {
                .header, .sidebar, .footer, .content-actions, 
                .hero, .quick-nav, .team-section {
                    display: none !important;
                }
                
                .content-area {
                    box-shadow: none;
                    border: none;
                }
                
                .legal-content {
                    padding: 0;
                }
                
                body {
                    font-size: 12pt;
                    line-height: 1.4;
                    background: white !important;
                    color: black !important;
                }
                
                .article-content {
                    font-size: 12pt;
                }
                
                .legal-article {
                    page-break-inside: avoid;
                    margin-bottom: 1cm;
                }
            }
        `;
        document.head.appendChild(printStyle);
    }

    setupAnalytics() {
        // Basic analytics to track usage
        this.trackEvent('app_loaded');
        
        // Track chapter views
        const originalLoadChapter = navigation.loadChapter;
        navigation.loadChapter = function(chapterId) {
            this.trackEvent('chapter_view', { chapter_id: chapterId });
            return originalLoadChapter.call(this, chapterId);
        }.bind(navigation);

        // Track article views
        const originalLoadArticle = navigation.loadArticle;
        navigation.loadArticle = function(articleId) {
            this.trackEvent('article_view', { article_id: articleId });
            return originalLoadArticle.call(this, articleId);
        }.bind(navigation);

        // Track searches
        const originalPerformSearch = searchSystem.performSearch;
        searchSystem.performSearch = function(query) {
            this.trackEvent('search_performed', { query: query });
            return originalPerformSearch.call(this, query);
        }.bind(searchSystem);
    }

    trackEvent(eventName, properties = {}) {
        // Simple analytics - you can replace with Google Analytics or similar
        const event = {
            name: eventName,
            timestamp: new Date().toISOString(),
            url: window.location.href,
            ...properties
        };
        
        console.log('📊 Analytics Event:', event);
        
        // Save to localStorage for basic analytics
        this.saveAnalyticsEvent(event);
    }

    saveAnalyticsEvent(event) {
        try {
            const analyticsKey = 'legalmind_analytics';
            let analytics = JSON.parse(localStorage.getItem(analyticsKey) || '[]');
            
            // Keep only last 100 events
            analytics.push(event);
            if (analytics.length > 100) {
                analytics = analytics.slice(-100);
            }
            
            localStorage.setItem(analyticsKey, JSON.stringify(analytics));
        } catch (error) {
            console.warn('Could not save analytics event:', error);
        }
    }

    async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                await navigator.serviceWorker.register('/sw.js');
                console.log('✅ Service Worker registered');
            } catch (error) {
                console.log('❌ Service Worker registration failed:', error);
            }
        }
    }

    showLoading() {
        const spinner = document.getElementById('loadingSpinner');
        if (spinner) {
            spinner.style.display = 'flex';
        }
    }

    hideLoading() {
        const spinner = document.getElementById('loadingSpinner');
        if (spinner) {
            spinner.style.display = 'none';
        }
    }

    showError(message) {
        // Create error overlay
        const errorOverlay = document.createElement('div');
        errorOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10000;
            color: white;
            font-size: 18px;
        `;
        
        errorOverlay.innerHTML = `
            <div style="text-align: center; padding: 20px;">
                <div style="font-size: 48px; margin-bottom: 20px;">❌</div>
                <h3>خطأ في التحميل</h3>
                <p>${message}</p>
                <button onclick="location.reload()" style="
                    background: #dc2626;
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 5px;
                    cursor: pointer;
                    margin-top: 20px;
                ">إعادة تحميل الصفحة</button>
            </div>
        `;
        
        document.body.appendChild(errorOverlay);
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: ${type === 'error' ? '#dc2626' : type === 'success' ? '#059669' : '#1e3a8a'};
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 10001;
            font-weight: 500;
        `;
        
        notification.textContent = message;
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }

    // Utility methods
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
}

// Additional utility functions
const Utils = {
    // Format numbers in Arabic
    formatNumber: (number) => {
        return new Intl.NumberFormat('ar-EG').format(number);
    },

    // Format date in Arabic
    formatDate: (date) => {
        return new Intl.DateTimeFormat('ar-EG', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }).format(date);
    },

    // Scroll to element with offset
    scrollToElement: (elementId, offset = 100) => {
        const element = document.getElementById(elementId);
        if (element) {
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - offset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    },

    // Copy text to clipboard
    copyText: async (text) => {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (error) {
            // Fallback
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            return true;
        }
    },

    // Download content as file
    downloadFile: (content, filename, contentType = 'text/plain') => {
        const blob = new Blob([content], { type: contentType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
};

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.legalMindApp = new LegalMindApp();
});

// Export for global access
window.NavigationSystem = NavigationSystem;
window.SearchSystem = SearchSystem;
window.Utils = Utils;