// ========== GESTION DE L'AUTHENTIFICATION ==========

function isLoggedIn() {
    return localStorage.getItem('currentUser') !== null;
}

function getCurrentUser() {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}

function requireAuth() {
    if (!isLoggedIn() && !window.location.pathname.includes('login') && 
        !window.location.pathname.includes('register')) {
        window.location.href = 'login.html';
    }
}

// ========== DONNÉES ==========

let articles = [];

function loadArticlesFromStorage() {
    const stored = localStorage.getItem('articles');
    if (stored) {
        articles = JSON.parse(stored);
    } else {
        articles = [
            {
                id: 1,
                userId: 1,
                authorName: "Marie Uwimana",
                titre: "Besoin d'aide pour mon traitement médical",
                categorie: "sante",
                descriptionCourte: "Je souffre d'une maladie chronique et j'ai besoin de 0.01 BTC pour mon traitement.",
                blocIdentite: "Je m'appelle Marie, je vis à Bujumbura, maman de deux enfants.",
                blocCas: "Depuis 6 mois, je suis suivie pour une hypertension sévère. J'ai besoin de 0.01 BTC.",
                adresseBTC: "bc1qxyz123456789",
                commentaires: [
                    { id: 1, author: "Jean Niyonzima", message: "Je confirme que Marie dit vrai.", date: "2026-01-10" }
                ],
                thanks: [],
                dateCreation: "2026-01-15"
            },
            {
                id: 2,
                userId: 2,
                authorName: "Claude Ndayishimiye",
                titre: "Je veux développer mon talent en programmation",
                categorie: "talent",
                descriptionCourte: "Je suis autodidacte, j'ai besoin de 0.005 BTC pour suivre une formation.",
                blocIdentite: "Claude, 22 ans, étudiant passionné par le code.",
                blocCas: "J'apprends seul la programmation depuis 1 an. Je demande 0.005 BTC.",
                adresseBTC: "bc1qabc987654321",
                commentaires: [
                    { id: 1, author: "Paul Habimana", message: "Il est très motivé!", date: "2026-01-12" }
                ],
                thanks: [],
                dateCreation: "2026-01-12"
            }
        ];
        localStorage.setItem('articles', JSON.stringify(articles));
    }
}

function saveArticles() {
    localStorage.setItem('articles', JSON.stringify(articles));
}

// ========== AFFICHAGE DES ARTICLES ==========

function displayArticles(filter = 'all') {
    const grid = document.getElementById('articlesGrid');
    if (!grid) return;
    
    let filteredArticles = articles;
    if (filter !== 'all') {
        filteredArticles = articles.filter(a => a.categorie === filter);
    }
    
    if (filteredArticles.length === 0) {
        grid.innerHTML = '<p style="text-align:center">Aucun article pour le moment.</p>';
        return;
    }
    
    grid.innerHTML = filteredArticles.map(article => `
        <div class="article-card" onclick="viewArticle(${article.id})">
            <div class="article-card-content">
                <span class="article-category">${getCategoryName(article.categorie)}</span>
                <h3 class="article-title">${escapeHtml(article.titre)}</h3>
                <p class="article-desc">${escapeHtml(article.descriptionCourte)}</p>
                <p class="article-author">Par ${escapeHtml(article.authorName)} - ${article.dateCreation}</p>
            </div>
        </div>
    `).join('');
}

function getCategoryName(cat) {
    const categories = {
        'probleme': '⚠️ Problème',
        'talent': '🎨 Talent',
        'sante': '🏥 Santé',
        'education': '📚 Éducation'
    };
    return categories[cat] || cat;
}

function viewArticle(id) {
    console.log("📌 ID stocké:", id);
    localStorage.setItem('viewArticleId', id);
    window.location.href = 'article.html';
}

// ========== AFFICHAGE DE L'ARTICLE EN DÉTAIL (VERSION UNIQUE) ==========

function displayArticleDetail() {
    const articleId = localStorage.getItem('viewArticleId');
    console.log("Affichage article avec ID:", articleId);
    
    if (!articleId) {
        console.error("Pas d'article ID dans localStorage");
        return;
    }
    
    const idAsNumber = parseInt(articleId);
    const article = articles.find(a => a.id === idAsNumber);
    
    if (!article) {
        console.error("Article non trouvé. ID recherché:", idAsNumber);
        const container = document.getElementById('articleDetail');
        if (container) {
            container.innerHTML = '<p style="color:red; text-align:center;">Article non trouvé. Retour à <a href="index.html">l\'accueil</a></p>';
        }
        return;
    }
    
    const currentUser = getCurrentUser();
    const isAuthor = currentUser && currentUser.id === article.userId;
    
    const container = document.getElementById('articleDetail');
    
    container.innerHTML = `
        <div class="article-detail">
            <!-- BLOC 1 -->
            <div class="detail-block">
                <h2>📋 Qui demande de l'aide ?</h2>
                <h3>${escapeHtml(article.authorName)}</h3>
                <p>${escapeHtml(article.blocIdentite) || 'Aucune information'}</p>
                <p><small>Publié le ${article.dateCreation}</small></p>
            </div>
            
            <!-- BLOC 2 -->
            <div class="detail-block">
                <h2>❤️ La situation</h2>
                <p>${escapeHtml(article.blocCas)}</p>
                ${article.adresseBTC ? `
                    <div style="margin-top: 1rem; padding: 1rem; background: #f7931a10; border-radius: 10px;">
                        <strong>⚡ Adresse Bitcoin :</strong><br>
                        <code>${escapeHtml(article.adresseBTC)}</code>
                        <br><br>
                        <button class="btn-bitcoin" onclick="copyBTCAddress('${article.adresseBTC}')">📋 Copier l'adresse</button>
                    </div>
                ` : ''}
            </div>
            
            <!-- BLOC 3 : Commentaires -->
            <div class="detail-block">
                <h2>💬 Témoignages</h2>
                <div id="commentsSection">
                    ${article.commentaires && article.commentaires.length > 0 ? 
                        article.commentaires.map(c => `
                            <div class="comment-item">
                                <div class="comment-author">${escapeHtml(c.author)}</div>
                                <div class="comment-date">${c.date}</div>
                                <p>${escapeHtml(c.message)}</p>
                            </div>
                        `).join('') : 
                        '<p>Aucun témoignage.</p>'
                    }
                </div>
                <div class="add-comment">
                    <textarea id="newComment" rows="3" placeholder="Laissez un témoignage..."></textarea>
                    <button class="btn-secondary" onclick="addComment(${article.id})">Publier</button>
                </div>
            </div>
            
            <!-- BLOC 4 : REMERCIEMENTS -->
            <div class="detail-block">
                <h2>🙏 Remerciements</h2>
                <div id="thanksList"></div>
                
                ${isAuthor ? `
                    <div style="margin-top: 1.5rem; background: #f9f9f9; padding: 1rem; border-radius: 10px;">
                        <h3>💖 Ajouter un remerciement</h3>
                        <input type="text" id="thanksTo" placeholder="À qui ? (ex: Jean, à tous...)" style="width: 100%; padding: 0.5rem; margin-bottom: 0.5rem; border: 1px solid #ddd; border-radius: 5px;">
                        <textarea id="thanksMessage" rows="3" placeholder="Votre message de remerciement..." style="width: 100%; padding: 0.5rem; border: 1px solid #ddd; border-radius: 5px;"></textarea>
                        <button class="btn-secondary" onclick="addThanks(${article.id})" style="background: #f7931a;">✨ Envoyer mon remerciement</button>
                    </div>
                ` : '<p style="color: #999; margin-top: 1rem;">Seul l\'auteur peut ajouter des remerciements.</p>'}
            </div>
        </div>
    `;
    
    // Afficher les remerciements existants
    displayThanks(article);
}

function displayThanks(article) {
    const thanksContainer = document.getElementById('thanksList');
    if (!thanksContainer) return;
    
    if (!article.thanks || article.thanks.length === 0) {
        thanksContainer.innerHTML = '<p style="color: #999;">Aucun remerciement pour le moment.</p>';
        return;
    }
    
    thanksContainer.innerHTML = article.thanks.map(t => `
        <div style="background: #f0f7ff; padding: 1rem; border-radius: 10px; margin-bottom: 0.8rem; border-left: 3px solid #f7931a;">
            <strong>🎉 ${escapeHtml(t.from)}</strong> a remercié <strong>${escapeHtml(t.to)}</strong>
            <div style="font-size: 0.8rem; color: #888;">${t.date}</div>
            <p style="margin-top: 0.5rem;">"${escapeHtml(t.message)}"</p>
        </div>
    `).join('');
}

// ========== AJOUTER COMMENTAIRE ==========

function addComment(articleId) {
    const textarea = document.getElementById('newComment');
    const message = textarea.value.trim();
    
    if (!message) {
        alert('Veuillez écrire un message');
        return;
    }
    
    const user = getCurrentUser();
    if (!user) {
        alert('Connectez-vous pour commenter');
        return;
    }
    
    const article = articles.find(a => a.id === articleId);
    if (!article) return;
    
    if (!article.commentaires) article.commentaires = [];
    
    article.commentaires.push({
        id: Date.now(),
        author: user.name,
        message: message,
        date: new Date().toISOString().split('T')[0]
    });
    
    saveArticles();
    displayArticleDetail();
}

// ========== AJOUTER REMERCIEMENT (VERSION CORRIGÉE) ==========

function addThanks(articleId) {
    console.log("=== addThanks appelée ===");
    console.log("articleId reçu:", articleId);
    
    // Convertir l'ID en nombre
    const idAsNumber = parseInt(articleId);
    console.log("ID converti:", idAsNumber);
    
    // Récupérer l'article
    const article = articles.find(a => a.id === idAsNumber);
    
    if (!article) {
        console.error("Article non trouvé !");
        alert("Erreur : article non trouvé.");
        return;
    }
    
    console.log("Article trouvé:", article.titre);
    
    // Vérifier l'utilisateur
    const currentUser = getCurrentUser();
    
    if (!currentUser) {
        alert("Vous devez être connecté");
        return;
    }
    
    if (currentUser.id !== article.userId) {
        alert("Seul l'auteur peut ajouter des remerciements");
        return;
    }
    
    // Récupérer les valeurs
    const thanksTo = document.getElementById('thanksTo')?.value.trim() || "à tous";
    const thanksMessage = document.getElementById('thanksMessage')?.value.trim();
    
    console.log("thanksTo:", thanksTo);
    console.log("thanksMessage:", thanksMessage);
    
    if (!thanksMessage || thanksMessage === "") {
        alert("Veuillez écrire un message");
        return;
    }
    
    // Créer le remerciement
    if (!article.thanks) article.thanks = [];
    
    const newThanks = {
        id: Date.now(),
        to: thanksTo,
        message: thanksMessage,
        from: currentUser.name,
        date: new Date().toISOString().split('T')[0]
    };
    
    article.thanks.push(newThanks);
    saveArticles();
    
    // Vider les champs
    const thanksToInput = document.getElementById('thanksTo');
    const thanksMessageInput = document.getElementById('thanksMessage');
    if (thanksToInput) thanksToInput.value = "";
    if (thanksMessageInput) thanksMessageInput.value = "";
    
    // Rafraîchir l'affichage
    displayArticleDetail();
    
    alert("✅ Remerciement ajouté !");
}

// ========== UTILITAIRES ==========

function copyBTCAddress(address) {
    navigator.clipboard.writeText(address);
    alert('Adresse Bitcoin copiée !');
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// ========== CRÉATION D'ARTICLE ==========

function setupCreateArticle() {
    const form = document.getElementById('createArticleForm');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const user = getCurrentUser();
        if (!user) {
            alert('Connectez-vous d\'abord');
            window.location.href = 'login.html';
            return;
        }
        
        const newArticle = {
            id: Date.now(),
            userId: user.id,
            authorName: user.name,
            titre: document.getElementById('titre').value,
            categorie: document.getElementById('categorie').value,
            descriptionCourte: document.getElementById('descriptionCourte').value,
            blocIdentite: document.getElementById('blocIdentite').value,
            blocCas: document.getElementById('blocCas').value,
            adresseBTC: document.getElementById('adresseBTC').value,
            commentaires: [],
            thanks: [],
            dateCreation: new Date().toISOString().split('T')[0]
        };
        
        articles.unshift(newArticle);
        saveArticles();
        
        alert('Article publié !');
        window.location.href = 'index.html';
    });
}

// ========== FILTRES ==========

function setupFilters() {
    const buttons = document.querySelectorAll('.filter-btn');
    if (!buttons.length) return;
    
    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            displayArticles(btn.dataset.filter);
        });
    });
}

// ========== AUTH ==========

function setupLogin() {
    const form = document.getElementById('loginForm');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            localStorage.setItem('currentUser', JSON.stringify(user));
            window.location.href = 'index.html';
        } else {
            alert('Email ou mot de passe incorrect');
        }
    });
}

function setupRegister() {
    const form = document.getElementById('registerForm');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('fullname').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const confirm = document.getElementById('confirmPassword').value;
        
        if (password !== confirm) {
            alert('Les mots de passe ne correspondent pas');
            return;
        }
        
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        
        if (users.find(u => u.email === email)) {
            alert('Email déjà utilisé');
            return;
        }
        
        const newUser = { id: Date.now(), name, email, password };
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('currentUser', JSON.stringify(newUser));
        
        alert('Inscription réussie !');
        window.location.href = 'index.html';
    });
}

// ========== INITIALISATION ==========

function updateUserDisplay() {
    const user = getCurrentUser();
    const displaySpan = document.getElementById('userNameDisplay');
    if (displaySpan && user) {
        displaySpan.textContent = `👤 ${user.name}`;
    }
}

function init() {
    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([
            { id: 1, name: "Marie Uwimana", email: "marie@test.com", password: "123456" },
            { id: 2, name: "Claude Ndayishimiye", email: "claude@test.com", password: "123456" }
        ]));
    }
    
    loadArticlesFromStorage();
    requireAuth();
    updateUserDisplay();
    displayArticles();
    setupFilters();
    setupLogin();
    setupRegister();
    setupCreateArticle();
    
    if (window.location.pathname.includes('article.html')) {
        displayArticleDetail();
    }
    
    const logoutBtns = document.querySelectorAll('#logoutBtn, #logoutBtn2, #logoutBtn3');
    logoutBtns.forEach(btn => {
        if (btn) btn.addEventListener('click', logout);
    });
}

// Démarrer l'application
init();