package fr.unilim.cinegraph.tmdb;

import java.time.LocalDate;

/** Usage interne : sert a Person.birthday, Person.placeOfBirth, Person.biography. */
public record PersonDetails(LocalDate birthday, String placeOfBirth, String biography) {
}
