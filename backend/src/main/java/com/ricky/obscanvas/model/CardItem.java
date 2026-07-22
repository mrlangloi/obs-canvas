package com.ricky.obscanvas.model;

/*
 * using records, getters are auto-generated
 * to call the getters, write data.id() instead of data.getId()
 */

public record CardItem(
        String id,
        boolean visible,
        Position position,
        String label,
        String text,
        String url,
        String mediaType, // 'image' | 'video' | 'empty'
        Integer rotation, // Use Double (Object) instead of double (primitive)
        Integer opacity, // so they can be null (optional)
        Integer zIndex) {

    public CardItem(String id, boolean visible, Integer x, Integer y, String label, String text, String url,
            String mediaType) {
        this(id, visible, new Position(x, y), label, text, url, mediaType, 0, 100, 1);
    };
}