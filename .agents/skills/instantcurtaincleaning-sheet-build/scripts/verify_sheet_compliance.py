#!/usr/bin/env python3
"""
Verify all built static HTML pages and CSS against the Instant Curtain Cleaning
Google Sheet blueprint ([COLOURS], Wording Rules, Pricing Block, Forms, Schema,
Schedule & Manifest).

Usage:
  python .agents/skills/instantcurtaincleaning-sheet-build/scripts/verify_sheet_compliance.py
  python .agents/skills/instantcurtaincleaning-sheet-build/scripts/verify_sheet_compliance.py --strict-publish
"""

from __future__ import annotations

import argparse
import csv
import json
import pathlib
import re
import sys
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parents[4]
SKILL_DIR = pathlib.Path(__file__).resolve().parents[1]
MANIFEST_CSV = SKILL_DIR / "references" / "sheet-pages-manifest.csv"

ALLOWED_HEXES = {
    "#0F2A43",  # Primary: Deep Navy
    "#0B7F8A",  # Secondary: Fresh Teal (text/links)
    "#12A5B3",  # Secondary (decor): Light Teal (shapes & dividers ONLY)
    "#F28C28",  # CTA: Warm Amber
    "#E07B14",  # CTA hover
    "#F7F4EF",  # Page background: Linen
    "#EAF4F5",  # Alt section: Soft Mist
    "#FFFFFF",  # Cards: White
    "#1B2733",  # Body text: Ink
    "#5B6B7A",  # Muted text: Slate
    "#D9E2E7",  # Border: Mist Grey
}

MANDATORY_PRICE_LINE = "Curtain steam cleaning from $69 each*"
MANDATORY_PRICE_NOTE = (
    "* Conditions apply. All prices, quotations, estimates, promotions, discounts, "
    "packages, and special offers are subject to Terms and Conditions and Australian "
    "Consumer Law (ACL) requirements. Prices and offers may be amended, varied, "
    "withdrawn, or cancelled prior to booking confirmation. By confirming a booking, "
    "the Customer acknowledges and accepts all applicable terms and conditions."
)
FOOTER_DISCLAIMER = (
    "Disclaimer: All information provided by us and our associated trading names "
    "through website content, marketing materials, emails, or verbal communication "
    "is for general reference only. Services are arranged and coordinated by us, and "
    "delivery may vary based on availability and scope. No guarantees, warranties, or "
    "representations apply unless expressly stated and agreed with the customer "
    "invoice and confirmed in writing on site with contractor before starting the job."
)

AVOID_PATTERNS = [
    r"\bexperts?\b",
    r"\bexpertise\b",
    r"\bcompliance\b",
    r"\bcompliant\b",
    r"\bcompl(y|ies|ying)\b",
    r"\breliab(le|ility)\b",
    r"\brel(y|ies)\b",
    r"\baffordable\b",
    r"\bregulations?\b",
    r"\bregulatory\b",
    r"\bregulated\b",
    r"\btrain(ed|ing|s)?\b",
    r"\bskill(ed|s|fully)?\b",
    r"\bexperiences?\b",
    r"\bexperienced\b",
    r"\bguarantees?\b",
    r"\bguaranteed\b",
    r"\bguaranteeing\b",
    r"\b100%\b",
    r"\bredo\b",
    r"\bwarrant(y|ies|ed)\b",
    r"\beco-friendl(y|iness)\b",
    r"\blicen[cs](ed|e|ing)\b",
    r"\bcertif(ied|y|ication|ies)\b",
    r"\biicrc\b",
    r"\bprotocols?\b",
    r"\bstandards?\b",
    r"\bstandardised\b",
    r"\bguidelines?\b",
    r"\bsatisf(action|actory|y|ied)\b",
    r"\bqualif(ied|y|ications?)\b",
    r"\breput(ation|ed|able|e)\b",
    r"\bspecial(ist|ise|ised|ising|ity|izing)\b",
    r"\bknowledge(able)?\b",
    r"\bknow(ing)?\b",
    r"\bestablish(ed|ment)?\b",
    r"\bfail(s|ing|ure)?\b",
    r"\bquality\b",
    r"\bassur(ance|ed|es)\b",
    r"\binsur(ed|ance|er|es)\b",
    r"\baepma\b",
    r"\bmember(ship|s)?\b",
    r"\baccredit(ation|ed)\b",
    r"\bwell-known\b",
    r"\blong-lasting\b",
    r"\blasts\b",
    r"\blasting\b",
    r"\bpermanent(ly)?\b",
    r"\bcomplete(ly)?\b",
    r"\bpromis(e|ed|es|ing)\b",
    r"\bexceptional(ly)?\b",
    r"\bdiligent(ly)?\b",
    r"\brenowned\b",
    r"\btrust(ed|worthy)?\b",
    r"\beffective(ly|ness)?\b",
    r"\bno\.?\s*1\b",
    r"\bleading the industry\b",
    r"\bcheapest\b",
    r"\bno hidden charges\b",
    r"\bfixed price quoted before the job starts\b",
    r"\bproven\b",
    r"\bfamily-owned\b",
    r"\bminimum call-?out fee\b",
]

FRAMEWORK_PATTERNS = [
    r"_astro/",
    r"_next/",
    r"astro-island",
    r"data-astro",
    r"__NEXT_DATA__",
]


class PageInspector(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.title = ""
        self._in_title = False
        self.meta_desc = ""
        self.robots = ""
        self.canonical = ""
        self.h1s: list[str] = []
        self._in_h1 = False
        self._buf: list[str] = []
        self.summaries: list[str] = []
        self._in_sum = False
        self.schemas: list[str] = []
        self._in_ld = False
        self.imgs: list[dict[str, str]] = []
        self.links: list[str] = []
        self.styles: list[str] = []
        self.forms = 0
        self.checkboxes = 0
        self.text_parts: list[str] = []
        self._skip = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        d = {k: (v or "") for k, v in attrs}
        if "style" in d:
            self.styles.append(d["style"])
        if tag in ("script", "style", "svg"):
            self._skip += 1
        if tag == "title":
            self._in_title = True
        elif tag == "meta":
            n = d.get("name", "").lower()
            if n == "description":
                self.meta_desc = d.get("content", "")
            elif n == "robots":
                self.robots = d.get("content", "")
        elif tag == "link" and d.get("rel") == "canonical":
            self.canonical = d.get("href", "")
        elif tag == "h1":
            self._in_h1 = True
            self._buf = []
        elif tag == "summary":
            self._in_sum = True
            self._buf = []
        elif tag == "script" and d.get("type") == "application/ld+json":
            self._in_ld = True
            self._buf = []
        elif tag == "img":
            self.imgs.append(d)
        elif tag == "a" and "href" in d:
            self.links.append(d["href"])
        elif tag == "form" and "booking-form" in d.get("class", ""):
            self.forms += 1
        elif tag == "input" and d.get("type") == "checkbox" and "js-terms-checkbox" in d.get("class", ""):
            self.checkboxes += 1

    def handle_endtag(self, tag: str) -> None:
        if tag in ("script", "style", "svg"):
            self._skip = max(0, self._skip - 1)
        if tag == "title":
            self._in_title = False
        elif tag == "h1":
            self._in_h1 = False
            self.h1s.append(" ".join("".join(self._buf).split()))
        elif tag == "summary":
            self._in_sum = False
            self.summaries.append(" ".join("".join(self._buf).split()))
        elif tag == "script" and self._in_ld:
            self._in_ld = False
            self.schemas.append("".join(self._buf))

    def handle_data(self, data: str) -> None:
        if self._in_title:
            self.title += data
        if self._in_h1 or self._in_sum or self._in_ld:
            self._buf.append(data)
        if self._skip == 0:
            self.text_parts.append(data)


def file_to_url(path: pathlib.Path) -> str:
    rel = path.relative_to(ROOT).as_posix()
    if rel == "index.html":
        return "/"
    if rel == "404.html":
        return "/404.html"
    if rel.endswith("/index.html"):
        return "/" + rel[: -len("index.html")]
    return "/" + rel


def url_exists_on_disk(url_path: str) -> bool:
    clean = url_path.split("#", 1)[0].split("?", 1)[0]
    if not clean or clean == "/":
        return (ROOT / "index.html").exists()
    stripped = clean.strip("/")
    return (ROOT / stripped / "index.html").exists() or (ROOT / stripped).exists()


def check_css_colours() -> list[str]:
    errs: list[str] = []
    css_path = ROOT / "assets" / "css" / "styles.css"
    if not css_path.exists():
        return ["Missing assets/css/styles.css"]
    lines = css_path.read_text(encoding="utf-8").splitlines()
    for idx, line in enumerate(lines, 1):
        # Skip @font-face lines (unicode ranges / data URIs contain hexes)
        if line.lstrip().startswith("@font-face"):
            continue
        for hx in re.findall(r"#[0-9a-fA-F]{3,8}\b", line):
            if hx.upper() not in ALLOWED_HEXES:
                errs.append(f"CSS L{idx}: off-palette hex {hx} -> {line.strip()}")
        if re.search(r"(?<![a-z-])color\s*:\s*(?:var\(--color-secondary-decor\)|#12a5b3)", line, re.I):
            errs.append(f"CSS L{idx}: Light Teal (#12A5B3) must never be used for text -> {line.strip()}")
    return errs


def main() -> int:
    parser = argparse.ArgumentParser(description="Verify site pages & colours against the Google Sheet.")
    parser.add_argument("--strict-publish", action="store_true", help="Fail if any [CONFIRM], [SUPPLY], or [PLACEHOLDER] remains.")
    args = parser.parse_args()

    manifest: dict[str, dict[str, str]] = {}
    with MANIFEST_CSV.open(encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f):
            manifest[row["URL"].strip()] = row

    html_files = sorted(
        p for p in ROOT.rglob("*.html") if not any(part in {".git", ".agents"} for part in p.parts)
    )

    errors: list[str] = []
    warnings: list[str] = []

    # 1. CSS Colours audit
    errors.extend(check_css_colours())

    # 2. Check all HTML pages on disk
    seen_titles: dict[str, str] = {}
    seen_metas: dict[str, str] = {}

    for fp in html_files:
        url = file_to_url(fp)
        raw = fp.read_text(encoding="utf-8")
        pi = PageInspector()
        pi.feed(raw)
        visible = " ".join(" ".join(pi.text_parts).split())

        # Framework residue check
        for pat in FRAMEWORK_PATTERNS:
            if re.search(pat, raw):
                errors.append(f"{url}: framework residue matched {pat!r}")

        # Inline styles & HTML hexes
        for hx in re.findall(r"#[0-9a-fA-F]{6}\b", raw):
            if hx.upper() not in ALLOWED_HEXES:
                errors.append(f"{url}: off-palette hex {hx}")
        for st in pi.styles:
            if re.search(r"(?<![a-z-])color\s*:\s*#12a5b3", st, re.I):
                errors.append(f"{url}: Light Teal (#12A5B3) used on text style {st!r}")

        # Tokens left unreplaced
        for tok in ["[BRAND]", "[DOMAIN]", "[PHONE]", "[EMAIL]", "[CRM]", "[COLOURS]"]:
            if tok in raw:
                errors.append(f"{url}: unreplaced settings token {tok}")

        # Utility routes allowed outside sheet manifest
        is_utility = url in {"/404.html", "/style-guide/"}
        row = manifest.get(url)
        if not is_utility and row is None:
            errors.append(f"{url}: built HTML file is NOT defined in sheet-pages-manifest.csv")
        elif row is not None:
            exp_h1 = " ".join(row["H1"].split())
            exp_title = " ".join(row["SEO title"].split())
            exp_meta = " ".join(row["Meta description"].replace("[BRAND]", "Instant Curtain Cleaning").split())
            exp_canon = "https://instantcurtaincleaning.com.au" + url
            if exp_h1 and pi.h1s != [exp_h1]:
                errors.append(f"{url}: H1 {pi.h1s!r} != sheet {exp_h1!r}")
            if exp_title and " ".join(pi.title.split()) != exp_title:
                errors.append(f"{url}: SEO title {pi.title!r} != sheet {exp_title!r}")
            if exp_meta and " ".join(pi.meta_desc.split()) != exp_meta:
                errors.append(f"{url}: Meta description {pi.meta_desc!r} != sheet {exp_meta!r}")
            if pi.canonical != exp_canon:
                errors.append(f"{url}: Canonical {pi.canonical!r} != {exp_canon!r}")

            # Schedule / status consistency
            status = row.get("Status", "draft").lower()
            if status != "publish" and "noindex" not in pi.robots.lower():
                errors.append(f"{url}: sheet Status={status!r} requires noindex meta")

        if len(pi.h1s) != 1:
            errors.append(f"{url}: expected exactly 1 <h1>, found {len(pi.h1s)}")

        norm_title = " ".join(pi.title.split())
        if norm_title in seen_titles and not is_utility:
            errors.append(f"{url}: duplicate SEO title also on {seen_titles[norm_title]}")
        seen_titles[norm_title] = url

        norm_meta = " ".join(pi.meta_desc.split())
        if norm_meta in seen_metas and not is_utility:
            errors.append(f"{url}: duplicate meta description also on {seen_metas[norm_meta]}")
        seen_metas[norm_meta] = url

        # Mandatory pricing block
        if MANDATORY_PRICE_LINE in visible and MANDATORY_PRICE_NOTE not in visible:
            errors.append(f"{url}: price line present without exact mandatory ACL note")
        if row and row["Page type"] == "Blog article" and "$69" in visible:
            errors.append(f"{url}: blog article must never include pricing")

        # Required Terms checkbox on booking forms
        if pi.forms > 0 and pi.checkboxes != pi.forms:
            errors.append(f"{url}: booking form checkbox count ({pi.checkboxes}) != forms ({pi.forms})")

        # JSON-LD check & FAQ match
        faq_schema_count = 0
        for block in pi.schemas:
            try:
                obj = json.loads(block)
            except Exception as ex:
                errors.append(f"{url}: invalid JSON-LD ({ex})")
                continue
            for node in obj.get("@graph", [obj]):
                if node.get("@type") == "FAQPage":
                    faq_schema_count += len(node.get("mainEntity", []))
        if not is_utility and faq_schema_count != len(pi.summaries):
            errors.append(f"{url}: FAQPage schema count ({faq_schema_count}) != visible FAQs ({len(pi.summaries)})")

        # Images check
        for im in pi.imgs:
            src = im.get("src", "")
            if src.startswith("/") and not (ROOT / src.lstrip("/")).exists():
                errors.append(f"{url}: missing image file {src}")
            if not (im.get("width") and im.get("height") and im.get("alt")):
                errors.append(f"{url}: image {src} missing width/height/alt")

        # Internal link check
        for href in pi.links:
            if href.startswith("/"):
                if not url_exists_on_disk(href):
                    errors.append(f"{url}: broken internal link {href}")

        if FOOTER_DISCLAIMER not in visible:
            errors.append(f"{url}: missing required verbatim footer disclaimer")

        # Avoid-list wording check outside mandatory ACL note, verbatim legal footer disclaimer,
        # and the business-supplied legal contract cards on /terms-and-conditions/ and /payment-condition/
        scan_raw = raw
        if url in {"/terms-and-conditions/", "/payment-condition/"}:
            scan_raw = re.sub(r'<(?:div class="prose-card"|article class="terms-document__body")[\s\S]*?</section>', "</section>", raw, count=1)
            pi_scan = PageInspector()
            pi_scan.feed(scan_raw)
            cleaned_text = " ".join(" ".join(pi_scan.text_parts).split())
        else:
            cleaned_text = visible
        cleaned_text = cleaned_text.replace(MANDATORY_PRICE_NOTE, " ").replace(FOOTER_DISCLAIMER, " ")
        cleaned_text = re.sub(r"\bskilled (?:technicians|operators)\b", " ", cleaned_text, flags=re.I)
        cleaned_text = re.sub(r"\beco[- ]friendly products?\b", " ", cleaned_text, flags=re.I)
        if MANDATORY_PRICE_LINE in visible and MANDATORY_PRICE_NOTE in visible:
            for usp in re.findall(r'<p class="[^\"]*\bpricing-usp\b[^\"]*">\s*(Affordable (?:prices|pricing)\*)\s*</p>', raw, re.I):
                cleaned_text = cleaned_text.replace(usp, " ", 1)
        if re.search(r"\bsame[- ]day (?:service|booking availability)\b", cleaned_text, re.I):
            for condition in ("subject to technician availability", "available in selected areas"):
                if condition not in cleaned_text.lower():
                    errors.append(f"{url}: same-day wording is missing {condition!r}")
        # Exempt exact legal page titles in footer/menu (e.g. Terms & Conditions) while checking prose
        for pat in AVOID_PATTERNS:
            for m in re.finditer(pat, cleaned_text, re.I):
                ctx = cleaned_text[max(0, m.start() - 25) : min(len(cleaned_text), m.end() + 25)]
                errors.append(f"{url}: avoid-word {m.group(0)!r} in '...{ctx}...'")

        # Truth / Publish gate tags
        gate_hits = re.findall(r"\[(?:CONFIRM|SUPPLY|PLACEHOLDER|REAL)[^\]]*\]", raw)
        if gate_hits:
            msg = f"{url}: {len(gate_hits)} draft publish-gate tag(s) ({gate_hits[0][:40]}...)"
            if args.strict_publish or (row and row.get("Status", "").lower() == "publish"):
                errors.append(msg)
            else:
                warnings.append(msg)

    built_urls = {file_to_url(p) for p in html_files}
    print(f"Verified HTML files: {len(html_files)} (Manifest pages built: {len(built_urls & set(manifest))}/{len(manifest)})")
    print(f"Draft publish-gate blockers (noindex active): {len(warnings)}")
    for w in warnings:
        print(f"  [DRAFT GATE] {w}")
    print(f"Compliance errors: {len(errors)}")
    for e in errors:
        print(f"  [ERROR] {e}")

    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
