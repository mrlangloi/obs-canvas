package com.ricky.obscanvas.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ricky.obscanvas.model.CardItem;
// import com.ricky.obscanvas.model.Position;

@RestController
public class HelloController {
    @GetMapping("/hello")
    public String sayHello() {
        return "Spring Boot is running!";
    }

    @GetMapping("/cards")
    public CardItem[] getCards() {
        CardItem[] cards = {
            new CardItem("1", true, 50, 50, "New Item 1", "Item 1", "https://placehold.co/150x150", "image"),
            new CardItem("2", true, 200, 150, "New Item 2", "", "https://placehold.co/150x150", "image"),
            new CardItem("3", true, 350, 250, "New Item 3", "Item 3", "", "empty")
        };

        return cards;
    }
}