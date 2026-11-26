"""CSV export service with UTF-8 encoding and formula injection protection."""
import csv
import io

INJECTION_PREFIXES = ('=', '+', '-', '@', '\t', '\r')


def sanitize_csv_cell(value):
    """Prevent CSV formula injection by prefixing risky leading characters."""
    if value is None:
        return ''
    text = str(value)
    if text and text[0] in INJECTION_PREFIXES:
        return "'" + text
    return text


class ExportService:

    @staticmethod
    def generate_csv(employees):
        """Generate UTF-8 CSV content for the given employee records."""
        output = io.StringIO()
        writer = csv.writer(output)

        writer.writerow([
            'ID',
            'Name',
            'Email',
            'Job Title',
            'Department',
            'Joining Date',
            'Status',
            'Created At',
        ])

        for emp in employees:
            writer.writerow([
                sanitize_csv_cell(emp.id),
                sanitize_csv_cell(emp.name),
                sanitize_csv_cell(emp.email),
                sanitize_csv_cell(emp.job_title),
                sanitize_csv_cell(emp.department.name if emp.department else ''),
                sanitize_csv_cell(emp.joining_date.isoformat() if emp.joining_date else ''),
                'Active' if emp.is_active else 'Inactive',
                sanitize_csv_cell(emp.created_at.isoformat() if emp.created_at else ''),
            ])

        return '\ufeff' + output.getvalue()
