package com.ricky.obscanvas.model;

/*
 * using records, getters are auto-generated
 * to call the getters, write data.id() instead of data.getId()
 * 
 * every field the frontend's CardItem type has must also exist here
 */

public record CardItem(
    String id,
    Boolean visible,
    Position position,
    String label,
    String text,
    String url,
    String mediaType, // 'image' | 'video' | 'empty'
    // Integer rotation, // Use Double (Object) instead of double (primitive)
    // Integer opacity, // so they can be null (optional)
    Integer rotation, // boxed types so they can be null (optional)
    Integer opacity,
    Integer width, // -1 means "auto"
    Integer height, // -1 means "auto"
    Boolean flipX,
    Boolean flipY,
    Integer zIndex) {

  public CardItem(String id, Boolean visible, Integer x, Integer y, String label, String text, String url,
      String mediaType) {
    this(id, visible, new Position(x, y), label, text, url, mediaType, 0, 100, -1, -1, false, false, 1);
  };

  /*
   * returns a copy of this card with every non-null field of the patch applied
   * fields the patch doesn't mention keep their current value, so two people
   * editing different properties of the same card never overwrite each other
   */
  public CardItem merge(CardPatch p) {
    return new CardItem(
        id,
        p.visible() != null ? p.visible() : visible,
        p.position() != null ? p.position() : position,
        p.label() != null ? p.label() : label,
        p.text() != null ? p.text() : text,
        p.url() != null ? p.url() : url,
        p.mediaType() != null ? p.mediaType() : mediaType,
        p.rotation() != null ? p.rotation() : rotation,
        p.opacity() != null ? p.opacity() : opacity,
        p.width() != null ? p.width() : width,
        p.height() != null ? p.height() : height,
        p.flipX() != null ? p.flipX() : flipX,
        p.flipY() != null ? p.flipY() : flipY,
        p.zIndex() != null ? p.zIndex() : zIndex);
  }
}