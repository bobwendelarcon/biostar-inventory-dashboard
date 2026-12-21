// ======================================================
// WSP PAGE 5 - BATCH PACKAGING RECORD
// ======================================================

const wspPage5Defaults = {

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
            specification: "Off white to white"
        },
        {
            category: "Physical Test",
            parameter: "Odor",
            specification: "With characteristic odor"
        },
        {
            category: "Physical Test",
            parameter: "Moisture",
            specification: "< 6%"
        },
        {
            category: "Packaging",
            parameter: "Primary",
            specification: "Transparent PE Bag"
        },
        { category: "Packaging", parameter: "Secondary", specification: "1 kg HDPE Canister with shrink film" },
        {
            category: "Packaging", parameter: "Tertiary", specification: "White BNPI Corrugated WSP Box"
        }
    ],

    packagingInstructions: [
        "Ensure the CLEANED status label and line clearance.",
        "Ensure that the area is free from cleaning materials and chemical residues.",
        "Ensure that the area is clear of any items, debris, or materials from previous production and anything not related to the current product.",
        "Batch must be released from Quality Control for packaging.",
        "Make sure that all packaging materials, like PE plastic, HDPE Canister, Shrink film and Labels are available in line according to packaging order.",
        "Attach the approved label with Batch Number, Manufacturing Date and Expiration Date to the designated packaging material.",
        "Fill and weigh 1 kg Soluble Powder in a primary packaging material.",
        "Seal the filled primary packaging material.",
        "Transfer the 1 kg Soluble Powder to the secondary packaging material and seal.",
        "Then shrink wrap the canister through the conveyor heat tunnel.",
        "Transfer the 1 kg product inside the tertiary packaging.",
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
        "Tertiary Packaging",
        "Lot Number",
        "Manufacturing Date",
        "Expiration Date",
        "Label"
    ]
};


// ======================================================
// LIVE PACKAGING INVENTORY STATE
// ======================================================

let wspPackagingModalInstance = null;
let wspPackagingTargetRow = null;

let wspPackagingCurrentPage = 1;
let wspPackagingTotalPages = 1;
let wspPackagingItems = [];

let wspPackagingSearchTimer = null;
let wspPackagingRequestController = null;
let wspPackagingRequestVersion = 0;

let wspPackagingStockCache = new Map();
let wspPackagingStockBranch = null;
let wspPackagingStockLoaded = false;
let wspPackagingStockLoading = false;
let wspPackagingStockUpdatedAt = null;

let wspPackagingStockController = null;
let wspPackagingStockVersion = 0;



// ======================================================
// HELPERS
// ======================================================

function wsp5Escape(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}


function wsp5DeleteButton() {

    return `
        <button type="button"
                class="btn btn-outline-danger btn-sm"
                onclick="removeWspPage5Row(this)">
            <i class="bi bi-trash"></i>
        </button>
    `;
}


function renumberWspPage5Rows(bodyId) {

    const body = document.getElementById(bodyId);

    if (!body) return;

    Array.from(body.rows).forEach((row, index) => {

        row.cells[0].textContent = index + 1;

    });

    const count = document.getElementById(
        "wspPackagingInstructionCount"
    );

    const packagingBody = document.getElementById(
        "wspPackagingInstructionBody"
    );

    if (count && packagingBody) {

        count.textContent =
            `${packagingBody.rows.length} of 16 instruction rows`;
    }
}


function removeWspPage5Row(button) {

    const row = button.closest("tr");

    if (!row) return;

    const bodyId = row.parentElement.id;

    row.remove();

    renumberWspPage5Rows(bodyId);

    if (bodyId === "wspPackagingMaterialBody") {

        renderWspPackagingStock();
    }
}



// ======================================================
// SAMPLING PROCEDURE
// ======================================================

function addWspSamplingInstruction(instruction = "") {

    const body = document.getElementById(
        "wspSamplingInstructionBody"
    );

    if (!body) return;

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <textarea
                class="form-control form-control-sm wsp-sampling-instruction"
                rows="2"
                placeholder="Enter sampling instruction..."
            >${wsp5Escape(instruction)}</textarea>
        </td>

        <td class="text-center">
            ${wsp5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberWspPage5Rows(body.id);
}


// ======================================================
// TECHNICAL SPECIFICATIONS
// ======================================================

function addWspTechnicalSpecification(
    category = "",
    parameter = "",
    specification = ""
) {

    const body = document.getElementById(
        "wspTechnicalSpecificationBody"
    );

    if (!body) return;

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <input type="text"
                   class="form-control form-control-sm wsp-spec-category"
                   value="${wsp5Escape(category)}"
                   placeholder="Category" />
        </td>

        <td>
            <input type="text"
                   class="form-control form-control-sm wsp-spec-parameter"
                   value="${wsp5Escape(parameter)}"
                   placeholder="Parameter" />
        </td>

        <td>
            <input type="text"
                   class="form-control form-control-sm wsp-spec-value"
                   value="${wsp5Escape(specification)}"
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
            ${wsp5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberWspPage5Rows(body.id);
}


// ======================================================
// PACKAGING PROCEDURE
// ======================================================

function addWspPackagingInstruction(
    instruction = "",
    responsible = ""
) {

    const body = document.getElementById(
        "wspPackagingInstructionBody"
    );

    if (!body) return;

    if (body.rows.length >= 16) {

        alert("Maximum of 16 packaging instructions allowed.");

        return;
    }

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <textarea
                class="form-control form-control-sm wsp-packaging-instruction"
                rows="2"
                placeholder="Enter packaging instruction..."
            >${wsp5Escape(instruction)}</textarea>
        </td>

        <td>
            <input class="form-control form-control-sm"
                   placeholder="Production only"
                   disabled />
        </td>

        <td>
            <input type="text"
                   class="form-control form-control-sm wsp-packaging-responsible"
                   value="${wsp5Escape(responsible)}"
                   placeholder="e.g. Line Leader" />
        </td>

        <td class="text-center">
            ${wsp5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberWspPage5Rows(body.id);
}


// ======================================================
// PACKAGING MATERIALS
// ======================================================

function addWspPackagingMaterial(
    materialId = "",
    requiredQty = "",
    materialName = "",
    materialCode = "",
    uom = ""
) {
    const body = document.getElementById(
        "wspPackagingMaterialBody"
    );

    if (!body) return;

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <input type="hidden"
                   class="wsp-pm-material"
                   value="${wsp5Escape(materialId)}" />

            <input type="hidden"
                   class="wsp-pm-material-name"
                   value="${wsp5Escape(materialName)}" />

            <input type="hidden"
                   class="wsp-pm-material-code"
                   value="${wsp5Escape(materialCode)}" />

            <button type="button"
                    class="btn btn-outline-secondary btn-sm w-100 text-start"
                    onclick="openWspPackagingMaterialModal(this)">

                <div class="wsp-pm-display-name">
                    ${wsp5Escape(
        materialName || "Select Packaging Material"
    )}
                </div>

                <div class="wsp-pm-display-code small text-muted
                    ${materialCode ? "" : "d-none"}">
                    ${wsp5Escape(materialCode)}
                </div>

            </button>
        </td>

        <td>
            <input type="number"
                   min="0"
                   step="0.001"
                   value="${wsp5Escape(requiredQty)}"
                   class="form-control form-control-sm wsp-pm-qty"
                   placeholder="0"
                   oninput="renderWspPackagingStock()" />
        </td>

        <td>
            <input class="form-control form-control-sm wsp-pm-uom"
                   value="${wsp5Escape(uom)}"
                   readonly />
        </td>

        <td class="text-end wsp-pm-onhand">—</td>

        <td class="text-end wsp-pm-available">—</td>

        <td class="text-end wsp-pm-shortage">—</td>

        <td class="text-center wsp-pm-status">
            <span class="badge bg-secondary">
                Pending
            </span>
        </td>

        <td class="text-center">
            ${wsp5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberWspPage5Rows(body.id);

    renderWspPackagingStock();

    return row;
}



async function loadWspPackagingWarehouses(
    selectedBranchId = "BR1"
) {
    const select = document.getElementById(
        "wspPackagingWarehouse"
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

        await refreshWspPackagingStock(true);

    } catch (error) {
        console.error(error);

        select.innerHTML =
            '<option value="">Failed to load warehouses</option>';

        document.getElementById(
            "wspPackagingStockUpdated"
        ).textContent = "Warehouse data unavailable.";
    }
}


function openWspPackagingMaterialModal(button) {

    wspPackagingTargetRow = button.closest("tr");

    const modal = document.getElementById(
        "wspPackagingMaterialModal"
    );

    if (!modal) return;

    if (modal.parentElement !== document.body) {
        document.body.appendChild(modal);
    }

    wspPackagingModalInstance =
        bootstrap.Modal.getOrCreateInstance(modal);

    document.getElementById(
        "wspPackagingMaterialKeyword"
    ).value = "";

    wspPackagingCurrentPage = 1;
    wspPackagingTotalPages = 1;

    wspPackagingModalInstance.show();

    loadWspPackagingMaterials(1);
}


function scheduleWspPackagingMaterialSearch() {

    clearTimeout(wspPackagingSearchTimer);

    wspPackagingSearchTimer = setTimeout(() => {
        loadWspPackagingMaterials(1);
    }, 350);
}


async function loadWspPackagingMaterials(page = 1) {

    clearTimeout(wspPackagingSearchTimer);

    const keyword = document.getElementById(
        "wspPackagingMaterialKeyword"
    ).value.trim();

    const body = document.getElementById(
        "wspPackagingMaterialTableBody"
    );

    const previous = document.getElementById(
        "wspPackagingMaterialPrevious"
    );

    const next = document.getElementById(
        "wspPackagingMaterialNext"
    );

    const count = document.getElementById(
        "wspPackagingMaterialRecordCount"
    );

    const requestVersion = ++wspPackagingRequestVersion;

    if (wspPackagingRequestController) {
        wspPackagingRequestController.abort();
    }

    wspPackagingRequestController =
        new AbortController();

    const signal =
        wspPackagingRequestController.signal;

    page = Math.max(1, page);

    wspPackagingItems = [];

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

        await refreshWspPackagingStock();

        if (requestVersion !== wspPackagingRequestVersion) {
            return;
        }

        wspPackagingItems = result.data.filter(
            x =>
                x.is_active === true &&
                Number(x.material_category_id) === 1
        );

        wspPackagingCurrentPage =
            Number(result.page) || page;

        wspPackagingTotalPages = Math.max(
            1,
            Math.ceil(
                Number(result.total) /
                (Number(result.pageSize) || 20)
            )
        );

        renderWspPackagingMaterialResults();

        count.textContent =
            `${wspPackagingItems.length} selectable on this page` +
            ` | ${result.total} total matches`;

        document.getElementById(
            "wspPackagingMaterialPageIndicator"
        ).textContent =
            `Page ${wspPackagingCurrentPage} of ` +
            `${wspPackagingTotalPages}`;

        previous.disabled =
            wspPackagingCurrentPage <= 1;

        next.disabled =
            wspPackagingCurrentPage >= wspPackagingTotalPages;

    } catch (error) {

        if (
            error.name === "AbortError" ||
            requestVersion !== wspPackagingRequestVersion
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


function renderWspPackagingMaterialResults() {

    const body = document.getElementById(
        "wspPackagingMaterialTableBody"
    );

    if (!body) return;

    if (wspPackagingItems.length === 0) {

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

    body.innerHTML = wspPackagingItems.map(
        (material, index) => {

            const stock = wspPackagingStockCache.get(
                Number(material.material_id)
            );

            let availableText = "—";
            let availableClass = "text-muted";

            let status = `
                <span class="badge bg-secondary">
                    Unknown
                </span>
            `;

            if (wspPackagingStockLoading) {

                status = `
                    <span class="badge bg-secondary">
                        Checking
                    </span>
                `;

            } else if (stock && wspPackagingStockLoaded) {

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
                <tr class="wsp-pm-selectable"
                    tabindex="0"
                    onclick="confirmWspPackagingMaterial(${index})"
                    onkeydown="
                        if(event.key === 'Enter' ||
                           event.key === ' ') {
                            event.preventDefault();
                            confirmWspPackagingMaterial(${index});
                        }
                    ">

                    <td>
                        ${wsp5Escape(material.material_code)}
                    </td>

                    <td>
                        ${wsp5Escape(material.material_name)}

                        <div class="small text-muted">
                            ID: ${wsp5Escape(material.material_id)}
                        </div>
                    </td>

                    <td>
                        ${wsp5Escape(material.category_name)}

                        <div class="small text-muted">
                            ${wsp5Escape(
                material.subcategory_name
            )}
                        </div>
                    </td>

                    <td class="text-center">
                        ${wsp5Escape(material.uom)}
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

function confirmWspPackagingMaterial(index) {

    const material = wspPackagingItems[index];
    const row = wspPackagingTargetRow;

    if (!material || !row || !row.isConnected) {
        return;
    }

    const materialInput = row.querySelector(
        ".wsp-pm-material"
    );

    const qtyInput = row.querySelector(
        ".wsp-pm-qty"
    );

    const previousId = materialInput.value;

    materialInput.value = material.material_id;

    row.querySelector(
        ".wsp-pm-material-name"
    ).value = material.material_name;

    row.querySelector(
        ".wsp-pm-material-code"
    ).value = material.material_code;

    row.querySelector(
        ".wsp-pm-uom"
    ).value = material.uom || "";

    row.querySelector(
        ".wsp-pm-display-name"
    ).textContent = material.material_name;

    const codeDisplay = row.querySelector(
        ".wsp-pm-display-code"
    );

    codeDisplay.textContent = material.material_code;

    codeDisplay.classList.remove("d-none");

    if (previousId !== String(material.material_id)) {
        qtyInput.value = "";
    }

    wspPackagingTargetRow = null;

    const modal = document.getElementById(
        "wspPackagingMaterialModal"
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

    wspPackagingModalInstance.hide();

    refreshWspPackagingStock(true);
}





// ======================================================
// PACKAGING STOCK AVAILABILITY
// ======================================================

async function refreshWspPackagingStock(manualRefresh = false) {

    const warehouse = document.getElementById(
        "wspPackagingWarehouse"
    );

    if (!warehouse) return;

    const branchId = warehouse.value;

    if (!branchId) {
        renderWspPackagingStock();
        return;
    }

    const branchChanged =
        wspPackagingStockBranch !== branchId;

    const needsReload =
        manualRefresh ||
        branchChanged ||
        (!wspPackagingStockLoaded &&
            !wspPackagingStockLoading);

    if (!needsReload) {
        renderWspPackagingStock();
        return;
    }

    const version = ++wspPackagingStockVersion;

    if (wspPackagingStockController) {
        wspPackagingStockController.abort();
    }

    wspPackagingStockController =
        new AbortController();

    wspPackagingStockBranch = branchId;
    wspPackagingStockCache = new Map();
    wspPackagingStockLoaded = false;
    wspPackagingStockLoading = true;
    wspPackagingStockUpdatedAt = null;

    renderWspPackagingStock();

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
                signal: wspPackagingStockController.signal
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

        if (version !== wspPackagingStockVersion) {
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

        wspPackagingStockCache = stockMap;
        wspPackagingStockLoaded = true;
        wspPackagingStockUpdatedAt = new Date();

    } catch (error) {

        if (
            error.name === "AbortError" ||
            version !== wspPackagingStockVersion
        ) {
            return;
        }

        console.error(
            "WSP packaging stock error:",
            error
        );

        wspPackagingStockCache = new Map();
        wspPackagingStockLoaded = false;
        wspPackagingStockUpdatedAt = null;

    } finally {

        if (version === wspPackagingStockVersion) {

            wspPackagingStockLoading = false;

            renderWspPackagingStock();

            if (wspPackagingItems.length > 0) {
                renderWspPackagingMaterialResults();
            }
        }
    }
}


function formatWspPackagingQuantity(value) {

    return Number(value).toLocaleString("en-US", {
        minimumFractionDigits: 3,
        maximumFractionDigits: 3
    });
}

function renderWspPackagingStock() {

    const body = document.getElementById(
        "wspPackagingMaterialBody"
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
            row.querySelector(".wsp-pm-material").value
        );

        const qty = Number(
            row.querySelector(".wsp-pm-qty").value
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
                wspPackagingStockCache.get(materialId);

            let status = "UNKNOWN";

            if (
                !wspPackagingStockLoaded ||
                wspPackagingStockLoading ||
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
            row.querySelector(".wsp-pm-material").value
        );

        const qty = Number(
            row.querySelector(".wsp-pm-qty").value
        );

        const onHandCell = row.querySelector(
            ".wsp-pm-onhand"
        );

        const availableCell = row.querySelector(
            ".wsp-pm-available"
        );

        const shortageCell = row.querySelector(
            ".wsp-pm-shortage"
        );

        const statusCell = row.querySelector(
            ".wsp-pm-status"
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

        if (wspPackagingStockLoading) {

            statusCell.innerHTML = `
                <span class="badge bg-secondary">
                    Checking
                </span>
            `;

            return;
        }


        const stock =
            wspPackagingStockCache.get(materialId);


        // Unknown stock must not be treated as zero.

        if (!wspPackagingStockLoaded || !stock) {

            statusCell.innerHTML = `
                <span class="badge bg-secondary">
                    Unknown
                </span>
            `;

            return;
        }


        // Display actual stock quantities.

        onHandCell.textContent =
            formatWspPackagingQuantity(stock.onHand);

        availableCell.textContent =
            formatWspPackagingQuantity(stock.available);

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
            formatWspPackagingQuantity(shortage);

        shortageCell.title =
            "Combined required quantity: " +
            formatWspPackagingQuantity(totalRequired);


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
        "wspPackagingRequiredCount"
    ).textContent = requiredByMaterial.size;

    document.getElementById(
        "wspPackagingAvailableCount"
    ).textContent = availableCount;

    document.getElementById(
        "wspPackagingInsufficientCount"
    ).textContent = insufficientCount;

    document.getElementById(
        "wspPackagingNoStockCount"
    ).textContent = noStockCount;


    // ==========================================
    // SHORTAGE WARNING
    // ==========================================

    const warning = document.getElementById(
        "wspPackagingShortageWarning"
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
            wspPackagingStockLoading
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
        "wspPackagingStockUpdated"
    );

    if (wspPackagingStockLoading) {

        stockUpdated.textContent =
            "Checking inventory availability...";

    } else if (
        wspPackagingStockLoaded &&
        wspPackagingStockUpdatedAt
    ) {

        stockUpdated.textContent =
            "Stock updated: " +
            wspPackagingStockUpdatedAt.toLocaleString(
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

function addWspPackagingEquipment(
    name = "",
    condition = "Good Condition"
) {

    const body = document.getElementById(
        "wspPackagingEquipmentBody"
    );

    if (!body) return;

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <input type="text"
                   class="form-control form-control-sm wsp-equipment-name"
                   value="${wsp5Escape(name)}"
                   placeholder="Equipment name" />
        </td>

        <td>
            <input type="text"
                   class="form-control form-control-sm wsp-equipment-condition"
                   value="${wsp5Escape(condition)}"
                   placeholder="Required condition" />
        </td>

        <td class="text-center">
            ${wsp5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberWspPage5Rows(body.id);
}


// ======================================================
// QC INSPECTION PARAMETERS
// ======================================================

function initializeWspPackagingQc() {

    const body = document.getElementById(
        "wspPackagingQcBody"
    );

    if (!body) return;

    body.innerHTML = "";

    wspPage5Defaults.qcParameters.forEach(parameter => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>
                <input type="text"
                       class="form-control form-control-sm wsp-qc-parameter"
                       value="${wsp5Escape(parameter)}" />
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

function initializeWspPage5() {

    const editor = document.getElementById(
        "wspPage5Editor"
    );

    if (!editor) return;

    // Prevent resetting values when navigating between pages.

    if (editor.dataset.initialized === "true") {

        return;
    }

    editor.dataset.initialized = "true";


    wspPage5Defaults.samplingInstructions.forEach(
        instruction => {

            addWspSamplingInstruction(instruction);
        }
    );


    wspPage5Defaults.technicalSpecifications.forEach(
        item => {

            addWspTechnicalSpecification(
                item.category,
                item.parameter,
                item.specification
            );
        }
    );


    wspPage5Defaults.packagingInstructions.forEach(
        instruction => {

            addWspPackagingInstruction(instruction);
        }
    );


    wspPage5Defaults.equipment.forEach(item => {

        addWspPackagingEquipment(
            item.name,
            item.condition
        );
    });


    // Initial blank packaging material rows.
    addWspPackagingMaterial();
    addWspPackagingMaterial();

    initializeWspPackagingQc();
    loadWspPackagingWarehouses();
}


// ======================================================
// INITIAL PAGE LOAD
// ======================================================

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeWspPage5
    );

} else {

    initializeWspPage5();
}