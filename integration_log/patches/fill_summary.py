import frappe

from integration_log.mirror import MAX_TITLE, _first_line, _shorten


def execute():
	for name, message in frappe.get_all(
		"Integration Log Entry",
		filters={"summary": ("is", "not set")},
		fields=["name", "message"],
		as_list=True,
	):
		summary = _shorten(_first_line(message or ""), MAX_TITLE)
		if summary:
			frappe.db.set_value("Integration Log Entry", name, "summary", summary, update_modified=False)
