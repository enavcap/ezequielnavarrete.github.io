// Projects & Publications loader
// Reads data/projects.csv (semicolon separated) and renders one card per row.
// See docs/README-PROJECTS.md for the column format.

(function () {
    'use strict';

    let projects = [];
    let activeFilter = 'all';
    let loaded = false;

    function parseCSV(text) {
        const rows = [];
        let row = [];
        let field = '';
        let inQuotes = false;
        text = text.replace(/^\uFEFF/, '');

        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            const next = text[i + 1];

            if (char === '"') {
                if (inQuotes && next === '"') {
                    field += '"';
                    i++;
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (char === ';' && !inQuotes) {
                row.push(field.trim());
                field = '';
            } else if ((char === '\n' || char === '\r') && !inQuotes) {
                if (char === '\r' && next === '\n') i++;
                row.push(field.trim());
                if (row.some(f => f !== '')) rows.push(row);
                row = [];
                field = '';
            } else {
                field += char;
            }
        }
        row.push(field.trim());
        if (row.some(f => f !== '')) rows.push(row);
        return rows;
    }

    function lang() {
        return (typeof currentLanguage !== 'undefined' && currentLanguage === 'es') ? 'es' : 'en';
    }

    function t(key, fallback) {
        if (typeof translations !== 'undefined' && translations[lang()] && translations[lang()][key]) {
            return translations[lang()][key];
        }
        return fallback;
    }

    function localized(project, field) {
        return project[field + '_' + lang()] || project[field + '_en'] || project[field + '_es'] || '';
    }

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text) node.textContent = text;
        return node;
    }

    function isSafeUrl(url) {
        return /^(https?:\/\/|images\/|\/)/i.test(url);
    }

    function buildCard(project) {
        const isApp = project.category === 'app';
        const card = el('article', 'pubs-card');
        card.dataset.category = project.category;

        const media = el('div', 'pubs-card-media');
        const showIcon = () => {
            media.innerHTML = '';
            const icon = el('i', isApp ? 'fa-solid fa-mobile-screen' : 'fa-solid fa-book');
            icon.setAttribute('aria-hidden', 'true');
            media.appendChild(icon);
        };
        if (project.imageUrl && isSafeUrl(project.imageUrl)) {
            const img = document.createElement('img');
            img.src = project.imageUrl;
            img.alt = project.title;
            img.loading = 'lazy';
            img.addEventListener('error', showIcon);
            media.appendChild(img);
        } else {
            showIcon();
        }
        card.appendChild(media);

        const body = el('div', 'pubs-card-body');

        const meta = el('div', 'pubs-card-meta');
        meta.appendChild(el('span', '', isApp ? t('projects.typeApp', 'App') : t('projects.typePublication', 'Publication')));
        if (project.year) meta.appendChild(el('span', '', project.year));
        body.appendChild(meta);

        body.appendChild(el('h2', 'pubs-card-title', project.title));

        const subtitle = localized(project, 'subtitle');
        if (subtitle) body.appendChild(el('p', 'pubs-card-subtitle', subtitle));

        const description = localized(project, 'description');
        if (description) body.appendChild(el('p', 'pubs-card-description', description));

        if (project.link && isSafeUrl(project.link)) {
            const link = el('a', 'pubs-card-link');
            link.href = project.link;
            link.target = '_blank';
            link.rel = 'noopener';
            link.appendChild(el('span', '', isApp ? t('projects.openApp', 'Open app') : t('projects.viewPublication', 'View publication')));
            const arrow = el('i', 'fa-solid fa-arrow-up-right-from-square');
            arrow.setAttribute('aria-hidden', 'true');
            link.appendChild(arrow);
            body.appendChild(link);
        }

        card.appendChild(body);
        return card;
    }

    function render() {
        const grid = document.querySelector('.pubs-grid');
        if (!grid || !loaded) return;
        grid.innerHTML = '';

        const visible = projects.filter(p => activeFilter === 'all' || p.category === activeFilter);
        if (visible.length === 0) {
            grid.appendChild(el('p', 'pubs-empty', t('projects.empty', 'Coming soon.')));
            return;
        }
        visible.forEach(p => grid.appendChild(buildCard(p)));
    }

    async function load() {
        try {
            const response = await fetch('data/projects.csv');
            if (!response.ok) throw new Error('Failed to load projects.csv');
            const rows = parseCSV(await response.text());
            if (rows.length < 2) return [];
            const headers = rows[0];
            return rows.slice(1)
                .filter(values => values.length === headers.length)
                .map(values => {
                    const item = {};
                    headers.forEach((h, i) => { item[h] = values[i] || ''; });
                    item.category = (item.category || '').toLowerCase();
                    return item;
                })
                .filter(item => item.title);
        } catch (error) {
            console.error('Error loading projects.csv:', error);
            return [];
        }
    }

    function setupFilters() {
        document.querySelectorAll('.pubs-filter').forEach(button => {
            button.addEventListener('click', () => {
                document.querySelectorAll('.pubs-filter').forEach(b => b.classList.remove('active'));
                button.classList.add('active');
                activeFilter = button.dataset.filter;
                render();
            });
        });
    }

    document.addEventListener('DOMContentLoaded', async () => {
        setupFilters();
        projects = await load();
        loaded = true;
        render();
    });

    document.addEventListener('languagechange', render);
})();
