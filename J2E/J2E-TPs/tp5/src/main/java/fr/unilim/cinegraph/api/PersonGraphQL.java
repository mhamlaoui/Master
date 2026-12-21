package fr.unilim.cinegraph.api;

import fr.unilim.cinegraph.tmdb.Person;
import fr.unilim.cinegraph.tmdb.TmdbGateway;
import jakarta.inject.Inject;
import org.eclipse.microprofile.graphql.DefaultValue;
import org.eclipse.microprofile.graphql.Description;
import org.eclipse.microprofile.graphql.GraphQLApi;
import org.eclipse.microprofile.graphql.Source;

import java.time.LocalDate;

/**
 * Exercice 3 : champs ajoutes au type Person grace a @Source,
 * sans modifier le record Person.
 */
@GraphQLApi
public class PersonGraphQL {

    @Inject
    TmdbGateway tmdb;

    @Description("Date de naissance, obtenue auprès de TMDB")
    public LocalDate birthday(@Source Person person) {
        return tmdb.personDetails(person.id()).birthday();
    }

    @Description("Lieu de naissance, obtenu auprès de TMDB")
    public String placeOfBirth(@Source Person person) {
        return tmdb.personDetails(person.id()).placeOfBirth();
    }

    @Description("Biographie, obtenue auprès de TMDB")
    public String biography(@Source Person person) {
        return tmdb.personDetails(person.id()).biography();
    }

    @Description("URL de la photo")
    public String profileUrl(@Source Person person, @DefaultValue("W185") ImageSize size) {
        return size.url(person.profilePath());
    }
}
