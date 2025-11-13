document.addEventListener('DOMContentLoaded', function () {

    const menuToggle = document.querySelector('.menu-toggle-btn');
    const mainNav = document.querySelector('.main-nav ul');
    const backToTopBtn = document.getElementById('backToTop');
    const themeToggle = document.getElementById('themeToggle');
    const themeEmoji = document.getElementById('themeEmoji');
    const htmlEl = document.documentElement;
    const THEME_KEY = 'bejet_theme_preference';

    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', function () {
            mainNav.classList.toggle('is-open');

            const span = menuToggle.querySelector('span');
            if (span) span.textContent = mainNav.classList.contains('is-open') ? '✕' : '\u2630';
        });
    }

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    function applyTheme(isDark) {
        if (isDark) {
            htmlEl.classList.add('dark');
            if (themeEmoji) themeEmoji.textContent = '☀️'; 
            localStorage.setItem(THEME_KEY, 'dark');
        } else {
            htmlEl.classList.remove('dark');
            if (themeEmoji) themeEmoji.textContent = '🌙';
            localStorage.setItem(THEME_KEY, 'light');
        }
    }

    (function initTheme() {
        const saved = localStorage.getItem(THEME_KEY);
        if (saved === 'dark' || saved === 'light') {
            applyTheme(saved === 'dark');
            return;
        }
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        applyTheme(prefersDark);
    })();

    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            const isDark = htmlEl.classList.contains('dark');
            applyTheme(!isDark);

            // Simple button animation
            themeToggle.animate(
                [
                    { transform: 'scale(1)' },
                    { transform: 'scale(1.08)' },
                    { transform: 'scale(1)' }
                ],
                { duration: 220 }
            );
        });
    }

    const counters = document.querySelectorAll('.stat-number');

    const observerOptions = {
        threshold: 0.5,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const targetAttr = counter.getAttribute('data-target');
                const target = targetAttr ? +targetAttr : +counter.textContent.replace(/\D/g, '') || 0;
                animateCounter(counter, target, 1500);
                observer.unobserve(counter);
            }
        });
    }, observerOptions);

    counters.forEach(counter => observer.observe(counter));

    function animateCounter(el, target, duration) {
        const start = 0;
        const startTime = performance.now();
        const isLarge = target >= 1000;

        function frame(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
            const current = Math.floor(eased * (target - start) + start);
            el.textContent = isLarge ? formatNumberShort(current) : current;
            if (progress < 1) requestAnimationFrame(frame);
            else el.textContent = isLarge ? formatNumberShort(target) : target;
        }
        requestAnimationFrame(frame);
    }

    function formatNumberShort(n) {
        if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
        if (n >= 1000) return Math.round(n / 1000) + 'k';
        return n.toString();
    }

    const buyButtons = document.querySelectorAll(".btn");

    buyButtons.forEach(button => {
        button.addEventListener("click", () => {
            const plan = button.getAttribute("data-plan");
            const price = button.getAttribute("data-price");

          
            alert(`🎉 You selected the ${plan} Plan for $${price}/month!\nRedirecting to payment...`);

           
            setTimeout(() => {
                             window.location.href = `payment.html?plan=${encodeURIComponent(plan)}&price=$${encodeURIComponent(price)}`;
}, 1500);

        });
    });

});
