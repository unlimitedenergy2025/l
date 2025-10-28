// LegalMind Navigation System
class NavigationSystem {
    constructor() {
        this.currentChapter = null;
        this.currentArticle = null;
        this.isSidebarOpen = true;
        this.isMobileMenuOpen = false;
        
        this.initializeNavigation();
        this.setupEventListeners();
        this.updateStatistics();
    }

    initializeNavigation() {
        this.renderChaptersTree();
        this.renderQuickNavigation();
        this.setupScrollEffects();
    }

    setupEventListeners() {
        // Mobile menu toggle
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        const navLinks = document.getElementById('navLinks');
        
        if (mobileMenuBtn) {
            mobileMenuBtn.addEventListener('click', () => {
                this.isMobileMenuOpen = !this.isMobileMenuOpen;
                navLinks.classList.toggle('active', this.isMobileMenuOpen);
                mobileMenuBtn.classList.toggle('active', this.isMobileMenuOpen);
            });
        }

        // Sidebar toggle
        const sidebarToggle = document.getElementById('sidebarToggle');
        const sidebarContent = document.querySelector('.sidebar-content');
        
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', () => {
                this.isSidebarOpen = !this.isSidebarOpen;
                sidebarContent.classList.toggle('active', this.isSidebarOpen);
            });
        }

        // Theme toggle
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                this.toggleTheme();
            });
        }

        // Close mobile menu when clicking on links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                this.isMobileMenuOpen = false;
                navLinks.classList.remove('active');
                mobileMenuBtn.classList.remove('active');
            });
        });

        // Handle browser navigation
        window.addEventListener('popstate', (event) => {
            this.handlePopState(event);
        });

        // Handle scroll events
        window.addEventListener('scroll', () => {
            this.handleScroll();
        });

        // Handle resize events
        window.addEventListener('resize', () => {
            this.handleResize();
        });
    }

    renderChaptersTree() {
        const chaptersTree = document.getElementById('chaptersTree');
        if (!chaptersTree) return;

        chaptersTree.innerHTML = '';

        legalSystem.chapters.forEach(chapter => {
            const chapterItem = document.createElement('div');
            chapterItem.className = 'chapter-item';
            
            const chapterLink = document.createElement('a');
            chapterLink.href = `#${chapter.id}`;
            chapterLink.className = 'chapter-link';
            chapterLink.textContent = chapter.title;
            chapterLink.setAttribute('data-chapter', chapter.id);
            
            chapterLink.addEventListener('click', (e) => {
                e.preventDefault();
                this.loadChapter(chapter.id);
            });

            chapterItem.appendChild(chapterLink);
            chaptersTree.appendChild(chapterItem);
        });
    }

    renderQuickNavigation() {
        const quickNavGrid = document.getElementById('quickNavGrid');
        if (!quickNavGrid) return;

        quickNavGrid.innerHTML = '';

        legalSystem.quickNav.forEach(navItem => {
            const chapter = legalSystem.getChapter(navItem.id);
            if (!chapter) return;

            const navElement = document.createElement('div');
            navElement.className = 'quick-nav-item';
            navElement.setAttribute('data-chapter', navItem.id);
            
            navElement.innerHTML = `
                <div class="nav-icon">${navItem.icon}</div>
                <h3>${navItem.title}</h3>
                <p>${navItem.description}</p>
                <div class="quick-nav-meta">
                    <span>${chapter.articles.length} مادة</span>
                    <span>الفصل ${chapter.number}</span>
                </div>
            `;

            navElement.addEventListener('click', () => {
                this.loadChapter(navItem.id);
            });

            quickNavGrid.appendChild(navElement);
        });
    }

    loadChapter(chapterId) {
        const chapter = legalSystem.getChapter(chapterId);
        if (!chapter) return;

        this.currentChapter = chapter;
        this.currentArticle = null;

        // Update UI
        this.updateActiveChapter(chapterId);
        this.renderChapterContent(chapter);
        this.updateBreadcrumb(chapter.title);
        this.updateURL(chapterId);

        // Scroll to content
        this.scrollToContent();
    }

    loadArticle(articleId) {
        const result = legalSystem.getArticle(articleId);
        if (!result) return;

        const { chapter, article } = result;
        this.currentChapter = chapter;
        this.currentArticle = article;

        // Update UI
        this.updateActiveChapter(chapter.id);
        this.renderArticleContent(chapter, article);
        this.updateBreadcrumb(chapter.title, article.title);
        this.updateURL(chapter.id, article.id);

        // Scroll to content
        this.scrollToContent();
    }

    renderChapterContent(chapter) {
        const welcomeMessage = document.getElementById('welcomeMessage');
        const chapterContent = document.getElementById('chapterContent');
        const searchResults = document.getElementById('searchResults');

        // Hide other sections
        if (welcomeMessage) welcomeMessage.style.display = 'none';
        if (searchResults) searchResults.style.display = 'none';

        // Show chapter content
        if (chapterContent) {
            chapterContent.style.display = 'block';
            chapterContent.innerHTML = this.generateChapterHTML(chapter);
        }

        // Add event listeners to article links
        this.attachArticleEventListeners();
    }

    renderArticleContent(chapter, article) {
        const welcomeMessage = document.getElementById('welcomeMessage');
        const chapterContent = document.getElementById('chapterContent');
        const searchResults = document.getElementById('searchResults');

        // Hide other sections
        if (welcomeMessage) welcomeMessage.style.display = 'none';
        if (searchResults) searchResults.style.display = 'none';

        // Show chapter content
        if (chapterContent) {
            chapterContent.style.display = 'block';
            chapterContent.innerHTML = this.generateArticleHTML(chapter, article);
        }
    }

    generateChapterHTML(chapter) {
        let html = `
            <div class="article-header">
                <h2>${chapter.title}</h2>
                <div class="article-meta">
                    ${chapter.articles.length} مادة | الفصل ${chapter.number}
                </div>
            </div>
            <div class="article-content">
        `;

        chapter.articles.forEach(article => {
            html += `
                <div class="legal-article" id="${article.id}">
                    <h3 class="article-title">
                        <span class="article-number">${article.number}</span>
                        ${article.title}
                    </h3>
                    <div class="article-body">
                        ${this.formatArticleContent(article.content)}
                    </div>
                </div>
            `;
        });

        html += `</div>`;
        return html;
    }

    generateArticleHTML(chapter, article) {
        return `
            <div class="article-header">
                <h2>${chapter.title}</h2>
                <div class="article-meta">
                    المادة ${article.number} | الفصل ${chapter.number}
                </div>
            </div>
            <div class="article-content">
                <div class="legal-article" id="${article.id}">
                    <h3 class="article-title">
                        <span class="article-number">${article.number}</span>
                        ${article.title}
                    </h3>
                    <div class="article-body">
                        ${this.formatArticleContent(article.content)}
                    </div>
                </div>
                
                <div class="article-navigation">
                    <button class="nav-btn prev-btn" onclick="navigation.navigateToPreviousArticle('${article.id}')">
                        ← المادة السابقة
                    </button>
                    <button class="nav-btn next-btn" onclick="navigation.navigateToNextArticle('${article.id}')">
                        المادة التالية →
                    </button>
                </div>
            </div>
        `;
    }

    formatArticleContent(content) {
        // Replace line breaks with paragraphs
        const paragraphs = content.split('\n').filter(p => p.trim());
        let html = '';
        
        paragraphs.forEach(paragraph => {
            // Check if paragraph starts with letter and dot (like "أ." or "ب.")
            if (/^[أ-ي]\./.test(paragraph.trim())) {
                html += `<h4>${paragraph.trim()}</h4>`;
            } else {
                html += `<p>${paragraph.trim()}</p>`;
            }
        });
        
        return html;
    }

    attachArticleEventListeners() {
        // Add click events for internal article references
        document.querySelectorAll('.article-body').forEach(body => {
            body.addEventListener('click', (e) => {
                const link = e.target.closest('a[data-article]');
                if (link) {
                    e.preventDefault();
                    const articleId = link.getAttribute('data-article');
                    this.loadArticle(articleId);
                }
            });
        });
    }

    navigateToPreviousArticle(currentArticleId) {
        const allArticles = this.getAllArticles();
        const currentIndex = allArticles.findIndex(article => article.id === currentArticleId);
        
        if (currentIndex > 0) {
            const prevArticle = allArticles[currentIndex - 1];
            this.loadArticle(prevArticle.id);
        }
    }

    navigateToNextArticle(currentArticleId) {
        const allArticles = this.getAllArticles();
        const currentIndex = allArticles.findIndex(article => article.id === currentArticleId);
        
        if (currentIndex < allArticles.length - 1) {
            const nextArticle = allArticles[currentIndex + 1];
            this.loadArticle(nextArticle.id);
        }
    }

    getAllArticles() {
        let allArticles = [];
        legalSystem.chapters.forEach(chapter => {
            chapter.articles.forEach(article => {
                allArticles.push({
                    id: article.id,
                    number: article.number,
                    chapterId: chapter.id,
                    chapterNumber: chapter.number
                });
            });
        });
        return allArticles.sort((a, b) => a.number - b.number);
    }

    updateActiveChapter(activeChapterId) {
        // Update sidebar
        document.querySelectorAll('.chapter-link').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('data-chapter') === activeChapterId) {
                link.classList.add('active');
            }
        });

        // Update quick navigation
        document.querySelectorAll('.quick-nav-item').forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('data-chapter') === activeChapterId) {
                item.classList.add('active');
            }
        });
    }

    updateBreadcrumb(...items) {
        const breadcrumb = document.getElementById('breadcrumb');
        if (!breadcrumb) return;

        let html = '<a href="#home" onclick="navigation.goHome()">الرئيسية</a>';
        
        items.forEach(item => {
            html += ` <span class="breadcrumb-separator">/</span> `;
            html += `<span>${item}</span>`;
        });

        breadcrumb.innerHTML = html;
    }

    updateURL(chapterId, articleId = null) {
        let url = `#${chapterId}`;
        if (articleId) {
            url += `-${articleId}`;
        }
        
        window.history.pushState({ chapterId, articleId }, '', url);
    }

    handlePopState(event) {
        const hash = window.location.hash.substring(1);
        
        if (!hash) {
            this.goHome();
            return;
        }

        const parts = hash.split('-');
        const chapterId = parts[0];
        const articleId = parts[1];

        if (articleId) {
            this.loadArticle(articleId);
        } else {
            this.loadChapter(chapterId);
        }
    }

    goHome() {
        this.currentChapter = null;
        this.currentArticle = null;

        const welcomeMessage = document.getElementById('welcomeMessage');
        const chapterContent = document.getElementById('chapterContent');
        const searchResults = document.getElementById('searchResults');

        if (welcomeMessage) welcomeMessage.style.display = 'block';
        if (chapterContent) chapterContent.style.display = 'none';
        if (searchResults) searchResults.style.display = 'none';

        this.updateBreadcrumb();
        this.updateActiveChapter(null);
        window.history.pushState({}, '', '#home');
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    scrollToContent() {
        const contentArea = document.querySelector('.content-area');
        if (contentArea) {
            contentArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    setupScrollEffects() {
        this.handleScroll(); // Initial call
    }

    handleScroll() {
        const header = document.getElementById('header');
        if (header) {
            if (window.scrollY > 100) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }

        // Update active chapter based on scroll position
        this.updateActiveChapterOnScroll();
    }

    updateActiveChapterOnScroll() {
        const chapters = document.querySelectorAll('.legal-article');
        const sidebarLinks = document.querySelectorAll('.chapter-link');
        
        let currentActive = null;
        
        chapters.forEach(chapter => {
            const rect = chapter.getBoundingClientRect();
            if (rect.top <= 150 && rect.bottom >= 150) {
                currentActive = chapter.id.split('-')[0]; // Get chapter id from article id
            }
        });

        if (currentActive) {
            sidebarLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('data-chapter') === currentActive) {
                    link.classList.add('active');
                }
            });
        }
    }

    handleResize() {
        // Adjust sidebar for mobile
        if (window.innerWidth <= 768) {
            this.isSidebarOpen = false;
            const sidebarContent = document.querySelector('.sidebar-content');
            if (sidebarContent) {
                sidebarContent.classList.remove('active');
            }
        } else {
            this.isSidebarOpen = true;
        }
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('legalmind-theme', newTheme);
        
        // Update theme button icon
        const themeIcon = document.querySelector('.theme-icon');
        if (themeIcon) {
            themeIcon.textContent = newTheme === 'dark' ? '☀️' : '🌙';
        }
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('legalmind-theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        
        const themeIcon = document.querySelector('.theme-icon');
        if (themeIcon) {
            themeIcon.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
        }
    }

    updateStatistics() {
        const stats = legalSystem.getStatistics();
        
        const chaptersCount = document.getElementById('chaptersCount');
        const articlesCount = document.getElementById('articlesCount');
        const pagesCount = document.getElementById('pagesCount');
        
        if (chaptersCount) chaptersCount.textContent = stats.chapters;
        if (articlesCount) articlesCount.textContent = stats.articles;
        if (pagesCount) pagesCount.textContent = stats.pages;
    }
}

// Initialize navigation system
const navigation = new NavigationSystem();