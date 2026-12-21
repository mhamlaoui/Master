package fr.unilim.cinegraph.tmdb;

/** Un role dans la distribution d'un film. */
public record CastMember(String character, int order, Person person) {
}
