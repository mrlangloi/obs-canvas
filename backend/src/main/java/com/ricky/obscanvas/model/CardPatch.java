package com.ricky.obscanvas.model;

/*
 * a partial update to a card: only the fields that changed are non-null.
 * NON_NULL keeps the untouched fields out fo the JSON we broadcast, so
 * receivers don't overwrite their values with null
 */
public record CardPatch(
		Boolean visible,
		Position position,
		String label,
		String text,
		String url,
		String mediaType,
		Integer rotation,
		Integer opacity,
		Integer width,
		Integer height,
		Boolean flipX,
		Boolean flipY,
		Integer zIndex) {
}
