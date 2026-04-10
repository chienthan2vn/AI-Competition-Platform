#!/bin/bash
set -e

echo "Running database migrations..."
alembic revision --autogenerate -m "Initial migration"
alembic upgrade head
echo "Migrations complete."
