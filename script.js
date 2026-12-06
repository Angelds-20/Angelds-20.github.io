document.addEventListener('DOMContentLoaded', () => {
    /* ==========================================================================
       SPA TAB ROUTING SYSTEM
       ========================================================================== */
    const tabLinks = document.querySelectorAll('.tab-link');
    
    function initRouter() {
        let hash = window.location.hash.replace('#', '');
        if (!hash || !['inicio', 'proyectos', 'competencias', 'sobre-mi', 'contacto'].includes(hash)) {
            hash = 'inicio';
        }
        switchTab(hash);
    }

    function switchTab(tabId) {
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });

        const targetTab = document.getElementById('tab-' + tabId);
        if (targetTab) {
            targetTab.classList.add('active');
        }

        tabLinks.forEach(link => {
            if (link.getAttribute('data-tab') === tabId) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        // Optimización de rendimiento: video sólo reproduce si está en la pestaña de proyectos
        const cleardoseVideo = document.querySelector('video[src="assets/cleardose.mp4"]');
        if (cleardoseVideo) {
            if (tabId === 'proyectos') {
                cleardoseVideo.play().catch(() => {});
            } else {
                cleardoseVideo.pause();
            }
        }
    }

    tabLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const tabId = link.getAttribute('data-tab');
            window.location.hash = tabId;
        });
    });

    window.addEventListener('hashchange', initRouter);
    initRouter();


    /* ==========================================================================
       LIVE SYSTEM MONITOR
       ========================================================================== */
    const uptimeVal = document.getElementById('monitor-uptime');
    const cpuText = document.getElementById('monitor-cpu-text');
    const cpuBar = document.getElementById('monitor-cpu-bar');
    const memText = document.getElementById('monitor-mem-text');
    const memBar = document.getElementById('monitor-mem-bar');

    let startTime = Date.now();
    let uptimeOffset = 18 * 24 * 3600 + 5 * 3600 + 43 * 60 + 12;

    function updateUptime() {
        let elapsed = Math.floor((Date.now() - startTime) / 1000) + uptimeOffset;
        let days = Math.floor(elapsed / (24 * 3600));
        let hours = Math.floor((elapsed % (24 * 3600)) / 3600);
        let minutes = Math.floor((elapsed % 3600) / 60);
        let seconds = elapsed % 60;
        
        if (uptimeVal) {
            uptimeVal.textContent = `${days}d ${hours.toString().padStart(2, '0')}h ${minutes.toString().padStart(2, '0')}m ${seconds.toString().padStart(2, '0')}s`;
        }
    }

    function updateStats() {
        let cpu = (Math.random() * 15.0 + 3.0).toFixed(1);
        let mem = (Math.random() * 1.5 + 38.0).toFixed(1);

        if (cpuText && cpuBar) {
            cpuText.textContent = `${cpu}%`;
            cpuBar.style.width = `${cpu}%`;
        }
        if (memText && memBar) {
            memText.textContent = `${mem}%`;
            memBar.style.width = `${mem}%`;
        }
    }

    setInterval(updateUptime, 1000);
    setInterval(updateStats, 2000);
    updateUptime();
    updateStats();


    /* ==========================================================================
       PROJECTS PAGINATION & FILTERING LOGIC
       ========================================================================== */
    const projectsContainer = document.getElementById('projects-container');
    const paginationControls = document.getElementById('pagination-controls');
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    let allProjectCards = [];
    let currentPage = 1;
    let currentFilter = 'all';
    const PROJECTS_PER_PAGE = 4;

    // Load static HTML project cards into memory on load
    if (projectsContainer) {
        const cards = projectsContainer.querySelectorAll('.project-card');
        cards.forEach(card => {
            allProjectCards.push(card);
        });
        
        // Initial render
        updateProjectsView();
    }

    // Filter handlers
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            currentFilter = btn.getAttribute('data-filter');
            currentPage = 1; // Reset to page 1 on filter
            updateProjectsView();
        });
    });

    function updateProjectsView() {
        if (!projectsContainer) return;

        // Clear container
        projectsContainer.innerHTML = '';

        // Filter cards in memory
        const filteredCards = allProjectCards.filter(card => {
            if (currentFilter === 'all') return true;
            return card.getAttribute('data-category') === currentFilter;
        });

        // Calculate pages
        const totalPages = Math.ceil(filteredCards.length / PROJECTS_PER_PAGE);
        if (currentPage > totalPages && totalPages > 0) {
            currentPage = totalPages;
        }

        // Slice cards
        const startIndex = (currentPage - 1) * PROJECTS_PER_PAGE;
        const endIndex = startIndex + PROJECTS_PER_PAGE;
        const pageCards = filteredCards.slice(startIndex, endIndex);

        // Append to UI
        if (pageCards.length === 0) {
            projectsContainer.innerHTML = '<div class="no-projects-message">No se encontraron proyectos en esta categoría.</div>';
        } else {
            pageCards.forEach(card => {
                projectsContainer.appendChild(card);
            });
        }

        // Render Pagination Controls
        renderPagination(totalPages);
    }

    function renderPagination(totalPages) {
        if (!paginationControls) return;
        paginationControls.innerHTML = '';

        if (totalPages <= 1) return; // No pagination needed

        // Prev Button
        const prevBtn = document.createElement('button');
        prevBtn.className = `page-btn ${currentPage === 1 ? 'disabled' : ''}`;
        prevBtn.innerHTML = '<i class="fa-solid fa-angle-left"></i>';
        prevBtn.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                updateProjectsView();
                window.scrollTo({ top: document.getElementById('tab-proyectos').offsetTop - 20, behavior: 'smooth' });
            }
        });
        paginationControls.appendChild(prevBtn);

        // Page Number Buttons
        for (let i = 1; i <= totalPages; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.className = `page-btn ${i === currentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.addEventListener('click', () => {
                currentPage = i;
                updateProjectsView();
                window.scrollTo({ top: document.getElementById('tab-proyectos').offsetTop - 20, behavior: 'smooth' });
            });
            paginationControls.appendChild(pageBtn);
        }

        // Next Button
        const nextBtn = document.createElement('button');
        nextBtn.className = `page-btn ${currentPage === totalPages ? 'disabled' : ''}`;
        nextBtn.innerHTML = '<i class="fa-solid fa-angle-right"></i>';
        nextBtn.addEventListener('click', () => {
            if (currentPage < totalPages) {
                currentPage++;
                updateProjectsView();
                window.scrollTo({ top: document.getElementById('tab-proyectos').offsetTop - 20, behavior: 'smooth' });
            }
        });
        paginationControls.appendChild(nextBtn);
    }


    /* ==========================================================================
       TECHNICAL PROJECT MODAL (DRAWER) DATA & DELEGATION
       ========================================================================== */
    // Detalles de cada proyecto, en lenguaje simple: problema, lo que hice y resultado
    const projectDetails = {
        league_of_talca: {
            stack: "React &bull; PHP &bull; MariaDB &bull; Webpay &bull; Docker",
            title: "League of Talca",
            problema: "La comunidad gamer del Maule organizaba torneos, ventas y eventos por separado, a mano y por redes sociales.",
            hice: "Como líder de desarrollo, diseñé la arquitectura y programé la plataforma completa: motor de torneos (eliminación directa y Sistema Suizo), Webpay Plus con máquina de estados de pedidos y reserva de stock, marketplace multi-vendedor con cosplay, roles y permisos granulares, servidor Netplay con WebRTC y módulo de arriendos en Laravel.",
            resultado: "Plataforma en producción en leagueoftalca.com, protegida con rate limiting, honeypot anti-bots y hardening del servidor.",
            enlace: { url: "caso-league-of-talca/", texto: "Leer el caso de estudio completo" }
        },
        sushi_kimushi: {
            stack: "PHP &bull; JavaScript &bull; Tailwind CSS &bull; WhatsApp",
            title: "Plantilla: Kimushi Sushi",
            problema: "En muchos locales de comida los pedidos llegan por mensaje, desordenados, y hay que preguntar varias veces qué quiere cada cliente.",
            hice: "Una plantilla de ejemplo (el local es ficticio): menú digital con fotos, organizado por categorías, donde el cliente arma su pedido con agregados y salsas.",
            resultado: "Lista para adaptar a un restaurante real: el pedido llega a WhatsApp ya ordenado, con el detalle y el total."
        },
        barberia_app: {
            stack: "React &bull; Node.js &bull; WhatsApp",
            title: "BarberApp",
            problema: "Las barberías agendan por mensaje o teléfono, se topan horas y los clientes olvidan sus citas.",
            hice: "Un sistema donde el cliente elige barbero, servicio y hora libre en tiempo real, con recordatorios por WhatsApp y un panel con las comisiones de cada barbero.",
            resultado: "En desarrollo y próximo a lanzarse."
        },
        pos: {
            stack: "React &bull; Django &bull; Python",
            title: "Punto de venta e inventarios",
            problema: "El stock se llevaba a mano y los productos se acababan sin aviso.",
            hice: "Un sistema web para registrar ventas, compatible con lector de código de barras, que descuenta el stock en cada venta.",
            resultado: "Avisa cuando un producto llega a su mínimo, antes de que se acabe."
        },
        bonsens: {
            stack: "PHP &bull; PostgreSQL &bull; Docker",
            title: "Fundación Bon Sens",
            problema: "La fundación necesitaba mostrar su trabajo en varios idiomas y poder actualizarlo sin depender de un programador.",
            hice: "Su sitio web en varios idiomas, con un administrador para que la fundación cambie el contenido, montado en un servidor ordenado y fácil de mantener.",
            resultado: "La fundación actualiza su propio sitio."
        },
        cleardose: {
            stack: "C++ &bull; ESP32 &bull; Android (Kotlin)",
            title: "Control de caudal (ClearDose)",
            problema: "Medir y cortar el paso de agua de forma precisa requería hacerlo a mano.",
            hice: "Un dispositivo con microcontrolador que mide el caudal y controla una válvula, manejado desde una app Android por Bluetooth.",
            resultado: "Prototipo funcional de control de agua desde el celular."
        },
        qrsend: {
            stack: "Go &bull; Redes",
            title: "QRSend",
            problema: "Pasar archivos entre el computador y el celular suele requerir cables, cuentas o subir todo a internet.",
            hice: "Una herramienta que envía archivos por la red local: escaneas un código QR y el archivo pasa directo.",
            resultado: "Transferencias rápidas sin internet ni cuentas.",
            enlace: { url: "https://github.com/Angelds-20", texto: "Ver en GitHub" }
        },
        netscan: {
            stack: "Bash &bull; Nmap &bull; Linux",
            title: "Netscan",
            problema: "Saber qué equipos están conectados a una red y qué servicios exponen toma tiempo si se revisa uno por uno.",
            hice: "Una herramienta que revisa la red completa y muestra cada dispositivo con sus puertos y servicios abiertos.",
            resultado: "Una auditoría rápida para detectar equipos expuestos, como cámaras o servidores.",
            enlace: { url: "https://github.com/Angelds-20", texto: "Ver en GitHub" }
        }
    };

    const modal = document.getElementById('project-modal');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalTitle = document.getElementById('modal-project-title');
    const modalStack = document.getElementById('modal-project-stack');
    const modalBody = document.getElementById('modal-project-body');

    function openModal(projectId) {
        const data = projectDetails[projectId];
        if (!data || !modal) return;

        modalStack.innerHTML = data.stack;
        modalTitle.textContent = data.title;

        const enlace = data.enlace
            ? `<a class="modal-enlace" href="${data.enlace.url}" target="_blank" rel="noopener">${data.enlace.texto}</a>`
            : '';
        modalBody.innerHTML = `
            <dl class="modal-historia">
                <dt>El problema</dt><dd>${data.problema}</dd>
                <dt>Lo que hice</dt><dd>${data.hice}</dd>
                <dt>El resultado</dt><dd>${data.resultado}</dd>
            </dl>
            ${enlace}
        `;

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        if (!modal) return;
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    function escapeHTML(str) {
        return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }

    // Dynamic Event Delegation for "Detalles Técnicos" buttons
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.card-detail-btn');
        if (btn) {
            const projId = btn.getAttribute('data-project');
            openModal(projId);
        }
    });

    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-overlay')) {
                closeModal();
            }
        });
    }


    /* ==========================================================================
       CONTACT FORM SUBMITTER
       ========================================================================== */
    const contactForm = document.getElementById('portfolio-contact-form');
    const formFeedback = document.getElementById('form-feedback');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('c-name').value;
            const email = document.getElementById('c-email').value;
            const message = document.getElementById('c-message').value;
            const submitBtn = document.getElementById('btn-submit');

            submitBtn.disabled = true;
            submitBtn.textContent = 'Enviando...';
            formFeedback.textContent = '';
            formFeedback.className = 'form-feedback';

            fetch('https://formsubmit.co/ajax/3N63L@proton.me', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    Nombre: name,
                    Email: email,
                    Mensaje: message
                })
            })
            .then(response => {
                if (response.ok) {
                    return response.json();
                }
                throw new Error('Error al enviar.');
            })
            .then(data => {
                formFeedback.textContent = '¡Mensaje enviado con éxito! Recibirás una respuesta en tu correo pronto.';
                formFeedback.className = 'form-feedback success';
                contactForm.reset();
                
                setTimeout(() => {
                    formFeedback.textContent = '';
                    formFeedback.className = 'form-feedback';
                }, 6000);
            })
            .catch(error => {
                formFeedback.textContent = 'Error al enviar por AJAX. Escribe directamente a 3N63L@proton.me';
                formFeedback.className = 'form-feedback error';
            })
            .finally(() => {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Enviar Mensaje';
            });
        });
    }
});
