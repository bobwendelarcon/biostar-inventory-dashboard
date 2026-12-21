// ======================================================
// BM PAGE 5 - BATCH PACKAGING RECORD
// ======================================================

const bmPage5Defaults = {

    samplingInstructions: [
        "Collect the representative sample from the mixer.",
        "Weigh 100g sample.",
        "Transfer the sample to plastic container.",
        "Transfer the collected sample to Laboratory."
    ],

    technicalSpecifications: [
        {
            category: "Physical Test",
            parameter: "Appearance",
            specification: "Coarse Powder"
        },
        {
            category: "Physical Test",
            parameter: "Color",
            specification: "Cream to light brown"
        },
        {
            category: "Physical Test",
            parameter: "Odor",
            specification: "With characteristic odor"
        },
        {
            category: "Physical Test",
            parameter: "Moisture",
            specification: "NMT 6%"
        },
        {
            category: "Packaging",
            parameter: "Primary",
            specification: "Thick Foil Bag"
        }
    ],

    packagingInstructions: [
        "Ensure the CLEANED status label and line clearance.",
        "Ensure that the area is free from cleaning materials and chemical residues.",
        "Ensure that the area is clear of any items, debris, or materials from previous production and anything not related to the current product.",
        "Batch must be released from Quality Control for packaging.",
        "Make sure that all packaging materials, like PE bag, Thick Aluminum Foil, Kraft Bag, Cable Tie and Labels are available in line according to packaging order.",
        "Attach the approved label with Batch Number, Manufacturing Date and Expiration Date to the designated packaging material.",
        "Fill and weigh the basemix according to the customized packaging quantity.",
        "Close the filled primary packaging material using cable tie.",
        "Close and seal the finished goods.",
        "Attach the QC Passed Sticker with date and signature to finished goods.",
        "Transfer the Finished Goods to Finished Goods Staging Area.",
        "Dated evidence of the checks must be signed and recorded in the MR.",
        "Transfer the MR to the Production Supervisor/Head.",
        "Clean the area after packaging."
    ],

    equipment: [
        {
            name: "Weighing Scale",
            condition: "Good Condition"
        },
        {
            name: "Sewing Machine",
            condition: "Good Condition"
        },
        {
            name: "Coding Machine",
            condition: "Good Condition"
        }
    ],

    qcParameters: [
        "Primary Packaging",
        "Lot Number",
        "Manufacturing Date",
        "Expiration Date",
        "Label"
    ]
};



let bmPackagingModalInstance = null;
let bmPackagingTargetRow = null;

let bmPackagingCurrentPage = 1;
let bmPackagingTotalPages = 1;
let bmPackagingItems = [];

let bmPackagingSearchTimer = null;
let bmPackagingRequestController = null;
let bmPackagingRequestVersion = 0;

let bmPackagingStockCache = new Map();
let bmPackagingStockBranch = null;
let bmPackagingStockLoaded = false;
let bmPackagingStockLoading = false;
let bmPackagingStockUpdatedAt = null;

let bmPackagingStockController = null;
let bmPackagingStockVersion = 0;



// ======================================================
// HELPERS
// ======================================================

function bm5Escape(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}


function bm5DeleteButton() {

    return `
        <button type="button"
                class="btn btn-outline-danger btn-sm"
                onclick="removeBmPage5Row(this)">
            <i class="bi bi-trash"></i>
        </button>
    `;
}


function renumberBmPage5Rows(bodyId) {

    const body = document.getElementById(bodyId);

    if (!body) return;

    Array.from(body.rows).forEach((row, index) => {

        row.cells[0].textContent = index + 1;

    });

    const count = document.getElementById(
        "bmPackagingInstructionCount"
    );

    const packagingBody = document.getElementById(
        "bmPackagingInstructionBody"
    );

    if (count && packagingBody) {

        count.textContent =
            `${packagingBody.rows.length} of 14 instruction rows`;
    }
}



function removeBmPage5Row(button) {

    const row = button.closest("tr");

    if (!row) return;

    const bodyId = row.parentElement.id;

    row.remove();

    renumberBmPage5Rows(bodyId);

    if (bodyId === "bmPackagingMaterialBody") {

        renderBmPackagingStock();
    }
}



// ======================================================
// SAMPLING PROCEDURE
// ======================================================

function addBmSamplingInstruction(instruction = "") {

    const body = document.getElementById(
        "bmSamplingInstructionBody"
    );

    if (!body) return;

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <textarea
                class="form-control form-control-sm bm-sampling-instruction"
                rows="2"
                placeholder="Enter sampling instruction..."
            >${bm5Escape(instruction)}</textarea>
        </td>

        <td class="text-center">
            ${bm5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberBmPage5Rows(body.id);
}


// ======================================================
// TECHNICAL SPECIFICATIONS
// ======================================================

function addBmTechnicalSpecification(
    category = "",
    parameter = "",
    specification = ""
) {

    const body = document.getElementById(
        "bmTechnicalSpecificationBody"
    );

    if (!body) return;

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <input type="text"
                   class="form-control form-control-sm bm-spec-category"
                   value="${bm5Escape(category)}"
                   placeholder="Category" />
        </td>

        <td>
            <input type="text"
                   class="form-control form-control-sm bm-spec-parameter"
                   value="${bm5Escape(parameter)}"
                   placeholder="Parameter" />
        </td>

        <td>
            <input type="text"
                   class="form-control form-control-sm bm-spec-value"
                   value="${bm5Escape(specification)}"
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
            ${bm5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberBmPage5Rows(body.id);
}


// ======================================================
// PACKAGING PROCEDURE
// ======================================================

function addBmPackagingInstruction(
    instruction = "",
    responsible = ""
) {

    const body = document.getElementById(
        "bmPackagingInstructionBody"
    );

    if (!body) return;

    if (body.rows.length >= 14) {

        alert("Maximum of 14 packaging instructions allowed.");

        return;
    }

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <textarea
                class="form-control form-control-sm bm-packaging-instruction"
                rows="2"
                placeholder="Enter packaging instruction..."
            >${bm5Escape(instruction)}</textarea>
        </td>

        <td>
            <input class="form-control form-control-sm"
                   placeholder="Production only"
                   disabled />
        </td>

        <td>
            <input type="text"
                   class="form-control form-control-sm bm-packaging-responsible"
                   value="${bm5Escape(responsible)}"
                   placeholder="e.g. Line Leader" />
        </td>

        <td class="text-center">
            ${bm5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberBmPage5Rows(body.id);
}


// ======================================================
// PACKAGING MATERIALS
// ======================================================


function addBmPackagingMaterial(
    materialId = "",
    requiredQty = "",
    materialName = "",
    materialCode = "",
    uom = ""
) {
    const body = document.getElementById(
        "bmPackagingMaterialBody"
    );

    if (!body) return;

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <input type="hidden"
                   class="bm-pm-material"
                   value="${bm5Escape(materialId)}" />

            <input type="hidden"
                   class="bm-pm-material-name"
                   value="${bm5Escape(materialName)}" />

            <input type="hidden"
                   class="bm-pm-material-code"
                   value="${bm5Escape(materialCode)}" />

            <button type="button"
                    class="btn btn-outline-secondary btn-sm w-100 text-start"
                    onclick="openBmPackagingMaterialModal(this)">

                <div class="bm-pm-display-name">
                    ${bm5Escape(
        materialName || "Select Packaging Material"
    )}
                </div>

                <div class="bm-pm-display-code small text-muted
                    ${materialCode ? "" : "d-none"}">
                    ${bm5Escape(materialCode)}
                </div>

            </button>
        </td>

        <td>
            <input type="number"
                   min="0"
                   step="0.001"
                   value="${bm5Escape(requiredQty)}"
                   class="form-control form-control-sm bm-pm-qty"
                   placeholder="0"
                   oninput="renderBmPackagingStock()" />
        </td>

        <td>
            <input class="form-control form-control-sm bm-pm-uom"
                   value="${bm5Escape(uom)}"
                   readonly />
        </td>

        <td class="text-end bm-pm-onhand">—</td>

        <td class="text-end bm-pm-available">—</td>

        <td class="text-end bm-pm-shortage">—</td>

        <td class="text-center bm-pm-status">
            <span class="badge bg-secondary">
                Pending
            </span>
        </td>

        <td class="text-center">
            ${bm5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberBmPage5Rows(body.id);

    renderBmPackagingStock();

    return row;
}



async function loadBmPackagingWarehouses(
    selectedBranchId = "BR1"
) {
    const select = document.getElementById(
        "bmPackagingWarehouse"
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

        await refreshBmPackagingStock(true);

    } catch (error) {
        console.error(error);

        select.innerHTML =
            '<option value="">Failed to load warehouses</option>';

        document.getElementById(
            "bmPackagingStockUpdated"
        ).textContent = "Warehouse data unavailable.";
    }
}


function openBmPackagingMaterialModal(button) {

    bmPackagingTargetRow = button.closest("tr");

    const modal = document.getElementById(
        "bmPackagingMaterialModal"
    );

    if (!modal) return;

    if (modal.parentElement !== document.body) {
        document.body.appendChild(modal);
    }

    bmPackagingModalInstance =
        bootstrap.Modal.getOrCreateInstance(modal);

    document.getElementById(
        "bmPackagingMaterialKeyword"
    ).value = "";

    bmPackagingCurrentPage = 1;
    bmPackagingTotalPages = 1;

    bmPackagingModalInstance.show();

    loadBmPackagingMaterials(1);
}


function scheduleBmPackagingMaterialSearch() {

    clearTimeout(bmPackagingSearchTimer);

    bmPackagingSearchTimer = setTimeout(() => {
        loadBmPackagingMaterials(1);
    }, 350);
}


async function loadBmPackagingMaterials(page = 1) {

    clearTimeout(bmPackagingSearchTimer);

    const keyword = document.getElementById(
        "bmPackagingMaterialKeyword"
    ).value.trim();

    const body = document.getElementById(
        "bmPackagingMaterialTableBody"
    );

    const previous = document.getElementById(
        "bmPackagingMaterialPrevious"
    );

    const next = document.getElementById(
        "bmPackagingMaterialNext"
    );

    const count = document.getElementById(
        "bmPackagingMaterialRecordCount"
    );

    const requestVersion = ++bmPackagingRequestVersion;

    if (bmPackagingRequestController) {
        bmPackagingRequestController.abort();
    }

    bmPackagingRequestController =
        new AbortController();

    const signal =
        bmPackagingRequestController.signal;

    page = Math.max(1, page);

    bmPackagingItems = [];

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

        await refreshBmPackagingStock();

        if (requestVersion !== bmPackagingRequestVersion) {
            return;
        }

        bmPackagingItems = result.data.filter(
            x =>
                x.is_active === true &&
                Number(x.material_category_id) === 1
        );

        bmPackagingCurrentPage =
            Number(result.page) || page;

        bmPackagingTotalPages = Math.max(
            1,
            Math.ceil(
                Number(result.total) /
                (Number(result.pageSize) || 20)
            )
        );

        renderBmPackagingMaterialResults();

        count.textContent =
            `${bmPackagingItems.length} selectable on this page` +
            ` | ${result.total} total matches`;

        document.getElementById(
            "bmPackagingMaterialPageIndicator"
        ).textContent =
            `Page ${bmPackagingCurrentPage} of ` +
            `${bmPackagingTotalPages}`;

        previous.disabled =
            bmPackagingCurrentPage <= 1;

        next.disabled =
            bmPackagingCurrentPage >= bmPackagingTotalPages;

    } catch (error) {

        if (
            error.name === "AbortError" ||
            requestVersion !== bmPackagingRequestVersion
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


function renderBmPackagingMaterialResults() {

    const body = document.getElementById(
        "bmPackagingMaterialTableBody"
    );

    if (!body) return;

    if (bmPackagingItems.length === 0) {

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

    body.innerHTML = bmPackagingItems.map(
        (material, index) => {

            const stock = bmPackagingStockCache.get(
                Number(material.material_id)
            );

            let availableText = "—";
            let availableClass = "text-muted";

            let status = `
                <span class="badge bg-secondary">
                    Unknown
                </span>
            `;

            if (bmPackagingStockLoading) {

                status = `
                    <span class="badge bg-secondary">
                        Checking
                    </span>
                `;

            } else if (stock && bmPackagingStockLoaded) {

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
                <tr class="bm-pm-selectable"
                    tabindex="0"
                    onclick="confirmBmPackagingMaterial(${index})"
                    onkeydown="
                        if(event.key === 'Enter' ||
                           event.key === ' ') {
                            event.preventDefault();
                            confirmBmPackagingMaterial(${index});
                        }
                    ">

                    <td>
                        ${bm5Escape(material.material_code)}
                    </td>

                    <td>
                        ${bm5Escape(material.material_name)}

                        <div class="small text-muted">
                            ID: ${bm5Escape(material.material_id)}
                        </div>
                    </td>

                    <td>
                        ${bm5Escape(material.category_name)}

                        <div class="small text-muted">
                            ${bm5Escape(
                material.subcategory_name
            )}
                        </div>
                    </td>

                    <td class="text-center">
                        ${bm5Escape(material.uom)}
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

function confirmBmPackagingMaterial(index) {

        const material = bmPackagingItems[index];
        const row = bmPackagingTargetRow;

        if (!material || !row || !row.isConnected) {
            return;
        }

        const materialInput = row.querySelector(
            ".bm-pm-material"
        );

        const qtyInput = row.querySelector(
            ".bm-pm-qty"
        );

        const previousId = materialInput.value;

        materialInput.value = material.material_id;

        row.querySelector(
            ".bm-pm-material-name"
        ).value = material.material_name;

        row.querySelector(
            ".bm-pm-material-code"
        ).value = material.material_code;

        row.querySelector(
            ".bm-pm-uom"
        ).value = material.uom || "";

        row.querySelector(
            ".bm-pm-display-name"
        ).textContent = material.material_name;

        const codeDisplay = row.querySelector(
            ".bm-pm-display-code"
        );

        codeDisplay.textContent = material.material_code;

        codeDisplay.classList.remove("d-none");

        if (previousId !== String(material.material_id)) {
            qtyInput.value = "";
        }

        bmPackagingTargetRow = null;

        const modal = document.getElementById(
            "bmPackagingMaterialModal"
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

        bmPackagingModalInstance.hide();

    refreshBmPackagingStock(true);
}





// ======================================================
// PACKAGING STOCK AVAILABILITY
// ======================================================

async function refreshBmPackagingStock(manualRefresh = false) {

    const warehouse = document.getElementById(
        "bmPackagingWarehouse"
    );

    if (!warehouse) return;

    const branchId = warehouse.value;

    if (!branchId) {
        renderBmPackagingStock();
        return;
    }

    const branchChanged =
        bmPackagingStockBranch !== branchId;

    const needsReload =
        manualRefresh ||
        branchChanged ||
        (!bmPackagingStockLoaded &&
            !bmPackagingStockLoading);

    if (!needsReload) {
        renderBmPackagingStock();
        return;
    }

    const version = ++bmPackagingStockVersion;

    if (bmPackagingStockController) {
        bmPackagingStockController.abort();
    }

    bmPackagingStockController =
        new AbortController();

    bmPackagingStockBranch = branchId;
    bmPackagingStockCache = new Map();
    bmPackagingStockLoaded = false;
    bmPackagingStockLoading = true;
    bmPackagingStockUpdatedAt = null;

    renderBmPackagingStock();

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
                signal: bmPackagingStockController.signal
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

        if (version !== bmPackagingStockVersion) {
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

        bmPackagingStockCache = stockMap;
        bmPackagingStockLoaded = true;
        bmPackagingStockUpdatedAt = new Date();

    } catch (error) {

        if (
            error.name === "AbortError" ||
            version !== bmPackagingStockVersion
        ) {
            return;
        }

        console.error(
            "BM packaging stock error:",
            error
        );

        bmPackagingStockCache = new Map();
        bmPackagingStockLoaded = false;
        bmPackagingStockUpdatedAt = null;

    } finally {

        if (version === bmPackagingStockVersion) {

            bmPackagingStockLoading = false;

            renderBmPackagingStock();

            if (bmPackagingItems.length > 0) {
                renderBmPackagingMaterialResults();
            }
        }
    }
}


function formatBmPackagingQuantity(value) {

    return Number(value).toLocaleString("en-US", {
        minimumFractionDigits: 3,
        maximumFractionDigits: 3
    });
}

function renderBmPackagingStock() {

    const body = document.getElementById(
        "bmPackagingMaterialBody"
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
            row.querySelector(".bm-pm-material").value
        );

        const qty = Number(
            row.querySelector(".bm-pm-qty").value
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
                bmPackagingStockCache.get(materialId);

            let status = "UNKNOWN";

            if (
                !bmPackagingStockLoaded ||
                bmPackagingStockLoading ||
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
            row.querySelector(".bm-pm-material").value
        );

        const qty = Number(
            row.querySelector(".bm-pm-qty").value
        );

        const onHandCell = row.querySelector(
            ".bm-pm-onhand"
        );

        const availableCell = row.querySelector(
            ".bm-pm-available"
        );

        const shortageCell = row.querySelector(
            ".bm-pm-shortage"
        );

        const statusCell = row.querySelector(
            ".bm-pm-status"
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

        if (bmPackagingStockLoading) {

            statusCell.innerHTML = `
                <span class="badge bg-secondary">
                    Checking
                </span>
            `;

            return;
        }


        const stock =
            bmPackagingStockCache.get(materialId);


        // Unknown stock must not be treated as zero.

        if (!bmPackagingStockLoaded || !stock) {

            statusCell.innerHTML = `
                <span class="badge bg-secondary">
                    Unknown
                </span>
            `;

            return;
        }


        // Display actual stock quantities.

        onHandCell.textContent =
            formatBmPackagingQuantity(stock.onHand);

        availableCell.textContent =
            formatBmPackagingQuantity(stock.available);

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
            formatBmPackagingQuantity(shortage);

        shortageCell.title =
            "Combined required quantity: " +
            formatBmPackagingQuantity(totalRequired);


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
        "bmPackagingRequiredCount"
    ).textContent = requiredByMaterial.size;

    document.getElementById(
        "bmPackagingAvailableCount"
    ).textContent = availableCount;

    document.getElementById(
        "bmPackagingInsufficientCount"
    ).textContent = insufficientCount;

    document.getElementById(
        "bmPackagingNoStockCount"
    ).textContent = noStockCount;


    // ==========================================
    // SHORTAGE WARNING
    // ==========================================

    const warning = document.getElementById(
        "bmPackagingShortageWarning"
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
            bmPackagingStockLoading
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
        "bmPackagingStockUpdated"
    );

    if (bmPackagingStockLoading) {

        stockUpdated.textContent =
            "Checking inventory availability...";

    } else if (
        bmPackagingStockLoaded &&
        bmPackagingStockUpdatedAt
    ) {

        stockUpdated.textContent =
            "Stock updated: " +
            bmPackagingStockUpdatedAt.toLocaleString(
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

function addBmPackagingEquipment(
    name = "",
    condition = "Good Condition"
) {

    const body = document.getElementById(
        "bmPackagingEquipmentBody"
    );

    if (!body) return;

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <input type="text"
                   class="form-control form-control-sm bm-equipment-name"
                   value="${bm5Escape(name)}"
                   placeholder="Equipment name" />
        </td>

        <td>
            <input type="text"
                   class="form-control form-control-sm bm-equipment-condition"
                   value="${bm5Escape(condition)}"
                   placeholder="Required condition" />
        </td>

        <td class="text-center">
            ${bm5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberBmPage5Rows(body.id);
}


// ======================================================
// QC INSPECTION PARAMETERS
// ======================================================

function initializeBmPackagingQc() {

    const body = document.getElementById(
        "bmPackagingQcBody"
    );

    if (!body) return;

    body.innerHTML = "";

    bmPage5Defaults.qcParameters.forEach(parameter => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>
                <input type="text"
                       class="form-control form-control-sm bm-qc-parameter"
                       value="${bm5Escape(parameter)}" />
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

function initializeBmPage5() {

    const editor = document.getElementById(
        "bmPage5Editor"
    );

    if (!editor) return;

    // Prevent resetting values when navigating between pages.

    if (editor.dataset.initialized === "true") {

        return;
    }

    editor.dataset.initialized = "true";


    bmPage5Defaults.samplingInstructions.forEach(
        instruction => {

            addBmSamplingInstruction(instruction);
        }
    );


    bmPage5Defaults.technicalSpecifications.forEach(
        item => {

            addBmTechnicalSpecification(
                item.category,
                item.parameter,
                item.specification
            );
        }
    );


    bmPage5Defaults.packagingInstructions.forEach(
        instruction => {

            addBmPackagingInstruction(instruction);
        }
    );


    bmPage5Defaults.equipment.forEach(item => {

        addBmPackagingEquipment(
            item.name,
            item.condition
        );
    });



    // Initial blank packaging material rows.

    addBmPackagingMaterial();
    addBmPackagingMaterial();

    initializeBmPackagingQc();

    // Load actual warehouses and inventory.
    loadBmPackagingWarehouses();

}


// ======================================================
// INITIAL PAGE LOAD
// ======================================================

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeBmPage5
    );

} else {

    initializeBmPage5();
}