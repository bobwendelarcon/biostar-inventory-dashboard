// ======================================================
// LS PAGE 5 - BATCH PACKAGING RECORD
// ======================================================

const lsPage5Defaults = {
    "samplingInstructions": [
        "Collect the representative sample from the mixer.",
        "Measure 100 mL sample using graduated cylinder.",
        "Transfer the sample to amber bottle.",
        "Transfer the collected sample to Laboratory."
    ],
    "technicalSpecifications": [
        {
            "category": "Physical Test",
            "parameter": "Appearance",
            "specification": "Turbid liquid"
        },
        {
            "category": "Physical Test",
            "parameter": "Color",
            "specification": "Orange"
        },
        {
            "category": "Physical Test",
            "parameter": "Odor",
            "specification": "With characteristic odor"
        },
        {
            "category": "Physical Test",
            "parameter": "pH",
            "specification": "6 - 8"
        },
        {
            "category": "Packaging",
            "parameter": "Primary",
            "specification": "20 L White Round Container"
        }
    ],
    "packagingInstructions": [
        "Ensure the CLEANED status label and line clearance before starting a new batch product.",
        "Ensure that the area is free from cleaning materials and chemical residues.",
        "Ensure that the area is clear of any items, debris, or materials from previous production and anything not related to the current product.",
        "Batch must be released from Quality Control for packaging.",
        "Make sure that all packaging materials, like dome type bottle and cap, corrugated box, labels are available in line according to packaging order.",
        "Turn on the automatic filling machine.",
        "Set the filling and capping of WIPEOUT.",
        "After capping, the production personnel must transfer the filled gallon with cap to the induction sealing machine.",
        "After induction sealing, attach the approved label with Lot Number, Mfg. date and Exp. Date.",
        "The Line Leader/QC inspector must check if the bottle is filled and tightly closed.",
        "Attach the QC Passed Sticker on the box.",
        "Transfer the Finished Goods to Finished Goods Staging Area.",
        "Dated evidence of the checks must be signed and recorded in the BMR.",
        "Transfer the BMR to the Production Supervisor/Manager.",
        "Clean the area after packaging."
    ],
    "equipment": [
        {
            "name": "Filling Machine",
            "condition": "Good Condition"
        },
        {
            "name": "Induction Sealing Machine",
            "condition": "Good Condition"
        },
        {
            "name": "Coding Machine",
            "condition": "Good Condition"
        }
    ],
    "qcParameters": [
        "Primary Packaging",
        "Secondary Packaging",
        "Lot Number",
        "Manufacturing Date",
        "Expiration Date",
        "Label"
    ]
};


let lsPackagingModalInstance = null;
let lsPackagingTargetRow = null;

let lsPackagingCurrentPage = 1;
let lsPackagingTotalPages = 1;
let lsPackagingItems = [];

let lsPackagingSearchTimer = null;
let lsPackagingRequestController = null;
let lsPackagingRequestVersion = 0;

let lsPackagingStockCache = new Map();
let lsPackagingStockBranch = null;
let lsPackagingStockLoaded = false;
let lsPackagingStockLoading = false;
let lsPackagingStockUpdatedAt = null;

let lsPackagingStockController = null;
let lsPackagingStockVersion = 0;



// ======================================================
// HELPERS
// ======================================================

function ls5Escape(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}


function ls5DeleteButton() {

    return `
        <button type="button"
                class="btn btn-outline-danger btn-sm"
                onclick="removeLsPage5Row(this)">
            <i class="bi bi-trash"></i>
        </button>
    `;
}


function renumberLsPage5Rows(bodyId) {

    const body = document.getElementById(bodyId);

    if (!body) return;

    Array.from(body.rows).forEach((row, index) => {

        row.cells[0].textContent = index + 1;

    });

    const count = document.getElementById(
        "lsPackagingInstructionCount"
    );

    const packagingBody = document.getElementById(
        "lsPackagingInstructionBody"
    );

    if (count && packagingBody) {

        count.textContent =
            `${packagingBody.rows.length} of 15 instruction rows`;
    }
}


function removeLsPage5Row(button) {

    const row = button.closest("tr");
    const bodyId = row.parentElement.id;

    row.remove();

    renumberLsPage5Rows(bodyId);

    if (bodyId === "lsPackagingMaterialBody") {

        renderLsPackagingStock();
    }
}


// ======================================================
// SAMPLING PROCEDURE
// ======================================================

function addLsSamplingInstruction(instruction = "") {

    const body = document.getElementById(
        "lsSamplingInstructionBody"
    );

    if (!body) return;

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <textarea
                class="form-control form-control-sm ls-sampling-instruction"
                rows="2"
                placeholder="Enter sampling instruction..."
            >${ls5Escape(instruction)}</textarea>
        </td>

        <td class="text-center">
            ${ls5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberLsPage5Rows(body.id);
}


// ======================================================
// TECHNICAL SPECIFICATIONS
// ======================================================

function addLsTechnicalSpecification(
    category = "",
    parameter = "",
    specification = ""
) {

    const body = document.getElementById(
        "lsTechnicalSpecificationBody"
    );

    if (!body) return;

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <input type="text"
                   class="form-control form-control-sm ls-spec-category"
                   value="${ls5Escape(category)}"
                   placeholder="Category" />
        </td>

        <td>
            <input type="text"
                   class="form-control form-control-sm ls-spec-parameter"
                   value="${ls5Escape(parameter)}"
                   placeholder="Parameter" />
        </td>

        <td>
            <input type="text"
                   class="form-control form-control-sm ls-spec-value"
                   value="${ls5Escape(specification)}"
                   placeholder="Specification" />
        </td>

        <td>
            <input class="form-control form-control-sm"
                   placeholder="Production only"
                   disabled />
        </td>

        <td>
            <input class="form-control form-control-sm"
                   placeholder="QC only"
                   disabled />
        </td>

        <td class="text-center">
            ${ls5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberLsPage5Rows(body.id);
}


// ======================================================
// PACKAGING PROCEDURE
// ======================================================

function addLsPackagingInstruction(
    instruction = "",
    responsible = ""
) {

    const body = document.getElementById(
        "lsPackagingInstructionBody"
    );

    if (!body) return;

    if (body.rows.length >= 15) {

        alert("Maximum of 15 packaging instructions allowed.");

        return;
    }

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <textarea
                class="form-control form-control-sm ls-packaging-instruction"
                rows="2"
                placeholder="Enter packaging instruction..."
            >${ls5Escape(instruction)}</textarea>
        </td>

        <td>
            <input class="form-control form-control-sm"
                   placeholder="Production only"
                   disabled />
        </td>

        <td>
            <input type="text"
                   class="form-control form-control-sm ls-packaging-responsible"
                   value="${ls5Escape(responsible)}"
                   placeholder="e.g. Line Leader" />
        </td>

        <td class="text-center">
            ${ls5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberLsPage5Rows(body.id);
}


// ======================================================
// PACKAGING MATERIALS
// ======================================================


function addLsPackagingMaterial(
    materialId = "",
    requiredQty = "",
    materialName = "",
    materialCode = "",
    uom = ""
) {
    const body = document.getElementById(
        "lsPackagingMaterialBody"
    );

    if (!body) return;

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <input type="hidden"
                   class="ls-pm-material"
                   value="${ls5Escape(materialId)}" />

            <input type="hidden"
                   class="ls-pm-material-name"
                   value="${ls5Escape(materialName)}" />

            <input type="hidden"
                   class="ls-pm-material-code"
                   value="${ls5Escape(materialCode)}" />

            <button type="button"
                    class="btn btn-outline-secondary btn-sm w-100 text-start"
                    onclick="openLsPackagingMaterialModal(this)">

                <div class="ls-pm-display-name">
                    ${ls5Escape(
        materialName || "Select Packaging Material"
    )}
                </div>

                <div class="ls-pm-display-code small text-muted
                    ${materialCode ? "" : "d-none"}">
                    ${ls5Escape(materialCode)}
                </div>

            </button>
        </td>

        <td>
            <input type="number"
                   min="0"
                   step="0.001"
                   value="${ls5Escape(requiredQty)}"
                   class="form-control form-control-sm ls-pm-qty"
                   placeholder="0"
                   oninput="renderLsPackagingStock()" />
        </td>

        <td>
            <input class="form-control form-control-sm ls-pm-uom"
                   value="${ls5Escape(uom)}"
                   readonly />
        </td>

        <td class="text-end ls-pm-onhand">—</td>

        <td class="text-end ls-pm-available">—</td>

        <td class="text-end ls-pm-shortage">—</td>

        <td class="text-center ls-pm-status">
            <span class="badge bg-secondary">
                Pending
            </span>
        </td>

        <td class="text-center">
            ${ls5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberLsPage5Rows(body.id);

    renderLsPackagingStock();

    return row;
}



async function loadLsPackagingWarehouses(
    selectedBranchId = "BR1"
) {
    const select = document.getElementById(
        "lsPackagingWarehouse"
    );

    if (!select) return;

    select.disabled = true;

    try {
        const response = await fetch(
            "/ManufacturingRecord/branches",
            {
                credentials: "same-origin",
                cache: "no-store"
            }
        );

        if (!response.ok) {
            throw new Error("Failed to load warehouses.");
        }

        const result = await response.json();

        if (!Array.isArray(result)) {
            throw new Error("Invalid warehouse response.");
        }

        const branches = result
            .filter(x =>
                x.is_deleted === false &&
                x.branch_id &&
                x.branch_name
            )
            .sort((a, b) =>
                a.branch_name.localeCompare(b.branch_name)
            );

        select.innerHTML = "";

        select.add(new Option(
            "All Warehouses",
            "ALL"
        ));

        branches.forEach(branch => {
            select.add(new Option(
                branch.branch_name,
                branch.branch_id
            ));
        });

        select.value = branches.some(
            x => x.branch_id === selectedBranchId
        )
            ? selectedBranchId
            : "ALL";

        select.disabled = false;

        await refreshLsPackagingStock(true);

    } catch (error) {
        console.error(error);

        select.innerHTML =
            '<option value="">Failed to load warehouses</option>';

        document.getElementById(
            "lsPackagingStockUpdated"
        ).textContent = "Warehouse data unavailable.";
    }
}


function openLsPackagingMaterialModal(button) {

    lsPackagingTargetRow = button.closest("tr");

    const modal = document.getElementById(
        "lsPackagingMaterialModal"
    );

    if (!modal) return;

    if (modal.parentElement !== document.body) {
        document.body.appendChild(modal);
    }

    lsPackagingModalInstance =
        bootstrap.Modal.getOrCreateInstance(modal);

    document.getElementById(
        "lsPackagingMaterialKeyword"
    ).value = "";

    lsPackagingCurrentPage = 1;
    lsPackagingTotalPages = 1;

    lsPackagingModalInstance.show();

    loadLsPackagingMaterials(1);
}


function scheduleLsPackagingMaterialSearch() {

    clearTimeout(lsPackagingSearchTimer);

    lsPackagingSearchTimer = setTimeout(() => {
        loadLsPackagingMaterials(1);
    }, 350);
}


async function loadLsPackagingMaterials(page = 1) {

    clearTimeout(lsPackagingSearchTimer);

    const keyword = document.getElementById(
        "lsPackagingMaterialKeyword"
    ).value.trim();

    const body = document.getElementById(
        "lsPackagingMaterialTableBody"
    );

    const previous = document.getElementById(
        "lsPackagingMaterialPrevious"
    );

    const next = document.getElementById(
        "lsPackagingMaterialNext"
    );

    const count = document.getElementById(
        "lsPackagingMaterialRecordCount"
    );

    const requestVersion = ++lsPackagingRequestVersion;

    if (lsPackagingRequestController) {
        lsPackagingRequestController.abort();
    }

    lsPackagingRequestController =
        new AbortController();

    const signal =
        lsPackagingRequestController.signal;

    page = Math.max(1, page);

    lsPackagingItems = [];

    previous.disabled = true;
    next.disabled = true;

    count.textContent = "Loading materials...";

    body.innerHTML = `
        <tr>
            <td colspan="6"
                class="text-center py-4">

                <div class="spinner-border spinner-border-sm
                            text-primary me-2"></div>

                Loading packaging materials...
            </td>
        </tr>
    `;

    try {

        const params = new URLSearchParams({
            search: keyword,
            page: page,
            categoryId: 1
        });

        const response = await fetch(
            `/ManufacturingRecord/materials?${params}`,
            {
                credentials: "same-origin",
                cache: "no-store",
                signal: signal
            }
        );

        if (!response.ok) {
            throw new Error(
                "Failed to load packaging materials."
            );
        }

        const result = await response.json();

        if (!Array.isArray(result.data)) {
            throw new Error("Invalid material response.");
        }

        await refreshLsPackagingStock();

        if (requestVersion !== lsPackagingRequestVersion) {
            return;
        }

        lsPackagingItems = result.data.filter(
            x =>
                x.is_active === true &&
                Number(x.material_category_id) === 1
        );

        lsPackagingCurrentPage =
            Number(result.page) || page;

        lsPackagingTotalPages = Math.max(
            1,
            Math.ceil(
                Number(result.total) /
                (Number(result.pageSize) || 20)
            )
        );

        renderLsPackagingMaterialResults();

        count.textContent =
            `${lsPackagingItems.length} selectable on this page` +
            ` | ${result.total} total matches`;

        document.getElementById(
            "lsPackagingMaterialPageIndicator"
        ).textContent =
            `Page ${lsPackagingCurrentPage} of ` +
            `${lsPackagingTotalPages}`;

        previous.disabled =
            lsPackagingCurrentPage <= 1;

        next.disabled =
            lsPackagingCurrentPage >= lsPackagingTotalPages;

    } catch (error) {

        if (
            error.name === "AbortError" ||
            requestVersion !== lsPackagingRequestVersion
        ) {
            return;
        }

        console.error(error);

        count.textContent = "Unable to load materials.";

        body.innerHTML = `
            <tr>
                <td colspan="6"
                    class="text-center text-danger py-4">
                    Failed to load packaging materials.
                    Please try again.
                </td>
            </tr>
        `;
    }
}


function renderLsPackagingMaterialResults() {

    const body = document.getElementById(
        "lsPackagingMaterialTableBody"
    );

    if (!body) return;

    if (lsPackagingItems.length === 0) {

        body.innerHTML = `
            <tr>
                <td colspan="6"
                    class="text-center text-muted py-4">
                    No packaging materials found.
                </td>
            </tr>
        `;

        return;
    }

    body.innerHTML = lsPackagingItems.map(
        (material, index) => {

            const stock = lsPackagingStockCache.get(
                Number(material.material_id)
            );

            let availableText = "—";
            let availableClass = "text-muted";

            let status = `
                <span class="badge bg-secondary">
                    Unknown
                </span>
            `;

            if (lsPackagingStockLoading) {

                status = `
                    <span class="badge bg-secondary">
                        Checking
                    </span>
                `;

            } else if (stock && lsPackagingStockLoaded) {

                availableText =
                    stock.available.toFixed(3);

                if (stock.available > 0) {

                    availableClass = "text-success";

                    status = `
                        <span class="badge bg-success">
                            In Stock
                        </span>
                    `;

                } else {

                    availableClass = "text-danger";

                    status = `
                        <span class="badge bg-danger">
                            No Stock
                        </span>
                    `;
                }
            }

            return `
                <tr class="ls-pm-selectable"
                    tabindex="0"
                    onclick="confirmLsPackagingMaterial(${index})"
                    onkeydown="
                        if(event.key === 'Enter' ||
                           event.key === ' ') {
                            event.preventDefault();
                            confirmLsPackagingMaterial(${index});
                        }
                    ">

                    <td>
                        ${ls5Escape(material.material_code)}
                    </td>

                    <td>
                        ${ls5Escape(material.material_name)}

                        <div class="small text-muted">
                            ID: ${ls5Escape(material.material_id)}
                        </div>
                    </td>

                    <td>
                        ${ls5Escape(material.category_name)}

                        <div class="small text-muted">
                            ${ls5Escape(
                material.subcategory_name
            )}
                        </div>
                    </td>

                    <td class="text-center">
                        ${ls5Escape(material.uom)}
                    </td>

                    <td class="text-end ${availableClass}">
                        ${availableText}
                    </td>

                    <td class="text-center">
                        ${status}
                    </td>

                </tr>
            `;
        }
    ).join("");
}

function confirmLsPackagingMaterial(index) {

    const material = lsPackagingItems[index];
    const row = lsPackagingTargetRow;

    if (!material || !row || !row.isConnected) {
        return;
    }

    const materialInput = row.querySelector(
        ".ls-pm-material"
    );

    const qtyInput = row.querySelector(
        ".ls-pm-qty"
    );

    const previousId = materialInput.value;

    materialInput.value = material.material_id;

    row.querySelector(
        ".ls-pm-material-name"
    ).value = material.material_name;

    row.querySelector(
        ".ls-pm-material-code"
    ).value = material.material_code;

    row.querySelector(
        ".ls-pm-uom"
    ).value = material.uom || "";

    row.querySelector(
        ".ls-pm-display-name"
    ).textContent = material.material_name;

    const codeDisplay = row.querySelector(
        ".ls-pm-display-code"
    );

    codeDisplay.textContent = material.material_code;

    codeDisplay.classList.remove("d-none");

    if (previousId !== String(material.material_id)) {
        qtyInput.value = "";
    }

    lsPackagingTargetRow = null;

    const modal = document.getElementById(
        "lsPackagingMaterialModal"
    );

    modal.addEventListener(
        "hidden.bs.modal",
        () => {
            if (qtyInput.isConnected) {
                qtyInput.focus();
            }
        },
        { once: true }
    );

    lsPackagingModalInstance.hide();

    refreshLsPackagingStock(true);
}





// ======================================================
// PACKAGING STOCK AVAILABILITY
// ======================================================

async function refreshLsPackagingStock(manualRefresh = false) {

    const warehouse = document.getElementById(
        "lsPackagingWarehouse"
    );

    if (!warehouse) return;

    const branchId = warehouse.value;

    if (!branchId) {
        renderLsPackagingStock();
        return;
    }

    const branchChanged =
        lsPackagingStockBranch !== branchId;

    const needsReload =
        manualRefresh ||
        branchChanged ||
        (!lsPackagingStockLoaded &&
            !lsPackagingStockLoading);

    if (!needsReload) {
        renderLsPackagingStock();
        return;
    }

    const version = ++lsPackagingStockVersion;

    if (lsPackagingStockController) {
        lsPackagingStockController.abort();
    }

    lsPackagingStockController =
        new AbortController();

    lsPackagingStockBranch = branchId;
    lsPackagingStockCache = new Map();
    lsPackagingStockLoaded = false;
    lsPackagingStockLoading = true;
    lsPackagingStockUpdatedAt = null;

    renderLsPackagingStock();

    try {

        const params = new URLSearchParams({
            branchId: branchId,
            categoryId: 1
        });

        const response = await fetch(
            `/ManufacturingRecord/material-stock?${params}`,
            {
                method: "GET",
                credentials: "same-origin",
                cache: "no-store",
                headers: {
                    "Accept": "application/json"
                },
                signal: lsPackagingStockController.signal
            }
        );

        if (!response.ok) {
            throw new Error(
                "Failed to retrieve packaging stock."
            );
        }

        const result = await response.json();

        if (!Array.isArray(result.items)) {
            throw new Error(
                "Invalid packaging inventory response."
            );
        }

        if (version !== lsPackagingStockVersion) {
            return;
        }

        const stockMap = new Map();

        result.items.forEach(item => {

            const materialId = Number(item.materialId);

            const onHand = item.onHandQuantity;
            const available = item.availableQuantity;
            const expired = item.expiredQuantity;

            if (
                !Number.isInteger(materialId) ||
                materialId <= 0 ||
                !Number.isFinite(onHand) ||
                !Number.isFinite(available)
            ) {
                return;
            }

            stockMap.set(materialId, {
                onHand: onHand,
                available: Math.max(0, available),
                expired: Number.isFinite(expired)
                    ? expired
                    : 0
            });
        });

        lsPackagingStockCache = stockMap;
        lsPackagingStockLoaded = true;
        lsPackagingStockUpdatedAt = new Date();

    } catch (error) {

        if (
            error.name === "AbortError" ||
            version !== lsPackagingStockVersion
        ) {
            return;
        }

        console.error(
            "BM packaging stock error:",
            error
        );

        lsPackagingStockCache = new Map();
        lsPackagingStockLoaded = false;
        lsPackagingStockUpdatedAt = null;

    } finally {

        if (version === lsPackagingStockVersion) {

            lsPackagingStockLoading = false;

            renderLsPackagingStock();

            if (lsPackagingItems.length > 0) {
                renderLsPackagingMaterialResults();
            }
        }
    }
}


function formatLsPackagingQuantity(value) {

    return Number(value).toLocaleString("en-US", {
        minimumFractionDigits: 3,
        maximumFractionDigits: 3
    });
}

function renderLsPackagingStock() {

    const body = document.getElementById(
        "lsPackagingMaterialBody"
    );

    if (!body) return;

    const rows = Array.from(body.rows);

    const requiredByMaterial = new Map();
    const materialStatuses = new Map();

    let availableCount = 0;
    let insufficientCount = 0;
    let noStockCount = 0;
    let unknownCount = 0;

    // ==========================================
    // COMBINE DUPLICATE MATERIAL REQUIREMENTS
    // ==========================================

    rows.forEach(row => {

        const materialId = Number(
            row.querySelector(".ls-pm-material").value
        );

        const qty = Number(
            row.querySelector(".ls-pm-qty").value
        );

        if (
            !Number.isInteger(materialId) ||
            materialId <= 0 ||
            !Number.isFinite(qty) ||
            qty <= 0
        ) {
            return;
        }

        requiredByMaterial.set(
            materialId,
            (requiredByMaterial.get(materialId) || 0)
            + qty
        );
    });


    // ==========================================
    // EVALUATE EACH UNIQUE MATERIAL
    // ==========================================

    requiredByMaterial.forEach(
        (requiredQty, materialId) => {

            const stock =
                lsPackagingStockCache.get(materialId);

            let status = "UNKNOWN";

            if (
                !lsPackagingStockLoaded ||
                lsPackagingStockLoading ||
                !stock
            ) {

                unknownCount++;

            } else if (stock.available <= 0) {

                status = "NO_STOCK";
                noStockCount++;

            } else if (
                requiredQty - stock.available > 0.000001
            ) {

                status = "INSUFFICIENT";
                insufficientCount++;

            } else {

                status = "AVAILABLE";
                availableCount++;
            }

            materialStatuses.set(
                materialId,
                status
            );
        }
    );


    // ==========================================
    // UPDATE EACH MATERIAL ROW
    // ==========================================

    rows.forEach(row => {

        const materialId = Number(
            row.querySelector(".ls-pm-material").value
        );

        const qty = Number(
            row.querySelector(".ls-pm-qty").value
        );

        const onHandCell = row.querySelector(
            ".ls-pm-onhand"
        );

        const availableCell = row.querySelector(
            ".ls-pm-available"
        );

        const shortageCell = row.querySelector(
            ".ls-pm-shortage"
        );

        const statusCell = row.querySelector(
            ".ls-pm-status"
        );

        // Reset previous display.

        row.classList.remove(
            "table-warning",
            "table-danger"
        );

        availableCell.classList.remove(
            "text-success",
            "text-danger",
            "text-warning"
        );

        shortageCell.classList.remove(
            "text-danger",
            "fw-bold"
        );

        onHandCell.textContent = "—";
        availableCell.textContent = "—";
        shortageCell.textContent = "—";

        shortageCell.removeAttribute("title");


        // No material selected.

        if (!materialId) {

            statusCell.innerHTML = `
                <span class="badge bg-secondary">
                    Pending
                </span>
            `;

            return;
        }


        // Inventory is currently loading.

        if (lsPackagingStockLoading) {

            statusCell.innerHTML = `
                <span class="badge bg-secondary">
                    Checking
                </span>
            `;

            return;
        }


        const stock =
            lsPackagingStockCache.get(materialId);


        // Unknown stock must not be treated as zero.

        if (!lsPackagingStockLoaded || !stock) {

            statusCell.innerHTML = `
                <span class="badge bg-secondary">
                    Unknown
                </span>
            `;

            return;
        }


        // Display actual stock quantities.

        onHandCell.textContent =
            formatLsPackagingQuantity(stock.onHand);

        availableCell.textContent =
            formatLsPackagingQuantity(stock.available);

        availableCell.classList.add(
            stock.available > 0
                ? "text-success"
                : "text-danger"
        );


        // Material selected but no required quantity.

        if (!Number.isFinite(qty) || qty <= 0) {

            statusCell.innerHTML = `
                <span class="badge bg-secondary">
                    Enter Qty
                </span>
            `;

            return;
        }


        // Use combined required quantity for duplicates.

        const totalRequired =
            requiredByMaterial.get(materialId) || 0;

        const shortage = Math.max(
            0,
            totalRequired - stock.available
        );

        shortageCell.textContent =
            formatLsPackagingQuantity(shortage);

        shortageCell.title =
            "Combined required quantity: " +
            formatLsPackagingQuantity(totalRequired);


        const status =
            materialStatuses.get(materialId);


        if (status === "NO_STOCK") {

            row.classList.add("table-danger");

            shortageCell.classList.add(
                "text-danger",
                "fw-bold"
            );

            statusCell.innerHTML = `
                <span class="badge bg-danger">
                    No Stock
                </span>
            `;

        } else if (status === "INSUFFICIENT") {

            row.classList.add("table-warning");

            shortageCell.classList.add(
                "text-danger",
                "fw-bold"
            );

            statusCell.innerHTML = `
                <span class="badge bg-warning text-dark">
                    Insufficient
                </span>
            `;

        } else if (status === "AVAILABLE") {

            statusCell.innerHTML = `
                <span class="badge bg-success">
                    Available
                </span>
            `;
        }
    });


    // ==========================================
    // UPDATE SUMMARY CARDS
    // ==========================================

    document.getElementById(
        "lsPackagingRequiredCount"
    ).textContent = requiredByMaterial.size;

    document.getElementById(
        "lsPackagingAvailableCount"
    ).textContent = availableCount;

    document.getElementById(
        "lsPackagingInsufficientCount"
    ).textContent = insufficientCount;

    document.getElementById(
        "lsPackagingNoStockCount"
    ).textContent = noStockCount;


    // ==========================================
    // SHORTAGE WARNING
    // ==========================================

    const warning = document.getElementById(
        "lsPackagingShortageWarning"
    );

    const shortageCount =
        insufficientCount + noStockCount;

    const messages = [];

    if (shortageCount > 0) {

        messages.push(
            `${shortageCount} packaging material(s) ` +
            `have insufficient usable stock.`
        );
    }

    if (unknownCount > 0) {

        messages.push(
            lsPackagingStockLoading
                ? `Checking stock for ${unknownCount} material(s).`
                : `Stock availability could not be verified ` +
                `for ${unknownCount} material(s).`
        );
    }

    warning.classList.toggle(
        "d-none",
        messages.length === 0
    );

    warning.textContent = messages.length > 0
        ? messages.join(" ") +
        " You can still save this Manufacturing Record Master."
        : "";


    // ==========================================
    // STOCK UPDATE TIMESTAMP
    // ==========================================

    const stockUpdated = document.getElementById(
        "lsPackagingStockUpdated"
    );

    if (lsPackagingStockLoading) {

        stockUpdated.textContent =
            "Checking inventory availability...";

    } else if (
        lsPackagingStockLoaded &&
        lsPackagingStockUpdatedAt
    ) {

        stockUpdated.textContent =
            "Stock updated: " +
            lsPackagingStockUpdatedAt.toLocaleString(
                "en-US",
                {
                    timeZone: "Asia/Manila"
                }
            );

    } else {

        stockUpdated.textContent =
            "Stock availability not verified.";
    }
}


// ======================================================
// EQUIPMENT REQUIREMENTS
// ======================================================

function addLsPackagingEquipment(
    name = "",
    condition = "Good Condition"
) {

    const body = document.getElementById(
        "lsPackagingEquipmentBody"
    );

    if (!body) return;

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <input type="text"
                   class="form-control form-control-sm ls-equipment-name"
                   value="${ls5Escape(name)}"
                   placeholder="Equipment name" />
        </td>

        <td>
            <input type="text"
                   class="form-control form-control-sm ls-equipment-condition"
                   value="${ls5Escape(condition)}"
                   placeholder="Required condition" />
        </td>

        <td class="text-center">
            ${ls5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberLsPage5Rows(body.id);
}


// ======================================================
// QC INSPECTION PARAMETERS
// ======================================================

function initializeLsPackagingQc() {

    const body = document.getElementById(
        "lsPackagingQcBody"
    );

    if (!body) return;

    body.innerHTML = "";

    lsPage5Defaults.qcParameters.forEach(parameter => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>
                <input type="text"
                       class="form-control form-control-sm ls-qc-parameter"
                       value="${ls5Escape(parameter)}" />
            </td>

            <td>
                <input class="form-control form-control-sm"
                       placeholder="QC inspection only"
                       disabled />
            </td>
        `;

        body.appendChild(row);
    });
}


// ======================================================
// INITIALIZE PAGE 5
// ======================================================

function initializeLsPage5() {

    const editor = document.getElementById(
        "lsPage5Editor"
    );

    if (!editor) return;

    // Prevent resetting values when navigating between pages.

    if (editor.dataset.initialized === "true") {

        return;
    }

    editor.dataset.initialized = "true";


    lsPage5Defaults.samplingInstructions.forEach(
        instruction => {

            addLsSamplingInstruction(instruction);
        }
    );


    lsPage5Defaults.technicalSpecifications.forEach(
        item => {

            addLsTechnicalSpecification(
                item.category,
                item.parameter,
                item.specification
            );
        }
    );


    lsPage5Defaults.packagingInstructions.forEach(
        instruction => {

            addLsPackagingInstruction(instruction);
        }
    );


    lsPage5Defaults.equipment.forEach(item => {

        addLsPackagingEquipment(
            item.name,
            item.condition
        );
    });


    // Initial blank packaging material rows.
    addLsPackagingMaterial();
    addLsPackagingMaterial();

    initializeLsPackagingQc();
    loadLsPackagingWarehouses();
}


// ======================================================
// INITIAL PAGE LOAD
// ======================================================

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeLsPage5
    );

} else {

    initializeLsPage5();
}