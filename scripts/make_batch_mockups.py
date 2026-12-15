import csv, json, re, sys
rows = {r["slug"]: r for r in csv.DictReader(open(sys.argv[1]))}
out = sys.argv[2]

THEMES = {
 "remodel": {"ink": "#1b2733", "accent": "#b5531f", "surface": "#f2f3f4", "headingFont": "Archivo", "bodyFont": "Public Sans"},
 "roof":    {"ink": "#1f2326", "accent": "#a8322a", "surface": "#f1f1f0", "headingFont": "Archivo", "bodyFont": "Public Sans"},
 "hvac":    {"ink": "#0f2a3d", "accent": "#1d6fd1", "surface": "#eef3f7", "headingFont": "Manrope", "bodyFont": "Public Sans"},
 "plumb":   {"ink": "#12283a", "accent": "#0e7c86", "surface": "#eef4f5", "headingFont": "Manrope", "bodyFont": "Public Sans"},
 "paint":   {"ink": "#22262b", "accent": "#2f6b4f", "surface": "#f1f3f1", "headingFont": "Archivo", "bodyFont": "Public Sans"},
 "fence":   {"ink": "#1d2a22", "accent": "#3d7a3a", "surface": "#f0f3ef", "headingFont": "Archivo", "bodyFont": "Public Sans"},
 "elec":    {"ink": "#1a1d24", "accent": "#d18a00", "surface": "#f4f3ef", "headingFont": "Manrope", "bodyFont": "Public Sans", "accentInk": "#1a1d24"},
 "mason":   {"ink": "#2a2522", "accent": "#8a5a2b", "surface": "#f3f1ee", "headingFont": "Archivo", "bodyFont": "Public Sans"},
}
S = {  # service name -> (line, image)
 "Kitchen remodeling": ("Cabinets, counters, tile and layout changes.", "kitchen"),
 "Bathroom remodeling": ("Showers, vanities and full bathroom renovations.", "bath"),
 "Home remodeling": ("Renovations and repairs around the house.", "basement"),
 "Decks": ("New decks and deck rebuilds.", "deck"),
 "Porches": ("Covered and open front porches.", "porch"),
 "Framing": ("Framing for additions and renovations.", "detail"),
 "Interior painting": ("Walls, ceilings and trim.", "paint_int"),
 "Exterior painting": ("Siding, trim and doors.", "paint_ext"),
 "Cabinet painting": ("A new look for your kitchen without replacing cabinets.", "cabinets"),
 "Drywall": ("Drywall repair and finishing before paint.", "paint_int"),
 "Deck refinishing": ("Cleaning, staining and sealing decks.", "deck"),
 "Deck waterproofing": ("Sealing decks against weather.", "deck"),
 "Roof replacement": ("Full tear-off and new roofs.", "roof"),
 "Roof repair": ("Leaks and damaged roofing fixed.", "hero"),
 "Metal roofs": ("Standing seam and other metal roofing.", "metal_roof"),
 "Flat roofs": ("Flat and low-slope roofing.", "roof"),
 "Siding": ("New siding and siding repair.", "siding"),
 "Gutters and gutter guards": ("Seamless gutters and guards that keep debris out.", "gutters"),
 "Gutters": ("Seamless gutters and gutter repair.", "gutters"),
 "Insurance claims": ("Help with storm damage insurance claims.", "hero"),
 "Carpentry": ("Trim, framing and repair carpentry.", "detail"),
 "Heating": ("Furnace and boiler installs, repair and service.", "hvac_tech"),
 "Air conditioning": ("Central air and ductless systems.", "ac_unit"),
 "Ductless mini-splits": ("Heating and cooling for rooms without ducts.", "minisplit"),
 "Plumbing": ("Repairs, fixtures and new lines.", "bath"),
 "Boilers and water heaters": ("Installs and replacements.", "boiler"),
 "Oil-to-gas conversions": ("Switch your heating from oil to gas.", "boiler"),
 "Generators": ("Backup power for your home.", "panel"),
 "Fences": ("Privacy, pool and property fences.", "fence"),
 "Railings": ("Railings for stoops, steps and decks.", "railing"),
 "Residential electrical": ("Panels, wiring, lighting and repairs for homes.", "panel"),
 "Commercial electrical": ("Electrical work for businesses.", "lighting"),
 "Lighting": ("Indoor and outdoor lighting.", "lighting"),
 "Paving": ("Paver patios, walkways and driveways.", "pavers"),
 "Masonry": ("Steps, walls and stonework.", "stone"),
 "Landscape design": ("Planting and outdoor layouts.", "pavers"),
 "Tile": ("Tile floors and walls.", "bath"),
}
# slug: (short name, theme, headline, hero image, services, note, about or None, areas)
P = {
 "prorenoserv": ("Prorenoserv Team", "remodel", "Kitchen, bath and home remodeling in Selden.", "cape", ["Kitchen remodeling", "Bathroom remodeling", "Home remodeling"], "More than 25 years of remodeling experience.", None, []),
 "teall-painting": ("Teall Painting", "paint", "Painting inside and out in Huntington Station.", "paint_ext", ["Interior painting", "Exterior painting", "Cabinet painting", "Drywall", "Deck refinishing"], "Every job is backed by a 2-year warranty.", None, []),
 "castillos-roofing": ("Castillo's Roofing", "roof", "Roofing in New City, NY.", "hero", ["Roof replacement", "Roof repair"], "Roofing experience since 2003.", None, []),
 "sk-temperature": ("SK Temperature Control", "hvac", "Heating, cooling and plumbing in Commack.", "ac_unit", ["Heating", "Air conditioning", "Plumbing"], "Founded in 2012. BBB A+ rating.", ("Clear prices, up front", "SK Temperature Control lists its HVAC pricing openly, so you know the cost before work starts."), []),
 "jr-fences": ("JR Fences", "fence", "Fences and railings in Port Jefferson Station.", "fence", ["Fences", "Railings"], "More than 25 years in business.", None, []),
 "guaillas-roofing": ("Guaillas Roofing", "roof", "Roofing, siding and gutters in Middletown.", "metal_roof", ["Roof replacement", "Roof repair", "Siding", "Gutters"], "Rated 4.9 stars on 224 Google reviews. In business since 2010.", ("Even a 200-year-old barn", "Guaillas has been roofing around Middletown since 2010, including saving the roof of a 200-year-old barn."), []),
 "gonzales-roofing": ("Gonzales Roofing & Gutters", "roof", "Roofs and gutters in Middletown.", "metal_roof", ["Metal roofs", "Flat roofs", "Gutters and gutter guards", "Insurance claims"], "Rated 4.9 stars on 318 Google reviews. More than 15 years in business.", None, []),
 "complete-quality-electric": ("Complete Quality Electric", "elec", "Electrical work for homes and businesses in Levittown.", "lighting", ["Residential electrical", "Commercial electrical"], "Since 2003. BBB A+ rating.", None, []),
 "gmg-hvac": ("GMG HVAC", "hvac", "Heating and air conditioning in Central Islip.", "ac_unit", ["Heating", "Air conditioning"], "Best of Long Island 2025 and 2026. In business since 2015.", None, []),
 "extreme-plumbing": ("Extreme Plumbing NY", "plumb", "Plumbing and heating in Wantagh.", "boiler", ["Plumbing", "Heating", "Oil-to-gas conversions", "Generators"], "Family-owned.", None, []),
 "b-and-b-painting": ("B & B Painting By The Pro's", "paint", "Painting and deck waterproofing in Bay Shore.", "paint_ext", ["Interior painting", "Exterior painting", "Deck waterproofing"], "Since 2000. BBB A+ rating.", None, []),
 "belmonte-plumbing": ("Belmonte Plumbing & Heating", "plumb", "Plumbing and heating in Bethpage.", "boiler", ["Plumbing", "Heating"], "Since 1999. BBB accredited since 2009.", None, []),
 "domi-construction": ("Domi Construction", "remodel", "Kitchens, baths and decks in Coram.", "kitchen", ["Kitchen remodeling", "Bathroom remodeling", "Home remodeling", "Decks"], "Since 2007. BBB A+ rating.", None, []),
 "gfs-contracting": ("GFS Contracting", "remodel", "Decks and porches in Ronkonkoma.", "deck", ["Decks", "Porches"], "Deck and porch specialists since 2017. BBB A+ rating.", None, []),
 "battalion-masonry": ("Battalion Masonry & Landscape", "mason", "Masonry, paving and landscape design in Ronkonkoma.", "pavers", ["Paving", "Masonry", "Landscape design", "Tile"], "In business since 2020.", None, []),
 "summersweet-building": ("Summersweet Building", "remodel", "Kitchens, baths, decks and framing in Middle Island.", "cape", ["Kitchen remodeling", "Bathroom remodeling", "Decks", "Framing"], "Serving Middle Island and Ridge.", None, ["Middle Island", "Ridge"]),
 "kennstruction": ("Kennstruction Carpentry Works", "remodel", "Kitchen and bath remodeling in Holbrook.", "kitchen", ["Kitchen remodeling", "Bathroom remodeling"], "In business since 2022.", None, []),
 "everything-custom-by-david": ("Everything Custom by David", "remodel", "Kitchens, baths and decks in Huntington Station.", "kitchen", ["Kitchen remodeling", "Bathroom remodeling", "Decks"], "In business since 2018.", None, []),
 "valdez-painting": ("Valdez Painting", "paint", "Painting in Amityville.", "paint_ext", ["Interior painting", "Exterior painting"], "In business since 2021.", None, []),
 "nl-roofing": ("NL Roofing & Carpentry", "roof", "Roofing, siding and carpentry in Middletown.", "siding", ["Roof replacement", "Roof repair", "Siding", "Carpentry"], "Rated 4.9 from 45 reviews. More than 12 years of experience.", None, []),
}
assert set(P) == set(rows), set(rows) ^ set(P)
STEPS = [
 {"name": "Call or send the form", "text": "Tell us about the job."},
 {"name": "We take a look", "text": "We see the job and answer questions."},
 {"name": "Your estimate", "text": "A clear price before work starts."},
 {"name": "The work", "text": "Done, cleaned up and checked with you."},
]
for slug, (short, theme, headline, hero, services, note, about, areas) in P.items():
    r = rows[slug]
    city, state = r["city"].rsplit(" ", 1)
    digits = re.sub(r"\D", "", r["phone"])
    svc = [{"name": n, "text": S[n][0], "image": S[n][1]} for n in services]
    seen, projects = set(), []
    for s in svc:
        if s["image"] not in seen and s["image"] != hero:
            seen.add(s["image"]); projects.append({"title": s["name"], "image": s["image"]})
    if not projects: projects = [{"title": svc[0]["name"], "image": svc[0]["image"]}]
    projects = projects[:3] if len(projects) >= 3 else projects[:1]
    t = dict(THEMES[theme]); t.setdefault("accentInk", "#ffffff")
    d = {
      "slug": slug, "mockup": True,
      "business": {"name": short, "short": short, "city": city, "state": state, "phone": r["phone"], "phoneHref": "+1" + digits,
                   "address": f"{city}, {state}"},
      "theme": t,
      "hero": {"headline": headline, "sub": "Call or send a few details for an estimate.", "image": hero, "note": note},
      "cta": "Get an estimate", "ctaShort": "Get an estimate",
      "estimateText": "Send a few details and we will get back to you.",
      "services": svc,
      "projectsTitle": "Our work", "servicesTitle": "What we do",
      "projects": projects,
      "steps": STEPS,
      "reviews": [],
      "areas": areas,
      "projectTypes": services + ["Something else"],
    }
    if about: d["about"] = {"title": about[0], "text": about[1], "image": svc[-1]["image"]}
    json.dump(d, open(f"{out}/{slug}.json", "w"), indent=2)
print(len(P), "written")
