import turtle
import colorsys

def draw_rainbow_mandala():
    t = turtle.Turtle()
    s = turtle.Screen()
    s.bgcolor("black")
    t.speed(0)
    
    hue = 0.0
    
    print("Drawing a colorful mandala...")
    for i in range(360):
        
        color = colorsys.hsv_to_rgb(hue, 1.0, 1.0)
        hue += 0.005 
        
        t.color(color)
        t.forward(i * 2 / 3 + i)
        t.left(59)
    
    turtle.exitonclick()

if __name__ == "__main__":
    draw_rainbow_mandala()