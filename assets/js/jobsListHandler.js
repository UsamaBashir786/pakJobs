// assets/js/jobsListHandler.js - Display and Filter Jobs

document.addEventListener('DOMContentLoaded', function() {
    const jobsContainer = document.getElementById('jobsContainer');
    const paginationContainer = document.getElementById('pagination');
    const searchForm = document.getElementById('searchForm');
    const filterForm = document.getElementById('filterForm');
    
    if (!jobsContainer) return;

    let currentPage = 1;
    let currentFilters = {};

    // Load jobs on page load
    loadJobs();

    // Search functionality
    if (searchForm) {
        searchForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const searchInput = document.getElementById('searchInput');
            currentFilters.search = searchInput.value.trim();
            currentPage = 1;
            loadJobs();
        });
    }

    // Filter functionality
    if (filterForm) {
        filterForm.addEventListener('change', function() {
            const formData = new FormData(filterForm);
            currentFilters = Object.fromEntries(formData.entries());
            currentPage = 1;
            loadJobs();
        });

        // Clear filters button
        const clearFiltersBtn = document.getElementById('clearFilters');
        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', function() {
                filterForm.reset();
                currentFilters = {};
                currentPage = 1;
                loadJobs();
            });
        }
    }

    // Load jobs from API
    async function loadJobs() {
        try {
            const filters = {
                ...currentFilters,
                page: currentPage,
                limit: 20
            };

            const result = await api.listJobs(filters);

            if (result.status) {
                displayJobs(result.data);
                displayPagination(result.pagination);
            } else {
                showNoResults();
            }
        } catch (error) {
            toast('Failed to load jobs: ' + error.message, 'danger');
            showError();
        }
    }

    // Display jobs in the container
    function displayJobs(jobs) {
        if (!jobs || jobs.length === 0) {
            showNoResults();
            return;
        }

        jobsContainer.innerHTML = jobs.map(job => createJobCard(job)).join('');
    }

    // Create job card HTML
    function createJobCard(job) {
        const salary = job.salary_min && job.salary_max 
            ? `$${formatNumber(job.salary_min)} - $${formatNumber(job.salary_max)}`
            : 'Salary not specified';

        const timeAgo = getTimeAgo(job.created_at);

        return `
            <div class="job-card" data-job-id="${job.id}">
                <div class="job-card-header">
                    ${job.logo_url ? `<img src="${job.logo_url}" alt="${job.company}" class="company-logo">` : ''}
                    <div class="job-card-info">
                        <h3 class="job-title">
                            <a href="/job-detail.html?id=${job.id}">${escapeHtml(job.title)}</a>
                        </h3>
                        <p class="company-name">${escapeHtml(job.company)}</p>
                    </div>
                </div>
                
                <div class="job-card-body">
                    <div class="job-meta">
                        <span class="job-type badge badge-${getJobTypeBadge(job.job_type)}">
                            ${job.job_type}
                        </span>
                        <span class="job-location">
                            <i class="fas fa-map-marker-alt"></i> ${escapeHtml(job.location)}
                        </span>
                        <span class="job-remote">
                            <i class="fas fa-laptop-house"></i> ${job.remote_type}
                        </span>
                    </div>
                    
                    <p class="job-description">${escapeHtml(job.description)}</p>
                    
                    <div class="job-details">
                        <span class="job-category">
                            <i class="fas fa-tag"></i> ${escapeHtml(job.category)}
                        </span>
                        <span class="job-experience">
                            <i class="fas fa-briefcase"></i> ${job.experience_level}
                        </span>
                        <span class="job-salary">
                            <i class="fas fa-dollar-sign"></i> ${salary}
                        </span>
                    </div>
                </div>
                
                <div class="job-card-footer">
                    <span class="job-time">${timeAgo}</span>
                    <div class="job-actions">
                        <button class="btn btn-sm btn-outline save-job-btn" data-job-id="${job.id}">
                            <i class="far fa-bookmark"></i> Save
                        </button>
                        <a href="/job-detail.html?id=${job.id}" class="btn btn-sm btn-primary">
                            View Details
                        </a>
                    </div>
                </div>
            </div>
        `;
    }

    // Display pagination
    function displayPagination(pagination) {
        if (!paginationContainer || !pagination) return;

        const { page, pages, total } = pagination;

        if (pages <= 1) {
            paginationContainer.innerHTML = '';
            return;
        }

        let html = '<ul class="pagination">';

        // Previous button
        html += `
            <li class="page-item ${page === 1 ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${page - 1}">Previous</a>
            </li>
        `;

        // Page numbers
        const startPage = Math.max(1, page - 2);
        const endPage = Math.min(pages, page + 2);

        if (startPage > 1) {
            html += `<li class="page-item"><a class="page-link" href="#" data-page="1">1</a></li>`;
            if (startPage > 2) {
                html += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
            }
        }

        for (let i = startPage; i <= endPage; i++) {
            html += `
                <li class="page-item ${i === page ? 'active' : ''}">
                    <a class="page-link" href="#" data-page="${i}">${i}</a>
                </li>
            `;
        }

        if (endPage < pages) {
            if (endPage < pages - 1) {
                html += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
            }
            html += `<li class="page-item"><a class="page-link" href="#" data-page="${pages}">${pages}</a></li>`;
        }

        // Next button
        html += `
            <li class="page-item ${page === pages ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${page + 1}">Next</a>
            </li>
        `;

        html += '</ul>';
        html += `<div class="pagination-info">Showing page ${page} of ${pages} (${total} total jobs)</div>`;

        paginationContainer.innerHTML = html;

        // Add click handlers
        paginationContainer.querySelectorAll('[data-page]').forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const newPage = parseInt(this.getAttribute('data-page'));
                if (newPage > 0 && newPage <= pages) {
                    currentPage = newPage;
                    loadJobs();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }
            });
        });
    }

    // Show no results message
    function showNoResults() {
        jobsContainer.innerHTML = `
            <div class="no-results">
                <i class="fas fa-search fa-3x"></i>
                <h3>No jobs found</h3>
                <p>Try adjusting your search or filters</p>
            </div>
        `;
        if (paginationContainer) paginationContainer.innerHTML = '';
    }

    // Show error message
    function showError() {
        jobsContainer.innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-circle fa-3x"></i>
                <h3>Error loading jobs</h3>
                <p>Please try again later</p>
                <button class="btn btn-primary" onclick="location.reload()">Retry</button>
            </div>
        `;
    }

    // Helper functions
    function getJobTypeBadge(type) {
        const badges = {
            'full-time': 'primary',
            'part-time': 'info',
            'contract': 'warning',
            'freelance': 'success',
            'internship': 'secondary'
        };
        return badges[type] || 'secondary';
    }

    function formatNumber(num) {
        return new Intl.NumberFormat().format(num);
    }

    function getTimeAgo(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const seconds = Math.floor((now - date) / 1000);

        const intervals = {
            year: 31536000,
            month: 2592000,
            week: 604800,
            day: 86400,
            hour: 3600,
            minute: 60
        };

        for (const [unit, secondsInUnit] of Object.entries(intervals)) {
            const interval = Math.floor(seconds / secondsInUnit);
            if (interval >= 1) {
                return `${interval} ${unit}${interval > 1 ? 's' : ''} ago`;
            }
        }

        return 'Just now';
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
});