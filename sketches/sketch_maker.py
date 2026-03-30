import cv2
import os


def convert_to_sketch(input_image_path, output_image_path):
    image = cv2.imread(input_image_path)
    if image is None:
        print(f"Error: Could not find or open the image at {input_image_path}")
        return

    gray_image = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    inverted_gray = cv2.bitwise_not(gray_image)
    blurred_image = cv2.GaussianBlur(inverted_gray, (21, 21), 0)

    inverted_blurred = cv2.bitwise_not(blurred_image)
    sketch = cv2.divide(gray_image, inverted_blurred, scale=256.0)

    cv2.imwrite(output_image_path, sketch)
    print(f"Success! Sketch saved to: {output_image_path}")


if __name__ == "__main__":
    input_folder = "images"
    output_folder = "sketches"

    if not os.path.exists(output_folder):
        os.makedirs(output_folder)

    if not os.path.exists(input_folder):
        print(f"Folder '{input_folder}' not found. Please create it and add some images.")
    else:
        # Automatically find and process all images in the folder
        for filename in os.listdir(input_folder):
            input_path = os.path.join(input_folder, filename)
            if os.path.isfile(input_path):
                name, ext = os.path.splitext(filename)
                output_path = os.path.join(output_folder, f"{name}_sketch{ext}")

                print(f"Processing '{filename}'...")
                convert_to_sketch(input_path, output_path)
