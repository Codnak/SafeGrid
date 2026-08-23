import sys
import os
import pptx
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

def create_presentation():
    prs = pptx.Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_slide_layout = prs.slide_layouts[6]

    # --- COLOR SYSTEM ---
    BG_DARK       = RGBColor(10, 16, 34)    # #0A1022 - Deep Midnight Navy
    CARD_BG       = RGBColor(16, 26, 54)    # #101A36 - Elevated Surface
    CARD_BG_ALT   = RGBColor(22, 36, 74)    # #16244A - Highlight Surface
    CARD_BORDER   = RGBColor(38, 58, 110)   # #263A6E - Subtle Border

    TEAL          = RGBColor(35, 213, 171)  # #23D5AB - Electric Teal
    CYAN          = RGBColor(0, 242, 254)   # #00F2FE - Neon Cyan
    RED           = RGBColor(255, 75, 75)   # #FF4B4B - Emergency Coral Red
    AMBER         = RGBColor(245, 158, 11)  # #F59E0B - Alert Amber
    BLUE          = RGBColor(59, 130, 246)  # #3B82F6 - Tech Blue
    PURPLE        = RGBColor(168, 85, 247)  # #A855F7 - Purple
    GREEN         = RGBColor(16, 185, 129)  # #10B981 - Neon Green

    TEXT_WHITE    = RGBColor(255, 255, 255)
    TEXT_MUTED    = RGBColor(160, 174, 196) # High legibility muted text
    TEXT_DARK     = RGBColor(10, 16, 34)

    def set_slide_background(slide):
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(7.5))
        bg.fill.solid()
        bg.fill.fore_color.rgb = BG_DARK
        bg.line.fill.background()
        return bg

    def add_header(slide, tag_text, title_text, slide_num):
        # Top gradient accent bar
        top_bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(0.08))
        top_bar.fill.solid()
        top_bar.fill.fore_color.rgb = TEAL
        top_bar.line.fill.background()

        # Tag + Number
        header_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.28), Inches(11.733), Inches(0.35))
        tf = header_box.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0
        p = tf.paragraphs[0]
        p.text = tag_text.upper()
        p.font.size = Pt(9.5)
        p.font.bold = True
        p.font.color.rgb = TEAL
        p.font.name = 'Segoe UI'

        num_run = p.add_run()
        num_run.text = f"   •   {slide_num}"
        num_run.font.color.rgb = TEXT_MUTED

        # Main Title
        title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.62), Inches(11.733), Inches(0.55))
        tf_t = title_box.text_frame
        tf_t.word_wrap = True
        tf_t.margin_left = tf_t.margin_top = tf_t.margin_right = tf_t.margin_bottom = 0
        pt = tf_t.paragraphs[0]
        pt.text = title_text
        pt.font.size = Pt(20)
        pt.font.bold = True
        pt.font.color.rgb = TEXT_WHITE
        pt.font.name = 'Segoe UI'

    # =========================================================================
    # SLIDE 1: COVER & TEAM
    # =========================================================================
    s1 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s1)

    # Top accent line
    top_bar1 = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(0.08))
    top_bar1.fill.solid()
    top_bar1.fill.fore_color.rgb = TEAL
    top_bar1.line.fill.background()

    # Hackathon Tag Pill
    tag_pill = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(0.45), Inches(5.2), Inches(0.38))
    tag_pill.fill.solid()
    tag_pill.fill.fore_color.rgb = CARD_BG_ALT
    tag_pill.line.color.rgb = TEAL
    tag_pill.line.width = Pt(1)
    tf_tag = tag_pill.text_frame
    tf_tag.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf_tag.paragraphs[0]
    p.text = "⚡ HACQUIRE 2026  |  TRACK: PS-01 SMART CAMPUS"
    p.font.size = Pt(9.5)
    p.font.bold = True
    p.font.color.rgb = TEAL
    p.font.name = 'Segoe UI'

    # Slide number top right
    snum = s1.shapes.add_textbox(Inches(11.5), Inches(0.45), Inches(1.0), Inches(0.38))
    p = snum.text_frame.paragraphs[0]
    p.text = "01 / 04"
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = TEXT_MUTED
    p.alignment = PP_ALIGN.RIGHT

    # Left Hero Card
    hero_card = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.05), Inches(6.8), Inches(5.95))
    hero_card.fill.solid()
    hero_card.fill.fore_color.rgb = CARD_BG
    hero_card.line.color.rgb = CARD_BORDER
    hero_card.line.width = Pt(1.5)

    # Logo image if exists
    if os.path.exists('logo.png'):
        try:
            s1.shapes.add_picture('logo.png', Inches(1.2), Inches(1.35), width=Inches(0.9), height=Inches(0.9))
        except Exception:
            pass

    # Hero text box
    tf_hero = s1.shapes.add_textbox(Inches(2.3), Inches(1.25), Inches(5.0), Inches(5.5)).text_frame
    tf_hero.word_wrap = True
    tf_hero.margin_left = tf_hero.margin_right = tf_hero.margin_top = tf_hero.margin_bottom = 0

    p = tf_hero.paragraphs[0]
    p.text = "TEAM: TRUST ME BRO  •  HA-101-6954"
    p.font.size = Pt(9.5)
    p.font.bold = True
    p.font.color.rgb = AMBER
    p.font.name = 'Segoe UI'

    p2 = tf_hero.add_paragraph()
    p2.text = "SafeGrid"
    p2.font.size = Pt(36)
    p2.font.bold = True
    p2.font.color.rgb = TEXT_WHITE
    p2.font.name = 'Segoe UI'
    p2.space_before = Pt(2)

    p3 = tf_hero.add_paragraph()
    p3.text = "Modular Smart Campus Emergency Response OS"
    p3.font.size = Pt(12)
    p3.font.bold = True
    p3.font.color.rgb = CYAN
    p3.font.name = 'Segoe UI'
    p3.space_before = Pt(2)

    # Tagline quote pill
    quote_card = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.2), Inches(2.95), Inches(6.0), Inches(0.85))
    quote_card.fill.solid()
    quote_card.fill.fore_color.rgb = CARD_BG_ALT
    quote_card.line.color.rgb = TEAL
    quote_card.line.width = Pt(1)
    tf_q = quote_card.text_frame
    tf_q.vertical_anchor = MSO_ANCHOR.MIDDLE
    tf_q.margin_left = tf_q.margin_right = Inches(0.2)
    p_q = tf_q.paragraphs[0]
    p_q.text = '“Report. Route. Resolve. In seconds.”'
    p_q.font.size = Pt(13)
    p_q.font.bold = True
    p_q.font.italic = True
    p_q.font.color.rgb = TEXT_WHITE
    p_q.font.name = 'Segoe UI'
    p_q.alignment = PP_ALIGN.CENTER

    # Lower hero details
    tf_det = s1.shapes.add_textbox(Inches(1.2), Inches(4.0), Inches(6.0), Inches(2.8)).text_frame
    tf_det.word_wrap = True
    tf_det.margin_left = tf_det.margin_right = tf_det.margin_top = tf_det.margin_bottom = 0

    p_d1 = tf_det.paragraphs[0]
    p_d1.text = "High-stakes campus emergency response mesh built with microservice modularity. Integrates live spatial radar, automated sub-60s SLA dispatch, and a tradable B2B safety module marketplace."
    p_d1.font.size = Pt(10)
    p_d1.font.color.rgb = TEXT_MUTED
    p_d1.font.name = 'Segoe UI'

    p_d2 = tf_det.add_paragraph()
    p_d2.text = "⚡ CORE STACK: Next.js 16 • TypeScript • Firebase • Leaflet GIS • PWA"
    p_d2.font.size = Pt(9.5)
    p_d2.font.bold = True
    p_d2.font.color.rgb = TEAL
    p_d2.font.name = 'Segoe UI'
    p_d2.space_before = Pt(14)

    p_d3 = tf_det.add_paragraph()
    p_d3.text = "🔗 GitHub Repository: github.com/Codnak/SafeGrid  (Fully Verified)"
    p_d3.font.size = Pt(9.5)
    p_d3.font.bold = True
    p_d3.font.color.rgb = CYAN
    p_d3.font.name = 'Segoe UI'
    p_d3.space_before = Pt(6)

    # Right Team Column
    team_header = s1.shapes.add_textbox(Inches(8.0), Inches(1.05), Inches(4.5), Inches(0.35))
    p = team_header.text_frame.paragraphs[0]
    p.text = "CORE TEAM MEMBERS"
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = AMBER
    p.font.name = 'Segoe UI'

    members = [
        ("Pratyusita Pani", "TEAM LEADER & SYSTEM ARCHITECT", "PP", TEAL, "Full-Stack System Architecture, Microservices Mesh, Security SLAs & Integration"),
        ("Bornak Roy", "CORE DEVELOPER & GIS LEAD", "BR", CYAN, "M2 GridPulse Geospatial Engine, Geofenced Alerts, Dispatch State Machine & CAD"),
        ("Sanskar Prasad", "CORE DEVELOPER & AI LEAD", "SP", PURPLE, "AI Triage Scoring, Hotspot Predictive Analytics, UI/UX Design System & APIs")
    ]

    for idx, (name, role, initials, color, desc) in enumerate(members):
        y_pos = Inches(1.45 + idx * 1.8)
        card = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(8.0), y_pos, Inches(4.5), Inches(1.6))
        card.fill.solid()
        card.fill.fore_color.rgb = CARD_BG
        card.line.color.rgb = CARD_BORDER
        card.line.width = Pt(1)

        # Avatar pill
        avatar = s1.shapes.add_shape(MSO_SHAPE.OVAL, Inches(8.25), y_pos + Inches(0.3), Inches(0.85), Inches(0.85))
        avatar.fill.solid()
        avatar.fill.fore_color.rgb = color
        avatar.line.fill.background()
        tf_av = avatar.text_frame
        tf_av.vertical_anchor = MSO_ANCHOR.MIDDLE
        p = tf_av.paragraphs[0]
        p.text = initials
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = TEXT_DARK
        p.alignment = PP_ALIGN.CENTER

        # Member Info
        info = s1.shapes.add_textbox(Inches(9.25), y_pos + Inches(0.2), Inches(3.1), Inches(1.25))
        tf_info = info.text_frame
        tf_info.word_wrap = True
        tf_info.margin_left = tf_info.margin_top = tf_info.margin_right = tf_info.margin_bottom = 0

        p1 = tf_info.paragraphs[0]
        p1.text = name
        p1.font.size = Pt(13)
        p1.font.bold = True
        p1.font.color.rgb = TEXT_WHITE
        p1.font.name = 'Segoe UI'

        p2 = tf_info.add_paragraph()
        p2.text = role
        p2.font.size = Pt(8.5)
        p2.font.bold = True
        p2.font.color.rgb = color
        p2.font.name = 'Segoe UI'
        p2.space_before = Pt(2)

        p3 = tf_info.add_paragraph()
        p3.text = desc
        p3.font.size = Pt(8.5)
        p3.font.color.rgb = TEXT_MUTED
        p3.font.name = 'Segoe UI'
        p3.space_before = Pt(3)

    # =========================================================================
    # SLIDE 2: PROTOTYPE PART 1 - REAL-TIME SPATIAL INTELLIGENCE
    # =========================================================================
    s2 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s2)
    add_header(s2, "Prototype | Part 1 of 2 — Real-Time Spatial Intelligence", "Live Maps, Proximity Broadcasting & Hotspot Analytics Engine", "02 / 04")

    # 4 Key Metrics Cards (Top Row)
    kpis = [
        ("48s", "AVG. TIME-TO-DISPATCH", "Target: <60s  •  Sub-minute response", TEAL),
        ("96.4%", "SLA COMPLIANCE RATE", "Automated dynamic escalation tracking", GREEN),
        ("500m", "PROXIMITY PUSH RADIUS", "Automated geofenced campus alert", RED),
        ("14.2m", "AVG. RESOLUTION TIME", "Closure & verified incident resolution", CYAN),
    ]

    for i, (val, label, sub, color) in enumerate(kpis):
        x_pos = Inches(0.8 + i * 2.98)
        kpi_card = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x_pos, Inches(1.35), Inches(2.8), Inches(1.5))
        kpi_card.fill.solid()
        kpi_card.fill.fore_color.rgb = CARD_BG
        kpi_card.line.color.rgb = CARD_BORDER
        kpi_card.line.width = Pt(1)

        # Top color strip
        strip = s2.shapes.add_shape(MSO_SHAPE.RECTANGLE, x_pos, Inches(1.35), Inches(2.8), Inches(0.06))
        strip.fill.solid()
        strip.fill.fore_color.rgb = color
        strip.line.fill.background()

        tf_k = kpi_card.text_frame
        tf_k.word_wrap = True
        tf_k.margin_left = tf_k.margin_right = Inches(0.2)
        tf_k.margin_top = Inches(0.18)

        p = tf_k.paragraphs[0]
        p.text = val
        p.font.size = Pt(28)
        p.font.bold = True
        p.font.color.rgb = color
        p.font.name = 'Segoe UI'

        p2 = tf_k.add_paragraph()
        p2.text = label
        p2.font.size = Pt(8.5)
        p2.font.bold = True
        p2.font.color.rgb = TEXT_WHITE
        p2.font.name = 'Segoe UI'
        p2.space_before = Pt(2)

        p3 = tf_k.add_paragraph()
        p3.text = sub
        p3.font.size = Pt(7.5)
        p3.font.color.rgb = TEXT_MUTED
        p3.font.name = 'Segoe UI'
        p3.space_before = Pt(3)

    # 3 Deep Dive Feature Showcase Cards (Bottom Row)
    features = [
        ("M2: GridPulse", "LIVE SITUATIONAL RADAR MAP", RED, [
            "• Animated severity-coded pulse markers (Critical, High, Active)",
            "• Haversine geofenced 500m proximity alert broadcasting",
            "• Interactive campus zone polygons (KIIT Core, Academic, Hostels)",
            "• Multi-basemap support (CARTO, OSM, Tactical Dark, Satellite)"
        ]),
        ("M8: GridForecast", "PREDICTIVE HOTSPOT INTELLIGENCE", AMBER, [
            "• 30-day temporal incident frequency & density heatmap clustering",
            "• Dominant hazard pattern recognition for preventative security",
            "• Risk export engine generating standards-compliant CSV for admin",
            "• Campus insurance underwriting telemetry integration"
        ]),
        ("M7: GridStatus", "PUBLIC TRANSPARENCY SENTINEL", CYAN, [
            "• Zero-knowledge public status board showing real-time campus safety",
            "• Embeddable lightweight iframe widget for student/faculty web portals",
            "• Zone-by-zone operational integrity monitoring & active responder count",
            "• REST API endpoints (/api/v1/status) for external integration"
        ]),
    ]

    for i, (title, tag, color, bullets) in enumerate(features):
        x_pos = Inches(0.8 + i * 3.98)
        f_card = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x_pos, Inches(3.1), Inches(3.8), Inches(3.9))
        f_card.fill.solid()
        f_card.fill.fore_color.rgb = CARD_BG
        f_card.line.color.rgb = CARD_BORDER
        f_card.line.width = Pt(1)

        # Header tag pill inside card
        f_pill = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x_pos + Inches(0.2), Inches(3.3), Inches(3.4), Inches(0.35))
        f_pill.fill.solid()
        f_pill.fill.fore_color.rgb = CARD_BG_ALT
        f_pill.line.color.rgb = color
        f_pill.line.width = Pt(1)

        tf_p = f_pill.text_frame
        tf_p.vertical_anchor = MSO_ANCHOR.MIDDLE
        p = tf_p.paragraphs[0]
        p.text = f"🛰️ {title.upper()}  •  {tag}"
        p.font.size = Pt(8.5)
        p.font.bold = True
        p.font.color.rgb = color
        p.font.name = 'Segoe UI'

        # Content block
        content = s2.shapes.add_textbox(x_pos + Inches(0.2), Inches(3.8), Inches(3.4), Inches(3.0))
        tf_c = content.text_frame
        tf_c.word_wrap = True
        tf_c.margin_left = tf_c.margin_top = tf_c.margin_right = tf_c.margin_bottom = 0

        for b_idx, bullet in enumerate(bullets):
            p = tf_c.paragraphs[0] if b_idx == 0 else tf_c.add_paragraph()
            p.text = bullet
            p.font.size = Pt(9.5)
            p.font.color.rgb = TEXT_WHITE if b_idx == 0 else TEXT_MUTED
            p.font.name = 'Segoe UI'
            p.space_before = Pt(8)

    # =========================================================================
    # SLIDE 3: PROTOTYPE PART 2 - INCIDENT PIPELINE & OPERATIONS
    # =========================================================================
    s3 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s3)
    add_header(s3, "Prototype | Part 2 of 2 — Incident Pipeline & Operations", "Zero-Latency End-to-End Workflow: Intake to Resolution", "03 / 04")

    # 6-Step Visual Workflow Pipeline (Top Area)
    pipe_steps = [
        ("01", "INTAKE", "M1 GridReport", "Panic-optimized form", RED),
        ("02", "TRIAGE", "AI Keyword Scoring", "Auto-severity calc", AMBER),
        ("03", "BROADCAST", "M2 GridPulse", "500m geofence alert", TEAL),
        ("04", "CLAIM", "M3 GridOps", "Atomic CAD claim", CYAN),
        ("05", "SLA WATCH", "M5 GridEscalate", "Countdown timer", PURPLE),
        ("06", "RESOLVE", "M4 GridVault", "Audit trail & close", GREEN),
    ]

    for i, (num, stage, mod, desc, color) in enumerate(pipe_steps):
        x_pos = Inches(0.8 + i * 1.98)
        p_box = s3.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x_pos, Inches(1.35), Inches(1.82), Inches(1.8))
        p_box.fill.solid()
        p_box.fill.fore_color.rgb = CARD_BG
        p_box.line.color.rgb = color
        p_box.line.width = Pt(1.5)

        tf_p = p_box.text_frame
        tf_p.word_wrap = True
        tf_p.margin_left = tf_p.margin_right = Inches(0.12)
        tf_p.margin_top = Inches(0.15)

        p = tf_p.paragraphs[0]
        p.text = f"STEP {num}"
        p.font.size = Pt(8)
        p.font.bold = True
        p.font.color.rgb = color
        p.font.name = 'Segoe UI'

        p2 = tf_p.add_paragraph()
        p2.text = stage
        p2.font.size = Pt(11)
        p2.font.bold = True
        p2.font.color.rgb = TEXT_WHITE
        p2.font.name = 'Segoe UI'
        p2.space_before = Pt(3)

        p3 = tf_p.add_paragraph()
        p3.text = mod
        p3.font.size = Pt(8.5)
        p3.font.bold = True
        p3.font.color.rgb = CYAN
        p3.font.name = 'Segoe UI'
        p3.space_before = Pt(4)

        p4 = tf_p.add_paragraph()
        p4.text = desc
        p4.font.size = Pt(8)
        p4.font.color.rgb = TEXT_MUTED
        p4.font.name = 'Segoe UI'
        p4.space_before = Pt(3)

    # Bottom Area: 2 Deep Cards (M3 GridOps & M5 GridEscalate)
    # Left Card: M3 GridOps
    c_ops = s3.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(3.4), Inches(5.8), Inches(3.6))
    c_ops.fill.solid()
    c_ops.fill.fore_color.rgb = CARD_BG
    c_ops.line.color.rgb = CARD_BORDER
    c_ops.line.width = Pt(1)

    tf_ops = c_ops.text_frame
    tf_ops.word_wrap = True
    tf_ops.margin_left = tf_ops.margin_right = Inches(0.3)
    tf_ops.margin_top = Inches(0.25)

    p = tf_ops.paragraphs[0]
    p.text = "🎧 M3: GRIDOPS — RESPONDER OPERATIONS CONSOLE"
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = CYAN
    p.font.name = 'Segoe UI'

    ops_features = [
        ("Atomic Claim Locking", "Prevents duplicate dispatches across campus security units with Firestore optimistic locking."),
        ("Live SLA Countdown Timer", "Dynamic countdown timers change color (Green → Amber → Red) as deadlines approach."),
        ("GridVault Evidence Locker", "Field photo evidence viewer with tamper-evident audit logs and role-based access control."),
        ("Turn-by-Turn Navigation", "Direct Google Maps routing link with exact incident coordinates for rapid response arrival.")
    ]

    for title, desc in ops_features:
        p1 = tf_ops.add_paragraph()
        p1.text = f"• {title}: "
        p1.font.size = Pt(9.5)
        p1.font.bold = True
        p1.font.color.rgb = TEXT_WHITE
        p1.font.name = 'Segoe UI'
        p1.space_before = Pt(8)

        run = p1.add_run()
        run.text = desc
        run.font.bold = False
        run.font.color.rgb = TEXT_MUTED

    # Right Card: M5 GridEscalate
    c_esc = s3.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6.8), Inches(3.4), Inches(5.733), Inches(3.6))
    c_esc.fill.solid()
    c_esc.fill.fore_color.rgb = CARD_BG
    c_esc.line.color.rgb = CARD_BORDER
    c_esc.line.width = Pt(1)

    tf_esc = c_esc.text_frame
    tf_esc.word_wrap = True
    tf_esc.margin_left = tf_esc.margin_right = Inches(0.3)
    tf_esc.margin_top = Inches(0.25)

    p = tf_esc.paragraphs[0]
    p.text = "⏱️ M5: GRIDESCALATE — DYNAMIC SLA ESCALATION MATRIX"
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = RED
    p.font.name = 'Segoe UI'

    tiers = [
        ("CRITICAL (P0) — 15 MIN SLA TARGET", "Unclaimed at 5 min → Security Lead push. Unresolved at 15 min → Chief of Campus Security SMS alert & mass evacuation ready.", RED),
        ("HIGH URGENCY (P1) — 30 MIN SLA TARGET", "Unclaimed at 10 min → On-duty supervisor alert. Unresolved at 30 min → Backup emergency response units dispatched.", AMBER),
        ("MEDIUM / LOW (P2/P3) — 60–240 MIN TARGET", "Standard facilities ticketing workflow with automatic queue prioritization and monthly risk SLA analytics logging.", TEAL),
    ]

    for title, desc, color in tiers:
        p1 = tf_esc.add_paragraph()
        p1.text = title
        p1.font.size = Pt(9.5)
        p1.font.bold = True
        p1.font.color.rgb = color
        p1.font.name = 'Segoe UI'
        p1.space_before = Pt(10)

        p2 = tf_esc.add_paragraph()
        p2.text = desc
        p2.font.size = Pt(8.5)
        p2.font.color.rgb = TEXT_MUTED
        p2.font.name = 'Segoe UI'
        p2.space_before = Pt(2)

    # =========================================================================
    # SLIDE 4: THE MODULAR MARKETPLACE (BUY & SELL ECOSYSTEM)
    # =========================================================================
    s4 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s4)
    add_header(s4, "Marketplace | Decoupled Safety Modules — Buy & Sell Ecosystem", "SafeGrid Participates on Both Sides of the Campus Safety Economy", "04 / 04")

    # Left Column: MODULES WE PURCHASED (Acquired)
    c_buy = s4.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.35), Inches(4.5), Inches(5.65))
    c_buy.fill.solid()
    c_buy.fill.fore_color.rgb = CARD_BG
    c_buy.line.color.rgb = TEAL
    c_buy.line.width = Pt(1.5)

    tf_buy = c_buy.text_frame
    tf_buy.word_wrap = True
    tf_buy.margin_left = tf_buy.margin_right = Inches(0.3)
    tf_buy.margin_top = Inches(0.25)

    p = tf_buy.paragraphs[0]
    p.text = "🛒 MODULES WE PURCHASED (ACQUIRED)"
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = TEAL
    p.font.name = 'Segoe UI'

    acquired = [
        ("DECIFLOW", "Emergency Decision & Prioritization Engine", "Why We Acquired It:", "Multi-factor algorithmic engine weighing severity, category, campus zone load, and responder proximity. Dispatches the RIGHT specialized responder, not just the nearest officer."),
        ("ECOROUTE ENGINE", "Optimized Campus Routing & Path Intelligence", "Why We Acquired It:", "Plugs directly into Leaflet to compute fuel- and time-optimal emergency paths through campus—respecting closed gates, active construction, one-way roads, and live pedestrian crowd density.")
    ]

    for title, subtitle, why_tag, explanation in acquired:
        p1 = tf_buy.add_paragraph()
        p1.text = f"⚡ {title}"
        p1.font.size = Pt(12)
        p1.font.bold = True
        p1.font.color.rgb = TEXT_WHITE
        p1.font.name = 'Segoe UI'
        p1.space_before = Pt(14)

        p2 = tf_buy.add_paragraph()
        p2.text = subtitle
        p2.font.size = Pt(9)
        p2.font.bold = True
        p2.font.color.rgb = CYAN
        p2.font.name = 'Segoe UI'
        p2.space_before = Pt(2)

        p3 = tf_buy.add_paragraph()
        p3.text = f"{why_tag} {explanation}"
        p3.font.size = Pt(8.5)
        p3.font.color.rgb = TEXT_MUTED
        p3.font.name = 'Segoe UI'
        p3.space_before = Pt(4)

    # Right Column: 8 MODULES WE SELL
    # Header for Sell Side
    sell_header = s4.shapes.add_textbox(Inches(5.5), Inches(1.35), Inches(7.033), Inches(0.35))
    tf_sh = sell_header.text_frame
    tf_sh.margin_left = tf_sh.margin_right = tf_sh.margin_top = tf_sh.margin_bottom = 0
    p = tf_sh.paragraphs[0]
    p.text = "🏪 8 TRADABLE MODULES WE SELL (STANDALONE APIS)"
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = AMBER
    p.font.name = 'Segoe UI'

    # 4x2 Grid of Modules
    modules_sell = [
        ("M1: GridReport", "$299/mo", "Incident intake & keyword triage engine", RED),
        ("M2: GridPulse", "$499/mo", "Live map & 500m geofence broadcast", CYAN),
        ("M3: GridOps", "$899/mo", "Responder CAD & SLA state machine", TEAL),
        ("M4: GridVault", "$599/mo", "Evidence locker & chain-of-custody log", PURPLE),
        ("M5: GridEscalate", "$349/mo", "Dynamic SLA breach auto-escalation", RED),
        ("M6: GridTrust", "$199/mo", "Reporter reputation & anti-spam engine", GREEN),
        ("M7: GridStatus", "$449/mo", "Public safety sentinel & embed widget", CYAN),
        ("M8: GridForecast", "$1,299/mo", "Hotspot intelligence & risk export", AMBER),
    ]

    for idx, (m_name, price, m_desc, border_color) in enumerate(modules_sell):
        col = idx % 2
        row = idx // 2
        m_x = Inches(5.5 + col * 3.55)
        m_y = Inches(1.8 + row * 1.3)

        m_box = s4.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, m_x, m_y, Inches(3.45), Inches(1.18))
        m_box.fill.solid()
        m_box.fill.fore_color.rgb = CARD_BG
        m_box.line.color.rgb = CARD_BORDER
        m_box.line.width = Pt(1)

        # Left accent pill strip
        strip = s4.shapes.add_shape(MSO_SHAPE.RECTANGLE, m_x, m_y, Inches(0.06), Inches(1.18))
        strip.fill.solid()
        strip.fill.fore_color.rgb = border_color
        strip.line.fill.background()

        tf_m = m_box.text_frame
        tf_m.word_wrap = True
        tf_m.margin_left = Inches(0.2)
        tf_m.margin_right = Inches(0.15)
        tf_m.margin_top = Inches(0.12)

        p = tf_m.paragraphs[0]
        p.text = m_name
        p.font.size = Pt(10.5)
        p.font.bold = True
        p.font.color.rgb = TEXT_WHITE
        p.font.name = 'Segoe UI'

        price_run = p.add_run()
        price_run.text = f"  ({price})"
        price_run.font.bold = True
        price_run.font.color.rgb = border_color

        p2 = tf_m.add_paragraph()
        p2.text = m_desc
        p2.font.size = Pt(8.5)
        p2.font.color.rgb = TEXT_MUTED
        p2.font.name = 'Segoe UI'
        p2.space_before = Pt(3)

    prs.save("SafeGrid.pptx")
    prs.save("SafeGrid_TRUST_ME_BRO_Presentation.pptx")
    print("Successfully regenerated polished presentation!")

if __name__ == '__main__':
    create_presentation()
