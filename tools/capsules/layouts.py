# Capsule layouts in art pixels (P = screen pixels per art pixel). Pins are [longitude, latitude] for the flight route.
ROUTE = [[-74, 41], [-0.1, 51.5], [28.9, 41], [139.7, 35.7]]   # New York, London, Istanbul, Tokyo
GINGER = {"coat": "ginger", "pose": "sit", "acc": {"hat": "propeller:cherry", "collar": "scarf:cherry"}}
CALICO = {"coat": "calico", "pose": "sit", "flip": True, "acc": {"collar": "bigbow:mint"}}
BLACK = {"coat": "black", "pose": "wave", "acc": {"hat": "beanie:sky"}}
WHITE = {"coat": "white", "pose": "sleep"}
SIAM = {"coat": "siamese", "pose": "sit", "flip": True, "acc": {"hat": "flowers:cherry"}}
TUX = {"coat": "tuxedo", "pose": "groom", "acc": {"collar": "tie:sky"}}
at = lambda c, x, **k: {**c, "x": x, **k}
HEADER = {
    "P": 4, "floor": 92,
    "map": {"x": 2, "y": 4, "w": 226, "pins": ROUTE},
    "logo": {"x": 20, "y": 22, "px": 32},
    "plane": [176, 22],
    "props": [{"k": "plant", "x": 212}, {"k": "rug", "x": 140, "dy": 2}],
    "cats": [at(GINGER, 92), at(CALICO, 128), at(BLACK, 160), at(WHITE, 192)],
}
LAYOUTS = {
    "header_capsule": (920, 430, HEADER),
    "library_header": (920, 430, HEADER),
    "small_capsule": (462, 174, {
        "P": 3, "floor": 52,
        "map": {"x": 0, "y": 0, "w": 154, "pins": ROUTE},
        "logo": {"x": 77, "y": 6, "px": 27, "center": True},
        "cats": [],
    }),
    "main_capsule": (1232, 706, {
        "P": 4, "floor": 152,
        "map": {"x": 10, "y": 6, "w": 290, "pins": ROUTE},
        "logo": {"x": 154, "y": 22, "px": 40, "center": True},
        "plane": [250, 18],
        "props": [{"k": "plant", "x": 290}, {"k": "rug", "x": 150, "dy": 2}, {"k": "tree", "x": 22}],
        "cats": [at(TUX, 62), at(GINGER, 104), at(CALICO, 146), at(BLACK, 188), at(SIAM, 226), at(WHITE, 262)],
    }),
    "vertical_capsule": (748, 896, {
        "P": 4, "floor": 196,
        "map": {"x": -40, "y": 70, "w": 270, "pins": ROUTE},
        "logo": {"x": 94, "y": 16, "px": 30, "center": True},
        "plane": [150, 60],
        "props": [{"k": "plant", "x": 172}, {"k": "rug", "x": 94, "dy": 2}],
        "cats": [at(GINGER, 46), at(CALICO, 92), at(BLACK, 136), at(WHITE, 96, dy=26)],
    }),
    "library_capsule": (600, 900, {
        "P": 4, "floor": 196,
        "map": {"x": -50, "y": 70, "w": 260, "pins": ROUTE},
        "logo": {"x": 75, "y": 18, "px": 24, "center": True},
        "plane": [118, 58],
        "props": [{"k": "plant", "x": 140}],
        "cats": [at(GINGER, 30), at(CALICO, 70), at(BLACK, 108), at(WHITE, 76, dy=24)],
    }),
    # the hero sits behind the library page: no title (Steam puts the logo on it), the cats keep to the right half
    "library_hero": (3840, 1240, {
        "P": 8, "floor": 128,
        "map": {"x": 10, "y": 6, "w": 300, "pins": ROUTE},
        "plane": [280, 24],
        "props": [{"k": "plant", "x": 462}, {"k": "rug", "x": 380, "dy": 2}, {"k": "tree", "x": 236}],
        "cats": [at(TUX, 282), at(GINGER, 318), at(CALICO, 352), at(BLACK, 388), at(SIAM, 420), at(WHITE, 448)],
    }),
    "library_logo": (1280, 720, {"P": 8, "logoOnly": True, "logo": {"px": 30}}),
}
