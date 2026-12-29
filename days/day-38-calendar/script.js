/**
 * Day 38: Calendar - Apple Style Frosted Scheduler
 * Vanilla JS Gregorian Engine
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- State & Constants ---
    const STORAGE_KEY = 'dailyui_day38_calendar';
    let currentDate = new Date();
    let selectedDate = new Date();
    let events = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
        { id: 1, title: 'Project Kickoff', date: '2026-12-29', time: '09:00', category: 'Work', location: 'Meeting Room A' },
        { id: 2, title: 'Gym Session', date: '2026-12-29', time: '18:30', category: 'Personal', location: 'Fit Park' }
    ];

    // --- DOM Elements ---
    const displayMonthYear = document.getElementById('display-month-year');
    const displayFullDate = document.getElementById('display-full-date');
    const miniCalendarGrid = document.getElementById('mini-calendar');
    const schedulerDateTitle = document.getElementById('scheduler-date-title');
    const eventsList = document.getElementById('events-list');
    const eventModal = document.getElementById('event-modal');
    const eventForm = document.getElementById('event-form');
    
    // Buttons
    const btnToday = document.getElementById('btn-today');
    const btnPrevMonth = document.getElementById('prev-month');
    const btnNextMonth = document.getElementById('next-month');
    const btnNewEventSidebar = document.getElementById('btn-new-event-sidebar');
    const btnCancel = document.getElementById('btn-cancel');
    const btnCloseModal = document.getElementById('close-modal');

    // --- Core Functions ---

    function saveEvents() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    }

    function formatDate(date) {
        return date.toISOString().split('T')[0];
    }

    function getMonthName(date) {
        return date.toLocaleString('default', { month: 'long' });
    }

    function getFullDateString(date) {
        return date.toLocaleDateString('default', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    }

    // --- Gregorian Engine & UI Updates ---

    function renderMiniCalendar() {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        
        displayMonthYear.textContent = `${getMonthName(currentDate)} ${year}`;
        
        const firstDayOfMonth = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        
        miniCalendarGrid.innerHTML = '';
        const grid = document.createElement('div');
        grid.className = 'calendar-grid';
        
        // Day names
        ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach(day => {
            const el = document.createElement('div');
            el.className = 'day-name';
            el.textContent = day;
            grid.appendChild(el);
        });
        
        // Empty cells for first day padding
        for (let i = 0; i < firstDayOfMonth; i++) {
            const el = document.createElement('div');
            el.className = 'day-cell empty';
            grid.appendChild(el);
        }
        
        // Days
        const today = new Date();
        const todayStr = formatDate(today);
        const selectedStr = formatDate(selectedDate);
        
        for (let day = 1; day <= daysInMonth; day++) {
            const dateObj = new Date(year, month, day);
            const dateStr = formatDate(dateObj);
            
            const el = document.createElement('div');
            el.className = 'day-cell';
            el.textContent = day;
            
            if (dateStr === todayStr) el.classList.add('today');
            if (dateStr === selectedStr) el.classList.add('selected');
            
            // Mark if has events
            const hasEvents = events.some(e => e.date === dateStr);
            if (hasEvents) el.classList.add('has-events');
            
            el.addEventListener('click', () => {
                selectedDate = new Date(year, month, day);
                updateScheduler();
                renderMiniCalendar();
            });
            
            grid.appendChild(el);
        }
        
        miniCalendarGrid.appendChild(grid);
    }

    function updateScheduler() {
        const dateStr = formatDate(selectedDate);
        schedulerDateTitle.textContent = selectedDate.toDateString() === new Date().toDateString() ? 'Today' : getFullDateString(selectedDate);
        displayFullDate.textContent = getFullDateString(selectedDate);
        
        renderEvents();
    }

    function renderEvents() {
        const dateStr = formatDate(selectedDate);
        const filteredEvents = events.filter(e => e.date === dateStr);
        
        // Sort by time
        filteredEvents.sort((a, b) => a.time.localeCompare(b.time));
        
        if (filteredEvents.length === 0) {
            eventsList.innerHTML = `
                <div class="empty-state">
                    <p>No events scheduled for this day.</p>
                </div>
            `;
            return;
        }
        
        eventsList.innerHTML = '';
        filteredEvents.forEach(event => {
            const card = document.createElement('div');
            card.className = `event-card ${event.category}`;
            card.innerHTML = `
                <div class="event-time">${event.time}</div>
                <div class="event-details">
                    <h4>${event.title}</h4>
                    <p>
                        <svg class="icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /><circle cx="12" cy="10" r="3" /></svg>
                        ${event.location || 'No location'}
                    </p>
                </div>
                <div class="event-actions">
                    <button class="btn-icon delete" data-id="${event.id}" title="Delete Event">
                        <svg class="icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 11v6" /><path d="M14 11v6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                    </button>
                </div>
            `;
            eventsList.appendChild(card);
        });

        // Add delete listeners
        document.querySelectorAll('.btn-icon.delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.dataset.id);
                deleteEvent(id);
            });
        });
    }

    function deleteEvent(id) {
        if (confirm('Delete this event?')) {
            events = events.filter(e => e.id !== id);
            saveEvents();
            renderEvents();
            renderMiniCalendar();
        }
    }

    // --- Event Modal Handlers ---

    function openModal() {
        document.getElementById('event-date').value = formatDate(selectedDate);
        eventModal.classList.add('active');
        document.getElementById('event-title').focus();
    }

    function closeModal() {
        eventModal.classList.remove('active');
        eventForm.reset();
    }

    // --- Listeners ---

    btnToday.addEventListener('click', () => {
        currentDate = new Date();
        selectedDate = new Date();
        renderMiniCalendar();
        updateScheduler();
    });

    btnPrevMonth.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderMiniCalendar();
    });

    btnNextMonth.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderMiniCalendar();
    });

    btnNewEventSidebar.addEventListener('click', openModal);
    btnCloseModal.addEventListener('click', closeModal);
    btnCancel.addEventListener('click', closeModal);

    eventForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const newEvent = {
            id: Date.now(),
            title: document.getElementById('event-title').value,
            date: document.getElementById('event-date').value,
            time: document.getElementById('event-time').value,
            category: document.getElementById('event-category').value,
            location: document.getElementById('event-location').value
        };
        
        events.push(newEvent);
        saveEvents();
        
        // If the new event is on the currently selected date, update the view
        if (newEvent.date === formatDate(selectedDate)) {
            renderEvents();
        }
        
        renderMiniCalendar();
        closeModal();
    });

    // Close modal on outside click
    window.addEventListener('click', (e) => {
        if (e.target === eventModal) closeModal();
    });

    // --- Init ---
    renderMiniCalendar();
    updateScheduler();
});
