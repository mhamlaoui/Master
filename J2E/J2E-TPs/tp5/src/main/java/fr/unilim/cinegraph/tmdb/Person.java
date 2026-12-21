package fr.unilim.cinegraph.tmdb;

import org.eclipse.microprofile.graphql.Id;

/** Type GraphQL "Person". */
public record Person(@Id String id, String name, String profilePath) {
}
