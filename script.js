class ThemeManager {
    constructor() {
        this.themeToggle = document.getElementById('themeToggle');
        this.prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');
        this.init();
    }

    init() {
        this.applyTheme();

        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        this.prefersDarkScheme.addListener((e) => this.handleSystemThemeChange(e));

        this.updateToggleButton();
    }

    applyTheme() {
        const savedTheme = localStorage.getItem('theme');
        const shouldApplyDark = savedTheme === 'dark' || 
            (!savedTheme && this.prefersDarkScheme.matches);

        if (shouldApplyDark) {
            document.body.classList.add('dark-theme');
        } else {
            document.body.classList.remove('dark-theme');
        }
    }

    toggleTheme() {
        const isDarkMode = document.body.classList.toggle('dark-theme');
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
        this.updateToggleButton();
    }

    handleSystemThemeChange(e) {
        if (!localStorage.getItem('theme')) {
            document.body.classList.toggle('dark-theme', e.matches);
            this.updateToggleButton();
        }
    }

    updateToggleButton() {
        const isDark = document.body.classList.contains('dark-theme');
        this.themeToggle.innerHTML = isDark ? 
            '<i class="fas fa-moon"></i>' : 
            '<i class="fas fa-sun"></i>';
        
        this.themeToggle.classList.add('theme-toggle-transition');
        setTimeout(() => {
            this.themeToggle.classList.remove('theme-toggle-transition');
        }, 300);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new ThemeManager();
});

document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        document.querySelector('.search-input').focus();
    }
});

document.addEventListener('DOMContentLoaded', function() {
    const frequencyBtns = document.querySelectorAll('.frequency-btn');
    const amountBtns = document.querySelectorAll('.amount-btn');
    const customAmountInput = document.querySelector('.custom-amount-input');
    frequencyBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            frequencyBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    amountBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            amountBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            customAmountInput.value = '';
        });
    });

    customAmountInput.addEventListener('focus', () => {
        amountBtns.forEach(btn => btn.classList.remove('active'));
    });

    customAmountInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/[^0-9.]/g, '');
        if (value.split('.').length > 2) value = value.replace(/\.+$/, '');
        e.target.value = value;
    });
});

document.addEventListener('DOMContentLoaded', () => {
    const menuToggle = document.getElementById('menuToggle');
    const mainMenu = document.querySelector('.main-menu');

    if (menuToggle && mainMenu) {
        menuToggle.addEventListener('click', () => {
            mainMenu.classList.toggle('active');
            menuToggle.innerHTML = mainMenu.classList.contains('active') ?
                '<i class="fas fa-times"></i>' :
                '<i class="fas fa-bars"></i>';
        });
    }
});
