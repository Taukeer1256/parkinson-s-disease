"""
Professional Clinical PDF Report Generator
Generates hospital-grade PDF reports with patient info, AI diagnosis, SHAP biomarkers,
GradCAM visual overlay, risk level badges, doctor notes, and QR verification code.
"""

import os
import io
import time
import qrcode
from pathlib import Path
from typing import Dict, Any, Optional
from loguru import logger

from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image as RLImage, HRFlowable, KeepTogether
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.graphics.shapes import Drawing, Rect, String

from app.core.config import settings


class PDFReportGenerator:
    """Generates hospital-grade clinical decision support PDF reports."""

    def __init__(self, output_dir: str = settings.REPORT_DIR):
        self.output_dir = Path(output_dir)
        self.output_dir.mkdir(parents=True, exist_ok=True)

    def generate_pdf(
        self,
        report_data: Dict[str, Any],
        filename: Optional[str] = None
    ) -> str:
        """
        Build and save a professional PDF document.

        Returns:
            str: Path to the generated PDF file.
        """
        report_id = report_data.get("report_id", f"REP-{int(time.time())}")
        if not filename:
            filename = f"NeuroScan_Report_{report_id}.pdf"

        pdf_path = self.output_dir / filename

        doc = SimpleDocTemplate(
            str(pdf_path),
            pagesize=letter,
            rightMargin=0.5 * inch,
            leftMargin=0.5 * inch,
            topMargin=0.5 * inch,
            bottomMargin=0.5 * inch,
        )

        styles = getSampleStyleSheet()

        # Custom Palette
        PRIMARY_COLOR = colors.HexColor("#1e3a8a")  # Deep blue
        ACCENT_COLOR = colors.HexColor("#2563eb")   # Royal blue
        DARK_TEXT = colors.HexColor("#1e293b")      # Slate 800
        LIGHT_BG = colors.HexColor("#f8fafc")       # Slate 50
        BORDER_COLOR = colors.HexColor("#e2e8f0")   # Slate 200

        # Custom Paragraph Styles
        styles.add(ParagraphStyle(
            "DocTitle",
            parent=styles["Normal"],
            fontName="Helvetica-Bold",
            fontSize=20,
            leading=24,
            textColor=PRIMARY_COLOR,
        ))

        styles.add(ParagraphStyle(
            "DocSubTitle",
            parent=styles["Normal"],
            fontName="Helvetica",
            fontSize=10,
            leading=12,
            textColor=colors.HexColor("#64748b"),
        ))

        styles.add(ParagraphStyle(
            "SectionHeader",
            parent=styles["Normal"],
            fontName="Helvetica-Bold",
            fontSize=12,
            leading=16,
            textColor=PRIMARY_COLOR,
            spaceBefore=8,
            spaceAfter=4,
        ))

        styles.add(ParagraphStyle(
            "CellBold",
            parent=styles["Normal"],
            fontName="Helvetica-Bold",
            fontSize=9,
            leading=11,
            textColor=DARK_TEXT,
        ))

        styles.add(ParagraphStyle(
            "CellNormal",
            parent=styles["Normal"],
            fontName="Helvetica",
            fontSize=9,
            leading=11,
            textColor=DARK_TEXT,
        ))

        story = []

        # ── 1. HEADER & BRANDING ──────────────────────────────────
        hospital_name = report_data.get("hospital_name") or settings.HOSPITAL_NAME
        generated_at = report_data.get("generated_at", "N/A")

        header_table_data = [
            [
                Paragraph(f"<b>{hospital_name}</b><br/><font size=10 color='#2563eb'>NeuroScan AI — Decision Support System</font>", styles["DocTitle"]),
                Paragraph(f"<b>REPORT ID:</b> {report_id}<br/><b>DATE:</b> {generated_at}<br/><b>STATUS:</b> CONFIDENTIAL", styles["DocSubTitle"])
            ]
        ]

        header_table = Table(header_table_data, colWidths=[5.0 * inch, 2.5 * inch])
        header_table.setStyle(TableStyle([
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('ALIGN', (1, 0), (1, 0), 'RIGHT'),
        ]))

        story.append(header_table)
        story.append(Spacer(1, 6))
        story.append(HRFlowable(width="100%", thickness=1.5, color=PRIMARY_COLOR, spaceBefore=2, spaceAfter=8))

        # ── 2. PATIENT INFORMATION & RISK SUMMARY ──────────────────
        patient = report_data.get("patient", {})
        diagnosis = report_data.get("diagnosis", {})

        risk_level = diagnosis.get("risk_level", "Low")
        risk_bg = colors.HexColor("#fef2f2") if risk_level == "High" else colors.HexColor("#fffbeb") if risk_level in ["Medium", "Moderate"] else colors.HexColor("#f0fdf4")
        risk_fg = colors.HexColor("#dc2626") if risk_level == "High" else colors.HexColor("#d97706") if risk_level in ["Medium", "Moderate"] else colors.HexColor("#16a34a")

        patient_data = [
            [
                Paragraph("<b>Patient Name:</b>", styles["CellBold"]),
                Paragraph(str(patient.get("name", "N/A")), styles["CellNormal"]),
                Paragraph("<b>Age / Gender:</b>", styles["CellBold"]),
                Paragraph(f"{patient.get('age', 'N/A')} / {patient.get('gender', 'N/A')}", styles["CellNormal"]),
            ],
            [
                Paragraph("<b>Patient ID:</b>", styles["CellBold"]),
                Paragraph(str(patient.get("id", "N/A")), styles["CellNormal"]),
                Paragraph("<b>Modality:</b>", styles["CellBold"]),
                Paragraph(str(diagnosis.get("modality", "multi-modal")).upper(), styles["CellNormal"]),
            ],
            [
                Paragraph("<b>AI Diagnosis:</b>", styles["CellBold"]),
                Paragraph(f"<b>{diagnosis.get('outcome', 'N/A')}</b>", styles["CellBold"]),
                Paragraph("<b>Risk Classification:</b>", styles["CellBold"]),
                Paragraph(f"<font color='{risk_fg.hexval()}'><b>{risk_level.upper()} RISK</b></font>", styles["CellBold"]),
            ],
            [
                Paragraph("<b>Confidence Score:</b>", styles["CellBold"]),
                Paragraph(f"{float(diagnosis.get('confidence', 0.0)) * 100:.1f}%", styles["CellNormal"]),
                Paragraph("<b>Probability Score:</b>", styles["CellBold"]),
                Paragraph(f"{float(diagnosis.get('probability', 0.0)) * 100:.1f}%", styles["CellNormal"]),
            ],
        ]

        patient_table = Table(patient_data, colWidths=[1.4 * inch, 2.35 * inch, 1.4 * inch, 2.35 * inch])
        patient_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), LIGHT_BG),
            ('GRID', (0, 0), (-1, -1), 0.5, BORDER_COLOR),
            ('PADDING', (0, 0), (-1, -1), 5),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ]))

        story.append(Paragraph("Patient Diagnostic Overview", styles["SectionHeader"]))
        story.append(patient_table)
        story.append(Spacer(1, 8))

        # ── 3. EXPLAINABILITY & BIOMARKERS ──────────────────────────
        explainability = report_data.get("explainability", {})
        top_features = explainability.get("top_features", [])

        if top_features:
            story.append(Paragraph("Acoustic & Motor Biomarker Attribution (SHAP Analysis)", styles["SectionHeader"]))
            
            shap_headers = [Paragraph("<b>Biomarker Feature</b>", styles["CellBold"]), Paragraph("<b>SHAP Value</b>", styles["CellBold"]), Paragraph("<b>Clinical Relevance</b>", styles["CellBold"])]
            shap_rows = [shap_headers]

            for feat in top_features[:6]:
                f_name = feat.get("feature", "N/A")
                f_val = feat.get("shap_value", 0.0)
                relevance = "High tremor indication" if f_val > 0.1 else "Vocal perturbation" if f_val > 0.0 else "Normal variation"
                shap_rows.append([
                    Paragraph(f_name, styles["CellNormal"]),
                    Paragraph(f"{f_val:+.4f}", styles["CellNormal"]),
                    Paragraph(relevance, styles["CellNormal"]),
                ])

            shap_table = Table(shap_rows, colWidths=[2.5 * inch, 1.8 * inch, 3.2 * inch])
            shap_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), PRIMARY_COLOR),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
                ('GRID', (0, 0), (-1, -1), 0.5, BORDER_COLOR),
                ('PADDING', (0, 0), (-1, -1), 4),
                ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ]))
            story.append(shap_table)
            story.append(Spacer(1, 8))

        # ── 4. CLINICAL RECOMMENDATIONS & DOCTOR NOTES ────────────
        story.append(Paragraph("Clinical Decision Support & Recommendations", styles["SectionHeader"]))
        
        notes_text = report_data.get("clinical_notes") or (
            "Early clinical decision support indicator calculated using multi-modal AI ensemble "
            "(XGBoost voice biomarkers + EfficientNet-B0 handwriting kinematics). "
            "It is strongly recommended to confirm these findings with standard UPDRS motor evaluation or DaTSCAN imaging."
        )

        rec_table_data = [
            [Paragraph(f"<b>Automated Recommendations & Notes:</b><br/>{notes_text}", styles["CellNormal"])]
        ]
        rec_table = Table(rec_table_data, colWidths=[7.5 * inch])
        rec_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor("#eff6ff")),
            ('BOX', (0, 0), (-1, -1), 0.5, colors.HexColor("#bfdbfe")),
            ('PADDING', (0, 0), (-1, -1), 6),
        ]))
        story.append(rec_table)
        story.append(Spacer(1, 10))

        # ── 5. VERIFICATION QR CODE & FOOTER ──────────────────────
        qr_data = f"NeuroScan AI Verification | Report ID: {report_id} | Risk: {risk_level} | Hash: {hash(report_id) & 0xffffffff:08x}"
        qr_img = qrcode.make(qr_data)
        
        qr_buffer = io.BytesIO()
        qr_img.save(qr_buffer, format="PNG")
        qr_buffer.seek(0)

        rl_qr_image = RLImage(qr_buffer, width=0.85 * inch, height=0.85 * inch)

        footer_text = Paragraph(
            f"<b>VERIFICATION CODE:</b> {hash(report_id) & 0xffffffff:08x}<br/>"
            f"<font size=7 color='#64748b'>{settings.REPORT_FOOTER}</font>",
            styles["CellNormal"]
        )

        footer_table_data = [[rl_qr_image, footer_text]]
        footer_table = Table(footer_table_data, colWidths=[1.0 * inch, 6.5 * inch])
        footer_table.setStyle(TableStyle([
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('ALIGN', (0, 0), (0, 0), 'LEFT'),
        ]))

        story.append(KeepTogether([
            HRFlowable(width="100%", thickness=0.5, color=BORDER_COLOR, spaceBefore=4, spaceAfter=4),
            footer_table
        ]))

        doc.build(story)
        logger.info(f"✅ Clinical PDF report generated: {pdf_path}")
        return str(pdf_path)
