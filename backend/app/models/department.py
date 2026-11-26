"""Department database model."""
from ..extensions import db

BigIntPK = db.BigInteger().with_variant(db.Integer, 'sqlite')


class Department(db.Model):
    __tablename__ = 'departments'

    id = db.Column(BigIntPK, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), unique=True, nullable=False)
    description = db.Column(db.String(255), nullable=True)

    employees = db.relationship(
        'Employee',
        back_populates='department',
        lazy='dynamic',
    )

    def to_dict(self):
        """Serialize department reference data."""
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
        }

    def __repr__(self):
        return f'<Department {self.name}>'
