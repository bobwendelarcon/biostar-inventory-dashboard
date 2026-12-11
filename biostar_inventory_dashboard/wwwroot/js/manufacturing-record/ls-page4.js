
(function () {

    "use strict";

    const defaultInstructions = [

        "Ensure the CLEANED status label and line clearance before starting a new batch product.",

        "Prepare all the utensils and equipment needed for processing.",

        "Ensure that the area is free from cleaning materials and chemical residues.",

        "Ensure that the area is clear of any items, debris, or materials from previous production and anything not related to the current product.",

        "Load the following to the mixer:",

        "200 L WIPEOUT (RM)",

        "1 L Pine Scent",

        "Mix the bulk for 10 minutes.",

        "Clean the area after packaging.",

        "Nothing follows"

    ];

    function getInstructionBody() {

        return document.getElementById(
            "lsPage4InstructionBody"
        );

    }

    // ==========================================
    // ADD INSTRUCTION
    // ==========================================

    function addInstruction(instruction = "") {

        const tbody = getInstructionBody();

        if (!tbody) {
            return;
        }

        const row = document.createElement("tr");

        row.innerHTML = `

            <td class="text-center text-muted
                       ls-page4-row-number">
            </td>

            <td>

                <textarea
                    class="form-control form-control-sm
                           ls-page4-instruction"
                    rows="2"
                    placeholder="Enter processing instruction...">
                </textarea>

            </td>

            <td>

                <input type="text"
                       class="form-control form-control-sm"
                       placeholder="Production only"
                       disabled />

            </td>

            <td>

                <input type="text"
                       class="form-control form-control-sm"
                       placeholder="Production only"
                       disabled />

            </td>

            <td>

                <input type="text"
                       class="form-control form-control-sm"
                       placeholder="Production only"
                       disabled />

            </td>

            <td>

                <input type="text"
                       class="form-control form-control-sm"
                       placeholder="Production only"
                       disabled />

            </td>

            <td class="text-center">

                <button type="button"
                        class="btn btn-outline-danger btn-sm
                               ls-page4-delete">

                    <i class="bi bi-trash"></i>

                </button>

            </td>

        `;

        row.querySelector(
            ".ls-page4-instruction"
        ).value = instruction;

        row.querySelector(
            ".ls-page4-delete"
        ).addEventListener("click", function () {

            row.remove();

            renumberInstructions();

        });

        tbody.appendChild(row);

        renumberInstructions();

    }

    // ==========================================
    // RENUMBER INSTRUCTIONS
    // ==========================================

    function renumberInstructions() {

        const tbody = getInstructionBody();

        if (!tbody) {
            return;
        }

        const rows = tbody.querySelectorAll("tr");

        rows.forEach(function (row, index) {

            const numberCell = row.querySelector(
                ".ls-page4-row-number"
            );

            if (numberCell) {

                numberCell.textContent = index + 1;

            }

        });

        const countElement = document.getElementById(
            "lsPage4InstructionCount"
        );

        if (countElement) {

            countElement.textContent =
                `${rows.length} instruction rows`;

        }

    }

    // ==========================================
    // INITIALIZE PAGE 4
    // ==========================================

    function initialize() {

        const tbody = getInstructionBody();

        if (!tbody) {
            return;
        }

        // Prevent duplicate initialization
        // and preserve edited instructions.

        if (tbody.dataset.initialized === "true") {
            return;
        }

        tbody.dataset.initialized = "true";

        defaultInstructions.forEach(function (instruction) {

            addInstruction(instruction);

        });

        console.log(
            "[MR] LS Page 4 initialized successfully."
        );

    }

    // ==========================================
    // PUBLIC FUNCTIONS
    // ==========================================

    window.lsPage4AddInstruction = function () {

        addInstruction("");

    };

    window.initLsPage4 = initialize;

    // ==========================================
    // DOCUMENT READY
    // ==========================================

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initialize
        );

    } else {

        initialize();

    }

})();
