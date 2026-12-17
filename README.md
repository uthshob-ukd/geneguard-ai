# GeneGuard

[Open the public teaching app](https://geneguard-ai.streamlit.app/). No sign-in is required. Select **Start Guided Demo** for three cases or **Try the inheritance experiment** to compare the original study with a post hoc restriction. Choose English, বাংলা or Both for explanations. The sidebar contains all analysis views.

## Local use

With Python 3.12, run `python -m pip install -r requirements.txt` then `python -m streamlit run app.py` from this folder. Once installed, the analysis works offline. External source links require internet. Reports are generated in memory. Use HTML print preview for bilingual output.

## Scope

100 purposefully selected variants, 20 per gene in BRCA1, CFTR, LDLR, MYH7 and PAH. The fixed 16 December 2026 snapshot favors label diversity and larger submission sets. The app uses deterministic rules and predefined language templates. It provides no diagnosis or individual risk assessment. The technical checks establish neither clinical validity nor educational effectiveness. Missing documentation cannot establish absence of evidence.

Data from [NCBI ClinVar](https://www.ncbi.nlm.nih.gov/clinvar/) via versioned EFetch VCV XML. See [use and maintenance](https://www.ncbi.nlm.nih.gov/clinvar/docs/maintenance_use/). NIH does not independently verify submissions. No endorsement is implied. Classification comments are represented by presence indicators. Noto Sans Bengali is included under the SIL Open Font License in fonts/OFL.txt.

## Reproducibility

core.py implements eligibility and comparison. study.py indexes the processed files and restricts complete groups by recorded inheritance. app.py holds visitor selections in session state. Run `python -m unittest -v test_study` to check the snapshot and filters.
