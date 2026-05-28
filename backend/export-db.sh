#!/bin/bash

# Configuration
DB_USER="root"
DB_NAME="db_hr_management" # Replace this with your target database name if different
OUTPUT_FILE="database_structure.sql"

echo "========================================="
echo "MySQL Database Structure Exporter Helper"
echo "========================================="
echo "This script will export the schema structure (no data) of your local MySQL database."
echo ""
echo "Database Target: $DB_NAME"
echo "Output File: $OUTPUT_FILE"
echo ""
echo "Please enter your MySQL password when prompted:"
echo ""

# Run mysqldump exporting structure only (--no-data)
mysqldump -u "$DB_USER" -p --no-data "$DB_NAME" > "$OUTPUT_FILE"

if [ $? -eq 0 ]; then
    echo ""
    echo "SUCCESS: Database structure exported successfully to $OUTPUT_FILE!"
    echo "========================================="
else
    echo ""
    echo "ERROR: Database export failed. Please check your credentials and database name."
    echo "========================================="
fi
