package fr.unilim.cinegraph.tmdb;

import org.eclipse.microprofile.graphql.Id;

import java.time.LocalDate;

/** Type GraphQL "Film". @Id -> le champ devient de type ID dans le schema. */
public record Film(@Id String id, String title, String originalTitle,
                   String overview, LocalDate releaseDate,
                   Double rating, String posterPath) {
}
