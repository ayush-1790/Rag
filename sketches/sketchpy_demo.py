from sketchpy import library

def main():
    print("Starting sketchpy drawing...")
    obj = library.bts() 
    obj.draw()
    print("Drawing finished!")

if __name__ == "__main__":
    main()