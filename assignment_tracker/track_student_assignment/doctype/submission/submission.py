# Copyright (c) 2026, Mohammed Sinan and contributors
# For license information, please see license.txt

# import frappe
#from frappe.model.document import Document


#class Submission(Document):
	#pass

import frappe
from frappe.model.document import Document

class Submission(Document):
    def validate(self):
        self.check_if_late()
        self.validate_marks()

    def check_if_late(self):
        """Automatically mark submission as late if past due date"""
        if self.assignment and self.submission_date:
            assignment = frappe.get_doc("Assignment", self.assignment)
            if assignment.due_date:
                from frappe.utils import getdate, now_datetime
                submission_date = getdate(self.submission_date)
                due_date = getdate(assignment.due_date)

                if submission_date > due_date:
                    self.is_late = 1
                else:
                    self.is_late = 0

    def validate_marks(self):
        """Ensure marks don't exceed maximum"""
        if self.marks_obtained and self.assignment:
            assignment = frappe.get_doc("Assignment", self.assignment)
            if self.marks_obtained > assignment.max_marks:
                frappe.throw(f"Marks cannot exceed {assignment.max_marks}")

    def before_save(self):
        """Auto-set submission date"""
        if not self.submission_date:
            self.submission_date = frappe.utils.now_datetime()

# In submission.py
@frappe.whitelist()
def get_student_submissions(student):
    """Get all submissions for a student"""
    return frappe.get_all('Submission',
        filters={'student': student},
        fields=['assignment', 'status', 'marks_obtained', 'is_late']
    )
