import turtle

def draw_square_spiral():
    t = turtle.Turtle()
    t.speed(0) # Fastest speed
    turtle.bgcolor("black")
    t.pencolor("white")

    print("Drawing a geometric spiral...")
    for i in range(150):
        t.forward(i * 2)
        t.right(90) # 90 degrees creates a square shape
        t.right(5)  # The slight 5-degree offset creates the spiral effect

    # Keep the window open until the user clicks it
    turtle.exitonclick()

if __name__ == "__main__":
    draw_square_spiral()