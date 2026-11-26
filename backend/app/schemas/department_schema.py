"""Department serialization schema."""
from marshmallow import Schema, fields


class DepartmentSchema(Schema):
    id = fields.Int(dump_only=True)
    name = fields.Str(dump_only=True)
    description = fields.Str(dump_only=True, allow_none=True)
