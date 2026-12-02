"""Generator for the downloadable resume PDF.

Reads knowledgebase/resume.json (the single source of truth also used by the
AI persona) and renders static/files/Joseph-Rodriguez-Resume.pdf: a two-column
layout with header + contact, stat cards, an experience timeline on the left,
and a skills/education sidebar on the right. Every value comes from
resume.json -- nothing about a specific person is hardcoded here.

Importable for on-demand regeneration (see app.py's ensure_resume_pdf_fresh),
or run directly to force a rebuild:
    python scripts/generate_resume_pdf.py
"""
import json
import os

from reportlab.lib import colors
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.units import inch
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_RIGHT
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Flowable
)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_PATH = os.path.join(ROOT, "knowledgebase", "resume.json")
OUT_PATH = os.path.join(ROOT, "static", "files", "Joseph-Rodriguez-Resume.pdf")

# ---- palette (a fixed design language, independent of resume content) ----
INK = colors.HexColor("#111827")        # near-black headings
NAVY = colors.HexColor("#111827")
INDIGO = colors.HexColor("#4338ca")     # title / company / section accents
INDIGO_DARK = colors.HexColor("#3730a3")
MUTED = colors.HexColor("#6b7280")      # gray body/labels
FAINT = colors.HexColor("#9ca3af")      # section kicker gray
CARD_BG = colors.HexColor("#f3f4f6")    # stat card background
RULE = colors.HexColor("#4f46e5")
DOT = colors.HexColor("#4f46e5")
LINE = colors.HexColor("#c7d2fe")

CHIP_PURPLE_BG = colors.HexColor("#ede9fe")
CHIP_PURPLE_FG = colors.HexColor("#4c1d95")
CHIP_GREEN_BG = colors.HexColor("#d1fae5")
CHIP_GREEN_FG = colors.HexColor("#065f46")
CHIP_LILAC_BG = colors.HexColor("#eef2ff")
CHIP_LILAC_FG = colors.HexColor("#3730a3")

# Category name -> chip color. Any skill category not listed here (e.g. a new
# one added to resume.json) falls back to the neutral lilac chip automatically.
SKILL_CATEGORY_COLORS = {
    "BI & analytics": (CHIP_PURPLE_BG, CHIP_PURPLE_FG),
    "Engineering": (CHIP_PURPLE_BG, CHIP_PURPLE_FG),
    "Automation": (CHIP_GREEN_BG, CHIP_GREEN_FG),
}


# --------------------------------------------------------------------------
# Custom flowable: wrapping "chip" tags (rounded pill background + text)
# --------------------------------------------------------------------------
class ChipRow(Flowable):
    """Lays out a list of (text, bg, fg) chips, wrapping to new rows as needed."""

    def __init__(self, chip_list, font="Helvetica", font_size=7.3, pad_x=6.5, pad_y=2.6,
                 gap_x=4.5, gap_y=3, radius=6):
        super().__init__()
        self.chips = chip_list
        self.font = font
        self.font_size = font_size
        self.pad_x = pad_x
        self.pad_y = pad_y
        self.gap_x = gap_x
        self.gap_y = gap_y
        self.radius = radius
        self._rows = []
        self._width = 0
        self._height = 0

    def wrap(self, availWidth, availHeight):
        from reportlab.pdfbase.pdfmetrics import stringWidth
        chip_h = self.font_size + self.pad_y * 2
        rows, row, x = [], [], 0.0
        for text, bg, fg in self.chips:
            w = stringWidth(text, self.font, self.font_size) + self.pad_x * 2
            if row and x + w > availWidth:
                rows.append(row)
                row, x = [], 0.0
            row.append((text, bg, fg, w))
            x += w + self.gap_x
        if row:
            rows.append(row)
        self._rows = rows
        self._width = availWidth
        self._height = len(rows) * chip_h + max(0, len(rows) - 1) * self.gap_y
        return self._width, self._height

    def draw(self):
        from reportlab.pdfbase.pdfmetrics import stringWidth
        chip_h = self.font_size + self.pad_y * 2
        c = self.canv
        y = self._height - chip_h
        for row in self._rows:
            x = 0.0
            for text, bg, fg, w in row:
                c.setFillColor(bg)
                c.roundRect(x, y, w, chip_h, self.radius, stroke=0, fill=1)
                c.setFillColor(fg)
                c.setFont(self.font, self.font_size)
                tw = stringWidth(text, self.font, self.font_size)
                c.drawString(x + (w - tw) / 2.0, y + self.pad_y - 0.5, text)
                x += w + self.gap_x
            y -= chip_h + self.gap_y


def _chips(tags, bg, fg):
    return ChipRow([(t, bg, fg) for t in tags])


def _build_styles():
    return {
        "name": ParagraphStyle("Name", fontName="Helvetica-Bold", fontSize=20, leading=22, textColor=NAVY),
        "title": ParagraphStyle("Title", fontName="Helvetica-Bold", fontSize=10.8, leading=13, textColor=INDIGO, spaceBefore=1),
        "contact": ParagraphStyle("Contact", fontName="Helvetica", fontSize=8.3, leading=11.6, textColor=MUTED, alignment=TA_RIGHT),
        "summary": ParagraphStyle("Summary", fontName="Helvetica", fontSize=9.2, leading=13, textColor=colors.HexColor("#1f2937")),
        "stat_num": ParagraphStyle("StatNum", fontName="Helvetica-Bold", fontSize=14, leading=15.5, textColor=INDIGO_DARK),
        "stat_label": ParagraphStyle("StatLabel", fontName="Helvetica", fontSize=7.3, leading=9, textColor=MUTED),
        "kicker": ParagraphStyle("Kicker", fontName="Helvetica-Bold", fontSize=8.6, leading=10.5, textColor=FAINT, spaceBefore=1, spaceAfter=4),
        "role": ParagraphStyle("Role", fontName="Helvetica-Bold", fontSize=9.8, leading=11.8, textColor=INK),
        "dates": ParagraphStyle("Dates", fontName="Helvetica", fontSize=7.9, leading=11.8, textColor=MUTED, alignment=TA_RIGHT),
        "company": ParagraphStyle("Company", fontName="Helvetica-Bold", fontSize=8.7, leading=11.5, textColor=INDIGO, spaceAfter=2),
        "work": ParagraphStyle("Work", fontName="Helvetica", fontSize=8.2, leading=10.8, textColor=colors.HexColor("#374151"), spaceAfter=3),
        "skill_cat": ParagraphStyle("SkillCat", fontName="Helvetica-Bold", fontSize=8.3, leading=10.6, textColor=INK, spaceBefore=5, spaceAfter=3),
        "edu_degree": ParagraphStyle("EduDegree", fontName="Helvetica-Bold", fontSize=8.9, leading=11, textColor=INK, spaceBefore=6),
        "edu_school": ParagraphStyle("EduSchool", fontName="Helvetica", fontSize=8, leading=11, textColor=MUTED),
        "dot": ParagraphStyle("Dot", fontName="Helvetica", fontSize=9, textColor=DOT, leading=13, alignment=TA_RIGHT),
    }


def _build_story(data, styles):
    s = styles
    story = []

    # ---- header: name/title (left) + contact (right) ----
    contact = data.get("contact", {})

    def _link(href, label):
        return f'<link href="{href}" color="#4338ca">{label}</link>'

    phone = contact.get("phone", "")
    phone_line = contact.get("location", "")
    if phone:
        tel_href = "tel:" + "".join(ch for ch in phone if ch.isdigit() or ch == "+")
        phone_line += f" &nbsp;&middot;&nbsp; {_link(tel_href, phone)}"
    email = contact.get("email", "")
    linkedin = contact.get("linkedin", "")
    contact_lines = "<br/>".join(filter(None, [
        phone_line,
        _link(f"mailto:{email}", email) if email else "",
        _link(linkedin if linkedin.startswith("http") else f"https://{linkedin}", linkedin) if linkedin else "",
    ]))

    header_left = [Paragraph(data.get("name", ""), s["name"]), Paragraph(data.get("title", ""), s["title"])]
    header_right = [Paragraph(contact_lines, s["contact"])]

    header_table = Table([[header_left, header_right]], colWidths=[3.9 * inch, 3.1 * inch])
    header_table.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("ALIGN", (1, 0), (1, 0), "RIGHT"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ("TOPPADDING", (0, 0), (-1, -1), 0), ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
    ]))
    story.append(header_table)
    story.append(Spacer(1, 7))

    # rule
    rule = Table([[""]], colWidths=[7 * inch], rowHeights=[1.6])
    rule.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), RULE)]))
    story.append(rule)
    story.append(Spacer(1, 8))

    # summary
    story.append(Paragraph(data.get("professional_summary", ""), s["summary"]))
    story.append(Spacer(1, 6))

    # ---- stat cards (each rendered as its own rounded card, laid out in a row) ----
    stats = data.get("stats", [])
    if stats:
        cell_w = 7.0 / max(len(stats), 1) * inch - 6
        stat_row = []
        for stat in stats:
            cell = [Paragraph(stat.get("value", ""), s["stat_num"]), Paragraph(stat.get("label", ""), s["stat_label"])]
            t = Table([[cell]], colWidths=[cell_w + 6])
            t.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, -1), CARD_BG),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 10), ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                ("TOPPADDING", (0, 0), (-1, -1), 6), ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
                ("ROUNDEDCORNERS", [6, 6, 6, 6]),
            ]))
            stat_row.append(t)
        spacer_col = 0.14 * inch
        widths, row_cells = [], []
        for i, t in enumerate(stat_row):
            row_cells.append(t)
            widths.append(cell_w + 6)
            if i != len(stat_row) - 1:
                row_cells.append("")
                widths.append(spacer_col)
        stats_table = Table([row_cells], colWidths=widths)
        stats_table.setStyle(TableStyle([
            ("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0),
            ("TOPPADDING", (0, 0), (-1, -1), 0), ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
        ]))
        story.append(stats_table)
        story.append(Spacer(1, 6))

    # ---- left column: EXPERIENCE (timeline with dot + connecting line) ----
    exp_rows = []
    for job in data.get("experience", []):
        head = Table(
            [[Paragraph(job.get("role", ""), s["role"]), Paragraph(job.get("dates", ""), s["dates"])]],
            colWidths=[2.35 * inch, 1.25 * inch],
        )
        head.setStyle(TableStyle([
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0),
            ("TOPPADDING", (0, 0), (-1, -1), 0), ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
        ]))
        block = [
            head,
            Paragraph(job.get("company", ""), s["company"]),
            Paragraph(job.get("work", ""), s["work"]),
            _chips(job.get("tools", []), CHIP_LILAC_BG, CHIP_LILAC_FG),
        ]
        exp_rows.append([Paragraph("&#9679;", s["dot"]), block])

    left_col = [Paragraph("EXPERIENCE", s["kicker"])]
    if exp_rows:
        # The dot is right-aligned flush against column 0's edge so its center
        # sits right on the connecting line drawn at the column boundary,
        # instead of floating to the left of it.
        exp_table = Table(exp_rows, colWidths=[0.14 * inch, 3.66 * inch])
        exp_table.setStyle(TableStyle([
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("LEFTPADDING", (0, 0), (0, -1), 0), ("RIGHTPADDING", (0, 0), (0, -1), 0),
            ("LEFTPADDING", (1, 0), (1, -1), 6), ("RIGHTPADDING", (1, 0), (1, -1), 0),
            ("TOPPADDING", (0, 0), (-1, -1), 0), ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ("LINEBEFORE", (1, 0), (1, -1), 1.4, LINE),
        ]))
        left_col.append(exp_table)

    # ---- right column: CORE SKILLS / EDUCATION / HONORS & AWARDS ----
    right_col = [Paragraph("CORE SKILLS", s["kicker"])]
    for category, tags in data.get("skills", {}).items():
        bg, fg = SKILL_CATEGORY_COLORS.get(category, (CHIP_LILAC_BG, CHIP_LILAC_FG))
        right_col.append(Paragraph(category, s["skill_cat"]))
        right_col.append(_chips(tags, bg, fg))

    # Section kickers use a small spaceBefore (tight, for the sub-heading look
    # within a section), so add an explicit gap between top-level sections here
    # for clearer visual separation than the kicker's own style provides.
    right_col.append(Spacer(1, 9))
    right_col.append(Paragraph("EDUCATION", s["kicker"]))
    for edu in data.get("education", []):
        right_col.append(Paragraph(edu.get("degree", ""), s["edu_degree"]))
        right_col.append(Paragraph(f"{edu.get('school', '')} &middot; {edu.get('dates', '')}", s["edu_school"]))

    columns = Table([[left_col, right_col]], colWidths=[4.15 * inch, 2.85 * inch])
    columns.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (0, -1), 22), ("RIGHTPADDING", (1, 0), (1, -1), 0),
        ("TOPPADDING", (0, 0), (-1, -1), 0), ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
    ]))
    story.append(columns)
    return story


def build_pdf(data_path=DATA_PATH, out_path=OUT_PATH):
    """Read resume.json and (re)write the resume PDF. Returns the output path."""
    with open(data_path, encoding="utf-8") as f:
        data = json.load(f)

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    story = _build_story(data, _build_styles())

    doc = SimpleDocTemplate(
        out_path, pagesize=LETTER,
        topMargin=0.42 * inch, bottomMargin=0.4 * inch,
        leftMargin=0.55 * inch, rightMargin=0.55 * inch,
        title=f"{data.get('name', 'Resume')} - Resume",
        author=data.get("name", ""),
    )
    doc.build(story)
    return out_path


if __name__ == "__main__":
    path = build_pdf()
    print(f"Wrote {path}")
