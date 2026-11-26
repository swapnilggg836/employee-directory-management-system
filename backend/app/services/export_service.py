"""CSV export service with UTF-8 encoding and formula injection protection."""
import csv
import io

INJECTION_PREFIXES = ('=', '+', '-', '@', '\t', '\r')


def sanitize_csv_cell(value):
    if value is None:
        return ''
    text = str(value)
    if text and text[0] in INJECTION_PREFIXES:
        return "'" + text
    return text


class ExportService:

    @staticmethod
    def generate_csv(employees):
        output = io.StringIO()
        writer = csv.writer(output)

        writer.writerow([
            'Employee ID',
            'Full Name',
            'Email',
            'Mobile Number',
            'Job Title',
            'Department',
            'Employee Type',
            'Joining Date',
            'Employment Status',
            'Created At',
        ])

        for emp in employees:
            writer.writerow([
                sanitize_csv_cell(emp.employee_code),
                sanitize_csv_cell(emp.full_name),
                sanitize_csv_cell(emp.email),
                sanitize_csv_cell(emp.mobile_number),
                sanitize_csv_cell(emp.job_title),
                sanitize_csv_cell(emp.department.name if emp.department else ''),
                sanitize_csv_cell(emp.employee_type or ''),
                sanitize_csv_cell(emp.joining_date.isoformat() if emp.joining_date else ''),
                sanitize_csv_cell(emp.employment_status),
                sanitize_csv_cell(emp.created_at.isoformat() if emp.created_at else ''),
            ])

        return '\ufeff' + output.getvalue()
