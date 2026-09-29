"""Evaluation and research metrics framework for SportsLens.
Implements Parth's evaluation methodology:
Retrieval (Precision@K, MRR), NLI (Macro-F1), ERS (Spearman rho, MAE), Baselines, and Ablations.
"""

from typing import List, Dict, Any, Tuple
import numpy as np
from scipy.stats import spearmanr
from sklearn.metrics import accuracy_score, precision_recall_fscore_support
from app.core.logging import logger


class EvaluationEngine:
    def __init__(self):
        logger.info("Initializing SportsLens Evaluation Engine...")

    def evaluate_retrieval(
        self,
        claim_evidence_map: Dict[str, List[str]],  # claim_id -> list of true evidence URLs or IDs
        retrieved_results: Dict[str, List[str]]    # claim_id -> list of retrieved URLs or IDs
    ) -> Dict[str, float]:
        """Compute Precision@3, Precision@5, Recall@5, and MRR for evidence retrieval."""
        p3_list, p5_list, rec5_list, rrs = [], [], [], []

        for cid, true_items in claim_evidence_map.items():
            if not true_items:
                continue
            retrieved = retrieved_results.get(cid, [])
            true_set = set(true_items)

            # Precision@3 & Precision@5 using unique set intersections
            top3_set = set(retrieved[:3])
            top5_set = set(retrieved[:5])

            p3 = len(top3_set.intersection(true_set)) / max(len(retrieved[:3]), 1)
            p3_list.append(min(1.0, p3))

            p5 = len(top5_set.intersection(true_set)) / max(len(retrieved[:5]), 1)
            p5_list.append(min(1.0, p5))

            # Recall@5: fraction of relevant evidence documents successfully retrieved in top 5
            rec5 = len(top5_set.intersection(true_set)) / max(len(true_set), 1)
            rec5_list.append(min(1.0, rec5))

            # Reciprocal Rank (MRR)
            rank = 0
            for i, item in enumerate(retrieved, start=1):
                if item in true_set:
                    rank = i
                    break
            rr = 1.0 / rank if rank > 0 else 0.0
            rrs.append(rr)

        return {
            "precision_at_3": round(float(np.mean(p3_list)) if p3_list else 0.0, 4),
            "precision_at_5": round(float(np.mean(p5_list)) if p5_list else 0.0, 4),
            "recall_at_5": round(float(np.mean(rec5_list)) if rec5_list else 0.0, 4),
            "mrr": round(float(np.mean(rrs)) if rrs else 0.0, 4)
        }

    def evaluate_nli(
        self,
        y_true: List[str],
        y_pred: List[str]
    ) -> Dict[str, Any]:
        """Compute Accuracy, Macro Precision, Recall, F1 and per-class F1 for NLI."""
        labels = ["SUPPORTED", "CONTRADICTED", "INSUFFICIENT"]
        acc = accuracy_score(y_true, y_pred)
        p, r, f1, _ = precision_recall_fscore_support(
            y_true, y_pred, labels=labels, average="macro", zero_division=0
        )
        _, _, per_class_f, _ = precision_recall_fscore_support(
            y_true, y_pred, labels=labels, average=None, zero_division=0
        )

        per_class_dict = {
            label: round(float(per_class_f[i]), 4)
            for i, label in enumerate(labels)
        }

        return {
            "accuracy": round(float(acc), 4),
            "macro_precision": round(float(p), 4),
            "macro_recall": round(float(r), 4),
            "macro_f1": round(float(f1), 4),
            "per_class_f1": per_class_dict
        }

    def evaluate_ers(
        self,
        predicted_scores: List[float],
        ground_truth_labels: List[str]
    ) -> Dict[str, float]:
        """Compute Spearman rank correlation and MAE against ground truth labels."""
        # Map ground truth labels to ordinal numeric scale:
        # Supported -> 90.0, Partially Supported -> 55.0, Unsupported/Contradicted -> 15.0
        label_map = {
            "Supported": 90.0,
            "SUPPORTED": 90.0,
            "Partially Supported": 55.0,
            "PARTIALLY_SUPPORTED": 55.0,
            "Unsupported/Contradicted": 15.0,
            "CONTRADICTED": 15.0,
            "INSUFFICIENT_EVIDENCE": 30.0
        }
        numeric_true = [label_map.get(lbl, 50.0) for lbl in ground_truth_labels]

        mae = float(np.mean(np.abs(np.array(predicted_scores) - np.array(numeric_true))))

        # Spearman rank correlation
        rho, _ = spearmanr(predicted_scores, numeric_true)
        if np.isnan(rho):
            rho = 0.0

        # Exact agreement between predicted verdict and human ground truth
        def to_category(score):
            if score >= 70.0:
                return "SUPPORTED"
            elif score >= 40.0:
                return "PARTIALLY_SUPPORTED"
            else:
                return "CONTRADICTED"

        pred_cats = [to_category(s) for s in predicted_scores]
        true_cats = []
        for l in ground_truth_labels:
            if "Unsupported" in l or "CONTRADICTED" in l:
                true_cats.append("CONTRADICTED")
            elif "Partially" in l or "PARTIALLY" in l:
                true_cats.append("PARTIALLY_SUPPORTED")
            else:
                true_cats.append("SUPPORTED")

        agreement = accuracy_score(true_cats, pred_cats)

        return {
            "spearman_correlation": round(float(rho), 4),
            "mae": round(float(mae), 2),
            "exact_agreement": round(float(agreement), 4)
        }

    def run_ablations(self, claims_data: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Run factor ablation study (Full vs No-F1, No-F2, No-F3, No-F4, No-F5)."""
        configs = [
            ("Full SportsLens Model", 0.35, 0.25, 0.20, 0.10, 0.10),
            ("Ablation: Remove F1 (Official Confirmation)", 0.00, 0.38, 0.32, 0.15, 0.15),
            ("Ablation: Remove F2 (Trusted Coverage)", 0.47, 0.00, 0.27, 0.13, 0.13),
            ("Ablation: Remove F3 (Cross-Source Agreement)", 0.44, 0.31, 0.00, 0.125, 0.125),
            ("Ablation: Remove F4 (Language Quality)", 0.39, 0.28, 0.22, 0.00, 0.11),
            ("Ablation: Remove F5 (Recency)", 0.39, 0.28, 0.22, 0.11, 0.00),
        ]

        results = []
        baseline_acc = 0.0

        for i, (name, w1, w2, w3, w4, w5) in enumerate(configs):
            pred_scores = []
            true_labels = []

            for item in claims_data:
                f = item["factors"]
                score = 100.0 * (
                    w1 * f["official_confirmation"] +
                    w2 * f["trusted_coverage"] +
                    w3 * f["cross_source_agreement"] +
                    w4 * f["clickbait"] +
                    w5 * f["recency"]
                )
                pred_scores.append(score)
                true_labels.append(item["ground_truth_verdict"])

            metrics = self.evaluate_ers(pred_scores, true_labels)
            acc = metrics["exact_agreement"]

            if i == 0:
                baseline_acc = acc
                delta = 0.0
            else:
                delta = round(acc - baseline_acc, 4)

            results.append({
                "variation": name,
                "f1_weight": w1,
                "f2_weight": w2,
                "f3_weight": w3,
                "f4_weight": w4,
                "f5_weight": w5,
                "spearman_rho": metrics["spearman_correlation"],
                "accuracy": acc,
                "delta_accuracy": delta
            })

        return results

    def compare_baselines(self, claims_data: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Compare SportsLens against standard literature baselines."""
        baselines = [
            {
                "name": "1. Language-Only Baseline (F4 Clickbait)",
                "weights": (0.0, 0.0, 0.0, 1.0, 0.0),
                "notes": "Relies solely on headline stylometry and sensationalism without external evidence."
            },
            {
                "name": "2. Evidence-Only Baseline (F1 + F2 Volume)",
                "weights": (0.58, 0.42, 0.0, 0.0, 0.0),
                "notes": "Relies only on publisher tier presence, ignoring cross-source contradictions and language."
            },
            {
                "name": "3. Equal-Weight ERS (Heuristic)",
                "weights": (0.20, 0.20, 0.20, 0.20, 0.20),
                "notes": "Assigns equal 20% weighting across all 5 factors."
            },
            {
                "name": "4. Full SportsLens ERS (Domain-Tuned)",
                "weights": (0.35, 0.25, 0.20, 0.10, 0.10),
                "notes": "SportsLens proposed formula prioritizing official verification and trusted reporting."
            }
        ]

        out = []
        for b in baselines:
            w1, w2, w3, w4, w5 = b["weights"]
            pred_scores = []
            true_labels = []
            for item in claims_data:
                f = item["factors"]
                score = 100.0 * (
                    w1 * f["official_confirmation"] +
                    w2 * f["trusted_coverage"] +
                    w3 * f["cross_source_agreement"] +
                    w4 * f["clickbait"] +
                    w5 * f["recency"]
                )
                pred_scores.append(score)
                true_labels.append(item["ground_truth_verdict"])

            m = self.evaluate_ers(pred_scores, true_labels)
            out.append({
                "baseline_name": b["name"],
                "ers_spearman": m["spearman_correlation"],
                "verdict_accuracy": m["exact_agreement"],
                "notes": b["notes"]
            })

        return out

    def error_analysis(self, evaluation_items: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Classify errors into the 8 formal error categories specified in research design."""
        categories = {
            "Retrieval failure": [],
            "Evidence availability": [],
            "NLI error": [],
            "Entity resolution": [],
            "Temporal mismatch": [],
            "Ambiguous claim": [],
            "Language/bias issue": [],
            "Explanation failure": []
        }

        total_errors = 0
        for item in evaluation_items:
            pred = item.get("predicted_verdict")
            true = item.get("ground_truth_verdict")
            if pred != true:
                total_errors += 1
                # Heuristic categorization based on diagnostics
                if item.get("retrieved_count", 0) == 0:
                    categories["Evidence availability"].append(item.get("claim_text", ""))
                elif item.get("similarity_score", 0.0) < 0.35:
                    categories["Retrieval failure"].append(item.get("claim_text", ""))
                elif item.get("nli_conflict"):
                    categories["NLI error"].append(item.get("claim_text", ""))
                elif item.get("date_mismatch"):
                    categories["Temporal mismatch"].append(item.get("claim_text", ""))
                else:
                    categories["Ambiguous claim"].append(item.get("claim_text", ""))

        summary = []
        for cat, examples in categories.items():
            cnt = len(examples)
            pct = round((cnt / total_errors * 100.0), 1) if total_errors > 0 else 0.0
            summary.append({
                "category": cat,
                "count": cnt,
                "percentage": pct,
                "examples": examples[:3]
            })

        return summary


# Singleton instance
evaluation_engine = EvaluationEngine()
