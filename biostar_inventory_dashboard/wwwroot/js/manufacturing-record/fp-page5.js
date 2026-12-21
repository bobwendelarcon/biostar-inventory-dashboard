// ======================================================
// FP PAGE 5 - BATCH PACKAGING RECORD
// ======================================================

const fpPage5Defaults = {

    samplingInstructions: [
        "Collect the representative sample from the mixer.",
        "Weigh 200g sample.",
        "Transfer the sample to plastic container.",
        "Transfer the collected sample to Laboratory."
    ],

    technicalSpecifications: [
        {
            category: "Physical Test",
            parameter: "Appearance",
            specification: "Fine powder"
        },
        {
            category: "Physical Test",
            parameter: "Color",
            specification: "Off-white to light brown"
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
            specification: "Small BNPI Kraft Bag"
        }
    ],

    packagingInstructions: [
        "Ensure the CLEANED status label and line clearance.",
        "Ensure that the area is free from cleaning materials and chemical residues.",
        "Ensure that the area is clear of any items, debris, or materials from previous production and anything not related to the current product.",
        "Batch must be released from Quality Control for packaging.",
        "Make sure that all packaging materials, like PE bag, Thick Aluminum Foil, Kraft Bag, Cable Tie and Labels are available in line according to packaging order.",
        "Attach the approved label with Batch Number, Manufacturing Date and Expiration Date to the designated packaging material.",
        "Fill and weigh the Feed Premix according to the approved packaging quantity, using the specified primary packaging with PE liner.",
        "Seal the primary packaging.",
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
        "Secondary Packaging",
        "Lot Number",
        "Manufacturing Date",
        "Expiration Date",
        "Label"
    ]
};


let fpPackagingModalInstance = null;
let fpPackagingTargetRow = null;

let fpPackagingCurrentPage = 1;
let fpPackagingTotalPages = 1;
let fpPackagingItems = [];

let fpPackagingSearchTimer = null;
let fpPackagingRequestController = null;
let fpPackagingRequestVersion = 0;

let fpPackagingStockCache = new Map();
let fpPackagingStockBranch = null;
let fpPackagingStockLoaded = false;
let fpPackagingStockLoading = false;
let fpPackagingStockUpdatedAt = null;

let fpPackagingStockController = null;
let fpPackagingStockVersion = 0;



// ======================================================
// HELPERS
// ======================================================

function fp5Escape(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}


function fp5DeleteButton() {

    return `
        <button type="button"
                class="btn btn-outline-danger btn-sm"
                onclick="removeFpPage5Row(this)">
            <i class="bi bi-trash"></i>
        </button>
    `;
}


function renumberFpPage5Rows(bodyId) {

    const body = document.getElementById(bodyId);

    if (!body) return;

    Array.from(body.rows).forEach((row, index) => {

        row.cells[0].textContent = index + 1;

    });

    const count = document.getElementById(
        "fpPackagingInstructionCount"
    );

    const packagingBody = document.getElementById(
        "fpPackagingInstructionBody"
    );

    if (count && packagingBody) {

        count.textContent =
            `${packagingBody.rows.length} of 13 instruction rows`;
    }
}


function removeFpPage5Row(button) {

    const row = button.closest("tr");
    const bodyId = row.parentElement.id;

    row.remove();

    renumberFpPage5Rows(bodyId);

    if (bodyId === "fpPackagingMaterialBody") {

        renderFpPackagingStock();
    }
}


// ======================================================
// SAMPLING PROCEDURE
// ======================================================

function addFpSamplingInstruction(instruction = "") {

    const body = document.getElementById(
        "fpSamplingInstructionBody"
    );

    if (!body) return;

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <textarea
                class="form-control form-control-sm fp-sampling-instruction"
                rows="2"
                placeholder="Enter sampling instruction..."
            >${fp5Escape(instruction)}</textarea>
        </td>

        <td class="text-center">
            ${fp5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberFpPage5Rows(body.id);
}


// ======================================================
// TECHNICAL SPECIFICATIONS
// ======================================================

function addFpTechnicalSpecification(
    category = "",
    parameter = "",
    specification = ""
) {

    const body = document.getElementById(
        "fpTechnicalSpecificationBody"
    );

    if (!body) return;

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <input type="text"
                   class="form-control form-control-sm fp-spec-category"
                   value="${fp5Escape(category)}"
                   placeholder="Category" />
        </td>

        <td>
            <input type="text"
                   class="form-control form-control-sm fp-spec-parameter"
                   value="${fp5Escape(parameter)}"
                   placeholder="Parameter" />
        </td>

        <td>
            <input type="text"
                   class="form-control form-control-sm fp-spec-value"
                   value="${fp5Escape(specification)}"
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
            ${fp5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberFpPage5Rows(body.id);
}


// ======================================================
// PACKAGING PROCEDURE
// ======================================================

function addFpPackagingInstruction(
    instruction = "",
    responsible = ""
) {

    const body = document.getElementById(
        "fpPackagingInstructionBody"
    );

    if (!body) return;

    if (body.rows.length >= 13) {

        alert("Maximum of 13 packaging instructions allowed.");

        return;
    }

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <textarea
                class="form-control form-control-sm fp-packaging-instruction"
                rows="2"
                placeholder="Enter packaging instruction..."
            >${fp5Escape(instruction)}</textarea>
        </td>

        <td>
            <input class="form-control form-control-sm"
                   placeholder="Production only"
                   disabled />
        </td>

        <td>
            <input type="text"
                   class="form-control form-control-sm fp-packaging-responsible"
                   value="${fp5Escape(responsible)}"
                   placeholder="e.g. Line Leader" />
        </td>

        <td class="text-center">
            ${fp5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberFpPage5Rows(body.id);
}


// ======================================================
// PACKAGING MATERIALS
// ======================================================


function addFpPackagingMaterial(
    materialId = "",
    requiredQty = "",
    materialName = "",
    materialCode = "",
    uom = ""
) {
    const body = document.getElementById(
        "fpPackagingMaterialBody"
    );

    if (!body) return;

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <input type="hidden"
                   class="fp-pm-material"
                   value="${fp5Escape(materialId)}" />

            <input type="hidden"
                   class="fp-pm-material-name"
                   value="${fp5Escape(materialName)}" />

            <input type="hidden"
                   class="fp-pm-material-code"
                   value="${fp5Escape(materialCode)}" />

            <button type="button"
                    class="btn btn-outline-secondary btn-sm w-100 text-start"
                    onclick="openFpPackagingMaterialModal(this)">

                <div class="fp-pm-display-name">
                    ${fp5Escape(
        materialName || "Select Packaging Material"
    )}
                </div>

                <div class="fp-pm-display-code small text-muted
                    ${materialCode ? "" : "d-none"}">
                    ${fp5Escape(materialCode)}
                </div>

            </button>
        </td>

        <td>
            <input type="number"
                   min="0"
                   step="0.001"
                   value="${fp5Escape(requiredQty)}"
                   class="form-control form-control-sm fp-pm-qty"
                   placeholder="0"
                   oninput="renderFpPackagingStock()" />
        </td>

        <td>
            <input class="form-control form-control-sm fp-pm-uom"
                   value="${fp5Escape(uom)}"
                   readonly />
        </td>

        <td class="text-end fp-pm-onhand">—</td>

        <td class="text-end fp-pm-available">—</td>

        <td class="text-end fp-pm-shortage">—</td>

        <td class="text-center fp-pm-status">
            <span class="badge bg-secondary">
                Pending
            </span>
        </td>

        <td class="text-center">
            ${fp5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberFpPage5Rows(body.id);

    renderFpPackagingStock();

    return row;
}



async function loadFpPackagingWarehouses(
    selectedBranchId = "BR1"
) {
    const select = document.getElementById(
        "fpPackagingWarehouse"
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

        await refreshFpPackagingStock(true);

    } catch (error) {
        console.error(error);

        select.innerHTML =
            '<option value="">Failed to load warehouses</option>';

        document.getElementById(
            "fpPackagingStockUpdated"
        ).textContent = "Warehouse data unavailable.";
    }
}


function openFpPackagingMaterialModal(button) {

    fpPackagingTargetRow = button.closest("tr");

    const modal = document.getElementById(
        "fpPackagingMaterialModal"
    );

    if (!modal) return;

    if (modal.parentElement !== document.body) {
        document.body.appendChild(modal);
    }

    fpPackagingModalInstance =
        bootstrap.Modal.getOrCreateInstance(modal);

    document.getElementById(
        "fpPackagingMaterialKeyword"
    ).value = "";

    fpPackagingCurrentPage = 1;
    fpPackagingTotalPages = 1;

    fpPackagingModalInstance.show();

    loadFpPackagingMaterials(1);
}


function scheduleFpPackagingMaterialSearch() {

    clearTimeout(fpPackagingSearchTimer);

    fpPackagingSearchTimer = setTimeout(() => {
        loadFpPackagingMaterials(1);
    }, 350);
}


async function loadFpPackagingMaterials(page = 1) {

    clearTimeout(fpPackagingSearchTimer);

    const keyword = document.getElementById(
        "fpPackagingMaterialKeyword"
    ).value.trim();

    const body = document.getElementById(
        "fpPackagingMaterialTableBody"
    );

    const previous = document.getElementById(
        "fpPackagingMaterialPrevious"
    );

    const next = document.getElementById(
        "fpPackagingMaterialNext"
    );

    const count = document.getElementById(
        "fpPackagingMaterialRecordCount"
    );

    const requestVersion = ++fpPackagingRequestVersion;

    if (fpPackagingRequestController) {
        fpPackagingRequestController.abort();
    }

    fpPackagingRequestController =
        new AbortController();

    const signal =
        fpPackagingRequestController.signal;

    page = Math.max(1, page);

    fpPackagingItems = [];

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

        await refreshFpPackagingStock();

        if (requestVersion !== fpPackagingRequestVersion) {
            return;
        }

        fpPackagingItems = result.data.filter(
            x =>
                x.is_active === true &&
                Number(x.material_category_id) === 1
        );

        fpPackagingCurrentPage =
            Number(result.page) || page;

        fpPackagingTotalPages = Math.max(
            1,
            Math.ceil(
                Number(result.total) /
                (Number(result.pageSize) || 20)
            )
        );

        renderFpPackagingMaterialResults();

        count.textContent =
            `${fpPackagingItems.length} selectable on this page` +
            ` | ${result.total} total matches`;

        document.getElementById(
            "fpPackagingMaterialPageIndicator"
        ).textContent =
            `Page ${fpPackagingCurrentPage} of ` +
            `${fpPackagingTotalPages}`;

        previous.disabled =
            fpPackagingCurrentPage <= 1;

        next.disabled =
            fpPackagingCurrentPage >= fpPackagingTotalPages;

    } catch (error) {

        if (
            error.name === "AbortError" ||
            requestVersion !== fpPackagingRequestVersion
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


function renderFpPackagingMaterialResults() {

    const body = document.getElementById(
        "fpPackagingMaterialTableBody"
    );

    if (!body) return;

    if (fpPackagingItems.length === 0) {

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

    body.innerHTML = fpPackagingItems.map(
        (material, index) => {

            const stock = fpPackagingStockCache.get(
                Number(material.material_id)
            );

            let availableText = "—";
            let availableClass = "text-muted";

            let status = `
                <span class="badge bg-secondary">
                    Unknown
                </span>
            `;

            if (fpPackagingStockLoading) {

                status = `
                    <span class="badge bg-secondary">
                        Checking
                    </span>
                `;

            } else if (stock && fpPackagingStockLoaded) {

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
                <tr class="fp-pm-selectable"
                    tabindex="0"
                    onclick="confirmFpPackagingMaterial(${index})"
                    onkeydown="
                        if(event.key === 'Enter' ||
                           event.key === ' ') {
                            event.preventDefault();
                            confirmFpPackagingMaterial(${index});
                        }
                    ">

                    <td>
                        ${fp5Escape(material.material_code)}
                    </td>

                    <td>
                        ${fp5Escape(material.material_name)}

                        <div class="small text-muted">
                            ID: ${fp5Escape(material.material_id)}
                        </div>
                    </td>

                    <td>
                        ${fp5Escape(material.category_name)}

                        <div class="small text-muted">
                            ${fp5Escape(
                material.subcategory_name
            )}
                        </div>
                    </td>

                    <td class="text-center">
                        ${fp5Escape(material.uom)}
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

function confirmFpPackagingMaterial(index) {

    const material = fpPackagingItems[index];
    const row = fpPackagingTargetRow;

    if (!material || !row || !row.isConnected) {
        return;
    }

    const materialInput = row.querySelector(
        ".fp-pm-material"
    );

    const qtyInput = row.querySelector(
        ".fp-pm-qty"
    );

    const previousId = materialInput.value;

    materialInput.value = material.material_id;

    row.querySelector(
        ".fp-pm-material-name"
    ).value = material.material_name;

    row.querySelector(
        ".fp-pm-material-code"
    ).value = material.material_code;

    row.querySelector(
        ".fp-pm-uom"
    ).value = material.uom || "";

    row.querySelector(
        ".fp-pm-display-name"
    ).textContent = material.material_name;

    const codeDisplay = row.querySelector(
        ".fp-pm-display-code"
    );

    codeDisplay.textContent = material.material_code;

    codeDisplay.classList.remove("d-none");

    if (previousId !== String(material.material_id)) {
        qtyInput.value = "";
    }

    fpPackagingTargetRow = null;

    const modal = document.getElementById(
        "fpPackagingMaterialModal"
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

    fpPackagingModalInstance.hide();

    refreshFpPackagingStock(true);
}





// ======================================================
// PACKAGING STOCK AVAILABILITY
// ======================================================

async function refreshFpPackagingStock(manualRefresh = false) {

    const warehouse = document.getElementById(
        "fpPackagingWarehouse"
    );

    if (!warehouse) return;

    const branchId = warehouse.value;

    if (!branchId) {
        renderFpPackagingStock();
        return;
    }

    const branchChanged =
        fpPackagingStockBranch !== branchId;

    const needsReload =
        manualRefresh ||
        branchChanged ||
        (!fpPackagingStockLoaded &&
            !fpPackagingStockLoading);

    if (!needsReload) {
        renderFpPackagingStock();
        return;
    }

    const version = ++fpPackagingStockVersion;

    if (fpPackagingStockController) {
        fpPackagingStockController.abort();
    }

    fpPackagingStockController =
        new AbortController();

    fpPackagingStockBranch = branchId;
    fpPackagingStockCache = new Map();
    fpPackagingStockLoaded = false;
    fpPackagingStockLoading = true;
    fpPackagingStockUpdatedAt = null;

    renderFpPackagingStock();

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
                signal: fpPackagingStockController.signal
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

        if (version !== fpPackagingStockVersion) {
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

        fpPackagingStockCache = stockMap;
        fpPackagingStockLoaded = true;
        fpPackagingStockUpdatedAt = new Date();

    } catch (error) {

        if (
            error.name === "AbortError" ||
            version !== fpPackagingStockVersion
        ) {
            return;
        }

        console.error(
            "FP packaging stock error:",
            error
        );

        fpPackagingStockCache = new Map();
        fpPackagingStockLoaded = false;
        fpPackagingStockUpdatedAt = null;

    } finally {

        if (version === fpPackagingStockVersion) {

            fpPackagingStockLoading = false;

            renderFpPackagingStock();

            if (fpPackagingItems.length > 0) {
                renderFpPackagingMaterialResults();
            }
        }
    }
}


function formatFpPackagingQuantity(value) {

    return Number(value).toLocaleString("en-US", {
        minimumFractionDigits: 3,
        maximumFractionDigits: 3
    });
}

function renderFpPackagingStock() {

    const body = document.getElementById(
        "fpPackagingMaterialBody"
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
            row.querySelector(".fp-pm-material").value
        );

        const qty = Number(
            row.querySelector(".fp-pm-qty").value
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
                fpPackagingStockCache.get(materialId);

            let status = "UNKNOWN";

            if (
                !fpPackagingStockLoaded ||
                fpPackagingStockLoading ||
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
            row.querySelector(".fp-pm-material").value
        );

        const qty = Number(
            row.querySelector(".fp-pm-qty").value
        );

        const onHandCell = row.querySelector(
            ".fp-pm-onhand"
        );

        const availableCell = row.querySelector(
            ".fp-pm-available"
        );

        const shortageCell = row.querySelector(
            ".fp-pm-shortage"
        );

        const statusCell = row.querySelector(
            ".fp-pm-status"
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

        if (fpPackagingStockLoading) {

            statusCell.innerHTML = `
                <span class="badge bg-secondary">
                    Checking
                </span>
            `;

            return;
        }


        const stock =
            fpPackagingStockCache.get(materialId);


        // Unknown stock must not be treated as zero.

        if (!fpPackagingStockLoaded || !stock) {

            statusCell.innerHTML = `
                <span class="badge bg-secondary">
                    Unknown
                </span>
            `;

            return;
        }


        // Display actual stock quantities.

        onHandCell.textContent =
            formatFpPackagingQuantity(stock.onHand);

        availableCell.textContent =
            formatFpPackagingQuantity(stock.available);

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
            formatFpPackagingQuantity(shortage);

        shortageCell.title =
            "Combined required quantity: " +
            formatFpPackagingQuantity(totalRequired);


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
        "fpPackagingRequiredCount"
    ).textContent = requiredByMaterial.size;

    document.getElementById(
        "fpPackagingAvailableCount"
    ).textContent = availableCount;

    document.getElementById(
        "fpPackagingInsufficientCount"
    ).textContent = insufficientCount;

    document.getElementById(
        "fpPackagingNoStockCount"
    ).textContent = noStockCount;


    // ==========================================
    // SHORTAGE WARNING
    // ==========================================

    const warning = document.getElementById(
        "fpPackagingShortageWarning"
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
            fpPackagingStockLoading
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
        "fpPackagingStockUpdated"
    );

    if (fpPackagingStockLoading) {

        stockUpdated.textContent =
            "Checking inventory availability...";

    } else if (
        fpPackagingStockLoaded &&
        fpPackagingStockUpdatedAt
    ) {

        stockUpdated.textContent =
            "Stock updated: " +
            fpPackagingStockUpdatedAt.toLocaleString(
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

function addFpPackagingEquipment(
    name = "",
    condition = "Good Condition"
) {

    const body = document.getElementById(
        "fpPackagingEquipmentBody"
    );

    if (!body) return;

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <input type="text"
                   class="form-control form-control-sm fp-equipment-name"
                   value="${fp5Escape(name)}"
                   placeholder="Equipment name" />
        </td>

        <td>
            <input type="text"
                   class="form-control form-control-sm fp-equipment-condition"
                   value="${fp5Escape(condition)}"
                   placeholder="Required condition" />
        </td>

        <td class="text-center">
            ${fp5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberFpPage5Rows(body.id);
}


// ======================================================
// QC INSPECTION PARAMETERS
// ======================================================

function initializeFpPackagingQc() {

    const body = document.getElementById(
        "fpPackagingQcBody"
    );

    if (!body) return;

    body.innerHTML = "";

    fpPage5Defaults.qcParameters.forEach(parameter => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>
                <input type="text"
                       class="form-control form-control-sm fp-qc-parameter"
                       value="${fp5Escape(parameter)}" />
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

function initializeFpPage5() {

    const editor = document.getElementById(
        "fpPage5Editor"
    );

    if (!editor) return;

    // Prevent resetting values when navigating between pages.

    if (editor.dataset.initialized === "true") {

        return;
    }

    editor.dataset.initialized = "true";


    fpPage5Defaults.samplingInstructions.forEach(
        instruction => {

            addFpSamplingInstruction(instruction);
        }
    );


    fpPage5Defaults.technicalSpecifications.forEach(
        item => {

            addFpTechnicalSpecification(
                item.category,
                item.parameter,
                item.specification
            );
        }
    );


    fpPage5Defaults.packagingInstructions.forEach(
        instruction => {

            addFpPackagingInstruction(instruction);
        }
    );


    fpPage5Defaults.equipment.forEach(item => {

        addFpPackagingEquipment(
            item.name,
            item.condition
        );
    });


    // Initial blank packaging material rows.
    addFpPackagingMaterial();
    addFpPackagingMaterial();

    initializeFpPackagingQc();
    loadFpPackagingWarehouses();
}


// ======================================================
// INITIAL PAGE LOAD
// ======================================================

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeFpPage5
    );

} else {

    initializeFpPage5();
}