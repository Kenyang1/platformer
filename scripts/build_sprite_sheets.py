from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
GENERATED = ROOT / "assets" / "generated"
ANIMATION = GENERATED / "animation"
SHEETS = GENERATED / "sheets"


def trimmed_frame(source: Path) -> Image.Image:
    image = Image.open(source).convert("RGBA")
    bounds = image.getchannel("A").getbbox()
    if bounds is None:
        raise ValueError(f"{source} has no visible pixels")
    return image.crop(bounds)


def place_frame(
    image: Image.Image,
    cell_size: tuple[int, int],
    scale: float,
) -> Image.Image:
    cell_width, cell_height = cell_size
    resized = image.resize(
        (max(1, round(image.width * scale)), max(1, round(image.height * scale))),
        Image.Resampling.NEAREST,
    )
    if resized.width > cell_width or resized.height > cell_height:
        raise ValueError(f"Scaled frame {resized.size} exceeds cell {cell_size}")

    frame = Image.new("RGBA", cell_size, (0, 0, 0, 0))
    frame.alpha_composite(
        resized,
        ((cell_width - resized.width) // 2, cell_height - resized.height),
    )
    return frame


def normalize_frame(source: Path, cell_size: tuple[int, int]) -> Image.Image:
    image = trimmed_frame(source)
    scale = min(cell_size[0] / image.width, cell_size[1] / image.height)
    return place_frame(image, cell_size, scale)


def normalize_frames_shared(
    sources: list[Path],
    cell_size: tuple[int, int],
) -> list[Image.Image]:
    images = [trimmed_frame(source) for source in sources]
    scale = min(
        cell_size[0] / max(image.width for image in images),
        cell_size[1] / max(image.height for image in images),
    )
    return [place_frame(image, cell_size, scale) for image in images]


def assemble_sheet(frames: list[Image.Image], destination: Path) -> None:
    if not frames:
        raise ValueError("A sprite sheet needs at least one frame")
    frame_width, frame_height = frames[0].size
    if any(frame.size != (frame_width, frame_height) for frame in frames):
        raise ValueError("Every frame in a sprite sheet must use the same cell size")

    sheet = Image.new("RGBA", (frame_width * len(frames), frame_height), (0, 0, 0, 0))
    for index, frame in enumerate(frames):
        sheet.alpha_composite(frame, (index * frame_width, 0))

    destination.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(destination, optimize=True)
    print(f"Wrote {destination.relative_to(ROOT)} ({sheet.width}x{sheet.height})")


def build_astronaut_sheet() -> None:
    cell = (56, 80)
    sources = [
        GENERATED / "astronaut.png",
        ANIMATION / "astronaut-run-a.png",
        ANIMATION / "astronaut-run-b.png",
        ANIMATION / "astronaut-jump.png",
    ]
    assemble_sheet(
        normalize_frames_shared(sources, cell),
        SHEETS / "astronaut-sheet.png",
    )


def build_crawler_sheet() -> None:
    cell = (58, 32)
    sources = [
        GENERATED / "moon-crawler-sprite.png",
        ANIMATION / "moon-crawler-step.png",
    ]
    assemble_sheet(
        [normalize_frame(source, cell) for source in sources],
        SHEETS / "moon-crawler-sheet.png",
    )


def build_oxygen_sheet() -> None:
    base = Image.open(GENERATED / "oxygen-cell-sprite.png").convert("RGBA")
    frames = [
        base.rotate(angle, resample=Image.Resampling.NEAREST, expand=False)
        for angle in (0, 90, 180, 270)
    ]
    assemble_sheet(frames, SHEETS / "oxygen-cell-sheet.png")


if __name__ == "__main__":
    build_astronaut_sheet()
    build_crawler_sheet()
    build_oxygen_sheet()
