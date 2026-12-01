import { init3DScene } from "./scene3d.js";

init3DScene();

// Subtle 3D tilt & cursor glow on cards
document.querySelectorAll(".card, .profile-card").forEach((el) => {
  el.addEventListener("pointermove", (e) => {
    const rect = el.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    el.style.setProperty("--mx", `${px}px`);
    el.style.setProperty("--my", `${py}px`);

    if (el.classList.contains("tilt-card") && window.innerWidth >= 960) {
      const x = px / rect.width - 0.5;
      const ny = py / rect.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${(-ny * 4.5).toFixed(2)}deg) rotateY(${(x * 4.5).toFixed(2)}deg) translateY(-3px)`;
    }
  });
  el.addEventListener("pointerleave", () => {
    if (el.classList.contains("tilt-card")) {
      el.style.transform = "";
    }
  });
});

// Smooth scroll-reveal for sections
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.06 }
);
document.querySelectorAll(".section").forEach((sec) => revealObserver.observe(sec));

// Mobile drawer
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const mobileDrawer = document.getElementById("mobileDrawer");

if (mobileMenuBtn && mobileDrawer) {
  mobileMenuBtn.addEventListener("click", () => {
    const open = mobileDrawer.classList.toggle("open");
    mobileMenuBtn.setAttribute("aria-expanded", String(open));
  });
  mobileDrawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileDrawer.classList.remove("open");
      mobileMenuBtn.setAttribute("aria-expanded", "false");
    });
  });
}

// Active nav link on scroll
const navLinks = document.querySelectorAll(".nav-link");
const sections = ["about", "experience", "projects", "skills", "achievements", "contact"]
  .map((id) => document.getElementById(id))
  .filter(Boolean);

const observer = new IntersectionObserver(
  (entries) => {
    if (window.scrollY < 100) {
      navLinks.forEach((l) => l.classList.toggle("active", l.dataset.section === "about"));
      return;
    }
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((l) => l.classList.toggle("active", l.dataset.section === entry.target.id));
      }
    });
  },
  { rootMargin: "-35% 0px -55% 0px" }
);

sections.forEach((s) => observer.observe(s));
window.addEventListener("scroll", () => {
  if (window.scrollY < 100) {
    navLinks.forEach((l) => l.classList.toggle("active", l.dataset.section === "about"));
  }
}, { passive: true });

// Case Brief Modal
const CASE_STUDIES = {
  reviewlens: {
    badge: "Oct 2026 · AI & Product Strategy",
    title: "ReviewLens AI: Swiggy & Zomato",
    subtitle: "AI Review Analysis · PRDs · RICE Prioritization · Python",
    problem: "Post-order UX friction across food delivery apps often surfaces in unstructured reviews across multiple app stores.",
    approach: "Collected and analyzed Swiggy and Zomato reviews across Play Store, App Store, and Trustpilot using AI-assisted theme extraction.",
    outcome: "Translated sentiment findings into structured PRDs, feature recommendations, and a RICE-prioritized roadmap with clear retention KPIs.",
    repo: "https://github.com/Ishita1927/Reviewlens-AI-swiggy-zomato"
  },
  ecommerce: {
    badge: "May 2026 · Growth & Funnel KPIs",
    title: "Ecommerce Sales Dashboard",
    subtitle: "MySQL · Power BI · MS Excel",
    problem: "Teams needed unified visibility into conversion bottlenecks, order volume, AOV, and SLA delivery performance.",
    approach: "Cleaned transactional records in MS Excel and wrote 8 MySQL queries to measure core growth and operational KPIs.",
    outcome: "Built an interactive Power BI dashboard pinpointing funnel drop-offs and SLA gaps to support data-backed decisions.",
    repo: "https://github.com/Ishita1927/ecommerce-sales-dashboard"
  },
  churn: {
    badge: "Mar 2026 · Retention ML",
    title: "Customer Churn Analysis",
    subtitle: "Python (Pandas, Scikit-learn) · Power BI",
    problem: "Preventing customer churn requires spotting behavioral drop-off signals early enough for targeted outreach.",
    approach: "Analyzed 3,300+ customer records in Python and trained a Decision Tree classification model.",
    outcome: "Reached 91.6% accuracy and segmented high-risk cohorts in Power BI to guide retention and re-engagement initiatives.",
    repo: "https://github.com/Ishita1927/Customer-Churn-analysis"
  }
};

const modal = document.getElementById("caseModal");
const modalClose = document.getElementById("modalClose");
const modalBadge = document.getElementById("modalBadge");
const modalTitle = document.getElementById("modalTitle");
const modalSubtitle = document.getElementById("modalSubtitle");
const modalProblem = document.getElementById("modalProblem");
const modalApproach = document.getElementById("modalApproach");
const modalOutcome = document.getElementById("modalOutcome");
const modalRepoLink = document.getElementById("modalRepoLink");

document.querySelectorAll(".open-case-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const cs = CASE_STUDIES[btn.dataset.project];
    if (!cs || !modal) return;
    modalBadge.textContent = cs.badge;
    modalTitle.textContent = cs.title;
    modalSubtitle.textContent = cs.subtitle;
    modalProblem.textContent = cs.problem;
    modalApproach.textContent = cs.approach;
    modalOutcome.textContent = cs.outcome;
    modalRepoLink.href = cs.repo;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  });
});

function closeModal() {
  if (!modal) return;
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

if (modalClose) modalClose.addEventListener("click", closeModal);
if (modal) {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
}
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

// Copy buttons
const toast = document.getElementById("toast");
let toastTimer = null;

document.querySelectorAll(".copy-btn").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const val = btn.dataset.copy;
    try {
      await navigator.clipboard.writeText(val);
    } catch {
      // ignore clipboard restrictions
    }
    if (toast) {
      toast.textContent = `Copied: ${val}`;
      toast.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove("show"), 2000);
    }
  });
});
