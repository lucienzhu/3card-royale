"""Build the deck's optional local vector layer from Geofabrik's Guangdong PBF.

Requires Python 3.10+, osmium and shapely 2. The game has no dependency on them.
Input: https://download.geofabrik.de/asia/china/guangdong.html
Data © OpenStreetMap contributors, ODbL 1.0.
"""
import argparse
from pathlib import Path

import osmium
import shapely as geo


BOUNDS = geo.box(113.665, 22.18, 114.735, 23.03)


def layer(way):
    tags = way.tags
    natural = tags.get("natural")
    highway = tags.get("highway")
    if natural == "coastline":
        return "coast"
    if highway in ("motorway", "trunk"):
        return "major"
    if highway in ("primary", "secondary"):
        return "road"
    if tags.get("waterway") == "river":
        return "stream"
    if not way.is_closed():
        return None
    if (natural in ("wood", "wetland", "scrub") or
            tags.get("landuse") == "forest" or tags.get("leisure") == "park"):
        return "green"
    if natural == "water" or tags.get("landuse") == "reservoir":
        return "lake"
    return None


class Extract(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.lines = {k: [] for k in ("coast", "road", "major", "stream", "green", "lake")}

    def way(self, way):
        key = layer(way)
        if not key or not way.nodes or not way.nodes[0].location.valid():
            return
        # Keep an apron outside the frame for features that cross its edges.
        start = way.nodes[0]
        if not (113.35 < start.lon < 115.2 and 22.04 < start.lat < 23.1):
            return
        points = [(n.lon, n.lat) for n in way.nodes if n.location.valid()]
        if len(points) > 1:
            self.lines[key].append(points)


def fmt(value):
    return f"{value:.1f}".removesuffix(".0")


def line(points):
    return "M" + " ".join(fmt((x - 113.665) * 1000) + "," + fmt((23.03 - y) * 1082)
                         for x, y in points)


def shape(poly):
    # Preserve islands and holes that are visible at city scale.
    return line(poly.exterior.coords[:-1]) + "Z" + "".join(
        line(ring.coords[:-1]) + "Z" for ring in poly.interiors if geo.Polygon(ring).area > .000009
    )


def sea(coast):
    edges = geo.MultiLineString(coast).intersection(BOUNDS)
    rings = geo.get_parts(geo.polygonize([geo.unary_union([BOUNDS.boundary, edges])]))
    ocean = next(p for p in rings if p.contains(geo.Point(114.375, 22.48)))
    if ocean.contains(geo.Point(114.05, 22.54)) or not ocean.contains(geo.Point(113.8, 22.45)):
        raise ValueError("Check the coastline before exporting the map")
    return shape(ocean.simplify(.00032))


def areas(paths, tolerance, minimum):
    polys = [geo.Polygon(points) for points in paths if len(points) > 4]
    clipped = [p.buffer(0).intersection(BOUNDS) for p in polys if p.area > minimum]
    regions = geo.get_parts(geo.unary_union(clipped).simplify(tolerance))
    return "".join(shape(p) for p in regions if p.geom_type == "Polygon" and p.area > minimum)


def roads(paths, tolerance, local=False):
    lines = geo.line_merge(geo.MultiLineString(paths)).intersection(BOUNDS)
    result = []
    for segment in geo.get_parts(lines):
        if segment.length < .0025:
            continue
        x, y = segment.coords[0]
        if local and (y < 22.454 or y > 22.82 or x > 114.62):
            continue
        result.append(line(segment.simplify(tolerance).coords))
    return "".join(result)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pbf")
    parser.add_argument("--output", type=Path,
                        default=Path(__file__).resolve().parents[1] / "v3/city-geometry.js")
    args = parser.parse_args()
    region = Extract()
    region.apply_file(args.pbf, locations=True, idx="flex_mem")
    data = region.lines
    paths = {
        "green": areas(data["green"], .00067, .000027),
        "sea": sea(data["coast"]),
        "lake": areas(data["lake"], .00037, .000007),
        "stream": roads(data["stream"], .0006),
        "major": roads(data["major"], .00053),
        "road": roads(data["road"], .00048, local=True),
    }
    with args.output.open("w", encoding="utf-8") as output:
        output.write("// Shenzhen overview · © OpenStreetMap contributors · ODbL 1.0\n"
                     "// https://www.openstreetmap.org/copyright · Guangdong extract via Geofabrik\n"
                     "// Equirectangular: x = (longitude − 113.665) × 1000, y = (23.03 − latitude) × 1082.\n"
                     "window.SZCityGeometry = {\n")
        for key, path in paths.items():
            output.write(f'  {key}: "{path}",\n')
        output.write("};\n")


if __name__ == "__main__":
    main()
