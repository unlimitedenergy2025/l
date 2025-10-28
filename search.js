// LegalMind Search System
class SearchSystem {
    constructor() {
        this.searchIndex = legalSystem.searchIndex;
        this.currentResults = [];
        this.searchTimeout = null;
        
        this.initializeSearch();
    }

    initializeSearch() {
        this.setupSearchEventListeners();
        this.setupGlobalSearch();
    }

    setupSearchEventListeners() {
        const globalSearch = document.getElementById('globalSearch');
        if (globalSearch) {
            // Real-time search with debouncing
            globalSearch.addEventListener('input', (e) => {
                this.handleSearchInput(e.target.value);
            });

            // Enter key search
            globalSearch.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.performSearch(e.target.value);
                }
            });

            // Clear search on escape
            globalSearch.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    this.clearSearch();
                    e.target.blur();
                }
            });
        }

        // Search button
        const searchBtn = document.querySelector('.search-btn');
        if (searchBtn) {
            searchBtn.addEventListener('click', () => {
                const query = globalSearch.value;
                this.performSearch(query);
            });
        }
    }

    setupGlobalSearch() {
        // Add search shortcut (Ctrl+K or Cmd+K)
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                const searchInput = document.getElementById('globalSearch');
                if (searchInput) {
                    searchInput.focus();
                    searchInput.select();
                }
            }
        });
    }

    handleSearchInput(query) {
        // Clear previous timeout
        if (this.searchTimeout) {
            clearTimeout(this.searchTimeout);
        }

        // Show/hide suggestions
        const suggestions = document.getElementById('searchSuggestions');
        if (!suggestions) return;

        if (query.length < 2) {
            suggestions.classList.remove('show');
            return;
        }

        // Debounce search
        this.searchTimeout = setTimeout(() => {
            this.showSearchSuggestions(query);
        }, 300);
    }

    showSearchSuggestions(query) {
        const suggestions = document.getElementById('searchSuggestions');
        if (!suggestions) return;

        const results = this.search(query).slice(0, 5); // Top 5 results
        
        if (results.length === 0) {
            suggestions.classList.remove('show');
            return;
        }

        suggestions.innerHTML = results.map(result => `
            <div class="suggestion-item" data-article="${result.id}">
                <div class="suggestion-title">
                    <strong>${result.articleTitle}</strong>
                    <span class="suggestion-chapter">${result.chapterTitle}</span>
                </div>
                <div class="suggestion-preview">
                    ${this.highlightText(this.getPreview(result.content, query), query)}
                </div>
            </div>
        `).join('');

        // Add click events to suggestions
        suggestions.querySelectorAll('.suggestion-item').forEach(item => {
            item.addEventListener('click', () => {
                const articleId = item.getAttribute('data-article');
                this.selectSuggestion(articleId);
            });
        });

        suggestions.classList.add('show');
    }

    performSearch(query) {
        if (!query.trim()) {
            this.clearSearch();
            return;
        }

        this.currentResults = this.search(query);
        this.displaySearchResults(query, this.currentResults);
        
        // Hide suggestions
        const suggestions = document.getElementById('searchSuggestions');
        if (suggestions) {
            suggestions.classList.remove('show');
        }

        // Update URL
        this.updateSearchURL(query);
    }

    search(query) {
        if (!query.trim() || query.length < 2) {
            return [];
        }

        const searchTerms = query.toLowerCase()
            .split(' ')
            .filter(term => term.length > 2)
            .map(term => this.normalizeText(term));

        if (searchTerms.length === 0) {
            return [];
        }

        return this.searchIndex.filter(item => {
            const searchableText = this.normalizeText(item.searchText);
            return searchTerms.every(term => searchableText.includes(term));
        }).sort((a, b) => {
            // Sort by relevance
            const aScore = this.calculateRelevance(a, searchTerms);
            const bScore = this.calculateRelevance(b, searchTerms);
            return bScore - aScore;
        });
    }

    normalizeText(text) {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u064B-\u065F]/g, '') // Remove Arabic diacritics
            .replace(/[أإآ]/g, 'ا')
            .replace(/[ة]/g, 'ه')
            .replace(/[ى]/g, 'ي');
    }

    calculateRelevance(item, searchTerms) {
        let score = 0;
        const normalizedContent = this.normalizeText(item.searchText);

        searchTerms.forEach(term => {
            // Higher score for matches in title
            if (this.normalizeText(item.articleTitle).includes(term)) {
                score += 10;
            }
            
            // Higher score for matches in chapter title
            if (this.normalizeText(item.chapterTitle).includes(term)) {
                score += 5;
            }
            
            // Score for content matches
            const contentMatches = (normalizedContent.match(new RegExp(term, 'g')) || []).length;
            score += contentMatches;
            
            // Bonus for exact article number match
            if (term === item.articleNumber.toString()) {
                score += 20;
            }
        });

        return score;
    }

    displaySearchResults(query, results) {
        const welcomeMessage = document.getElementById('welcomeMessage');
        const chapterContent = document.getElementById('chapterContent');
        const searchResults = document.getElementById('searchResults');

        // Hide other sections
        if (welcomeMessage) welcomeMessage.style.display = 'none';
        if (chapterContent) chapterContent.style.display = 'none';

        // Show search results
        if (searchResults) {
            searchResults.style.display = 'block';
            searchResults.innerHTML = this.generateSearchResultsHTML(query, results);
        }

        // Update breadcrumb
        navigation.updateBreadcrumb(`نتائج البحث: "${query}"`);

        // Scroll to results
        searchResults.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    generateSearchResultsHTML(query, results) {
        if (results.length === 0) {
            return `
                <div class="search-results-header">
                    <h2>لا توجد نتائج</h2>
                    <p>لم نتمكن من العثور على أي نتائج لبحثك عن: "${query}"</p>
                </div>
                <div class="search-suggestions-help">
                    <h3>اقتراحات للبحث:</h3>
                    <ul>
                        <li>تأكد من صحة الكلمات المفتاحية</li>
                        <li>جرب استخدام كلمات بحثية أكثر عمومية</li>
                        <li>ابحث برقم المادة (مثال: 144)</li>
                        <li>ابحث باسم الفصل (مثال: الحصانة النيابية)</li>
                    </ul>
                </div>
            `;
        }

        let html = `
            <div class="search-results-header">
                <h2>نتائج البحث</h2>
                <p>عثرنا على ${results.length} نتيجة لبحثك عن: "${query}"</p>
            </div>
            <div class="search-results-list">
        `;

        results.forEach(result => {
            html += `
                <div class="search-result-item" data-article="${result.id}">
                    <h4>
                        <span class="article-number">${result.articleNumber}</span>
                        ${this.highlightText(result.articleTitle, query)}
                        <span class="result-chapter">${result.chapterTitle}</span>
                    </h4>
                    <div class="result-content">
                        ${this.highlightText(this.getPreview(result.content, query), query)}
                    </div>
                    <button class="view-article-btn" onclick="searchSystem.viewSearchResult('${result.id}')">
                        عرض المادة كاملة
                    </button>
                </div>
            `;
        });

        html += `</div>`;
        return html;
    }

    getPreview(content, query, maxLength = 200) {
        const normalizedContent = this.normalizeText(content);
        const normalizedQuery = this.normalizeText(query);
        const queryTerms = normalizedQuery.split(' ').filter(term => term.length > 2);

        // Find the best match position
        let bestPosition = -1;
        let bestTerm = '';

        for (const term of queryTerms) {
            const position = normalizedContent.indexOf(term);
            if (position !== -1 && (bestPosition === -1 || position < bestPosition)) {
                bestPosition = position;
                bestTerm = term;
            }
        }

        if (bestPosition === -1) {
            // No direct match, return beginning of content
            return content.substring(0, maxLength) + (content.length > maxLength ? '...' : '');
        }

        // Extract context around the match
        const start = Math.max(0, bestPosition - 50);
        const end = Math.min(content.length, start + maxLength);
        let preview = content.substring(start, end);

        // Add ellipsis if needed
        if (start > 0) preview = '...' + preview;
        if (end < content.length) preview = preview + '...';

        return preview;
    }

    highlightText(text, query) {
        if (!query.trim()) return text;

        const terms = query.split(' ').filter(term => term.length > 2);
        let highlightedText = text;

        terms.forEach(term => {
            const regex = new RegExp(`(${this.escapeRegex(term)})`, 'gi');
            highlightedText = highlightedText.replace(regex, '<mark class="search-highlight">$1</mark>');
        });

        return highlightedText;
    }

    escapeRegex(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    selectSuggestion(articleId) {
        this.clearSearch();
        navigation.loadArticle(articleId);
    }

    viewSearchResult(articleId) {
        this.clearSearch();
        navigation.loadArticle(articleId);
    }

    clearSearch() {
        const searchInput = document.getElementById('globalSearch');
        const suggestions = document.getElementById('searchSuggestions');
        const searchResults = document.getElementById('searchResults');

        if (searchInput) searchInput.value = '';
        if (suggestions) suggestions.classList.remove('show');
        if (searchResults) searchResults.style.display = 'none';

        this.currentResults = [];

        // Show welcome message or current content
        if (!navigation.currentChapter) {
            navigation.goHome();
        } else if (navigation.currentArticle) {
            navigation.loadArticle(navigation.currentArticle.id);
        } else {
            navigation.loadChapter(navigation.currentChapter.id);
        }
    }

    updateSearchURL(query) {
        const encodedQuery = encodeURIComponent(query);
        window.history.pushState({ searchQuery: query }, '', `#search?q=${encodedQuery}`);
    }

    handleSearchURL() {
        const hash = window.location.hash.substring(1);
        if (hash.startsWith('search?q=')) {
            const query = decodeURIComponent(hash.split('?q=')[1]);
            this.performSearch(query);
        }
    }

    // Advanced search methods
    searchByArticleNumber(number) {
        return this.searchIndex.filter(item => item.articleNumber === number);
    }

    searchByChapter(chapterId) {
        return this.searchIndex.filter(item => item.chapterId === chapterId);
    }

    searchExactPhrase(phrase) {
        const normalizedPhrase = this.normalizeText(phrase);
        return this.searchIndex.filter(item => 
            this.normalizeText(item.searchText).includes(normalizedPhrase)
        );
    }

    // Export search results
    exportSearchResults(format = 'text') {
        if (this.currentResults.length === 0) {
            return null;
        }

        const query = document.getElementById('globalSearch')?.value || '';

        switch (format) {
            case 'text':
                return this.exportAsText(query, this.currentResults);
            case 'json':
                return this.exportAsJSON(query, this.currentResults);
            case 'html':
                return this.exportAsHTML(query, this.currentResults);
            default:
                return null;
        }
    }

    exportAsText(query, results) {
        let text = `نتائج البحث: "${query}"\n`;
        text += `تم العثور على ${results.length} نتيجة\n\n`;

        results.forEach((result, index) => {
            text += `${index + 1}. ${result.articleTitle} - ${result.chapterTitle}\n`;
            text += `   ${result.content.substring(0, 100)}...\n\n`;
        });

        return text;
    }

    exportAsJSON(query, results) {
        return JSON.stringify({
            query: query,
            timestamp: new Date().toISOString(),
            resultsCount: results.length,
            results: results.map(result => ({
                articleNumber: result.articleNumber,
                articleTitle: result.articleTitle,
                chapterTitle: result.chapterTitle,
                content: result.content
            }))
        }, null, 2);
    }

    exportAsHTML(query, results) {
        let html = `
            <!DOCTYPE html>
            <html dir="rtl">
            <head>
                <meta charset="UTF-8">
                <title>نتائج البحث: ${query}</title>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; margin: 20px; }
                    .result { margin-bottom: 20px; padding: 15px; border: 1px solid #ddd; }
                    .article-number { background: #1e3a8a; color: white; padding: 2px 6px; border-radius: 3px; }
                </style>
            </head>
            <body>
                <h1>نتائج البحث: "${query}"</h1>
                <p>تم العثور على ${results.length} نتيجة</p>
        `;

        results.forEach((result, index) => {
            html += `
                <div class="result">
                    <h3>${index + 1}. <span class="article-number">${result.articleNumber}</span> ${result.articleTitle}</h3>
                    <p><strong>الفصل:</strong> ${result.chapterTitle}</p>
                    <p>${result.content}</p>
                </div>
            `;
        });

        html += `</body></html>`;
        return html;
    }
}

// Initialize search system
const searchSystem = new SearchSystem();