
window.ED = window.ED || {};

ED.tabs = {

    init: function () {

        const moduleTabs = document.querySelectorAll(".module-tab");

        moduleTabs.forEach(button => {

            button.addEventListener("click", function () {

                const moduleName = this.dataset.module;

                ED.tabs.switchModule(moduleName);

            });

        });


        const sectionTabs = document.querySelectorAll(".section-tab");

        sectionTabs.forEach(button => {

            button.addEventListener("click", function () {

                const sectionName = this.dataset.section;

                ED.tabs.switchSection(sectionName);

            });

        });

    },


    switchModule: function (moduleName) {

        document.querySelectorAll(".module-tab").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.module === moduleName
            );
        });

        document.querySelectorAll(".module-panel").forEach(panel => {
            panel.classList.toggle(
                "active",
                panel.id === "module-" + moduleName
            );
        });

    },


    switchSection: function (sectionName) {

        document.querySelectorAll(".section-tab").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.section === sectionName
            );
        });

        document.querySelectorAll(".section-panel").forEach(panel => {
            panel.classList.toggle(
                "active",
                panel.id === "section-" + sectionName
            );
        });

    }

};
