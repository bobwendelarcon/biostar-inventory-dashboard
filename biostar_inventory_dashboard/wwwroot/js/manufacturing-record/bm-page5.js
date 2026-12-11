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


// ======================================================
// TEMPORARY SAMPLE PACKAGING MATERIALS
// Replace with actual Material Master API later.
// ======================================================

const bmPackagingMaterialMaster = [
    {
        id: "PM-001",
        name: "Thick Foil Bag",
        uom: "pcs",
        stock: {
            "ALL": { onHand: 500, reserved: 100 },
            "1": { onHand: 300, reserved: 50 }
        }
    },
    {
        id: "PM-002",
        name: "20 kg Label",
        uom: "pcs",
        stock: {
            "ALL": { onHand: 250, reserved: 50 },
            "1": { onHand: 150, reserved: 30 }
        }
    },
    {
        id: "PM-003",
        name: "PE Bag",
        uom: "pcs",
        stock: {
            "ALL": { onHand: 100, reserved: 20 },
            "1": { onHand: 50, reserved: 10 }
        }
    },
    {
        id: "PM-004",
        name: "Kraft Bag",
        uom: "pcs",
        stock: {
            "ALL": { onHand: 30, reserved: 10 },
            "1": { onHand: 10, reserved: 5 }
        }
    },
    {
        id: "PM-005",
        name: "Cable Tie",
        uom: "pcs",
        stock: {
            "ALL": { onHand: 0, reserved: 0 },
            "1": { onHand: 0, reserved: 0 }
        }
    }
];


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
    const bodyId = row.parentElement.id;

    row.remove();

    renumberBmPage5Rows(bodyId);

    if (bodyId === "bmPackagingMaterialBody") {

        refreshBmPackagingStock();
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
    requiredQty = ""
) {

    const body = document.getElementById(
        "bmPackagingMaterialBody"
    );

    if (!body) return;

    const options = bmPackagingMaterialMaster.map(material => {

        const selected =
            material.id === materialId ? "selected" : "";

        return `
            <option value="${bm5Escape(material.id)}"
                    ${selected}>
                ${bm5Escape(material.name)}
            </option>
        `;

    }).join("");

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <select
                class="form-select form-select-sm bm-pm-material"
                onchange="refreshBmPackagingStock()">

                <option value="">
                    Select Packaging Material
                </option>

                ${options}

            </select>
        </td>

        <td>
            <input type="number"
                   min="0"
                   step="0.001"
                   value="${bm5Escape(requiredQty)}"
                   class="form-control form-control-sm bm-pm-qty"
                   placeholder="0"
                   oninput="refreshBmPackagingStock()" />
        </td>

        <td>
            <input class="form-control form-control-sm bm-pm-uom"
                   disabled />
        </td>

        <td class="text-end bm-pm-onhand">—</td>

        <td class="text-end bm-pm-reserved">—</td>

        <td class="text-end bm-pm-available">—</td>

        <td class="text-end bm-pm-shortage">—</td>

        <td class="text-center bm-pm-status">
            <span class="badge bg-secondary">Pending</span>
        </td>

        <td class="text-center">
            ${bm5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberBmPage5Rows(body.id);

    refreshBmPackagingStock();
}


// ======================================================
// PACKAGING STOCK AVAILABILITY
// ======================================================

function refreshBmPackagingStock() {

    const body = document.getElementById(
        "bmPackagingMaterialBody"
    );

    const warehouse = document.getElementById(
        "bmPackagingWarehouse"
    );

    if (!body || !warehouse) return;

    const warehouseId = warehouse.value;

    const rows = Array.from(body.rows);

    const requiredByMaterial = new Map();

    const countedMaterials = new Set();

    let requiredCount = 0;
    let availableCount = 0;
    let insufficientCount = 0;
    let noStockCount = 0;


    // Combine duplicate material requirements.

    rows.forEach(row => {

        const materialId =
            row.querySelector(".bm-pm-material").value;

        const qty = Math.max(
            0,
            Number(row.querySelector(".bm-pm-qty").value) || 0
        );

        if (!materialId || qty <= 0) return;

        requiredByMaterial.set(
            materialId,
            (requiredByMaterial.get(materialId) || 0) + qty
        );
    });


    // Evaluate stock per material.

    rows.forEach(row => {

        const materialId =
            row.querySelector(".bm-pm-material").value;

        const qty = Math.max(
            0,
            Number(row.querySelector(".bm-pm-qty").value) || 0
        );

        const material = bmPackagingMaterialMaster.find(
            x => x.id === materialId
        );

        const uom = row.querySelector(".bm-pm-uom");
        const onHandCell = row.querySelector(".bm-pm-onhand");
        const reservedCell = row.querySelector(".bm-pm-reserved");
        const availableCell = row.querySelector(".bm-pm-available");
        const shortageCell = row.querySelector(".bm-pm-shortage");
        const statusCell = row.querySelector(".bm-pm-status");

        row.classList.remove(
            "table-warning",
            "table-danger"
        );

        shortageCell.classList.remove("text-danger");

        if (!material) {

            uom.value = "";

            onHandCell.textContent = "—";
            reservedCell.textContent = "—";
            availableCell.textContent = "—";
            shortageCell.textContent = "—";

            statusCell.innerHTML = `
                <span class="badge bg-secondary">Pending</span>
            `;

            return;
        }

        const stock = material.stock[warehouseId];

        uom.value = material.uom;

        if (!stock) {

            onHandCell.textContent = "—";
            reservedCell.textContent = "—";
            availableCell.textContent = "—";
            shortageCell.textContent = "—";

            statusCell.innerHTML = `
                <span class="badge bg-secondary">Unknown</span>
            `;

            return;
        }

        const onHand = stock.onHand;
        const reserved = stock.reserved;

        const available = Math.max(
            0,
            onHand - reserved
        );

        onHandCell.textContent = onHand.toFixed(3);
        reservedCell.textContent = reserved.toFixed(3);
        availableCell.textContent = available.toFixed(3);

        if (qty <= 0) {

            shortageCell.textContent = "—";

            statusCell.innerHTML = `
                <span class="badge bg-secondary">Pending</span>
            `;

            return;
        }

        const totalRequired =
            requiredByMaterial.get(materialId) || 0;

        const shortage = Math.max(
            0,
            totalRequired - available
        );

        shortageCell.textContent = shortage.toFixed(3);

        const firstOccurrence =
            !countedMaterials.has(materialId);

        if (firstOccurrence) {

            requiredCount++;

            countedMaterials.add(materialId);
        }

        if (available <= 0) {

            if (firstOccurrence) noStockCount++;

            row.classList.add("table-danger");

            shortageCell.classList.add("text-danger");

            statusCell.innerHTML = `
                <span class="badge bg-danger">No Stock</span>
            `;

        } else if (shortage > 0.000001) {

            if (firstOccurrence) insufficientCount++;

            row.classList.add("table-warning");

            shortageCell.classList.add("text-danger");

            statusCell.innerHTML = `
                <span class="badge bg-warning text-dark">
                    Insufficient
                </span>
            `;

        } else {

            if (firstOccurrence) availableCount++;

            statusCell.innerHTML = `
                <span class="badge bg-success">Available</span>
            `;
        }
    });


    document.getElementById(
        "bmPackagingRequiredCount"
    ).textContent = requiredCount;

    document.getElementById(
        "bmPackagingAvailableCount"
    ).textContent = availableCount;

    document.getElementById(
        "bmPackagingInsufficientCount"
    ).textContent = insufficientCount;

    document.getElementById(
        "bmPackagingNoStockCount"
    ).textContent = noStockCount;


    const warning = document.getElementById(
        "bmPackagingShortageWarning"
    );

    const shortageCount =
        insufficientCount + noStockCount;

    warning.classList.toggle(
        "d-none",
        shortageCount === 0
    );

    warning.textContent =
        `${shortageCount} packaging material(s) have insufficient usable stock. ` +
        `You can still save this Manufacturing Record Master.`;


    document.getElementById(
        "bmPackagingStockUpdated"
    ).textContent =
        "Sample stock recalculated: " +
        new Date().toLocaleTimeString();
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

    refreshBmPackagingStock();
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