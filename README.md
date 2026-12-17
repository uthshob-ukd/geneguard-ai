# GeneGuard

A Bilingual Computational Framework for Analyzing Genetic Variant Classification Disagreements and Evidence Gaps

[Open GeneGuard](https://geneguard-ai.streamlit.app/). Choose English, বাংলা or Both. Start Exhibition Demo takes you through nine steps. Use Next or Previous, or the left and right arrow keys. On the grid, arrow keys move between groups. Escape leaves focus mode.

- **Exhibition Demo** follows three real cases and a post hoc experiment. The introductory laboratory cards are hypothetical.
- **Variant Explorer** searches only the archived sample. Report filters locate groups without changing the classification of a group. Use the printable HTML report or CSV export for the selected context.
- **Research Findings** compares group labels, documentation and coverage. Pick genes to explore subsets. Reset Dashboard restores the full study.
- **Methods & Sources** explains the algorithm, limits, sources and team.

## Run locally

Use Python 3.12. Run `python -m pip install -r requirements.txt`, then `python -m streamlit run app.py`. Run `python -m unittest test_study` for regression checks. Local analysis and downloads work offline. External links need internet.

## Scope and implementation

The fixed 16 December 2026 snapshot covers 100 purposively selected variants across BRCA1, CFTR, LDLR, MYH7 and PAH. Results describe this teaching sample. They cannot establish prevalence, clinical validity, or educational effectiveness. For education only. No patient inputs or diagnostic predictions.

Python in core.py and study.py compares reports using deterministic rules. app.py caches public record data and membership. A Streamlit v2 component uses local JavaScript, SVG and CSS for navigation, bilingual explanations, filters, charts and in-memory downloads. Browser state resets on refresh. The study files are never rewritten by visitors.

Source data from [NCBI ClinVar](https://www.ncbi.nlm.nih.gov/clinvar/) via EFetch VCV XML. See [use and maintenance](https://www.ncbi.nlm.nih.gov/clinvar/docs/maintenance_use/). NIH does not independently verify submissions. No endorsement is implied. Public comment fields use presence indicators. Noto Sans Bengali is bundled under the SIL Open Font License in fonts/OFL.txt.
