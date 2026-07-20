const navHTML = `
<header class="site-header">
    <nav class="navbar shell" aria-label="Primary navigation">
        <a class="logo" href="/index.html#home" aria-label="Anthony DiMeo home">
            <span class="logo-mark" aria-hidden="true">AD</span>
            <span class="logo-copy">
                Anthony DiMeo
                <small>CSM · DEV</small>
            </span>
        </a>

        <button
            class="nav-toggle"
            type="button"
            aria-expanded="false"
            aria-controls="nav-links"
            aria-label="Open navigation"
        >
            <span></span>
            <span></span>
        </button>

        <ul class="nav-links" id="nav-links">
            <li><a href="/index.html#home">Home</a></li>
            <li><a href="/devwork.html">Dev Work</a></li>
            <li>
                <a class="nav-cta" href="/index.html#contact">
                    Let’s talk
                </a>
            </li>
        </ul>
    </nav>
</header>
`;

const navPlaceholder = document.getElementById("nav-placeholder");

if (navPlaceholder) {
    navPlaceholder.innerHTML = navHTML;
}
(() => {
    "use strict";

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const header = document.querySelector(".site-header");
    const progressBar = document.querySelector(".scroll-progress span");
    const parallaxLayers = [...document.querySelectorAll(".parallax-layer")];
    const navToggle = document.querySelector(".nav-toggle");
    const navLinks = document.querySelector(".nav-links");
    let scrollFrame = null;

    const closeNavigation = () => {
        if (!navToggle || !navLinks) return;
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Open navigation");
        navLinks.classList.remove("is-open");
        document.body.classList.remove("nav-open");
    };

    if (navToggle && navLinks) {
        navToggle.addEventListener("click", () => {
            const isOpen = navToggle.getAttribute("aria-expanded") === "true";
            navToggle.setAttribute("aria-expanded", String(!isOpen));
            navToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
            navLinks.classList.toggle("is-open", !isOpen);
            document.body.classList.toggle("nav-open", !isOpen);
        });

        navLinks.addEventListener("click", (event) => {
            if (event.target.closest("a")) closeNavigation();
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") closeNavigation();
        });
    }

    document.querySelectorAll('a[href*="#"]').forEach((anchor) => {
        anchor.addEventListener("click", (event) => {
            const url = new URL(anchor.href, window.location.href);
            const isSameDocument = url.origin === window.location.origin && url.pathname === window.location.pathname;
            if (!isSameDocument || !url.hash || url.hash === "#") return;

            const target = document.querySelector(url.hash);
            if (!target) return;

            event.preventDefault();
            target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
            history.replaceState(null, "", url.hash);
        });
    });

    const updateScrollEffects = () => {
        const scrollTop = window.scrollY;
        const scrollRange = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        const progress = Math.min(scrollTop / scrollRange, 1);

        header?.classList.toggle("is-scrolled", scrollTop > 24);
        if (progressBar) progressBar.style.transform = `scaleX(${progress})`;

        if (!reducedMotion) {
            parallaxLayers.forEach((layer) => {
                const depth = Number.parseFloat(layer.dataset.depth || "0");
                layer.style.setProperty("--parallax-y", `${scrollTop * depth}px`);
            });
        }

        scrollFrame = null;
    };

    window.addEventListener("scroll", () => {
        if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScrollEffects);
    }, { passive: true });
    updateScrollEffects();

    const revealItems = [...document.querySelectorAll("[data-reveal]")];
    revealItems.forEach((item) => {
        item.style.setProperty("--reveal-delay", `${item.dataset.revealDelay || 0}ms`);
    });

    if (reducedMotion || !("IntersectionObserver" in window)) {
        revealItems.forEach((item) => item.classList.add("is-visible"));
    } else {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.14, rootMargin: "0px 0px -45px" });

        revealItems.forEach((item) => revealObserver.observe(item));
    }

    const counters = [...document.querySelectorAll("[data-count]")];
    const renderCounter = (element, value) => {
        const decimals = Number.parseInt(element.dataset.decimals || "0", 10);
        const prefix = element.dataset.prefix || "";
        const suffix = element.dataset.suffix || "";
        element.textContent = `${prefix}${value.toFixed(decimals)}${suffix}`;
    };

    const animateCounter = (element) => {
        if (element.dataset.counted === "true") return;
        element.dataset.counted = "true";
        const target = Number.parseFloat(element.dataset.count || "0");

        if (reducedMotion) {
            renderCounter(element, target);
            return;
        }

        const duration = 1450;
        const start = performance.now();
        const tick = (now) => {
            const elapsed = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - elapsed, 3);
            renderCounter(element, target * eased);
            if (elapsed < 1) window.requestAnimationFrame(tick);
        };
        window.requestAnimationFrame(tick);
    };

    if ("IntersectionObserver" in window && !reducedMotion) {
        const counterObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.65 });
        counters.forEach((counter) => counterObserver.observe(counter));
    } else {
        counters.forEach(animateCounter);
    }

    const portraitStage = document.querySelector(".portrait-stage");
    if (portraitStage && !reducedMotion && window.matchMedia("(pointer: fine)").matches) {
        portraitStage.addEventListener("pointermove", (event) => {
            const bounds = portraitStage.getBoundingClientRect();
            const x = (event.clientX - bounds.left) / bounds.width - 0.5;
            const y = (event.clientY - bounds.top) / bounds.height - 0.5;
            portraitStage.style.setProperty("--pointer-x", `${x * 12}px`);
            portraitStage.style.setProperty("--pointer-y", `${y * 12}px`);
        });

        portraitStage.addEventListener("pointerleave", () => {
            portraitStage.style.setProperty("--pointer-x", "0px");
            portraitStage.style.setProperty("--pointer-y", "0px");
        });
    }

    if (window.matchMedia("(pointer: fine)").matches) {
        document.querySelectorAll(".spotlight-card").forEach((card) => {
            card.addEventListener("pointermove", (event) => {
                const bounds = card.getBoundingClientRect();
                card.style.setProperty("--spot-x", `${event.clientX - bounds.left}px`);
                card.style.setProperty("--spot-y", `${event.clientY - bounds.top}px`);
            });
        });
    }

    const filterButtons = [...document.querySelectorAll(".filter-button")];
    const projectCards = [...document.querySelectorAll(".work-card[data-category]")];

    filterButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const selectedFilter = button.dataset.filter;

            filterButtons.forEach((item) => {
                const isSelected = item === button;
                item.classList.toggle("is-active", isSelected);
                item.setAttribute("aria-pressed", String(isSelected));
            });

            projectCards.forEach((card) => {
                const categories = (card.dataset.category || "").split(" ");
                card.hidden = selectedFilter !== "all" && !categories.includes(selectedFilter);
            });
        });
    });

    const caseDialog = document.querySelector("#case-dialog");
    if (caseDialog) {
        const title = caseDialog.querySelector("#case-title");
        const type = caseDialog.querySelector("#case-type");
        const challenge = caseDialog.querySelector("#case-challenge");
        const approach = caseDialog.querySelector("#case-approach");
        const outcome = caseDialog.querySelector("#case-outcome");

        document.querySelectorAll(".case-study-button").forEach((button) => {
            button.addEventListener("click", () => {
                const card = button.closest(".work-card");
                if (!card) return;
                title.textContent = card.dataset.title || "Project case study";
                type.textContent = card.dataset.type || "Case study";
                challenge.textContent = card.dataset.challenge || "";
                approach.textContent = card.dataset.approach || "";
                outcome.textContent = card.dataset.outcome || "";
                caseDialog.showModal();
            });
        });

        caseDialog.querySelector(".dialog-close")?.addEventListener("click", () => caseDialog.close());
        caseDialog.addEventListener("click", (event) => {
            if (event.target === caseDialog) caseDialog.close();
        });
    }

    document.querySelectorAll("[data-current-year]").forEach((element) => {
        element.textContent = String(new Date().getFullYear());
    });
})();
