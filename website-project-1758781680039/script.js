import { jsPDF } from 'jspdf'; // Import only for type hinting, CDN handles actual import

// --- Global State ---
let resumeData = {
    personal: {
        name: 'John Doe',
        title: 'Senior Software Engineer',
        email: 'john.doe@example.com',
        phone: '+1 (123) 456-7890',
        linkedin: 'linkedin.com/in/johndoe',
        github: 'github.com/johndoe',
        portfolio: 'johndoe.dev',
        summary: 'Passionate and results-driven Senior Software Engineer with over 7 years of experience in developing robust and scalable web applications. Proficient in JavaScript, React, Node.js, and cloud technologies. Proven ability to lead projects, mentor junior developers, and deliver high-quality solutions in fast-paced environments.'
    },
    education: [
        {
            institution: 'Stanford University',
            degree: 'M.S. in Computer Science',
            fieldOfStudy: 'Artificial Intelligence',
            startDate: 'Sept 2017',
            endDate: 'June 2019',
            description: 'Specialized in machine learning algorithms and natural language processing. Thesis on real-time sentiment analysis.'
        },
        {
            institution: 'University of California, Berkeley',
            degree: 'B.S. in Electrical Engineering and Computer Sciences',
            fieldOfStudy: '',
            startDate: 'Sept 2013',
            endDate: 'May 2017',
            description: 'Graduated with honors. Relevant coursework: Data Structures, Algorithms, Operating Systems, Web Development.'
        }
    ],
    experience: [
        {
            company: 'Tech Solutions Inc.',
            position: 'Senior Software Engineer',
            startDate: 'July 2021',
            endDate: 'Present',
            description: [
                'Led a team of 4 engineers in developing a new microservices architecture using Node.js and AWS Lambda, resulting in a 30% reduction in operational costs.',
                'Designed and implemented a scalable data processing pipeline that handled over 1 million daily transactions, improving system performance by 25%.',
                'Mentored junior developers and conducted code reviews, ensuring adherence to best practices and high code quality.'
            ]
        },
        {
            company: 'Innovate Labs',
            position: 'Software Engineer',
            startDate: 'June 2019',
            endDate: 'June 2021',
            description: [
                'Developed and maintained front-end features for a SaaS platform using React and Redux, significantly enhancing user experience.',
                'Collaborated with product managers and designers to translate requirements into technical specifications and deliver features on time.',
                'Implemented automated testing strategies (unit, integration) that reduced bugs in production by 15%.'
            ]
        }
    ],
    skills: {
        technical: 'JavaScript, TypeScript, React, Node.js, Python, AWS (Lambda, S3, EC2, DynamoDB), PostgreSQL, Docker, Git, REST APIs, GraphQL',
        soft: 'Leadership, Problem-solving, Communication, Teamwork, Agile Methodologies, Project Management, Mentorship',
        languages: 'English (Native), Spanish (Intermediate)'
    },
    projects: [
        {
            title: 'E-commerce Platform',
            technologies: 'React, Node.js, Express, PostgreSQL, Stripe API',
            link: 'https://github.com/johndoe/ecommerce',
            description: [
                'Developed a full-stack e-commerce application with user authentication, product listings, shopping cart, and secure payment processing.',
                'Implemented responsive design for seamless experience across devices and integrated third-party APIs for shipping and analytics.'
            ]
        },
        {
            title: 'Task Management CLI Tool',
            technologies: 'Python, Click CLI',
            link: 'https://github.com/johndoe/task-cli',
            description: [
                'Created a command-line interface tool for managing daily tasks, including adding, deleting, listing, and marking tasks as complete.',
                'Designed with an intuitive interface and robust error handling to enhance developer productivity.'
            ]
        }
    ]
};

let currentTemplate = 'modern'; // Default template
let currentFontPair = 'inter-merriweather'; // Default font pair
let currentColorPrimary = '#4F46E5'; // Default primary color
let currentColorAccent = '#10B981'; // Default accent color

// --- DOM Elements ---
const formEl = document.getElementById('resume-form');
const educationEntriesEl = document.getElementById('education-entries');
const experienceEntriesEl = document.getElementById('experience-entries');
const projectEntriesEl = document.getElementById('project-entries');
const addEducationBtn = document.getElementById('add-education');
const addExperienceBtn = document.getElementById('add-experience');
const addProjectBtn = document.getElementById('add-project');
const resumePreviewContentEl = document.getElementById('resume-preview-content');
const resumeContainerEl = document.getElementById('resume-container');
const templateSelect = document.getElementById('template-select');
const fontSelect = document.getElementById('font-select');
const colorSchemesEl = document.getElementById('color-schemes');
const downloadPdfBtn = document.getElementById('download-pdf');
const shareLinkBtn = document.getElementById('share-link');
const resumeLoadingEl = document.getElementById('resume-loading');


// --- Utility Functions ---
const sanitizeHTML = (str) => {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
};

const debounce = (func, delay) => {
    let timeout;
    return function (...args) {
        const context = this;
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(context, args), delay);
    };
};

// --- Resume Data Management ---
const updateResumeData = (path, value) => {
    const parts = path.split('.');
    let current = resumeData;
    for (let i = 0; i < parts.length - 1; i++) {
        const part = parts[i];
        if (!current[part]) {
            current[part] = {};
        }
        current = current[part];
    }
    current[parts[parts.length - 1]] = value;
    saveToLocalStorage();
    updatePreviewDebounced();
};

const getResumeData = (path) => {
    const parts = path.split('.');
    let current = resumeData;
    for (const part of parts) {
        if (current === undefined || current === null) return undefined;
        current = current[part];
    }
    return current;
};

const loadFromLocalStorage = () => {
    try {
        const storedData = localStorage.getItem('resumeCrafterData');
        const storedTemplate = localStorage.getItem('resumeCrafterTemplate');
        const storedFont = localStorage.getItem('resumeCrafterFont');
        const storedPrimaryColor = localStorage.getItem('resumeCrafterPrimaryColor');
        const storedAccentColor = localStorage.getItem('resumeCrafterAccentColor');

        if (storedData) {
            resumeData = JSON.parse(storedData);
        }
        if (storedTemplate) {
            currentTemplate = storedTemplate;
            templateSelect.value = storedTemplate;
        }
        if (storedFont) {
            currentFontPair = storedFont;
            fontSelect.value = storedFont;
        }
        if (storedPrimaryColor && storedAccentColor) {
            currentColorPrimary = storedPrimaryColor;
            currentColorAccent = storedAccentColor;
            const activeSwatch = document.querySelector(`.color-swatch[data-primary="${currentColorPrimary}"][data-accent="${currentColorAccent}"]`);
            if (activeSwatch) {
                document.querySelector('.color-swatch.active-scheme')?.classList.remove('active-scheme');
                activeSwatch.classList.add('active-scheme');
            }
        }
    } catch (e) {
        console.error("Error loading from local storage:", e);
        // Fallback to default data
    }
};

const saveToLocalStorage = () => {
    try {
        localStorage.setItem('resumeCrafterData', JSON.stringify(resumeData));
        localStorage.setItem('resumeCrafterTemplate', currentTemplate);
        localStorage.setItem('resumeCrafterFont', currentFontPair);
        localStorage.setItem('resumeCrafterPrimaryColor', currentColorPrimary);
        localStorage.setItem('resumeCrafterAccentColor', currentColorAccent);
    } catch (e) {
        console.error("Error saving to local storage:", e);
    }
};

// --- Form & Dynamic Fields ---
const createEducationEntry = (edu = {}, index) => {
    const div = document.createElement('div');
    div.classList.add('form-group');
    div.dataset.index = index; // Store index for removal

    div.innerHTML = `
        <h4 class="text-md font-semibold text-text-dark mb-2">Education Entry #${index + 1}</h4>
        <button type="button" class="btn-remove" aria-label="Remove education entry">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
        </button>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label for="edu-institution-${index}" class="block text-sm font-medium text-text-light mb-1">Institution</label>
                <input type="text" id="edu-institution-${index}" data-resume-field="education.${index}.institution" class="form-input" placeholder="University Name" value="${sanitizeHTML(edu.institution || '')}" required>
            </div>
            <div>
                <label for="edu-degree-${index}" class="block text-sm font-medium text-text-light mb-1">Degree</label>
                <input type="text" id="edu-degree-${index}" data-resume-field="education.${index}.degree" class="form-input" placeholder="e.g., B.S. in Computer Science" value="${sanitizeHTML(edu.degree || '')}" required>
            </div>
            <div>
                <label for="edu-field-${index}" class="block text-sm font-medium text-text-light mb-1">Field of Study</label>
                <input type="text" id="edu-field-${index}" data-resume-field="education.${index}.fieldOfStudy" class="form-input" placeholder="e.g., Software Engineering" value="${sanitizeHTML(edu.fieldOfStudy || '')}">
            </div>
            <div>
                <label for="edu-start-${index}" class="block text-sm font-medium text-text-light mb-1">Start Date</label>
                <input type="text" id="edu-start-${index}" data-resume-field="education.${index}.startDate" class="form-input" placeholder="e.g., Sept 2013" value="${sanitizeHTML(edu.startDate || '')}">
            </div>
            <div>
                <label for="edu-end-${index}" class="block text-sm font-medium text-text-light mb-1">End Date</label>
                <input type="text" id="edu-end-${index}" data-resume-field="education.${index}.endDate" class="form-input" placeholder="e.g., May 2017 (or Present)" value="${sanitizeHTML(edu.endDate || '')}">
            </div>
            <div class="md:col-span-2">
                <label for="edu-description-${index}" class="block text-sm font-medium text-text-light mb-1">Description (Optional)</label>
                <textarea id="edu-description-${index}" data-resume-field="education.${index}.description" rows="2" class="form-input" placeholder="Key courses, achievements, honors etc.">${sanitizeHTML(edu.description || '')}</textarea>
            </div>
        </div>
    `;
    div.querySelector('.btn-remove').addEventListener('click', () => removeEntry(div, 'education', index));
    return div;
};

const createExperienceEntry = (exp = {}, index) => {
    const div = document.createElement('div');
    div.classList.add('form-group');
    div.dataset.index = index;

    const descriptionHtml = (exp.description || []).map(item => `<li>${sanitizeHTML(item)}</li>`).join('');

    div.innerHTML = `
        <h4 class="text-md font-semibold text-text-dark mb-2">Experience Entry #${index + 1}</h4>
        <button type="button" class="btn-remove" aria-label="Remove experience entry">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
        </button>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label for="exp-company-${index}" class="block text-sm font-medium text-text-light mb-1">Company</label>
                <input type="text" id="exp-company-${index}" data-resume-field="experience.${index}.company" class="form-input" placeholder="Company Name" value="${sanitizeHTML(exp.company || '')}" required>
            </div>
            <div>
                <label for="exp-position-${index}" class="block text-sm font-medium text-text-light mb-1">Position</label>
                <input type="text" id="exp-position-${index}" data-resume-field="experience.${index}.position" class="form-input" placeholder="Job Title" value="${sanitizeHTML(exp.position || '')}" required>
            </div>
            <div>
                <label for="exp-start-${index}" class="block text-sm font-medium text-text-light mb-1">Start Date</label>
                <input type="text" id="exp-start-${index}" data-resume-field="experience.${index}.startDate" class="form-input" placeholder="e.g., June 2019" value="${sanitizeHTML(exp.startDate || '')}">
            </div>
            <div>
                <label for="exp-end-${index}" class="block text-sm font-medium text-text-light mb-1">End Date</label>
                <input type="text" id="exp-end-${index}" data-resume-field="experience.${index}.endDate" class="form-input" placeholder="e.g., Present" value="${sanitizeHTML(exp.endDate || '')}">
            </div>
            <div class="md:col-span-2">
                <label for="exp-description-${index}" class="block text-sm font-medium text-text-light mb-1">Responsibilities/Achievements (one per line)</label>
                <textarea id="exp-description-${index}" data-resume-field="experience.${index}.description" rows="4" class="form-input" placeholder="Developed new features...&#10;Led a team of...&#10;Achieved X result...">${(exp.description || []).join('\n')}</textarea>
            </div>
        </div>
    `;
    div.querySelector('.btn-remove').addEventListener('click', () => removeEntry(div, 'experience', index));
    return div;
};

const createProjectEntry = (proj = {}, index) => {
    const div = document.createElement('div');
    div.classList.add('form-group');
    div.dataset.index = index;

    div.innerHTML = `
        <h4 class="text-md font-semibold text-text-dark mb-2">Project Entry #${index + 1}</h4>
        <button type="button" class="btn-remove" aria-label="Remove project entry">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
        </button>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label for="proj-title-${index}" class="block text-sm font-medium text-text-light mb-1">Project Title</label>
                <input type="text" id="proj-title-${index}" data-resume-field="projects.${index}.title" class="form-input" placeholder="My Awesome Project" value="${sanitizeHTML(proj.title || '')}" required>
            </div>
            <div>
                <label for="proj-technologies-${index}" class="block text-sm font-medium text-text-light mb-1">Technologies Used</label>
                <input type="text" id="proj-technologies-${index}" data-resume-field="projects.${index}.technologies" class="form-input" placeholder="React, Node.js, MongoDB" value="${sanitizeHTML(proj.technologies || '')}">
            </div>
            <div class="md:col-span-2">
                <label for="proj-link-${index}" class="block text-sm font-medium text-text-light mb-1">Project Link (GitHub/Demo)</label>
                <input type="url" id="proj-link-${index}" data-resume-field="projects.${index}.link" class="form-input" placeholder="https://github.com/user/project" value="${sanitizeHTML(proj.link || '')}">
            </div>
            <div class="md:col-span-2">
                <label for="proj-description-${index}" class="block text-sm font-medium text-text-light mb-1">Description (one per line)</label>
                <textarea id="proj-description-${index}" data-resume-field="projects.${index}.description" rows="3" class="form-input" placeholder="Built a responsive UI...&#10;Integrated API...">${(proj.description || []).join('\n')}</textarea>
            </div>
        </div>
    `;
    div.querySelector('.btn-remove').addEventListener('click', () => removeEntry(div, 'projects', index));
    return div;
};

const removeEntry = (el, type, index) => {
    el.classList.add('form-group-removed'); // Add animation class
    setTimeout(() => {
        el.remove();
        resumeData[type].splice(index, 1);
        saveToLocalStorage();
        renderDynamicFields(); // Re-render to update indices and fields
        updatePreviewDebounced();
    }, 300); // Match animation duration
};

const renderDynamicFields = () => {
    // Education
    educationEntriesEl.innerHTML = '';
    resumeData.education.forEach((edu, index) => {
        educationEntriesEl.appendChild(createEducationEntry(edu, index));
    });

    // Experience
    experienceEntriesEl.innerHTML = '';
    resumeData.experience.forEach((exp, index) => {
        experienceEntriesEl.appendChild(createExperienceEntry(exp, index));
    });

    // Projects
    projectEntriesEl.innerHTML = '';
    resumeData.projects.forEach((proj, index) => {
        projectEntriesEl.appendChild(createProjectEntry(proj, index));
    });

    // Attach event listeners to newly created input fields
    document.querySelectorAll('.form-input[data-resume-field]').forEach(input => {
        if (!input._hasEventListener) { // Prevent adding multiple listeners
            input.addEventListener('input', handleFormInput);
            input._hasEventListener = true;
        }
    });
};

const handleFormInput = (event) => {
    const input = event.target;
    const fieldPath = input.dataset.resumeField;
    let value = input.value;

    // Special handling for textarea descriptions (split by new line)
    if (fieldPath.includes('description') && input.tagName === 'TEXTAREA') {
        value = value.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    }
    updateResumeData(fieldPath, value);
};

// --- Resume Preview Generation ---
const generateResumeHTML = (data) => {
    const p = data.personal;
    const skills = data.skills;

    // Contact Info HTML
    const contactLinks = [];
    if (p.email) contactLinks.push(`<span class="flex items-center"><svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg><a href="mailto:${p.email}">${sanitizeHTML(p.email)}</a></span>`);
    if (p.phone) contactLinks.push(`<span class="flex items-center"><svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>${sanitizeHTML(p.phone)}</span>`);
    if (p.linkedin) contactLinks.push(`<span class="flex items-center"><svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.535-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg><a href="${p.linkedin}" target="_blank" rel="noopener noreferrer">${sanitizeHTML(p.linkedin.replace(/^(https?:\/\/)?(www\.)?linkedin\.com\/in\//, 'in/'))}</a></span>`);
    if (p.github) contactLinks.push(`<span class="flex items-center"><svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.418 2.865 8.18 6.839 9.504.475.087.641-.207.641-.456 0-.223-.008-.752-.015-1.397-2.77.608-3.35-1.34-3.35-1.34-.453-1.15-.11-1.46-.11-1.46.38-.26.029-.253.029-.253.42.028.641.213.641.213.375.64.982.454 1.223.348.038-.27.147-.454.267-.557-1.047-.118-2.155-.523-2.155-2.336 0-.515.183-.938.483-1.267-.048-.119-.208-.601.04-.125 0 0 .392.126 1.287.485.37-.103.76-.154 1.146-.157.386.002.776.054 1.146.157.895-.359 1.287-.485 1.287-.485.25.476.09.806.04.925.297.329.483.752.483 1.267 0 1.818-1.11 2.217-2.164 2.333.151.13.29.38.29.757 0 1.05-.009 1.9-.009 2.154 0 .25.163.551.644.453C19.135 20.198 22 16.43 22 12.017 22 6.484 17.523 2 12 2z" clip-rule="evenodd"/></svg><a href="${p.github}" target="_blank" rel="noopener noreferrer">${sanitizeHTML(p.github.replace(/^(https?:\/\/)?(www\.)?github\.com\//, 'github.com/'))}</a></span>`);
    if (p.portfolio) contactLinks.push(`<span class="flex items-center"><svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg><a href="${p.portfolio}" target="_blank" rel="noopener noreferrer">${sanitizeHTML(p.portfolio.replace(/^(https?:\/\/)?(www\.)?/, ''))}</a></span>`);

    // Skills HTML
    const renderSkills = (skillString) => skillString ? `<ul>${skillString.split(',').map(s => `<li>${sanitizeHTML(s.trim())}</li>`).join('')}</ul>` : '';

    const educationHtml = data.education.map(edu => `
        <div class="resume-entry">
            <h4>${sanitizeHTML(edu.degree)} ${edu.fieldOfStudy ? `in ${sanitizeHTML(edu.fieldOfStudy)}` : ''}</h4>
            <div class="meta">
                <span>${sanitizeHTML(edu.institution)}</span>
                <span class="dates">${sanitizeHTML(edu.startDate)} - ${sanitizeHTML(edu.endDate)}</span>
            </div>
            ${edu.description ? `<p class="description">${sanitizeHTML(edu.description)}</p>` : ''}
        </div>
    `).join('');

    const experienceHtml = data.experience.map(exp => `
        <div class="resume-entry">
            <h4>${sanitizeHTML(exp.position)}</h4>
            <div class="meta">
                <span>${sanitizeHTML(exp.company)}</span>
                <span class="dates">${sanitizeHTML(exp.startDate)} - ${sanitizeHTML(exp.endDate)}</span>
            </div>
            ${exp.description && exp.description.length > 0 ? `
                <div class="description">
                    <ul>
                        ${exp.description.map(item => `<li>${sanitizeHTML(item)}</li>`).join('')}
                    </ul>
                </div>
            ` : ''}
        </div>
    `).join('');

    const projectsHtml = data.projects.map(proj => `
        <div class="resume-entry resume-project">
            <h4>${sanitizeHTML(proj.title)}</h4>
            <div class="meta">
                <span>${sanitizeHTML(proj.technologies)}</span>
                ${proj.link ? `<span><a href="${proj.link}" target="_blank" rel="noopener noreferrer">View Project</a></span>` : ''}
            </div>
            ${proj.description && proj.description.length > 0 ? `
                <div class="description">
                    <ul>
                        ${proj.description.map(item => `<li>${sanitizeHTML(item)}</li>`).join('')}
                    </ul>
                </div>
            ` : ''}
        </div>
    `).join('');

    // Template specific rendering logic
    let contentHtml = '';
    if (currentTemplate === 'modern') {
        contentHtml = `
            <div class="resume-header">
                <h1 class="text-text-dark">${sanitizeHTML(p.name)}</h1>
                <p class="title text-primary">${sanitizeHTML(p.title)}</p>
                <div class="resume-contact-info text-text-light">
                    ${contactLinks.join('')}
                </div>
            </div>

            <div class="resume-section resume-summary">
                <h2>Summary</h2>
                <p>${sanitizeHTML(p.summary)}</p>
            </div>

            ${experienceHtml ? `
                <div class="resume-section">
                    <h2>Work Experience</h2>
                    ${experienceHtml}
                </div>
            ` : ''}

            ${educationHtml ? `
                <div class="resume-section">
                    <h2>Education</h2>
                    ${educationHtml}
                </div>
            ` : ''}

            ${projectsHtml ? `
                <div class="resume-section">
                    <h2>Projects</h2>
                    ${projectsHtml}
                </div>
            ` : ''}

            <div class="resume-section resume-skills">
                <h2>Skills</h2>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                    ${skills.technical ? `
                        <div>
                            <h3 class="text-text-dark text-sm font-semibold mb-1">Technical Skills</h3>
                            ${renderSkills(skills.technical)}
                        </div>
                    ` : ''}
                    ${skills.soft ? `
                        <div>
                            <h3 class="text-text-dark text-sm font-semibold mb-1">Soft Skills</h3>
                            ${renderSkills(skills.soft)}
                        </div>
                    ` : ''}
                    ${skills.languages ? `
                        <div>
                            <h3 class="text-text-dark text-sm font-semibold mb-1">Languages</h3>
                            ${renderSkills(skills.languages)}
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    } else if (currentTemplate === 'minimal') {
        contentHtml = `
            <div class="resume-header">
                <h1>${sanitizeHTML(p.name)}</h1>
                <p class="title">${sanitizeHTML(p.title)}</p>
                <div class="resume-contact-info">
                    ${contactLinks.join('<span class="mx-2 text-primary">|</span>')}
                </div>
            </div>

            ${p.summary ? `
                <div class="resume-section resume-summary">
                    <p>${sanitizeHTML(p.summary)}</p>
                </div>
            ` : ''}

            ${experienceHtml ? `
                <div class="resume-section">
                    <h2>Work Experience</h2>
                    ${experienceHtml}
                </div>
            ` : ''}

            ${projectsHtml ? `
                <div class="resume-section">
                    <h2>Projects</h2>
                    ${projectsHtml}
                </div>
            ` : ''}

            ${educationHtml ? `
                <div class="resume-section">
                    <h2>Education</h2>
                    ${educationHtml}
                </div>
            ` : ''}
            
            <div class="resume-section resume-skills">
                <h2>Skills</h2>
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-2">
                    ${skills.technical ? `
                        <div>
                            <h3 class="text-sm font-semibold mb-1 text-text-dark">Technical</h3>
                            ${renderSkills(skills.technical)}
                        </div>
                    ` : ''}
                    ${skills.soft ? `
                        <div>
                            <h3 class="text-sm font-semibold mb-1 text-text-dark">Soft Skills</h3>
                            ${renderSkills(skills.soft)}
                        </div>
                    ` : ''}
                    ${skills.languages ? `
                        <div>
                            <h3 class="text-sm font-semibold mb-1 text-text-dark">Languages</h3>
                            ${renderSkills(skills.languages)}
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    } else if (currentTemplate === 'classic') {
        contentHtml = `
            <div class="resume-header">
                <h1>${sanitizeHTML(p.name)}</h1>
                <p class="title">${sanitizeHTML(p.title)}</p>
            </div>

            <div class="resume-summary">
                <p>${sanitizeHTML(p.summary)}</p>
            </div>

            <div class="left-column">
                <div class="resume-section">
                    <h2>Contact</h2>
                    <div class="resume-contact-info">
                        ${contactLinks.join('')}
                    </div>
                </div>

                ${skills.technical || skills.soft || skills.languages ? `
                    <div class="resume-section resume-skills">
                        <h2>Skills</h2>
                        ${skills.technical ? `
                            <div>
                                <h3 class="text-sm font-semibold mb-1 text-text-dark">Technical</h3>
                                ${renderSkills(skills.technical)}
                            </div>
                        ` : ''}
                        ${skills.soft ? `
                            <div>
                                <h3 class="text-sm font-semibold mb-1 text-text-dark">Soft Skills</h3>
                                ${renderSkills(skills.soft)}
                            </div>
                        ` : ''}
                        ${skills.languages ? `
                            <div>
                                <h3 class="text-sm font-semibold mb-1 text-text-dark">Languages</h3>
                                ${renderSkills(skills.languages)}
                            </div>
                        ` : ''}
                    </div>
                ` : ''}
            </div>

            <div class="right-column">
                ${experienceHtml ? `
                    <div class="resume-section">
                        <h2>Experience</h2>
                        ${experienceHtml}
                    </div>
                ` : ''}

                ${projectsHtml ? `
                    <div class="resume-section">
                        <h2>Projects</h2>
                        ${projectsHtml}
                    </div>
                ` : ''}

                ${educationHtml ? `
                    <div class="resume-section">
                        <h2>Education</h2>
                        ${educationHtml}
                    </div>
                ` : ''}
            </div>
        `;
    }

    resumePreviewContentEl.innerHTML = contentHtml;
};

const applyStyling = () => {
    // Apply template class
    resumeContainerEl.className = ''; // Clear previous classes
    resumeContainerEl.classList.add('relative', 'bg-white', 'shadow-xl', 'rounded-lg', 'mx-auto', 'w-full', 'max-w-[800px]', 'min-h-[1000px]', 'overflow-hidden', `resume-template-${currentTemplate}`);

    // Apply font styles
    let fontPrimary = '';
    let fontSecondary = '';
    let fontLink = '';

    switch (currentFontPair) {
        case 'inter-merriweather':
            fontPrimary = "'Inter', sans-serif";
            fontSecondary = "'Merriweather', serif";
            fontLink = "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Merriweather:wght@400;700&display=swap";
            break;
        case 'opensans-roboto':
            fontPrimary = "'Open Sans', sans-serif";
            fontSecondary = "'Roboto', sans-serif";
            fontLink = "https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;600;700&family=Roboto:wght@300;400;500;700&display=swap";
            break;
        case 'montserrat-lato':
            fontPrimary = "'Montserrat', sans-serif";
            fontSecondary = "'Lato', sans-serif";
            fontLink = "https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700&family=Lato:wght@400;700&display=swap";
            break;
        case 'raleway-lora':
            fontPrimary = "'Raleway', sans-serif";
            fontSecondary = "'Lora', serif";
            fontLink = "https://fonts.googleapis.com/css2?family=Raleway:wght@400;600;700&family=Lora:wght@400;700&display=swap";
            break;
        default: // Fallback
            fontPrimary = "'Inter', sans-serif";
            fontSecondary = "'Merriweather', serif";
            fontLink = "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Merriweather:wght@400;700&display=swap";
    }

    // Load Google Font if not already loaded (simple check, not robust)
    if (!document.head.querySelector(`link[href="${fontLink}"]`)) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = fontLink;
        document.head.appendChild(link);
    }

    document.documentElement.style.setProperty('--font-primary', fontPrimary);
    document.documentElement.style.setProperty('--font-secondary', fontSecondary);

    // Apply color variables to document root for Tailwind to pick up and custom CSS
    document.documentElement.style.setProperty('--color-primary', currentColorPrimary);
    document.documentElement.style.setProperty('--color-accent', currentColorAccent);
};

const updatePreview = () => {
    applyStyling();
    generateResumeHTML(resumeData);
};
const updatePreviewDebounced = debounce(updatePreview, 150);


// --- PDF Generation ---
const showLoading = (show) => {
    if (show) {
        resumeLoadingEl.classList.remove('opacity-0', 'pointer-events-none');
        downloadPdfBtn.classList.add('btn-loading');
        downloadPdfBtn.innerHTML = '<span class="spinner"></span> Generating PDF...';
    } else {
        resumeLoadingEl.classList.add('opacity-0', 'pointer-events-none');
        downloadPdfBtn.classList.remove('btn-loading');
        downloadPdfBtn.innerHTML = '<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.293a1 1 0 01-1.414 0z" clip-rule="evenodd"></path></svg> Download PDF';
    }
};

const downloadPDF = async () => {
    showLoading(true);
    // Temporarily adjust resume container width for PDF if needed for consistency
    // Note: html2canvas is highly sensitive to CSS, ensuring consistent styling
    // between screen and PDF output can be tricky.
    const originalWidth = resumeContainerEl.style.width;
    const originalMaxWidth = resumeContainerEl.style.maxWidth;
    resumeContainerEl.style.width = '800px'; // Set a fixed width for consistent PDF output
    resumeContainerEl.style.maxWidth = '800px';
    
    // Add a temporary class to ensure no scrollbars or other interference
    resumeContainerEl.classList.add('pdf-export-mode');

    try {
        const canvas = await html2canvas(resumeContainerEl, {
            scale: 2, // Increase scale for better resolution
            useCORS: true,
            windowWidth: resumeContainerEl.scrollWidth,
            windowHeight: resumeContainerEl.scrollHeight
        });

        const imgData = canvas.toDataURL('image/jpeg', 0.9);
        const imgWidth = 210; // A4 width in mm
        const pageHeight = 297; // A4 height in mm
        const imgHeight = canvas.height * imgWidth / canvas.width;
        let heightLeft = imgHeight;

        const pdf = new jsPDF('p', 'mm', 'a4');
        let position = 0;

        pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        while (heightLeft >= 0) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
        }

        pdf.save(`${sanitizeHTML(resumeData.personal.name || 'Resume')}.pdf`);

    } catch (error) {
        console.error("Error generating PDF:", error);
        alert('Failed to generate PDF. Please try again.');
    } finally {
        resumeContainerEl.style.width = originalWidth; // Restore original styles
        resumeContainerEl.style.maxWidth = originalMaxWidth;
        resumeContainerEl.classList.remove('pdf-export-mode');
        showLoading(false);
    }
};

// --- Share Link ---
const generateShareLink = () => {
    try {
        const encodedData = btoa(encodeURIComponent(JSON.stringify(resumeData)));
        const encodedTemplate = btoa(currentTemplate);
        const encodedFont = btoa(currentFontPair);
        const encodedPrimary = btoa(currentColorPrimary);
        const encodedAccent = btoa(currentColorAccent);

        const shareUrl = `${window.location.origin}${window.location.pathname}?data=${encodedData}&template=${encodedTemplate}&font=${encodedFont}&primary=${encodedPrimary}&accent=${encodedAccent}`;

        navigator.clipboard.writeText(shareUrl)
            .then(() => {
                alert('Share link copied to clipboard! This link contains your resume data.');
            })
            .catch(err => {
                console.error('Failed to copy share link: ', err);
                prompt('Copy this link to share:', shareUrl);
            });
    } catch (e) {
        console.error("Error generating share link:", e);
        alert('Failed to generate share link.');
    }
};

const loadFromShareLink = () => {
    const params = new URLSearchParams(window.location.search);
    const dataParam = params.get('data');
    const templateParam = params.get('template');
    const fontParam = params.get('font');
    const primaryParam = params.get('primary');
    const accentParam = params.get('accent');

    if (dataParam) {
        try {
            const decodedData = JSON.parse(decodeURIComponent(atob(dataParam)));
            resumeData = decodedData;
            console.log('Resume data loaded from URL.');
        } catch (e) {
            console.error("Error decoding resume data from URL:", e);
        }
    }
    if (templateParam) {
        try {
            currentTemplate = atob(templateParam);
            templateSelect.value = currentTemplate;
        } catch (e) { console.error("Error decoding template from URL:", e); }
    }
    if (fontParam) {
        try {
            currentFontPair = atob(fontParam);
            fontSelect.value = currentFontPair;
        } catch (e) { console.error("Error decoding font from URL:", e); }
    }
    if (primaryParam && accentParam) {
        try {
            currentColorPrimary = atob(primaryParam);
            currentColorAccent = atob(accentParam);
            const activeSwatch = document.querySelector(`.color-swatch[data-primary="${currentColorPrimary}"][data-accent="${currentColorAccent}"]`);
            if (activeSwatch) {
                document.querySelector('.color-swatch.active-scheme')?.classList.remove('active-scheme');
                activeSwatch.classList.add('active-scheme');
            }
        } catch (e) { console.error("Error decoding colors from URL:", e); }
    }
};

// --- Event Listeners ---
const attachEventListeners = () => {
    // Input fields for personal details and skills
    document.querySelectorAll('.form-input[data-resume-field]:not([data-resume-field^="education."]):not([data-resume-field^="experience."]):not([data-resume-field^="projects."])')
        .forEach(input => {
            input.value = getResumeData(input.dataset.resumeField) || '';
            if (!input._hasEventListener) {
                input.addEventListener('input', handleFormInput);
                input._hasEventListener = true;
            }
        });

    addEducationBtn.addEventListener('click', () => {
        resumeData.education.push({});
        renderDynamicFields();
        updatePreviewDebounced();
    });
    addExperienceBtn.addEventListener('click', () => {
        resumeData.experience.push({});
        renderDynamicFields();
        updatePreviewDebounced();
    });
    addProjectBtn.addEventListener('click', () => {
        resumeData.projects.push({});
        renderDynamicFields();
        updatePreviewDebounced();
    });

    templateSelect.addEventListener('change', (e) => {
        currentTemplate = e.target.value;
        saveToLocalStorage();
        updatePreview(); // No debounce here, immediate change expected
    });

    fontSelect.addEventListener('change', (e) => {
        currentFontPair = e.target.value;
        saveToLocalStorage();
        updatePreview(); // No debounce here
    });

    colorSchemesEl.addEventListener('click', (e) => {
        const swatch = e.target.closest('.color-swatch');
        if (swatch) {
            document.querySelector('.color-swatch.active-scheme')?.classList.remove('active-scheme');
            swatch.classList.add('active-scheme');
            currentColorPrimary = swatch.dataset.primary;
            currentColorAccent = swatch.dataset.accent;
            saveToLocalStorage();
            updatePreview(); // No debounce here
        }
    });

    downloadPdfBtn.addEventListener('click', downloadPDF);
    shareLinkBtn.addEventListener('click', generateShareLink);
};


// --- Initialisation ---
document.addEventListener('DOMContentLoaded', () => {
    loadFromLocalStorage(); // Load preferences and data first
    loadFromShareLink(); // Override with share link data if present
    
    attachEventListeners();
    renderDynamicFields(); // Render all dynamic form fields based on loaded data
    updatePreview(); // Initial render of the resume preview
});

// Polyfill for Element.closest for older browsers (if needed, Tailwind/modern JS target usually doesn't)
if (!Element.prototype.matches) {
    Element.prototype.matches = Element.prototype.msMatchesSelector || Element.prototype.webkitMatchesSelector;
}
if (!Element.prototype.closest) {
    Element.prototype.closest = function(s) {
        var el = this;
        do {
            if (el.matches(s)) return el;
            el = el.parentElement || el.parentNode;
        } while (el !== null && el.nodeType === 1);
        return null;
    };
}