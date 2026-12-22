
/* =====================================
   FITFLEX PRODUCT PLANNING STUDIO
===================================== */

const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));

function getData(key, fallback) {
    try {
        const saved = localStorage.getItem(key);
        return saved === null ? fallback : JSON.parse(saved);
    } catch {
        return fallback;
    }
}

function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const chars = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };
        return chars[character];
    });
}

function wholeRupees(value) {
    return Math.max(0, Math.round(Number(value) || 0));
}

function formatMoney(value) {
    return "Rs. " + wholeRupees(value).toLocaleString("en-PK");
}


/* =====================================
   SAVED APPLICATION DATA
===================================== */

let ideas = getData("fitflexIdeas", []);
let scores = getData("fitflexScores", {});
let stages = getData(
    "fitflexStages",
    [false, false, false, false, false, false, false]
);

let pricing = getData("fitflexPricing", {
    material: 0,
    labor: 0,
    overhead: 0,
    other: 0,
    markup: 0,
    competitor: 0
});

pricing = {
    material: wholeRupees(pricing.material),
    labor: wholeRupees(pricing.labor),
    overhead: wholeRupees(pricing.overhead),
    other: wholeRupees(pricing.other),
    markup: wholeRupees(pricing.markup),
    competitor: wholeRupees(pricing.competitor)
};

let factors = getData("fitflexFactors", []);
let distribution = getData("fitflexDistribution", "");

let breakEven = getData("fitflexBreakEven", {
    fixed: 0,
    variable: 0,
    price: 0,
    quantity: 0
});

breakEven = {
    fixed: wholeRupees(breakEven.fixed),
    variable: wholeRupees(breakEven.variable),
    price: wholeRupees(breakEven.price),
    quantity: wholeRupees(breakEven.quantity)
};

saveData("fitflexPricing", pricing);
saveData("fitflexBreakEven", breakEven);

let editingIdea = null;


/* =====================================
   NAVIGATION
===================================== */

const pageNames = {
    dashboard: "Product Planning Dashboard",
    ideas: "Product Idea Board",
    scorecard: "Weighted Scorecard",
    stages: "Product Stage Tracker",
    pricing: "Pricing Calculator",
    factors: "Pricing Factors Checklist",
    breakeven: "Break-even Analysis",
    distribution: "Distribution Strategy",
    summary: "Product Planning Summary"
};

function showView(name) {
    $$(".app-view").forEach(view => {
        view.classList.remove("active");
    });

    const selected = document.getElementById(name + "-view");

    if (selected) {
        selected.classList.add("active");
    }

    $$(".sidebar-nav .nav-link").forEach(button => {
        button.classList.toggle("active", button.dataset.view === name);
    });

    const title = $("#page-title");

    if (title) {
        title.textContent = pageNames[name] || "FitFlex Workspace";
    }

    window.scrollTo({ top: 0, behavior: "smooth" });

    if (name === "ideas") renderIdeas();
    if (name === "scorecard") renderScorecard();
    if (name === "stages") renderStages();
    if (name === "pricing") renderPricing();
    if (name === "factors") renderFactors();
    if (name === "breakeven") renderBreakEven();
    if (name === "distribution") renderDistribution();
    if (name === "summary") renderSummary();
}

$$("[data-view]").forEach(button => {
    button.addEventListener("click", () => {
        showView(button.dataset.view);
    });
});


/* =====================================
   RESET ALL PROJECT DATA
===================================== */

const resetButton = $("#reset-project");

if (resetButton) {
    resetButton.addEventListener("click", () => {
        const confirmed = window.confirm(
            "Are you sure you want to reset FitFlex? This will permanently clear all saved ideas, scores, stages, pricing, factors, distribution and break-even data from this browser."
        );

        if (!confirmed) return;

        [
            "fitflexIdeas",
            "fitflexScores",
            "fitflexStages",
            "fitflexPricing",
            "fitflexFactors",
            "fitflexDistribution",
            "fitflexBreakEven"
        ].forEach(key => localStorage.removeItem(key));

        window.location.reload();
    });
}


/* =====================================
   DASHBOARD
===================================== */

function updateDashboard() {
    if ($("#idea-count")) {
        $("#idea-count").textContent = ideas.length;
    }

    const allScores = Object.values(scores).map(item =>
        Number(item.score || 0)
    );

    const highest = allScores.length ? Math.max(...allScores) : 0;

    if ($("#top-score")) {
        $("#top-score").textContent = highest + "%";
    }

    const nextStage = stages.findIndex(done => !done);

    if ($("#current-stage")) {
        $("#current-stage").textContent =
            nextStage === -1 ? "Completed" : stageNames[nextStage];
    }

    const totalCost =
        pricing.material +
        pricing.labor +
        pricing.overhead +
        pricing.other;

    const sellingPrice =
        totalCost * (1 + pricing.markup / 100);

    if ($("#suggested-price")) {
        $("#suggested-price").textContent = formatMoney(sellingPrice);
    }
}


/* =====================================
   MODULE 1: IDEA BOARD
===================================== */

function renderIdeas() {
    const container = $("#idea-board-content");

    if (!container) return;

    let cards = "";

    if (ideas.length === 0) {
        cards = `
            <div class="empty-state">
                <div class="empty-icon">💡</div>
                <h3>No Ideas Added Yet</h3>
                <p>Add your first product idea above.</p>
            </div>
        `;
    } else {
        ideas.forEach(idea => {
            cards += `
                <div class="content-card">
                    <span class="status-badge">Product Idea</span>

                    <h3 class="card-title" style="margin-top:12px">
                        ${escapeHTML(idea.name)}
                    </h3>

                    <p>${escapeHTML(idea.description)}</p>

                    <p style="font-size:12px;margin-top:10px">
                        <strong>Target Customers:</strong>
                        ${escapeHTML(idea.customer)}
                    </p>

                    <div style="display:flex;gap:8px;margin-top:18px">
                        <button class="action-btn edit-btn"
                            data-edit="${idea.id}">Edit</button>

                        <button class="action-btn delete-btn"
                            data-delete="${idea.id}">Delete</button>
                    </div>
                </div>
            `;
        });
    }

    container.innerHTML = `
        <div class="content-card">
            <h3 class="card-title">
                ${editingIdea ? "Edit Product Idea" : "Add a New Product Idea"}
            </h3>

            <form id="idea-form">
                <div class="form-group">
                    <label>Product Idea Name</label>
                    <input id="idea-name" required>
                </div>

                <div class="form-group">
                    <label>Description</label>
                    <textarea id="idea-description" required></textarea>
                </div>

                <div class="form-group">
                    <label>Target Customers</label>
                    <input id="idea-customer" required>
                </div>

                <button class="action-btn">
                    ${editingIdea ? "Save Changes" : "+ Add Idea"}
                </button>

                <button type="button" class="secondary-btn"
                    id="cancel-edit" ${editingIdea ? "" : "hidden"}>
                    Cancel
                </button>
            </form>
        </div>

        <div style="margin-top:25px">
            <div class="tool-heading">
                <h2>Saved Product Ideas</h2>
                <p>Manage your product ideas.</p>
            </div>

            <div class="card-grid">${cards}</div>
        </div>
    `;

    if (editingIdea) {
        const oldIdea = ideas.find(item => item.id === editingIdea);

        if (oldIdea) {
            $("#idea-name").value = oldIdea.name;
            $("#idea-description").value = oldIdea.description;
            $("#idea-customer").value = oldIdea.customer;
        }
    }

    $("#idea-form").addEventListener("submit", event => {
        event.preventDefault();

        const data = {
            name: $("#idea-name").value.trim(),
            description: $("#idea-description").value.trim(),
            customer: $("#idea-customer").value.trim()
        };

        if (editingIdea) {
            const oldIdea = ideas.find(item => item.id === editingIdea);

            if (oldIdea) Object.assign(oldIdea, data);
        } else {
            ideas.push({
                id: Date.now(),
                ...data
            });
        }

        editingIdea = null;

        saveData("fitflexIdeas", ideas);

        renderIdeas();
        renderScorecard();
        updateDashboard();
    });

    $("#cancel-edit").addEventListener("click", () => {
        editingIdea = null;
        renderIdeas();
    });

    $$("[data-edit]").forEach(button => {
        button.addEventListener("click", () => {
            editingIdea = Number(button.dataset.edit);
            renderIdeas();
        });
    });

    $$("[data-delete]").forEach(button => {
        button.addEventListener("click", () => {
            const id = Number(button.dataset.delete);

            if (confirm("Delete this product idea?")) {
                ideas = ideas.filter(item => item.id !== id);
                delete scores[id];

                saveData("fitflexIdeas", ideas);
                saveData("fitflexScores", scores);

                renderIdeas();
                renderScorecard();
                updateDashboard();
            }
        });
    });
}


/* =====================================
   MODULE 2: WEIGHTED SCORECARD
===================================== */

const scoreCriteria = [
    { id: "market", name: "Market Demand", weight: 30 },
    { id: "feasibility", name: "Technical Feasibility", weight: 25 },
    { id: "profit", name: "Profit Potential", weight: 25 },
    { id: "innovation", name: "Innovation", weight: 20 }
];

function renderScorecard() {
    const container = $("#scorecard-content");

    if (!container) return;

    if (ideas.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>Add Product Ideas First</h3>
                <p>Your ideas will appear here for evaluation.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <div class="content-card">
            <h3 class="card-title">Evaluation Criteria</h3>

            <p>
                Rate each idea from 1 to 5 against the weighted criteria.
                Higher scores indicate stronger potential.
            </p>

            <div class="criteria-list">
                ${scoreCriteria.map(item => `
                    <div class="criteria-row">
                        <span>${item.name}</span>
                        <strong>${item.weight}%</strong>
                    </div>
                `).join("")}
            </div>
        </div>

        ${ideas.map(idea => {
            const saved = scores[idea.id] || {};

            return `
                <div class="content-card" style="margin-top:18px">
                    <h3 class="card-title">${escapeHTML(idea.name)}</h3>

                    <form class="score-form" data-score-id="${idea.id}">
                        <div class="form-grid">
                            ${scoreCriteria.map(item => `
                                <div class="form-group">
                                    <label>${item.name} (1–5)</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="5"
                                        step="1"
                                        required
                                        name="${item.id}"
                                        value="${saved[item.id] || 3}">
                                </div>
                            `).join("")}
                        </div>

                        <button class="action-btn">Calculate Score</button>

                        <p class="score-result" style="margin-top:12px">
                            ${
                                saved.score !== undefined
                                ? "Weighted Score: " + saved.score + "%"
                                : "Score not calculated yet."
                            }
                        </p>
                    </form>
                </div>
            `;
        }).join("")}

        <div class="content-card" style="margin-top:25px">
            <h3 class="card-title">Idea Ranking</h3>

            <div class="ranking-list">
                ${
                    [...ideas]
                        .sort((a, b) =>
                            (scores[b.id]?.score || 0) -
                            (scores[a.id]?.score || 0)
                        )
                        .map((idea, index) => `
                            <div class="ranking-row">
                                <strong>#${index + 1}</strong>
                                <span>${escapeHTML(idea.name)}</span>
                                <strong>${scores[idea.id]?.score ?? "—"}%</strong>
                            </div>
                        `).join("")
                }
            </div>
        </div>
    `;

    $$(".score-form").forEach(form => {
        form.addEventListener("submit", event => {
            event.preventDefault();

            const id = Number(form.dataset.scoreId);
            const values = {};

            scoreCriteria.forEach(item => {
                const input = form.elements[item.id];
                const value = Number(input.value);

                if (!Number.isInteger(value) || value < 1 || value > 5) {
                    input.setCustomValidity("Enter a whole number from 1 to 5.");
                    input.reportValidity();
                    return;
                }

                input.setCustomValidity("");
                values[item.id] = value;
            });

            if (Object.keys(values).length !== scoreCriteria.length) return;

            const weightedScore = scoreCriteria.reduce((total, item) => {
                return total + values[item.id] * item.weight / 5;
            }, 0);

            scores[id] = {
                ...values,
                score: Math.round(weightedScore)
            };

            saveData("fitflexScores", scores);

            renderScorecard();
            updateDashboard();
        });
    });
}


/* =====================================
   MODULE 3: PRODUCT STAGE TRACKER
===================================== */

const stageNames = [
    "Idea Generation",
    "Idea Screening",
    "Concept Development",
    "Commercial Feasibility",
    "Product Development",
    "Test Marketing",
    "Commercialization"
];

function renderStages() {
    const container = $("#stage-content");

    if (!container) return;

    if (!Array.isArray(stages) || stages.length !== stageNames.length) {
        stages = stageNames.map((name, index) =>
            Boolean(stages[index])
        );
        saveData("fitflexStages", stages);
    }

    const completed = stages.filter(Boolean).length;
    const percentage = Math.round(completed / stageNames.length * 100);

    container.innerHTML = `
        <div class="content-card">
            <div class="progress-heading">
                <h3>Overall Development Progress</h3>
                <strong>${percentage}%</strong>
            </div>

            <div class="progress-track">
                <div class="progress-fill" style="width:${percentage}%"></div>
            </div>

            <p>${completed} out of 7 stages completed.</p>
        </div>

        <div class="stage-list">
            ${stageNames.map((name, index) => `
                <div class="stage-card ${stages[index] ? "completed" : ""}">
                    <div class="stage-number">${index + 1}</div>

                    <div class="stage-info">
                        <h3>${name}</h3>
                        <p>
                            ${
                                stages[index]
                                ? "This stage has been completed."
                                : "Mark this stage as completed when finished."
                            }
                        </p>
                    </div>

                    <label class="stage-checkbox">
                        <input
                            type="checkbox"
                            data-stage="${index}"
                            ${stages[index] ? "checked" : ""}>
                        Completed
                    </label>
                </div>
            `).join("")}
        </div>
    `;

    $$("[data-stage]").forEach(input => {
        input.addEventListener("change", () => {
            const index = Number(input.dataset.stage);

            stages[index] = input.checked;

            saveData("fitflexStages", stages);

            renderStages();
            updateDashboard();
        });
    });
}

/* =====================================
   MODULE 4: PRICING CALCULATOR
===================================== */

function calculatePricing() {
    const totalCost =
        pricing.material +
        pricing.labor +
        pricing.overhead +
        pricing.other;

    const sellingPrice =
        totalCost * (1 + pricing.markup / 100);

    const profit = sellingPrice - totalCost;

    let competitorMessage = "Enter a competitor price to compare.";

    if (pricing.competitor > 0) {
        if (sellingPrice < pricing.competitor) {
            competitorMessage =
                "FitFlex is cheaper than the competitor by " +
                formatMoney(pricing.competitor - sellingPrice) + ".";
        } else if (sellingPrice > pricing.competitor) {
            competitorMessage =
                "FitFlex is more expensive than the competitor by " +
                formatMoney(sellingPrice - pricing.competitor) + ".";
        } else {
            competitorMessage =
                "FitFlex and the competitor have equal prices.";
        }
    }

    return {
        totalCost,
        sellingPrice,
        profit,
        competitorMessage
    };
}

function renderPricing() {
    const container = $("#pricing-content");

    if (!container) return;

    const result = calculatePricing();

    container.innerHTML = `
        <div class="content-card">

            <h3 class="card-title">Product Cost Details</h3>

            <p>
                Enter the estimated cost of producing one FitFlex product.
                All cost values below are per unit.
            </p>

            <form id="pricing-form">

                <div class="form-grid">

                    <div class="form-group">
                        <label>Material Cost (Rs.)</label>
                        <input
                            type="number"
                            min="0"
                            step="1"
                            name="material"
                            value="${pricing.material}"
                            required>
                    </div>

                    <div class="form-group">
                        <label>Labor Cost (Rs.)</label>
                        <input
                            type="number"
                            min="0"
                            step="1"
                            name="labor"
                            value="${pricing.labor}"
                            required>
                    </div>

                    <div class="form-group">
                        <label>Overhead Cost Per Product (Rs.)</label>
                        <input
                            type="number"
                            min="0"
                            step="1"
                            name="overhead"
                            value="${pricing.overhead}"
                            required>
                    </div>

                    <div class="form-group">
                        <label>Other Cost (Rs.)</label>
                        <input
                            type="number"
                            min="0"
                            step="1"
                            name="other"
                            value="${pricing.other}"
                            required>
                    </div>

                    <div class="form-group">
                        <label>Markup Percentage (%)</label>
                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            name="markup"
                            value="${pricing.markup}"
                            required>
                    </div>

                    <div class="form-group">
                        <label>Competitor Selling Price (Rs.)</label>
                        <input
                            type="number"
                            min="0"
                            step="1"
                            name="competitor"
                            value="${pricing.competitor}"
                            required>
                    </div>

                </div>

                <button class="action-btn">
                    Calculate Selling Price
                </button>

            </form>
        </div>

        <div class="card-grid" style="margin-top:20px">

            <div class="content-card">
                <h3>Total Cost Per Unit</h3>
                <h2>${formatMoney(result.totalCost)}</h2>
            </div>

            <div class="content-card">
                <h3>Suggested Selling Price</h3>
                <h2>${formatMoney(result.sellingPrice)}</h2>
            </div>

            <div class="content-card">
                <h3>Profit Per Unit</h3>
                <h2>${formatMoney(result.profit)}</h2>
            </div>

        </div>

        <div class="content-card" style="margin-top:20px">
            <h3 class="card-title">Competitor Price Comparison</h3>
            <p>${escapeHTML(result.competitorMessage)}</p>
        </div>
    `;

    $("#pricing-form").addEventListener("submit", event => {
        event.preventDefault();

        const form = event.currentTarget;
        const fields = [
            "material",
            "labor",
            "overhead",
            "other",
            "markup",
            "competitor"
        ];

        const updated = {};

        for (const field of fields) {
            const input = form.elements[field];
            const value = Number(input.value);

            if (
                input.value.trim() === "" ||
                !Number.isFinite(value) ||
                value < 0
            ) {
                input.setCustomValidity("Enter a valid non-negative number.");
                input.reportValidity();
                return;
            }

            input.setCustomValidity("");
            updated[field] = value;
        }

        pricing = updated;

        saveData("fitflexPricing", pricing);

        renderPricing();
        updateDashboard();
    });
}


/* =====================================
   MODULE 5: PRICING FACTORS
===================================== */

const pricingFactors = [
    {
        heading: "Internal Factors",
        items: [
            {
                id: "cost",
                name: "Cost of Production",
                description: "Material, labor and production expenses."
            },
            {
                id: "objectives",
                name: "Company Objectives",
                description: "Business goals and desired profitability."
            },
            {
                id: "product",
                name: "Product Quality and Features",
                description: "Quality, design and adjustable features."
            },
            {
                id: "marketing",
                name: "Marketing Strategy",
                description: "Brand positioning and promotional strategy."
            }
        ]
    },
    {
        heading: "External Factors",
        items: [
            {
                id: "demand",
                name: "Customer Demand",
                description: "Customer willingness to purchase FitFlex."
            },
            {
                id: "competition",
                name: "Competitor Prices",
                description: "Prices charged by competing clothing brands."
            },
            {
                id: "economy",
                name: "Economic Conditions",
                description: "Inflation, purchasing power and market conditions."
            },
            {
                id: "suppliers",
                name: "Suppliers",
                description: "Availability and prices of raw materials."
            }
        ]
    }
];

function renderFactors() {
    const container = $("#factors-content");

    if (!container) return;

    let totalFactors = 0;

    pricingFactors.forEach(group => {
        totalFactors += group.items.length;
    });

    const completed = factors.length;

    container.innerHTML = `
        <div class="content-card">
            <div class="progress-heading">
                <h3>Pricing Factors Evaluation</h3>
                <strong>${completed}/${totalFactors}</strong>
            </div>

            <div class="progress-track">
                <div class="progress-fill"
                    style="width:${completed / totalFactors * 100}%">
                </div>
            </div>

            <p>Check each factor after considering it in your pricing decision.</p>
        </div>

        ${pricingFactors.map(group => `
            <div class="content-card" style="margin-top:20px">
                <h3 class="card-title">${group.heading}</h3>

                <div class="factor-list">
                    ${group.items.map(item => `
                        <label class="factor-item">
                            <input
                                type="checkbox"
                                data-factor="${item.id}"
                                ${factors.includes(item.id) ? "checked" : ""}>

                            <div>
                                <strong>${item.name}</strong>
                                <p>${item.description}</p>
                            </div>
                        </label>
                    `).join("")}
                </div>
            </div>
        `).join("")}
    `;

    $$("[data-factor]").forEach(input => {
        input.addEventListener("change", () => {
            const id = input.dataset.factor;

            if (input.checked) {
                if (!factors.includes(id)) {
                    factors.push(id);
                }
            } else {
                factors = factors.filter(item => item !== id);
            }

            saveData("fitflexFactors", factors);

            renderFactors();
        });
    });
}


/* =====================================
   MODULE 6: BREAK-EVEN ANALYSIS
===================================== */

function calculateBreakEven() {
    const contribution =
        breakEven.price - breakEven.variable;

    if (
        breakEven.fixed <= 0 ||
        breakEven.price <= 0 ||
        breakEven.variable < 0 ||
        breakEven.quantity < 0 ||
        contribution <= 0
    ) {
        return {
            valid: false,
            contribution
        };
    }

    const units = Math.ceil(
        breakEven.fixed / contribution
    );

    const revenue =
        breakEven.price * breakEven.quantity;

    const totalVariable =
        breakEven.variable * breakEven.quantity;

    const totalCost =
        breakEven.fixed + totalVariable;

    const profit = revenue - totalCost;

    return {
        valid: true,
        contribution,
        units,
        revenue,
        totalCost,
        profit
    };
}

function renderBreakEven() {
    const container = $("#breakeven-content");

    if (!container) return;

    const result = calculateBreakEven();

    container.innerHTML = `
        <div class="content-card">

            <h3 class="card-title">Break-even Input Details</h3>

            <p>
                Enter your monthly fixed costs, variable cost per unit,
                selling price per unit and expected monthly sales.
            </p>

            <form id="break-even-form">

                <div class="form-grid">

                    <div class="form-group">
                        <label>Monthly Fixed Costs (Rs.)</label>
                        <input
                            type="number"
                            min="1"
                            step="1"
                            name="fixed"
                            value="${breakEven.fixed}"
                            required>
                    </div>

                    <div class="form-group">
                        <label>Variable Cost Per Unit (Rs.)</label>
                        <input
                            type="number"
                            min="0"
                            step="1"
                            name="variable"
                            value="${breakEven.variable}"
                            required>
                    </div>

                    <div class="form-group">
                        <label>Selling Price Per Unit (Rs.)</label>
                        <input
                            type="number"
                            min="1"
                            step="1"
                            name="price"
                            value="${breakEven.price}"
                            required>
                    </div>

                    <div class="form-group">
                        <label>Expected Monthly Sales (Units)</label>
                        <input
                            type="number"
                            min="0"
                            step="1"
                            name="quantity"
                            value="${breakEven.quantity}"
                            required>
                    </div>

                </div>

                <button class="action-btn">
                    Calculate Break-even Point
                </button>

            </form>
        </div>

        <div class="content-card" style="margin-top:20px">

            <h3 class="card-title">Break-even Results</h3>

            ${
                result.valid
                ? `
                    <div class="result-grid">

                        <div class="result-box">
                            <span>Contribution Per Unit</span>
                            <h2>${formatMoney(result.contribution)}</h2>
                        </div>

                        <div class="result-box">
                            <span>Break-even Quantity</span>
                            <h2>${result.units} Units</h2>
                        </div>

                        <div class="result-box">
                            <span>Expected Revenue</span>
                            <h2>${formatMoney(result.revenue)}</h2>
                        </div>

                        <div class="result-box">
                            <span>Expected Total Cost</span>
                            <h2>${formatMoney(result.totalCost)}</h2>
                        </div>

                        <div class="result-box">
                            <span>Expected Monthly Profit/Loss</span>
                            <h2>${formatMoney(Math.abs(result.profit))}</h2>
                            <p>${result.profit >= 0 ? "Profit" : "Loss"}</p>
                        </div>

                    </div>

                    <p style="margin-top:15px">
                        ${
                            breakEven.quantity >= result.units
                            ? "Your expected sales reach or exceed the break-even point."
                            : "Your expected sales are below the break-even point."
                        }
                    </p>
                `
                : `
                    <div class="empty-state">
                        <h3>Unable to Calculate</h3>
                        <p>
                            Enter positive monthly fixed costs and selling price.
                            The selling price must be greater than the
                            variable cost per unit.
                        </p>
                    </div>
                `
            }

        </div>

        <div class="content-card" style="margin-top:20px">
            <h3 class="card-title">Break-even Chart</h3>
            <div id="break-even-chart"></div>
        </div>
    `;

    $("#break-even-form").addEventListener("submit", event => {
        event.preventDefault();

        const form = event.currentTarget;
        const fields = ["fixed", "variable", "price", "quantity"];
        const updated = {};

        for (const field of fields) {
            const input = form.elements[field];
            const value = Number(input.value);

            if (
                input.value.trim() === "" ||
                !Number.isFinite(value) ||
                value < 0 ||
                (field === "fixed" && value <= 0) ||
                (field === "price" && value <= 0) ||
                !Number.isInteger(value)
            ) {
                input.setCustomValidity(
                    "Enter a valid whole number. Fixed costs and selling price must be greater than zero."
                );
                input.reportValidity();
                return;
            }

            input.setCustomValidity("");
            updated[field] = value;
        }

        if (updated.price <= updated.variable) {
            form.elements.price.setCustomValidity(
                "Selling price must be greater than variable cost."
            );
            form.elements.price.reportValidity();
            return;
        }

        breakEven = updated;

        saveData("fitflexBreakEven", breakEven);

        renderBreakEven();
    });

    if (result.valid) {
        drawBreakEvenChart(result);
    }
}


/* =====================================
   BREAK-EVEN CHART
===================================== */

function drawBreakEvenChart(result) {
    const chart = $("#break-even-chart");

    if (!chart) return;

    const fixed = breakEven.fixed;
    const variable = breakEven.variable;
    const price = breakEven.price;
    const breakEvenUnits = result.units;

    const maxUnits = Math.max(
        breakEven.quantity,
        breakEvenUnits * 1.5,
        10
    );

    const maxValue = Math.max(
        fixed + variable * maxUnits,
        price * maxUnits,
        1
    );

    const width = 650;
    const height = 340;
    const left = 70;
    const right = 25;
    const top = 25;
    const bottom = 55;

    const graphWidth = width - left - right;
    const graphHeight = height - top - bottom;

    function x(value) {
        return left + value / maxUnits * graphWidth;
    }

    function y(value) {
        return top + graphHeight - value / maxValue * graphHeight;
    }

    const costEnd = fixed + variable * maxUnits;
    const revenueEnd = price * maxUnits;

    const breakEvenX = x(breakEvenUnits);
    const breakEvenY = y(price * breakEvenUnits);

    let grid = "";

    for (let i = 0; i <= 4; i++) {
        const value = maxValue * i / 4;
        const position = y(value);

        grid += `
            <line x1="${left}" y1="${position}"
                x2="${width - right}" y2="${position}"
                stroke="#dddddd" stroke-dasharray="4 4"/>

            <text x="${left - 10}" y="${position + 4}"
                text-anchor="end" font-size="11" fill="currentColor">
                ${Math.round(value).toLocaleString("en-PK")}
            </text>
        `;
    }

    chart.innerHTML = `
        <div style="width:100%;overflow-x:auto">

            <svg
                viewBox="0 0 ${width} ${height}"
                role="img"
                aria-label="Break-even chart showing revenue and total costs">

                ${grid}

                <line x1="${left}" y1="${top}"
                    x2="${left}" y2="${height - bottom}"
                    stroke="currentColor"/>

                <line x1="${left}" y1="${height - bottom}"
                    x2="${width - right}" y2="${height - bottom}"
                    stroke="currentColor"/>

                <line
                    x1="${x(0)}" y1="${y(fixed)}"
                    x2="${x(maxUnits)}" y2="${y(costEnd)}"
                    stroke="#F47762" stroke-width="3"/>

                <line
                    x1="${x(0)}" y1="${y(0)}"
                    x2="${x(maxUnits)}" y2="${y(revenueEnd)}"
                    stroke="#239F95" stroke-width="3"/>

                <line
                    x1="${breakEvenX}" y1="${top}"
                    x2="${breakEvenX}" y2="${height - bottom}"
                    stroke="#986B4D" stroke-dasharray="5 5"/>

                <circle
                    cx="${breakEvenX}"
                    cy="${breakEvenY}"
                    r="6"
                    fill="#986B4D"/>

                <text
                    x="${Math.min(breakEvenX + 8, width - 130)}"
                    y="${Math.max(breakEvenY - 12, top + 12)}"
                    font-size="12"
                    fill="currentColor">
                    Break-even
                </text>

                <text
                    x="${width / 2}"
                    y="${height - 10}"
                    text-anchor="middle"
                    font-size="12"
                    fill="currentColor">
                    Units Sold
                </text>

                <text
                    x="15"
                    y="${height / 2}"
                    transform="rotate(-90 15 ${height / 2})"
                    text-anchor="middle"
                    font-size="12"
                    fill="currentColor">
                    Amount (Rs.)
                </text>

            </svg>

        </div>

        <div style="display:flex;gap:20px;flex-wrap:wrap;margin-top:10px">
            <span>🟢 Revenue</span>
            <span>🟠 Total Cost</span>
            <span>🟤 Break-even Point</span>
        </div>
    `;
}

/* =====================================
   MODULE 7: DISTRIBUTION STRATEGY
===================================== */

const distributionOptions = [
    {
        id: "direct",
        name: "Direct Distribution",
        icon: "🏪",
        description:
            "FitFlex sells products directly to customers through its own website, social media or physical store.",
        advantages: [
            "Direct customer relationships",
            "More control over pricing",
            "Better understanding of customer preferences"
        ]
    },
    {
        id: "indirect",
        name: "Indirect Distribution",
        icon: "🚚",
        description:
            "FitFlex sells products through retailers, wholesalers or other intermediaries.",
        advantages: [
            "Wider market reach",
            "Access to established retailers",
            "Potentially higher sales volume"
        ]
    },
    {
        id: "dual",
        name: "Dual Distribution",
        icon: "🔄",
        description:
            "FitFlex uses both direct selling and intermediaries to reach customers.",
        advantages: [
            "Multiple sales channels",
            "Greater customer reach",
            "More flexible market coverage"
        ]
    }
];

function renderDistribution() {
    const container = $("#distribution-content");

    if (!container) return;

    container.innerHTML = `
        <div class="content-card">
            <h3 class="card-title">Choose Your Distribution Channel</h3>

            <p>
                Select the distribution strategy that best fits
                the FitFlex business model.
            </p>
        </div>

        <div class="card-grid" style="margin-top:20px">

            ${distributionOptions.map(option => `
                <div class="content-card distribution-card"
                    style="${distribution === option.id
                        ? "border:2px solid #239F95"
                        : ""}">

                    <div style="font-size:35px;margin-bottom:12px">
                        ${option.icon}
                    </div>

                    <h3>${option.name}</h3>

                    <p>${option.description}</p>

                    <h4 style="margin-top:15px">
                        Advantages
                    </h4>

                    <ul>
                        ${option.advantages.map(advantage => `
                            <li>${advantage}</li>
                        `).join("")}
                    </ul>

                    <button
                        type="button"
                        class="action-btn"
                        data-distribution="${option.id}">

                        ${
                            distribution === option.id
                            ? "✓ Selected"
                            : "Select Strategy"
                        }

                    </button>

                </div>
            `).join("")}

        </div>

        ${
            distribution
            ? `
                <div class="content-card" style="margin-top:20px">
                    <h3 class="card-title">Selected Distribution Strategy</h3>
                    <p>
                        ${
                            distributionOptions.find(
                                item => item.id === distribution
                            )?.name
                        }
                    </p>
                </div>
            `
            : ""
        }
    `;

    $$("[data-distribution]").forEach(button => {
        button.addEventListener("click", () => {
            distribution = button.dataset.distribution;

            saveData("fitflexDistribution", distribution);

            renderDistribution();
        });
    });
}


/* =====================================
   MODULE 8: PRODUCT SUMMARY
===================================== */

function renderSummary() {
    const container = $("#summary-content");

    if (!container) return;

    const pricingResult = calculatePricing();
    const breakEvenResult = calculateBreakEven();

    const completedStages = stages.filter(Boolean).length;

    const selectedDistribution =
        distributionOptions.find(item => item.id === distribution);

    const rankedIdeas = [...ideas].sort((a, b) => {
        return (scores[b.id]?.score || 0) -
            (scores[a.id]?.score || 0);
    });

    const factorNames = [];

    pricingFactors.forEach(group => {
        group.items.forEach(item => {
            if (factors.includes(item.id)) {
                factorNames.push(item.name);
            }
        });
    });

    container.innerHTML = `
        <div class="content-card summary-sheet">

            <div class="summary-header">
                <span class="section-tag">FITFLEX PRODUCT PLAN</span>

                <h1>FitFlex</h1>

                <p>
                    Product Planning and Development Summary
                </p>

                <p>
                    A Designers Hub Product Concept
                </p>
            </div>

            <hr>

            <section class="summary-section">

                <h2>1. Product Overview</h2>

                <p>
                    FitFlex is a proposed adjustable clothing product
                    designed to address common ready-to-wear fitting
                    difficulties. It focuses on comfort, flexibility
                    and personalized fitting through adjustable
                    garment features.
                </p>

                <p>
                    <strong>Target Customers:</strong>
                    Students, working women and everyday clothing buyers.
                </p>

            </section>

            <hr>

            <section class="summary-section">

                <h2>2. Product Ideas</h2>

                ${
                    ideas.length
                    ? `
                        <ul>
                            ${ideas.map(idea => `
                                <li>
                                    <strong>${escapeHTML(idea.name)}</strong>:
                                    ${escapeHTML(idea.description)}
                                </li>
                            `).join("")}
                        </ul>
                    `
                    : "<p>No product ideas have been added yet.</p>"
                }

            </section>

            <hr>

            <section class="summary-section">

                <h2>3. Weighted Scorecard</h2>

                ${
                    rankedIdeas.length
                    ? `
                        <ol>
                            ${rankedIdeas.map(idea => `
                                <li>
                                    ${escapeHTML(idea.name)} —
                                    ${scores[idea.id]?.score ?? "Not evaluated"}%
                                </li>
                            `).join("")}
                        </ol>
                    `
                    : "<p>No evaluated ideas available.</p>"
                }

            </section>

            <hr>

            <section class="summary-section">

                <h2>4. Product Development Progress</h2>

                <p>
                    ${completedStages} out of 7 stages completed.
                </p>

                <ul>
                    ${stageNames.map((name, index) => `
                        <li>
                            ${name} —
                            ${stages[index] ? "Completed" : "Pending"}
                        </li>
                    `).join("")}
                </ul>

            </section>

            <hr>

            <section class="summary-section">

                <h2>5. Pricing Plan</h2>

                <ul>
                    <li>Material Cost: ${formatMoney(pricing.material)}</li>
                    <li>Labor Cost: ${formatMoney(pricing.labor)}</li>
                    <li>Overhead Per Unit: ${formatMoney(pricing.overhead)}</li>
                    <li>Other Cost: ${formatMoney(pricing.other)}</li>
                    <li>Total Cost Per Unit: ${formatMoney(pricingResult.totalCost)}</li>
                    <li>Markup: ${pricing.markup}%</li>
                    <li>Suggested Selling Price: ${formatMoney(pricingResult.sellingPrice)}</li>
                    <li>Profit Per Unit: ${formatMoney(pricingResult.profit)}</li>
                </ul>

                <p>
                    <strong>Competitor Comparison:</strong>
                    ${escapeHTML(pricingResult.competitorMessage)}
                </p>

            </section>

            <hr>

            <section class="summary-section">

                <h2>6. Pricing Factors</h2>

                <p>
                    ${factorNames.length} pricing factors evaluated.
                </p>

                ${
                    factorNames.length
                    ? `
                        <ul>
                            ${factorNames.map(name => `
                                <li>${escapeHTML(name)}</li>
                            `).join("")}
                        </ul>
                    `
                    : "<p>No pricing factors have been checked yet.</p>"
                }

            </section>

            <hr>

            <section class="summary-section">

                <h2>7. Break-even Analysis</h2>

                ${
                    breakEvenResult.valid
                    ? `
                        <ul>
                            <li>Monthly Fixed Costs: ${formatMoney(breakEven.fixed)}</li>
                            <li>Variable Cost Per Unit: ${formatMoney(breakEven.variable)}</li>
                            <li>Selling Price Per Unit: ${formatMoney(breakEven.price)}</li>
                            <li>Contribution Per Unit: ${formatMoney(breakEvenResult.contribution)}</li>
                            <li>Break-even Quantity: ${breakEvenResult.units} units</li>
                            <li>Expected Monthly Sales: ${breakEven.quantity} units</li>
                            <li>Expected Monthly Revenue: ${formatMoney(breakEvenResult.revenue)}</li>
                            <li>Expected Monthly Profit/Loss: ${formatMoney(Math.abs(breakEvenResult.profit))} (${breakEvenResult.profit >= 0 ? "Profit" : "Loss"})</li>
                        </ul>

                        <p>
                            ${
                                breakEven.quantity >= breakEvenResult.units
                                ? "Expected sales reach or exceed the break-even point."
                                : "Expected sales are below the break-even point."
                            }
                        </p>
                    `
                    : `
                        <p>
                            Break-even results are not available.
                            Complete the break-even calculator to include
                            this information in your summary.
                        </p>
                    `
                }

            </section>

            <hr>

            <section class="summary-section">

                <h2>8. Distribution Strategy</h2>

                <p>
                    ${
                        selectedDistribution
                        ? selectedDistribution.name
                        : "No distribution strategy selected yet."
                    }
                </p>

                ${
                    selectedDistribution
                    ? `<p>${selectedDistribution.description}</p>`
                    : ""
                }

            </section>

            <hr>

            <div class="summary-footer">
                <h3>FitFlex Product Planning Studio</h3>

                <p>
                    Innovation & Entrepreneurship — Assignment 02
                </p>

                <p>
                    A Designers Hub Product Concept
                </p>
            </div>

        </div>

        <div class="summary-actions"
            style="display:flex;gap:12px;flex-wrap:wrap;margin-top:20px">

            <button type="button" class="action-btn" id="print-summary">
                🖨 Print Product Summary
            </button>

            <button type="button" class="secondary-btn" id="export-json">
                ↓ Export Project Data (JSON)
            </button>

        </div>
    `;

    $("#print-summary").addEventListener("click", () => {
        window.print();
    });

    $("#export-json").addEventListener("click", exportProjectData);
}


/* =====================================
   EXPORT PROJECT DATA AS JSON
===================================== */

function exportProjectData() {
    const projectData = {
        project: "FitFlex Product Planning Studio",
        product: "FitFlex",
        exportDate: new Date().toISOString(),

        ideas: ideas,
        scores: scores,
        stages: stages,

        pricing: pricing,
        factors: factors,

        breakEven: breakEven,

        distribution: distribution
    };

    const json = JSON.stringify(projectData, null, 4);

    const blob = new Blob([json], {
        type: "application/json"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "FitFlex_Project_Data.json";

    document.body.appendChild(link);

    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}


/* =====================================
   INITIALIZE APPLICATION
===================================== */

function initializeApp() {

    updateDashboard();

    renderIdeas();

    renderScorecard();

    renderStages();

    renderPricing();

    renderFactors();

    renderBreakEven();

    renderDistribution();

    renderSummary();

    showView("dashboard");
}

document.addEventListener("DOMContentLoaded", initializeApp);
