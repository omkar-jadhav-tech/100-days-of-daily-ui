document.addEventListener('DOMContentLoaded', () => {
    const PROFILE_URL = 'https://github.com/omkar-jadhav-tech';

    // Tab Switching
    const segments = document.querySelectorAll('.segment');
    const indicator = document.querySelector('.segment-indicator');
    const sections = document.querySelectorAll('[data-section]');

    function switchTab(targetTab) {
        segments.forEach((seg, index) => {
            const isSelected = seg.dataset.tab === targetTab;
            seg.classList.toggle('active', isSelected);
            seg.setAttribute('aria-selected', isSelected ? 'true' : 'false');
            if (isSelected && indicator) {
                indicator.style.transform = `translateX(${index * 100}%)`;
            }
        });

        sections.forEach(section => {
            if (section.dataset.section === targetTab) {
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

    switchTab('overview');

    // 3D Pass Card Tilt & Flip
    const passCard = document.getElementById('profilePass');
    const passContainer = passCard ? passCard.parentElement : null;

    if (passCard && passContainer) {
        passContainer.addEventListener('mousemove', (e) => {
            if (passCard.classList.contains('flipped')) return;

            const rect = passContainer.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = (y - centerY) / 14;
            const rotateY = (centerX - x) / 14;

            passCard.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

            const shimmer = passCard.querySelector('.pass-shimmer');
            if (shimmer) {
                const moveX = (x / rect.width) * 200 - 100;
                shimmer.style.left = `${moveX}%`;
            }
        });

        passContainer.addEventListener('mouseleave', () => {
            if (!passCard.classList.contains('flipped')) {
                passCard.style.transform = 'rotateX(0) rotateY(0)';
            }
        });

        function toggleFlip() {
            passCard.classList.toggle('flipped');
            passCard.style.transform = passCard.classList.contains('flipped')
                ? 'rotateY(180deg)'
                : 'rotateY(0)';
        }

        passCard.addEventListener('click', toggleFlip);
        passCard.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleFlip();
            }
        });
    }

    // Follow Toggle
    const followBtn = document.getElementById('followToggle');
    const followerCount = document.getElementById('followerCount');
    let isFollowing = false;
    let count = 10.5;

    if (followBtn && followerCount) {
        followBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            isFollowing = !isFollowing;
            if (isFollowing) {
                followBtn.textContent = 'Following';
                followBtn.classList.replace('btn-secondary', 'btn-primary');
                count += 0.1;
                showToast('You are now following @omkar-jadhav-tech');
            } else {
                followBtn.textContent = 'Follow';
                followBtn.classList.replace('btn-primary', 'btn-secondary');
                count -= 0.1;
            }
            followerCount.textContent = `${count.toFixed(1)}K`;
        });
    }

    // Message Modal
    const msgBtn = document.querySelector('.msg-btn');
    const msgModal = document.getElementById('msgModal');
    const closeBtn = document.querySelector('.close-btn');
    const msgForm = document.getElementById('msgForm');
    const successState = document.querySelector('.success-state');

    function closeModal() {
        if (msgModal) msgModal.classList.remove('active');
    }

    if (msgBtn && msgModal && msgForm && successState) {
        msgBtn.addEventListener('click', () => {
            msgModal.classList.add('active');
            msgForm.classList.remove('hidden');
            successState.classList.add('hidden');
        });

        if (closeBtn) closeBtn.addEventListener('click', closeModal);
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
                msgForm.reset();
            }, 2000);
        });
    }

    // Toast Notifications
    function showToast(message) {
        const toastContainer = document.getElementById('toastContainer');
        if (!toastContainer) return;
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 400);
        }, 2800);
    }

    // Copy helper
    function copyText(text, toastMessage) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => {
                showToast(toastMessage);
            }).catch(() => {
                showToast(toastMessage);
            });
        } else {
            showToast(toastMessage);
        }
    }

    // Share & Copy Profile Link
    const shareBtn = document.getElementById('shareProfileBtn');
    const copyProfileLinkBtn = document.getElementById('copyProfileLink');

    if (shareBtn) {
        shareBtn.addEventListener('click', () => {
            copyText(window.location.href || PROFILE_URL, 'Profile link copied');
        });
    }

    if (copyProfileLinkBtn) {
        copyProfileLinkBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            copyText(PROFILE_URL, 'Profile link copied');
        });
    }
});
