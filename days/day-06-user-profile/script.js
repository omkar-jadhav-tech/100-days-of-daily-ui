document.addEventListener('DOMContentLoaded', () => {
    // Tab Switching
    const segments = document.querySelectorAll('.segment');
    const indicator = document.querySelector('.segment-indicator');
    const sections = document.querySelectorAll('[data-section]');

    function switchTab(targetTab) {
        segments.forEach((seg, index) => {
            if (seg.dataset.tab === targetTab) {
                seg.classList.add('active');
                indicator.style.transform = `translateX(${index * 100}%)`;
            } else {
                seg.classList.remove('active');
            }
        });

        sections.forEach(section => {
            if (section.dataset.section === targetTab || (targetTab === 'overview' && section.dataset.section === 'overview')) {
                section.classList.add('active-section');
                section.classList.remove('hidden');
            } else {
                section.classList.remove('active-section');
                section.classList.add('hidden');
            }
        });
    }

    segments.forEach(segment => {
        segment.addEventListener('click', () => {
            switchTab(segment.dataset.tab);
        });
    });

    // Initialize first tab
    switchTab('overview');

    // 3D Pass Card Tilt
    const passCard = document.getElementById('profilePass');
    const passContainer = passCard.parentElement;

    passContainer.addEventListener('mousemove', (e) => {
        if (passCard.classList.contains('flipped')) return;

        const rect = passContainer.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = (y - centerY) / 10;
        const rotateY = (centerX - x) / 10;

        passCard.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        
        // Shimmer effect follow
        const shimmer = passCard.querySelector('.pass-shimmer');
        const moveX = (x / rect.width) * 200 - 100;
        shimmer.style.left = `${moveX}%`;
    });

    passContainer.addEventListener('mouseleave', () => {
        if (!passCard.classList.contains('flipped')) {
            passCard.style.transform = 'rotateX(0) rotateY(0)';
        }
    });

    // Flip Card
    passCard.addEventListener('click', () => {
        passCard.classList.toggle('flipped');
        if (passCard.classList.contains('flipped')) {
            passCard.style.transform = 'rotateY(180deg)';
        } else {
            passCard.style.transform = 'rotateY(0)';
        }
    });

    // Follow Toggle
    const followBtn = document.getElementById('followToggle');
    const followerCount = document.getElementById('followerCount');
    let isFollowing = false;
    let count = 14.2;

    followBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        isFollowing = !isFollowing;
        if (isFollowing) {
            followBtn.textContent = 'Following';
            followBtn.classList.replace('btn-secondary', 'btn-primary');
            count += 0.1;
            showToast('You are now following @meeranair');
        } else {
            followBtn.textContent = 'Follow';
            followBtn.classList.replace('btn-primary', 'btn-secondary');
            count -= 0.1;
        }
        followerCount.textContent = `${count.toFixed(1)}K`;
    });

    // Message Modal
    const msgBtn = document.querySelector('.msg-btn');
    const msgModal = document.getElementById('msgModal');
    const closeBtn = document.querySelector('.close-btn');
    const msgForm = document.getElementById('msgForm');
    const successState = document.querySelector('.success-state');

    msgBtn.addEventListener('click', () => {
        msgModal.classList.add('active');
        msgForm.classList.remove('hidden');
        successState.classList.add('hidden');
    });

    function closeModal() {
        msgModal.classList.remove('active');
    }

    closeBtn.addEventListener('click', closeModal);
    msgModal.addEventListener('click', (e) => {
        if (e.target === msgModal) closeModal();
    });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });

    msgForm.addEventListener('submit', (e) => {
        e.preventDefault();
        msgForm.classList.add('hidden');
        successState.classList.remove('hidden');
        setTimeout(() => {
            closeModal();
        }, 2000);
    });

    // Toast Notifications
    function showToast(message) {
        const toastContainer = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 500);
        }, 3000);
    }

    // Share & Copy Email
    const shareBtn = document.querySelector('.share-btn');
    const copyEmailBtn = document.getElementById('copyEmail');

    shareBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(window.location.href);
        showToast('Profile link copied to clipboard');
    });

    copyEmailBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        navigator.clipboard.writeText('meera@meeranair.design');
        showToast('Email address copied');
    });
});
