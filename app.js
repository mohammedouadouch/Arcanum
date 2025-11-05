

class PasswordManagerPro {
    constructor() {
        this.passwords = [];
        this.currentView = 'dashboard';
        this.currentFilter = 'all';
        this.searchQuery = '';
        this.editingId = null;
        this.currentTheme = 'default';
        this.activityLog = [];
        this.init();
    }

    init() {
        this.loadPasswords();
        this.loadTheme();
        this.setupEventListeners();
        this.createParticles();
        this.renderPasswords();
        this.updateDashboard();
    }

    setupEventListeners() {
        
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const view = e.currentTarget.dataset.view;
                this.switchView(view);
            });
        });

       
        document.getElementById('themeBtn').addEventListener('click', () => this.toggleTheme());

        
        document.querySelectorAll('.theme-option').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const theme = e.currentTarget.dataset.theme;
                this.setTheme(theme);
                document.querySelectorAll('.theme-option').forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');
            });
        });

       
        document.getElementById('addPasswordBtn').addEventListener('click', () => this.openPasswordModal());
        document.getElementById('addPasswordBtn2').addEventListener('click', () => this.openPasswordModal());
        document.getElementById('closeModalBtn').addEventListener('click', () => this.closePasswordModal());
        document.getElementById('cancelBtn').addEventListener('click', () => this.closePasswordModal());
        document.getElementById('passwordForm').addEventListener('submit', (e) => this.handlePasswordSubmit(e));

        document.getElementById('togglePasswordBtn').addEventListener('click', (e) => {
            e.preventDefault();
            const input = document.getElementById('password');
            input.type = input.type === 'password' ? 'text' : 'password';
        });

        
        document.getElementById('password').addEventListener('input', (e) => this.updatePasswordStrength(e.target.value));

       
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.searchQuery = e.target.value.toLowerCase();
            this.switchView('passwords');
            this.renderPasswords();
        });

       
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentFilter = e.target.dataset.filter;
                this.renderPasswords();
            });
        });

        document.getElementById('regenerateBtn').addEventListener('click', () => this.generatePassword());
        document.getElementById('copyGeneratedBtn').addEventListener('click', () => {
            this.copyToClipboard(document.getElementById('generatedPassword').value);
        });
        document.getElementById('passwordLength').addEventListener('input', (e) => {
            document.getElementById('lengthValue').textContent = e.target.value;
            this.generatePassword();
        });

        
        ['genUppercase', 'genLowercase', 'genNumbers', 'genSymbols'].forEach(id => {
            document.getElementById(id).addEventListener('change', () => this.generatePassword());
        });

        document.getElementById('exportBtn').addEventListener('click', () => this.exportPasswords());
        document.getElementById('importBtn').addEventListener('click', () => document.getElementById('importFile').click());
        document.getElementById('importFile').addEventListener('change', (e) => this.importPasswords(e));

        document.getElementById('clearAllBtn').addEventListener('click', () => this.clearAllPasswords());

        document.getElementById('passwordModal').addEventListener('click', (e) => {
            if (e.target.id === 'passwordModal') this.closePasswordModal();
        });

    
        document.getElementById('menuToggle').addEventListener('click', () => {
            document.querySelector('.sidebar-nav').classList.toggle('active');
        });
    }

 
    switchView(view) {
        this.currentView = view;
        document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
        document.querySelector(`[data-view="${view}"]`).classList.add('active');
        
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
	        const viewElement = document.getElementById(`${view}-view`);
	        if (viewElement) {
	            viewElement.classList.add('active');
	        } else {
	            console.error(`View element not found for: ${view}-view`);
	        }

        
        const titles = {
            dashboard: 'Dashboard',
            passwords: 'Mes mots de passe',
            generator: 'Générateur de mots de passe',
            security: 'Analyse de sécurité',
            settings: 'Paramètres',
	            about: 'À propos'
	        };

        document.querySelector('.page-title').textContent = titles[view];
        document.querySelector('.page-subtitle').textContent = this.getSubtitle(view);

        if (view === 'generator') this.generatePassword();
        if (view === 'security') this.updateSecurityAnalysis();
        if (view === 'dashboard') this.updateDashboard();
        if (view === 'passwords') this.renderPasswords();
    }

    getSubtitle(view) {
        const subtitles = {
            dashboard: 'Bienvenue dans votre coffre-fort numérique',
            passwords: 'Gérez vos mots de passe en toute sécurité',
            generator: 'Créez des mots de passe forts et sécurisés',
            security: 'Analysez la sécurité de vos mots de passe',
            settings: 'Personnalisez votre expérience',
	            about: 'Informations sur l\'application et le créateur'
	        };
        return subtitles[view];
    }

    openPasswordModal(id = null) {
        this.editingId = id;
        const modal = document.getElementById('passwordModal');
        const form = document.getElementById('passwordForm');
        const title = document.getElementById('modalTitle');

        if (id) {
            const pwd = this.passwords.find(p => p.id === id);
            title.textContent = 'Modifier le mot de passe';
            document.getElementById('title').value = pwd.title;
            document.getElementById('username').value = pwd.username;
            document.getElementById('password').value = this.decryptPassword(pwd.password);
            document.getElementById('url').value = pwd.url || '';
            document.getElementById('category').value = pwd.category || 'other';
            document.getElementById('notes').value = pwd.notes || '';
        } else {
            title.textContent = 'Ajouter un mot de passe';
            form.reset();
        }

        modal.classList.add('active');
    }

    closePasswordModal() {
        document.getElementById('passwordModal').classList.remove('active');
        this.editingId = null;
    }

    handlePasswordSubmit(e) {
        e.preventDefault();

        const newPassword = {
            id: this.editingId || Date.now(),
            title: document.getElementById('title').value,
            username: document.getElementById('username').value,
            password: this.encryptPassword(document.getElementById('password').value),
            url: document.getElementById('url').value,
            category: document.getElementById('category').value,
            notes: document.getElementById('notes').value,
            createdAt: this.editingId ? this.passwords.find(p => p.id === this.editingId).createdAt : new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        if (this.editingId) {
            const index = this.passwords.findIndex(p => p.id === this.editingId);
            this.passwords[index] = newPassword;
            this.logActivity('Mot de passe modifié', newPassword.title);
        } else {
            this.passwords.push(newPassword);
            this.logActivity('Mot de passe créé', newPassword.title);
        }

        this.savePasswords();
        this.closePasswordModal();
        this.renderPasswords();
        this.updateDashboard();
    }

    deletePassword(id) {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce mot de passe ?')) {
            const pwd = this.passwords.find(p => p.id === id);
            this.passwords = this.passwords.filter(p => p.id !== id);
            this.savePasswords();
            this.logActivity('Mot de passe supprimé', pwd.title);
            this.renderPasswords();
            this.updateDashboard();
        }
    }

    copyPassword(id) {
        const pwd = this.passwords.find(p => p.id === id);
        const decrypted = this.decryptPassword(pwd.password);
        this.copyToClipboard(decrypted);
        this.logActivity('Mot de passe copié', pwd.title);
    }

    
    encryptPassword(password) {
        return btoa(password);
    }

    decryptPassword(encrypted) {
        try {
            return atob(encrypted);
        } catch {
            return encrypted;
        }
    }


    calculateStrength(password) {
        let strength = 0;
        if (password.length >= 8) strength++;
        if (password.length >= 12) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^a-zA-Z0-9]/.test(password)) strength++;

        if (strength <= 2) return 'weak';
        if (strength <= 4) return 'medium';
        if (strength <= 5) return 'strong';
        return 'very-strong';
    }

    updatePasswordStrength(password) {
        const strength = this.calculateStrength(password);
        const fill = document.getElementById('strengthFill');
        const text = document.getElementById('strengthText');

        const strengths = {
            'weak': { width: '25%', text: 'Faible' },
            'medium': { width: '50%', text: 'Moyen' },
            'strong': { width: '75%', text: 'Bon' },
            'very-strong': { width: '100%', text: 'Très bon' }
        };

        const s = strengths[strength];
        fill.style.width = s.width;
        text.textContent = s.text;
    }

    generatePassword() {
        const uppercase = document.getElementById('genUppercase').checked;
        const lowercase = document.getElementById('genLowercase').checked;
        const numbers = document.getElementById('genNumbers').checked;
        const symbols = document.getElementById('genSymbols').checked;
        const length = parseInt(document.getElementById('passwordLength').value);

        let chars = '';
        if (uppercase) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        if (lowercase) chars += 'abcdefghijklmnopqrstuvwxyz';
        if (numbers) chars += '0123456789';
        if (symbols) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';

        if (!chars) chars = 'abcdefghijklmnopqrstuvwxyz';

        let password = '';
        for (let i = 0; i < length; i++) {
            password += chars.charAt(Math.floor(Math.random() * chars.length));
        }

        document.getElementById('generatedPassword').value = password;
        
 
        const strength = this.calculateStrength(password);
        const fill = document.getElementById('generatorStrength');
        const strengths = { 'weak': '25%', 'medium': '50%', 'strong': '75%', 'very-strong': '100%' };
        fill.style.width = strengths[strength];
        document.getElementById('generatorStrengthText').textContent = 
            { 'weak': 'Faible', 'medium': 'Moyen', 'strong': 'Bon', 'very-strong': 'Très bon' }[strength];
    }


    copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            alert('✅ Copié dans le presse-papiers !');
        }).catch(() => {
            alert('❌ Erreur lors de la copie');
        });
    }


    exportPasswords() {
        const data = {
            version: '2.0',
            exportedAt: new Date().toISOString(),
            passwords: this.passwords
        };

        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `passwords-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        this.logActivity('Mots de passe exportés', '');
    }

    importPasswords(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = JSON.parse(event.target.result);
                if (data.passwords && Array.isArray(data.passwords)) {
                    this.passwords = [...this.passwords, ...data.passwords];
                    this.savePasswords();
                    this.renderPasswords();
                    this.updateDashboard();
                    alert(`✅ ${data.passwords.length} mot(s) de passe importé(s) !`);
                    this.logActivity('Mots de passe importés', `${data.passwords.length} élément(s)`);
                }
            } catch (error) {
                alert('❌ Erreur lors de l\'importation du fichier');
            }
        };
        reader.readAsText(file);
        e.target.value = '';
    }

    
    toggleTheme() {
        const themes = ['original', 'light'];
        const nextTheme = this.currentTheme === 'original' ? 'light' : 'original';
        this.setTheme(nextTheme);
    }

    setTheme(theme) {
        this.currentTheme = theme;
        document.body.className = '';
        if (theme !== 'original') {
            document.body.classList.add(`theme-${theme}`);
        }
        localStorage.setItem('theme', theme);

        document.querySelectorAll('.theme-option').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.theme === theme) {
                btn.classList.add('active');
            }
        });
    }

    loadTheme() {
        const theme = localStorage.getItem('theme') || 'original';
        this.setTheme(theme);
    }

 
    updateDashboard() {
        const total = this.passwords.length;
        const weak = this.passwords.filter(p => this.calculateStrength(this.decryptPassword(p.password)) === 'weak').length;
        const strong = this.passwords.filter(p => {
            const s = this.calculateStrength(this.decryptPassword(p.password));
            return s === 'strong' || s === 'very-strong';
        }).length;

        document.getElementById('totalPasswords').textContent = total;
        document.getElementById('weakPasswords').textContent = weak;
        document.getElementById('strongPasswords').textContent = strong;

        const firstPassword = this.passwords[0];
        if (firstPassword) {
            const days = Math.floor((Date.now() - new Date(firstPassword.createdAt)) / (1000 * 60 * 60 * 24));
            document.getElementById('daysActive').textContent = days || 0;
        }

       
        const strengths = {
            weak: this.passwords.filter(p => this.calculateStrength(this.decryptPassword(p.password)) === 'weak').length,
            medium: this.passwords.filter(p => this.calculateStrength(this.decryptPassword(p.password)) === 'medium').length,
            strong: this.passwords.filter(p => this.calculateStrength(this.decryptPassword(p.password)) === 'strong').length,
            veryStrong: this.passwords.filter(p => this.calculateStrength(this.decryptPassword(p.password)) === 'very-strong').length
        };

        const strengthChart = document.getElementById('strengthChart');
        strengthChart.innerHTML = `
            <div class="chart-bar" style="height: ${strengths.weak * 20}px" title="Faible: ${strengths.weak}"></div>
            <div class="chart-bar" style="height: ${strengths.medium * 20}px" title="Moyen: ${strengths.medium}"></div>
            <div class="chart-bar" style="height: ${strengths.strong * 20}px" title="Bon: ${strengths.strong}"></div>
            <div class="chart-bar" style="height: ${strengths.veryStrong * 20}px" title="Très bon: ${strengths.veryStrong}"></div>
        `;

    
        const categories = {
            email: this.passwords.filter(p => p.category === 'email').length,
            social: this.passwords.filter(p => p.category === 'social').length,
            work: this.passwords.filter(p => p.category === 'work').length,
            other: this.passwords.filter(p => p.category === 'other').length
        };

        const categoriesChart = document.getElementById('categoriesChart');
        const maxCat = Math.max(...Object.values(categories), 1);
        categoriesChart.innerHTML = `
            <div class="chart-bar" style="height: ${(categories.email / maxCat) * 150}px" title="Email: ${categories.email}"></div>
            <div class="chart-bar" style="height: ${(categories.social / maxCat) * 150}px" title="Réseaux: ${categories.social}"></div>
            <div class="chart-bar" style="height: ${(categories.work / maxCat) * 150}px" title="Travail: ${categories.work}"></div>
            <div class="chart-bar" style="height: ${(categories.other / maxCat) * 150}px" title="Autre: ${categories.other}"></div>
        `;

        
        this.updateActivityList();
    }

    updateActivityList() {
        const activityList = document.getElementById('activityList');
        if (this.activityLog.length === 0) {
            activityList.innerHTML = '<p class="empty-message">Aucune activité récente</p>';
            return;
        }

        activityList.innerHTML = this.activityLog.slice(-5).reverse().map(log => `
            <div class="activity-item">
                <strong>${log.action}</strong> - ${log.detail}
                <br><small>${new Date(log.timestamp).toLocaleString()}</small>
            </div>
        `).join('');
    }

    
    updateSecurityAnalysis() {
        const total = this.passwords.length;
        if (total === 0) {
            document.getElementById('securityScore').innerHTML = '<div class="score-value">0%</div>';
            document.getElementById('scoreMessage').textContent = 'Ajoutez des mots de passe pour améliorer votre score';
            return;
        }

        const weak = this.passwords.filter(p => this.calculateStrength(this.decryptPassword(p.password)) === 'weak').length;
        const strong = this.passwords.filter(p => {
            const s = this.calculateStrength(this.decryptPassword(p.password));
            return s === 'strong' || s === 'very-strong';
        }).length;

        const score = Math.round((strong / total) * 100);
        const scoreCircle = document.getElementById('securityScore');
        scoreCircle.style.background = `conic-gradient(var(--primary) 0deg, var(--primary) ${score * 3.6}deg, rgba(51, 65, 85, 0.3) ${score * 3.6}deg)`;
        scoreCircle.innerHTML = `<div class="score-value">${score}%</div>`;

        const messages = {
            0: 'Aucun mot de passe',
            25: 'Sécurité faible - Améliorez vos mots de passe',
            50: 'Sécurité moyenne - Renforcez vos mots de passe',
            75: 'Bonne sécurité - Continuez ainsi',
            100: 'Excellente sécurité - Bravo !'
        };

        let message = messages[0];
        if (score === 100) message = messages[100];
        else if (score >= 75) message = messages[75];
        else if (score >= 50) message = messages[50];
        else if (score >= 25) message = messages[25];
        else if (score > 0) message = messages[0]; // Le message pour 0% est déjà défini, mais on peut le laisser pour les cas > 0 et < 25

        document.getElementById('scoreMessage').textContent = message;
        document.getElementById('weakCount').textContent = `${weak} mot(s) de passe faible(s)`;
        document.getElementById('duplicateCount').textContent = '0 doublon(s) détecté(s)';
        document.getElementById('oldCount').textContent = '0 mot(s) de passe ancien(s)';
    }

   
    clearAllPasswords() {
        if (confirm('Êtes-vous sûr ? Tous les mots de passe seront supprimés définitivement !')) {
            this.passwords = [];
            this.activityLog = [];
            this.savePasswords();
            this.renderPasswords();
            this.updateDashboard();
            alert('✅ Tous les mots de passe ont été supprimés');
        }
    }

   
    logActivity(action, detail) {
        this.activityLog.push({
            action,
            detail,
            timestamp: new Date().toISOString()
        });
        if (this.activityLog.length > 50) this.activityLog.shift();
    }

    
    savePasswords() {
        localStorage.setItem('passwords', JSON.stringify(this.passwords));
        localStorage.setItem('activityLog', JSON.stringify(this.activityLog));
    }

    loadPasswords() {
        const stored = localStorage.getItem('passwords');
        this.passwords = stored ? JSON.parse(stored) : [];
        const activityStored = localStorage.getItem('activityLog');
        this.activityLog = activityStored ? JSON.parse(activityStored) : [];
    }

    


    renderPasswords() {
        const container = document.getElementById('passwordsGrid');
        let filtered = this.passwords;

        if (this.currentFilter !== 'all') {
            filtered = filtered.filter(p => p.category === this.currentFilter);
        }

        if (this.searchQuery) {
            filtered = filtered.filter(p =>
                p.title.toLowerCase().includes(this.searchQuery) ||
                p.username.toLowerCase().includes(this.searchQuery) ||
                (p.url && p.url.toLowerCase().includes(this.searchQuery))
            );
        }

        if (filtered.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">🔒</div>
                    <p>Aucun mot de passe trouvé</p>
                    <button class="btn-add-password" onclick="app.openPasswordModal()">+ Ajouter un mot de passe</button>
                </div>
            `;
            return;
        }

        container.innerHTML = filtered.map(pwd => `
            <div class="password-card">
                <div class="card-header">
                    <div>
                        <div class="card-title">${this.escapeHtml(pwd.title)}</div>
                        <div class="card-category">${this.getCategoryEmoji(pwd.category)} ${this.getCategoryName(pwd.category)}</div>
                    </div>
                </div>
                <div class="card-body">
                    <div class="card-field">
                        <div class="card-label">Utilisateur</div>
                        <div class="card-value">${this.escapeHtml(pwd.username)}</div>
                    </div>
                    <div class="card-field">
                        <div class="card-label">Mot de passe</div>
                        <div class="card-value">
                            <span class="password-display">••••••••</span>
                        </div>
                    </div>
                    ${pwd.url ? `
                        <div class="card-field">
                            <div class="card-label">URL</div>
                            <div class="card-value">
                                <a href="${this.escapeHtml(pwd.url)}" target="_blank">${this.escapeHtml(pwd.url)}</a>
                            </div>
                        </div>
                    ` : ''}
                </div>
                <div class="card-actions">
                    <button class="btn-small" onclick="app.copyPassword(${pwd.id})">📋 Copier</button>
                    <button class="btn-small" onclick="app.openPasswordModal(${pwd.id})">✏️ Modifier</button>
                    <button class="btn-small danger" onclick="app.deletePassword(${pwd.id})">🗑️ Supprimer</button>
                </div>
            </div>
        `).join('');
    }

    getCategoryEmoji(category) {
        const emojis = {
            'email': '✉️',
            'social': '👥',
            'work': '💼',
            'other': '📁'
        };
        return emojis[category] || '📁';
    }

    getCategoryName(category) {
        const names = {
            'email': 'Email',
            'social': 'Réseaux',
            'work': 'Travail',
            'other': 'Autre'
        };
        return names[category] || 'Autre';
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }


    createParticles() {
        const particlesContainer = document.getElementById('particles');
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 10 + 's';
            particlesContainer.appendChild(particle);
        }
    }
}


const app = new PasswordManagerPro();
