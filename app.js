/**
 * Job Notification Tracker - Main Application
 * Built-In Test Checklist System
 */

// ==================== STATE MANAGEMENT ====================

const AppState = {
    preferences: {
        jobTypes: [],
        locations: [],
        remoteOnly: false,
        minSalary: 0,
        keywords: []
    },
    jobs: [],
    savedJobs: [],
    jobStatuses: {},
    digest: null,
    digestDate: null,
    showOnlyMatches: false,
    statusFilter: 'all'
};

// Test Checklist State
const TestChecklist = {
    STORAGE_KEY: 'jobTrackerTestStatus',
    items: [
        { id: 'prefs-persist', label: 'Preferences persist after refresh', tooltip: 'How to test: Set preferences, refresh page, verify they remain' },
        { id: 'match-score', label: 'Match score calculates correctly', tooltip: 'How to test: Check that job match scores align with your preferences' },
        { id: 'show-matches', label: '"Show only matches" toggle works', tooltip: 'How to test: Toggle the switch, verify only matching jobs display' },
        { id: 'save-persist', label: 'Save job persists after refresh', tooltip: 'How to test: Save a job, refresh page, verify it stays saved' },
        { id: 'apply-tab', label: 'Apply opens in new tab', tooltip: 'How to test: Click Apply button, verify it opens in new tab' },
        { id: 'status-persist', label: 'Status update persists after refresh', tooltip: 'How to test: Update job status, refresh page, verify status remains' },
        { id: 'status-filter', label: 'Status filter works correctly', tooltip: 'How to test: Select different status filters, verify correct jobs show' },
        { id: 'digest-top10', label: 'Digest generates top 10 by score', tooltip: 'How to test: Generate digest, verify top 10 highest scored jobs' },
        { id: 'digest-persist', label: 'Digest persists for the day', tooltip: 'How to test: Generate digest, refresh, verify same digest displays' },
        { id: 'no-console-errors', label: 'No console errors on main pages', tooltip: 'How to test: Open browser console, navigate pages, check for errors' }
    ],
    
    getStatus() {
        try {
            const stored = localStorage.getItem(this.STORAGE_KEY);
            if (stored) {
                return JSON.parse(stored);
            }
        } catch (e) {
            console.error('Error reading test status:', e);
        }
        return {};
    },
    
    setStatus(status) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(status));
        } catch (e) {
            console.error('Error saving test status:', e);
        }
    },
    
    isChecked(itemId) {
        const status = this.getStatus();
        return !!status[itemId];
    },
    
    toggleItem(itemId) {
        const status = this.getStatus();
        status[itemId] = !status[itemId];
        this.setStatus(status);
        return status[itemId];
    },
    
    getCheckedCount() {
        const status = this.getStatus();
        return this.items.filter(item => status[item.id]).length;
    },
    
    areAllChecked() {
        return this.getCheckedCount() === this.items.length;
    },
    
    reset() {
        try {
            localStorage.removeItem(this.STORAGE_KEY);
        } catch (e) {
            console.error('Error resetting test status:', e);
        }
    }
};

// ==================== DATA PERSISTENCE ====================

const Storage = {
    load() {
        try {
            const data = localStorage.getItem('jobTrackerData');
            if (data) {
                const parsed = JSON.parse(data);
                Object.assign(AppState, parsed);
            }
        } catch (e) {
            console.error('Error loading data:', e);
        }
    },
    
    save() {
        try {
            localStorage.setItem('jobTrackerData', JSON.stringify(AppState));
        } catch (e) {
            console.error('Error saving data:', e);
        }
    }
};

// ==================== MOCK DATA ====================

function generateMockJobs() {
    const companies = ['Google', 'Microsoft', 'Amazon', 'Meta', 'Apple', 'Netflix', 'Spotify', 'Uber', 'Airbnb', 'Stripe'];
    const titles = ['Frontend Developer', 'Backend Engineer', 'Full Stack Developer', 'DevOps Engineer', 'Product Manager', 'UI/UX Designer', 'Data Scientist', 'Mobile Developer'];
    const locations = ['San Francisco, CA', 'New York, NY', 'Seattle, WA', 'Austin, TX', 'Remote', 'Boston, MA', 'Denver, CO'];
    
    return Array.from({ length: 25 }, (_, i) => ({
        id: `job-${i + 1}`,
        title: titles[Math.floor(Math.random() * titles.length)],
        company: companies[Math.floor(Math.random() * companies.length)],
        location: locations[Math.floor(Math.random() * locations.length)],
        salary: `$${(80 + Math.floor(Math.random() * 120))}k - $${(120 + Math.floor(Math.random() * 150))}k`,
        remote: Math.random() > 0.5,
        postedDate: new Date(Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000)).toISOString(),
        description: 'Exciting opportunity to join a world-class team...',
        applyUrl: 'https://example.com/apply',
        matchScore: Math.floor(Math.random() * 100)
    }));
}

// ==================== MATCH SCORE CALCULATION ====================

function calculateMatchScore(job) {
    let score = 0;
    const prefs = AppState.preferences;
    
    if (prefs.remoteOnly && job.remote) score += 30;
    if (prefs.locations.some(loc => job.location.toLowerCase().includes(loc.toLowerCase()))) score += 20;
    if (prefs.keywords.some(kw => job.title.toLowerCase().includes(kw.toLowerCase()))) score += 25;
    if (prefs.jobTypes.some(type => job.title.toLowerCase().includes(type.toLowerCase()))) score += 25;
    
    return Math.min(100, Math.max(0, score));
}

// ==================== ROUTER ====================

const Router = {
    currentRoute: '',
    
    init() {
        window.addEventListener('hashchange', () => this.handleRoute());
        window.addEventListener('load', () => this.handleRoute());
    },
    
    handleRoute() {
        const hash = window.location.hash || '#/jt/01-dashboard';
        const route = hash.replace('#', '');
        this.currentRoute = route;
        
        // Update active nav link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.toggle('active', link.dataset.route === route);
        });
        
        // Render route content
        this.renderRoute(route);
    },
    
    renderRoute(route) {
        const main = document.getElementById('main-content');
        
        switch (route) {
            case '/jt/01-dashboard':
                main.innerHTML = this.renderDashboard();
                this.initDashboard();
                break;
            case '/jt/02-jobs':
                main.innerHTML = this.renderJobs();
                this.initJobs();
                break;
            case '/jt/03-preferences':
                main.innerHTML = this.renderPreferences();
                this.initPreferences();
                break;
            case '/jt/04-saved':
                main.innerHTML = this.renderSaved();
                this.initSaved();
                break;
            case '/jt/05-digest':
                main.innerHTML = this.renderDigest();
                this.initDigest();
                break;
            case '/jt/06-settings':
                main.innerHTML = this.renderSettings();
                this.initSettings();
                break;
            case '/jt/07-test':
                main.innerHTML = this.renderTestChecklist();
                this.initTestChecklist();
                break;
            case '/jt/08-ship':
                main.innerHTML = this.renderShip();
                break;
            default:
                main.innerHTML = this.renderDashboard();
                this.initDashboard();
        }
    },
    
    // ==================== DASHBOARD ====================
    renderDashboard() {
        const savedCount = AppState.savedJobs.length;
        const appliedCount = Object.values(AppState.jobStatuses).filter(s => s === 'applied').length;
        const interviewCount = Object.values(AppState.jobStatuses).filter(s => s === 'interview').length;
        const offerCount = Object.values(AppState.jobStatuses).filter(s => s === 'offer').length;
        
        return `
            <div class="page-header">
                <h1 class="page-title">Dashboard</h1>
                <p class="page-subtitle">Track your job search progress</p>
            </div>
            <div class="dashboard-grid">
                <div class="stat-card">
                    <div class="stat-icon blue">📋</div>
                    <div>
                        <div class="stat-value">${savedCount}</div>
                        <div class="stat-label">Saved Jobs</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon purple">📨</div>
                    <div>
                        <div class="stat-value">${appliedCount}</div>
                        <div class="stat-label">Applied</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon orange">🎯</div>
                    <div>
                        <div class="stat-value">${interviewCount}</div>
                        <div class="stat-label">Interviews</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon green">🎉</div>
                    <div>
                        <div class="stat-value">${offerCount}</div>
                        <div class="stat-label">Offers</div>
                    </div>
                </div>
            </div>
            <div class="card">
                <div class="card-header">
                    <h2 class="card-title">Recent Activity</h2>
                </div>
                <p style="color: var(--gray-500);">Your recent job search activity will appear here.</p>
            </div>
        `;
    },
    
    initDashboard() {
        // Dashboard initialization if needed
    },
    
    // ==================== JOBS ====================
    renderJobs() {
        let jobs = AppState.jobs;
        
        if (AppState.showOnlyMatches) {
            jobs = jobs.filter(job => calculateMatchScore(job) > 50);
        }
        
        if (AppState.statusFilter !== 'all') {
            jobs = jobs.filter(job => AppState.jobStatuses[job.id] === AppState.statusFilter || 
                (AppState.statusFilter === 'saved' && AppState.savedJobs.includes(job.id)));
        }
        
        return `
            <div class="page-header">
                <h1 class="page-title">Job Listings</h1>
                <p class="page-subtitle">Find your next opportunity</p>
            </div>
            <div class="filter-bar">
                <label class="toggle">
                    <input type="checkbox" id="show-matches-toggle" ${AppState.showOnlyMatches ? 'checked' : ''}>
                    <span class="toggle-switch"></span>
                    <span class="toggle-label">Show only matches</span>
                </label>
                <div class="filter-group">
                    <label class="form-label" style="margin: 0;">Status:</label>
                    <select class="form-select" id="status-filter" style="width: auto;">
                        <option value="all" ${AppState.statusFilter === 'all' ? 'selected' : ''}>All</option>
                        <option value="saved" ${AppState.statusFilter === 'saved' ? 'selected' : ''}>Saved</option>
                        <option value="applied" ${AppState.statusFilter === 'applied' ? 'selected' : ''}>Applied</option>
                        <option value="interview" ${AppState.statusFilter === 'interview' ? 'selected' : ''}>Interview</option>
                        <option value="offer" ${AppState.statusFilter === 'offer' ? 'selected' : ''}>Offer</option>
                        <option value="rejected" ${AppState.statusFilter === 'rejected' ? 'selected' : ''}>Rejected</option>
                    </select>
                </div>
            </div>
            <div class="job-list">
                ${jobs.map(job => this.renderJobItem(job)).join('')}
            </div>
        `;
    },
    
    renderJobItem(job) {
        const isSaved = AppState.savedJobs.includes(job.id);
        const status = AppState.jobStatuses[job.id] || 'saved';
        const matchScore = calculateMatchScore(job);
        const scoreClass = matchScore >= 70 ? 'high' : matchScore >= 40 ? 'medium' : 'low';
        
        return `
            <div class="job-item" data-job-id="${job.id}">
                <div class="job-info">
                    <h3>${job.title}</h3>
                    <p>${job.company} • ${job.location} • ${job.salary}</p>
                    <div style="margin-top: 0.5rem;">
                        <span class="match-score ${scoreClass}">Match: ${matchScore}%</span>
                        ${job.remote ? '<span class="match-score high" style="margin-left: 0.5rem;">Remote</span>' : ''}
                        ${status !== 'saved' ? `<span class="status-badge ${status}">${status}</span>` : ''}
                    </div>
                </div>
                <div class="job-actions">
                    <button class="btn btn-secondary btn-sm save-job-btn" data-job-id="${job.id}">
                        ${isSaved ? '★ Saved' : '☆ Save'}
                    </button>
                    <a href="${job.applyUrl}" target="_blank" class="btn btn-primary btn-sm">Apply</a>
                    <select class="form-select btn-sm" style="width: auto;" onchange="Router.updateJobStatus('${job.id}', this.value)">
                        <option value="" ${!AppState.jobStatuses[job.id] ? 'selected' : ''}>Set Status</option>
                        <option value="applied" ${AppState.jobStatuses[job.id] === 'applied' ? 'selected' : ''}>Applied</option>
                        <option value="interview" ${AppState.jobStatuses[job.id] === 'interview' ? 'selected' : ''}>Interview</option>
                        <option value="offer" ${AppState.jobStatuses[job.id] === 'offer' ? 'selected' : ''}>Offer</option>
                        <option value="rejected" ${AppState.jobStatuses[job.id] === 'rejected' ? 'selected' : ''}>Rejected</option>
                    </select>
                </div>
            </div>
        `;
    },
    
    initJobs() {
        document.getElementById('show-matches-toggle')?.addEventListener('change', (e) => {
            AppState.showOnlyMatches = e.target.checked;
            Storage.save();
            this.renderRoute('/jt/02-jobs');
        });
        
        document.getElementById('status-filter')?.addEventListener('change', (e) => {
            AppState.statusFilter = e.target.value;
            Storage.save();
            this.renderRoute('/jt/02-jobs');
        });
        
        document.querySelectorAll('.save-job-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const jobId = btn.dataset.jobId;
                const index = AppState.savedJobs.indexOf(jobId);
                if (index > -1) {
                    AppState.savedJobs.splice(index, 1);
                } else {
                    AppState.savedJobs.push(jobId);
                }
                Storage.save();
                this.renderRoute('/jt/02-jobs');
            });
        });
    },
    
    updateJobStatus(jobId, status) {
        if (status) {
            AppState.jobStatuses[jobId] = status;
            Storage.save();
            this.renderRoute('/jt/02-jobs');
        }
    },
    
    // ==================== PREFERENCES ====================
    renderPreferences() {
        return `
            <div class="page-header">
                <h1 class="page-title">Preferences</h1>
                <p class="page-subtitle">Customize your job search criteria</p>
            </div>
            <div class="card">
                <div class="form-group">
                    <label class="form-label">Job Types (comma-separated)</label>
                    <input type="text" class="form-input" id="pref-job-types" 
                        value="${AppState.preferences.jobTypes.join(', ')}" 
                        placeholder="e.g., Developer, Engineer, Manager">
                </div>
                <div class="form-group">
                    <label class="form-label">Preferred Locations (comma-separated)</label>
                    <input type="text" class="form-input" id="pref-locations" 
                        value="${AppState.preferences.locations.join(', ')}" 
                        placeholder="e.g., San Francisco, Remote, New York">
                </div>
                <div class="form-group">
                    <label class="toggle">
                        <input type="checkbox" id="pref-remote" ${AppState.preferences.remoteOnly ? 'checked' : ''}>
                        <span class="toggle-switch"></span>
                        <span class="toggle-label">Remote only</span>
                    </label>
                </div>
                <div class="form-group">
                    <label class="form-label">Keywords (comma-separated)</label>
                    <input type="text" class="form-input" id="pref-keywords" 
                        value="${AppState.preferences.keywords.join(', ')}" 
                        placeholder="e.g., React, Node.js, Python">
                </div>
                <button class="btn btn-primary" id="save-preferences">Save Preferences</button>
            </div>
        `;
    },
    
    initPreferences() {
        document.getElementById('save-preferences')?.addEventListener('click', () => {
            AppState.preferences.jobTypes = document.getElementById('pref-job-types').value.split(',').map(s => s.trim()).filter(Boolean);
            AppState.preferences.locations = document.getElementById('pref-locations').value.split(',').map(s => s.trim()).filter(Boolean);
            AppState.preferences.remoteOnly = document.getElementById('pref-remote').checked;
            AppState.preferences.keywords = document.getElementById('pref-keywords').value.split(',').map(s => s.trim()).filter(Boolean);
            Storage.save();
            alert('Preferences saved!');
        });
    },
    
    // ==================== SAVED ====================
    renderSaved() {
        const savedJobs = AppState.jobs.filter(job => AppState.savedJobs.includes(job.id));
        
        return `
            <div class="page-header">
                <h1 class="page-title">Saved Jobs</h1>
                <p class="page-subtitle">Jobs you've bookmarked for later</p>
            </div>
            <div class="job-list">
                ${savedJobs.length > 0 ? savedJobs.map(job => this.renderJobItem(job)).join('') : `
                    <div class="empty-state">
                        <div class="empty-state-icon">🔖</div>
                        <h3>No saved jobs yet</h3>
                        <p>Save jobs from the listings to see them here</p>
                    </div>
                `}
            </div>
        `;
    },
    
    initSaved() {
        document.querySelectorAll('.save-job-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const jobId = btn.dataset.jobId;
                const index = AppState.savedJobs.indexOf(jobId);
                if (index > -1) {
                    AppState.savedJobs.splice(index, 1);
                }
                Storage.save();
                this.renderRoute('/jt/04-saved');
            });
        });
    },
    
    // ==================== DIGEST ====================
    renderDigest() {
        const today = new Date().toDateString();
        const hasDigest = AppState.digest && AppState.digestDate === today;
        
        return `
            <div class="page-header">
                <h1 class="page-title">Daily Digest</h1>
                <p class="page-subtitle">Top job matches for today</p>
            </div>
            ${hasDigest ? `
                <div class="card" style="margin-bottom: 1rem;">
                    <p style="color: var(--gray-500);">Generated on: ${AppState.digestDate}</p>
                </div>
                <div class="job-list">
                    ${AppState.digest.map(job => this.renderJobItem(job)).join('')}
                </div>
            ` : `
                <div class="empty-state">
                    <div class="empty-state-icon">📰</div>
                    <h3>No digest generated yet</h3>
                    <p>Generate your daily digest to see top matches</p>
                    <button class="btn btn-primary" id="generate-digest" style="margin-top: 1rem;">Generate Digest</button>
                </div>
            `}
        `;
    },
    
    initDigest() {
        document.getElementById('generate-digest')?.addEventListener('click', () => {
            const sortedJobs = [...AppState.jobs]
                .map(job => ({ ...job, matchScore: calculateMatchScore(job) }))
                .sort((a, b) => b.matchScore - a.matchScore)
                .slice(0, 10);
            
            AppState.digest = sortedJobs;
            AppState.digestDate = new Date().toDateString();
            Storage.save();
            this.renderRoute('/jt/05-digest');
        });
    },
    
    // ==================== SETTINGS ====================
    renderSettings() {
        return `
            <div class="page-header">
                <h1 class="page-title">Settings</h1>
                <p class="page-subtitle">Manage your account and preferences</p>
            </div>
            <div class="card">
                <h3 style="margin-bottom: 1rem;">Data Management</h3>
                <button class="btn btn-danger" id="clear-data">Clear All Data</button>
            </div>
        `;
    },
    
    initSettings() {
        document.getElementById('clear-data')?.addEventListener('click', () => {
            if (confirm('Are you sure you want to clear all data?')) {
                localStorage.removeItem('jobTrackerData');
                location.reload();
            }
        });
    },
    
    // ==================== TEST CHECKLIST ====================
    renderTestChecklist() {
        const checkedCount = TestChecklist.getCheckedCount();
        const totalCount = TestChecklist.items.length;
        const allChecked = checkedCount === totalCount;
        
        return `
            <div class="page-header">
                <h1 class="page-title">Test Checklist</h1>
                <p class="page-subtitle">Verify all functionality before shipping</p>
            </div>
            
            <div class="test-summary">
                <div class="test-summary-text">
                    Tests Passed: <span class="test-summary-count">${checkedCount} / ${totalCount}</span>
                </div>
                ${allChecked ? `
                    <div class="test-success">
                        <span>✓</span> All tests passed! Ready to ship.
                    </div>
                ` : `
                    <div class="test-warning">
                        <span>⚠</span> Resolve all issues before shipping.
                    </div>
                `}
            </div>
            
            <div class="checklist-container">
                <div class="checklist-header">
                    <h2>Pre-Ship Checklist</h2>
                </div>
                <div class="checklist-items">
                    ${TestChecklist.items.map(item => {
                        const isChecked = TestChecklist.isChecked(item.id);
                        return `
                            <div class="checklist-item ${isChecked ? 'checked' : ''}" data-item-id="${item.id}">
                                <input type="checkbox" class="checklist-checkbox" 
                                    id="check-${item.id}" 
                                    ${isChecked ? 'checked' : ''}>
                                <div class="checklist-content">
                                    <label class="checklist-label" for="check-${item.id}">${item.label}</label>
                                    <div class="checklist-tooltip" title="${item.tooltip}">
                                        <span>ℹ</span> How to test
                                    </div>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
                <div class="checklist-actions">
                    <button class="btn btn-secondary btn-sm" id="reset-test-status">
                        Reset Test Status
                    </button>
                </div>
            </div>
        `;
    },
    
    initTestChecklist() {
        // Handle checkbox changes
        document.querySelectorAll('.checklist-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const itemId = e.target.id.replace('check-', '');
                TestChecklist.toggleItem(itemId);
                this.renderRoute('/jt/07-test');
            });
        });
        
        // Handle reset button
        document.getElementById('reset-test-status')?.addEventListener('click', () => {
            if (confirm('Are you sure you want to reset all test statuses?')) {
                TestChecklist.reset();
                this.renderRoute('/jt/07-test');
            }
        });
    },
    
    // ==================== SHIP ====================
    renderShip() {
        const allTestsPassed = TestChecklist.areAllChecked();
        
        if (!allTestsPassed) {
            return `
                <div class="ship-locked">
                    <div class="ship-locked-icon">🔒</div>
                    <h2>Shipping Locked</h2>
                    <p>Complete all tests before shipping.</p>
                    <a href="#/jt/07-test" class="btn btn-primary">Go to Test Checklist</a>
                </div>
            `;
        }
        
        return `
            <div class="ship-ready">
                <div class="ship-ready-icon">🚀</div>
                <h2>Ready to Ship!</h2>
                <p>All tests passed. Your application is ready for deployment.</p>
                <button class="btn btn-primary" onclick="alert('Deploying... (This is a demo)')">Deploy Now</button>
            </div>
        `;
    }
};

// ==================== INITIALIZATION ====================

document.addEventListener('DOMContentLoaded', () => {
    // Load persisted data
    Storage.load();
    
    // Generate mock jobs if none exist
    if (AppState.jobs.length === 0) {
        AppState.jobs = generateMockJobs();
        Storage.save();
    }
    
    // Initialize router
    Router.init();
    
    console.log('Job Notification Tracker initialized');
});
