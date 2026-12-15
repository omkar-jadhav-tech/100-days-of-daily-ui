// Spotlight Search
const searchInput = document.getElementById('search-input');
const modules = document.querySelectorAll('.module');

searchInput.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    modules.forEach(mod => {
        const title = mod.querySelector('h2').textContent.toLowerCase();
        mod.style.display = title.includes(term) ? '' : 'none';
    });
});

// Titanium Card Flip
const titaniumCard = document.getElementById('titanium-card');
titaniumCard.addEventListener('click', () => {
    titaniumCard.classList.toggle('flipped');
});

// Save bar logic (simplified)
const unsavedBar = document.getElementById('unsaved-bar');
document.querySelectorAll('input, select').forEach(el => {
    el.addEventListener('change', () => {
        unsavedBar.classList.remove('hidden');
    });
});

document.getElementById('save-btn').addEventListener('click', () => {
    // Logic to save to localStorage
    unsavedBar.classList.add('hidden');
    alert('Preferences saved');
});
