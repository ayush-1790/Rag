import os
from sketchpy import canvas
from PIL import Image


IMAGES_DIR = "images"
PROCESSED_DIR = "processed"


def preprocess_image(input_path: str, output_path: str, size=(300, 300)) -> None:
    """
    Preprocess the image to reduce complexity:
    - Convert to grayscale
    - Resize to smaller dimensions
    """
    if not os.path.exists(input_path):
        raise FileNotFoundError(f"Input image not found: {input_path}")

    img = Image.open(input_path).convert("L")  # grayscale
    img = img.resize(size)
    img.save(output_path)


def draw_image(image_path: str) -> None:
    """
    Draw the processed image using SketchPy
    """
    obj = canvas.sketch_from_image(image_path)

    # Try faster drawing if supported
    try:
        obj.draw(speed=10)
    except TypeError:
        obj.draw()


def main():
    if not os.path.exists(IMAGES_DIR):
        os.makedirs(IMAGES_DIR)
        print(f"Created '{IMAGES_DIR}' folder. Please place some images inside it and run again.")
        return

    if not os.path.exists(PROCESSED_DIR):
        os.makedirs(PROCESSED_DIR)

    image_files = [f for f in os.listdir(IMAGES_DIR) if f.lower().endswith(('.png', '.jpg', '.jpeg'))]

    if not image_files:
        print(f"No images found in the '{IMAGES_DIR}' folder. Please add some.")
        return

    # Process the first image found in the directory
    input_filename = image_files[0]
    input_path = os.path.join(IMAGES_DIR, input_filename)

    name, ext = os.path.splitext(input_filename)
    output_path = os.path.join(PROCESSED_DIR, f"{name}_fast{ext}")

    print(f"Starting optimized drawing for '{input_filename}'...")

    try:
        preprocess_image(input_path, output_path)
        draw_image(output_path)
        print("Drawing completed successfully.")
    except Exception as e:
        print(f"Error: {e}")


if __name__ == "__main__":
    main()