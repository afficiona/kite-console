// Header component with user data from MCP
const ZerodhaHeader = {
    userData: null,

    async init() {
        // In a real implementation, you would fetch this from your backend
        // For now, we'll use hardcoded data from the profile
        this.userData = {
            user_id: "ZK0659",
            user_name: "Aman Krishnakant Pandey",
            user_shortname: "Aman",
            avatar_url: "https://s3.ap-south-1.amazonaws.com/zerodha-kite-blobs/avatars/pdXOf4WVlDtlprHfgaErraQvbov3CZ3E.png"
        };
        this.render();
    },

    render() {
        const headerHTML = `
            <header class="zerodha-header">
                <div class="header-main">
                    <div class="header-left">
                        <a href="/" class="header-logo">console</a>
                        <nav class="header-nav">
                            <a href="/" class="header-nav-link">Dashboard</a>
                            <a href="#" class="header-nav-link">Portfolio</a>
                            <a href="pnl.html" class="header-nav-link">Reports</a>
                            <a href="#" class="header-nav-link">Funds</a>
                            <a href="profile.html" class="header-nav-link">Account</a>
                        </nav>
                        <button class="mobile-menu-btn">☰</button>
                    </div>
                    <div class="header-right">
                        <div class="header-user">
                            <img src="${this.userData.avatar_url}" alt="User Avatar" class="header-user-avatar">
                            <div class="header-user-id">${this.userData.user_id}</div>
                        </div>
                    </div>
                </div>
            </header>
        `;

        // Insert header at the beginning of body
        document.body.insertAdjacentHTML('afterbegin', headerHTML);

        // Set active nav link based on current page
        this.setActiveNav();
    },

    setActiveNav() {
        const currentPath = window.location.pathname;
        const navLinks = document.querySelectorAll('.header-nav-link');
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            const href = link.getAttribute('href');
            
            if (href === currentPath || 
                (currentPath.includes('pnl') && href.includes('pnl')) ||
                (currentPath.includes('profile') && href.includes('profile')) ||
                (currentPath === '/' && href === '/')) {
                link.classList.add('active');
            }
        });
    },

    renderSubNav(links) {
        const subNavHTML = `
            <div class="zerodha-subnav">
                <div class="subnav-content">
                    ${links.map(link => `
                        <a href="${link.href}" class="subnav-link ${link.active ? 'active' : ''}">
                            ${link.label}
                        </a>
                    `).join('')}
                </div>
            </div>
        `;

        // Insert subnav after main header
        document.querySelector('.zerodha-header').insertAdjacentHTML('afterend', subNavHTML);
    }
};

// Auto-initialize on DOM load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => ZerodhaHeader.init());
} else {
    ZerodhaHeader.init();
}
