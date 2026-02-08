(function () {
    const PAGES = ["home", "login", "register", "dashboard", "keys"];

    // ============= MOBILE MENU =============
    const navToggle = document.getElementById("navToggle");
    const navDrawer = document.getElementById("navDrawer");
    const navOverlay = document.getElementById("navOverlay");
    
    function setupMobileMenu() {
        if (!navToggle || !navDrawer || !navOverlay) return;
        
        navToggle.addEventListener("click", function () {
            const isActive = navDrawer.classList.contains("active");
            navToggle.classList.toggle("active");
            navDrawer.classList.toggle("active");
            navOverlay.classList.toggle("active");
        });
        
        navOverlay.addEventListener("click", function () {
            navToggle.classList.remove("active");
            navDrawer.classList.remove("active");
            navOverlay.classList.remove("active");
        });
        
        document.querySelectorAll("[data-nav]").forEach(link => {
            link.addEventListener("click", function () {
                navToggle.classList.remove("active");
                navDrawer.classList.remove("active");
                navOverlay.classList.remove("active");
            });
        });
    }
    
    setupMobileMenu();

    // ============= HELPER FUNCTIONS =============
    function sanitize(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function showPage(name) {
        if (name === "dashboard" && !isAuthenticated()) {
            showToast("Требуется вход", "Сначала войдите в аккаунт.", "error");
            setActivePage("login");
            return;
        }
        setActivePage(name);
        if (name === "dashboard") {
            updateProfile();
            renderServersDesktop();
            renderServersMobile();
        }
        window.scrollTo({top: 0, behavior: 'smooth'});
    }

    function setActivePage(name) {
        PAGES.forEach(p => {
            const el = document.getElementById("page-" + p);
            if (!el) return;
            if (p === name) {
                el.classList.add("page-active");
            } else {
                el.classList.remove("page-active");
            }
        });
    }

    function isAuthenticated() {
        return localStorage.getItem("auth") === "true";
    }

    function showToast(title, text, type) {
        const container = document.getElementById("toastContainer");
        if (!container) return;
        
        const toast = document.createElement("div");
        toast.className = "toast " + (type === "error" ? "toast-error" : "toast-success");

        const icon = document.createElement("div");
        icon.className = "toast-icon";
        icon.textContent = type === "error" ? "⚠️" : "✅";

        const body = document.createElement("div");
        body.className = "toast-body";

        const tTitle = document.createElement("div");
        tTitle.className = "toast-title";
        tTitle.textContent = title;

        const tText = document.createElement("div");
        tText.className = "toast-text";
        tText.textContent = text;

        body.appendChild(tTitle);
        body.appendChild(tText);

        toast.appendChild(icon);
        toast.appendChild(body);

        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = "0";
            toast.style.transform = "translateY(6px)";
            setTimeout(() => toast.remove(), 200);
        }, 2600);
    }

    const modalBackdrop = document.getElementById("modalBackdrop");
    const modalTitle = document.getElementById("modalTitle");
    const modalBody = document.getElementById("modalBody");
    const modalClose = document.getElementById("modalClose");
    const modalOk = document.getElementById("modalOk");

    function openModal(title, body) {
        if (!modalTitle || !modalBody || !modalBackdrop) return;
        
        modalTitle.textContent = title;
        modalBody.innerHTML = body;
        modalBackdrop.classList.add("active");
    }

    function closeModal() {
        if (!modalBackdrop) return;
        modalBackdrop.classList.remove("active");
    }

    if (modalClose) modalClose.addEventListener("click", closeModal);
    if (modalOk) modalOk.addEventListener("click", closeModal);
    if (modalBackdrop) {
        modalBackdrop.addEventListener("click", function (e) {
            if (e.target === modalBackdrop) closeModal();
        });
    }

    document.querySelectorAll("[data-nav]").forEach(el => {
        el.addEventListener("click", function (e) {
            e.preventDefault();
            const target = this.getAttribute("data-nav");
            showPage(target);
        });
    });

    // ============= AUTHENTICATION =============
    const regForm = document.getElementById("regForm");
    const loginForm = document.getElementById("loginForm");

    if (regForm) {
        regForm.addEventListener("submit", function (e) {
            e.preventDefault();
            const email = sanitize(document.getElementById("regEmail").value.trim());
            const pass = document.getElementById("regPass").value.trim();

            if (!email || !pass) {
                showToast("Ошибка", "Заполните все поля.", "error");
                return;
            }
            if (pass.length < 6) {
                showToast("Слабый пароль", "Минимум 6 символов.", "error");
                return;
            }

            localStorage.setItem("userEmail", email);
            localStorage.setItem("userPass", pass);
            showToast("Готово", "Аккаунт создан. Теперь войдите.", "success");
            showPage("login");
        });
    }

    if (loginForm) {
        loginForm.addEventListener("submit", function (e) {
            e.preventDefault();
            const email = sanitize(document.getElementById("loginEmail").value.trim());
            const pass = document.getElementById("loginPass").value.trim();

            const savedEmail = localStorage.getItem("userEmail");
            const savedPass = localStorage.getItem("userPass");

            if (!email || !pass) {
                showToast("Ошибка", "Заполните все поля.", "error");
                return;
            }

            if (email === savedEmail && pass === savedPass) {
                localStorage.setItem("auth", "true");
                showToast("Успешный вход", "Добро пожаловать в кабинет.", "success");
                showPage("dashboard");
            } else {
                showToast("Неверные данные", "Проверьте email и пароль.", "error");
            }
        });
    }

    const logoutBtn = document.getElementById("btnLogout");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {
            localStorage.removeItem("auth");
            showToast("Выход", "Сессия завершена.", "success");
            showPage("home");
        });
    }

    // ============= SERVERS =============
    const servers = [
        { name: "fra-core-01", city: "Франкфурт", status: "online", ping: 18, speed: 820 },
        { name: "ams-edge-02", city: "Амстердам", status: "online", ping: 24, speed: 640 },
        { name: "nyc-core-01", city: "Нью-Йорк", status: "online", ping: 92, speed: 540 },
        { name: "tok-edge-01", city: "Токио", status: "offline", ping: null, speed: null },
        { name: "lon-core-03", city: "Лондон", status: "online", ping: 32, speed: 710 },
        { name: "sgp-edge-02", city: "Сингапур", status: "online", ping: 140, speed: 480 }
    ];

    const serversTable = document.querySelector("#serversTable");
    const serversTableBody = serversTable ? serversTable.querySelector("tbody") : null;
    const serversCardsContainer = document.getElementById("serversCards");
    const searchInput = document.getElementById("searchInput");
    const statusFilter = document.getElementById("statusFilter");

    function renderServersDesktop() {
        if (!serversTableBody) return;
        const query = (searchInput && searchInput.value.trim().toLowerCase()) || "";
        const status = (statusFilter && statusFilter.value) || "all";

        serversTableBody.innerHTML = "";

        servers
            .filter(s => {
                if (status !== "all" && s.status !== status) return false;
                if (!query) return true;
                return (
                    s.name.toLowerCase().includes(query) ||
                    s.city.toLowerCase().includes(query)
                );
            })
            .forEach(s => {
                const tr = document.createElement("tr");

                const tdName = document.createElement("td");
                tdName.textContent = s.name;

                const tdCity = document.createElement("td");
                tdCity.textContent = s.city;

                const tdStatus = document.createElement("td");
                const badge = document.createElement("span");
                badge.className = "badge badge-" + (s.status === "online" ? "online" : "offline");
                const dot = document.createElement("span");
                dot.className = "badge-dot";
                const text = document.createElement("span");
                text.textContent = s.status === "online" ? "Online" : "Offline";
                badge.appendChild(dot);
                badge.appendChild(text);
                tdStatus.appendChild(badge);

                const tdPing = document.createElement("td");
                tdPing.textContent = s.ping != null ? s.ping + " ms" : "—";

                const tdSpeed = document.createElement("td");
                const pill = document.createElement("span");
                pill.className = "speed-pill";
                pill.textContent = s.speed != null ? s.speed + " Мбит/с" : "—";
                tdSpeed.appendChild(pill);

                tr.appendChild(tdName);
                tr.appendChild(tdCity);
                tr.appendChild(tdStatus);
                tr.appendChild(tdPing);
                tr.appendChild(tdSpeed);

                serversTableBody.appendChild(tr);
            });
    }

    function renderServersMobile() {
        if (!serversCardsContainer) return;
        const query = (searchInput && searchInput.value.trim().toLowerCase()) || "";
        const status = (statusFilter && statusFilter.value) || "all";

        serversCardsContainer.innerHTML = "";

        servers
            .filter(s => {
                if (status !== "all" && s.status !== status) return false;
                if (!query) return true;
                return (
                    s.name.toLowerCase().includes(query) ||
                    s.city.toLowerCase().includes(query)
                );
            })
            .forEach(s => {
                const card = document.createElement("div");
                card.className = "server-card";

                const nameDiv = document.createElement("div");
                nameDiv.className = "server-card-name";
                nameDiv.textContent = s.name;

                const row1 = document.createElement("div");
                row1.className = "server-card-row";
                row1.innerHTML = `<span class="server-card-label">Город:</span><span class="server-card-value">${s.city}</span>`;

                const row2 = document.createElement("div");
                row2.className = "server-card-row";
                const statusText = s.status === "online" ? "Online" : "Offline";
                row2.innerHTML = `<span class="server-card-label">Статус:</span><span class="badge badge-${s.status}"><span class="badge-dot"></span>${statusText}</span>`;

                const row3 = document.createElement("div");
                row3.className = "server-card-row";
                row3.innerHTML = `<span class="server-card-label">Пинг:</span><span class="server-card-value">${s.ping != null ? s.ping + " ms" : "—"}</span>`;

                const row4 = document.createElement("div");
                row4.className = "server-card-row";
                row4.innerHTML = `<span class="server-card-label">Скорость:</span><span class="speed-pill">${s.speed != null ? s.speed + " Мбит/с" : "—"}</span>`;

                card.appendChild(nameDiv);
                card.appendChild(row1);
                card.appendChild(row2);
                card.appendChild(row3);
                card.appendChild(row4);

                serversCardsContainer.appendChild(card);
            });
    }

    if (searchInput) searchInput.addEventListener("input", () => {
        renderServersDesktop();
        renderServersMobile();
    });
    if (statusFilter) statusFilter.addEventListener("change", () => {
        renderServersDesktop();
        renderServersMobile();
    });

    const checkAllBtn = document.getElementById("btnCheckAll");
    if (checkAllBtn) {
        checkAllBtn.addEventListener("click", function () {
            showToast("Проверка", "Проверка скорости всех серверов...", "success");
            setTimeout(() => {
                showToast("Готово", "Скорость обновлена для онлайн-серверов.", "success");
            }, 2000);
        });
    }

    // ============= CONFIG GENERATION =============
    const configArea = document.getElementById("configArea");
    const btnGenerate = document.getElementById("btnGenerate");
    const btnCopy = document.getElementById("btnCopy");
    const btnFakeSpeed = document.getElementById("btnFakeSpeed");
    const speedProgress = document.getElementById("speedProgress");
    const speedLabel = document.getElementById("speedLabel");

    if (btnGenerate) {
        btnGenerate.addEventListener("click", function () {
            const email = localStorage.getItem("userEmail") || "user@example.com";
            const node = servers.find(s => s.status === "online") || servers[0];
            const id = Math.random().toString(16).slice(2, 10) + "-" + Math.random().toString(16).slice(2, 10);

            const config =
                "vless://" + id + "@" + node.name + ".shadowguard.net:443" +
                "?encryption=none&security=reality&fp=chrome&pbk=PUBLIC_KEY" +
                "#ShadowGuard-" + node.city + "-" + email;

            if (configArea) configArea.value = config;
            showToast("Конфиг создан", "VLESS / Reality конфиг готов.", "success");
        });
    }

    if (btnCopy) {
        btnCopy.addEventListener("click", function () {
            const text = configArea ? configArea.value : "";
            if (!text) {
                showToast("Нет конфига", "Сначала сгенерируйте конфиг.", "error");
                return;
            }
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(() => {
                    showToast("Скопировано", "Конфиг в буфере обмена.", "success");
                }).catch(() => {
                    showToast("Ошибка", "Не удалось скопировать.", "error");
                });
            } else {
                showToast("Недоступно", "Копирование не поддерживается.", "error");
            }
        });
    }

    if (btnFakeSpeed) {
        btnFakeSpeed.addEventListener("click", function () {
            if (speedProgress) speedProgress.style.width = "0";
            if (speedLabel) speedLabel.textContent = "—";
            let value = 0;
            const target = 40 + Math.round(Math.random() * 60);
            const timer = setInterval(() => {
                value += 5;
                if (value >= target) {
                    value = target;
                    clearInterval(timer);
                    showToast("Готово", "Скорость: " + value + " Мбит/с.", "success");
                }
                if (speedProgress) speedProgress.style.width = value + "%";
                if (speedLabel) speedLabel.textContent = value + " Мбит/с";
            }, 120);
        });
    }

    function updateProfile() {
        const email = localStorage.getItem("userEmail") || "—";
        const profileEmail = document.getElementById("profileEmail");
        if (profileEmail) profileEmail.textContent = email;
    }

    function initHeroAnimation() {
        const speedBar = document.getElementById("hero-speed-bar");
        if (!speedBar) return;
        
        setInterval(() => {
            const ping = 12 + Math.round(Math.random() * 10);
            const speed = 600 + Math.round(Math.random() * 400);
            const seconds = (0.5 + Math.random()).toFixed(1);
            
            const speedEl = document.getElementById("hero-speed");
            const pingEl = document.getElementById("hero-ping");
            const checkEl = document.getElementById("hero-check");
            
            if (speedEl) speedEl.textContent = speed + " Мбит/с";
            if (pingEl) pingEl.textContent = ping + " ms";
            if (checkEl) checkEl.textContent = seconds + " сек назад";
            
            const fillPercent = 60 + Math.round(Math.random() * 30);
            speedBar.style.width = fillPercent + "%";
        }, 3000);
    }

    initHeroAnimation();
    renderServersDesktop();
    renderServersMobile();

    if (isAuthenticated()) {
        updateProfile();
    }

    // ============= PRICING & IP KEYS =============
    const PLANS = {
        starter: { name: "Starter", price: 4.99, days: 30, ips: 1 },
        professional: { name: "Professional", price: 12.99, days: 90, ips: 3 },
        enterprise: { name: "Enterprise", price: 24.99, days: 180, ips: 10 }
    };

    let currentPlan = null;

    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(String(email).toLowerCase());
    }

    function generateKeyId() {
        return "SG-" + Math.random().toString(16).slice(2, 10) + "-" + Math.random().toString(16).slice(2, 10);
    }

    function generateMockIP(location) {
        const parts = location.split("-");
        const octet1 = 120 + (parts[0] ? parts[0].charCodeAt(0) % 20 : 0);
        const octet2 = 10 + (parts[1] ? parts[1].charCodeAt(0) % 200 : 0);
        const octet3 = Math.floor(Math.random() * 256);
        const octet4 = Math.floor(Math.random() * 256);
        return `${octet1}.${octet2}.${octet3}.${octet4}`;
    }

    function openPurchaseModal(planName) {
        currentPlan = PLANS[planName];
        if (!currentPlan) return;

        const email = localStorage.getItem("userEmail") || "";

        const modalHTML = `
            <div style="max-height: 80vh; overflow-y: auto; padding: 1rem;">
                <h3 style="margin-top: 0;">${currentPlan.name} — ${currentPlan.days} дней</h3>
                <div style="margin: 1.5rem 0;">
                    <div style="margin-bottom: 1rem;">
                        <label style="display: block; font-size: 0.875rem; margin-bottom: 0.5rem;">Email</label>
                        <input type="email" id="purchaseEmail" value="${sanitize(email)}" placeholder="your@example.com" style="width: 100%; padding: 0.75rem; border: 1px solid rgba(168,85,255,0.3); border-radius: 0.5rem; background: rgba(15,10,30,0.5); color: var(--text); font-family: inherit;" required>
                    </div>
                    <div style="margin-bottom: 1rem;">
                        <label style="display: block; font-size: 0.875rem; margin-bottom: 0.5rem;">Локация IP</label>
                        <select id="purchaseIP" style="width: 100%; padding: 0.75rem; border: 1px solid rgba(168,85,255,0.3); border-radius: 0.5rem; background: rgba(15,10,30,0.5); color: var(--text); font-family: inherit;" required>
                            <option value="">Выберите локацию</option>
                            <option value="us-ny">🇺🇸 USA — New York</option>
                            <option value="de-fra">🇩🇪 Germany — Frankfurt</option>
                            <option value="gb-lon">🇬🇧 UK — London</option>
                            <option value="jp-tok">🇯🇵 Japan — Tokyo</option>
                        </select>
                    </div>
                    <div style="background: rgba(168,85,255,0.1); padding: 1rem; border-radius: 0.5rem; margin-bottom: 1rem; font-size: 0.875rem;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                            <span>IP адресов:</span>
                            <strong>${currentPlan.ips}</strong>
                        </div>
                        <div style="display: flex; justify-content: space-between; border-top: 1px solid rgba(168,85,255,0.2); padding-top: 0.5rem; font-weight: 600;">
                            <span>Цена:</span>
                            <span>$${currentPlan.price.toFixed(2)}</span>
                        </div>
                    </div>
                    <button id="purchaseConfirm" class="btn btn-primary" style="width: 100%; cursor: pointer;">Оплатить</button>
                </div>
            </div>
        `;

        openModal("Купить IP-ключ", modalHTML);

        const confirmBtn = document.getElementById("purchaseConfirm");
        if (confirmBtn) {
            confirmBtn.addEventListener("click", handlePurchase);
        }
    }

    function handlePurchase() {
        const emailInput = document.getElementById("purchaseEmail");
        const locationInput = document.getElementById("purchaseIP");

        if (!emailInput || !locationInput) return;

        const email = sanitize(emailInput.value.trim());
        const location = locationInput.value.trim();

        if (!email || !validateEmail(email)) {
            showToast("Ошибка", "Введите корректный email.", "error");
            return;
        }

        if (!location) {
            showToast("Ошибка", "Выберите локацию IP.", "error");
            return;
        }

        const keyId = generateKeyId();
        const ip = generateMockIP(location);

        const purchases = JSON.parse(localStorage.getItem("keyPurchases") || "[]");
        purchases.push({
            id: keyId,
            plan: currentPlan.name,
            price: currentPlan.price,
            email: email,
            location: location,
            ip: ip,
            purchasedAt: new Date().toISOString()
        });
        localStorage.setItem("keyPurchases", JSON.stringify(purchases));

        closeModal();
        showToast("Спасибо!", "Ключ " + keyId + " активирован.", "success");
    }

    document.querySelectorAll(".pricing-btn").forEach(btn => {
        btn.addEventListener("click", function () {
            const plan = this.getAttribute("data-plan");
            openPurchaseModal(plan);
        });
    });

})();
