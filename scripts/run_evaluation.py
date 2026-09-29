"""CLI script to execute full evaluation suite and print research report."""

import os
import sys
import json

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.db.database import SessionLocal
from app.models.claim import Claim
from app.services.analyzer import orchestrator
from app.evaluation.metrics import evaluation_engine


def main():
    print("==================================================================")
    print(" SportsLens Capstone Research Evaluation Benchmark")
    print(" Owner: Parth (Methodology) | Shreyash Mistry (Lead ML/Backend)")
    print("==================================================================\n")

    db = SessionLocal()
    try:
        claims = db.query(Claim).all()
        print(f"Total claims in dataset: {len(claims)}")

        claim_true_map = {}
        claim_retrieved_map = {}
        y_true_nli, y_pred_nli = [], []
        eval_claims_data = []
        error_items = []
        latencies = []

        print("Evaluating claims across pipeline...")
        for c in claims:
            true_headlines = [ev.article_headline for ev in c.evidence_sources]
            claim_true_map[c.id] = true_headlines

            res = orchestrator.analyze(c.claim_text, db)
            latencies.append(res.metadata.analysis_time_ms)
            claim_retrieved_map[c.id] = [ev.headline for ev in res.evidence]

            eval_claims_data.append({
                "claim_id": c.id,
                "claim_text": c.claim_text,
                "ground_truth_verdict": c.ground_truth_verdict,
                "predicted_verdict": res.verdict,
                "predicted_ers": res.ers.score,
                "factors": {
                    "official_confirmation": res.ers.factors.official_confirmation,
                    "trusted_coverage": res.ers.factors.trusted_coverage,
                    "cross_source_agreement": res.ers.factors.cross_source_agreement,
                    "clickbait": res.ers.factors.clickbait,
                    "recency": res.ers.factors.recency
                }
            })

            for ev in res.evidence:
                matching_ev = next((x for x in c.evidence_sources if x.article_headline == ev.headline), None)
                if matching_ev and matching_ev.ground_truth_support_level:
                    gt = matching_ev.ground_truth_support_level
                    norm_gt = "SUPPORTED" if "Supported" in gt and "Partially" not in gt else (
                        "CONTRADICTED" if "Unsupported" in gt or "Contradicted" in gt else "INSUFFICIENT"
                    )
                    y_true_nli.append(norm_gt)
                    y_pred_nli.append(ev.relationship)

            error_items.append({
                "claim_text": c.claim_text,
                "predicted_verdict": res.verdict,
                "ground_truth_verdict": c.ground_truth_verdict,
                "retrieved_count": len(res.evidence),
                "similarity_score": res.evidence[0].similarity_score if res.evidence else 0.0
            })

        retrieval_m = evaluation_engine.evaluate_retrieval(claim_true_map, claim_retrieved_map)
        nli_m = evaluation_engine.evaluate_nli(y_true_nli, y_pred_nli) if y_true_nli else {}
        ers_m = evaluation_engine.evaluate_ers(
            [d["predicted_ers"] for d in eval_claims_data],
            [d["ground_truth_verdict"] for d in eval_claims_data]
        )
        baselines = evaluation_engine.compare_baselines(eval_claims_data)
        ablations = evaluation_engine.run_ablations(eval_claims_data)
        errors = evaluation_engine.error_analysis(error_items)

        print("\n--- RETRIEVAL METRICS ---")
        for k, v in retrieval_m.items():
            print(f"  {k}: {v}")

        print("\n--- NLI METRICS ---")
        for k, v in nli_m.items():
            print(f"  {k}: {v}")

        print("\n--- ERS METRICS ---")
        for k, v in ers_m.items():
            print(f"  {k}: {v}")

        print("\n--- BASELINE COMPARISONS ---")
        for b in baselines:
            print(f"  {b['baseline_name']:<42} | Spearman rho: {b['ers_spearman']:<6.4f} | Accuracy: {b['verdict_accuracy']*100:.1f}%")

        print("\n--- FACTOR ABLATION STUDY ---")
        for a in ablations:
            print(f"  {a['variation']:<45} | Accuracy: {a['accuracy']*100:.1f}% | Delta: {a['delta_accuracy']*100:+.1f}%")

        # Save to JSON
        report = {
            "retrieval": retrieval_m,
            "nli": nli_m,
            "ers": ers_m,
            "baselines": baselines,
            "ablations": ablations,
            "error_analysis": errors
        }
        with open("data/processed/evaluation_report.json", "w") as f:
            json.dump(report, f, indent=2)
        print("\nFull evaluation report saved to data/processed/evaluation_report.json")

    finally:
        db.close()


if __name__ == "__main__":
    main()
