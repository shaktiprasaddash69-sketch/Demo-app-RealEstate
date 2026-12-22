sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/ValueState",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/m/Dialog",
    "sap/m/Button",
    "sap/m/VBox",
    "sap/m/Label",
    "sap/m/Input",
    "sap/m/Select",
    "sap/ui/core/Item",
    "sap/m/TextArea",
    "sap/m/Text"
], function (Controller, ValueState, MessageToast, MessageBox, Dialog, Button, VBox, Label, Input, Select, Item, TextArea, Text) {
    "use strict";

    // All tab panel IDs in order
    var TAB_PANELS = {
        "overview":   "panelOverview",
        "contracts":  "panelContracts",
        "expiry":     "panelExpiry",
        "renewal":    "panelRenewal",
        "financial":  "panelFinancial",
        "dates":      "panelDates",
        "vendor":     "panelVendor",
        "docs":       "panelDocs"
    };

    return Controller.extend("yrefxppm.controller.Main", {

        formatter: {
            statusState: function (sStatus) {
                switch (String(sStatus || "").trim().toLowerCase()) {
                    case "green":  return ValueState.Success;
                    case "yellow": return ValueState.Warning;
                    case "red":    return ValueState.Error;
                    default:       return ValueState.None;
                }
            },
            healthState: function (sHealth) {
                switch (String(sHealth || "").trim().toLowerCase()) {
                    case "green":  return ValueState.Success;
                    case "yellow": return ValueState.Warning;
                    case "red":    return ValueState.Error;
                    default:       return ValueState.None;
                }
            },
            priorityState: function (sPriority) {
                switch (sPriority) {
                    case "High":   return ValueState.Error;
                    case "Medium": return ValueState.Warning;
                    case "Low":    return ValueState.Success;
                    default:       return ValueState.None;
                }
            },
            riskState: function (sRisk) {
                switch (String(sRisk || "").trim().toLowerCase()) {
                    case "critical":
                    case "red":      return ValueState.Error;
                    case "high":
                    case "orange":
                    case "medium":
                    case "yellow":   return ValueState.Warning;
                    case "low":
                    case "green":    return ValueState.Success;
                    default:       return ValueState.None;
                }
            }
        },

        onInit: function () {
            // mockdata model loaded automatically via manifest.json
            this._currentTab = "overview";
        },

        // ─── Tab Selection ────────────────────────────────────────────
        onTabSelect: function (oEvent) {
            var sKey = oEvent.getParameter("key");
            this._currentTab = sKey;
            // Show/hide all panels
            var oView = this.getView();
            Object.keys(TAB_PANELS).forEach(function (key) {
                var oPanel = oView.byId(TAB_PANELS[key]);
                if (oPanel) {
                    oPanel.setVisible(key === sKey);
                }
            });
        },

        // ─── Filter ───────────────────────────────────────────────────
        onApplyFilter: function () {
            var oPeriod  = this.byId("timePeriodSel");
            var oCompany = this.byId("companySel");
            var oRegion  = this.byId("regionSel");
            var sMsg = "Filters applied";
            if (oPeriod)  sMsg += " · " + oPeriod.getSelectedItem().getText();
            if (oCompany) sMsg += " · " + oCompany.getSelectedItem().getText();
            if (oRegion)  sMsg += " · " + oRegion.getSelectedItem().getText();
            MessageToast.show(sMsg);
        },

        // ─── Create Contract ─────────────────────────────────────────
        onCreateContract: function () {
            if (!this._oCreateDialog) {
                this._oCreateDialog = new Dialog({
                    title: "Create New Contract",
                    contentWidth: "480px",
                    content: new VBox({
                        width: "100%",
                        items: [
                            new Label({ text: "Contract ID", required: true }),
                            new Input({ id: "newContractId", placeholder: "e.g. LC2001", width: "100%" }),
                            new Label({ text: "Property Name", required: true }),
                            new Input({ id: "newPropertyName", placeholder: "e.g. BLR010 - Bangalore Tech Hub", width: "100%" }),
                            new Label({ text: "Contract Type" }),
                            new Select({
                                id: "newContractType",
                                width: "100%",
                                items: [
                                    new Item({ key: "Retail", text: "Retail Store" }),
                                    new Item({ key: "Office", text: "Office" }),
                                    new Item({ key: "Warehouse", text: "Warehouse" }),
                                    new Item({ key: "Land", text: "Land Asset" }),
                                    new Item({ key: "Other", text: "Other" })
                                ]
                            }),
                            new Label({ text: "Annual Rent (₹ Cr)" }),
                            new Input({ id: "newAnnualRent", placeholder: "e.g. 2.5", width: "100%" }),
                            new Label({ text: "Start Date" }),
                            new Input({ id: "newStartDate", placeholder: "DD-MMM-YYYY", width: "100%" }),
                            new Label({ text: "End Date" }),
                            new Input({ id: "newEndDate", placeholder: "DD-MMM-YYYY", width: "100%" }),
                            new Label({ text: "Lessor" }),
                            new Input({ id: "newLessor", placeholder: "e.g. DLF Ltd", width: "100%" }),
                            new Label({ text: "Notes" }),
                            new TextArea({ id: "newNotes", placeholder: "Additional notes...", width: "100%", rows: 3 })
                        ]
                    }).addStyleClass("sapUiSmallMargin"),
                    beginButton: new Button({
                        text: "Create",
                        type: "Emphasized",
                        press: function () {
                            MessageToast.show("Contract created successfully!");
                            this._oCreateDialog.close();
                        }.bind(this)
                    }),
                    endButton: new Button({
                        text: "Cancel",
                        press: function () {
                            this._oCreateDialog.close();
                        }.bind(this)
                    })
                });
                this.getView().addDependent(this._oCreateDialog);
            }
            this._oCreateDialog.open();
        },

        // ─── Manage Renewals ─────────────────────────────────────────
        onManageRenewals: function () {
            // Switch to Renewal Analytics tab
            var oTabBar = this.byId("mainTabs");
            if (oTabBar) {
                oTabBar.setSelectedKey("renewal");
            }
            this.onTabSelect({ getParameter: function (p) { return p === "key" ? "renewal" : null; } });
            MessageToast.show("Switched to Renewal Analytics");
        },

        // ─── Download Report ─────────────────────────────────────────
        onDownloadReport: function () {
            if (!this._oDownloadDialog) {
                this._oDownloadDialog = new Dialog({
                    title: "Download Report",
                    contentWidth: "400px",
                    content: new VBox({
                        items: [
                            new Label({ text: "Report Type" }),
                            new Select({
                                id: "dlReportType",
                                width: "100%",
                                items: [
                                    new Item({ key: "portfolio", text: "Portfolio Summary" }),
                                    new Item({ key: "expiry",    text: "Expiry Risk Report" }),
                                    new Item({ key: "renewal",   text: "Renewal Status Report" }),
                                    new Item({ key: "financial", text: "Financial Impact Report" }),
                                    new Item({ key: "vendor",    text: "Vendor Analysis Report" }),
                                    new Item({ key: "keydates",  text: "Key Dates Calendar" }),
                                    new Item({ key: "full",      text: "Full Dashboard Report" })
                                ]
                            }),
                            new Label({ text: "Format" }),
                            new Select({
                                id: "dlFormat",
                                width: "100%",
                                items: [
                                    new Item({ key: "pdf",   text: "PDF" }),
                                    new Item({ key: "excel", text: "Excel (.xlsx)" }),
                                    new Item({ key: "csv",   text: "CSV" })
                                ]
                            }),
                            new Label({ text: "Period" }),
                            new Select({
                                id: "dlPeriod",
                                width: "100%",
                                items: [
                                    new Item({ key: "fy26",  text: "FY2026 (Apr 2025 – Mar 2026)" }),
                                    new Item({ key: "q4fy26",text: "Q4 FY2026" }),
                                    new Item({ key: "q3fy26",text: "Q3 FY2026" }),
                                    new Item({ key: "ytd",   text: "Year to Date" })
                                ]
                            })
                        ]
                    }).addStyleClass("sapUiSmallMargin"),
                    beginButton: new Button({
                        text: "Download",
                        type: "Emphasized",
                        press: function () {
                            MessageToast.show("Report download started — check your downloads folder.");
                            this._oDownloadDialog.close();
                        }.bind(this)
                    }),
                    endButton: new Button({
                        text: "Cancel",
                        press: function () {
                            this._oDownloadDialog.close();
                        }.bind(this)
                    })
                });
                this.getView().addDependent(this._oDownloadDialog);
            }
            this._oDownloadDialog.open();
        },

        // ─── Analytics ───────────────────────────────────────────────
        onOpenAnalytics: function () {
            MessageBox.information(
                "Analytics Dashboard\n\n" +
                "• Renewal Success Rate: 92% (Target: 85%) ✅\n" +
                "• Portfolio Occupancy: 87.2%\n" +
                "• Avg. Rent Escalation: 8% YoY\n" +
                "• Contracts Expiring <90d: 57 (High Risk)\n" +
                "• Potential Savings: ₹185 Cr through renegotiation\n" +
                "• Top Lessor: Inorbit Malls (₹145 Cr, 11.6%)\n" +
                "• AI Recommendations: 8 pending actions",
                {
                    title: "Lease Portfolio Analytics",
                    actions: [MessageBox.Action.CLOSE]
                }
            );
        },

        // ─── Row-level actions ────────────────────────────────────────
        onRenewContract: function (oEvent) {
            var oCtx  = oEvent.getSource().getBindingContext("mockdata");
            var sId   = oCtx ? oCtx.getProperty("ContractId") : "selected contract";
            var sProp = oCtx ? oCtx.getProperty("Property") : "";
            MessageBox.confirm(
                "Initiate renewal for contract " + sId + "\n" + sProp + "?",
                {
                    title: "Confirm Renewal",
                    onClose: function (sAction) {
                        if (sAction === MessageBox.Action.OK) {
                            MessageToast.show("Renewal initiated for " + sId);
                        }
                    }
                }
            );
        },

        onViewContract: function (oEvent) {
            var oCtx  = oEvent.getSource().getBindingContext("mockdata");
            var sId   = oCtx ? oCtx.getProperty("ContractId") : "";
            var sProp = oCtx ? oCtx.getProperty("Property")   : "";
            MessageBox.information(
                "Contract: " + sId + "\nProperty: " + sProp + "\n\nFull contract details would open in a dedicated contract management screen.",
                { title: "Contract Details – " + sId }
            );
        },

        onDownloadDoc: function (oEvent) {
            var oCtx  = oEvent.getSource().getBindingContext("mockdata");
            var sFile = oCtx ? oCtx.getProperty("FileName") : "document";
            MessageToast.show("Downloading: " + sFile);
        },

        onContactVendor: function (oEvent) {
            var oCtx  = oEvent.getSource().getBindingContext("mockdata");
            var sLessor = oCtx ? oCtx.getProperty("Lessor") : "";
            var sEmail  = oCtx ? oCtx.getProperty("ContactEmail") : "";
            MessageBox.information(
                "Vendor: " + sLessor + "\nContact: " + sEmail + "\n\nEmail draft would open in your mail client.",
                { title: "Contact Vendor" }
            );
        }
    });
});