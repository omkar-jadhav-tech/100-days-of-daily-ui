// Spotlight Search
const searchInput = document.getElementById('search-input');
const modules = document.querySelectorAll('.module');
const clearBtn = document.getElementById('clear-search');

searchInput.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    clearBtn.style.display = term ? 'block' : 'none';
    modules.forEach(mod => {
        const title = mod.querySelector('h2').textContent.toLowerCase();
        mod.style.display = title.includes(term) ? '' : 'none';
    });
});

clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    clearBtn.style.display = 'none';
    modules.forEach(mod => mod.style.display = '');
});

// Titanium Card Flip
const titaniumCard = document.getElementById('titanium-card');
titaniumCard.addEventListener('click', () => {
    titaniumCard.classList.toggle('flipped');
});

// Save bar logic
const unsavedBar = document.getElementById('unsaved-bar');
document.querySelectorAll('input, select').forEach(el => {
    el.addEventListener('change', () => {
        unsavedBar.classList.remove('hidden');
    });
});

document.getElementById('save-btn').addEventListener('click', () => {
    unsavedBar.classList.add('hidden');
    alert('Settings saved');
});
