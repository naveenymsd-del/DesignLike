# Cinematic media: credits and provenance

DesignLike made every file in this folder. They were made **only in Blender** (5.2.1 LTS, Cycles and EEVEE) from Python scene scripts, and encoded with ffmpeg.
No AI image or video generators were used, and no stock footage, photographs, textures or third-party 3D models.
No real people, brands, logos or vehicles were referenced or reproduced.

Each source script is in `media-src/blender/`. Running the script again rebuilds the file:

| File(s) | Script | Notes |
| --- | --- | --- |
| `glade-sign.*`, `glade-sign-portrait.*` | `glade_sign.py` | The terrain, pond, ferns, wildflowers, stones, trunks, mist, dust and neon frame are all procedural. The sign is left empty on purpose, so the site can lay live text over it. The loop is 8 s (192 frames at 24 fps), and every motion is periodic over those 192 frames. |
| `lamp-diorama.*` | `lamp_diorama.py` | An original concept: a cut-open tennis ball used as a street lamp over a miniature clay court. Low-poly players rally through 6 crossings, so the loop closes seamlessly. |
| `concept-car-*` | `car_lib.py`, `car_shots.py` | "DL-01" is an original procedural sedan. It was not traced from or modelled on any production car, and it carries no badges or logos. Its front light bar is our own design. |
| `portrait-amber.*`, `portrait-crimson.*` | `portrait_bust.py` | Stylised sculpted busts of fictional adults: a bronze one in a hoodie with sunglasses, and a marble one with sculpted curls in a tank top. The busts are not photographs and resemble no real person. |

## Third-party inputs

- **MPFB 2 / MakeHuman base mesh and macro targets** were used as the starting head and torso for the two busts. The busts were then re-sculpted procedurally (head turn, bust cut, garments, curls, materials).
  MakeHuman's base mesh and targets are released under **CC0 1.0** (public domain), and MPFB's own code is GPL. Only CC0 asset data ends up in the rendered images, so commercial use is permitted and no attribution is required. We credit it here anyway.
- **Blender** is GPL. Images and videos rendered with Blender belong to their author and may be used commercially.

## Licence

DesignLike owns these files. They may be shipped with DesignLike products and used on its marketing pages.
