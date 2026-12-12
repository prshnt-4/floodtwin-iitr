import rasterio
import numpy as np
import json

input_file = "public/data/campus-dem.tif"
output_file = "public/data/terrain.json"

with rasterio.open(input_file) as src:
    data = src.read(1, masked=True)
    valid = data.compressed()

    if data.count() != data.size:
        raise ValueError("DEM contains missing elevation values")

    terrain = {
        "source": "NASA SRTM GL1",
        "crs": str(src.crs),
        "width": src.width,
        "height": src.height,
        "bounds": {
            "west": src.bounds.left,
            "east": src.bounds.right,
            "south": src.bounds.bottom,
            "north": src.bounds.top
        },
        "resolution": {
            "longitude": src.res[0],
            "latitude": src.res[1]
        },
        "minElevation": float(valid.min()),
        "maxElevation": float(valid.max()),
        "meanElevation": float(valid.mean()),
        "referenceElevation": float(valid.min()),
        "elevations": data.data.tolist()
    }

    with open(output_file, "w") as f:
        json.dump(terrain, f, separators=(",", ":"))

    print("Terrain JSON generated successfully")
    print("Width:", src.width)
    print("Height:", src.height)
    print("Elevation points:", data.size)
    print("Reference elevation:", terrain["referenceElevation"])
    print("Output:", output_file)