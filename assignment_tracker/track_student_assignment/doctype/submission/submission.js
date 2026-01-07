// Copyright (c) 2026, Mohammed Sinan and contributors
// For license information, please see license.txt

// frappe.ui.form.on("Submission", {
// 	refresh(frm) {

// 	},
// });

// Copyright (c) 2026, Mohammed Sinan and contributors
// For license information, please see license.txt

frappe.ui.form.on('Submission', {
    // When form loads
refresh: function(frm) {

    // 🔵 Total Submissions indicator
    if (frm.doc.student) {
        frappe.call({
            method: 'frappe.client.get_count',
            args: {
                doctype: 'Submission',
                filters: { student: frm.doc.student }
            },
            callback: function (r) {
                if (r.message !== undefined) {
                    frm.dashboard.add_indicator(
                        __('Total Submissions: ') + r.message,
                        'blue'
                    );
                }
            }
        });
    }

    // 🟢 Add custom button for teachers
    if (frm.doc.status === 'Submitted') {
        frm.add_custom_button(__('Mark as Graded'), function () {
            frm.set_value('status', 'Graded');
            frm.save();
        }, __('Actions'));
    }

    // 🟠 Show alert if late
    if (frm.doc.is_late) {
        frm.dashboard.add_indicator(__('Late Submission'), 'orange');
    }
},

    // When assignment field changes
    assignment: function(frm) {
        if (frm.doc.assignment) {
            // Fetch and display assignment details
            frappe.db.get_value('Assignment', frm.doc.assignment,
                ['title', 'max_marks', 'due_date'],
                function(r) {
                    if (r) {
                        frappe.show_alert({
                            message: `Assignment: ${r.title}<br>Max Marks: ${r.max_marks}<br>Due: ${r.due_date}`,
                            indicator: 'blue'
                        }, 5);
                    }
                }
            );
        }
    },

    // When marks are entered
    marks_obtained: function(frm) {
        if (frm.doc.marks_obtained && frm.doc.assignment) {
            frappe.db.get_value('Assignment', frm.doc.assignment, 'max_marks', function(r) {
                if (r && frm.doc.marks_obtained > r.max_marks) {
                    frappe.msgprint({
                        title: __('Warning'),
                        message: __('Marks exceed maximum allowed!'),
                        indicator: 'red'
                    });
                    frm.set_value('marks_obtained', r.max_marks);
                }
            });
        }
    },

    // Auto-set status when file attached
    file_attachment: function(frm) {
        if (frm.doc.file_attachment && frm.doc.status === 'Pending') {
            frm.set_value('status', 'Submitted');
        }
    }
});
