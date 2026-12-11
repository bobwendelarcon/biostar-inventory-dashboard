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
// TEMPORARY SAMPLE PACKAGING MATERIALS
// Replace with actual Material Master API later.
// ======================================================

const wspPackagingMaterialMaster = [
    {
        id: "PM-001",
        name: "Transparent PE Bag",
        uom: "pcs",
        stock: {
            "ALL": { onHand: 500, reserved: 100 },
            "1": { onHand: 300, reserved: 50 }
        }
    },
    {
        id: "PM-002",
        name: "1 kg HDPE Canister",
        uom: "pcs",
        stock: {
            "ALL": { onHand: 250, reserved: 50 },
            "1": { onHand: 150, reserved: 30 }
        }
    },
    {
        id: "PM-003",
        name: "Shrink Film",
        uom: "pcs",
        stock: {
            "ALL": { onHand: 100, reserved: 20 },
            "1": { onHand: 50, reserved: 10 }
        }
    },
    {
        id: "PM-004",
        name: "1 kg Label",
        uom: "pcs",
        stock: {
            "ALL": { onHand: 30, reserved: 10 },
            "1": { onHand: 10, reserved: 5 }
        }
    },
    {
        id: "PM-005",
        name: "White BNPI Corrugated WSP Box",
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
    const bodyId = row.parentElement.id;

    row.remove();

    renumberWspPage5Rows(bodyId);

    if (bodyId === "wspPackagingMaterialBody") {

        refreshWspPackagingStock();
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
    requiredQty = ""
) {

    const body = document.getElementById(
        "wspPackagingMaterialBody"
    );

    if (!body) return;

    const options = wspPackagingMaterialMaster.map(material => {

        const selected =
            material.id === materialId ? "selected" : "";

        return `
            <option value="${wsp5Escape(material.id)}"
                    ${selected}>
                ${wsp5Escape(material.name)}
            </option>
        `;

    }).join("");

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <select
                class="form-select form-select-sm wsp-pm-material"
                onchange="refreshWspPackagingStock()">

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
                   value="${wsp5Escape(requiredQty)}"
                   class="form-control form-control-sm wsp-pm-qty"
                   placeholder="0"
                   oninput="refreshWspPackagingStock()" />
        </td>

        <td>
            <input class="form-control form-control-sm wsp-pm-uom"
                   disabled />
        </td>

        <td class="text-end wsp-pm-onhand">—</td>

        <td class="text-end wsp-pm-reserved">—</td>

        <td class="text-end wsp-pm-available">—</td>

        <td class="text-end wsp-pm-shortage">—</td>

        <td class="text-center wsp-pm-status">
            <span class="badge bg-secondary">Pending</span>
        </td>

        <td class="text-center">
            ${wsp5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberWspPage5Rows(body.id);

    refreshWspPackagingStock();
}


// ======================================================
// PACKAGING STOCK AVAILABILITY
// ======================================================

function refreshWspPackagingStock() {

    const body = document.getElementById(
        "wspPackagingMaterialBody"
    );

    const warehouse = document.getElementById(
        "wspPackagingWarehouse"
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
            row.querySelector(".wsp-pm-material").value;

        const qty = Math.max(
            0,
            Number(row.querySelector(".wsp-pm-qty").value) || 0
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
            row.querySelector(".wsp-pm-material").value;

        const qty = Math.max(
            0,
            Number(row.querySelector(".wsp-pm-qty").value) || 0
        );

        const material = wspPackagingMaterialMaster.find(
            x => x.id === materialId
        );

        const uom = row.querySelector(".wsp-pm-uom");
        const onHandCell = row.querySelector(".wsp-pm-onhand");
        const reservedCell = row.querySelector(".wsp-pm-reserved");
        const availableCell = row.querySelector(".wsp-pm-available");
        const shortageCell = row.querySelector(".wsp-pm-shortage");
        const statusCell = row.querySelector(".wsp-pm-status");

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
        "wspPackagingRequiredCount"
    ).textContent = requiredCount;

    document.getElementById(
        "wspPackagingAvailableCount"
    ).textContent = availableCount;

    document.getElementById(
        "wspPackagingInsufficientCount"
    ).textContent = insufficientCount;

    document.getElementById(
        "wspPackagingNoStockCount"
    ).textContent = noStockCount;


    const warning = document.getElementById(
        "wspPackagingShortageWarning"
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
        "wspPackagingStockUpdated"
    ).textContent =
        "Sample stock recalculated: " +
        new Date().toLocaleTimeString();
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


    // Illustrative planned quantities based on sample issued quantities; verify per master.

    addWspPackagingMaterial("PM-001", 240);
    addWspPackagingMaterial("PM-002", 240);
    addWspPackagingMaterial("PM-003", 240);
    addWspPackagingMaterial("PM-004", 241);
    addWspPackagingMaterial("PM-005", 20);


    initializeWspPackagingQc();

    refreshWspPackagingStock();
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