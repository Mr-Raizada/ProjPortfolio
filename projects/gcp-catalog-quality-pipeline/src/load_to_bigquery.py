"""Upload generated CSVs to GCS and load them into BigQuery.

Environment variables:
    PROJECT_ID, BUCKET, DATASET
"""
from __future__ import annotations

import os
from pathlib import Path

from google.cloud import bigquery, storage
from google.cloud.exceptions import NotFound

RAW = Path("data/skus.csv")
SCORED = Path("data/skus_scored.csv")


def ensure_dataset(client: bigquery.Client, project_id: str, dataset_id: str) -> None:
    dataset_ref = f"{project_id}.{dataset_id}"
    try:
        client.get_dataset(dataset_ref)
    except NotFound:
        client.create_dataset(bigquery.Dataset(dataset_ref))
        print(f"created dataset {dataset_ref}")


def upload(bucket_name: str, path: Path) -> str:
    client = storage.Client()
    bucket = client.bucket(bucket_name)
    blob = bucket.blob(f"catalog/{path.name}")
    blob.upload_from_filename(str(path))
    uri = f"gs://{bucket_name}/{blob.name}"
    print(f"uploaded {path} -> {uri}")
    return uri


def load_csv(client: bigquery.Client, table: str, uri: str, autodetect: bool = True) -> None:
    job_config = bigquery.LoadJobConfig(
        source_format=bigquery.SourceFormat.CSV,
        skip_leading_rows=1,
        autodetect=autodetect,
        write_disposition=bigquery.WriteDisposition.WRITE_TRUNCATE,
    )
    job = client.load_table_from_uri(uri, table, job_config=job_config)
    job.result()
    print(f"loaded {job.output_rows} rows -> {table}")


def main() -> None:
    project_id = os.environ["PROJECT_ID"]
    bucket_name = os.environ["BUCKET"]
    dataset_id = os.getenv("DATASET", "catalog_quality")

    for path in (RAW, SCORED):
        if not path.exists():
            raise SystemExit(f"missing {path} — run src/pipeline.py first")

    bq = bigquery.Client(project=project_id)
    ensure_dataset(bq, project_id, dataset_id)

    load_csv(bq, f"{project_id}.{dataset_id}.sku_raw", upload(bucket_name, RAW))
    load_csv(bq, f"{project_id}.{dataset_id}.sku_quality_scored", upload(bucket_name, SCORED))


if __name__ == "__main__":
    main()
