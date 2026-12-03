frappe.ui.form.on("Integration Log Entry", {
	refresh(frm) {
		if (frm.is_new()) return;

		const call = (method, args) =>
			frappe.call({
				method: "integration_log.api." + method,
				args: { names: [frm.doc.name], ...args },
				freeze: true,
				callback: () => frm.reload_doc(),
			});

		if (frm.doc.summary || frm.doc.message) {
			const colors = { error: "red", warning: "orange", info: "blue" };
			frm.set_intro(frappe.utils.escape_html(frm.doc.summary || frm.doc.message), colors[frm.doc.severity] || "blue");
		}

		if (frm.doc.state === "Open") {
			frm.dashboard.add_comment(
				__("This entry is open. Check it and mark it as done once handled. Entries fixed by the source itself are set to resolved automatically."),
				"blue",
				true
			);
			frm.add_custom_button(__("Mark as done"), () => {
				frappe.prompt(
					{ fieldname: "note", fieldtype: "Small Text", label: __("Note (optional)") },
					(values) => call("acknowledge", { note: values.note || null }),
					__("Mark entry as done"),
					__("Mark as done")
				);
			});
		} else {
			frm.add_custom_button(__("Reopen"), () => call("reopen"));
		}

		if (frm.doc.source_doctype && frm.doc.source_name) {
			frm.add_custom_button(__("Open Source"), () =>
				frappe.set_route("Form", frm.doc.source_doctype, frm.doc.source_name)
			);
		}

		if (frm.doc.ref_doctype && frm.doc.ref_name) {
			frm.add_custom_button(__("Open Linked Document"), () =>
				frappe.set_route("Form", frm.doc.ref_doctype, frm.doc.ref_name)
			);
		}

		if (frm.doc.__onload && frm.doc.__onload.can_retry) {
			frm.add_custom_button(__("Run operation again"), () => {
				frappe.confirm(__("Run the failed operation for this entry again?"), () => {
					frappe.call({
						method: "integration_log.api.retry",
						args: { name: frm.doc.name },
						freeze: true,
						callback(r) {
							const result = r.message || {};
							frappe.show_alert({
								message: result.message,
								indicator: result.ok ? "green" : "red",
							});
							frm.reload_doc();
						},
					});
				});
			});
		}
	},
});
