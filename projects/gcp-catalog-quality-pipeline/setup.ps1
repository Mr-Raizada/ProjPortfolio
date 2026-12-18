# GCP setup for the Catalog Quality pipeline (run in PowerShell)
# Replace these three values before running.
$PROJECT_ID = "your-gcp-project"
$BUCKET = "your-gcp-bucket"
$DATASET = "catalog_quality"

gcloud auth login
gcloud auth application-default login
gcloud config set project $PROJECT_ID

gcloud services enable storage.googleapis.com bigquery.googleapis.com

gsutil mb -l ASIA gs://$BUCKET
bq mk --dataset "$PROJECT_ID`:$DATASET"

python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

python src\pipeline.py --rows 10000 --out data\skus.csv

$env:PROJECT_ID = $PROJECT_ID
$env:BUCKET = $BUCKET
$env:DATASET = $DATASET
python src\load_to_bigquery.py

bq query --use_legacy_sql=false < sql\bqml_model.sql

Write-Host "Done. Fill the measured metrics into README.md."
