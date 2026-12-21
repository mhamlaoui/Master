package fr.unilim.cinegraph.tmdb;

import java.util.List;

/** Usage interne (pas expose tel quel dans le schema) : sert a Film.runtime et Film.genres. */
public record FilmDetails(Integer runtime, List<String> genres, String tagline) {
}
