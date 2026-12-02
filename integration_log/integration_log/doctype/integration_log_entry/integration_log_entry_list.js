frappe.listview_settings["Integration Log Entry"] = {
	filters: [["state", "=", "Open"]],
	add_fields: ["state", "severity"],

	get_indicator(doc) {
		// The indicator shows the state; the colour of an open entry follows its severity
		if (doc.state === "Resolved") {
			return [__("Resolved", null, "Integration Log Entry"), "green", "state,=,Resolved"];
		}
		if (doc.state === "Acknowledged") {
			return [__("Acknowledged"), "gray", "state,=,Acknowledged"];
		}
		const colors = { error: "red", warning: "orange", info: "blue" };
		return [__("Open"), colors[doc.severity] || "blue", "state,=,Open"];
	},

	onload(listview) {
		const run = (method, args, done) => {
			frappe.call({
				method: "integration_log.api." + method,
				args,
				freeze: true,
				callback(r) {
					frappe.show_alert({ message: r.message === 1 ? __("1 entry updated") : __("{0} entries updated", [r.message || 0]), indicator: "green" });
					done && done();
					listview.refresh();
				},
			});
		};

		const checked = () => {
			const names = listview.get_checked_items(true);
			if (!names.length) frappe.msgprint(__("Please select entries first."));
			return names;
		};

		listview.page.add_actions_menu_item(__("Mark as done"), () => {
			const names = checked();
			if (!names.length) return;
			frappe.prompt(
				{ fieldname: "note", fieldtype: "Small Text", label: __("Note (optional)") },
				(values) => run("acknowledge", { names, note: values.note || null }),
				__("Mark entries as done"),
				__("Mark as done")
			);
		});

		listview.page.add_actions_menu_item(__("Reopen"), () => {
			const names = checked();
			if (!names.length) return;
			run("reopen", { names });
		});
	},
};
