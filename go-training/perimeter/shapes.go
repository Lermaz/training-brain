package main

import "math"

// Interface is a contract that defines the behavior of a type.
// Any type that implements the Area method is a Shape.
type Shape interface {
	Area() float64
}

// Rectangle is a shape that has a width and a height.
type Rectangle struct {
	Width  float64
	Height float64
}

func (r Rectangle) Area() float64 {
	return r.Width * r.Height
}

type Circle struct {
	Radius float64
}

func (c Circle) Area() float64 {
	return math.Pi * c.Radius * c.Radius
}

type Triangle struct {
	Base   float64
	Height float64
}

func (t Triangle) Area() float64 {
	return (t.Base * t.Height) * 0.5
}