// Main App Logic
document.addEventListener('DOMContentLoaded', () => {
    // --- Navigation & Tab Switching ---
    const navBtns = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.tab-content');

    // Canvas resize function needs to be accessible here
    let resizeCanvasRef = null;

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            navBtns.forEach(b => b.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));

            btn.classList.add('active');

            const tabId = btn.getAttribute('data-tab');
            document.getElementById(`${tabId}-section`).classList.add('active');

            if (tabId === 'notes' && resizeCanvasRef) {
                setTimeout(resizeCanvasRef, 50);
            }
        });
    });

    // --- Chat Logic ---
    const sendBtn = document.getElementById('send-btn');
    const userInput = document.getElementById('user-input');
    const chatMessages = document.getElementById('chat-messages');

    if (sendBtn && userInput && chatMessages) {
        sendBtn.addEventListener('click', () => {
            const text = userInput.value.trim();
            if (text) {
                const userMsg = document.createElement('div');
                userMsg.className = 'message user';
                userMsg.innerHTML = `<p>${text}</p>`;
                chatMessages.appendChild(userMsg);

                userInput.value = '';
                chatMessages.scrollTop = chatMessages.scrollHeight;

                setTimeout(() => {
                    const botMsg = document.createElement('div');
                    botMsg.className = 'message system';
                    botMsg.innerHTML = `<p>Thank you for your question about "${text}". As an AI demo, I can't browse real-time medical data yet, but I'm ready to be connected to a backend!</p>`;
                    chatMessages.appendChild(botMsg);
                    chatMessages.scrollTop = chatMessages.scrollHeight;
                }, 1000);
            }
        });

        userInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendBtn.click();
            }
        });
    }

    // --- Schedule & Calendar Logic ---
    const scheduleState = {
        // Events stored with full date YYYY-MM-DD
        events: [
            {
                id: 1,
                title: 'Team Round',
                time: '09:00',
                details: 'Ward 3B • Dr. Smith',
                color: 'blue',
                date: new Date().toISOString().split('T')[0]
            },
            {
                id: 2,
                title: 'Consultation: J. Doe',
                time: '11:00',
                details: 'Room 102',
                color: 'green',
                date: new Date().toISOString().split('T')[0]
            }
        ],
        selectedDate: new Date(), // Date object for currently selected day
        displayedMonth: new Date() // Date object for month currently being viewed
    };

    const timeSlotsContainer = document.querySelector('.time-slots');
    const modal = document.getElementById('event-modal');
    const addEventBtn = document.querySelector('.add-btn');
    const closeModalBtn = document.querySelector('.close-modal');
    const saveEventBtn = document.getElementById('save-event-btn');
    const colorOptions = document.querySelectorAll('.color-option');

    const calendarGrid = document.querySelector('.cal-grid');
    const currentMonthEl = document.querySelector('.cal-header');
    const prevMonthBtn = document.getElementById('prev-month');
    const nextMonthBtn = document.getElementById('next-month');
    const dateHeader = document.querySelector('.schedule-header h2');

    let selectedColor = 'blue';

    function formatDateKey(date) {
        return date.toISOString().split('T')[0];
    }

    // Helper function to format time for display
    function formatTimeDisplay(timeStr) {
        const [hours, minutes] = timeStr.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    }

    // Function to delete an event
    function deleteEvent(eventId) {
        if (confirm('Are you sure you want to delete this event?')) {
            scheduleState.events = scheduleState.events.filter(event => event.id !== eventId);
            renderSchedule();
            renderUpcomingList();
        }
    }

    function renderSchedule() {
        if (!timeSlotsContainer) return;
        timeSlotsContainer.innerHTML = '';

        // Update header
        const dateString = scheduleState.selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
        if (dateHeader) dateHeader.textContent = `Schedule: ${dateString}`;

        const selectedDateKey = formatDateKey(scheduleState.selectedDate);

        // Generate time slots for full 24 hours
        for (let i = 0; i <= 23; i++) {
            const hour = i.toString().padStart(2, '0');
            const timeStr = `${hour}:00`;

            const slot = document.createElement('div');
            slot.className = 'time-slot';
            slot.setAttribute('data-time', hour); // For auto-scrolling

            const timeLabel = document.createElement('span');
            timeLabel.className = 'slot-time';
            timeLabel.textContent = timeStr;

            const content = document.createElement('div');
            content.className = 'slot-content-wrapper'; // Changed to wrapper to hold multiple events
            content.style.flex = '1';

            // Find all events for this hour (e.g. 09:00, 09:15, 09:45 all go in 09:00 slot)
            const hourEvents = scheduleState.events.filter(e => {
                return e.date === selectedDateKey && e.time.startsWith(hour);
            });

            if (hourEvents.length > 0) {
                hourEvents.forEach(event => {
                    const eventDiv = document.createElement('div');

                    if (event.color === 'break') {
                        eventDiv.innerHTML = `<span class="break-marker">${event.title}</span>`;
                        eventDiv.style.marginBottom = '5px';
                    } else {
                        eventDiv.className = `slot-content event-${event.color}`;
                        eventDiv.style.marginBottom = '8px';
                        // Add specific time logic with delete button
                        eventDiv.innerHTML = `
                            <div class="event-header">
                                <h4>${event.title}</h4>
                                <div class="event-actions">
                                    <span class="event-time">${event.time}</span>
                                    <button class="delete-event-btn" data-id="${event.id}" title="Delete Event">
                                        <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                            <polyline points="3 6 5 6 21 6"></polyline>
                                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                        </svg>
                                    </button>
                                </div>
                            </div>
                            <p>${event.details}</p>
                        `;

                        // Add delete event handler
                        const deleteBtn = eventDiv.querySelector('.delete-event-btn');
                        deleteBtn.addEventListener('click', (e) => {
                            e.stopPropagation();
                            deleteEvent(event.id);
                        });
                    }
                    content.appendChild(eventDiv);
                });
            } else {
                // Empty placeholder to maintain layout
                content.className = 'slot-content';
            }

            slot.appendChild(timeLabel);
            slot.appendChild(content);
            timeSlotsContainer.appendChild(slot);
        }

        // Auto-scroll to 8 AM
        setTimeout(() => {
            const startScrollTime = document.querySelector('.time-slot[data-time="08"]');
            if (startScrollTime) {
                startScrollTime.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }, 100);
    }

    // Function to render upcoming events list in sidebar
    function renderUpcomingList() {
        const upcomingList = document.querySelector('.upcoming-list');
        if (!upcomingList) return;

        const selectedDateKey = formatDateKey(scheduleState.selectedDate);

        // Get events for selected date, sorted by time
        const todayEvents = scheduleState.events
            .filter(event => event.date === selectedDateKey && event.color !== 'break')
            .sort((a, b) => a.time.localeCompare(b.time));

        // Get events for next few days (up to 5 events total)
        const allEventsSorted = scheduleState.events
            .filter(event => event.color !== 'break')
            .sort((a, b) => {
                // Sort by date first, then time
                if (a.date !== b.date) return a.date.localeCompare(b.date);
                return a.time.localeCompare(b.time);
            });

        upcomingList.innerHTML = '';

        // Add today's events
        todayEvents.forEach(event => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span class="time">${formatTimeDisplay(event.time)}</span>
                <span class="event">${event.title}</span>
            `;
            upcomingList.appendChild(li);
        });

        // If no events today, show next upcoming events
        if (todayEvents.length === 0 && allEventsSorted.length > 0) {
            // Show next 5 upcoming events
            const nextEvents = allEventsSorted.slice(0, 5);
            nextEvents.forEach(event => {
                const li = document.createElement('li');
                const eventDate = new Date(event.date);
                const dateStr = eventDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

                li.innerHTML = `
                    <span class="time">${dateStr} ${formatTimeDisplay(event.time)}</span>
                    <span class="event">${event.title}</span>
                `;
                upcomingList.appendChild(li);
            });
        }
    }

    function renderCalendar() {
        if (!calendarGrid || !currentMonthEl) return;

        const year = scheduleState.displayedMonth.getFullYear();
        const month = scheduleState.displayedMonth.getMonth();

        currentMonthEl.textContent = scheduleState.displayedMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

        calendarGrid.innerHTML = '';

        // Add Days of Week headers
        const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
        days.forEach(d => {
            const el = document.createElement('span');
            el.textContent = d;
            el.style.fontWeight = 'bold';
            el.style.cursor = 'default';
            calendarGrid.appendChild(el);
        });

        const firstDayOfMonth = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrevMonth = new Date(year, month, 0).getDate();

        // Previous month filler days
        for (let i = 0; i < firstDayOfMonth; i++) {
            const dayNum = daysInPrevMonth - firstDayOfMonth + i + 1;
            const el = document.createElement('span');
            el.textContent = dayNum;
            el.className = 'dim';
            calendarGrid.appendChild(el);
        }

        // Current month days
        const todayKey = formatDateKey(new Date());
        const selectedKey = formatDateKey(scheduleState.selectedDate);

        for (let i = 1; i <= daysInMonth; i++) {
            const el = document.createElement('span');
            el.textContent = i;

            const dateKey = formatDateKey(new Date(year, month, i));

            if (dateKey === todayKey) el.classList.add('today');
            if (dateKey === selectedKey) el.classList.add('active');

            el.addEventListener('click', () => {
                scheduleState.selectedDate = new Date(year, month, i);
                renderCalendar(); // Re-render to update active class
                renderSchedule();
                renderUpcomingList(); // Update upcoming list when date changes
            });

            calendarGrid.appendChild(el);
        }
    }

    if (prevMonthBtn && nextMonthBtn) {
        prevMonthBtn.addEventListener('click', () => {
            scheduleState.displayedMonth.setMonth(scheduleState.displayedMonth.getMonth() - 1);
            renderCalendar();
        });

        nextMonthBtn.addEventListener('click', () => {
            scheduleState.displayedMonth.setMonth(scheduleState.displayedMonth.getMonth() + 1);
            renderCalendar();
        });
    }

    if (addEventBtn && modal) {
        addEventBtn.addEventListener('click', () => {
            modal.style.display = 'block';
            // Set default time
            document.getElementById('event-time').value = '09:00';
        });

        closeModalBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });

        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });

        colorOptions.forEach(opt => {
            opt.addEventListener('click', () => {
                colorOptions.forEach(o => o.classList.remove('selected'));
                opt.classList.add('selected');
                selectedColor = opt.getAttribute('data-color');
            });
        });

        saveEventBtn.addEventListener('click', () => {
            const title = document.getElementById('event-title').value;
            const time = document.getElementById('event-time').value;
            const details = document.getElementById('event-details').value;

            if (title && time) {
                scheduleState.events.push({
                    id: Date.now(),
                    title,
                    time,
                    details,
                    color: selectedColor,
                    date: formatDateKey(scheduleState.selectedDate)
                });
                renderSchedule();
                renderUpcomingList();
                modal.style.display = 'none';

                document.getElementById('event-title').value = '';
                document.getElementById('event-details').value = '';
            } else {
                alert('Please enter a title and time.');
            }
        });
    }

    // Initial Renders
    renderCalendar();
    renderSchedule();
    renderUpcomingList();

    // --- Notes / Drawing Logic ---
    const canvas = document.getElementById('drawing-canvas');
    const notesSidebarList = document.querySelector('.notes-list');
    const newNoteBtn = document.querySelector('.new-note-btn');
    const textNotesArea = document.querySelector('.text-notes');

    // Notes Data Management
    let notesData = [
        { id: 1, title: 'Cardiology Rounds', date: 'Dec 15', text: '', drawing: null },
        { id: 2, title: 'Patient H. History', date: 'Dec 14', text: 'Patient reported mild chest pain.', drawing: null }
    ];
    let currentNoteId = 1;

    if (canvas) {
        const ctx = canvas.getContext('2d');
        const canvasWrapper = document.querySelector('.canvas-wrapper');

        // Tools
        const toolPen = document.getElementById('tool-pen');
        const toolEraser = document.getElementById('tool-eraser');
        const toolColor = document.getElementById('tool-color');
        const toolSize = document.getElementById('tool-size');
        const clearBtn = document.getElementById('clear-canvas');
        const imageUpload = document.getElementById('image-upload');

        let isDrawing = false;
        let lastX = 0;
        let lastY = 0;
        let currentTool = 'pen';

        function updateContext() {
            if (!ctx) return;
            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';
            ctx.lineWidth = toolSize ? toolSize.value : 2;
            ctx.strokeStyle = currentTool === 'eraser' ? '#ffffff' : (toolColor ? toolColor.value : '#000000');
        }

        // Resize canvas to fit wrapper
        function resizeCanvas() {
            if (!canvasWrapper || canvasWrapper.offsetWidth === 0) return;

            // Save current content, but we should really be loading from state
            const tempContent = canvas.toDataURL();

            canvas.width = canvasWrapper.offsetWidth;
            canvas.height = canvasWrapper.offsetHeight;

            // If we have a current note with drawing data, restore IT
            const note = notesData.find(n => n.id === currentNoteId);
            if (note && note.drawing) {
                const img = new Image();
                img.onload = () => ctx.drawImage(img, 0, 0);
                img.src = note.drawing;
            } else {
                const img = new Image();
                img.onload = () => ctx.drawImage(img, 0, 0);
                img.src = tempContent;
            }

            updateContext();
        }

        resizeCanvasRef = resizeCanvas;

        setTimeout(resizeCanvas, 100);
        window.addEventListener('resize', resizeCanvas);

        // Drawing Logic
        canvas.addEventListener('mousedown', (e) => {
            isDrawing = true;
            [lastX, lastY] = [e.offsetX, e.offsetY];
        });

        canvas.addEventListener('mousemove', (e) => {
            if (!isDrawing) return;
            ctx.beginPath();
            ctx.moveTo(lastX, lastY);
            ctx.lineTo(e.offsetX, e.offsetY);
            ctx.stroke();
            [lastX, lastY] = [e.offsetX, e.offsetY];
        });

        const stopDrawing = () => {
            if (isDrawing) {
                isDrawing = false;
                saveCurrentNoteState(); // Auto-save on mouse up
            }
        };

        canvas.addEventListener('mouseup', stopDrawing);
        canvas.addEventListener('mouseout', stopDrawing);

        // Tool Switching
        if (toolPen) {
            toolPen.addEventListener('click', () => {
                currentTool = 'pen';
                toolPen.classList.add('active');
                if (toolEraser) toolEraser.classList.remove('active');
                updateContext();
            });
        }

        if (toolEraser) {
            toolEraser.addEventListener('click', () => {
                currentTool = 'eraser';
                if (toolEraser) toolEraser.classList.add('active');
                if (toolPen) toolPen.classList.remove('active');
                updateContext();
            });
        }

        if (toolColor) toolColor.addEventListener('input', updateContext);
        if (toolSize) toolSize.addEventListener('input', updateContext);

        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                saveCurrentNoteState();
            });
        }

        if (imageUpload) {
            imageUpload.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        const img = new Image();
                        img.onload = () => {
                            const scale = Math.min(canvas.width / img.width, canvas.height / img.height, 1);
                            const w = img.width * scale;
                            const h = img.height * scale;
                            const x = (canvas.width - w) / 2;
                            const y = (canvas.height - h) / 2;
                            ctx.drawImage(img, x, y, w, h);
                            saveCurrentNoteState();
                        };
                        img.src = event.target.result;
                    };
                    reader.readAsDataURL(file);
                }
            });
        }

        // --- Notes State Management ---

        function renderNotesList() {
            notesSidebarList.innerHTML = '';
            notesData.forEach(note => {
                const li = document.createElement('li');
                if (note.id === currentNoteId) li.className = 'active';

                li.innerHTML = `
                    <div class="note-content">
                        <span class="title">${note.title}</span>
                        <span class="date">${note.date}</span>
                    </div>
                    <button class="delete-note-btn" title="Delete Note">
                        <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </button>
                `;

                // Note selection
                li.addEventListener('click', (e) => {
                    // Don't trigger selection if delete button was clicked
                    if (!e.target.closest('.delete-note-btn')) {
                        saveCurrentNoteState();
                        currentNoteId = note.id;
                        renderNotesList();
                        loadNote(note.id);
                    }
                });

                // Delete button event
                const deleteBtn = li.querySelector('.delete-note-btn');
                deleteBtn.addEventListener('click', (e) => {
                    e.stopPropagation(); // Prevent triggering the li click event

                    if (notesData.length <= 1) {
                        alert('You must have at least one note.');
                        return;
                    }

                    if (confirm('Are you sure you want to delete this note?')) {
                        notesData = notesData.filter(n => n.id !== note.id);

                        if (notesData.length > 0) {
                            // Switch to first note if current one was deleted
                            if (currentNoteId === note.id) {
                                currentNoteId = notesData[0].id;
                            }
                        } else {
                            currentNoteId = null;
                        }

                        renderNotesList();
                        if (currentNoteId) {
                            loadNote(currentNoteId);
                        } else {
                            // Clear editor if no notes left
                            textNotesArea.value = '';
                            if (ctx) {
                                ctx.clearRect(0, 0, canvas.width, canvas.height);
                            }
                        }
                    }
                });

                notesSidebarList.appendChild(li);
            });
        }

        function saveCurrentNoteState() {
            const note = notesData.find(n => n.id === currentNoteId);
            if (note) {
                note.drawing = canvas.toDataURL();
                note.text = textNotesArea.value;
            }
        }

        function loadNote(id) {
            const note = notesData.find(n => n.id === id);
            if (note) {
                textNotesArea.value = note.text || '';
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                if (note.drawing) {
                    const img = new Image();
                    img.onload = () => ctx.drawImage(img, 0, 0);
                    img.src = note.drawing;
                }
            }
        }

        newNoteBtn.addEventListener('click', () => {
            saveCurrentNoteState();
            const newId = Date.now();
            const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

            notesData.unshift({
                id: newId,
                title: 'New Note',
                date: today,
                text: '',
                drawing: null
            });

            currentNoteId = newId;
            renderNotesList();
            loadNote(newId);
        });

        textNotesArea.addEventListener('input', saveCurrentNoteState);
        renderNotesList();
    }
});

function calculateBMI() {
    const heightCm = parseFloat(document.getElementById('height').value);
    const weightKg = parseFloat(document.getElementById('weight').value);
    const resultDiv = document.getElementById('bmi-result');

    if (!heightCm || !weightKg || heightCm <= 0 || weightKg <= 0) {
        resultDiv.innerHTML = '<span style="color: red;">Please enter valid height and weight.</span>';
        return;
    }

    const heightM = heightCm / 100;
    const bmi = (weightKg / (heightM * heightM)).toFixed(1);

    let category = '';
    let color = '';

    if (bmi < 18.5) {
        category = 'Underweight';
        color = '#17a2b8';
    } else if (bmi < 25) {
        category = 'Normal weight';
        color = '#28a745';
    } else if (bmi < 30) {
        category = 'Overweight';
        color = '#ffc107';
    } else {
        category = 'Obese';
        color = '#dc3545';
    }

    resultDiv.innerHTML = `
        <div>BMI: <span class="result-value">${bmi}</span></div>
        <div style="color: ${color}; font-weight: 500; margin-top: 5px;">${category}</div>
    `;
}

function calculateCrCl() {
    const age = parseFloat(document.getElementById('cr-age').value);
    const weight = parseFloat(document.getElementById('cr-weight').value);
    const scr = parseFloat(document.getElementById('cr-scr').value);
    const resultDiv = document.getElementById('crcl-result');
    const isFemaleInput = document.querySelector('input[name="sex"]:checked');
    const isFemale = isFemaleInput ? isFemaleInput.value === 'female' : false;

    if (!age || !weight || !scr || age <= 0 || weight <= 0 || scr <= 0) {
        resultDiv.innerHTML = '<span style="color: red;">Please enter valid values.</span>';
        return;
    }

    let crcl = ((140 - age) * weight) / (72 * scr);

    if (isFemale) {
        crcl *= 0.85;
    }

    resultDiv.innerHTML = `
        <div>CrCl: <span class="result-value">${crcl.toFixed(1)}</span> mL/min</div>
        <div class="subtitle" style="margin-top: 5px; margin-bottom: 0;">Cockcroft-Gault Estimate</div>
    `;
}

// Mobile-specific adjustments
function setupMobileOptimizations() {
    // Prevent zoom on double-tap
    document.addEventListener('touchstart', function(event) {
        if (event.touches.length > 1) {
            event.preventDefault();
        }
    }, { passive: false });

    // Improve touch events for canvas on mobile
    const canvas = document.getElementById('drawing-canvas');
    if (canvas) {
        canvas.addEventListener('touchstart', function(e) {
            e.preventDefault();
            const touch = e.touches[0];
            const mouseEvent = new MouseEvent('mousedown', {
                clientX: touch.clientX,
                clientY: touch.clientY
            });
            canvas.dispatchEvent(mouseEvent);
        }, { passive: false });

        canvas.addEventListener('touchmove', function(e) {
            e.preventDefault();
            const touch = e.touches[0];
            const mouseEvent = new MouseEvent('mousemove', {
                clientX: touch.clientX,
                clientY: touch.clientY
            });
            canvas.dispatchEvent(mouseEvent);
        }, { passive: false });

        canvas.addEventListener('touchend', function(e) {
            e.preventDefault();
            const mouseEvent = new MouseEvent('mouseup', {});
            canvas.dispatchEvent(mouseEvent);
        }, { passive: false });
    }

    // Close modals when tapping outside on mobile
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.addEventListener('touchstart', function(e) {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
}

// Call this at the end of DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
    // ... existing code ...
    
    // Add mobile optimizations
    setupMobileOptimizations();
    
    // Check if mobile and adjust layout
    if (window.innerWidth <= 768) {
        document.body.classList.add('mobile-view');
    }
    
    window.addEventListener('resize', () => {
        if (window.innerWidth <= 768) {
            document.body.classList.add('mobile-view');
        } else {
            document.body.classList.remove('mobile-view');
        }
    });
});