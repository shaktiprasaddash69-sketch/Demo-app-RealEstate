/*global QUnit*/

sap.ui.define([
	"yrefxppm/controller/Main.controller",
	"sap/ui/core/ValueState"
], function (Controller, ValueState) {
	"use strict";

	QUnit.module("Main Controller");

	QUnit.test("I should test the Main controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

	QUnit.test("GREEN status uses the SAP success state", function (assert) {
		assert.strictEqual(Controller.prototype.formatter.statusState("GREEN"), ValueState.Success);
		assert.strictEqual(Controller.prototype.formatter.statusState(" Green "), ValueState.Success);
		assert.strictEqual(Controller.prototype.formatter.statusState("unknown"), ValueState.None);
	});

});
