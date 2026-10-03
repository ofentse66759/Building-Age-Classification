
# Building Age Classification via Cross-City Transfer Learning

A few-shot transfer-learning study of construction-era classification for sampled 30 m Landsat pixels. It evaluates models trained on Madrid and transferred to Amsterdam with few or no local labels. The results are summarized in a browser dashboard. The metrics below are project-reported research results; the training pipeline, source datasets, and fitted XGBoost artifact are not included in this workspace.

## Why this project

Municipal planners, climate researchers and heritage bodies need accurate building age data to estimate energy retrofit potential, urban heat island intensity and embodied carbon. Manual field surveys are cost-prohibitive, and existing building registries rarely transfer cleanly across municipal borders.

This project shows how predictive urban analytics can scale to unmapped cities: train on comprehensive municipal data from one city, then transfer to another with minimal local labels.

## At a glance

| | Details |
|---|---|
| **Task** | 4-class ordinal building age classification per 30 m pixel |
| **Imagery** | Landsat, 1984 to 2024 (Blue, Green, Red, NIR, SWIR1, SWIR2) |
| **Source city (train)** | Madrid, 3,172,765 raw observations |
| **Target city (transfer)** | Amsterdam, 1,062,877 raw observations |
| **Final model** | Fine-tuned XGBoost |
| **Research model selection** | Fine-tuned XGBoost (the fitted model is not included in this workspace) |
| **Zero-shot result** | 0.50 Macro-F1 on Amsterdam with per-city scaling (0.34 without) |
| **Few-shot result** | 0.59 Macro-F1 at 25 labels per class |
| **Prototype** | [`prototype/index.html`](prototype/index.html), runs fully in the browser |
| **Dashboard** | [`index.html`](index.html), visualizes bundled sample records; it is not an arbitrary-dataset upload tool |

## Data and preprocessing

Buildings are grouped into four ordinal age classes, divided by city-specific historical construction events and 20-year satellite intervals.

**Reproducibility note:** the observation counts, preprocessing steps, and model results below describe the research pipeline, but this workspace does not include its raw imagery, labels, preprocessing scripts, training notebooks, or fitted model. They cannot be reproduced from the included dashboard alone.

### Cleaning pipeline

Raw satellite pixels contain noise, so a strict cleaning funnel is applied to keep labels reliable:

1. **QA bit-masking:** remove pixels obscured by clouds, cloud shadows, snow or fill values.
2. **Reflectance bounds:** exclude atmospheric outliers by clipping surface reflectance to 0 to 16,000.
3. **Coverage trust:** drop pixels with less than 20% building coverage.
4. **Duplicate handling:** keep only the earliest valid observation per pixel-year.

| City | Clean rows | Retention |
|---|---:|---:|
| Madrid | 1,310,597 | 41.3% |
| Amsterdam | 830,224 | 78.1% |

## Feature engineering and selection

Raw reflectance alone cannot reliably separate built-up concrete from vegetation or bare soil across different urban layouts.

- **Engineered indices:** NDVI, NDBI, UI, MNDWI and BSI.
- **Removed features:** raw band variance features, which encoded noisy, city-specific background signals rather than generalizable indicators of building age.
- **Domain adaptation:** blue-band variance differs strongly between the two cities because of regional atmospheric and material differences. **Per-city feature scaling** stops the model memorizing city-specific color noise and normalizes the distributions for transfer.

## Model selection

Three architectures were evaluated for accuracy and generalizability on sparse label sets.

| Model | Role | Notes |
|---|---|---|
| Logistic Regression | Linear baseline | Tests whether complex models are overfitting. An Amsterdam-only version reaches 0.61 Macro-F1 at 25 labels per class, the benchmark for transfer methods. |
| Random Forest | Non-linear baseline | Handles non-linear feature interactions out of the box. |
| **XGBoost** | **Final selection** | Gradient boosting iteratively corrects residual errors, which suits tabular multispectral indices. Chosen after spatial-block cross-validation because it handled severe class imbalance (Amsterdam's 3.06 max-to-min class ratio) and was most stable across temporal splits. |

## Transfer learning results

Evaluated on how well the Madrid-trained model adapts to Amsterdam.

| Setting | Macro-F1 |
|---|---:|
| Zero-shot, no scaling | 0.34 |
| Zero-shot, per-city scaling | 0.50 |
| Few-shot, 25 labels per class | 0.59 |

Per-city scaling alone gives a substantial lift without a single local label.
Per-city scaling alone gives a substantial lift without a single local label in the reported evaluation. The evaluation artifacts needed to independently reproduce these scores are not included here.

## Prototype: Pixel Mission Control

The root [`index.html`](index.html) dashboard visualizes the bundled Madrid and Amsterdam sample records. It does not accept arbitrary datasets or run the fitted XGBoost model in the browser.

- **Bundled data:** the page decodes 900 precomputed records per city, including stored class probabilities. The regional simulator and charts visualize those records.
- **Refresh behavior:** Refresh sends the bundled Madrid and Amsterdam records to a configured Supabase prediction endpoint. The endpoint applies fixed per-class scaling to the stored probabilities, calculates summary metrics, and stores a run summary. This is not inference from raw satellite imagery or a new dataset.
- **Offline fallback:** if the endpoint is unavailable, the browser makes small synthetic changes to the cached probabilities. This fallback is for demonstrating the interface and must not be treated as a model evaluation.
- **Privacy:** the dashboard does not by itself establish POPIA compliance. Refresh transmits the bundled payload to the configured endpoint; review the endpoint operator, retention, access, and data-location controls before operational use. There is no upload control for target coordinates or external datasets.
- **Uncertainty:** the embedded evaluation table contains reported 95% bootstrap intervals. The prediction endpoint currently calculates a normal-approximation interval, while individual pixel details display the largest stored class probability rather than a calibrated confidence interval.